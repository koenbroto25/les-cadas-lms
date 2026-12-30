import { useEffect, useRef, useState } from 'react';
import { H5P } from 'h5p-standalone';
import { apiGet, apiPost, apiRequest, ApiError } from './services/api-client';
import {
  completeXapiRegistration,
  createXapiEventQueue,
  getOrCreateXapiRegistration,
  isXapiEventForMaterial,
} from './xapi-event-queue.mjs';

const FIXTURES = new Set(['sd-mathematics', 'smp-english']);
const ANSWERED = 'http://adlnet.gov/expapi/verbs/answered';

type ContentUserData = {
  dataType: 'state';
  previousState?: string;
  subContentId: string;
  reset?: true;
};

type H5PIntegrationWindow = Window & {
  H5PIntegration?: {
    contents?: Record<string, { contentUserData?: unknown }>;
  };
};

function normalizeContentUserData(value: unknown): ContentUserData[] | null {
  if (!Array.isArray(value) && (!value || typeof value !== 'object')) return null;
  const normalized: ContentUserData[] = [];
  const seen = new Set<string>();
  const append = (subContentId: unknown, state: unknown, reset = false): boolean => {
    const id = subContentId === undefined ? '0' : subContentId;
    if (typeof id !== 'string' || id.length < 1 || id.length > 128 || seen.has(id)) return false;
    if (reset || state === 'RESET') {
      normalized.push({ dataType: 'state', subContentId: id, reset: true });
      seen.add(id);
      return true;
    }
    if (typeof state !== 'string' || new TextEncoder().encode(state).byteLength < 1
      || new TextEncoder().encode(state).byteLength > 48 * 1024) return false;
    try { JSON.parse(state); } catch { return false; }
    normalized.push({ dataType: 'state', previousState: state, subContentId: id });
    seen.add(id);
    return true;
  };

  // API representation: [{ dataType, previousState, subContentId }].
  if (Array.isArray(value)) {
    if (value.length > 25) return null;
    for (const item of value) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
      const record = item as Record<string, unknown>;
      if (record.dataType === 'state') {
        if (!append(record.subContentId, record.previousState, record.reset === true)) return null;
        continue;
      }
      // H5P core runtime representation: [{ subContentId: { state } }].
      const entries = Object.entries(record);
      if (!entries.length) return null;
      for (const [subContentId, stateValue] of entries) {
        if (stateValue === 'RESET') {
          if (!append(subContentId, undefined, true)) return null;
          continue;
        }
        if (!stateValue || typeof stateValue !== 'object' || Array.isArray(stateValue)
          || !append(subContentId, (stateValue as Record<string, unknown>).state)) return null;
      }
    }
    return normalized;
  }

  // H5P 1.x core's actual H5PIntegration.contents[cid].contentUserData cache is
  // keyed by subContentId and stores { state: JSON_STRING } (default id: "0").
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > 25) return null;
  for (const [subContentId, stateValue] of entries) {
    if (stateValue === 'RESET') {
      if (!append(subContentId, undefined, true)) return null;
      continue;
    }
    if (!stateValue || typeof stateValue !== 'object' || Array.isArray(stateValue)
      || !append(subContentId, (stateValue as Record<string, unknown>).state)) return null;
  }
  return normalized;
}

function toH5PCoreContentUserData(value: ContentUserData[]): Record<string, { state: string }> {
  const result: Record<string, { state: string }> = {};
  for (const item of value) {
    result[item.subContentId] = { state: item.reset ? 'RESET' : item.previousState! };
  }
  return result;
}

