import * as T from 'https://esm.sh/three@0.181.1';
import {previewKit,initialKit} from '../studio/character.mjs?v=ride-1';

const TAU=Math.PI*2;
function unpack(p){
  for(const s of p.sides){
    const [a,b]=s.sole,c=(b[0]-a[0])/.1,t=(b[1]-a[1])/.1;
    s.footPoint=(x,y,z=0)=>[a[0]+x*c-y*t,a[1]+x*t+y*c,a[2]+z*p.height];
    s.pitch=Math.atan2(t,c);
  }
  return p;
}
// Index the posed Studio mesh once. Interpolate a small cycle of point buffers
// rather than re-running cloth construction and inverse kinematics on every tick.
function cyclist(frame,kit){
  const body=kit.bodyMesh(frame,kit),head=[];kit.headwear(frame,kit,head);
  const geo=new T.BufferGeometry(),ids=new Map(),corners=[],rgb=[],uv=[],index=[[],[]];
  const v=new T.Vector3(),w=new T.Vector3(),normal=new T.Vector3(),color=new T.Color();
  for(const f of [...body,...head]){
    const p=f.points;
    if(p.length<3)continue;
    const mapped=!!f.kitMap,idx=index[+mapped];
    v.fromArray(p[1]).sub(w.fromArray(p[0]));
    w.fromArray(p[2]).sub(normal.fromArray(p[0]));
    normal.crossVectors(v,w).normalize();
    const reverse=f.normal&&v.fromArray(f.normal).dot(normal)<0;
    const verts=p.map((a,j)=>{
      const tex=f.kitUV?.[j];
      const key=f.ids&&!f.binding?f.ids[j]+'/'+(tex?.join(',')||f.finish):null;
      if(key&&ids.has(key))return ids.get(key);
      const i=corners.length;
      if(key)ids.set(key,i);
      const tint=f.tints?.[j]||f.color||kit.skin;
      if(mapped)color.set(0xffffff);else color.setRGB(tint[0]/255,tint[1]/255,tint[2]/255,T.SRGBColorSpace);
      color.multiplyScalar(f.shade?.[j]??1);
      rgb.push(color.r,color.g,color.b);uv.push(tex?.[0]||0,1-(tex?.[1]||0));
      corners.push({f,j,n:normal.clone().multiplyScalar(reverse?-1:1).toArray()});return i;
    });
    for(let i=2;i<p.length;i++)idx.push(verts[0],verts[reverse?i:i-1],verts[reverse?i-1:i]);
  }
  geo.setIndex(index[0].concat(index[1]));
  geo.addGroup(0,index[0].length,0);geo.addGroup(index[0].length,index[1].length,1);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const map=new T.CanvasTexture(kit.atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const meshes=[null,map].map(map=>new T.MeshStandardMaterial({map,vertexColors:true,roughness:.8,side:T.DoubleSide}));
  const mesh=new T.Mesh(geo,meshes);
  function bake(){
    const data=new Float32Array(corners.length*6);
    for(let i=0;i<corners.length;i++){
      const {f,j,n}=corners[i];
      data.set(f.points[j],i*6);data.set(f.corners?.[j]??f.normal??n,i*6+3);
    }
    return data;
  }
  const first=bake(),buffer=new T.InterleavedBuffer(first.slice(),6).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
  geo.setAttribute('normal',new T.InterleavedBufferAttribute(buffer,3,3));
  const cycle=[first];
  return {mesh,sample(p){kit.bodyMesh(p,kit);cycle.push(bake())},
    blend(i,j,t,target=buffer){
      const a=cycle[i],b=cycle[j];if(!a||!b)return;
      const dst=target.array;
      for(let k=0;k<a.length;k++)dst[k]=a[k]+(b[k]-a[k])*t;
      target.needsUpdate=true;
    }};
}
export async function rider(scene,params,progress){
  let packet;
  if(params.has('studio'))try{packet=JSON.parse(sessionStorage.getItem('ll-coast'))}catch{}
  const look=packet?.look||initialKit(undefined,params.has('look')?location.search:'?look=sundown&body='+(params.get('body')||'male'));
  const [bike,kit]=await Promise.all([packet?.bike||fetch('./road.json').then(r=>r.json()),previewKit(look)]);
  const player=new T.Group(),model=new T.Group(),rig=new T.Group();
  scene.add(player);player.add(model);model.add(rig);
  model.rotation.y=Math.PI/2;model.scale.setScalar(.001);
  const {front:[front,r1],rear:[rear,r2],seatTop,bb,headTop,headBottom,paint,frames,level}=bike;
  rig.rotation.z=level;rig.position.y=r2-rear[1]*Math.cos(level)-rear[0]*Math.sin(level);
  const p=unpack(frames[0]),actor=cyclist(p,kit);rig.add(actor.mesh);
  const finish=(color,metalness=.25)=>new T.MeshStandardMaterial({color,metalness,roughness:.31});
  const dark=finish(0x181628),metal=finish(0xb6c2d5,.48),coat=finish(paint),rubber=finish(0x100e15,0);
  const add=(parent,geo,mat,xyz)=>{
    const mesh=new T.Mesh(geo,mat);mesh.position.set(...xyz);parent.add(mesh);return mesh;
  };
  const axis=new T.Vector3(0,1,0);
  function bar(a,b,r,mat=coat,parent=rig){
    const delta=new T.Vector3(...b).sub(new T.Vector3(...a));
    const m=add(parent,new T.CylinderGeometry(r,r,delta.length(),10),mat,a);
    m.position.addScaledVector(delta,.5);m.quaternion.setFromUnitVectors(axis,delta.normalize());return m;
  }
  function oval(pos,sz,mat,parent=rig){
    const m=add(parent,new T.SphereGeometry(1,20,12),mat,pos);m.scale.set(...sz);return m;
  }
  const wheels=[];
  for(const [pt,r] of [bike.front,bike.rear]){
    const wheel=new T.Group();rig.add(wheel);wheel.position.set(...pt);wheels.push(wheel);
    add(wheel,new T.TorusGeometry(r-16,16,10,64),rubber,[0,0,0]);
    add(wheel,new T.TorusGeometry(r-30,2,5,60),metal,[0,0,0]);
    for(let k=0;k<3;k++)add(wheel,new T.TorusGeometry(r-41-k*13,9,6,60),dark,[0,0,0]);
    bar([0,0,-55],[0,0,55],22,metal,wheel);
    const points=[];
    for(let i=0;i<22;i++){
      const a=TAU*i/22;points.push(0,0,i%2?35:-35,(r-65)*Math.cos(a),(r-65)*Math.sin(a),0);
    }
    const spokes=new T.BufferGeometry();spokes.setAttribute('position',new T.Float32BufferAttribute(points,3));
    wheel.add(new T.LineSegments(spokes,new T.LineBasicMaterial({color:0x655969})));
  }
  const offset=(p,z)=>[p[0],p[1],z];
  bar(bb,seatTop,17);bar(bb,headBottom,24);bar(headTop,headBottom,23);bar(seatTop,headTop,17);
  const saddle=[p.hip[0],p.hip[1]-.052*p.height-14,0];
  bar(seatTop,saddle,13,dark);
  oval(saddle,[122,20,73],dark);oval([saddle[0]-92,saddle[1]-32,0],[18,14,33],new T.MeshBasicMaterial({color:0xff2828}));
  const center=p.sides.map(s=>s.gripCenter||s.grip);
  bar(headTop,offset(center[0],0),17,dark);bar(...center,16,dark);
  const shoes=[];
  for(const s of p.sides){
    bar(offset(rear,s.side*60),seatTop,9);bar(offset(rear,s.side*60),offset(bb,s.side*31),12);
    bar(offset(front,s.side*51),headBottom,16,dark);
    const a=s.gripCenter||s.grip,b=offset(a,a[2]+s.side*76);
    bar(a,b,17,dark);
    const bend=new T.CatmullRomCurve3([b,[b[0]+87,b[1]-5,b[2]],[b[0]+97,b[1]-88,b[2]],[b[0],b[1]-118,b[2]]].map(v=>new T.Vector3(...v)));
    add(rig,new T.TubeGeometry(bend,16,16,8),dark,[0,0,0]);
    const shoe=new T.Group();rig.add(shoe);
    oval([-40,39,0],[142,43,48],finish(0xfff4de,0),shoe);oval([-105,60,0],[70,44,44],dark,shoe);
    oval([-40,10,0],[140,12,49],rubber,shoe);
    shoes.push(shoe);
  }
  const crank=new T.Group();rig.add(crank);crank.position.set(...bb);
  for(const s of p.sides){
    const q=s.pedal.map((x,i)=>x-bb[i]);
    bar([0,0,q[2]*.61],offset(q,q[2]*.61),16,metal,crank);
    bar(offset(q,q[2]*.58),q,12,dark,crank);
  }
  add(crank,new T.TorusGeometry(96,10,8,42),metal,[0,0,54]);
  for(const h of [-1,1])bar([bb[0],bb[1]+h*94,54],[rear[0],rear[1]+h*32,54],5,metal);
  for(let i=1;i<frames.length;i++){
    progress(i/frames.length);await new Promise(requestAnimationFrame);actor.sample(unpack(frames[i]));
  }
  crank.name='crank';shoes.forEach((shoe,i)=>shoe.name='shoe'+i);
  actor.mesh.name='cyclist';wheels.forEach((wheel,i)=>wheel.name='wheel'+i);
  function riderMotion(root){
    const mesh=root.getObjectByName('cyclist');
    if(root!==player)mesh.geometry=mesh.geometry.clone();
    const points=mesh.geometry.attributes.position.data;
    const wheels=[0,1].map(i=>root.getObjectByName('wheel'+i));
    const crank=root.getObjectByName('crank'),shoes=[0,1].map(i=>root.getObjectByName('shoe'+i));
    let last=-1;
    function animate(p){
      root.position.set(p.x,.012,p.z);
      root.rotation.set(0,-p.yaw,-p.lean,'YXZ');
      wheels[0].rotation.z=-p.distance*1000/r1;wheels[1].rotation.z=-p.distance*1000/r2;
      if(last===p.stroke)return;last=p.stroke;
      crank.rotation.z=-p.stroke;
      const f=p.stroke%TAU/TAU*frames.length,i=Math.floor(f),j=(i+1)%frames.length,t=f-i;
      actor.blend(i,j,t,points);
      shoes.forEach((shoe,k)=>{
        const a=frames[i].sides[k],b=frames[j].sides[k];
        shoe.position.fromArray(a.sole[0]).lerp(new T.Vector3(...b.sole[0]),t);
        shoe.rotation.z=a.pitch+(b.pitch-a.pitch)*t;
      });
    }
    return animate;
  }
  return {player,animate:riderMotion(player),riderMotion,custom:!!packet?.bike,kit:look.kit.name};
}
