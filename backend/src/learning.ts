import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { issueSignedToken, presignUrl } from '@vercel/blob';
import { requireAuth, type AuthUser } from './auth';
import { withSystemUserContext, withUserContext } from './db';
import { getH5PPackageStorage, MAX_H5P_PACKAGE_BYTES, type StoredH5PPackage } from './h5p-storage';
import { isH5PContentIsolationReady } from './h5p-isolation';
import { authorizeRole } from './authorization';
import { issueH5PGrant, verifyH5PGrant, UpstashH5PGrantRevocations } from './h5p-grants';
import { createVercelPrivateBlobStore } from './h5p-blob-store';
import { createH5PBlobSignerHandler } from './h5p-blob-signer';

const router = Router();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Role = AuthUser['role'];

function requireRole(...roles: Role[]): RequestHandler {
  return (request, response, next) => {
    const decision = authorizeRole(request.authUser?.role, roles, 'role_forbidden');
    if (decision.allowed === false) { response.status(decision.status).json({ error: decision.error }); return; }
    next();
  };
}
function actor(request: Request): AuthUser {
  if (!request.authUser) throw new Error('Authenticated actor missing');
  return request.authUser;
}
function errorHandler(error: unknown, response: Response, next: NextFunction): void {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
    response.status(409).json({ error: 'already_exists' }); return;
  }
  next(error);
}

const blobSignerLimiter = rateLimit({ windowMs: 60_000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false });

// Bearer-grant route intentionally precedes session authentication. The H5P
// grant is the narrowly scoped capability; it never grants general LMS access.
router.post('/h5p/blob-read-url', blobSignerLimiter, createH5PBlobSignerHandler({
  publicKey: process.env.H5P_GRANT_PUBLIC_KEY ?? '',
  isGrantRevoked: async jti => {
    // Prefer the Vercel Marketplace's canonical KV_* variables. Legacy
    // UPSTASH_* names remain supported for portable non-Vercel deployments.
    const url = process.env.KV_REST_API_URL?.trim() || process.env.UPSTASH_REDIS_REST_URL?.trim() || '';
    const token = process.env.KV_REST_API_TOKEN?.trim() || process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '';
    if (!url || !token) throw new Error('h5p_revocation_store_not_configured');
    return new UpstashH5PGrantRevocations(url, token).isRevoked(jti);
  },
  readManifest: async storageKey => (await createVercelPrivateBlobStore()).readManifest(storageKey),
  signReadUrl: async (pathname, validUntil) => {
    const token = await issueSignedToken({ pathname, operations: ['get'], validUntil });
    const signed = await presignUrl(token, { pathname, operation: 'get', access: 'private', validUntil });
    return signed.presignedUrl;
  },
}));

router.use(requireAuth);

router.get('/teacher/classes', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year,
          count(DISTINCT ce.student_id)::int AS student_count,
          count(DISTINCT lm.id)::int AS material_count,
          COALESCE(json_agg(DISTINCT jsonb_build_object('id', cs.id, 'name', s.name)) FILTER (WHERE cs.id IS NOT NULL), '[]'::json) AS subjects
         FROM classes c
         LEFT JOIN class_teachers ct ON ct.class_id = c.id
         LEFT JOIN class_enrollments ce ON ce.class_id = c.id AND ce.status = 'active'
         LEFT JOIN class_subjects cs ON cs.class_id = c.id
         LEFT JOIN subjects s ON s.id = cs.subject_id
         LEFT JOIN learning_materials lm ON lm.class_subject_id = cs.id
         WHERE c.is_active = true AND ($2 = 'admin' OR ct.teacher_id = $1)
         GROUP BY c.id ORDER BY c.academic_year DESC, c.name`,
        [actor(request).id, actor(request).role],
      );
      return result.rows;
    });
    response.json({ classes: rows });
  } catch (error) { next(error); }
});

router.get('/teacher/classes/:classId/materials', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    const classId = Array.isArray(request.params.classId) ? request.params.classId[0] : request.params.classId;
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT lm.id, lm.title, lm.description, lm.content_kind, lm.content_data,
          lm.publication_status, lm.sort_order, lm.created_at, lm.updated_at,
          cs.id AS class_subject_id, s.name AS subject_name
         FROM learning_materials lm
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         JOIN subjects s ON s.id = cs.subject_id
         LEFT JOIN class_teachers ct ON ct.class_id = cs.class_id
         WHERE cs.class_id = $1 AND ($3 = 'admin' OR ct.teacher_id = $2)
         ORDER BY lm.sort_order, s.name, lm.created_at DESC`,
        [classId, actor(request).id, actor(request).role],
      );
      return result.rows;
    });
    response.json({ materials: rows });
  } catch (error) { next(error); }
});

