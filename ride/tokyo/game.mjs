import {challengeTime,result} from '../challenge.mjs';
import {complete} from '../collection.mjs';
import {pacer,line} from '../pacer.mjs';
import {cameraModes} from '../camera.mjs?v=film1';
import {relayStage} from './stage.mjs?v=1';
import {duration} from './exchange.mjs?v=1';
import {pedalEffort} from '../sprint.mjs?v=1';
import {wheelie,trickHud,trickSummary} from '../wheelie.mjs?v=atlas1';
import {rider,prepareRide} from '../rider.mjs?v=atlas1';
import {night} from './night.mjs?v=film1';
import {spawn,step,legs,splitTime,bend,clamp,beats,drops,grade,point} from './relay.mjs?v=run1';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const goal=challengeTime(params);
if(goal)$('tip').textContent='Challenge · Beat '+splitTime(goal);
for(const key of ['studio','look','body'])if(params.has(key)){
  const url=new URL($('coast').href);url.searchParams.set(key,params.get(key));
  $('back').href=$('coast').href=url;
  for(const link of document.querySelectorAll('.switch')){
    const course=new URL(link.href);course.searchParams.set(key,params.get(key));link.href=course;
  }
}
const progress=document.querySelector('progress');
const prepared=prepareRide(params,true);
prepared.exchange=relayStage;
progress.value=.3;
const view=night($('world'));
progress.value=.58;
const actor=await rider(view.scene,params,null,true,prepared);
view.preparePov(actor);
const companion=params.get('crew')==='1'?pacer(view.scene,actor):null;
progress.value=.9;
const keys=new Set(),touches=new Map(),held=k=>keys.has(k)||[...touches.values()].includes(k);
let p=spawn(),paused=false,audio,noise,filter,enabled=false,time=0,toast='',expiry=0;
let best=0;
try{best=Number(localStorage.getItem('ll-tokyo-edge-900'))||0}catch{}
function sound(){
  if(!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    const b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=b.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    const src=audio.createBufferSource();src.buffer=b;src.loop=true;
    filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;
    noise=audio.createGain();noise.gain.value=0;src.connect(filter).connect(noise).connect(audio.destination);src.start();
  }
  enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
  if(enabled){audio.resume();ping(740)}else audio.suspend();
}
function ping(freq,duration=.18){
  if(!enabled)return;
  const osc=audio.createOscillator(),amp=audio.createGain();
  osc.frequency.value=freq;osc.connect(amp).connect(audio.destination);
  amp.gain.value=.075;amp.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);
  osc.start();osc.stop(audio.currentTime+duration);
}
function clearKeys(){
  keys.clear();touches.clear();document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
}
function tour(on){
  document.body.classList.toggle('touring',on);
  $('tour').setAttribute('aria-pressed',String(on));
  $('tour').querySelector('span').textContent=on?'Race menu':'Watch tour';
}
function start(){
  views.close();
  tour(false);
  p=spawn();p.phase='count';p.wait=3;paused=false;expiry=0;last=performance.now();debt=0;
  $('menu').hidden=true;ping(484);
}
function menu(on){
  views.close();
  paused=on;clearKeys();last=performance.now();
  $('menu').hidden=!paused;
  if(!paused)return;
  if(audio)noise.gain.setTargetAtTime(0,audio.currentTime,.01);
  const done=p.phase==='done';
  $('title').textContent=done?splitTime(p.elapsed):'Paused';
  const record=done&&(!best||p.elapsed<best);
  if(record){best=p.elapsed;try{localStorage.setItem('ll-tokyo-edge-900',best)}catch{}}
  $('record').textContent=record?'PERSONAL BEST':best?'BEST  '+splitTime(best):'TOKYO   /   900 M';
  $('resume').textContent=done?'Race again':p.phase==='ready'?'Start relay':'Resume';
  $('restart').hidden=done||p.phase==='ready';
  $('results').innerHTML=p.splits.map((t,i)=>'<p><span>0'+(i+1)+' &nbsp; '+legs[i].bike+'</span> '+splitTime(t-(p.splits[i-1]||0))+'</p>').join('')+
    (done?'<small>'+p.skids+' skids · '+p.boosts+' boosts · '+p.hits+' hits</small>':'');
  if(p.steeez)$('results').innerHTML+='<p>'+trickSummary(p)+'</p>';
  if(done)complete('tokyo',p,$('results'));
  if(done)result($('results'),p.elapsed,goal);
}
function pause(){if(p.phase!=='done')menu(!paused)}
function resume(){if(['done','ready'].includes(p.phase))start();else menu(false)}
const views=cameraModes($('camera'),params);
function camera(){
  if(p.phase==='ready')tour(!document.body.classList.contains('touring'));
  else views.cycle();
}
$('tour').onclick=camera;
$('start').onclick=$('restart').onclick=start;
$('resume').onclick=resume;$('pause').onclick=pause;$('sound').onclick=sound;
for(const b of document.querySelectorAll('#touch button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.key);b.classList.add('held')};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{touches.delete(e.pointerId);b.classList.remove('held')};
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape'&&document.body.classList.contains('touring')&&!paused)return tour(false);
  if(k==='Escape'||k==='KeyP')return pause();
  if(k==='KeyM')return sound();
  if(k==='KeyC'&&!paused)return camera();
  if(k==='KeyR')return start();
  if(paused)return;
  if(p.phase==='ready'&&['KeyW','Space','ArrowUp'].includes(k))start();
  keys.add(k);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function away(){clearKeys();if(p.phase!=='ready'&&!paused)menu(true)}
window.addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
function announce(msg,seconds){toast=msg;expiry=time+seconds}
function update(dt,input){
  const before=p.travel,prior=Math.ceil(p.wait),event=step(p,input,dt);
  const chute=p.leg<legs.length-1&&legs[p.leg].end-p.d<14;
  wheelie(p,chute?{...input,wheelie:false}:input,dt,p.travel-before);
  pedalEffort(p,input,dt);
  if(p.phase==='count'&&Math.ceil(p.wait)!==prior)ping(484);
  if(event==='go'){announce('GO!',.72);ping(968,.45)}
  if(event==='boost'){announce('BOOST',1);ping(1050)}
  if(event==='hit'){
    const type=beats[p.beat-1][3];
    announce(({sake:'SAKE BARREL',tea:'TEA CRATES',fish:'FISH BOXES'}[type]||'CONE')+' / − SPEED',.74);
    ping(94,.33);
  }
  if(event==='exit'){announce('SKID BOOST',1);ping(1200,.36)}
  if(event==='swap'){expiry=0;ping(494,.24)}
  if(event==='changed'){expiry=0;ping(988,.27)}
  if(event==='done'){ping(980,.73);menu(true)}
}
function label(id,str){if($(id).textContent!==str)$(id).textContent=str}
function hud(){
  trickHud($('steeez'),p);
  const swapping=p.phase==='swap',index=p.leg+Number(swapping),bike=legs[index];
  if(document.body.dataset.phase!==p.phase)document.body.dataset.phase=p.phase;
  $('intro').hidden=p.phase!=='ready';$('race').hidden=p.phase==='ready'||p.phase==='done';
  document.documentElement.style.setProperty('--accent',bike.color);
  const drop=drops[p.leg],onEdge=p.d>=drop.start&&p.d<drop.end;
  label('leg','0'+(index+1)+'   /   '+bike.bike+(onEdge?'   ↓ '+Math.round(-100*grade(p.d))+'%':''));
  label('district',swapping?'Bike exchange':onEdge?drop.name:bike.name);
  label('timer',splitTime(p.elapsed));label('speed',String(Math.round(p.v*3.6)).padStart(2,'0'));
  label('best',goal?'BEAT '+splitTime(goal):best?'BEST '+splitTime(best):'SOLO RELAY');
  label('distance',swapping?(p.wait>duration-1.64?'ON FOOT':p.wait>duration-2.38?'PICKUP':'FLYING MOUNT'):
    Math.ceil(bike.end-p.d)+' M TO '+(p.leg===2?'FINISH':'BIKE SWAP'));
  $('energy').style.transform='scaleX('+p.energy+')';
  for(let i=0;i<3;i++){
    const offset=legs[i-1]?.end||0;
    $('track').children[i].style.setProperty('--fill',100*clamp((p.d-offset)/(legs[i].end-offset),0,1)+'%');
  }
  const signal=p.phase==='count'?String(Math.ceil(p.wait)):'';
  if($('signal').dataset.phase!==signal){$('signal').dataset.phase=signal;$('signal').innerHTML=signal}
  const curve=bend(p.d+9);
  const hint=Math.abs(curve)>.038?(curve>0?'SKID  ↱':'↰  SKID'):'';
  label('callout',p.phase!=='ride'?'':p.skidding?(p.charge>=.46?'RELEASE!':'SKIDDING'):time<expiry?toast:hint);
  $('charge').hidden=!p.skidding;
  $('charge').firstChild.style.transform='scaleX('+p.charge+')';
  $('charge').firstChild.style.background=p.charge>=.46?'var(--mint)':'white';
  if(audio&&!paused){
    noise.gain.setTargetAtTime(p.skidding?.165:.014+p.v*.0026,audio.currentTime,.045);
    filter.frequency.setTargetAtTime(p.skidding?2850+p.slide*360:460+15*p.v,audio.currentTime,.04);
  }
}
let last=performance.now(),debt=0;
function tick(now){
  // Even if Start is pressed immediately, the capped step guarantees at
  // least 25 frames for the remaining 23 poses before the pedals turn.
  if(now>last)actor.warmPose();
  const dt=clamp((now-last)*.001,0,.12);last=now;
  if(!paused){
    time+=dt;debt+=dt;
    const input={wheelie:held('KeyE'),gas:true,skid:held('Space'),sprint:held('KeyW')||held('ArrowUp')||held('ShiftLeft')||held('ShiftRight'),
      brake:held('KeyS')||held('ArrowDown'),turn:Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'))};
    while(debt>=1/90){update(1/90,input);debt-=1/90}
    if(companion){
      const {d,lane,steer}=line(p,beats),pos=point(d,lane);
      pos.yaw+=steer;
      companion(p.phase==='ride'&&d<legs[p.leg].end-1?pos:null,d,Math.atan(grade(d)),bend(d)*6);
    }
    view.draw(p,actor,dt,time,views.frame(p.elapsed,p),document.body.classList.contains('touring'));hud();
  }
  requestAnimationFrame(tick);
}
tick(last);$('load').hidden=true;$('start').disabled=false;

if(params.get('launch')==='1')start();
