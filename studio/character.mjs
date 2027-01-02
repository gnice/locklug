import {portraitRig,stand,controls,handles} from './pose.mjs?v=flow-13';
export * as riderPose from './pose.mjs?v=flow-13';
let portraitEdits={};
import {looks,esc,palette,collection,dress,thumbnail,wardrobe,styles,texture,svg,prints,printableTop} from './kit-art.mjs?v=atlas1';
import {fields,defaults,draft,panelArt,sheet,markWarnings} from './kit-pattern.mjs?v=hair-17';

import {bodyMesh,headwear} from './cyclist.mjs?v=hair-17';
// Portrait only. Weight over the planted leg, opposite foot turned out,
// with the shoulder line countering the slope of the pelvis.
export const pose={standing:true,height:1800,build:.96,shoulderWidth:385,
  hip:[0,936,61],shoulder:[-12,1402,7],neck:[6,1504,0],head:[33,1661,-8],
  sides:[-1,1].map(side=>{
    const planted=side===1;
    const ankle=planted?[-58,91,141]:[126,91,-175];
    const toe=planted?.12:-.33;
    return {side,hip:[-side*21,936+side*13,61+side*88],
      shoulder:[-12+side*28,1402-side*15,7+side*192],
      elbow:planted?[-22,1109,308]:[-80,1151,-272],
      wrist:planted?[52,860,325]:[90,952,-208],
      pointing:planted?[.20,-.98,.015]:[.46,-.87,.18],
      knee:planted?[1,504,139]:[142,492,-102],ankle,
      footPoint:(x,y,z=0)=>{
        const f=115+x*1800,w=z*1800;
        return [ankle[0]+f*Math.cos(toe)-w*Math.sin(toe),8+y*1800,
          ankle[2]+f*Math.sin(toe)+w*Math.cos(toe)];
      }};
  })};
const storage='locklug.character.v1';
const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16));
// Stored independently so a saved outfit can be worn by the current rider.
const skinKey='locklug.rider.skin.v1';
const tones=['#fde4ce','#edbc95','#bc805d','#814a33','#482819','#281713'];
export function skinAt(value){
  const i=Math.min(tones.length-2,Math.floor(value/20)),t=value/20-i;
  const next=rgb(tones[i+1]);
  return '#'+rgb(tones[i]).map((v,j)=>Math.round(v+(next[j]-v)*t).toString(16).padStart(2,'0')).join('');
}
function skinPosition(hex){
  const target=rgb(hex);
  let best=Infinity,position=0;
  for(let i=0;i<=100;i++){
    const error=rgb(skinAt(i)).reduce((sum,v,j)=>sum+(v-target[j])**2,0);
    if(error<best){best=error;position=i;}
  }
  return position;
}
const riderKey='locklug.rider.body.v1';
const hairOptions={auto:'Default',crop:'Textured crop',buzz:'Buzz cut',crew:'Crew cut',
  undercut:'Messy undercut',swept:'Swept back',bun:'Tied up'};
