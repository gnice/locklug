import {batch} from './batch.mjs';
import {pedalBlend} from './pedal-blend.mjs';
import {mountCard} from './collection.mjs';
import {buildStem,stemFit} from './stem.mjs?v=rides1';
import {sprintPose,powerSide} from './sprint.mjs?v=1';
import {pivot} from './wheelie.mjs?v=atlas1';
import * as T from 'https://esm.sh/three@0.181.1';
import {previewOutfit,initialKit} from '../studio/character.mjs?v=atlas1';

import {ridePaint,enamel,coatTube} from './finish.mjs?v=1';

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
  const geo=new T.BufferGeometry(),ids=[],corners=[],rgb=[],uv=[],index=[[],[]];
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
      // Most corners share one vertex. Split only the UV and finish seams.
      const id=f.ids&&!f.binding?f.ids[j]:null;
      const first=id==null?null:ids[id];
      for(let entry=first;entry;entry=entry.next){
        if(tex?entry.tex&&tex[0]===entry.tex[0]&&tex[1]===entry.tex[1]:
          !entry.tex&&entry.finish===f.finish)return entry.index;
      }
      const i=corners.length;
      if(id!=null)ids[id]={index:i,tex,finish:f.finish,next:first};
      const tint=f.tints?.[j]||f.color||kit.skin;
      if(mapped)color.set(0xffffff);else color.setRGB(tint[0]/255,tint[1]/255,tint[2]/255,T.SRGBColorSpace);
      color.multiplyScalar(f.shade?.[j]??1);
      rgb.push(color.r,color.g,color.b);uv.push(tex?.[0]||0,1-(tex?.[1]||0));
      corners.push({f,j,n:f.corners?.[j]||f.normal?null:normal.clone().multiplyScalar(reverse?-1:1).toArray()});return i;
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
  const cycle=[first],attack=[];
  function capture(p,moveHead){
    kit.bodyMesh(p,kit);
    if(moveHead)kit.headwear(p,kit,[]);
    return bake();
  }
  return {mesh,capture,cycle,attack,sample(p,standing){
      (standing?attack:cycle).push(capture(p,standing));
    },
    blend(i,j,t,target,stand){
      const a=cycle[i],b=cycle[j];if(!a||!b)return;
      const dst=target.array;
      if(stand){
        const c=attack[i],d=attack[j];
        for(let k=0;k<a.length;k++){
          const base=a[k]+(b[k]-a[k])*t;
          dst[k]=base+(c[k]+(d[k]-c[k])*t-base)*stand;
        }
      }else for(let k=0;k<a.length;k++)dst[k]=a[k]+(b[k]-a[k])*t;
      target.needsUpdate=true;
    }};
}
export function prepareRide(params,relay,defaultLook=relay?'race':'sundown'){
  let packet;
  if(params.has('studio'))try{packet=JSON.parse(sessionStorage.getItem('ll-coast'))}catch{}
  const look=(!params.has('look')&&packet?.look)||initialKit(undefined,params.has('look')?'?'+params.toString():'?look='+defaultLook+'&body='+(params.get('body')||'male'));
  let saved;
  if(relay&&!params.has('stock'))try{saved=JSON.parse(localStorage.getItem('locklug-v03'))?.paint}catch{}
  const color=params.get('paint');
  const layout=/^#[a-f0-9]{6}$/i.test(color)?{base:color,finish:'solid'}:relay?ridePaint(saved,packet?.bike?.paint):null;
  const ready=Promise.all([(!relay&&packet?.bike)||fetch(new URL('./road.json',import.meta.url)).then(r=>r.json()),previewOutfit(look)]);
  return {packet,look,layout,ready};
}
export async function rider(scene,params,progress,relay=false,prepared=prepareRide(params,relay)){
  const {packet,look,layout,ready,gravel}=prepared;
  const [bike,kit]=await ready;
  const player=new T.Group(),model=new T.Group(),rig=new T.Group();
  scene.add(player);player.add(model);model.add(rig);
  model.rotation.y=Math.PI/2;model.scale.setScalar(.001);
  const {front:[front,r1],rear:[rear,r2],seatTop,bb,headTop,headBottom,paint,frames,level}=bike;
  rig.rotation.z=level;rig.position.y=r2-rear[1]*Math.cos(level)-rear[0]*Math.sin(level);
  frames.forEach(unpack);
  const p=frames[0],actor=cyclist(p,kit);rig.add(actor.mesh);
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
  const offset=(p,z)=>[p[0],p[1],z];
  const custom=layout?finish(layout.base):null;
  const painted=layout&&layout.finish!=='solid'?enamel(new T.MeshPhysicalMaterial(),layout):custom;
  const grip=p.sides[0].gripCenter||p.sides[0].grip;
  const fit=stemFit(bike,grip);
  // Coast can import unusual Studio frames with swept bars or very short
  // stems. Keep their actual third-person contacts and fit the standard
  // first-person assembly to the same steering axis.
  const standard=fit.length>=110&&fit.length<=130&&fit.spacers>=7&&fit.spacers<=75;
  const mount=standard?grip:[headTop[0]+120-46*Math.sin(fit.tilt),headTop[1]+46*Math.cos(fit.tilt),0];
  function build(styling){
    // Share the rider, pedal axis, grips and saddle location. A shorter
    // wheelbase and lowered axles keep the mini velo on the same ground.
    const frame=new T.Group();rig.add(frame);
    const mini=styling===1,aero=styling===2;
    const back=mini?[-358,-26,0]:rear,nose=mini?[530,-26,0]:front;
    const paintwork=custom||(gravel?finish(0xff7331):relay?finish([0xff3057,0x22eeff,0xffbd1a][styling]):coat);
    const tube=(a,b,r,m=painted||paintwork)=>{
      const mesh=bar(a,b,r,m,frame);
      if(m.enamelMode)coatTube(mesh,a,b,r,T);
      return mesh;
    };
    const wheels=[];
    for(const [pt,r] of (mini?[[nose,248],[back,248]]:[bike.front,bike.rear])){
      const wheel=new T.Group();frame.add(wheel);wheel.position.set(...pt);wheels.push(wheel);
      add(wheel,new T.TorusGeometry(r-(gravel?24:16),gravel?24:16,10,64),rubber,[0,0,0]);
      add(wheel,new T.TorusGeometry(r-30,2,5,60),metal,[0,0,0]);
      if(gravel)add(wheel,new T.TorusGeometry(r-31,21,10,64),finish(0x966337,.06),[0,0,0]);
      for(let k=0;k<(gravel?1:3);k++)add(wheel,new T.TorusGeometry(r-41-k*13,9,6,60),dark,[0,0,0]);
      bar([0,0,-55],[0,0,55],22,metal,wheel);
      if(relay){
        add(wheel,new T.TorusGeometry(r-(gravel?53:35),4,7,58),paintwork,[0,0,0]);
        if(aero&&pt===back){
          add(wheel,new T.CylinderGeometry(r-47,r-47,20,56),dark,[0,0,0]).rotation.x=Math.PI/2;
          for(let j=0;j<3;j++){
            const a=j*TAU/3;
            bar([22*Math.cos(a),22*Math.sin(a),0],[260*Math.cos(a+.34),260*Math.sin(a+.34),0],26,paintwork,wheel);
          }
          continue;
        }
      }
      const points=[];
      for(let i=0;i<22;i++){
        const a=TAU*i/22;points.push(0,0,i%2?35:-35,(r-65)*Math.cos(a),(r-65)*Math.sin(a),0);
      }
      const spokes=new T.BufferGeometry();spokes.setAttribute('position',new T.Float32BufferAttribute(points,3));
      wheel.add(new T.LineSegments(spokes,new T.LineBasicMaterial({color:0x655969})));
    }
    tube(bb,seatTop,aero?31:17);tube(bb,headBottom,aero?37:24);
    const headTube=tube(headTop,headBottom,23);
    const topTube=tube(mini?[-90,299,0]:seatTop,headTop,mini?26:17);
    const center=p.sides.map(s=>s.gripCenter||s.grip);
    if(!standard)tube(headTop,offset(center[0],0),17,dark);
    tube(...center,15.9,dark);
    for(const s of p.sides){
      tube(offset(back,s.side*60),mini?[-90,299,0]:seatTop,9);tube(offset(back,s.side*60),offset(bb,s.side*31),12);
      tube(offset(nose,s.side*51),headBottom,16,dark);
      const a=s.gripCenter||s.grip,b=offset(a,a[2]+s.side*76);
      tube(a,b,17,dark);
      if(mini)continue;
      const bend=new T.CatmullRomCurve3([b,[b[0]+87,b[1]-5,b[2]],[b[0]+97,b[1]-88,b[2]],[b[0],b[1]-118,b[2]]].map(v=>new T.Vector3(...v)));
      add(frame,new T.TubeGeometry(bend,16,16,8),dark,[0,0,0]);
    }
    for(const h of [-1,1])tube([bb[0],bb[1]+h*94,54],[back[0],back[1]+h*32,54],5,metal);
    wheels.forEach((wheel,i)=>wheel.name='wheel'+i);
    if(!aero)mountCard(T,wheels[1],mini?248:r2);
    return {frame,wheels,headTube,topTube,radii:mini?[248,248]:[r1,r2]};
  }
  const builds=Array.from({length:relay&&!gravel&&!prepared.preview?3:1},(_,i)=>build(i));
  const changeBike=i=>builds.forEach(({frame},j)=>frame.visible=i===j);
  changeBike(0);
  const stem=buildStem(T,bike,mount);
  stem.frames=builds.map(({headTube,topTube})=>{
    const frame=new T.Group();
    frame.add(headTube.clone(),topTube.clone());
    frame.position.copy(stem.model.position).negate();
    return frame;
  });
  let headlight;
  if(standard){
    rig.add(stem.model);
    headlight=oval(stem.lens,[3,13,13],new T.MeshBasicMaterial({color:0xe3ffff}));
  }
  const saddle=[p.hip[0],p.hip[1]-.052*p.height-14,0];
  bar(seatTop,saddle,13,dark);
  oval(saddle,[122,20,73],dark);oval([saddle[0]-92,saddle[1]-32,0],[18,14,33],new T.MeshBasicMaterial({color:0xff2828}));
  const shoes=[];
  for(const s of p.sides){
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
  const sprint=frames.map(frame=>unpack(sprintPose(frame,bb)));
  let next=1;
  // The Tokyo relay needs two complete bikes in shot. Duplicate only
  // the small shared fittings, retaining the same geometries and paints.
  let stage;
  if(prepared.exchange){
    const fittings=rig.children.filter(m=>m!==actor.mesh&&!shoes.includes(m)&&!builds.some(b=>b.frame===m));
    builds.forEach((b,i)=>{
      for(const item of fittings){
        const part=i?item.clone():item;
        b.frame.add(part);
        if(item===headlight)b.lamp=part;
        if(item===crank)b.crank=part;
      }
    });
    stage=prepared.exchange({T,scene,rig,builds,shoes,base:p,actor,unpack});
  }
  if(!gravel){
    for(const {frame,wheels,crank:pedals} of builds){
      wheels.forEach(batch);batch(frame);
      if(pedals)batch(pedals);
    }
    if(!stage){batch(crank);batch(rig)}
  }
  function warmPose(){
    if(next<frames.length)actor.sample(frames[next++],false);
    else if(next<2*frames.length)actor.sample(sprint[next++-frames.length],true);
    else stage?.warm();
  }
  // Tokyo has a stationary grid and three-second countdown. Coast starts
  // moving immediately, so it still needs every pose before the first tick.
  if(!relay&&!prepared.preview)while(next<frames.length){
    const start=performance.now();
    do warmPose();while(next<frames.length&&performance.now()-start<6);
    progress(next/frames.length);
    if(next<frames.length)await new Promise(requestAnimationFrame);
  }
  crank.name='crank';shoes.forEach((shoe,i)=>shoe.name='shoe'+i);
  actor.mesh.name='cyclist';
  function riderMotion(root){
    const mesh=root.getObjectByName('cyclist');
    if(root!==player){
      // The pacer, rivals and replay share the index, color and UV data.
      // Only their positions and normals need independent writable storage.
      const src=mesh.geometry,copy=new T.BufferGeometry();
      copy.setIndex(src.index);
      for(const {start,count,materialIndex} of src.groups)copy.addGroup(start,count,materialIndex);
      for(const key of ['uv','color'])copy.setAttribute(key,src.attributes[key]);
      const stream=new T.InterleavedBuffer(src.attributes.position.data.array.slice(),6).setUsage(T.DynamicDrawUsage);
      copy.setAttribute('position',new T.InterleavedBufferAttribute(stream,3,0));
      copy.setAttribute('normal',new T.InterleavedBufferAttribute(stream,3,3));
      mesh.geometry=copy;
    }
    const points=mesh.geometry.attributes.position.data;
    const copied=root===player?null:[0,1].map(i=>root.getObjectByName('wheel'+i));
    const defaultCrank=root.getObjectByName('crank'),shoes=[0,1].map(i=>root.getObjectByName('shoe'+i));
    const chassis=mesh.parent,baseY=chassis.position.y;
    const anchor=Math.max(grip[1]+65,p.hip[1]);
    // Bound extra GPU residency on low-memory devices. Solo preview and
    // the translucent replay keep the original CPU path.
    const accelerated=!prepared.preview&&Array.isArray(mesh.material)&&
      (navigator.deviceMemory??8)>4&&frames.length*2*points.array.byteLength<=40*1024*1024;
    let blend,last=-1,lastLift=0,lastStand=0,lastDrive=0;
    function animate(p){
      root.position.set(p.x,.012,p.z);
      const side=powerSide(p.stroke),drive=p.drive||0;
      const stand=next===frames.length*2?p.stand||0:0;
      // Rock about the tyre contact line, independently of steering and camera roll.
      const rock=side*(.011*drive+.046*stand);
      root.rotation.set(0,-p.yaw,rock-p.lean,'YXZ');
      const active=builds[p.bike??0],wheels=copied||active.wheels;
      wheels[0].rotation.z=-p.distance*1000/active.radii[0];wheels[1].rotation.z=-(p.rolling??p.distance)*1000/active.radii[1];
      const lift=p.lift||0;
      // A running exchange takes over the same vertex and shoe buffers.
      if(stage?.posing&&p.exchanging)return;
      if(!p.exchanging&&!stage?.posing&&last===p.stroke&&lastLift===lift&&lastStand===stand&&lastDrive===drive)return;
      if(lift||lastLift)pivot(chassis,wheels[1].position,level,baseY,lift);
      last=p.stroke;lastLift=lift;lastStand=stand;lastDrive=drive;
      ((!copied&&active.crank)||defaultCrank).rotation.z=-p.stroke;
      const f=p.stroke%TAU/TAU*frames.length,i=Math.floor(f),j=(i+1)%frames.length,t=f-i;

      // Small seated shoulder transfer above the fixed hands and saddle.
      // The standing cycle already carries its own weight shift.
      const sway=side*(drive-stand)*43*frames[0].height/1800;
      if(accelerated&&!p.exchanging){
        blend??=pedalBlend(T,mesh,anchor);
        const {cycle,attack}=actor;
        blend(cycle[i]||cycle[0],cycle[j]||cycle[i]||cycle[0],attack[i],attack[j],t,stand,lift,sway);
      }else{
        blend?.();
        actor.blend(i,j,t,points,stand);
      }
      if((!accelerated||p.exchanging)&&(lift||sway)){
        const data=points.array;
        for(let k=0;k<data.length;k+=6){
          const weight=Math.max(0,Math.min(1,(data[k+1]-anchor)/410));
          data[k]+=lift*weight*105;
          data[k+1]-=lift*weight*47;
          data[k+2]+=sway*weight;
        }
      }
      shoes.forEach((shoe,k)=>{
        const a=frames[i].sides[k],b=frames[j].sides[k];
        const c=sprint[i].sides[k],d=sprint[j].sides[k];
        const blend=(x,y,u,v)=>(x+(y-x)*t)*(1-stand)+(u+(v-u)*t)*stand;
        for(let axis=0;axis<3;axis++)shoe.position.setComponent(axis,
          blend(a.sole[0][axis],b.sole[0][axis],c.sole[0][axis],d.sole[0][axis]));
        shoe.rotation.z=blend(a.pitch,b.pitch,c.pitch,d.pitch);
      });
    }
    return animate;
  }
  return {player,headlight,stage,stem,grip,warmPose,changeBike,animate:riderMotion(player),riderMotion,custom:!!packet?.bike,kit:look.kit.name};
}