export default function H5PActivityPlayer({
  materialId,
  fixtureKey,
  packageAvailable = false,
  preview = false,
  onRecorded,
}: {
  materialId: string;
  fixtureKey: string;
  packageAvailable?: boolean;
  preview?: boolean;
  onRecorded: () => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const onRecordedRef = useRef(onRecorded);
  const initializationRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const [status, setStatus] = useState('Memuat aktivitas...');
  const [error, setError] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => { onRecordedRef.current = onRecorded; }, [onRecorded]);

  useEffect(() => {
    let disposed = false;
    let frame: HTMLIFrameElement | null = null;
    let messageListener: ((event: MessageEvent) => void) | undefined;
    let stateTimer: number | undefined;
    let pageHideListener: (() => void) | undefined;
    let stateWrite = Promise.resolve();
    let lastPersistedState = '[]';
    let queuedState = '';

    setCanRetry(false);
    const mount = target.current;
    let sessionStorage: Storage | undefined;
    try { sessionStorage = window.sessionStorage; } catch { /* Storage may be disabled by browser policy. */ }
    const registration = getOrCreateXapiRegistration(sessionStorage, materialId);

    const queue = createXapiEventQueue({
      send: async statement => {
        try {
          const data = await apiPost<Record<string, unknown>>('/api/student/materials/' + encodeURIComponent(materialId) + '/xapi', { statement });
          return { ok: true, status: 200, data };
        } catch (cause) {
          const error = cause instanceof ApiError ? cause : null;
          return { ok: false, status: error?.status ?? 0, error: error?.code ?? 'Hasil aktivitas gagal disimpan.', data: {} };
        }
      },
      onSuccess: data => {
        if (!disposed) {
          setError('');
          setStatus(data.status === 'duplicate' ? 'Hasil sudah tercatat.' : 'Hasil belajar tersimpan.');
          onRecordedRef.current();
        }
      },
      onError: cause => { if (!disposed) setError(cause.message); },
    });

    if ((preview && !packageAvailable) || (!packageAvailable && !FIXTURES.has(fixtureKey)) || !mount) {
      setError('Paket aktivitas belum tersedia atau belum disetujui.');
      setStatus('');
      return;
    }

    let assetRoot = '/h5p-fixtures/' + fixtureKey;
    const initializationKey = JSON.stringify([materialId, fixtureKey, packageAvailable, preview, retryKey]);

    let initialization = initializationRef.current;
    if (!initialization || initialization.key !== initializationKey) {
      const promise = (async () => {
        mount.replaceChildren();
        if (packageAvailable) {
          const grantPath = (preview ? '/api/teacher/materials/' : '/api/student/materials/')
            + encodeURIComponent(materialId) + '/h5p-grant';
          const grantResponse = await apiPost<{ contentHost: string; grant: string; expiresIn: number }>(grantPath, {});
          if (!/^https:\/\//.test(grantResponse.contentHost) || !grantResponse.grant || grantResponse.grant.length > 4096) {
            throw new Error('Layanan konten H5P mengembalikan grant yang tidak valid.');
          }
          assetRoot = grantResponse.contentHost.replace(/\/$/, '') + '/asset/' + encodeURIComponent(grantResponse.grant);
          const availability = await fetch(assetRoot + '/h5p.json', {
            credentials: 'omit',
            mode: 'cors',
            cache: 'no-store',
            headers: { Accept: 'application/json' },
          });
          if (!availability.ok) {
            const details = await availability.json().catch(() => ({})) as { error?: string };
            if (details.error === 'h5p_isolated_origin_required') {
              throw new Error('Paket H5P unggahan sementara dinonaktifkan demi keamanan. Konten akan tersedia kembali setelah origin H5P terisolasi siap.');
            }
            throw new Error('Paket H5P belum dapat dimuat. Periksa akses dan status paket, lalu coba lagi.');
          }
        }
        let contentUserData: ContentUserData[] = [];
        if (!preview) {
          let data: { contentUserData: unknown };
          try {
            data = await apiGet<{ contentUserData: unknown }>('/api/student/materials/' + encodeURIComponent(materialId) + '/h5p-state');
          } catch (cause) {
            throw new Error(cause instanceof ApiError ? cause.code : 'Status aktivitas sebelumnya gagal dimuat.');
          }
          const normalized = normalizeContentUserData(data.contentUserData);
          if (!normalized) throw new Error('Format status aktivitas tidak valid.');
          contentUserData = normalized;
        }
        lastPersistedState = JSON.stringify(contentUserData);
        await new H5P(mount, {
          id: materialId,
          h5pJsonPath: assetRoot,
          librariesPath: assetRoot + '/libraries',
          contentJsonPath: assetRoot + '/content',
          embedType: 'iframe',
          frameJs: '/h5p-player/frame.bundle.js',
          frameCss: '/h5p-player/styles/h5p.css',
          customJs: ['/xapi-parent-bridge.js'],
          frame: true,
          icon: false,
          reportingIsEnabled: true,
          xAPIObjectIRI: 'urn:les-cadas:h5p:' + materialId,
          ...(preview ? {} : {
            // The bundled H5P core reads contentUserData[subContentId].state directly.
            // Pass its runtime cache shape (not the flattened API representation).
            contentUserData: toH5PCoreContentUserData(contentUserData) as unknown as ContentUserData[],
            saveFreq: 5,
          }),
        });
      })();
      initialization = { key: initializationKey, promise };
      initializationRef.current = initialization;
    }

    const pendingInitialization = initialization;

    const persistCurrentState = (keepalive = false) => {
      if (preview || disposed) return;
      const integration = (window as H5PIntegrationWindow).H5PIntegration;
      const current = integration?.contents?.['cid-' + materialId]?.contentUserData;
      const contentUserData = normalizeContentUserData(current);
      if (!contentUserData) return;
      const serialized = JSON.stringify(contentUserData);
      if (serialized === lastPersistedState || serialized === queuedState) return;
      queuedState = serialized;
      stateWrite = stateWrite.then(async () => {
        await apiRequest('/api/student/materials/' + encodeURIComponent(materialId) + '/h5p-state', {
          method: 'PUT',
          body: { contentUserData },
          keepalive: keepalive || undefined,
        });
        lastPersistedState = serialized;
        if (!disposed) {
          setError('');
          setStatus('Posisi belajar tersimpan otomatis.');
        }
      }).catch(cause => {
        if (!disposed) {
          setError(cause instanceof Error ? cause.message : 'Status aktivitas gagal disimpan.');
          setStatus('Penyimpanan posisi belajar akan dicoba kembali.');
        }
      }).finally(() => {
        if (queuedState === serialized) queuedState = '';
      });
    };

    void pendingInitialization.promise.then(() => {
      if (disposed) return;
      if (preview) {
        setStatus('Mode pratinjau Tutor — hasil dan status siswa tidak dicatat.');
        return;
      }
      frame = mount.querySelector('iframe.h5p-iframe');
      if (!frame?.contentWindow) throw new Error('Player H5P tidak membuat iframe terisolasi.');

      messageListener = event => {
        if (event.origin !== window.location.origin || event.source !== frame?.contentWindow) return;
        const message = event.data as { source?: string; type?: string; statement?: unknown } | null;
        if (message?.source !== 'les-cadas-h5p' || message.type !== 'xapi'
          || !message.statement || typeof message.statement !== 'object') return;
        const statement = message.statement as Record<string, unknown>;
        const verb = statement.verb as { id?: string } | undefined;
        if (verb?.id !== ANSWERED || !isXapiEventForMaterial(statement, materialId)) return;
        const context = statement.context && typeof statement.context === 'object'
          ? statement.context as Record<string, unknown> : {};
        const result = statement.result && typeof statement.result === 'object'
          ? statement.result as Record<string, unknown> : {};
        const completed = result.completion === true;
        void queue.enqueue({
          ...statement,
          id: typeof statement.id === 'string' ? statement.id : crypto.randomUUID(),
          context: { ...context, registration },
        }).then(() => {
          if (completed) completeXapiRegistration(sessionStorage, materialId, registration);
        }).catch(() => undefined);
      };

      window.addEventListener('message', messageListener);
      stateTimer = window.setInterval(() => persistCurrentState(), 5000);
      pageHideListener = () => persistCurrentState(true);
      window.addEventListener('pagehide', pageHideListener);
      setStatus('Pilih jawaban dan kirim untuk menyimpan hasil. Posisi belajar disimpan otomatis.');
    }).catch(cause => {
      if (initializationRef.current === pendingInitialization) initializationRef.current = null;
      if (!disposed) {
        setStatus('');
        const message = cause instanceof ApiError && cause.code === 'h5p_isolated_origin_required'
          ? 'Paket H5P unggahan sementara dinonaktifkan demi keamanan. Konten akan tersedia kembali setelah origin H5P terisolasi siap.'
          : cause instanceof Error ? cause.message : 'Player H5P tidak dapat dimuat.';
        setError(message);
        setCanRetry(true);
      }
    });

    return () => {
      persistCurrentState(true);
      disposed = true;
      if (stateTimer !== undefined) window.clearInterval(stateTimer);
      if (pageHideListener) window.removeEventListener('pagehide', pageHideListener);
      if (messageListener) window.removeEventListener('message', messageListener);
      // The supported iframe mode gives each player a disposable browsing context.
      mount?.replaceChildren();
    };
  }, [materialId, fixtureKey, packageAvailable, preview, retryKey]);

  return (
    <article className="h5p-activity" aria-label="Aktivitas interaktif H5P">
      <div className="h5p-player-status" aria-live="polite">{status}</div>
      {error && <p className="management-alert error" role="alert">{error}</p>}
      {canRetry && (
        <button
          type="button"
          className="secondary-button compact"
          onClick={() => {
            setError('');
            setStatus('Memuat ulang aktivitas...');
            setRetryKey(value => value + 1);
          }}
        >
          Coba muat ulang aktivitas
        </button>
      )}
      <div ref={target} className="h5p-player-container" />
    </article>
  );
}
