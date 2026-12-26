// Keep the editor independent of the WebGL module and its network requirements.
export async function openPreview(trigger,build){
  if(document.querySelector('#liveStudio'))return;
  const dialog=document.createElement('dialog');
  dialog.id='liveStudio';
  dialog.setAttribute('aria-labelledby','liveTitle');
  dialog.innerHTML=`
    <header><h2 id="liveTitle">Live 3D</h2>
      <div role="group" aria-label="Lighting and camera presets">
        <button data-light="studio" aria-pressed="true">Studio</button>
        <button data-light="dawn" aria-pressed="false">Sunrise</button>
        <button data-light="night" aria-pressed="false">Neon</button>
        <button data-light="tele" aria-pressed="false" title="135 mm · Desert trail">Long lens</button>
        <button data-light="dreamy" aria-pressed="false" title="105 mm · Soft sunset">Dreamy</button>
        <button data-light="deep" aria-pressed="false" title="50 mm · San Francisco skyline">SF Skyline</button>
      </div>
      <form method="dialog"><button id="liveClose" aria-label="Close live preview">×</button></form>
    </header>
    <div id="liveStage"><p role="status">Lighting the studio…</p></div>
    <footer>
      <span>Drag to orbit · Pinch or scroll to zoom · Ctrl or Shift + drag to pan</span>
      <button id="liveTurn" aria-pressed="false">Auto orbit</button>
      <button id="liveSide">Side</button>
      <button id="liveReset">Reset view</button>
      <button id="liveSave">Save PNG</button>
    </footer>`;
  const run=new AbortController(),{signal}=run;
  const status=dialog.querySelector('p');
  const controls=dialog.querySelectorAll('button:not(#liveClose)');
  controls.forEach(b=>b.disabled=true);
  trigger.focus({preventScroll:true});
  document.body.append(dialog);
  const closed=new Promise(resolve=>dialog.addEventListener('close',()=>{
    run.abort();
    dialog.remove();
    resolve();
  },{once:true}));
  dialog.showModal();
  dialog.querySelector('#liveClose').focus();
  function fail(reason){
    if(signal.aborted)return;
    run.abort();
    console.warn('Live preview unavailable',reason);
    status.textContent='3D preview unavailable. Close this window to keep editing.';
    controls.forEach(b=>b.disabled=true);
  }
  const timeout=setTimeout(()=>fail('Timed out'),20000);
  signal.addEventListener('abort',()=>clearTimeout(timeout),{once:true});
  try{
    const {livePreview}=await import('./live-preview.mjs?v=groupsets-1');
    signal.throwIfAborted();
    const model=await build();
    signal.throwIfAborted();
    livePreview(dialog.querySelector('#liveStage'),model,signal,fail);
    clearTimeout(timeout);
    status.textContent='';
    controls.forEach(b=>b.disabled=false);
  }catch(error){fail(error);}
  return closed;
}
