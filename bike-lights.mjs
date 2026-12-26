import * as T from 'https://esm.sh/three@0.181.1';

// Everything is in bike millimetres. The orbit viewer uses metres and a floor at zero.
const vec=p=>new T.Vector3(...p),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const metal=(color,metalness=.78,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness});
const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
function place(parent,object,x=0,y=0,z=0){
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}
function mesh(parent,geometry,material,...p){
  return place(parent,new T.Mesh(geometry,material),...p);
}
function drum(parent,finish,r,length,x,y,z,axis=X){
  const part=mesh(parent,new T.CylinderGeometry(r,r,length,40),finish,x,y,z);
  part.quaternion.setFromUnitVectors(Y,axis);
  return part;
}
// Machine the end profile in the YZ plane. The bevel catches the studio strip lights.
function shell(parent,material,length,height,width,r,x,y,z,bevel=1){
  const a=width/2-bevel,b=height/2-bevel,s=new T.Shape();
  r=Math.min(r,a,b);
  s.moveTo(a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
  const depth=length-2*bevel;
  const geometry=new T.ExtrudeGeometry(s,{depth,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel});
  geometry.translate(0,0,-depth/2).rotateY(Math.PI/2);
  return mesh(parent,geometry,material,x,y,z);
}
function glow(parent,color,...p){
  const material=new T.SpriteMaterial({color,map:parent.userData.halo,transparent:true,
    depthWrite:false,toneMapped:false});
  return place(parent,new T.Sprite(material),...p);
}
function haloTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);
  for(const [stop,opacity] of [[0,1],[.07,.87],[.16,.48],[.34,.19],[.6,.065],[1,0]])
    g.addColorStop(stop,'rgba(255,255,255,'+opacity+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,192,192);
  return new T.CanvasTexture(canvas);
}

