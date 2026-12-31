import { createPrivateKey, createPublicKey, randomUUID, sign as signBytes, verify as verifyBytes } from 'node:crypto';

export type H5PGrant = {
  v: 1; jti: string; materialId: string; storageKey: string; assetPrefix: string;
  subjectId: string; audience: 'h5p-content'; issuedAt: number; expiresAt: number;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STORAGE_KEY = /^([0-9a-f-]{36})\/([a-f0-9]{64})$/i;
const MAX_TTL_SECONDS = 300;

function b64(value: Buffer | string): string { return Buffer.from(value).toString('base64url'); }

export function assertH5PGrantPublicKey(value: string): void {
  try {
    if (!value.includes('-----BEGIN PUBLIC KEY-----') || value.includes('-----BEGIN PRIVATE KEY-----')) throw new Error('private_key_not_allowed');
    const key = createPublicKey(value);
    if (key.asymmetricKeyType !== 'ed25519') throw new Error('wrong_key_type');
  } catch { throw new Error('h5p_grant_public_key_invalid'); }
}

function loadPrivateKey(value: string) {
  if (!value.includes('-----BEGIN PRIVATE KEY-----') || value.includes('-----BEGIN PUBLIC KEY-----')) throw new Error('private_key_pem_required');
  const key = createPrivateKey(value);
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('wrong_key_type');
  return key;
}
function loadPublicKey(value: string) {
  if (!value.includes('-----BEGIN PUBLIC KEY-----') || value.includes('-----BEGIN PRIVATE KEY-----')) throw new Error('public_key_pem_required');
  const key = createPublicKey(value);
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('wrong_key_type');
  return key;
}

function canonicalPrefix(value: string): string {
  if (value === '') return '';
  if (value.length > 512 || value.startsWith('/') || value.includes('\\') || value.includes('\0')) {
    throw new Error('invalid_h5p_grant_scope');
  }
  const normalized = value.endsWith('/') ? value.slice(0, -1) : value;
  const parts = normalized.split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || part.includes(':'))) throw new Error('invalid_h5p_grant_scope');
  return parts.join('/') + '/';
}

export function issueH5PGrant(input: {
  materialId: string; storageKey: string; subjectId: string; assetPrefix?: string;
  privateKey: string; now?: number; ttlSeconds?: number;
}): string {
  const now = input.now ?? Math.floor(Date.now() / 1000);
  const ttl = input.ttlSeconds ?? 120;
  const match = STORAGE_KEY.exec(input.storageKey);
  if (!UUID.test(input.materialId) || !match || match[1].toLowerCase() !== input.materialId.toLowerCase()
    || !UUID.test(input.subjectId) || input.privateKey.length < 80
    || !Number.isInteger(now) || !Number.isInteger(ttl) || ttl < 1 || ttl > MAX_TTL_SECONDS) {
    throw new Error('invalid_h5p_grant');
  }
  const grant: H5PGrant = {
    v: 1, jti: randomUUID(), materialId: input.materialId, storageKey: input.storageKey,
    assetPrefix: canonicalPrefix(input.assetPrefix ?? ''), subjectId: input.subjectId,
    audience: 'h5p-content', issuedAt: now, expiresAt: now + ttl,
  };
  const payload = b64(JSON.stringify(grant));
  let signature: Buffer;
  try { signature = signBytes(null, Buffer.from(payload), loadPrivateKey(input.privateKey)); }
  catch { throw new Error('invalid_h5p_grant_private_key'); }
  return payload + '.' + b64(signature);
}

