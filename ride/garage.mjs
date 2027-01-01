import * as T from 'https://esm.sh/three@0.181.1';
import {prepareRide,rider} from './rider.mjs?v=finish1';
import {collection} from '../studio/kit-art.mjs?v=atlas1';
import {read,save} from './collection.mjs';

function release(root){
  if(!root)return;
  const resources=new Set();
  root.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.material)for(const m of [o.material].flat()){
      resources.add(m);
      if(m.map)resources.add(m.map);
      if(m.envMap&&root.isScene)resources.add(m.envMap);
    }
  });
  root.removeFromParent();
  resources.forEach(obj=>obj.dispose());
}

export async function garage(host,params,route,destination){
  const dialog=host.closest('dialog'),relay=route!=='coast';
  const settings=new URLSearchParams(params),favorite=read('garage');
  host.innerHTML=`<div class="fitting">
    <div class="turntable"><canvas aria-label="3D bike and rider. Drag to rotate."></canvas>
      <small role="status">Fitting your bike…</small><button id="solo">Bike only</button></div>
    <div class="editor">
    <label class="label" for="kit">Outfit</label><select id="kit"></select>
    <div class="label">Frame paint</div><div id="colors"></div>
    <button id="apply">Use setup →</button>
    <div class="slots"><button id="save">Save favorite</button><button id="recall">Restore</button></div>
    <a href="../rider-preview/?preset=${route==='gravel'?'gravel700':'road'}&kit=1">Rider Studio ↗</a>
    </div></div>`;
  const $=sel=>host.querySelector(sel),canvas=$('canvas'),kit=$('#kit'),hint=$('small');
  kit.add(new Option(settings.has('studio')?'Studio outfit':'Course outfit',''));
  for(const [key,name] of collection)kit.add(new Option(name,key));
  const swatches=[['Original',''],['Polished metal','metal'],['Inferno','#ff284e'],['Tangerine','#fa6b21'],['Acid','#d5ff27'],['Glacier','#36ece1'],['Iris','#9563ff'],['Porcelain','#fff9ea'],['Carbon','#242332']];
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,30);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.32;
  scene.add(new T.HemisphereLight(0xeef4ff,0xc09789,1.22));
  for(const [color,power,x,y,z] of [[0xfff1cd,2.2,3,4,2],[0x9eafff,3,-2,2,1],[0xff8966,1.82,-1,2,-3]]){
    const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let angle=-.48,drag=null,actor,closed=false,rev=0,solo=false,last=0;
  let dirty=true;
  function size(){
    dirty=true;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function pose(){
    dirty=true;
    if(!actor)return;
    for(const name of ['cyclist','shoe0','shoe1'])actor.player.getObjectByName(name).visible=!solo;
    $('#solo').textContent=solo?'Show rider':'Bike only';
  }
  function render(t){
    if(closed||!actor||document.hidden)return;
    if(!dirty&&(drag!==null||reduced.matches||t-last<30))return;
    dirty=false;
    if(drag===null&&!reduced.matches)angle+=Math.min((t-last)*.00018,.012);
    last=t;
    const distance=Math.max(solo?2.13:3.55,(solo?3.53:3.93)/camera.aspect);
    const y=solo ? .49 : .8;
    const z=solo?-.095:0;
    camera.position.set(Math.cos(angle)*distance,y+.41,z+Math.sin(angle)*distance);
    camera.lookAt(0,y,z);
    renderer.render(scene,camera);
  }
  const resize=new ResizeObserver(size);resize.observe(canvas);
  dialog.addEventListener('close',()=>{
    closed=true;resize.disconnect();renderer.setAnimationLoop(null);release(scene);
    renderer.dispose();renderer.forceContextLoss();
  },{once:true});
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX};
  canvas.onpointermove=e=>{if(drag!==null){dirty=true;angle+=(e.clientX-drag)*.011;drag=e.clientX}};
  canvas.onlostpointercapture=()=>{drag=null};
  $('#solo').onclick=()=>{solo=!solo;pose()};
  function set(k,v){if(v)settings.set(k,v);else settings.delete(k)}
  async function rebuild(){
    const ticket=++rev;
    kit.value=settings.get('look')||'';
    for(const el of $('#colors').children)el.setAttribute('aria-pressed',el.value===(settings.get('paint')||''));
    hint.textContent='Fitting your bike…';$('#apply').disabled=true;
    try{
      // Discard superseded choices before constructing the kit and bike.
      await new Promise(requestAnimationFrame);
      if(ticket!==rev||closed)return;
      const prepared=prepareRide(settings,relay,route==='tokyo'?'race':'sundown');
      prepared.preview=true;prepared.gravel=route==='gravel';
      await prepared.ready;
      if(ticket!==rev||closed)return;
      const fresh=await rider(new T.Group(),settings,null,relay,prepared);
      if(closed||ticket!==rev){release(fresh.player);return}
      release(actor?.player);actor=fresh;scene.add(actor.player);
      pose();size();
      hint.textContent='Drag to rotate';$('#apply').disabled=false;
    }catch(err){if(!closed&&ticket===rev)hint.textContent='Could not fit this setup. Try another.';console.error(err)}
  }
  for(const [name,color] of swatches){
    const b=document.createElement('button');b.setAttribute('aria-label',name);b.title=name;b.value=color;
    b.style.background=color==='metal'?'linear-gradient(148deg,#50545b 6%,#faf8eb 32%,#999a96 50%,#343433 70%,#dddedb)':color||'linear-gradient(135deg,#777,#fff,#222)';
    b.onclick=()=>{set('paint',color);rebuild()};$('#colors').append(b);
  }
  kit.onchange=()=>{set('look',kit.value);rebuild()};
  $('#apply').onclick=()=>{
    for(const key of ['paint','look'])if(settings.has(key))params.set(key,settings.get(key));else params.delete(key);
    destination();dialog.close();
  };
  $('#save').onclick=()=>{
    const ok=save('garage',{paint:settings.get('paint'),look:settings.get('look')});
    hint.textContent=ok?'Favorite saved':'Storage unavailable';
    $('#recall').disabled=!ok;
  };
  $('#recall').disabled=!favorite;
  $('#recall').onclick=()=>{
    const slot=read('garage',{});set('paint',slot.paint);set('look',slot.look);rebuild();
  };
  renderer.setAnimationLoop(render);await rebuild();
}
