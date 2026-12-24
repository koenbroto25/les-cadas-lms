import { useEffect, useRef, useState } from 'react';
import { H5P } from 'h5p-standalone';

type Dispatcher = { on: (name: string, callback: (event: unknown) => void) => void; off?: (name: string, callback: (event: unknown) => void) => void };
type H5PWindow = Window & { H5P?: { externalDispatcher?: Dispatcher } };
const FIXTURES = new Set(['sd-mathematics', 'smp-english']);

export default function H5PActivityPlayer({ materialId, fixtureKey, packageAvailable = false, onRecorded }: {
  materialId: string; fixtureKey: string; packageAvailable?: boolean; onRecorded: () => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const initialization = useRef<{ key: string; promise: Promise<unknown> } | null>(null);
  const [status, setStatus] = useState('Memuat aktivitas...');
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    let dispatcher: Dispatcher | undefined;
    let listener: ((event: unknown) => void) | undefined;
    let submissionQueue: Promise<void> = Promise.resolve();
    if ((!packageAvailable && !FIXTURES.has(fixtureKey)) || !target.current) {
      setError('Paket aktivitas belum tersedia atau belum disetujui.'); setStatus('');
      return;
    }
    const fixturePath = packageAvailable ? '/api/student/materials/' + encodeURIComponent(materialId) + '/h5p-content' : '/h5p-fixtures/' + fixtureKey;
    const initKey = materialId + ':' + fixtureKey + ':' + String(packageAvailable);
    const submitEvent = (statement: unknown) => {
      // Queue every answered event in arrival order. A busy request must never discard
      // a later answer; the statement ID is generated once by the listener and reused
      // across retries so the backend's event_id constraint remains idempotent.
      submissionQueue = submissionQueue.then(async () => {
        if (disposed) return;
        let lastError: Error | null = null;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            const response = await fetch('/api/student/materials/' + encodeURIComponent(materialId) + '/xapi', {
              method: 'POST', credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statement }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
              const error = new Error(data.error ?? 'Hasil aktivitas gagal disimpan.');
              (error as Error & { retryable?: boolean }).retryable = response.status >= 500;
              // Retry transient server failures only; validation/auth failures need user action.
              if (response.status >= 500 && attempt < 2) { lastError = error; continue; }
              throw error;
            }
            if (!disposed) {
              setError('');
              setStatus(data.status === 'duplicate' ? 'Hasil sudah tercatat.' : 'Hasil belajar tersimpan.');
              onRecorded();
            }
            return;
          } catch (cause) {
            lastError = cause instanceof Error ? cause : new Error('Hasil aktivitas gagal disimpan.');
            if ((lastError as Error & { retryable?: boolean }).retryable === false || attempt === 2) break;
          }
        }
        if (!disposed) setError(lastError?.message ?? 'Hasil aktivitas gagal disimpan.');
      }).catch(cause => {
        if (!disposed) setError(cause instanceof Error ? cause.message : 'Hasil aktivitas gagal disimpan.');
      });
    };
    void (async () => {
      try {
        let playerPromise: Promise<unknown>;
        if (!initialization.current || initialization.current.key !== initKey) {
          target.current!.replaceChildren();
          playerPromise = new H5P(target.current!, {
            id: materialId,
            h5pJsonPath: fixturePath,
            librariesPath: fixturePath + '/libraries',
            contentJsonPath: fixturePath + '/content',
            embedType: 'div',
            frameJs: '/h5p-player/frame.bundle.js', frameCss: '/h5p-player/styles/h5p.css',
            frame: true, icon: false, reportingIsEnabled: true,
            xAPIObjectIRI: 'urn:les-cadas:h5p:' + materialId,
          }) as unknown as Promise<unknown>;
          initialization.current = { key: initKey, promise: playerPromise };
        } else {
          playerPromise = initialization.current.promise;
        }
        await playerPromise;
        if (disposed) return;
        dispatcher = (window as H5PWindow).H5P?.externalDispatcher;
        if (!dispatcher) throw new Error('Runtime tidak menyediakan xAPI event dispatcher.');
        listener = event => {
          const envelope = event as { data?: { statement?: unknown }; statement?: unknown };
          const rawStatement = envelope?.data?.statement ?? envelope?.statement;
          if (!rawStatement || typeof rawStatement !== 'object') return;
          const statement = rawStatement as Record<string, unknown>;
          const verb = statement.verb as { id?: string } | undefined;
          if (verb?.id !== 'http://adlnet.gov/expapi/verbs/answered') return;
          const statementWithId = {
            ...statement,
            id: typeof statement.id === 'string' ? statement.id : crypto.randomUUID(),
          };
          void submitEvent(statementWithId);
        };
        dispatcher.on('xAPI', listener);
        setStatus('Pilih jawaban dan kirim untuk menyimpan hasil.');
      } catch (cause) {
        if (!disposed) { setStatus(''); setError(cause instanceof Error ? cause.message : 'Player H5P tidak dapat dimuat.'); }
      }
    })();
    return () => {
      disposed = true;
      if (dispatcher && listener) dispatcher.off?.('xAPI', listener);
    };
  }, [materialId, fixtureKey, packageAvailable, onRecorded]);
  return <article className="h5p-activity">
    <div className="h5p-player-status" aria-live="polite">{status}</div>
    {error && <p className="management-alert error" role="alert">{error}</p>}
    <div ref={target} className="h5p-player-container" />
  </article>;
}