router.post('/teacher/materials', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    const { classSubjectId, title, description, contentKind, contentData, publicationStatus } = request.body ?? {};
    if (typeof classSubjectId !== 'string' || !UUID.test(classSubjectId)) { response.status(400).json({ error: 'invalid_class_subject_id' }); return; }
    if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 180) { response.status(400).json({ error: 'invalid_title' }); return; }
    if (!['text', 'link', 'video', 'file', 'h5p'].includes(contentKind)) { response.status(400).json({ error: 'unsupported_content_kind' }); return; }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 2000)) { response.status(400).json({ error: 'invalid_description' }); return; }
    if (contentData !== undefined && (contentData === null || typeof contentData !== 'object' || Array.isArray(contentData))) { response.status(400).json({ error: 'invalid_content_data' }); return; }
    if (publicationStatus !== undefined && publicationStatus !== 'draft') { response.status(409).json({ error: 'publish_requires_validation_gate' }); return; }
    const created = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `INSERT INTO learning_materials
          (class_subject_id, created_by, title, description, content_kind, content_data, publication_status, published_at)
         SELECT cs.id, $2, $4, $5, $6, $7::jsonb, $8,
           CASE WHEN $8 = 'published' THEN now() ELSE NULL END
         FROM class_subjects cs LEFT JOIN class_teachers ct ON ct.class_id = cs.class_id
         WHERE cs.id = $1 AND ($3 = 'admin' OR ct.teacher_id = $2)
         RETURNING id, class_subject_id, title, description, content_kind, content_data, publication_status, created_at`,
        [classSubjectId, actor(request).id, actor(request).role, title.trim(), description ?? null, contentKind, JSON.stringify(contentData ?? {}), publicationStatus ?? 'draft'],
      );
      const material = result.rows[0] ?? null;
      if (!material) return null;
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
        [actor(request).id, 'material.created', 'learning_material', material.id,
          JSON.stringify({ classSubjectId, contentKind, publicationStatus: 'draft' })],
      );
      return material;
    });
    if (!created) { response.status(404).json({ error: 'assigned_class_subject_not_found' }); return; }
    response.status(201).json({ material: created });
  } catch (error) { errorHandler(error, response, next); }
});


