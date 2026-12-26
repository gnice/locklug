import {createBikeLights} from './bike-lights.mjs?v=lights-3';
import * as T from 'https://esm.sh/three@0.181.1';
import {studioLights,addBike,addFrameDecal} from './real-view.mjs?v=groupsets-1';

// One static bike per viewing session. Only the camera changes during an orbit.
export function livePreview(stage,model,signal,fail){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.02,150);
  const lamps=createBikeLights(scene,request,.001,model.floor);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const canvas=renderer.domElement,resources=new Set(),pointers=new Map();
  let raf=0,observer,turning=false,lastTime=0,settle;
  const turn=document.querySelector('#liveTurn');
  signal.addEventListener('abort',()=>{
    lamps.dispose();
    cancelAnimationFrame(raf);
    clearTimeout(settle);
    observer?.disconnect();
    turn.setAttribute('aria-pressed','false');
    for(const item of resources)item.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  },{once:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.48;
  scene.environment=studioLights();
  scene.environmentIntensity=1.65;
  resources.add(scene.environment);
  const bounds=addBike(scene,{...model,live:true},resources);
  batchFinishes(scene,resources);
  addFrameDecal(scene,model,resources);
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const key=new T.DirectionalLight('#fff5e9',2.1);
  key.position.set(-3,5,3);
  const edge=new T.DirectionalLight('#d2ddff',2.6);
  edge.position.set(2,4,-4);
  const fill=new T.DirectionalLight('#ecf5ff',1.5);
  fill.position.set(1,.5,4);
  scene.add(key,edge,fill,new T.HemisphereLight('#fffaff','#aaa8ae',1.12));
  // The model stays still, so a shadow map is only needed when lighting changes.
  const span=Math.max(.1,size.length());
  for(const object of scene.children)if(object.isMesh&&!object.material.userData.hologram)object.castShadow=true;
  const ground=new T.Mesh(new T.PlaneGeometry(span*6,span*6),
    new T.ShadowMaterial({opacity:.46,depthWrite:false}));
  ground.rotation.x=-Math.PI/2;
  ground.position.set(center.x,bounds.min.y-span*.0008,center.z);
  scene.add(ground);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  const radius=span*.8;
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.01,far:span*6});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=span*.001;
  key.shadow.radius=5;
  key.target.position.copy(center);
  scene.add(key.target);
  for(const item of [key.shadow,ground.geometry,ground.material])resources.add(item);
  // The wide diffuse shadow remains visible even at a shallow viewing angle.
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=128;
  const ink=stamp.getContext('2d');
  const blur=ink.createRadialGradient(64,64,0,64,64,64);
  blur.addColorStop(0,'#fffb');blur.addColorStop(.62,'#fff6');blur.addColorStop(1,'#fff0');
  ink.fillStyle=blur;ink.fillRect(0,0,128,128);
  const shadowMap=new T.CanvasTexture(stamp);
  const contact=new T.Mesh(new T.PlaneGeometry(size.x*1.38,Math.max(size.x*.29,size.z*1.6)),
    new T.MeshBasicMaterial({color:0x000000,map:shadowMap,transparent:true,depthWrite:false}));
  contact.rotation.x=-Math.PI/2;
  contact.position.copy(ground.position);
  scene.add(contact);
  for(const item of [contact.geometry,contact.material,shadowMap])resources.add(item);
  const bag=model.product==='bag',dialog=stage.closest('dialog');
  // Focal lengths use a 36 mm wide sensor. The scene plates are pre-focused
  // at ground level so the product can stay sharp without a per-frame blur pass.
  const outdoor={
    tele:{row:2,mm:135,yaw:.68,pitch:.075,zoom:.9,horizon:.72},
    dreamy:{row:0,mm:105,yaw:.09,pitch:.035,zoom:.84,horizon:.76},
    deep:{row:1,mm:50,yaw:-.21,pitch:.095,zoom:.82,horizon:.706}
  };
  let preset,plateKey='',landscapes;
  const distant=new Map();
  const scenes=new Map(),plate=document.createElement('canvas');
  plate.id='liveLandscape';
  plate.setAttribute('aria-hidden','true');
  stage.before(plate);
  signal.addEventListener('abort',()=>{plate.width=plate.height=1;plate.remove();},{once:true});
  function loadScenes(){
    const file=preset===outdoor.deep?'san-francisco.jpg':'outdoors.jpg';
    if(!scenes.has(file)){
      const image=new Image();
      image.src=new URL('./assets/studio/'+file,import.meta.url).href;
      image.ready=image.decode().then(()=>{
        if(!signal.aborted&&landscapes===image)request();
      }).catch(()=>{
        scenes.delete(file);
        if(!signal.aborted&&preset&&landscapes===image)
          stage.querySelector('p').textContent='Landscape unavailable. Try again.';
      });
      scenes.set(file,image);
    }
    landscapes=scenes.get(file);
  }
  function landscape(target,width,height,foot){
    // Stretch only the nearby ground on tall screens, keeping the skyline
    // proportional and the contact shadow on the road through zoom and pan.
    const base=T.MathUtils.clamp(foot,.36,.96);
    const key=[preset.row,width,height,Math.round(base*height),moving].join('/');
    if(target===plate&&key===plateKey)return;
    if(target===plate)plateKey=key;
    if(target.width!==width)target.width=width;
    if(target.height!==height)target.height=height;
    const ctx=target.getContext('2d');
    ctx.clearRect(0,0,width,height);
    const city=preset===outdoor.deep;
    const sourceH=city?landscapes.naturalHeight:landscapes.naturalHeight/3-6;
    const sourceW=landscapes.naturalWidth;
    const sourceY=city?0:preset.row*landscapes.naturalHeight/3+3;
    const cut=Math.round(sourceH*preset.horizon);
    const horizon=Math.round(height*(base-.065));
    const wide=Math.max(width,sourceW*horizon/cut);
    const x=(width-wide)*(city ? (width>height ? .58 : .125) : .5);
    ctx.imageSmoothingQuality='high';
    // Cache a soft distance layer once per lens, including on mobile browsers
    // without canvas filter support. The in-focus road stays full resolution.
    if(!distant.has(preset)){
      const sky=document.createElement('canvas');
      const sample=preset===outdoor.dreamy ? .16 : preset===outdoor.tele ? .48 : .57;
      sky.width=Math.round(sourceW*sample);
      sky.height=Math.round(cut*sample);
      const c=sky.getContext('2d');
      c.imageSmoothingQuality='high';
      c.drawImage(landscapes,0,sourceY,sourceW,cut,0,0,sky.width,sky.height);
      distant.set(preset,sky);
    }
    ctx.drawImage(distant.get(preset),x,0,wide,horizon+1);
    const groundWidth=Math.max(wide,(height-horizon)*sourceW/(sourceH-cut));
    ctx.drawImage(landscapes,0,sourceY+cut,sourceW,sourceH-cut,
      (width-groundWidth)/2,horizon,groundWidth,height-horizon);
    // Feather the near foreground out of focus, leaving the tire line crisp.
    if(preset!==outdoor.deep&&'filter' in ctx&&(!moving||target!==plate)){
      const soft=document.createElement('canvas');
      soft.width=width;soft.height=height-horizon;
      const c=soft.getContext('2d');
      c.filter='blur('+width*(preset===outdoor.dreamy ? .009 : .004)+'px)';
      c.drawImage(target,0,-horizon);
      c.globalCompositeOperation='destination-in';
      const fade=c.createLinearGradient(0,height*.075,0,Math.max(height*.085,soft.height));
      fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
      c.fillStyle=fade;c.fillRect(0,0,width,soft.height);
      ctx.drawImage(soft,0,horizon);
      soft.width=soft.height=1;
    }
  }
  const looks={
    tele:['#eed9b0','#61768c','#fff1d5','#ffdb9a','#dcefff',1.37,1.35],
    dreamy:['#ffd69e','#ac7970','#ffd7ad','#ffbe78','#e2e7ff',1.42,1.24],
    deep:['#b9d4ec','#435c79','#ffdfb2','#ffedc7','#d3e9ff',1.35,1.4],
    studio:['#537365','#081412','#fff5e9','#d2eaff','#fffaf3',1.5,1.65],
    dawn:['#8b5c48','#231921','#ffbe7b','#ffe3a4','#e4c8ff',1.48,1.18],
    night:['#30255a','#090c20','#56dfff','#ff3da9','#af8aff',1.42,.82]
  };
  // Project the pool onto the floor, so it follows the contact points in
  // portrait, landscape and the exported photo without a second texture.
  const pool=new T.Mesh(contact.geometry,new T.MeshBasicMaterial({
    color:0xffdfa5,map:shadowMap,transparent:true,opacity:.18,depthWrite:false,toneMapped:false
  }));
  pool.rotation.copy(contact.rotation);
  pool.position.copy(contact.position);
  pool.scale.set(1.5,2.8,1);
  pool.renderOrder=-1;
  scene.add(pool);
  resources.add(pool.material);
  const studioPool=[looks.studio[0],'#2d5349',looks.studio[1]];
  let background;
  function light(name){
    const [inner,outer,k,e,f,exposure,reflection]=looks[name];
    preset=outdoor[name];
    dialog.toggleAttribute('data-outdoors',Boolean(preset));
    stage.querySelector('p').textContent='';
    plate.hidden=true;
    if(preset)loadScenes();
    background=name==='studio'?studioPool:[inner,outer];
    dialog.style.background=background===studioPool?
      'radial-gradient(ellipse 62% 57% at 50% 49%,'+inner+','+studioPool[1]+' 40%,'+outer+')':
      'radial-gradient(ellipse at 50% 45%,'+inner+','+outer+' 72%)';
    key.position.set(name==='dawn'||name==='dreamy'?1:-1,preset===outdoor.dreamy ? .62 : 1.65,1).normalize().multiplyScalar(span*3).add(center);
    key.color.set(k);edge.color.set(e);fill.color.set(f);
    edge.intensity=name==='night'?6:name==='dreamy'?4.8:2.6;
    key.intensity=name==='night'?3.6:2.1;
    renderer.toneMappingExposure=exposure;
    scene.environmentIntensity=reflection;
    renderer.shadowMap.needsUpdate=true;
    for(const b of dialog.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b.dataset.light===name));
  }
  light('studio');
  stage.append(canvas);
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',(bag?'Bag':'Bike')+' preview. Use arrow keys to orbit, Control or Shift with arrows to pan and plus or minus to zoom.');
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
  const startYaw=model.camera?.yaw??.36,startPitch=model.camera?.pitch??.14;
  let yaw=startYaw,pitch=startPitch,zoom=1,moving=false,panX=0,panY=0;
  const stillBudget=model.tabletGraphics?1600000:5000000;
  let budget=model.tabletGraphics?800000:1250000,frames=0;
  on(canvas,'webglcontextlost',()=>fail('Graphics context lost'));
  for(const button of dialog.querySelectorAll('[data-light]')){
    on(button,'click',()=>{
      const wasOutdoor=Boolean(preset);
      light(button.dataset.light);
      if(preset||wasOutdoor)resetView();
      else request();});
  }
  function draw(time){
    raf=0;
    if(turning&&lastTime){
      const elapsed=time-lastTime;
      yaw+=Math.min(60,elapsed)*.00035;
      if(++frames>6&&elapsed>32&&elapsed<200&&budget>520000){
        budget=Math.max(520000,Math.round(budget*.8));
        frames=0;
      }
    }
    lastTime=time;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h||signal.aborted)return;
    // Use the adaptive budget for automatic rotation and tablet gestures only.
    const motion=turning||(moving&&model.tabletGraphics);
    const requested=(model.phoneGraphics||!model.tabletGraphics&&w<=780)?(motion?2:3.25):Math.min(devicePixelRatio*(motion?1:1.2),motion?1.25:3.25);
    const scale=Math.min(requested,Math.sqrt((motion?budget:stillBudget)/(w*h)));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    try{compose(w,h);}catch(error){fail(error);return;}
    if(turning)request();
  }
  const header=dialog.querySelector('header'),footer=dialog.querySelector('footer');
  function compose(w,h,exporting=false){
    // The canvas fills the window. Fit the model between the floating controls.
    const top=exporting?0:header.offsetHeight,bottom=exporting?0:footer.offsetHeight;
    const visible=Math.max(h*.35,h-top-bottom);
    camera.aspect=w/h;
    camera.fov=preset?T.MathUtils.radToDeg(2*Math.atan(18/(camera.aspect*preset.mm))):27;
    camera.setViewOffset(w,h,-panX*w,-panY*h+(bottom-top)/2,w,h);
    const flat=Math.max(size.x,size.z);
    const span=Math.max((size.y+flat*.035)*h/visible,flat/camera.aspect);
    const distance=(span*.56/Math.tan(camera.fov*Math.PI/360)+size.z*.36)/zoom;
    camera.far=Math.max(150,distance+span*3);
    // Keep the depth buffer precise enough for the decal above the tube.
    camera.near=Math.max(.001,distance*.003,distance-size.length()*1.5);
    camera.updateProjectionMatrix();
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pitch,yaw).add(center);
    camera.lookAt(center);
    ground.visible=contact.visible=pitch>=0;
    pool.visible=ground.visible&&background===studioPool;
    ground.receiveShadow=Boolean(preset)||background===studioPool;
    ground.material.opacity=background===studioPool ? .19 : preset===outdoor.deep ? .16 : .32;
    contact.material.opacity=preset ? .65 : 1;
    lamps.update(model.lights,camera);
    renderer.render(scene,camera);
    if(preset&&landscapes.naturalWidth){
      const foot=(1-ground.position.clone().project(camera).y)/2;
      if(exporting)return foot;
      const resolution=Math.min(devicePixelRatio,2,(model.tabletGraphics?1200:2000)/Math.max(w,h));
      landscape(plate,Math.round(w*resolution),Math.round(h*resolution),foot);
      plate.hidden=false;
    }
  }
  const save=dialog.querySelector('#liveSave');
  on(save,'click',async()=>{
    save.disabled=true;
    try{
      const w=stage.clientWidth,h=stage.clientHeight;
      const scale=2400/Math.max(w,h);
      const output=document.createElement('canvas');
      output.width=Math.round(w*scale);output.height=Math.round(h*scale);
      while(preset){
        const source=landscapes;
        await source.ready;
        if(source===landscapes)break;
      }
      if(signal.aborted)return;
      if(preset&&!landscapes.naturalWidth)throw Error('Landscape unavailable');
      renderer.setSize(output.width,output.height,false);
      const foot=compose(w,h,true);
      const ctx=output.getContext('2d');
      ctx.save();
      ctx.scale(output.width,output.height);
      const studio=background===studioPool;
      const rx=studio?.62:.54,ry=studio?.57:.54,y=studio?.49:.45;
      ctx.translate(.5,y);
      ctx.scale(rx,ry);
      const glow=ctx.createRadialGradient(0,0,0,0,0,1);
      glow.addColorStop(0,background[0]);
      if(studio)glow.addColorStop(.4,background[1]);
      glow.addColorStop(1,background.at(-1));
      ctx.fillStyle=glow;
      ctx.fillRect(-.5/rx,-y/ry,1/rx,1/ry);
      ctx.restore();
      if(foot!==undefined)landscape(output,output.width,output.height,foot);
      ctx.drawImage(canvas,0,0);
      request();
      const file=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
      output.width=output.height=1;
      if(signal.aborted)return;
      if(!file)throw Error('Image unavailable');
      const link=document.createElement('a');
      link.href=URL.createObjectURL(file);
      link.download='TANO-'+(bag?'bag':'bike')+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    }catch{
      stage.querySelector('p').textContent='Image unavailable. Try again at a smaller window size.';
    }finally{save.disabled=false;request();}
  });
  function request(){if(!raf&&!signal.aborted)raf=requestAnimationFrame(draw);}
  function auto(value){
    turning=value;lastTime=0;turn.setAttribute('aria-pressed',String(value));request();
  }
  function move(dx,dy,factor=1){
    auto(false);
    yaw-=dx*.009;
    pitch=T.MathUtils.clamp(pitch+dy*.009,-1.34,1.34);
    zoom=T.MathUtils.clamp(zoom*factor,.55,3);
    moving=true;
    clearTimeout(settle);
    settle=setTimeout(()=>{moving=false;request();},140);
  }
  on(turn,'click',()=>auto(!turning));
  function resetView(){
    yaw=preset?.yaw??startYaw;
    pitch=preset?.pitch??startPitch;
    zoom=preset?.zoom??1;
    panX=preset===outdoor.deep&&stage.clientWidth>stage.clientHeight ? .035 : 0;
    panY=preset===outdoor.deep ? .065 : 0;
    auto(false);
  }
  on(document.querySelector('#liveReset'),'click',resetView);
  on(document.querySelector('#liveSide'),'click',()=>{yaw=pitch=panX=panY=0;zoom=1;auto(false);});
  function pan(dx,dy){
    panX=T.MathUtils.clamp(panX+dx/stage.clientWidth,-.9,.9);
    panY=T.MathUtils.clamp(panY+dy/stage.clientHeight,-.9,.9);
  }
  on(canvas,'contextmenu',e=>{if(e.ctrlKey)e.preventDefault();});
  on(canvas,'pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    auto(false);
  });
  on(canvas,'pointermove',e=>{
    const point=pointers.get(e.pointerId);
    if(!point)return;
    const other=[...pointers.values()].find(p=>p!==point);
    const x=e.clientX,y=e.clientY;
    if(other){
      pan((x-point[0])/2,(y-point[1])/2);
      const before=Math.hypot(point[0]-other[0],point[1]-other[1]);
      if(before>2)move(0,0,Math.hypot(x-other[0],y-other[1])/before);
    }else if(e.ctrlKey||e.shiftKey){pan(x-point[0],y-point[1]);move(0,0);}
    else move(x-point[0],y-point[1]);
    point[0]=x;point[1]=y;
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(canvas,event,e=>pointers.delete(e.pointerId));
  on(canvas,'wheel',e=>{
    e.preventDefault();
    if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){
      const unit=e.deltaMode===1?16:e.deltaMode===2?stage.clientWidth:1;
      pan(-e.deltaX*unit,0);
      move(0,0);
    }else move(0,0,Math.exp(-e.deltaY*.002));
  });
  on(canvas,'keydown',e=>{
    const delta={ArrowRight:[12,0],ArrowLeft:[-12,0],ArrowDown:[0,12],ArrowUp:[0,-12],'+':[0,0,1.1],'-':[0,0,1/1.1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    if(delta.length===2&&(e.ctrlKey||e.shiftKey)){
      pan(...delta);
      move(0,0);
    }else move(...delta);
  });
  observer=new ResizeObserver(request);
  observer.observe(stage);
  draw(performance.now());
}

// Preserve the studio photo's normals and pigment while drawing each finish once.
// Decals and mapped fabrics retain their original UVs and materials.
function batchFinishes(scene,resources){
  const groups=new Map();
  for(const mesh of scene.children){
    if(!mesh.isMesh||mesh.material.map||mesh.material.vertexColors||mesh.material.userData.hologram)continue;
    const m=mesh.material;
    const key=[m.type,m.metalness,m.roughness,m.side].join('/');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(mesh);
  }
  for(const meshes of groups.values()){
    if(meshes.length<2)continue;
    const count=meshes.reduce((n,{geometry:g})=>n+(g.index?.count??g.attributes.position.count),0);
    const positions=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3);
    let offset=0;
    const material=meshes[0].material.clone();
    material.vertexColors=true;
    material.color.set(0xffffff);
    for(const mesh of meshes){
      const {index,attributes:{position,normal}}=mesh.geometry;
      const length=index?.count??position.count;
      for(let i=0;i<length;i++){
        const j=(index?index.getX(i):i)*3;
        for(let k=0;k<3;k++){
          positions[offset+k]=position.array[j+k];
          normals[offset+k]=normal.array[j+k];
        }
        mesh.material.color.toArray(colors,offset);
        offset+=3;
      }
      scene.remove(mesh);
      mesh.geometry.dispose();resources.delete(mesh.geometry);
      mesh.material.dispose();resources.delete(mesh.material);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    resources.add(geometry);resources.add(material);
    scene.add(new T.Mesh(geometry,material));
  }
}
