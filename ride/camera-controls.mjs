import {director} from './angles.mjs?v=film1';

const lenses=[
  ['chase','Chase','M4 19 9 5m11 14L15 5M12 6v3m0 4v5'],
  ['pov','POV','M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  ['wide','Wide','M3 17V7h18v10ZM7 12h10m-8-2-2 2 2 2m6-4 2 2-2 2'],
  ['side','Side','M2 16a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0m13 0a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0M6 16l4-7h6l-5 7H6m5 0L9 6H7m11 10L15 5h3'],
  ['drone','Drone','M4 4l16 16M4 20 20 4M2 7V2h5m10 0h5v5M2 17v5h5m10 0h5v-5'],
  ['director','Director','M3 10h18v10H3zM3 10 2 6l18-4 1 4zM7 5l3 3m3-4 3 3m-6 6 4 2-4 2Z'],
  ['front','Front','M4 7h16M4 7v4m16-4v4m-8-4v5m-2 1a2 2 0 0 1 4 0v6a2 2 0 0 1-4 0Z'],
  ['low','Low','M2 20h20M5 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 4v14M5 11h14M7 6l10 10M7 16 17 6'],
  ['orbit','Orbit','M9 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0M5 7C-6 16 10 21 20 15S12 3 8 6m-3-3v4h4'],
  ['overhead','Overhead','M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M12 6v12m-4-8h8']
];
const displays=['race','cruise','cinema'];
const byId=id=>document.getElementById(id);
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));