router.put('/teacher/materials/:materialId/h5p-package', requireRole('teacher', 'admin'), async (request, response, next) => {
  const storedRef: { current: StoredH5PPackage | null } = { current: null };
  const packageStorage = getH5PPackageStorage();
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    if (!packageStorage) { response.status(503).json({ error: 'h5p_storage_not_configured' }); return; }
    if ((request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase() !== 'application/octet-stream') {
      response.status(415).json({ error: 'h5p_upload_requires_octet_stream' }); return;
    }
    const length = Number(request.headers['content-length'] ?? 0);
    if (length > MAX_H5P_PACKAGE_BYTES) { response.status(413).json({ error: 'h5p_archive_too_large' }); return; }
    const assigned = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'SELECT lm.id, lm.publication_status FROM learning_materials lm JOIN class_subjects cs ON cs.id=lm.class_subject_id ' +
        "LEFT JOIN class_teachers ct ON ct.class_id=cs.class_id WHERE lm.id=$1 AND ($3 = 'admin' OR ct.teacher_id=$2)",
        [materialId, actor(request).id, actor(request).role],
      );
      return result.rows[0]?.publication_status ?? null;
    });
    if (!assigned) { response.status(404).json({ error: 'material_not_found' }); return; }
    if (assigned !== 'draft') { response.status(409).json({ error: 'h5p_upload_requires_draft' }); return; }
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const part of request) {
      const chunk = Buffer.isBuffer(part) ? part : Buffer.from(part);
      total += chunk.length;
      if (total > MAX_H5P_PACKAGE_BYTES) { request.resume(); response.status(413).json({ error: 'h5p_archive_too_large' }); return; }
      chunks.push(chunk);
    }
    if (total === 0) { response.status(400).json({ error: 'h5p_archive_empty' }); return; }
    const archive = Buffer.concat(chunks);
    // Validate and extract before opening the DB transaction; persist bytes and metadata atomically.
    const prepared = packageStorage.prepare
      ? await packageStorage.prepare(materialId, archive, actor(request))
      : null;
    const saved = await withUserContext(actor(request), async client => {
      const current = await client.query(
        'SELECT lm.id, lm.publication_status FROM learning_materials lm JOIN class_subjects cs ON cs.id=lm.class_subject_id ' +
        "LEFT JOIN class_teachers ct ON ct.class_id=cs.class_id WHERE lm.id=$1 AND ($3 = 'admin' OR ct.teacher_id=$2) FOR UPDATE OF lm",
        [materialId, actor(request).id, actor(request).role],
      );
      if (!current.rowCount) throw new Error('h5p_material_not_found');
      if (current.rows[0].publication_status !== 'draft') throw new Error('h5p_upload_requires_draft');

      // Neon adapter writes into this exact transaction. The local filesystem adapter is
      // retained for development only and is compensated in catch if the DB transaction fails.
      const uploaded = prepared
        ? await prepared.persist(client)
        : await packageStorage.save(materialId, archive, actor(request));
      storedRef.current = uploaded;

      const prior = await client.query(
        'SELECT version_number FROM h5p_package_versions WHERE material_id=$1 AND package_sha256=$2',
        [materialId, uploaded.sha256],
      );
      let versionNumber: number;
      const blobBacked = uploaded.storageBackend === 'vercel_blob';
      if (prior.rowCount) {
        versionNumber = prior.rows[0].version_number;
        if (blobBacked) {
          await client.query(
            'UPDATE h5p_package_versions SET storage_backend=$3, storage_object_prefix=$4, storage_manifest=$5::jsonb, storage_state=$6 WHERE material_id=$1 AND package_sha256=$2',
            [materialId, uploaded.storageBackend, uploaded.storageObjectPrefix, JSON.stringify(uploaded.storageManifest), 'ready'],
          );
        }
      } else {
        const next = await client.query(
          'SELECT COALESCE(max(version_number), 0)::int + 1 AS version_number FROM h5p_package_versions WHERE material_id=$1',
          [materialId],
        );
        versionNumber = next.rows[0].version_number;
        const versionMetadata = {
          mainLibrary: uploaded.metadata.mainLibrary,
          libraryCount: uploaded.metadata.libraryCount,
          fileCount: uploaded.metadata.fileCount,
          uncompressedBytes: uploaded.metadata.uncompressedBytes,
        };
        if (blobBacked) {
          await client.query(
            'INSERT INTO h5p_package_versions (material_id, version_number, package_name, package_version, content_type, storage_key, package_sha256, library_metadata, uploaded_by, storage_backend, storage_object_prefix, storage_manifest, storage_state) ' +
            'VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12::jsonb,$13)',
            [materialId, versionNumber, uploaded.metadata.title, uploaded.metadata.mainLibraryVersion, uploaded.metadata.mainLibrary,
              uploaded.storageKey, uploaded.sha256, JSON.stringify(versionMetadata), actor(request).id,
              uploaded.storageBackend, uploaded.storageObjectPrefix, JSON.stringify(uploaded.storageManifest), 'ready'],
          );
        } else {
          await client.query(
            'INSERT INTO h5p_package_versions (material_id, version_number, package_name, package_version, content_type, storage_key, package_sha256, library_metadata, uploaded_by) ' +
            'VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)',
            [materialId, versionNumber, uploaded.metadata.title, uploaded.metadata.mainLibraryVersion, uploaded.metadata.mainLibrary,
              uploaded.storageKey, uploaded.sha256, JSON.stringify(versionMetadata), actor(request).id],
          );
        }
      }
      const metadata = {
        mainLibrary: uploaded.metadata.mainLibrary,
        libraryCount: uploaded.metadata.libraryCount,
        fileCount: uploaded.metadata.fileCount,
        uncompressedBytes: uploaded.metadata.uncompressedBytes,
      };
      if (blobBacked) {
        await client.query(
          'INSERT INTO h5p_packages (material_id, package_name, package_version, content_type, storage_key, package_sha256, library_metadata, uploaded_by, storage_backend, storage_object_prefix, storage_manifest, storage_state) ' +
          'VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11::jsonb,$12) ' +
          'ON CONFLICT (material_id) DO UPDATE SET package_name=EXCLUDED.package_name, package_version=EXCLUDED.package_version, ' +
          'content_type=EXCLUDED.content_type, storage_key=EXCLUDED.storage_key, package_sha256=EXCLUDED.package_sha256, ' +
          'library_metadata=EXCLUDED.library_metadata, uploaded_by=EXCLUDED.uploaded_by, storage_backend=EXCLUDED.storage_backend, ' +
          'storage_object_prefix=EXCLUDED.storage_object_prefix, storage_manifest=EXCLUDED.storage_manifest, storage_state=EXCLUDED.storage_state',
          [materialId, uploaded.metadata.title, uploaded.metadata.mainLibraryVersion, uploaded.metadata.mainLibrary,
            uploaded.storageKey, uploaded.sha256, JSON.stringify(metadata), actor(request).id,
            uploaded.storageBackend, uploaded.storageObjectPrefix, JSON.stringify(uploaded.storageManifest), 'ready'],
        );
      } else {
        await client.query(
          'INSERT INTO h5p_packages (material_id, package_name, package_version, content_type, storage_key, package_sha256, library_metadata, uploaded_by) ' +
          'VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8) ' +
          'ON CONFLICT (material_id) DO UPDATE SET package_name=EXCLUDED.package_name, package_version=EXCLUDED.package_version, ' +
          'content_type=EXCLUDED.content_type, storage_key=EXCLUDED.storage_key, package_sha256=EXCLUDED.package_sha256, ' +
          'library_metadata=EXCLUDED.library_metadata, uploaded_by=EXCLUDED.uploaded_by',
          [materialId, uploaded.metadata.title, uploaded.metadata.mainLibraryVersion, uploaded.metadata.mainLibrary,
            uploaded.storageKey, uploaded.sha256, JSON.stringify(metadata), actor(request).id],
        );
      }
      await client.query(
        "UPDATE learning_materials SET content_kind='h5p', content_data=$2::jsonb, updated_at=now() WHERE id=$1",
        [materialId, JSON.stringify({ packageAvailable: true, packageVersion: versionNumber, packageSha256: uploaded.sha256 })],
      );
      await client.query(
        'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1,$2,$3,$4,$5)',
        [actor(request).id, 'h5p.package_uploaded', 'learning_material', materialId,
          JSON.stringify({ versionNumber, packageSha256: uploaded.sha256, packageBytes: total })],
      );
      return { versionNumber, sha256: uploaded.sha256, metadata };
    });
    response.status(201).json({ status: 'valid', uploadStatus: 'stored', version: saved.versionNumber, sha256: saved.sha256, validation: { status: 'valid', mainLibrary: saved.metadata.mainLibrary, libraryCount: saved.metadata.libraryCount, fileCount: saved.metadata.fileCount, uncompressedBytes: saved.metadata.uncompressedBytes } });
  } catch (error) {
    if (storedRef.current?.created && packageStorage) await packageStorage.remove(storedRef.current.storageKey, storedRef.current.createdPaths).catch(() => undefined);
    if (error instanceof Error && error.message === 'h5p_material_not_found') { response.status(404).json({ error: 'material_not_found' }); return; }
    if (error instanceof Error && error.message === 'h5p_upload_requires_draft') { response.status(409).json({ error: 'h5p_upload_requires_draft' }); return; }
    if (error instanceof Error && error.message.startsWith('h5p_package_invalid:')) {
      const match = error.message.match(/^h5p_package_invalid:([a-z0-9_]{1,64})$/);
      const code = match?.[1] ?? 'validation_failed';
      response.status(422).json({
        error: 'h5p_package_invalid',
        message: 'Paket H5P tidak valid. Periksa struktur arsip, manifest, dan dependensi library.',
        validation: { status: 'invalid', code },
      });
      return;
    }
    next(error);
  }
});

