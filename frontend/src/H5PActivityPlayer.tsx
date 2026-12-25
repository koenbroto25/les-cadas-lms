import { useEffect, useRef, useState } from 'react';
import { H5P } from 'h5p-standalone';
import { createXapiEventQueue, isXapiEventForMaterial } from './xapi-event-queue.mjs';
type Dispatcher = { on: (name: string, callback: (event: unknown) => void) => void; off?: (name: string, callback: (event: unknown) => void) => void; removeListener?: (name: string, callback: (event: unknown) => void) => void };
type H5PWindow = Window & { H5P?: { externalDispatcher?: Dispatcher } };
const FIXTURES = new Set(['sd-mathematics', 'smp-english']);
const ANSWERED = 'http://adlnet.gov/expapi/verbs/answered';
export default function H5PActivityPlayer({ materialId, fixtureKey, packageAvailable = false, preview = false, onRecorded }: {
 materialId: string; fixtureKey: string; packageAvailable?: boolean; preview?: boolean; onRecorded: () => void;
}) {
 const target = useRef<HTMLDivElement>(null), onRecordedRef = useRef(onRecorded);
 const initializationRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
 const [status,setStatus]=useState('Memuat aktivitas...'),[error,setError]=useState(''),[canRetry,setCanRetry]=useState(false),[retryKey,setRetryKey]=useState(0);
 const [registration] = useState(() => crypto.randomUUID());
 useEffect(()=>{onRecordedRef.current=onRecorded},[onRecorded]);
 useEffect(()=>{
  let disposed=false, dispatcher:Dispatcher|undefined, listener:((event:unknown)=>void)|undefined;
  setCanRetry(false);
  const mount=target.current;
  const queue=createXapiEventQueue({
   send:async statement=>{
    const response=await fetch('/api/student/materials/'+encodeURIComponent(materialId)+'/xapi',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({statement})});
    const data=await response.json().catch(()=>({}));
    return {ok:response.ok,status:response.status,error:data.error??'Hasil aktivitas gagal disimpan.',data};
   },
   onSuccess:data=>{if(!disposed){setError('');setStatus(data.status==='duplicate'?'Hasil sudah tercatat.':'Hasil belajar tersimpan.');onRecordedRef.current()}},
   onError:cause=>{if(!disposed)setError(cause.message)}
  });
  if((preview&&!packageAvailable)||(!packageAvailable&&!FIXTURES.has(fixtureKey))||!mount){setError('Paket aktivitas belum tersedia atau belum disetujui.');setStatus('');return}
  const assetRoot=packageAvailable?(preview?'/api/teacher/materials/':'/api/student/materials/')+encodeURIComponent(materialId)+(preview?'/h5p-preview':'/h5p-content'):'/h5p-fixtures/'+fixtureKey;
  const initializationKey=JSON.stringify([materialId,fixtureKey,packageAvailable,preview,assetRoot]);
  let initialization=initializationRef.current;
  if(!initialization||initialization.key!==initializationKey){
   const promise=(async()=>{
    mount.replaceChildren();
    await new H5P(mount,{id:materialId,h5pJsonPath:assetRoot,librariesPath:assetRoot+'/libraries',contentJsonPath:assetRoot+'/content',embedType:'iframe',frameJs:'/h5p-player/frame.bundle.js',frameCss:'/h5p-player/styles/h5p.css',frame:true,icon:false,reportingIsEnabled:true,xAPIObjectIRI:'urn:les-cadas:h5p:'+materialId});
   })();
   initialization={key:initializationKey,promise};
   initializationRef.current=initialization;
  }
  const pendingInitialization=initialization;
  void pendingInitialization.promise.then(()=>{
   if(disposed)return;
   if(preview){setStatus('Mode pratinjau Tutor — hasil tidak dicatat.');return}
   dispatcher=(window as H5PWindow).H5P?.externalDispatcher;
   if(!dispatcher)throw new Error('Runtime tidak menyediakan xAPI event dispatcher.');
   listener=event=>{
    const envelope=event as {data?:{statement?:unknown};statement?:unknown}, raw=envelope?.data?.statement??envelope?.statement;
    if(!raw||typeof raw!=='object')return;
    const statement=raw as Record<string,unknown>,verb=statement.verb as {id?:string}|undefined;
    if(verb?.id!==ANSWERED||!isXapiEventForMaterial(statement,materialId))return;
    const context = statement.context && typeof statement.context === 'object' ? statement.context as Record<string, unknown> : {};
    void queue.enqueue({...statement,id:typeof statement.id==='string'?statement.id:crypto.randomUUID(),context:{...context,registration}}).catch(()=>undefined);
   };
   dispatcher.on('xAPI',listener);setStatus('Pilih jawaban dan kirim untuk menyimpan hasil.');
  }).catch(cause=>{
   if(initializationRef.current===pendingInitialization) initializationRef.current=null;
   if(!disposed){setStatus('');setError(cause instanceof Error?cause.message:'Player H5P tidak dapat dimuat.');setCanRetry(true)}
  });
  return ()=>{
   disposed=true;
   if(dispatcher&&listener){if(dispatcher.off)dispatcher.off('xAPI',listener);else dispatcher.removeListener?.('xAPI',listener)}
   // The supported iframe mode gives each player a disposable browsing context.
   mount?.replaceChildren();
  };
 },[materialId,fixtureKey,packageAvailable,preview,retryKey]);
 return <article className="h5p-activity" aria-label="Aktivitas interaktif H5P"><div className="h5p-player-status" aria-live="polite">{status}</div>{error&&<p className="management-alert error" role="alert">{error}</p>}{canRetry&&<button type="button" className="secondary-button compact" onClick={()=>{setError('');setStatus('Memuat ulang aktivitas...');setRetryKey(value=>value+1)}}>Coba muat ulang aktivitas</button>}<div ref={target} className="h5p-player-container"/></article>;
}
