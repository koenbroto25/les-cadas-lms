import { useEffect, useRef, useState } from 'react';
import { H5P } from 'h5p-standalone';
import { createXapiEventQueue } from './xapi-event-queue.mjs';

type Dispatcher = { on: (name: string, callback: (event: unknown) => void) => void; off?: (name: string, callback: (event: unknown) => void) => void };
type H5PWindow = Window & { H5P?: { externalDispatcher?: Dispatcher } };
const FIXTURES = new Set(['sd-mathematics', 'smp-english']);

export default function H5PActivityPlayer({ materialId, fixtureKey, packageAvailable = false, preview = false, onRecorded }: {
  materialId: string; fixtureKey: string; packageAvailable?: boolean; preview?: boolean; onRecorded: () => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const initialization = useRef<{ key: string; promise: Promise<unknown> } | null>(null);
  const [status, setStatus] = useState('Memuat aktivitas...');
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    let dispatcher: Dispatcher | undefined;
    let listener: ((event: unknown) => void) | undefined;
    const eventQueue = createXapiEventQueue({
      send: async statement => {
        const response = await fetch('/api/student/materials/' + encodeURIComponent(materialId) + '/xapi', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statement }),
        });
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, error: data.error ?? 'Hasil aktivitas gagal disimpan.', data };
      },
      onSuccess: data => {
        if (!disposed) {
          setError('');
          setStatus(data.status === 'duplicate' ? 'Hasil sudah tercatat.' : 'Hasil belajar tersimpan.');
          onRecorded();
        }
      },
      onError: cause => { if (!disposed) setError(cause.message); },
    });
    if ((preview && !packageAvailable) || (!packageAvailable && !FIXTURES.has(fixtureKey)) || !target.current) {
      setError('Paket aktivitas belum tersedia atau belum disetujui.'); setStatus('');
      return;
    }
    const assetRoot = packageAvailable ? (preview ? '/api/teacher/materials/' : '/api/student/materials/') + encodeURIComponent(materialId) + (preview ? '/h5p-preview' : '/h5p-content') : '/h5p-fixtures/' + fixtureKey;
    const fixturePath = assetRoot;
    const initKey = materialId + ':' + fixtureKey + ':' + String(packageAvailable) + ':' + String(preview);
    const submitEvent = (statement: unknown) => {
      void eventQueue.enqueue(statement).catch(() => undefined);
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
        if (preview) { setStatus('Mode pratinjau Tutor — hasil tidak dicatat.'); return; }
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
  }, [materialId, fixtureKey, packageAvailable, preview, onRecorded]);
  return <article className="h5p-activity">
    <div className="h5p-player-status" aria-live="polite">{status}</div>
    {error && <p className="management-alert error" role="alert">{error}</p>}
    <div ref={target} className="h5p-player-container" />
  </article>;
}