router.get('/teacher/materials/:materialId/h5p-versions', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const versions = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT hpv.version_number, hpv.package_name, hpv.package_version, hpv.content_type,
          hpv.package_sha256, hpv.library_metadata, hpv.created_at,
          uploader.full_name AS uploaded_by_name
         FROM h5p_package_versions hpv
         JOIN learning_materials lm ON lm.id = hpv.material_id
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         LEFT JOIN class_teachers ct ON ct.class_id = cs.class_id
         JOIN app_users uploader ON uploader.id = hpv.uploaded_by
         WHERE hpv.material_id = $1 AND ($3 = 'admin' OR ct.teacher_id = $2)
         ORDER BY hpv.version_number DESC`,
        [materialId, actor(request).id, actor(request).role],
      );
      return result.rows;
    });
    response.json({ versions });
  } catch (error) { next(error); }
});

router.get('/teacher/materials/:materialId/h5p-preview/*', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    if (!isH5PContentIsolationReady()) { response.status(503).json({ error: 'h5p_isolated_origin_required' }); return; }
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    const wildcard = request.params[0] ?? '';
    const relativePath = Array.isArray(wildcard) ? wildcard[0] : wildcard;
    if (!UUID.test(materialId) || !relativePath) { response.status(400).json({ error: 'invalid_h5p_asset_path' }); return; }
    const storage = getH5PPackageStorage();
    if (!storage) { response.status(503).json({ error: 'h5p_storage_not_configured' }); return; }
    const packageRow = await withUserContext(actor(request), async client => {
      const result = await client.query(
        'SELECT hp.storage_key FROM h5p_packages hp JOIN learning_materials lm ON lm.id=hp.material_id ' +
        'JOIN class_subjects cs ON cs.id=lm.class_subject_id LEFT JOIN class_teachers ct ON ct.class_id=cs.class_id ' +
        'WHERE lm.id=$1 AND ($3 = \'admin\' OR ct.teacher_id=$2) AND lm.publication_status=\'draft\' AND lm.content_kind=\'h5p\'',
        [materialId, actor(request).id, actor(request).role],
      );
      return result.rows[0] ?? null;
    });
    if (!packageRow) { response.status(404).json({ error: 'assigned_h5p_package_not_found' }); return; }
    let asset;
    try { asset = await storage.readAsset(packageRow.storage_key, relativePath, actor(request)); }
    catch (error) {
      if (error instanceof Error && error.message === 'invalid_h5p_storage_path') {
        response.status(400).json({ error: 'invalid_h5p_asset_path' }); return;
      }
      throw error;
    }
    if (!asset) { response.status(404).json({ error: 'h5p_asset_not_found' }); return; }
    response.setHeader('Content-Type', asset.contentType);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.status(200).send(asset.bytes);
  } catch (error) { next(error); }
});


// Short-lived student grant for the isolated content host. This does not enable the
// legacy same-origin asset route or publication gate.
// Tutor preview grant: only the assigned tutor (or admin) may preview a draft package.
router.post('/teacher/materials/:materialId/h5p-grant', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    if (!isH5PContentIsolationReady()) { response.status(503).json({ error: 'h5p_isolated_origin_required' }); return; }
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const privateKey = process.env.H5P_GRANT_PRIVATE_KEY ?? '';
    const contentHost = process.env.H5P_CONTENT_BASE_URL ?? '';
    if (privateKey.length < 80 || !/^https:\/\//.test(contentHost)) {
      response.status(503).json({ error: 'h5p_content_host_not_configured' }); return;
    }
    const packageRow = await withUserContext(actor(request), async client => {
      const result = await client.query(
        "SELECT hp.storage_key FROM h5p_packages hp JOIN learning_materials lm ON lm.id=hp.material_id " +
        "JOIN class_subjects cs ON cs.id=lm.class_subject_id LEFT JOIN class_teachers ct ON ct.class_id=cs.class_id " +
        "WHERE lm.id=$1 AND lm.content_kind='h5p' AND lm.publication_status='draft' " +
        "AND ($3='admin' OR ct.teacher_id=$2)",
        [materialId, actor(request).id, actor(request).role],
      );
      return result.rows[0] ?? null;
    });
    if (!packageRow) { response.status(404).json({ error: 'assigned_draft_h5p_package_not_found' }); return; }
    const grant = issueH5PGrant({
      materialId, storageKey: packageRow.storage_key, subjectId: actor(request).id,
      privateKey, ttlSeconds: 120,
    });
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.status(200).json({ contentHost: contentHost.replace(/\/$/, ''), grant, expiresIn: 120 });
  } catch (error) { next(error); }
});


/**
 * Revoke a short-lived H5P grant issued to the authenticated subject.
 * The Ed25519 signature and expiry are verified before the shared Upstash key is written.
 */
router.post('/h5p-grants/revoke', requireRole('teacher', 'admin', 'student'), async (request, response) => {
  const token = request.body?.grant;
  const publicKey = process.env.H5P_GRANT_PUBLIC_KEY ?? '';
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? '';
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? '';
  if (typeof token !== 'string' || token.length > 4096 || publicKey.length < 80 || !redisUrl || !redisToken) {
    response.status(503).json({ error: 'h5p_revocation_not_configured' });
    return;
  }
  const grant = verifyH5PGrant(token, publicKey);
  if (!grant || grant.subjectId !== actor(request).id) {
    response.status(403).json({ error: 'h5p_grant_invalid_or_not_owned' });
    return;
  }
  try {
    const revocations = new UpstashH5PGrantRevocations(redisUrl, redisToken);
    await revocations.revoke(grant.jti, grant.expiresAt);
    response.setHeader('Cache-Control', 'private, no-store');
    response.status(200).json({ status: 'revoked' });
  } catch {
    response.status(503).json({ error: 'h5p_revocation_store_unavailable' });
  }
});

router.post('/student/materials/:materialId/h5p-grant', requireRole('student'), async (request, response, next) => {
  try {
    if (!isH5PContentIsolationReady()) { response.status(503).json({ error: 'h5p_isolated_origin_required' }); return; }
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const privateKey = process.env.H5P_GRANT_PRIVATE_KEY ?? '';
    const contentHost = process.env.H5P_CONTENT_BASE_URL ?? '';
    if (privateKey.length < 80 || !/^https:\/\//.test(contentHost)) {
      response.status(503).json({ error: 'h5p_content_host_not_configured' }); return;
    }
    const packageRow = await withUserContext(actor(request), async client => {
      const result = await client.query(
        "SELECT hp.storage_key FROM h5p_packages hp JOIN learning_materials lm ON lm.id=hp.material_id " +
        "JOIN class_subjects cs ON cs.id=lm.class_subject_id JOIN classes c ON c.id=cs.class_id " +
        "JOIN class_enrollments ce ON ce.class_id=c.id " +
        "WHERE lm.id=$1 AND lm.content_kind='h5p' AND lm.publication_status='published' " +
        "AND c.is_active=true AND ce.student_id=$2 AND ce.status='active'",
        [materialId, actor(request).id],
      );
      return result.rows[0] ?? null;
    });
    if (!packageRow) { response.status(404).json({ error: 'published_enrolled_h5p_package_not_found' }); return; }
    const grant = issueH5PGrant({
      materialId, storageKey: packageRow.storage_key, subjectId: actor(request).id,
      privateKey, ttlSeconds: 120,
    });
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.status(200).json({ contentHost: contentHost.replace(/\/$/, ''), grant, expiresIn: 120 });
  } catch (error) { next(error); }
});

router.get('/student/materials/:materialId/h5p-content/*', requireRole('student'), async (request, response, next) => {
  try {
    if (!isH5PContentIsolationReady()) { response.status(503).json({ error: 'h5p_isolated_origin_required' }); return; }
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    const wildcard = request.params[0] ?? '';
    const relativePath = Array.isArray(wildcard) ? wildcard[0] : wildcard;
    if (!UUID.test(materialId) || !relativePath) { response.status(400).json({ error: 'invalid_h5p_asset_path' }); return; }
    const storage = getH5PPackageStorage();
    if (!storage) { response.status(503).json({ error: 'h5p_storage_not_configured' }); return; }
    const packageRow = await withUserContext(actor(request), async client => {
      const result = await client.query(
        "SELECT hp.storage_key FROM h5p_packages hp JOIN learning_materials lm ON lm.id=hp.material_id " +
        "JOIN class_subjects cs ON cs.id=lm.class_subject_id JOIN classes c ON c.id=cs.class_id " +
        "JOIN class_enrollments ce ON ce.class_id=c.id " +
        "WHERE lm.id=$1 AND lm.content_kind='h5p' AND lm.publication_status='published' " +
        "AND c.is_active=true AND ce.student_id=$2 AND ce.status='active'",
        [materialId, actor(request).id],
      );
      return result.rows[0] ?? null;
    });
    if (!packageRow) { response.status(404).json({ error: 'published_enrolled_h5p_package_not_found' }); return; }
    let asset;
    try { asset = await storage.readAsset(packageRow.storage_key, relativePath, actor(request)); }
    catch (error) {
      if (error instanceof Error && error.message === 'invalid_h5p_storage_path') {
        response.status(400).json({ error: 'invalid_h5p_asset_path' }); return;
      }
      throw error;
    }
    if (!asset) { response.status(404).json({ error: 'h5p_asset_not_found' }); return; }
    response.setHeader('Content-Type', asset.contentType);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.status(200).send(asset.bytes);
  } catch (error) { next(error); }
});

router.patch('/teacher/materials/:materialId', requireRole('teacher', 'admin'), async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const { title, description, contentData, publicationStatus, sortOrder } = request.body ?? {};
    if (title !== undefined && (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 180)) { response.status(400).json({ error: 'invalid_title' }); return; }
    if (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1000000)) { response.status(400).json({ error: 'invalid_sort_order' }); return; }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 2000)) { response.status(400).json({ error: 'invalid_description' }); return; }
    if (contentData !== undefined && (contentData === null || typeof contentData !== 'object' || Array.isArray(contentData))) { response.status(400).json({ error: 'invalid_content_data' }); return; }
    if (publicationStatus !== undefined && !['draft', 'published', 'archived'].includes(publicationStatus)) { response.status(400).json({ error: 'invalid_publication_status' }); return; }
    if (![title, description, contentData, publicationStatus, sortOrder].some(value => value !== undefined)) { response.status(400).json({ error: 'no_changes' }); return; }
    if (publicationStatus === 'published') {
      const packageCheck = await withUserContext(actor(request), async client => {
        const result = await client.query(
          'SELECT lm.content_kind, EXISTS(SELECT 1 FROM h5p_packages hp WHERE hp.material_id=lm.id) AS has_package ' +
          'FROM learning_materials lm JOIN class_subjects cs ON cs.id=lm.class_subject_id ' +
          "LEFT JOIN class_teachers ct ON ct.class_id=cs.class_id WHERE lm.id=$1 AND ($3 = 'admin' OR ct.teacher_id=$2)",
          [materialId, actor(request).id, actor(request).role],
        );
        return result.rows[0] ?? null;
      });
      if (!packageCheck) { response.status(404).json({ error: 'material_not_found' }); return; }
      if (packageCheck.content_kind === 'h5p' && !isH5PContentIsolationReady()) { response.status(409).json({ error: 'h5p_isolated_origin_required' }); return; }
      if (packageCheck.content_kind === 'h5p' && !packageCheck.has_package) { response.status(409).json({ error: 'h5p_package_required_before_publish' }); return; }
    }
    const updated = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `UPDATE learning_materials lm SET
          title = COALESCE($3, lm.title),
          description = CASE WHEN $4::boolean THEN $5 ELSE lm.description END,
          content_data = COALESCE($6::jsonb, lm.content_data),
          publication_status = COALESCE($7, lm.publication_status),
          sort_order = COALESCE($8, lm.sort_order),
          published_at = CASE WHEN $7 = 'published' AND lm.published_at IS NULL THEN now() ELSE lm.published_at END,
          updated_at = now()
         WHERE lm.id = $1 AND EXISTS (
           SELECT 1 FROM class_subjects cs LEFT JOIN class_teachers ct ON ct.class_id = cs.class_id
           WHERE cs.id = lm.class_subject_id AND ($9 = 'admin' OR ct.teacher_id = $2)
         )
         RETURNING lm.id, lm.title, lm.description, lm.content_data, lm.publication_status, lm.sort_order, lm.updated_at`,
        [materialId, actor(request).id, title === undefined ? null : title.trim(), description !== undefined, description ?? null, contentData === undefined ? null : JSON.stringify(contentData), publicationStatus ?? null, sortOrder ?? null, actor(request).role],
      );
      const material = result.rows[0] ?? null;
      if (material) {
        await client.query(
          'INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, $3, $4, $5)',
          [actor(request).id, 'material.updated', 'learning_material', materialId, JSON.stringify({
            titleChanged: title !== undefined, descriptionChanged: description !== undefined,
            contentChanged: contentData !== undefined, publicationStatusChanged: publicationStatus !== undefined,
            sortOrderChanged: sortOrder !== undefined,
          })],
        );
      }
      return material;
    });
    if (!updated) { response.status(404).json({ error: 'material_not_found' }); return; }
    response.json({ material: updated });
  } catch (error) { next(error); }
});

router.get('/teacher/results', requireRole('teacher'), async (request, response, next) => {
  try {
    const classId = typeof request.query.classId === 'string' ? request.query.classId : '';
    if (!UUID.test(classId)) { response.status(400).json({ error: 'invalid_class_id' }); return; }
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT u.id AS student_id, u.full_name AS student_name, lm.id AS material_id, lm.title AS material_title,
          count(DISTINCT COALESCE(NULLIF(aa.event_payload #>> '{context,registration}', ''), aa.event_id::text))::int AS attempts_count,
          max(CASE WHEN aa.score_max > 0 THEN aa.score_raw::numeric / aa.score_max * 100 END) AS best_score,
          bool_or(aa.completion_status = 'completed') AS completed,
          max(aa.completed_at) AS last_completed_at
         FROM class_teachers ct
         JOIN class_enrollments ce ON ce.class_id = ct.class_id AND ce.status = 'active'
         JOIN app_users u ON u.id = ce.student_id
         JOIN class_subjects cs ON cs.class_id = ct.class_id
         JOIN learning_materials lm ON lm.class_subject_id = cs.id
         LEFT JOIN activity_attempts aa ON aa.material_id = lm.id AND aa.student_id = u.id
         WHERE ct.class_id = $1 AND ct.teacher_id = $2
         GROUP BY u.id, u.full_name, lm.id, lm.title
         ORDER BY u.full_name, lm.title`,
        [classId, actor(request).id],
      );
      return result.rows;
    });
    response.json({ results: rows });
  } catch (error) { next(error); }
});