function appearance(kit){
  return {bodyType:kit.bodyType==='female'?'female':'male',
    hairStyle:Object.hasOwn(hairOptions,kit.hairStyle)?kit.hairStyle:'auto',shape:shapeOf(kit)};
}
function rememberRider(kit){
  try{
    localStorage.setItem(skinKey,kit.skin);
    localStorage.setItem(riderKey,JSON.stringify(appearance(kit)));
    const url=new URL(location.href);
    if(url.searchParams.has('body')){
      url.searchParams.set('body',kit.bodyType);
      history.replaceState(history.state,'',url);
    }
  }catch{} // Private browsing can disable storage.
}
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const button=(id,text,active=false)=>'<button id="'+id+'" aria-pressed="'+active+'">'+text+'</button>';
const proportions={shoulders:'Shoulders',chest:'Chest',waist:'Waist',hips:'Hips',arms:'Upper arms',forearms:'Forearms',thighs:'Thighs',calves:'Calves'};
const rangeFor=id=>id==='calves'?40:20;
export function shapeOf(kit){
  return Object.fromEntries(Object.keys(proportions).map(id=>[id,
    Number.isFinite(kit.shape?.[id])?clamp(kit.shape[id],-rangeFor(id),rangeFor(id)):0]));
}
// Normalize retired headwear before validating saved outfits and loading ride packets.
function currentOutfit(record){
  if(record?.kit?.headgear!=='cap')return record;
  return {...record,kit:{...record.kit,headgear:'hair'}};
}
function readKits(){
  try{
    return JSON.parse(localStorage.getItem(storage)||'[]').map(currentOutfit).filter(({kit,measures})=>
      Object.entries(styles).every(([id,options])=>kit[id]===undefined||Object.hasOwn(options,kit[id]))&&
      (kit.fit===undefined||Number.isFinite(kit.fit)&&kit.fit>=0&&kit.fit<=100)&&
      (kit.bottomFit===undefined||Number.isFinite(kit.bottomFit)&&kit.bottomFit>=0&&kit.bottomFit<=100)&&
      (kit.sockHeight===undefined||Number.isFinite(kit.sockHeight)&&kit.sockHeight>=0&&kit.sockHeight<=33)&&
      typeof kit.name==='string'&&typeof kit.team==='string'&&Number.isInteger(kit.style)&&looks[kit.style]&&
      typeof kit.logo==='string'&&Number.isFinite(kit.ratio)&&kit.ratio>0&&
      ['front','back','sleeve'].every(zone=>['x','y','size'].every(id=>Number.isFinite(kit.marks[zone][id])))&&
      draft({...defaults(),...measures},kit.long,kit).length&&['jersey','shorts','socks','helmet','accent','skin'].every(k=>/^#[a-f0-9]{6}$/i.test(kit[k]))&&
      (!kit.logo||/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(kit.logo)));
  }catch{return [];}
}
async function raster(src,size){
  const img=new Image();
  img.src=src;
  await img.decode();
  const canvas=document.createElement('canvas');
  const ratio=img.naturalWidth/img.naturalHeight;
  canvas.width=Math.max(1,Math.round(size*Math.min(ratio,1)));
  canvas.height=Math.max(1,Math.round(size*Math.min(1/ratio,1)));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  return canvas;
}
function modelKit(k,atlas){
  atlas.garment={top:k.top,bottom:k.bottom,long:k.long};
  return {atlas,bodyMesh,headwear,...appearance(k),bottomFit:k.bottomFit??k.fit,long:k.long,top:k.top,bottom:k.bottom,sockHeight:k.sockHeight,
    glasses:k.glasses,shoes:k.shoes,fit:k.fit,headgear:k.headgear,gloves:k.gloves,
    shirt:rgb(k.jersey),shorts:rgb(k.shorts),accent:rgb(k.accent),
    socks:rgb(k.socks),helmet:rgb(k.helmet),skin:rgb(k.skin)};
}
export function initialKit(saved,search=location.search){
  if(worn)return worn;
  const params=new URLSearchParams(search);
  const value=params.get('look');
  const look=collection.some(([id])=>id===value)?value:null;
  const kits=saved??readKits();
  const record=(!look&&currentOutfit(kits[0]))||{kit:dress(look||'city'),measures:defaults()};
  // Migrate an explicitly chosen color, never the old preset defaults.
  let skin=kits.find(({kit})=>kit.customSkin)?.kit.skin??dress('race').skin;
  try{
    const value=localStorage.getItem(skinKey);
    if(/^#[a-f0-9]{6}$/i.test(value))skin=value;
  }catch{}
  // Start the portrait and bike with the same clean look. Keep saved
  // measurements, proportions and wardrobe records untouched.
  let shape=shapeOf(record.kit);
  try{
    const savedBody=JSON.parse(localStorage.getItem(riderKey));
    if(savedBody)shape=shapeOf(savedBody);
  }catch{}
  const bodyType=params.get('body')==='female'?'female':'male';
  return {...record,kit:{...record.kit,shape,skin,bodyType,hairStyle:'crop',glasses:'none'}};
}
// One current atlas. The rail, the on-bike model and the portrait share
// both the image decode in flight and the final high-resolution canvas.
let artworkCache;
function garmentAtlas(k,m){
  const key=JSON.stringify([k,m]);
  if(artworkCache?.key===key)return artworkCache.ready;
  const dims=Object.fromEntries(draft(m,k.long,k).map(p=>[p.zone,p]));
  const ready=raster('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(texture(k,dims)),2048);
  artworkCache={key,ready};
  ready.catch(()=>{if(artworkCache?.ready===ready)artworkCache=null;});
  return ready;
}
export function preparePreview(){
  const {kit,measures}=initialKit();
  return garmentAtlas({...wardrobe,...kit},{...defaults(),...measures});
}
const kitModels=new WeakMap();
export async function previewKit(record){
  worn??=currentOutfit(record)??initialKit();
  return previewOutfit(worn);
}
// Garage previews must not lock the Studio's active outfit on first render.
export async function previewOutfit(record){
  const {kit,measures}=record,k={...wardrobe,...kit};
  const atlas=await garmentAtlas(k,{...defaults(),...measures});
  if(!kitModels.has(atlas))kitModels.set(atlas,modelKit(k,atlas));
  return kitModels.get(atlas);
}
let worn,prepared;
// The standing topology has a separate slot from the pedaling mesh.
// Reuse just the most recent portrait, invalidating it on fit or pose edits.
export function preparePortrait(kit,dimensions,build){
  const signature=JSON.stringify([dimensions,portraitEdits]);
  if(prepared?.atlas===kit.atlas&&prepared.signature===signature)return;
  const standing=stand(portraitRig(pose,dimensions),portraitEdits);
  const model={...kit};
  prepared={model,atlas:kit.atlas,signature,faces:build(model,standing)};
}
// Install the thumbnail layout in the same shadow-root update as the buttons.
// An async @import lets the full-size garment SVGs paint before the strip is styled.
const outfitStyles=`
*{box-sizing:border-box}
:host{color-scheme:dark;font:14px/1.25 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#bfc9c4;--lilac:#d0baff}
.line{display:grid;grid-template-columns:32px minmax(0,1fr) 32px;height:100%;align-items:center;gap:4px;padding-inline:12px}
.items{position:relative;display:flex;align-items:center;gap:5px;scrollbar-width:none;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;touch-action:pan-x pan-y}
.items::-webkit-scrollbar{display:none}
button{border:0;background:none;font:inherit;color:inherit;padding:0;cursor:pointer}
button:focus-visible{outline:2px solid var(--lilac);outline-offset:-2px;border-radius:6px}
.arrow{font:26px/1 sans-serif;min-height:46px}
.arrow:disabled{opacity:.24;cursor:default}
.look{display:grid;justify-items:center;gap:2px;flex:0 0 104px;min-width:0;grid-template-columns:minmax(0,1fr);padding-block:1px;scroll-snap-align:start}
.look span:last-child{max-width:102px;font-size:13px;letter-spacing:.01em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.look[aria-pressed=true]{color:var(--lilac);font-weight:600}
.look svg{width:56px;height:60px;display:block;filter:drop-shadow(0 2px 2px #0007)}
.look[aria-pressed=true] svg{filter:drop-shadow(0 1px 5px #b79cff66)}
@media(hover:hover){.look:hover,.arrow:enabled:hover{color:white}}
@media(max-width:780px),(max-height:540px){
 .line{grid-template-columns:22px minmax(0,1fr) 22px;gap:0;padding-inline:2px}
 .look{font-size:12px;flex:0 0 98px;gap:2px}
 .look span:last-child{max-width:96px;font-size:12px}
 .look svg{height:48px;width:46px}
}
@media(max-height:540px) and (orientation:landscape){.look svg{height:39px}}
`;

function mountRail(host,record,saved,choose,reselect,preview=false){
  const root=host.shadowRoot??host.attachShadow({mode:'open'});
  const items=collection.map(([id,name])=>({id,name,kit:dress(id)}));
  for(const entry of saved)items.push({name:entry.kit.name,kit:entry.kit,saved:entry});
  const current=record.kit;
  const fromCloset=saved.findIndex(({kit})=>kit.name===current.name&&kit.top===current.top&&kit.jersey===current.jersey);
  let active=fromCloset>=0?collection.length+fromCloset:items.findIndex(i=>i.id===(current.outfit||'race'));
  root.innerHTML='<style>'+outfitStyles+'</style><div class="line" role="group" aria-label="Outfit carousel">'+
    '<button class="arrow" type="button" aria-label="Previous outfits">‹</button><div class="items">'+
    items.map((item,i)=>'<button type="button" class="look" aria-pressed="'+(active===i)+'" title="'+esc(item.name)+'">'+
      '<span aria-hidden="true">'+thumbnail(item.kit,'outfit'+i)+'</span><span>'+esc(item.name)+'</span></button>').join('')+
    '</div><button class="arrow" type="button" aria-label="Next outfits">›</button></div>';
  const lane=root.querySelector('.items'),[prev,next]=root.querySelectorAll('.arrow');
  const buttons=Array.from(lane.children);
  const indicate=i=>{
    if(i<0)return;
    const button=buttons[i];
    button.setAttribute('aria-pressed',i===active);
    button.title=items[i].name+(preview&&i===active?' · Click again to edit':'');
  };
  indicate(active);
  const arrows=()=>{
    prev.disabled=lane.scrollLeft<2;
    next.disabled=lane.scrollLeft+lane.clientWidth>=lane.scrollWidth-2;
  };
  const reveal=i=>{
    const left=buttons[i].offsetLeft-lane.scrollLeft;
    const right=left+buttons[i].offsetWidth-lane.clientWidth;
    if(left<0||right>0)lane.scrollLeft+=left<0?left:right;
  };
  const move=dir=>lane.scrollBy({left:dir*Math.max(100,lane.clientWidth*.8),
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  lane.onscroll=arrows;
  buttons.forEach((el,i)=>{
    el.onclick=()=>{
      if(active===i){reselect();return;}
      const prevIndex=active;
      active=i;indicate(prevIndex);indicate(i);reveal(i);choose(items[i]);
    };
    el.onkeydown=e=>{
      const index=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1})[e.key];
      if(index===undefined)return;
      e.preventDefault();
      const j=clamp(index,0,buttons.length-1);
      buttons[j].focus({preventScroll:true});reveal(j);
    };
  });
  const observer=new ResizeObserver(()=>{if(active>=0)reveal(active);arrows();});
  observer.observe(lane);observer.observe(buttons[0]);
  return ()=>observer.disconnect();
}

function changeLook(item,kit,measures){
  if(item.saved)return {kit:{...wardrobe,...structuredClone(item.kit),...appearance(kit),skin:kit.skin},measures:{...defaults(),...item.saved.measures}};
  return {kit:{...dress(item.id,kit),...appearance(kit)},measures};
}

export function previewRail(host,apply,reselect){
  const closet=readKits();
  let record=initialKit(closet);
  return mountRail(host,record,closet,item=>{
    record=changeLook(item,record.kit,record.measures);
    worn=record;
    apply();
  },reselect,true);
}

export function openStudio(api){
  const dialog=document.createElement('dialog');
  dialog.id='characterStudio';
  dialog.setAttribute('aria-label','Rider Studio');
  dialog.style.cssText='position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;overflow:hidden';
  const host=document.createElement('div');
  host.style.height='100%';
  dialog.append(host);
  document.body.append(dialog);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<link rel="stylesheet" href="'+new URL('./character.css?v=tops-1',import.meta.url)+'">'+
    '<main><header><div class="brand">LOCKLUG</div><h1>Rider Studio</h1><button id="close" aria-label="Close Rider Studio">×</button></header>'+
    '<div id="outfitStrip"></div>'+
    '<div class="stage"><canvas aria-label="Rider wearing your kit. Drag to turn."></canvas><div id="flat" hidden></div>'+
    '<div class="caption"><div class="tag">Outfit</div><div id="look"></div></div>'+
    '<button id="sunset" aria-label="Cinematic lighting" aria-pressed="true" title="Switch to neutral lighting"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><span>Dusk</span></button>'+
    '<div id="turn" class="row">'+button('front','Front',true)+button('back','Back')+button('full','Full body')+button('detail','Detail')+button('pose','Pose')+'</div>'+
    '<button id="resetPose" hidden>Reset pose</button></div>'+
    '<aside><nav aria-label="Kit editor">'+button('outfits','Outfits',true)+button('body','Body')+button('team','Team')+button('patterns','Patterns')+'</nav>'+
    '<div id="panel"></div><div id="status" role="status"></div><footer><button id="save">Save kit</button><button id="wear" class="primary" disabled>Wear on bike →</button></footer></aside></main>';
  const $=id=>root.getElementById(id),panel=$('panel'),canvas=root.querySelector('canvas');
  const message=text=>$('status').textContent=text;
  let closet=readKits(),{kit:k,measures:m}=structuredClone(initialKit(closet));
  k={...wardrobe,...k};m={...defaults(),...m};
  let zone='front',tab='outfits',garment='jersey',mirror=false,detail=false,full=false,dusk=!document.body.hasAttribute('data-neutral-rider'),yaw=Math.PI*.585;
  let faces,current,revision=0,frame,refresh,upload=0;
  const standing=portraitRig(pose,api.dimensions);
  let portrait=stand(standing,portraitEdits),poseDirty=false,posing=false;
  function applyPose(edits){
    portraitEdits=edits;
    poseDirty=true;
    redraw();
  }
  const showPins=handles(canvas,applyPose);
  $('pose').setAttribute('aria-pressed','false');
  $('pose').title='Drag joints to pose the rider';
  $('pose').onclick=()=>{
    posing=!posing;
    canvas.parentElement.toggleAttribute('data-posing',posing);
    $('resetPose').hidden=!posing;
    $('pose').textContent=posing?'Done':'Pose';
    $('pose').setAttribute('aria-pressed',posing);
    if(posing&&!full)$('full').click();
    if(posing)turn(Math.PI/2);
    else redraw();
  };
  $('resetPose').onclick=()=>applyPose({});
  const pieces=()=>draft(m,k.long,k);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let gust;
  function wake(){if(!document.hidden)redraw();}
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  function redraw(){
    clearTimeout(gust);
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(drawPortrait);
  }
  function drawPortrait(){
    if(!dialog.open||!faces)return;
    if(poseDirty){
      portrait=stand(standing,portraitEdits);
      faces=api.model(current,portrait);
      poseDirty=false;
    }
    if(!api.draw(canvas,faces,current.atlas,yaw,full,detail,dusk,portrait,project=>{
      showPins(posing?controls(portrait,project):[],portraitEdits);
    })){
      showPins([],{});
      $('flat').hidden=false;
      const p=pieces()[Math.sin(yaw)<0?1:0];
      $('flat').innerHTML=svg(p.w,p.h,panelArt(k,p,'fallback'));
      message('3D unavailable on this device. Showing your flat artwork.');
    }else{
      $('flat').hidden=true;
      // Redraw only the GPU breeze. Pose/model buffers stay resident.
      if(!reduced.matches&&!document.hidden)gust=setTimeout(redraw,1000/30-5);
    }
  }
  function setLighting(){
    document.body.toggleAttribute('data-neutral-rider',!dusk);
    const light=$('sunset');
    light.setAttribute('aria-pressed',dusk);
    light.querySelector('span').textContent=dusk?'Dusk':'Studio';
    light.title=dusk?'Switch to neutral lighting':'Switch to cinematic lighting';
  }
  setLighting();
  $('sunset').onclick=()=>{
    dusk=!dusk;
    setLighting();
    redraw();
  };
  let lastAtlas,firstPortrait=true;
  function update(reuse=false,fitOnly=false){
    // Geometry reuse is safe only if the last applied garment and sock cut match.
    if(!reuse)lastAtlas=null;
    $('look').textContent=k.name;
    const rev=++revision;
    $('wear').disabled=true;
    cancelAnimationFrame(refresh);
    refresh=requestAnimationFrame(async()=>{
      try{
        lastAtlas??=garmentAtlas(k,m);
        const atlas=await lastAtlas;
        if(rev!==revision||!dialog.open)return;
        if(fitOnly&&current?.atlas===atlas&&current.sockHeight===k.sockHeight&&
          current.glasses===k.glasses&&current.shoes===k.shoes&&current.bodyType===k.bodyType&&
          current.hairStyle===k.hairStyle&&rgb(k.skin).every((v,i)=>v===current.skin[i])){
          current.fit=k.fit;
          current.bottomFit=k.bottomFit??k.fit;
          current.shape=shapeOf(k);
        }else if(firstPortrait&&prepared?.atlas===atlas&&
          (!prepared.look||prepared.look===JSON.stringify(k))&&
          prepared.signature===JSON.stringify([api.dimensions,portraitEdits])){
          current=prepared.model;
          faces=prepared.faces;
        }else current=modelKit(k,atlas);
        if(!firstPortrait||!faces)faces=api.model(current,portrait);
        firstPortrait=false;
        prepared=null;
        $('wear').disabled=false;
        clearTimeout(gust);
        cancelAnimationFrame(frame);
        drawPortrait();
      }catch(e){lastAtlas=null;message('Preview unavailable. '+e.message);}
    });
  }
  function turn(angle){
    yaw=angle;
    $('front').setAttribute('aria-pressed',Math.sin(yaw)>.95);
    $('back').setAttribute('aria-pressed',Math.sin(yaw)<-.95);
    redraw();
  }
  $('front').onclick=()=>turn(Math.PI/2);
  $('back').onclick=()=>turn(-Math.PI/2);
  $('full').onclick=()=>{
    detail=false;
    $('detail').setAttribute('aria-pressed',false);
    full=!full;
    $('look').parentElement.hidden=false;
    canvas.parentElement.classList.toggle('full',full);
    $('full').textContent=full?'Closer':'Full body';
    $('full').setAttribute('aria-pressed',full);
    redraw();
  };
  $('detail').onclick=()=>{
    detail=!detail;full=false;canvas.parentElement.classList.remove('full');
    $('look').parentElement.hidden=detail;
    $('full').textContent='Full body';
    $('full').setAttribute('aria-pressed',false);
    $('detail').setAttribute('aria-pressed',detail);
    redraw();
  };
  let lastX;
  canvas.onpointerdown=e=>{lastX=e.clientX;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    turn(yaw-(e.clientX-lastX)*.013);lastX=e.clientX;
  };
  function select(id,label,options,value=k[id]){
    return '<label class="choice"><span>'+label+'</span><select id="'+id+'">'+Object.entries(options).map(([key,name])=>
      '<option value="'+key+'"'+(String(value)===key?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>';
  }
  function slider(id,label,min,max,unit,value=k[id]){
    return '<label class="adjust"><span>'+label+' <output id="'+id+'Value">'+value+unit+'</output></span>'+
      '<input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" id="'+id+'" value="'+value+'"></label>';
  }
  let detach;
  function refreshStrip(){
    detach?.();
    detach=mountRail($('outfitStrip'),{kit:k},closet,item=>{
      ({kit:k,measures:m}=changeLook(item,k,m));
      if(detail)$('detail').click();
      turn(Math.PI*.585);
      $('outfits').click();
      update();
    },()=>$('outfits').click());
  }
  function body(){
    k.shape=shapeOf(k);
    if(!full)$('full').click();
    turn(Math.PI/2);
    panel.innerHTML='<section class="rail">'+
      '<div class="row equal" role="group" aria-label="Rider body">'+
      button('male','Male',k.bodyType==='male')+button('female','Female',k.bodyType==='female')+'</div>'+
      select('hairStyle','Hair',hairOptions)+
      '<div class="tone" style="--ramp:linear-gradient(to right,'+tones.join(',')+')">'+
      slider('skinTone','Skin tone',0,100,'',skinPosition(k.skin))+
      '<input type="color" id="skin" aria-label="Custom skin color" value="'+k.skin+'"></div>'+
      Object.entries(proportions).map(([id,label])=>
      slider(id,label,-rangeFor(id),rangeFor(id),'%',k.shape[id])).join('')+
      '<button id="resetShape">Reset body</button></section>'+
      '<p>For the 3D rider only. Bike fit and sewing patterns use your measurements.</p>';
    for(const type of ['male','female'])$(type).onclick=()=>{
      k.bodyType=type;
      for(const id of ['male','female'])$(id).setAttribute('aria-pressed',type===id);
      update(true);
    };
    $('hairStyle').onchange=e=>{k.hairStyle=e.target.value;update(true);};
    const applySkin=(hex,position)=>{
      k.skin=$('skin').value=hex;
      $('skinTone').value=position;
      $('skinToneValue').textContent=position;
      update(true);
    };
    $('skinTone').oninput=e=>applySkin(skinAt(+e.target.value),+e.target.value);
    $('skin').oninput=e=>applySkin(e.target.value,skinPosition(e.target.value));
    for(const id of Object.keys(proportions))$(id).oninput=e=>{
      k.shape[id]=Number(e.target.value);
      $(id+'Value').textContent=k.shape[id]+'%';
      update(true,true);
    };
    $('resetShape').onclick=()=>{
      k.shape=shapeOf({});
      for(const id of Object.keys(proportions)){
        $(id).value=0;
        $(id+'Value').textContent='0%';
      }
      update(true,true);
    };
  }
  function outfits(){
    k.bottomFit??=k.fit;
    panel.innerHTML='<section class="rail">'+
      select('style','Colorway',{'':'Custom',...looks.map(row=>row[0])},looks[k.style][1]===k.jersey?k.style:'')+
      select('top','Top',styles.top,k.long?'long':k.top)+
      '<div id="fabricRow" '+(printableTop(k.top)?'':'hidden')+'>'+select('fabric','Print',prints,k.print??'solid')+'</div>'+
      select('bottom','Bottoms',styles.bottom)+
      select('headgear','Headwear',styles.headgear)+
      select('glasses','Sunglasses',styles.glasses)+
      select('gloves','Hands',styles.gloves)+
      select('shoes','Shoes',styles.shoes)+
      slider('sockHeight','Sock height',0,33,' cm')+
      '<div id="loose" '+(k.top==='jersey'?'hidden':'')+'>'+slider('fit','Top ease',0,100,'%')+'</div>'+
      '<div id="lowerFit" '+(k.bottom==='bib'?'hidden':'')+'>'+slider('bottomFit','Bottoms ease',0,100,'%')+'</div>'+
      '<div class="colors">'+Object.entries({jersey:'Top',shorts:'Bottoms',accent:'Accent',helmet:'Helmet',socks:'Socks'}).map(([id,label])=>
        '<label><input type="color" id="'+id+'" value="'+k[id]+'">'+label+'</label>').join('')+'</div>'+
      '<label>Kit name<input class="block" type="text" maxlength="28" id="name" value="'+esc(k.name)+'"></label></section>'+
      (closet.length?'<section><h2>My wardrobe</h2>'+closet.map(({kit},i)=>'<div class="row"><button class="block" id="load'+i+'">'+esc(kit.name)+'</button><button id="delete'+i+'">Delete</button></div>').join('')+'</section>':'')+
      '<p>Saved kits and measurements stay in this browser. Save under a new name to keep another version.</p>';
    $('fabric').onchange=e=>{k.print=e.target.value;update();};
    $('style').onchange=e=>{
      if(!e.target.value)return;
      Object.assign(k,palette(+e.target.value));
      for(const input of panel.querySelectorAll('[type=color]'))input.value=k[input.id];
      $('name').value=k.name;
      update();
    };
    for(const id of Object.keys(styles))$(id).onchange=e=>{
      if(id==='top'){
        k.long=e.target.value==='long';
        k.top=k.long?'jersey':e.target.value;
        if(['linen','gravel'].includes(k.top)&&k.marks.front.x===50&&k.marks.front.y===34&&k.marks.front.size===46)
          Object.assign(k.marks.front,{x:68,y:32,size:19});
        if(!['linen','gravel'].includes(k.top)&&k.marks.front.x===68&&k.marks.front.y===32&&k.marks.front.size===19)
          Object.assign(k.marks.front,{x:50,y:34,size:46});
      }else k[id]=e.target.value;
      $('fabricRow').hidden=!printableTop(k.top);
      $('loose').hidden=k.top==='jersey';
      $('lowerFit').hidden=k.bottom==='bib';
      const needsLegs=id==='shoes'||id==='bottom';
      if(needsLegs!==full)$('full').click();
      if(detail)$('detail').click();
      turn(Math.PI*(id==='shoes'?.36:id==='bottom'?.30:.57));
      update(id==='glasses'||id==='shoes');
    };
    for(const id of ['sockHeight','fit','bottomFit'])$(id).oninput=e=>{
      k[id]=+e.target.value;
      $(id+'Value').textContent=k[id]+(id==='sockHeight'?' cm':'%');
      if(id!=='fit'&&!full)$('full').click();
      update(true,id!=='sockHeight');
    };
    // Re-map printed artwork to the final eased dimensions after the drag.
    $('fit').onchange=$('bottomFit').onchange=()=>update();
    for(const el of panel.querySelectorAll('[type=color]'))el.oninput=()=>{
      if(el.id==='jersey')$('style').value='';
      k[el.id]=el.value;
      if(el.id==='socks'&&!full)$('full').click();
      update();
    };
    $('name').oninput=e=>{$('look').textContent=k.name=e.target.value;};
    closet.forEach(({kit,measures},i)=>{
      $('load'+i).onclick=()=>{
        ({kit:k,measures:m}=changeLook({kit,saved:{measures}},k,m));
        refreshStrip();outfits();update();panel.scrollTop=0;message('Loaded '+k.name);
      };
      $('delete'+i).onclick=()=>{
        if($('delete'+i).textContent==='Delete'){$('delete'+i).textContent='Confirm';return;}
        store(closet.filter((_,j)=>j!==i),'Kit removed.');
      };
    });
  }
  function store(next,note){
    try{localStorage.setItem(storage,JSON.stringify(next));}
    catch{message('Could not save. Check browser storage or try a smaller logo.');return;}
    closet=next;refreshStrip();
    if(tab==='outfits')outfits();
    message(note);
  }
  $('save').onclick=()=>{
    if(!k.name.trim()){message('Enter a kit name under Outfits.');return;}
    rememberRider(k);
    store([structuredClone({kit:k,measures:m}),...closet.filter(v=>v.kit.name!==k.name)],'Saved '+k.name+' on this device.');
  };
  function team(){
    const mark=k.marks[zone];
    panel.innerHTML='<h2>Team identity</h2><p>Add a wordmark or use your own artwork. Files stay on this device.</p>'+
      (k.logo?'<button class="block" id="clear">Remove logo</button>':'<label>Team name<input id="word" class="block" maxlength="24" value="'+esc(k.team)+'" placeholder="Leave blank for no mark"></label>')+
      '<label class="upload">'+(k.logo?'Replace':'Add')+' logo · PNG, JPG or SVG<input type="file" id="file" accept="image/png,image/jpeg,image/svg+xml"></label>'+
      '<section><div class="row equal">'+[['front','Chest'],['back','Back'],['sleeve','Sleeves']].map(([id,name])=>button('zone'+id,name,id===zone)).join('')+'</div>'+
      '<label class="row block"><input id="show" type="checkbox" '+(mark.on?'checked':'')+'>Show on '+(zone==='sleeve'?'both sleeves':zone)+'</label>'+
      '<div id="place"></div><div class="warning" id="warning"></div><p>Tap or drag on this panel to position the mark. Check the edges before printing.</p>'+
      [['size','Width',10,65],['x','Across',25,75],['y','Down',zone==='sleeve'?38:22,zone==='sleeve'?82:69]].map(([id,label,min,max])=>
        '<label><span class="spread">'+label+'<output id="'+id+'Val">'+mark[id]+'%</output></span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+mark[id]+'"></label>').join('')+'</section>';
    const proof=()=>{
      const p=pieces().find(p=>p.zone===zone);
      $('place').innerHTML=svg(p.w,p.h,panelArt(k,p,'mark'));
      for(const id of ['size','x','y']){
        $(id).value=mark[id];
        $(id+'Val').textContent=mark[id]+'%';
      }
      $('show').checked=mark.on;
      $('warning').textContent=markWarnings(k,[p]);
    };
    proof();
    const change=()=>{proof();update();};
    if($('word'))$('word').oninput=e=>{k.team=e.target.value;k.customTeam=true;mark.on=true;change();};
    if($('clear'))$('clear').onclick=()=>{k.logo='';team();update();};
    $('file').onchange=async e=>{
      const file=e.target.files[0];
      if(!file)return;
      if(file.size>12e6){message('Choose a logo smaller than 12 MB.');return;}
      const token=++upload,url=URL.createObjectURL(file);
      try{
        const img=await raster(url,1800);
        if(token!==upload||!dialog.open)return;
        k.logo=img.toDataURL('image/png');k.ratio=img.width/img.height;
        mark.on=true;team();update();message('Logo added. Check print sharpness at actual size.');
      }catch{message('Could not read this image. Try a transparent PNG.');}
      finally{URL.revokeObjectURL(url);}
    };
    for(const key in k.marks)$('zone'+key).onclick=()=>{
      zone=key;
      turn(zone==='back'?-Math.PI/2:zone==='sleeve'?.18:Math.PI/2);
      team();
    };
    $('show').onchange=e=>{mark.on=e.target.checked;change();};
    for(const id of ['size','x','y'])$(id).oninput=e=>{mark.on=true;mark[id]=+e.target.value;change();};
    const move=e=>{
      const r=$('place').firstElementChild.getBoundingClientRect();
      mark.x=clamp(Math.round(100*(e.clientX-r.left)/r.width),25,75);
      mark.y=clamp(Math.round(100*(e.clientY-r.top)/r.height),+$('y').min,+$('y').max);
      mark.on=true;change();
    };
    $('place').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e);};
    $('place').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e);};
  }
  function patterns(){
    const loose=k.top!=='jersey',casual=k.bottom!=='bib',cargo=k.bottom==='cargo';
    const relaxed=garment==='jersey'?loose:casual;
    const tips=garment==='jersey'?(['linen','gravel'].includes(k.top)?'Split the front along the center guide. Fit the bands, collar, chest pocket and buttons on a sample. Keep artwork clear of the opening.':
      ['tee','crew'].includes(k.top)?'Relaxed raglan with 9 cm extra length. Test neckband stretch and head clearance.':
      'Pullover with rear pocket. Check neckband stretch and head clearance.'):
      (casual?'Elastic waist. '+(['pants','chino'].includes(k.bottom)?'Check cuff clearance.':cargo?'Adds 8 cm to shorts inseam.':'Adds 3.5 cm to shorts inseam.')+
      (['regular','chino'].includes(k.bottom)?'':' Test patch pockets and flaps on the bike.'):'Unpadded shorts. Supply waist elastic separately.');
    panel.innerHTML='<h2>Print & sew</h2><p>Prototype for '+(relaxed?'stretch knit':'four-way stretch')+'. The rider previews the style only. Test fit before transfer.</p>'+
      '<div class="row equal">'+button('jersey',styles.top[k.long?'long':k.top],garment==='jersey')+button('shorts',styles.bottom[k.bottom],garment==='shorts')+'</div><div id="proof"></div><div class="warning" id="warning"></div>'+
      '<p>'+tips+'</p>'+
      '<details open><summary>Measurements · cm</summary><div class="fields">'+Object.entries(fields).filter(([key])=>
        (garment==='jersey'?['chest','waist','hip','neck','length','arm',...(k.long||['linen','crew'].includes(k.top)?['long','wrist']:['short'])]:['waist','hip','thigh','rise',...(['pants','chino'].includes(k.bottom)?['pantsLength','ankle']:casual?['inseam']:['leg','inseam'])]).concat(relaxed?[]:['ease'],'seam','bleed').includes(key)).map(([key,[label,,min,max]])=>
        '<label class="small">'+label+'<input type="number" step=".1" required min="'+min+'" max="'+max+'" id="measure'+key+'" value="'+m[key]+'"></label>').join('')+'</div></details>'+
      '<section><label class="row"><input type="checkbox" id="mirror" '+(mirror?'checked':'')+'>Mirror sublimation artwork</label>'+
      '<p>Mirror once, here or in your printer. Use actual size for both SVGs and verify the 100 mm square. Confirm logo sharpness and color on a swatch.</p>'+
      '<button class="block" id="sew">Sewing pattern SVG ↓</button><button class="primary block" id="print">Sublimation SVG ↓</button><p id="dims"></p>'+
      '<p>Cut after transfer using the separate pattern. Align the crosshairs outside the bleed. Dashed lines show stitching and folds. Allowance includes single-turn hems. Verify placement and adjust for fabric shrinkage first.</p></section>';
    const proof=()=>{
      $('proof').innerHTML=pieces().filter(p=>garment==='jersey'?['front','back','sleeve'].includes(p.zone):p.zone==='shorts').slice(0,4).map((p,i)=>svg(p.w,p.h,panelArt(k,p,'check'+i))).join('');
      $('warning').textContent=garment==='jersey'?markWarnings(k,pieces()):'';
      const file=sheet({...k,logo:''},m,'print',mirror,garment);
      $('dims').textContent='Artwork sheet · '+file.match(/width="(\d+)mm/)[1]+' × '+file.match(/height="(\d+)mm/)[1]+' mm';
    };
    proof();
    for(const id of ['jersey','shorts'])$(id).onclick=()=>{garment=id;message('');$('save').disabled=false;patterns();};
    $('mirror').onchange=e=>mirror=e.target.checked;
    for(const el of panel.querySelectorAll('[type=number]'))el.oninput=()=>{
      const next={...m};
      for(const input of panel.querySelectorAll('[type=number]'))next[input.id.slice(7)]=input.valueAsNumber;
      try{
        draft(next,k.long,k);m=next;proof();update();message('');
        $('sew').disabled=$('print').disabled=$('save').disabled=false;
      }catch(err){
        $('sew').disabled=$('print').disabled=$('save').disabled=true;
        message(err.message);
      }
    };
    for(const mode of ['sew','print'])$(mode).onclick=()=>{
      const data=sheet(k,m,mode,mirror,garment);
      const link=document.createElement('a');
      link.download='LOCKLUG-'+k.name.replace(/[^a-z0-9-]/gi,'_')+'-'+(garment==='jersey'?k.top:k.bottom)+'-'+mode+(mode==='print'&&mirror?'-mirrored':'')+'.svg';
      link.href=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
  }
  for(const [name,render] of Object.entries({outfits,body,team,patterns}))$(name).onclick=()=>{
    upload++;tab=name;message('');$('save').disabled=false;
    for(const el of root.querySelectorAll('nav button'))el.setAttribute('aria-pressed',el.id===tab);
    render();panel.scrollTop=0;
    if(name==='team')turn(zone==='back'?-Math.PI/2:zone==='sleeve'?.18:Math.PI/2);
  };
  $('close').onclick=()=>dialog.close();
  $('wear').onclick=()=>{
    rememberRider(k);
    worn=structuredClone({kit:k,measures:m});
    api.apply({...current});dialog.close();
  };
  const observer=new ResizeObserver(redraw);
  observer.observe(canvas);
  dialog.onclose=()=>{
    detach?.();observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(refresh);
    clearTimeout(gust);
    if(current&&faces&&!poseDirty&&!$('wear').disabled&&api.cachePortrait){
      prepared={model:current,atlas:current.atlas,faces,signature:JSON.stringify([api.dimensions,portraitEdits]),look:JSON.stringify(k)};
    }
    document.removeEventListener('visibilitychange',wake);
    reduced.removeEventListener('change',wake);
    dialog.remove();api.resume();
  };
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.showModal();refreshStrip();outfits();update();
}
