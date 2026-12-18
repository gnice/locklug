const dialog=document.querySelector('#bag-render-dialog');
const trigger=document.querySelector('#open-bag-render');
const close=document.querySelector('#close-bag-render');
const preview=document.querySelector('#bag-render-preview');
const status=document.querySelector('#bag-render-status');
const download=document.querySelector('#download-bag-render');
const context=preview.getContext('2d');
let active,downloadURL;

function loadImage(src){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(Error('The bag image could not be drawn.'));
    image.src=src;
  });
}
function paintPreview(source){
  const scale=Math.min(preview.width/source.width,preview.height/source.height);
  const width=source.width*scale,height=source.height*scale;
  context.fillStyle='#202023';
  context.fillRect(0,0,preview.width,preview.height);
  context.drawImage(source,(preview.width-width)/2,(preview.height-height)/2,width,height);
}

async function renderPreview(svg){
  const copy=svg.cloneNode(true);
  copy.setAttribute('width','3072');
  copy.setAttribute('height','1554');
  copy.setAttribute('viewBox','0 0 700 354');
  const stage=copy.querySelector(':scope>g');
  stage?.removeAttribute('transform');
  const uri=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));
  try{
    const source=await loadImage(uri);
    const output=document.createElement('canvas');
    output.width=3072;
    output.height=2304;
    const ctx=output.getContext('2d');
    const light=ctx.createRadialGradient(1290,900,100,1536,1152,1900);
    light.addColorStop(0,'#434248');
    light.addColorStop(1,'#171719');
    ctx.fillStyle=light;
    ctx.fillRect(0,0,output.width,output.height);
    ctx.drawImage(source,0,(output.height-source.height)/2);
    return output;
  }finally{URL.revokeObjectURL(uri);}
}
function enableDownload(blob){
  if(downloadURL)URL.revokeObjectURL(downloadURL);
  downloadURL=URL.createObjectURL(blob);
  download.href=downloadURL;
  download.hidden=false;
}

function bagModel(surfaces,image){
  const badge=document.createElement('canvas');
  badge.width=384;
  badge.height=128;
  const label=badge.getContext('2d');
  label.fillStyle='#242327';
  label.fillRect(0,0,badge.width,badge.height);
  label.strokeStyle='#504b51';
  label.lineWidth=5;
  label.strokeRect(3,3,badge.width-6,badge.height-6);
  label.fillStyle='#efe9df';
  label.textAlign='center';
  label.textBaseline='middle';
  label.font='italic 900 81px system-ui';
  label.fillText('TANO',192,65);
  const artwork=new Map([['badge',{canvas:badge}]]);
  if(image){
    const canvas=document.createElement('canvas');
    canvas.width=image.width;
    canvas.height=image.height;
    canvas.getContext('2d').drawImage(image,0,0);
    artwork.set('bag',{canvas});
  }
  if(!surfaces.length)throw Error('No bag geometry is available.');
  const floor=surfaces.reduce((low,surface)=>Math.min(low,...surface.points.map(([,y])=>y)),Infinity);
  return {product:'bag',surfaces,level:point=>point,floor,paintMaterials:new Set(),artwork};
}

export function connectBagRender(orbit){
  document.querySelector('#liveBag').onclick=async event=>{
    const button=event.currentTarget;
    const {openPreview}=await import('../studio-preview.mjs?v=3');
    orbit.autoOrbit(false);
    openPreview(button,async()=>{
      const {surfaces,artworkURL,camera}=orbit.studioSnapshot();
      return {...bagModel(surfaces,artworkURL?await loadImage(artworkURL):null),camera};
    });
  };
  trigger.onclick=async()=>{
    if(dialog.open)return;
    const run=new AbortController();
    active=run;
    download.hidden=true;
    status.textContent='Building studio lighting…';
    dialog.showModal();
    close.focus();
    context.fillStyle='#202023';
    context.fillRect(0,0,preview.width,preview.height);
    let fallback,rendering=false;
    function show(source){
      if(!run.signal.aborted&&active===run)paintPreview(source);
    }
    try{
      const {surfaces,camera,artworkURL,svg}=orbit.studioSnapshot();
      fallback=renderPreview(svg);
      fallback.then(output=>{if(!rendering)show(output);},()=>{});
      const [{renderRealView},image]=await Promise.all([
        import('../real-view.mjs?v=bag-render'),
        artworkURL?loadImage(artworkURL):null
      ]);
      run.signal.throwIfAborted();
      rendering=true;
      const {blob}=await renderRealView({
        model:bagModel(surfaces,image),
        camera,signal:run.signal,preview:show,
        status:message=>{if(active===run)status.textContent=message;}
      });
      if(run.signal.aborted||active!==run)return;
      enableDownload(blob);
      status.textContent='Studio render ready';
    }catch{
      if(run.signal.aborted||active!==run)return;
      try{
        const output=await fallback;
        if(!output)throw Error('No preview is available.');
        show(output);
        const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
        if(run.signal.aborted||active!==run)return;
        if(!blob)throw Error('No PNG is available.');
        enableDownload(blob);
        status.textContent='High-resolution preview ready. Studio lighting is unavailable on this device.';
      }catch{
        if(!run.signal.aborted&&active===run)status.textContent='The render could not finish. Close Render View to try again.';
      }
    }
  };
  close.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    active?.abort();
    active=null;
    if(downloadURL)URL.revokeObjectURL(downloadURL);
    downloadURL=null;
    download.removeAttribute('href');
    trigger.focus({preventScroll:true});
  });
}
