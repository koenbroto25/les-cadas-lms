import { useEffect, useRef, useState } from 'react';
import { H5P } from 'h5p-standalone';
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
  previousState: string;
  subContentId: string;
};

type H5PIntegrationWindow = Window & {
  H5PIntegration?: {
    contents?: Record<string, { contentUserData?: unknown }>;
  };
};

function isContentUserData(value: unknown): value is ContentUserData[] {
  return Array.isArray(value) && value.length <= 25 && value.every(item =>
    item !== null && typeof item === 'object'
    && (item as ContentUserData).dataType === 'state'
    && typeof (item as ContentUserData).previousState === 'string'
    && typeof (item as ContentUserData).subContentId === 'string',
  );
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
        const response = await fetch('/api/student/materials/' + encodeURIComponent(materialId) + '/xapi', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statement }),
        });
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, error: data.error ?? 'Hasil aktivitas gagal disimpan.', data };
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

    const assetRoot = packageAvailable
      ? (preview ? '/api/teacher/materials/' : '/api/student/materials/')
        + encodeURIComponent(materialId) + (preview ? '/h5p-preview' : '/h5p-content')
      : '/h5p-fixtures/' + fixtureKey;
    const initializationKey = JSON.stringify([materialId, fixtureKey, packageAvailable, preview, assetRoot]);

    let initialization = initializationRef.current;
    if (!initialization || initialization.key !== initializationKey) {
      const promise = (async () => {
        mount.replaceChildren();
        let contentUserData: ContentUserData[] = [];
        if (!preview) {
          const response = await fetch('/api/student/materials/' + encodeURIComponent(materialId) + '/h5p-state', {
            credentials: 'same-origin',
            headers: { Accept: 'application/json' },
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.error ?? 'Status aktivitas sebelumnya gagal dimuat.');
          if (!isContentUserData(data.contentUserData)) throw new Error('Format status aktivitas tidak valid.');
          contentUserData = data.contentUserData;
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
          ...(preview ? {} : { contentUserData, saveFreq: 5 }),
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
      if (!isContentUserData(current) || current.length === 0) return;
      const serialized = JSON.stringify(current);
      if (serialized === lastPersistedState || serialized === queuedState) return;
      queuedState = serialized;
      stateWrite = stateWrite.then(async () => {
        const response = await fetch('/api/student/materials/' + encodeURIComponent(materialId) + '/h5p-state', {
          method: 'PUT',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentUserData: current }),
          keepalive: keepalive || undefined,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error ?? 'Status aktivitas gagal disimpan.');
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
        setError(cause instanceof Error ? cause.message : 'Player H5P tidak dapat dimuat.');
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