export function cameraModes(button,params){
  let preferred;
  try{preferred=sessionStorage.getItem('ll-lens')}catch{}
  let index=Math.max(0,lenses.findIndex(([key])=>key===(params.get('view')||preferred)));
  let hud=displays.includes(params.get('display'))?params.get('display'):'race';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const cut=director(),toggle=byId('displayMode');
  const panel=document.createElement('section');
  panel.id='shotPicker';panel.setAttribute('aria-label','Camera controls');panel.hidden=true;
  panel.innerHTML=`<div class="shotTitle"><strong>Camera</strong><button aria-label="Close camera controls">×</button></div>
    <div class="shots">${lenses.map(([id,name,path],i)=>`<button data-shot="${id}" aria-keyshortcuts="${(i+1)%10}"><small>${(i+1)%10}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${name}</button>`).join('')}</div>
    <div class="lensTools"><label>Zoom <input type="range" min="80" max="135" step="5" value="100"><output>1×</output></label><button id="flipLens">Flip side</button></div>
    <div class="displayModes" role="group" aria-label="On-screen display"><button>Race</button><button>Cruise</button><button>Cinema</button></div>
    <div class="shotFoot"><span></span><button id="resetLens">Reset</button></div>`;
  document.body.append(panel);
  const choices=[...panel.querySelectorAll('[data-shot]')];
  const layouts=[...panel.querySelectorAll('.displayModes button')];
  layouts.forEach((el,i)=>el.onclick=()=>{hud=displays[i];show()});
  const slider=panel.querySelector('input'),readout=panel.querySelector('output');
  const flip=byId('flipLens'),hint=panel.querySelector('.shotFoot span');
  const pause=document.createElement('button');pause.id='pausedLens';
  toggle.before(pause);
  const rig={zoom:limit(Number(params.get('zoom'))||1,.8,1.35),reverse:params.get('flip')==='1',
    time:0,azimuth:0,elevation:0,moving:!motion.matches,auto:false};
  let frozen=false,grab=null;
  function close(){
    panel.hidden=true;
    button.setAttribute('aria-expanded','false');pause.setAttribute('aria-expanded','false');
  }
  function open(from){
    if(!panel.hidden)return close();
    const inside=from===pause;
    (inside?pause.parentNode.parentNode:document.body).append(panel);
    panel.classList.toggle('inPause',inside);
    panel.hidden=false;
    from.setAttribute('aria-expanded','true');
    if(inside)panel.scrollIntoView({block:'nearest'});
  }
  for(const b of [button,pause]){
    b.setAttribute('aria-controls','shotPicker');b.setAttribute('aria-expanded','false');
    b.onclick=()=>open(b);
  }
  panel.querySelector('.shotTitle button').onclick=close;
  document.addEventListener('pointerdown',e=>{
    if(!panel.hidden&&!panel.classList.contains('inPause')&&![panel,button,pause].some(el=>el.contains(e.target)))close();
  },true);
  function show(){
    const [mode,name]=lenses[index];
    document.body.dataset.view=mode;
    document.body.dataset.display=hud;
    toggle.textContent='Display · '+hud[0].toUpperCase()+hud.slice(1)+' (H)';
    pause.textContent='Camera · '+name;
    button.querySelector('span').textContent=name;
    button.title='Camera controls (V) · Cycle (C)';
    button.setAttribute('aria-label','Change camera, current view '+name);
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
    layouts.forEach((el,i)=>el.setAttribute('aria-pressed',displays[i]===hud));
    slider.disabled=mode==='pov';
    slider.value=Math.round(rig.zoom*100);
    readout.textContent=slider.disabled?'1×':Number(rig.zoom.toFixed(2))+'×';
    flip.disabled=!['side','orbit','low','drone','front','director'].includes(mode);
    flip.setAttribute('aria-pressed',rig.reverse);
    hint.textContent=mode==='orbit'?'Drag the scene to orbit · Reset to spin':mode==='director'?'Auto cuts for skids, jumps and wheelies':mode==='pov'?'Fixed lens keeps the bars in frame':'C cycles · 1–9 / 0 select a view';
    for(const link of document.querySelectorAll('a.switch,a#coast,a#back,a#tokyo,a#destinations')){
      const url=new URL(link.href);
      for(const k of ['crew','studio','stock','look','body','paint'])if(params.has(k))url.searchParams.set(k,params.get(k));
      for(const [k,v] of Object.entries({display:hud!=='race'&&hud,view:mode,zoom:rig.zoom!==1&&rig.zoom,flip:rig.reverse&&1})){
        if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
      }
      link.href=url;
    }
  }
  function choose(i){
    index=(i+lenses.length)%lenses.length;
    try{sessionStorage.setItem('ll-lens',lenses[index][0])}catch{}
    show();if(!panel.classList.contains('inPause'))close();
  }
  choices.forEach((b,i)=>b.onclick=()=>choose(i));
  slider.oninput=()=>{
    rig.zoom=Number(slider.value)/100;
    readout.textContent=rig.zoom+'×';
  };
  slider.onchange=show;
  flip.onclick=()=>{rig.reverse=!rig.reverse;if(frozen)rig.azimuth*=-1;show()};
  byId('resetLens').onclick=()=>{
    frozen=false;rig.azimuth=rig.elevation=0;rig.zoom=1;rig.reverse=false;show();
  };
  toggle.onclick=()=>{hud=displays[(displays.indexOf(hud)+1)%3];show()};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(!panel.hidden&&e.code==='Escape'){
      e.stopImmediatePropagation();e.preventDefault();close();return;
    }
    if(e.target===slider&&e.code.startsWith('Arrow')){e.stopImmediatePropagation();return}
    if(e.repeat)return;
    if(e.code==='KeyH')toggle.click();
    if(e.code==='KeyV')open(pause.getClientRects().length?pause:button);
    if(/^Digit\d$/.test(e.code))choose((Number(e.code[5])+9)%10);
  },true);
  const canvas=byId('world');
  canvas.addEventListener('pointerdown',e=>{
    if(lenses[index][0]!=='orbit'||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    if(!frozen&&rig.moving){
      rig.azimuth+=(rig.reverse?-1:1)*rig.time*.44;
      rig.elevation+=.64*Math.sin(rig.time*.58);
    }
    frozen=true;grab={x:e.clientX,y:e.clientY,angle:rig.azimuth,h:rig.elevation};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!grab||!canvas.hasPointerCapture(e.pointerId))return;
    rig.azimuth=grab.angle+(e.clientX-grab.x)*Math.PI*2/canvas.clientWidth;
    rig.elevation=limit(grab.h+(e.clientY-grab.y)*5/canvas.clientHeight,-1,3.5);
  });
  canvas.addEventListener('lostpointercapture',()=>{grab=null});
  show();
  return {
    close,cycle(){choose(index+1)},
    frame(t,p){
      const mode=lenses[index][0];
      rig.auto=mode==='director';rig.time=t;
      rig.moving=!motion.matches&&!(mode==='orbit'&&frozen);
      rig.mode=rig.auto?cut(t,p):mode;
      return rig;
    }
  };
}
