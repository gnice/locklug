import {drift} from './air.mjs';
import {challengeTime,result} from './challenge.mjs';
import {complete} from './collection.mjs';
import {pacer} from './pacer.mjs';
import {cameraModes,trackShot,aimCamera,coastEye} from './camera.mjs?v=film1';
import {cockpit} from './cockpit.mjs?v=rides1';
import {pedalEffort} from './sprint.mjs?v=1';
import {wheelie,trickHud,trickSummary,bankWheelie} from './wheelie.mjs?v=atlas1';
import {events,clear,start,spawn,advance,hitGate,lineFor,courseLength} from './course.mjs';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
main().catch(error=>{
  console.error(error);
  $('status').textContent='Could not start the ride. Check your connection and enable WebGL 2, then refresh.';
});
async function main(){
  const [T,{rider},{city},{atmosphere}]=await Promise.all([
    import('https://esm.sh/three@0.181.1'),import('./rider.mjs?v=atlas1'),import('./world.mjs'),import('./light.mjs?v=rides1')
  ]);
  const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(55,1,.06,1150),scene=new T.Scene();
  const renderMirror=atmosphere(scene,renderer),traffic=city(scene);
  $('status').textContent='Fitting your bike…';
  const actor=await rider(scene,params,f=>$('loading').querySelector('progress').value=.16+.73*f);
  const {player,animate,riderMotion,custom,kit,warmPose}=actor;
  const companion=params.get('crew')==='1'?pacer(scene,actor):null;
  document.body.dataset.phase='ride';
  document.body.dataset.coast='true';
  scene.add(camera);
  const bars=cockpit(T,camera,actor);
  const views=cameraModes($('view'),params);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const air=drift(T,scene,'coast',motion.matches);
  let scale=Math.min(devicePixelRatio,1.45,Math.sqrt(2400000/(innerWidth*innerHeight)));
  function resize(){
    renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?67:55;camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  const map=$('map').getContext('2d'),stats=$('details'),panel=$('panel');
  const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=128;
  const s=shadowMap.getContext('2d'),g=s.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#0e071afa');g.addColorStop(.6,'#0d071aae');g.addColorStop(1,'#0d071a00');
  s.fillStyle=g;s.fillRect(0,0,128,128);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.25,3.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false}));
  scene.add(shadow);
  const partnerShade=companion?shadow.clone():null;
  if(partnerShade)scene.add(partnerShade);
  const gate=new T.Group();scene.add(gate);
  const glow=new T.MeshBasicMaterial({color:0xe0ff49,fog:false});
  const mist=new T.MeshBasicMaterial({color:0xdcff26,transparent:true,opacity:.15,depthWrite:false});
  function marker(x,y,w,h,m){
    const part=new T.Mesh(new T.BoxGeometry(w,h,.24),m);part.position.set(x,y,0);gate.add(part);return part;
  }
  marker(0,.08,15,.065,glow);marker(0,.5,15,1,mist);
  for(let side of [-1,1]){
    marker(side*7.5,3,.17,6,glow);marker(side*7.5,3,.63,6,mist);
    marker(side*.78,5,.33,2.2,glow).rotation.z=-side*.86;
  }
  // A translucent pacing rider replays the player's fastest local run.
  const ghost=player.clone();
  const echo=new T.MeshBasicMaterial({color:0x72f8ff,transparent:true,opacity:.24,depthWrite:false});
  ghost.traverse(m=>{if(m.isMesh)m.material=echo});
  const replay=riderMotion(ghost);
  scene.add(ghost);
  let p=spawn(),event=['1','2'].includes(params.get('event'))?Number(params.get('event')):0,phase='free',elapsed=0,target=0,clock=0,yaw=0,played=0;
  let last=0,frame=0,slow=0,best,trace=[],started=false;
  let line,place=1;
  const rivals=[-2.03,1.66].map((lane,i)=>{
    const group=player.clone();
    group.traverse(m=>{
      if(!m.isMesh||!Array.isArray(m.material))return;
      m.material=m.material.map(mat=>{
        const copy=mat.clone();
        if(mat.map){copy.map=null;copy.color.set(i?0xba77ff:0x25e8ce)}
        return copy;
      });
    });
    scene.add(group);
    const shade=shadow.clone();scene.add(shade);
    return {lane,group,shade,step:riderMotion(group)};
  });
  function field(){
    const prev=course().points[target-1]||start;
    let completed=0;
    for(let j=0;j<target;j++){
      const [x,z]=course().points[j-1]||start;
      completed+=Math.hypot(x-course().points[j][0],z-course().points[j][1]);
    }
    const segment=Math.hypot(prev[0]-position()[0],prev[1]-position()[1]);
    const toGate=Math.hypot(position()[0]-p.x,position()[1]-p.z);
    const progress=(completed+Math.max(0,segment-toGate))/courseLength(course());
    place=1;
    for(let i=0;i<rivals.length;i++){
      const {group,shade,lane,step}=rivals[i];
      const seconds=course().target*(i?.89:1.037);
      const t=Math.max(elapsed,0);
      const d=(t-1.9*(1-Math.exp(-t/1.9)))*line.length/(seconds-1.9);
      const r=line.sample(d,lane);
      if(d/line.length>progress)place++;
      const dist=Math.hypot(r.x-p.x,r.z-p.z);
      group.visible=shade.visible=dist<105&&dist>.72&&d<line.length+19;
      if(!group.visible)continue;
      const drive=Math.min(1,d/3);
      const effort=Math.max(1-t/4,Math.min(1,(d-line.length+80)/18),0);
      step({...r,distance:d,stroke:d*.81+i*2,drive,stand:drive*effort});
      shade.position.set(r.x,.015,r.z);shade.rotation.y=-r.yaw;
    }
  }
  const keys=new Set(),key=k=>keys.has(k),course=()=>events[event];
  function format(seconds){
    const hundredths=Math.round(seconds*100);
    return Math.floor(hundredths/6000)+':'+(hundredths%6000/100).toFixed(2).padStart(5,'0');
  }
  const recordKey=()=>'locklug-coast-1-'+event;
  const position=()=>course().points[target];
  function track(){
    const e=course();
    for(const {group,shade} of rivals)group.visible=shade.visible=false;
    line=event===1?null:lineFor(e);
    best=null;try{best=JSON.parse(localStorage.getItem(recordKey()))}catch{}
    $('kind').textContent='Free ride   /   '+e.type;
    $('course').textContent=e.name;
    stats.textContent=(event===1?'6 stops':(courseLength(e)/1000).toFixed(2)+' km')+'  ·  '+(challengeTime(params,event)?'Beat '+format(challengeTime(params,event)):best?'Best '+format(best.time):'Target '+format(e.target));
    $('race').firstChild.textContent=(event===1?'Deliver':'Race')+' ';
    $('choose').hidden=false;$('way').hidden=true;
    gate.visible=false;ghost.visible=false;
  }
  function reset(){
    document.body.dataset.phase='ride';document.body.classList.remove('moving');p=spawn();yaw=0;target=elapsed=0;trace=[];phase='free';$('big').textContent='';started=false;track();
  }
  function startRace(){
    reset();phase='count';document.body.dataset.phase='count';elapsed=-3;played=0;place=1;
    $('choose').hidden=true;$('kind').textContent=course().type+'   /   '+course().name;
    $('course').textContent='0:00.00';$('way').hidden=false;
    stats.textContent=event===1?'Choose your streets. Hit every drop.':'Ride through the yellow gates';
    gate.visible=true;
  }
  function modal(done=false){
    views.close();
    keys.clear();last=0;setVolume(0);
    $('caption').textContent=done?course().name:'LOCKLUG   /   COAST';
    $('title').textContent=done?(elapsed<=course().target?'Target beaten':'Finished'):'Paused';
    $('summary').textContent=done?(line?['','1st','2nd','3rd'][place]+'  ·  ':'')+format(elapsed)+'  ·  '+(elapsed===best?.time?'New personal best':'Best '+format(best.time))+'  ·  '+(p.distance/1000).toFixed(2)+' km':
      (custom?'Studio geometry':'Coast road bike')+'  ·  '+kit+'  ·  '+(p.distance/1000).toFixed(2)+' km';
    if(p.steeez)$('summary').textContent+=' · '+trickSummary(p);
    $('resume').textContent=done?'Next event':'Resume';
    if(done){
      complete('coast',p,$('summary'));
      result($('summary'),elapsed,challengeTime(params,event),event);
    }
    $('retry').textContent=phase==='free'?'Start event':'Retry event';
    panel.showModal();
  }
  function finish(){
    bankWheelie(p);
    phase='done';gate.visible=ghost.visible=false;
    $('way').hidden=true;$('course').textContent=format(elapsed);stats.textContent='Finish';
    if(!best||elapsed<best.time){
      best={time:elapsed,trace};
      try{localStorage.setItem(recordKey(),JSON.stringify(best))}catch{}
    }
    modal(true);
  }
  function close(){views.close();panel.close();keys.clear();last=0}
  function resume(){close();if(phase==='done'){event=(event+1)%events.length;reset()}}
  panel.oncancel=e=>{e.preventDefault();resume()};
  $('resume').onclick=resume;$('free').onclick=()=>{close();reset()};
  $('retry').onclick=()=>{close();startRace()};$('menu').onclick=()=>modal();
  $('race').onclick=startRace;
  $('next').onclick=()=>{event=(event+1)%events.length;track()};
  if(params.has('studio')&&document.referrer.startsWith(location.origin+'/')&&!new URL(document.referrer).pathname.includes('/ride/')){
    $('studio').onclick=e=>{e.preventDefault();history.back()};
  }
  let audio,gain,filter,sound=false;
  function setVolume(v){
    if(!audio)return;
    gain.gain.setTargetAtTime(sound?v*.19:0,audio.currentTime,.07);
    filter.frequency.setTargetAtTime(250+v*1500,audio.currentTime,.08);
  }
  $('audio').onclick=()=>{
    if(!audio){
      audio=new AudioContext();
      const noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
      const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const wind=audio.createBufferSource();wind.buffer=noise;wind.loop=true;
      filter=audio.createBiquadFilter();gain=audio.createGain();gain.gain.value=0;
      wind.connect(filter).connect(gain).connect(audio.destination);wind.start();
    }
    audio.resume();sound=!sound;$('audio').setAttribute('aria-pressed',sound);
  };
  function ping(freq){
    if(!sound)return;
    const o=audio.createOscillator(),a=audio.createGain(),now=audio.currentTime;
    o.frequency.value=freq;a.gain.setValueAtTime(.13,now);a.gain.exponentialRampToValueAtTime(.001,now+.27);
    o.connect(a).connect(audio.destination);o.start();o.stop(now+.29);
  }
  const driving=['KeyE','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space'];
  document.addEventListener('keydown',e=>{
    if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(driving.includes(e.code)){e.preventDefault();keys.add(e.code)}
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();modal()}
    if(e.code==='KeyC')views.cycle();
    if(e.code==='KeyR')startRace();
    if(e.code==='KeyQ'&&phase==='free')$('next').click();
    if(e.code==='KeyX')reset();
    if(e.code==='KeyM')$('audio').click();
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('held');keys.add(b.dataset.key)};
    b.onlostpointercapture=()=>{b.classList.remove('held');keys.delete(b.dataset.key)};
    b.oncontextmenu=e=>e.preventDefault();
  }
  window.addEventListener('blur',()=>{keys.clear();if(!panel.open&&(started||phase!=='free'))modal()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!panel.open)modal()});
  function mapDraw(){
    const c=map;
    c.fillStyle='#16152b';c.fillRect(0,0,420,420);
    c.save();c.translate(210,210);c.rotate(-p.yaw);c.scale(1.22,1.22);c.translate(-p.x,-p.z);
    c.fillStyle='#28546a';c.fillRect(-600,-800,585,1600);
    c.strokeStyle='#565369';c.lineWidth=16;c.beginPath();
    for(let i=0;i<=6;i++){
      c.moveTo(i*140,-420);c.lineTo(i*140,420);c.moveTo(0,i*140-420);c.lineTo(840,i*140-420);
    }c.stroke();
    c.strokeStyle='#e0ff57';c.lineWidth=4;c.setLineDash(event===1?[6,7]:[]);c.beginPath();
    c.moveTo(...start);for(const pt of course().points)c.lineTo(...pt);c.stroke();
    if(position()){
      c.fillStyle='#e0ff57';c.beginPath();c.arc(...position(),8,0,Math.PI*2);c.fill();
    }
    c.restore();c.fillStyle='#fff';c.strokeStyle='#181428';c.lineWidth=4;
    c.beginPath();c.moveTo(210,184);c.lineTo(231,231);c.lineTo(210,222);c.lineTo(189,231);c.closePath();c.stroke();c.fill();
    c.fillStyle='#fff';c.font='bold 29px Arial';c.textAlign='center';
    c.fillText('N',210-Math.sin(p.yaw)*179,220-Math.cos(p.yaw)*179);
    $('zone').textContent=p.x<88?'Palma Beach':p.x<370?'Alta Vista':p.z<0?'North Pier':'Centro';
  }
  function race(dt){
    const e=course();
    elapsed+=dt;
    if(line)field();
    if(phase==='count'){
      const count=Math.ceil(-elapsed);
      if(count!==played){played=count;ping(count?540:920)}
      $('big').textContent=count>0?count:'GO';
      if(elapsed>=0){phase='race';document.body.dataset.phase='ride'}
    }else{
      if(elapsed>.65)$('big').textContent='';
      if(trace.length<=elapsed*10&&trace.length<18000)trace.push([p.x,p.z,p.yaw,p.lean,p.distance,p.stroke,p.lift||0,p.stand||0,p.drive||0].map(v=>+v.toFixed(3)));
      const old=best?.trace,n=elapsed*10|0;
      ghost.visible=!!old?.[n+1]&&Math.hypot(p.x-old[n][0],p.z-old[n][1])>1;
      if(ghost.visible){
        const next=old[n].map((v,i)=>v+(old[n+1][i]-v)*(elapsed*10-n));
        replay({x:next[0],z:next[1],yaw:next[2],lean:next[3],distance:next[4],stroke:next[5],lift:next[6]||0,stand:next[7]||0,drive:next[8]??1});
      }
      if(hitGate(p,e,target)){
        target++;ping(900);if(target===e.points.length){finish();return}
      }
      $('course').textContent=format(elapsed);
      stats.textContent=(event===1?'Drop ':place+'/3  ·  Gate ')+(target+1)+' / '+e.points.length+'  ·  '+(challengeTime(params,event)?'Beat '+format(challengeTime(params,event)):best?'Best '+format(best.time):'Target '+format(e.target));
    }
    const [x,z]=position(),[a,b]=e.points[target-1]||start;
    gate.position.set(x,0,z);
    const angle=Math.atan2(x-p.x,p.z-z);
    gate.rotation.y=event===1?-angle:-Math.atan2(x-a,b-z);
    $('arrow').style.transform='rotate('+(angle-p.yaw)+'rad)';
    $('range').textContent=Math.ceil(Math.hypot(x-p.x,z-p.z))+' m';
  }
  const focus=new T.Vector3();
  function tick(ms){
    requestAnimationFrame(tick);
    if(panel.open)return;
    warmPose();
    const dt=last?Math.min(.09,(ms-last)/1000):0;last=ms;clock+=dt;frame++;
    const input={wheelie:key('KeyE'),gas:key('KeyE')||key('KeyW')||key('ArrowUp'),sprint:key('ShiftLeft')||key('ShiftRight'),
      brake:key('KeyS')||key('ArrowDown')||key('Space'),
      turn:Number(key('KeyD')||key('ArrowRight'))-Number(key('KeyA')||key('ArrowLeft'))};
    const cars=traffic(dt,p);
    if(phase!=='count'){
      if(!started&&(input.gas||input.sprint||input.brake||input.turn)){
        started=true;document.body.classList.add('moving');
      }
      for(let left=dt;left>0;left-=1/90){
        const before=p.distance,h=Math.min(left,1/90),clear=advance(p,input,h,cars);
        wheelie(p,input,h,p.distance-before,!clear);
        pedalEffort(p,input,h);
      }
    }
    if(phase==='race'||phase==='count')race(dt);
    if(panel.open)return;
    if(frame%3===0||frame===1){
      mapDraw();setVolume(Math.abs(p.speed)/18);
      $('speed').textContent=Math.round(Math.abs(p.speed)*3.6);
      $('energy').style.strokeDasharray=(p.energy*100)+' 100';
      $('trip').textContent=(p.distance/1000).toFixed(2)+' KM';
    }
    trickHud($('steeez'),p);
    const trick=p.liftCam||0;
    animate(p);shadow.position.set(p.x,.017,p.z);shadow.rotation.y=-p.yaw;
    yaw+=(p.yaw-yaw)*(1-Math.exp(-dt*9));
    if(companion){
      const x=p.x+1.55*Math.cos(p.yaw)+2.1*Math.sin(p.yaw);
      const z=p.z+1.55*Math.sin(p.yaw)-2.1*Math.cos(p.yaw);
      partnerShade.visible=clear(x,z);
      partnerShade.position.set(x,.017,z);partnerShade.rotation.y=-p.yaw;
      companion(partnerShade.visible?{x,z,yaw:p.yaw}:null,p.distance,0,p.lean);
    }
    const rig=views.frame(clock,p),mode=rig.mode;
    const shot=mode==='pov'&&coastEye(p,camera.aspect,motion.matches);
    if(shot){
      aimCamera(camera,shot);
    }else{
      const wide=mode==='wide',range=wide?5.7:3.70;
      const y=wide?3.65:1.69-.24*trick;
      const offset=wide?0:Math.min(.43,camera.aspect*.38)+1.55*trick;
      camera.position.set(p.x-Math.sin(yaw)*range+Math.cos(yaw)*offset,y,p.z+Math.cos(yaw)*range+Math.sin(yaw)*offset);
      focus.set(p.x+Math.sin(yaw)*6,wide?.8:.48,p.z-Math.cos(yaw)*6);
      if(!wide){
        focus.x-=Math.cos(yaw)*2.5*trick;focus.z-=Math.sin(yaw)*2.5*trick;
        focus.y+=1.02*trick;
      }else focus.y+=.58*trick;
      camera.lookAt(focus);camera.rotateZ(-p.lean*.065);
      camera.fov=(camera.aspect<1?67:55)+p.speed*.56;
    }
    trackShot(camera,mode,p,0,yaw,4,0,rig);
    if(!shot&&mode!=='chase'&&mode!=='wide'&&!clear(camera.position.x,camera.position.z)){
      // Keep the camera out of the beach buildings during sharp turns.
      const dx=camera.position.x-p.x,dz=camera.position.z-p.z;
      let f=.9;
      while(f>.05&&!clear(p.x+dx*f,p.z+dz*f))f-=.1;
      camera.position.set(p.x+dx*f,Math.max(camera.position.y,1.1+(1-f)*2.9),p.z+dz*f);
      camera.lookAt(p.x,.75,p.z);
    }
    camera.updateProjectionMatrix();
    air(p.x,0,p.z,clock);
    renderMirror(camera,clock,frame<3||frame%2===0,player);
    if(shot)bars.place(p,shot,motion.matches,0xe1ff57);
    renderer.render(scene,camera);
    if(shot)bars.restore();
    if(frame===1)$('loading').hidden=true;
    if(frame>20&&dt>.032)slow++;else slow=Math.max(0,slow-1);
    if(slow>36&&scale>.78){scale=Math.max(.78,scale*.85);resize();slow=0}
  }
  reset();tick(performance.now());
}