router.get('/student/classes', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT c.id, c.name, c.school_level, c.grade, c.academic_year,
          count(DISTINCT lm.id)::int AS published_material_count
         FROM class_enrollments ce
         JOIN classes c ON c.id = ce.class_id
         LEFT JOIN class_subjects cs ON cs.class_id = c.id
         LEFT JOIN learning_materials lm ON lm.class_subject_id = cs.id AND lm.publication_status = 'published'
         WHERE ce.student_id = $1 AND ce.status = 'active' AND c.is_active = true
         GROUP BY c.id ORDER BY c.academic_year DESC, c.name`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ classes: rows });
  } catch (error) { next(error); }
});


router.post('/student/materials/:materialId/open', requireRole('student'), async (request, response, next) => {
  try {
    const materialId = Array.isArray(request.params.materialId) ? request.params.materialId[0] : request.params.materialId;
    if (!UUID.test(materialId)) { response.status(400).json({ error: 'invalid_material_id' }); return; }
    const opened = await withSystemUserContext(actor(request), async client => {
      const result = await client.query(
        'INSERT INTO student_progress (student_id, material_id, completion_status, attempts_count, last_accessed_at, updated_at) ' +
        "SELECT $1, lm.id, 'in_progress', 0, now(), now() FROM learning_materials lm " +
        'JOIN class_subjects cs ON cs.id = lm.class_subject_id JOIN classes c ON c.id = cs.class_id ' +
        'JOIN class_enrollments ce ON ce.class_id = c.id ' +
        "WHERE lm.id = $2 AND lm.publication_status = 'published' AND c.is_active = true AND ce.student_id = $1 AND ce.status = 'active' " +
        'ON CONFLICT (student_id, material_id) DO UPDATE SET ' +
        "completion_status = CASE WHEN student_progress.completion_status = 'completed' THEN 'completed' ELSE 'in_progress' END, " +
        'last_accessed_at = now(), updated_at = now() ' +
        'RETURNING material_id, completion_status, last_accessed_at',
        [actor(request).id, materialId],
      );
      return result.rows[0] ?? null;
    });
    if (!opened) { response.status(404).json({ error: 'published_enrolled_material_not_found' }); return; }
    response.json({ status: 'opened', progress: opened });
  } catch (error) { next(error); }
});

router.get('/student/materials', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT lm.id, lm.title, lm.description, lm.content_kind, lm.content_data,
          lm.published_at, c.id AS class_id, c.name AS class_name, s.name AS subject_name,
          COALESCE(sp.completion_status, 'not_started') AS completion_status,
          sp.best_score, sp.attempts_count
         FROM learning_materials lm
         JOIN class_subjects cs ON cs.id = lm.class_subject_id
         JOIN classes c ON c.id = cs.class_id
         JOIN class_enrollments ce ON ce.class_id = c.id
         JOIN subjects s ON s.id = cs.subject_id
         LEFT JOIN student_progress sp ON sp.material_id = lm.id AND sp.student_id = $1
         WHERE ce.student_id = $1 AND ce.status = 'active' AND c.is_active = true
           AND lm.publication_status = 'published'
         ORDER BY c.name, s.name, lm.sort_order, lm.published_at DESC`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ materials: rows });
  } catch (error) { next(error); }
});

router.get('/student/progress', requireRole('student'), async (request, response, next) => {
  try {
    const rows = await withUserContext(actor(request), async client => {
      const result = await client.query(
        `SELECT sp.material_id, lm.title, sp.completion_status, sp.best_score,
          sp.attempts_count, sp.last_accessed_at, sp.completed_at
         FROM student_progress sp
         JOIN learning_materials lm ON lm.id = sp.material_id
         WHERE sp.student_id = $1
         ORDER BY sp.updated_at DESC`,
        [actor(request).id],
      );
      return result.rows;
    });
    response.json({ progress: rows });
  } catch (error) { next(error); }
});

export const learningRouter = router;