// A camera-facing section through the beam, with a narrow hotspot, feathered spill
// and a ground cutoff. It depth-tests against the bike without a shadow-map pass.
function shaft(root){
  const uniforms={reach:{value:0},spread:{value:0},strength:{value:0},floorY:{value:0},panel:{value:0}};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,toneMapped:false,uniforms,
    vertexShader:`
      uniform float reach, spread;
      varying vec3 beam;
      varying float elevation;
      void main(){
        float d=reach*uv.x;
        float width=18.+spread*d;
        // Interpolate physical distance across the trapezoid, then normalize
        // per fragment so its centre stays straight across both triangles.
        beam=vec3(uv.x,(uv.y*2.-1.)*width,width);
        vec4 world=modelMatrix*vec4(d,beam.y,0.,1.);
        elevation=world.y;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float strength, floorY, panel;
      varying vec3 beam;
      varying float elevation;
      void main(){
        float r2=pow(abs(beam.y/beam.z),2.);
        float falloff=(1.-smoothstep(.04,1.,beam.x))/(1.+beam.x*3.);
        float focus=exp(-r2*22.);
        float edge=panel>0.?1.-smoothstep(panel*.86,panel,gl_FragCoord.x):1.;
        float alpha=(.38*focus+.43*exp(-r2*4.8))*falloff*strength*edge;
        gl_FragColor=vec4(mix(vec3(.54,.75,1.),vec3(.96,.99,1.),focus),alpha*step(floorY,elevation));
      }`});
  const fan=mesh(root,new T.PlaneGeometry(1,1),material);
  fan.frustumCulled=false;
  return fan;
}
function head(root,id,radius,finish){
  const {black,alloy,trim,halo}=finish;
  // Hang the inverted barrel from a pinned arm. Aim rotates at the hinge,
  // leaving the clamp and the top of the cockpit in place.
  const pivot=place(root,new T.Group()),hinge=place(pivot,new T.Group());
  const pack=place(hinge,new T.Group(),0,-23);
  pack.rotation.x=Math.PI;
  const clamp=drum(pivot,black,radius+3,16,0,0,0,Z);
  const arm=shell(pivot,alloy,40,8,13,3,0,0,0);
  const drop=shell(pivot,black,13,22,13,3,0,0,0);
  shell(hinge,black,19,15,18,3,0,-5,0);
  drum(hinge,alloy,7,21,0,0,0,Z);
  drum(hinge,trim,4,22,0,0,0,Z);
  drum(hinge,black,2,23,0,0,0,Z);
  const optic=lit(0xf4fbff),glass=metal(0x879cb4,.89,.16);
  const tip=id===2?76:65;
  const emitters=[];
  if(id===1){
    shell(pack,black,106,34,51,12,10,0,0,2);
    for(let i=0;i<7;i++)shell(pack,alloy,3.5,38,55,13,9+i*6,0,0,.65);
    shell(pack,trim,3,35,52,12,53,0,0);
    shell(pack,black,9,37,55,12,59,0,0);
    for(const z of [-16,0,16])emitters.push([0,z,8]);
  }else if(id===2){
    drum(pack,alloy,22,113,5,0,0);
    for(const x of [-50,-44,28,34,40,46,52,58])drum(pack,black,23,3,x,0,0);
    drum(pack,trim,23,2,62,0,0);
    drum(pack,black,24,11,68,0,0);
    for(const z of [-11,11])emitters.push([0,z,11]);
  }else{
    drum(pack,black,16,106,10,0,0);
    drum(pack,alloy,16.6,14,51,0,0);
    drum(pack,trim,16.3,2,59,0,0);
    for(let i=0;i<6;i++)emitters.push([8*Math.sin(i*Math.PI/3),8*Math.cos(i*Math.PI/3),3.9]);
  }
  const h=[0,17,22,16][id];
  if(id===3)shell(pack,black,26,7,17,3,0,-17,0);
  drum(pack,alloy,8,3,-16,h,0,Y);
  drum(pack,black,6.7,3,-16,h+1,0,Y);
  drum(pack,lit(0x73ffbb),2,2,-16,h+2,0,Y);
  for(const [y,z,r] of emitters){
    drum(pack,trim,r,3,tip-2,y,z);
    drum(pack,glass,r*.87,2,tip-.8,y,z);
    drum(pack,optic,r*.66,1,tip+.4,y,z);
  }
  const mouth=place(pack,new T.Group(),tip+2);
  mouth.userData.halo=halo;
  const flare=glow(mouth,0xd4ecff);
  const fan=shaft(root);
  const pool=mesh(root,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:halo,transparent:true,depthWrite:false,toneMapped:false,color:0xcbe6ff,side:T.DoubleSide}));
  return (s,eye)=>{
    const x=vec(s.forward),y=vec(s.up),z=x.clone().cross(y).normalize();
    pivot.position.fromArray(s.bar);
    pivot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
    clamp.quaternion.setFromUnitVectors(Y,vec(s.axis).applyQuaternion(pivot.quaternion.clone().invert()));
    const reach=s.extension||38,armY=s.extension?radius+4:-6;
    arm.scale.x=(reach+8)/40;
    arm.position.set(reach/2,armY,0);
    drop.scale.y=(armY+27)/22;
    drop.position.set(reach,(armY-22)/2,0);
    hinge.position.set(reach,-22,0);
    hinge.rotation.z=-s.angle*Math.PI/180;
    const dir=X.clone().applyQuaternion(hinge.quaternion).applyQuaternion(pivot.quaternion);
    // Start the beam at the actual lens centre, including tilt and arm offset.
    const origin=mouth.position.clone().applyQuaternion(pack.quaternion).add(pack.position)
      .applyQuaternion(hinge.quaternion).add(hinge.position)
      .applyQuaternion(pivot.quaternion).add(pivot.position);
    const side=eye.clone().cross(dir);
    if(side.lengthSq()<1e-8)side.copy(y);
    side.normalize();
    const power=Math.sqrt(s.power/2400);
    const facing=Math.max(0,eye.dot(dir));
    flare.scale.setScalar((120+190*facing)*(.45+.55*power));
    flare.material.opacity=(.58+facing*.42)*power;
    optic.color.setRGB(.3+.65*power,.38+.6*power,.5+.5*power);
    fan.position.copy(origin);
    fan.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(dir,side,dir.clone().cross(side)));
    const u=fan.material.uniforms;
    u.reach.value=1100+4000*power;
    u.spread.value=[0,.24,.18,.21][id];
    u.strength.value=power;
    u.panel.value=s.panel||0;
    u.floorY.value=root.position.y+s.floor*root.scale.y;
    const distance=dir.y<-.001?(s.floor-origin.y)/dir.y:Infinity;
    pool.visible=distance>0&&distance<u.reach.value*1.3;
    if(pool.visible){
      pool.position.copy(origin).addScaledVector(dir,distance);
      pool.position.y=s.floor+2;
      pool.rotation.set(-Math.PI/2,-Math.atan2(dir.z,dir.x),0,'YXZ');
      const width=distance*u.spread.value*2.1;
      pool.scale.set(width*2.4,width,1);
      pool.material.opacity=.62*power*Math.min(1,(1.3-distance/u.reach.value)*3);
    }
  };
}

