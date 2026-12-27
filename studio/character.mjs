import {looks,esc,palette,startingKit,thumbnail,texture,svg} from './kit-art.mjs?v=body-1';
import {fields,defaults,draft,panelArt,sheet,markWarnings} from './kit-pattern.mjs';

import {bodyMesh,headwear} from './cyclist.mjs';
export const pose={standing:true,height:1800,build:1,shoulderWidth:389,hip:[0,950,0],shoulder:[14,1418,0],
  neck:[18,1520,0],head:[39,1690,0],sides:[-1,1].map(side=>({
    side,hip:[0,950,side*89],shoulder:[14,1418,side*194],elbow:[-6,1138,side*268],
    wrist:[72,886,side*271],pointing:[.135,-.989,-side*.064],knee:[24+side*16,498,side*112],
    ankle:[side*42,91,side*143],footPoint:(x,y,z=0)=>[side*42+115+x*1800,8+y*1800,side*143+z*1800+side*(x+.064)*181]
  }))};
const storage='locklug.character.v1';
const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16));
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const button=(id,text,active=false)=>'<button id="'+id+'" aria-pressed="'+active+'">'+text+'</button>';
function readKits(){
  try{
    return JSON.parse(localStorage.getItem(storage)||'[]').filter(({kit,measures})=>
      typeof kit.name==='string'&&typeof kit.team==='string'&&Number.isInteger(kit.style)&&looks[kit.style]&&
      typeof kit.logo==='string'&&Number.isFinite(kit.ratio)&&kit.ratio>0&&
      ['front','back','sleeve'].every(zone=>['x','y','size'].every(id=>Number.isFinite(kit.marks[zone][id])))&&
      draft(measures,kit.long).length&&['jersey','shorts','socks','helmet','accent','skin'].every(k=>/^#[a-f0-9]{6}$/i.test(kit[k]))&&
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
let worn;
export function openStudio(api){
  const dialog=document.createElement('dialog');
  dialog.id='characterStudio';
  dialog.setAttribute('aria-label','Character Studio');
  dialog.style.cssText='position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;background:#101514;overflow:hidden';
  const host=document.createElement('div');
  host.style.height='100%';
  dialog.append(host);
  document.body.append(dialog);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<link rel="stylesheet" href="'+new URL('./character.css',import.meta.url)+'">'+
    '<main><header><div class="brand">LOCKLUG</div><h1>Character Studio</h1><button id="close" aria-label="Close Character Studio">×</button></header>'+
    '<div class="stage"><canvas aria-label="Rider wearing your kit. Drag to turn."></canvas><div id="flat" hidden></div>'+
    '<div class="caption"><div class="tag">Ride kit</div><div id="look"></div></div>'+
    '<div id="turn" class="row">'+button('front','Front',true)+button('back','Back')+button('full','Full body')+button('detail','Detail')+'</div></div>'+
    '<aside><nav aria-label="Kit editor">'+button('outfits','Outfits',true)+button('team','Team')+button('patterns','Patterns')+'</nav>'+
    '<div id="panel"></div><div id="status" role="status"></div><footer><button id="save">Save kit</button><button id="wear" class="primary" disabled>Wear on bike →</button></footer></aside></main>';
  const $=id=>root.getElementById(id),panel=$('panel'),canvas=root.querySelector('canvas');
  const message=text=>$('status').textContent=text;
  let closet=readKits(),{kit:k,measures:m}=structuredClone(worn??closet[0]??{kit:startingKit(),measures:defaults()});
  let zone='front',tab='outfits',garment='jersey',mirror=false,detail=false,full=false,yaw=Math.PI*.60;
  let faces,current,revision=0,frame,refresh,upload=0;
  const pieces=()=>draft(m,k.long);
  function redraw(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(!dialog.open||!faces)return;
      if(!api.draw(canvas,faces,current.atlas,yaw,full,detail)){
        $('flat').hidden=false;
        const p=pieces()[Math.sin(yaw)<0?1:0];
        $('flat').innerHTML=svg(p.w,p.h,panelArt(k,p,'fallback'));
        message('3D unavailable on this device. Showing your flat artwork.');
      }else $('flat').hidden=true;
    });
  }
  function update(){
    $('look').textContent=k.name;
    const rev=++revision;
    $('wear').disabled=true;
    cancelAnimationFrame(refresh);
    refresh=requestAnimationFrame(async()=>{
      try{
        const dims=Object.fromEntries(pieces().map(p=>[p.zone,p]));
        const atlas=await raster('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(texture(k,dims)),2048);
        if(rev!==revision||!dialog.open)return;
        current={atlas,bodyMesh,headwear,long:k.long,shirt:rgb(k.jersey),shorts:rgb(k.shorts),accent:rgb(k.accent),
          socks:rgb(k.socks),helmet:rgb(k.helmet),skin:rgb(k.skin)};
        faces=api.model(current,pose);
        $('wear').disabled=false;
        redraw();
      }catch(e){message('Preview unavailable. '+e.message);}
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
  function outfits(){
    panel.innerHTML='<section><div class="spread"><h2>Kit of the day</h2><span class="small">Drag rider to turn</span></div>'+
      '<div class="grid">'+looks.map(([name],i)=>button('style'+i,thumbnail({...palette(i),long:k.long},'tile'+i)+name,k.style===i)).join('')+'</div>'+
      '<div class="row equal">'+button('shortCut','Short sleeve',!k.long)+button('longCut','Long sleeve',k.long)+'</div></section>'+
      '<section><h2>Make it yours</h2><div class="grid">'+Object.entries({jersey:'Jersey',shorts:'Shorts',accent:'Accent',helmet:'Helmet',socks:'Socks',skin:'Skin tone'}).map(([id,label])=>
        '<label class="swatch"><input type="color" id="'+id+'" value="'+k[id]+'">'+label+'</label>').join('')+'</div>'+
      '<label>Kit name<input class="block" type="text" maxlength="28" id="name" value="'+esc(k.name)+'"></label></section>'+
      (closet.length?'<section><h2>My wardrobe</h2>'+closet.map(({kit},i)=>'<div class="row"><button class="block" id="load'+i+'">'+esc(kit.name)+'</button><button id="delete'+i+'">Delete</button></div>').join('')+'</section>':'')+
      '<p>Saved kits and measurements stay in this browser. Save under a new name to keep another version.</p>';
    looks.forEach((_,i)=>$('style'+i).onclick=()=>{Object.assign(k,palette(i));outfits();update();});
    for(const id of ['shortCut','longCut'])$(id).onclick=()=>{k.long=id==='longCut';outfits();update();};
    for(const el of panel.querySelectorAll('[type=color]'))el.oninput=()=>{
      k[el.id]=el.value;
      if(el.id==='socks'&&!full)$('full').click();
      update();
    };
    $('name').oninput=e=>{$('look').textContent=k.name=e.target.value;};
    closet.forEach(({kit,measures},i)=>{
      $('load'+i).onclick=()=>{
        k=structuredClone(kit);m={...measures};outfits();update();panel.scrollTop=0;message('Loaded '+k.name);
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
    closet=next;
    if(tab==='outfits')outfits();
    message(note);
  }
  $('save').onclick=()=>{
    if(!k.name.trim()){message('Enter a kit name under Outfits.');return;}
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
    if($('word'))$('word').oninput=e=>{k.team=e.target.value;mark.on=true;change();};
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
    panel.innerHTML='<h2>Print & sew</h2><p>Sample blocks for four-way stretch fabric. The rider previews artwork only. Enter actual body measurements and test a sample before pressing the final kit.</p>'+
      '<div class="row equal">'+button('jersey','Raglan jersey',garment==='jersey')+button('shorts','Shorts',garment==='shorts')+'</div><div id="proof"></div><div class="warning" id="warning"></div>'+
      '<p>'+(garment==='jersey'?'Pullover · two sleeves, neckband and rear pocket. Check head clearance and stretch recovery.':'Unpadded · two fronts and two backs. Supply waist elastic separately.')+'</p>'+
      '<details open><summary>Measurements · cm</summary><div class="fields">'+Object.entries(fields).filter(([key])=>
        (garment==='jersey'?['chest','waist','hip','neck','length','arm',...(k.long?['long','wrist']:['short'])]:['waist','hip','thigh','leg','rise','inseam']).concat('ease','seam','bleed').includes(key)).map(([key,[label,,min,max]])=>
        '<label class="small">'+label+'<input type="number" step=".1" required min="'+min+'" max="'+max+'" id="measure'+key+'" value="'+m[key]+'"></label>').join('')+'</div></details>'+
      '<section><label class="row"><input type="checkbox" id="mirror" '+(mirror?'checked':'')+'>Mirror sublimation artwork</label>'+
      '<p>Mirror once, here or in your printer. Use actual size for both SVGs and verify the 100 mm square. Confirm logo sharpness and color on a swatch.</p>'+
      '<button class="block" id="sew">Sewing pattern SVG ↓</button><button class="primary block" id="print">Sublimation SVG ↓</button><p id="dims"></p>'+
      '<p>Cut after transfer using the separate pattern. Align the crosshairs outside the bleed. Dashed lines show stitching and folds. Allowance includes single-turn hems. Verify placement and adjust for fabric shrinkage first.</p></section>';
    const proof=()=>{
      $('proof').innerHTML=pieces().filter(p=>garment==='jersey'?['front','back','sleeve'].includes(p.zone):p.zone==='shorts').map((p,i)=>svg(p.w,p.h,panelArt(k,p,'check'+i))).join('');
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
        draft(next,k.long);m=next;proof();update();message('');
        $('sew').disabled=$('print').disabled=$('save').disabled=false;
      }catch(err){
        $('sew').disabled=$('print').disabled=$('save').disabled=true;
        message(err.message);
      }
    };
    for(const mode of ['sew','print'])$(mode).onclick=()=>{
      const data=sheet(k,m,mode,mirror,garment);
      const link=document.createElement('a');
      link.download='LOCKLUG-'+k.name.replace(/[^a-z0-9-]/gi,'_')+'-'+garment+'-'+mode+(mode==='print'&&mirror?'-mirrored':'')+'.svg';
      link.href=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
  }
  for(const [name,render] of Object.entries({outfits,team,patterns}))$(name).onclick=()=>{
    upload++;tab=name;message('');$('save').disabled=false;
    for(const el of root.querySelectorAll('nav button'))el.setAttribute('aria-pressed',el.id===tab);
    render();panel.scrollTop=0;
    if(name==='team')turn(zone==='back'?-Math.PI/2:zone==='sleeve'?.18:Math.PI/2);
  };
  $('close').onclick=()=>dialog.close();
  $('wear').onclick=()=>{
    worn=structuredClone({kit:k,measures:m});
    api.apply({...current});dialog.close();
  };
  const observer=new ResizeObserver(redraw);
  observer.observe(canvas);
  dialog.onclose=()=>{
    observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(refresh);
    dialog.remove();api.resume();
  };
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.showModal();outfits();update();
}
