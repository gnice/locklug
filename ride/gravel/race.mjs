import {challengeTime,result} from '../challenge.mjs';
import {complete} from '../collection.mjs';
import {pacer,line} from '../pacer.mjs';
import {cameraModes} from '../camera.mjs?v=film1';
import {pedalEffort} from '../sprint.mjs?v=1';
import {wheelie,trickHud,trickSummary} from '../wheelie.mjs?v=atlas1';
import {rider,prepareRide} from '../rider.mjs?v=atlas1';
import {forest} from './forest.mjs?v=film1';
import {spawn,step,sectors,descents,clamp,grade,finish,point,bend,jumps,surface,hazards} from './trail.mjs?v=ridge1';
import {splitTime} from '../tokyo/relay.mjs?v=13';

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
const prepared=prepareRide(params,true,'sundown');
prepared.gravel=true;
progress.value=.3;
const view=forest($('world'));
progress.value=.58;
const actor=await rider(view.scene,params,null,true,prepared);
view.preparePov(actor);
const companion=params.get('crew')==='1'?pacer(view.scene,actor):null;
const views=cameraModes($('camera'),params);
progress.value=.9;
let bufferedHop=false;
const keys=new Set(),touches=new Map(),held=k=>{
  if(keys.has(k))return true;
  for(const code of touches.values())if(k===code)return true;
  return false;
};
let p=spawn(),paused=false,audio,noise,filter,enabled=false,time=0,toast='',expiry=0;
let best=0;
try{best=Number(localStorage.getItem('ll-gravel-ridges-1200'))||0}catch{}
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
  bufferedHop=false;keys.clear();touches.clear();document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
}
function start(){
  views.close();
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
  if(record){best=p.elapsed;try{localStorage.setItem('ll-gravel-ridges-1200',best)}catch{}}
  $('record').textContent=record?'PERSONAL BEST':best?'BEST  '+splitTime(best):'GRAVEL   /   1.2 KM';
  $('resume').textContent=done?'Race again':p.phase==='ready'?'Start race':'Resume';
  $('restart').hidden=done||p.phase==='ready';
  $('results').innerHTML=p.splits.map((t,i)=>'<p><span>0'+(i+1)+' &nbsp; '+sectors[i]+'</span> '+splitTime(t-(p.splits[i-1]||0))+'</p>').join('')+
    (done?'<small>'+p.airTime.toFixed(1)+' s airborne · '+p.clears+' cleared · '+p.hits+' hits</small>':'');
  if(p.steeez)$('results').innerHTML+='<p>'+trickSummary(p)+'</p>';
  if(done)complete('gravel',p,$('results'));
  if(done)result($('results'),p.elapsed,goal);
}
function pause(){if(p.phase!=='done')menu(!paused)}
function resume(){if(['done','ready'].includes(p.phase))start();else menu(false)}
$('start').onclick=$('restart').onclick=start;
$('resume').onclick=resume;$('pause').onclick=pause;$('sound').onclick=sound;
for(const b of document.querySelectorAll('#touch button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(b.dataset.key==='Space')bufferedHop=true;touches.set(e.pointerId,b.dataset.key);b.classList.add('held')};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{touches.delete(e.pointerId);b.classList.remove('held')};
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape'||k==='KeyP')return pause();
  if(k==='KeyM')return sound();
  if(k==='KeyC'&&!paused)return views.cycle();
  if(k==='KeyR')return start();
  if(paused)return;
  if(p.phase==='ready'&&['KeyW','Space','ArrowUp'].includes(k))start();
  if(k==='Space')bufferedHop=true;
  keys.add(k);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function away(){clearKeys();if(p.phase!=='ready'&&!paused)menu(true)}
window.addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
function announce(msg,seconds){toast=msg;expiry=time+seconds}
function update(dt,input){
  const before=p.d,prior=Math.ceil(p.wait),event=step(p,input,dt);
  wheelie(p,input,dt,p.d-before);
  pedalEffort(p,input,dt);
  if(p.phase==='count'&&Math.ceil(p.wait)!==prior)ping(484);
  if(event==='go'){announce('GO!',.72);ping(968,.45)}
  if(event==='log'||event==='rock'){announce(event.toUpperCase()+' / − SPEED',.87);ping(88,.3)}
  if(event==='clear'){announce('CLEAN HOP',.95);ping(832)}
  if(event==='split'){announce('SPLIT '+splitTime(p.elapsed),1.5);ping(953)}
  if(event==='land')ping(106-39*p.impact,.045+.085*p.impact);
  if(event==='done'){ping(980,.73);menu(true)}
}
function label(id,str){if($(id).textContent!==str)$(id).textContent=str}
function hud(){
  trickHud($('steeez'),p);
  const sector=Math.min(2,p.splits.length);
  if(document.body.dataset.phase!==p.phase)document.body.dataset.phase=p.phase;
  $('intro').hidden=p.phase!=='ready';$('race').hidden=p.phase==='ready'||p.phase==='done';
  const slope=Math.round(grade(p.d)*100);
  label('leg','0'+(sector+1)+' / '+(slope>0?'+':'')+slope+'% GRADE');
  const ridge=descents[sector];
  label('district',p.d>=ridge.start&&p.d<ridge.end?ridge.name:sectors[sector]);
  label('timer',splitTime(p.elapsed));label('speed',String(Math.round(p.v*3.6)).padStart(2,'0'));
  label('best',goal?'BEAT '+splitTime(goal):best?'BEST '+splitTime(best):'TIME TRIAL');
  label('distance',Math.ceil(finish-p.d)+' M TO FINISH');
  $('energy').style.transform='scaleX('+p.energy+')';
  for(let i=0;i<3;i++)$('track').children[i].style.setProperty('--fill',100*clamp(p.d/400-i,0,1)+'%');
  label('signal',p.phase==='count'?String(Math.ceil(p.wait)):'');
  label('callout',p.phase!=='ride'?'':time<expiry?toast:p.air?'AIR  '+p.flight.toFixed(2)+' s':p.slip>.52?'SKID':p.mud>.25?'MUD':p.bank>.55?'BERM BOOST':'');
  if(audio&&!paused){
    noise.gain.setTargetAtTime(p.air?.006:.012+p.v*.003+p.mud*.07+p.land*p.impact*.41+p.slip*.098,audio.currentTime,.045);
    filter.frequency.setTargetAtTime(p.mud?370:p.slip>.35?1340:690+19*p.v,audio.currentTime,.04);
  }
}
let last=performance.now(),debt=0,nextHud=0;
function tick(now){
  // Even if Start is pressed immediately, the capped step guarantees at
  // least 25 frames for the remaining 23 poses before the pedals turn.
  if(now>last)actor.warmPose();
  // The start screen has only a slow orbit. Keep pose warmup and input
  // responsive, but spend the full frame budget only from countdown on.
  if(p.phase==='ready'&&now>last&&now-last<31){
    requestAnimationFrame(tick);return;
  }
  const dt=clamp((now-last)*.001,0,.12);last=now;
  if(!paused){
    time+=dt;debt+=dt;
    const input={wheelie:held('KeyE'),hop:bufferedHop||held('Space'),sprint:held('KeyW')||held('ArrowUp')||held('ShiftLeft')||held('ShiftRight'),
      brake:held('KeyS')||held('ArrowDown'),turn:Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'))};
    while(debt>=1/90){update(1/90,input);bufferedHop=false;debt-=1/90}
    if(companion){
      const {d,lane,steer}=line(p,hazards);
      const pos=point(Math.min(finish,d),lane);
      const launch=jumps.find(at=>at<=d&&d<at+7);
      const arc=launch?(d-launch)/7:0;
      pos.y=surface(d,lane)+3.6*arc*(1-arc);
      pos.yaw+=steer;
      companion(p.phase==='ride'&&d<finish?pos:null,d,Math.atan(grade(d,lane))+(launch ? .28-.56*arc : 0),bend(d)*5);
    }
    view.draw(p,actor,dt,time,views.frame(p.elapsed,p));
    // Avoid relayout of the timer and progress bars at display refresh rates.
    if(now>=nextHud||document.body.dataset.phase!==p.phase){hud();nextHud=now+1000/40}
  }
  requestAnimationFrame(tick);
}
tick(last);$('load').hidden=true;$('start').disabled=false;

if(params.get('launch')==='1')start();