function rear(root,radius,{black,alloy,trim,halo}){
  const mount=place(root,new T.Group());
  const clamp=drum(mount,black,radius+3,23,0,0,0,Y);
  const body=place(mount,new T.Group(),-radius-27,0,0);
  shell(body,black,24,29,23,7,19,0,0);
  drum(body,alloy,15,7,10,0,0);
  shell(body,black,19,98,40,19,0,0,0,2.5);
  shell(body,alloy,2,96,38,18,-8,0,0,.6);
  shell(body,black,2,93,35,17,-9,0,0,.7);
  const ruby=lit(0xff002b),core=lit(0xffe6cc);
  drum(body,trim,17,4,-11,28,0);
  drum(body,ruby,15,9,-15,28,0);
  drum(body,core,8,2,-20,28,0);
  shell(body,ruby,9,3,41,1,-3,10,0,.45);
  shell(body,alloy,1.6,5,21,1,-10,-27,0,.5);
  body.userData.halo=halo;
  const bloom=glow(body,0xff0024,-23,28,0),hot=glow(body,0xff9277,-24,28,0);
  hot.scale.setScalar(72);
  return (s,eye,on)=>{
    mount.position.fromArray(s.post);
    clamp.quaternion.setFromUnitVectors(Y,vec(s.seat));
    ruby.color.setHex(on?0xff002b:0x780019);
    core.color.setHex(on?0xffe6cc:0xb21123);
    bloom.visible=hot.visible=on;
    bloom.scale.setScalar(190+110*Math.max(0,-eye.x));
  };
}

function flashPhase(rate,elapsed){
  const period=60000/rate,phase=elapsed%period,on=phase<period*.44;
  return {on,delay:Math.ceil((on?period*.44:period)-phase)};
}

// Keep meshes resident through slider input. Wake a stationary scene only at
// flash transitions. The same lifecycle covers suspension and context recovery.
export function createBikeLights(scene,redraw,units=1,floor=0){
  let root,front,tail,key,halo,timer,rate,started,reduce;
  function dispose(){
    if(!root)return;
    clearTimeout(timer);
    reduce.removeEventListener('change',redraw);
    scene.remove(root);
    const resources=new Set([halo]);
    root.traverse(o=>{
      if(o.isMesh)resources.add(o.geometry);
      if(o.material)resources.add(o.material);
    });
    for(const item of resources)item.dispose();
    root=front=tail=key=timer=rate=halo=reduce=null;
  }
  function update(s,camera){
    if(!s){dispose();return;}
    const next=[s.model,!!s.tail,s.barRadius,s.postRadius].join('/');
    if(next!==key){
      dispose();
      key=next;
      root=place(scene,new T.Group(),0,-floor*units);
      root.scale.setScalar(units);
      reduce=matchMedia('(prefers-reduced-motion: reduce)');
      reduce.addEventListener('change',redraw);
      halo=haloTexture();
      const finish={black:metal(0x191c23,.38,.39),alloy:metal(0x474d55),trim:metal(0xa2adb8,.88,.2),halo};
      if(s.model)front=head(root,s.model,s.barRadius,finish);
      if(s.tail)tail=rear(root,s.postRadius,finish);
    }
    const eye=Z.clone().applyQuaternion(camera.quaternion);
    front?.(s,eye);
    const blink=s.tail===2&&!reduce.matches?s.rate:0;
    const now=performance.now();
    if(rate!==blink){
      clearTimeout(timer);timer=null;
      rate=blink;started=now;
    }
    if(!rate){tail?.(s,eye,true);return;}
    const {on,delay}=flashPhase(rate,now-started);
    tail(s,eye,on);
    if(!timer)timer=setTimeout(()=>{timer=null;redraw();},delay);
  }
  return {update,dispose};
}