export function verifyH5PGrant(token: string, publicKey: string, options: {
  now?: number; expectedMaterialId?: string; expectedAssetPath?: string; isRevoked?: (jti: string) => boolean;
} = {}): H5PGrant | null {
  if (!token || token.length > 4096 || publicKey.length < 80) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0]) || !/^[A-Za-z0-9_-]+$/.test(parts[1])) return null;
  let grant: H5PGrant;
  try {
    const signature = Buffer.from(parts[1], 'base64url');
    if (signature.length !== 64 || !verifyBytes(null, Buffer.from(parts[0]), loadPublicKey(publicKey), signature)) return null;
    grant = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as H5PGrant;
  } catch { return null; }
  const now = options.now ?? Math.floor(Date.now() / 1000);
  const storageMatch = STORAGE_KEY.exec(grant.storageKey ?? '');
  if (grant.v !== 1 || grant.audience !== 'h5p-content' || !UUID.test(grant.jti)
    || !UUID.test(grant.materialId) || !UUID.test(grant.subjectId)
    || !storageMatch || storageMatch[1].toLowerCase() !== grant.materialId.toLowerCase()
    || typeof grant.assetPrefix !== 'string' || typeof grant.issuedAt !== 'number'
    || typeof grant.expiresAt !== 'number' || grant.issuedAt > now + 30
    || grant.expiresAt <= now || grant.expiresAt - grant.issuedAt > MAX_TTL_SECONDS
    || options.expectedMaterialId && grant.materialId !== options.expectedMaterialId
    || options.isRevoked?.(grant.jti)) return null;
  if (options.expectedAssetPath !== undefined) {
    let prefix: string;
    try { prefix = canonicalPrefix(grant.assetPrefix); } catch { return null; }
    const path = options.expectedAssetPath;
    if (!path || path.length > 512 || path.startsWith('/') || path.includes('\\') || path.includes('\0')
      || path.split('/').some(part => !part || part === '.' || part === '..' || part.includes(':'))
      || (prefix && !path.startsWith(prefix))) return null;
  }
  return grant;
}

/** Local-only revocation registry. Production uses the shared Upstash adapter. */
export class LocalH5PGrantRevocations {
  private readonly revoked = new Set<string>();
  revoke(jti: string): void { if (UUID.test(jti)) this.revoked.add(jti); }
  isRevoked(jti: string): boolean { return this.revoked.has(jti); }
  clearForTests(): void { this.revoked.clear(); }
}

/** Read-only shared revocation adapter for the isolated content-host. */
export class UpstashH5PGrantRevocationReader {
  protected readonly url: string;
  protected readonly token: string;
  constructor(url: string, token: string) {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || token.length < 20) throw new Error('h5p_revocation_store_config_invalid');
    this.url = parsed.toString().replace(/\/$/, '');
    this.token = token;
  }
  async isRevoked(jti: string): Promise<boolean> {
    if (!UUID.test(jti)) return true;
    const response = await fetch(this.url + '/get/h5p:revoked:' + encodeURIComponent(jti), {
      method: 'GET', headers: { Authorization: 'Bearer ' + this.token }, signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error('h5p_revocation_store_unavailable');
    const body = await response.json() as { result?: unknown };
    return body.result !== null && body.result !== undefined;
  }
  async check(): Promise<boolean> {
    await this.isRevoked('00000000-0000-4000-8000-000000000000');
    return true;
  }
}

/** Writer adapter. Keep the standard Upstash token in the LMS API only. */
export class UpstashH5PGrantRevocations extends UpstashH5PGrantRevocationReader {
  async revoke(jti: string, expiresAt: number): Promise<void> {
    if (!UUID.test(jti) || !Number.isInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) throw new Error('invalid_h5p_grant_revocation');
    const ttl = expiresAt - Math.floor(Date.now() / 1000);
    const response = await fetch(this.url + '/set/h5p:revoked:' + encodeURIComponent(jti) + '/1?EX=' + ttl, {
      method: 'POST', headers: { Authorization: 'Bearer ' + this.token }, signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error('h5p_revocation_store_unavailable');
    const body = await response.json() as { result?: unknown };
    if (body.result !== 'OK') throw new Error('h5p_revocation_store_write_failed');
  }
}
