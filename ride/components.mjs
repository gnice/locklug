import {chainPath} from './chain.mjs';
import {tread} from './gravel/bike.mjs?v=finish1';
import * as T from 'https://esm.sh/three@0.181.1';
import {bikeFinishes,studioLights,addFrameDecal,surfaceTexture} from '../real-view.mjs?v=groupsets-1';
import {mountCard} from './collection.mjs';

const tau=Math.PI*2,origin=[0,0,0];
const steel=0xced2d7,bright=0xf2f1ed,graphite=0x252931,black=0x101119,ink=0x080910;
const violet=0x9932ec,plum=0x511482;
const vec=a=>new T.Vector3(...a);
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const at=([x,y],z)=>[x,y,z];
const polar=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];

// Share the editor's strip lighting only on bicycle materials. The road,
// sky and rider keep the course exposure. Three filters this once per renderer.
let reflection,tapeMap;
export function finishes(){
  reflection??=studioLights();
  function surface(type,color=0xffffff,extra={}){
    return new T.MeshStandardMaterial({color,...bikeFinishes[type],...extra,
      envMap:reflection,envMapIntensity:type==='metal'||type==='anodized'?1.45:.85});
  }
  tapeMap??=surfaceTexture('barTape',new Set(),[38,39,47]);
  return {surface,tape:surface('barTape',0xffffff,{map:tapeMap}),alloy:surface('anodized',0xffffff,{vertexColors:true}),
    carbon:surface('rim',0xffffff,{vertexColors:true}),
    rubber:surface('tire',0xffffff,{vertexColors:true})};
}

// A moving group has at most one indexed mesh per finish. Sections describe
// successive elliptical rings in mm, with local axes U and V perpendicular to
// the shaft. Connect the last vertex back to the first for a seamless normal.
class Parts{
  constructor(){this.p=[];this.rgb=[];this.index=[]}
  loft(rows,color,n=12,u=[0,1,0],v=[0,0,1]){
    const {p,rgb,index}=this,c=new T.Color(color);
    for(let j=0;j<rows.length;j++){
      const [[x,y,z],w,h=w,tint=color]=rows[j],base=p.length/3;
      c.setHex(tint);
      for(let k=0;k<n;k++){
        const a=tau*k/n,s=w*Math.cos(a),t=h*Math.sin(a);
        p.push(x+s*u[0]+t*v[0],y+s*u[1]+t*v[1],z+s*u[2]+t*v[2]);
        rgb.push(c.r,c.g,c.b);
        if(j){
          const f=base+k,g=base+(k+1)%n;
          index.push(f-n,g-n,f,g-n,g,f);
        }
      }
    }
  }
  rod(a,b,r,col,n=10,end=r){
    const axis=vec(b).sub(vec(a)).normalize();
    const u=new T.Vector3(Math.abs(axis.z)>.9?1:0,0,Math.abs(axis.z)>.9?0:1).cross(axis).normalize();
    const v=axis.cross(u);
    this.loft([[a,r],[b,end]],col,n,u.toArray(),v.toArray());
  }
  turn([x,y,z],profile,col,n=32){
    this.loft(profile.map(([r,d,c])=>[[x,y,z+d],r,r,c]),col,n,[1,0,0],[0,1,0]);
  }
  ring(center,r,bore,width,col,n=32){
    const h=width/2;
    this.turn(center,[[bore,-h],[r,-h],[r,h],[bore,h],[bore,-h]],col,n);
  }
  mount(parent,material){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    geo.setIndex(this.index);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);parent.add(mesh);return mesh;
  }
}

export function lettering(parent,a,b,r){
  const mark=new T.Group();
  // Studio's decal generator outputs metres. The race rig works in mm.
  mark.scale.setScalar(1000);
  // Follow the condensed Studio lettering with a light outer keyline.
  function draw({a,b},start,end,label,project,forward,scale,c){
    c.font='italic 900 100px "Arial Black", system-ui, sans-serif';
    c.textBaseline='middle';c.lineJoin='round';
    const letters=[],spacing=[-22,-3,-5,0];
    let width=0;
    for(const ch of label){
      const glyph=c.measureText(ch);
      const x=width+glyph.actualBoundingBoxLeft;
      width=x+glyph.actualBoundingBoxRight+spacing[letters.length];
      letters.push({ch,x});
    }
    c.translate(b[0]/2,b[1]);c.scale(b[0]*.87/(width+11),r*scale*2/86);
    for(const weight of [13,8.5]){
      c.lineWidth=weight;
      c.strokeStyle=c.fillStyle=weight===13?'#eff0eb':'#101119';
      for(const {ch,x} of letters){
        c.strokeText(ch,x-width/2,3);
        if(weight<10)c.fillText(ch,x-width/2,3);
      }
    }
  }
  addFrameDecal(mark,{wordmark:{tube:{a,b,r},label:'TANO',start:.32,end:.66,draw},level:p=>p,floor:0},new Set());
  parent.add(mark);
  return mark;
}

export function wheel(frame,center,r,index,style,materials){
  const {aero,mini,gravel,geared}=style;
  const wheel=new T.Group();wheel.name='wheel'+index;
  wheel.position.set(...center);frame.add(wheel);
  const rim=new Parts(),hub=new Parts(),tyre=new Parts();
  const disc=aero&&index===1;
  const t=gravel?43:mini?32:28,b=r-t,w=Math.min(t*.42,16);
  const inner=disc?20:b-(aero?72:gravel?34:mini?32:46);
  // Rounded bead shoulders and the continuous carbon sidewall from Studio.
  rim.turn(origin,[[inner,-w*.24],[inner+2,-w*.43],[inner+7,-w*.72],
    [b-9,-w],[b-3,-w,0x393c41],[b+1,-w*.66],[b+1,w*.66],
    [b-3,w,0x393c41],[b-9,w],[inner+7,w*.72],[inner+2,w*.43],
    [inner,w*.24],[inner,-w*.24]],0x1c1e24,96);
  const sidewall=gravel?0xb57640:0x2a2a2c;
  const half=[[r,0],[r-t*.05,t*.24],[r-t*.21,t*.43],[r-t*.36,t*.50],
    [r-t*.4,t*.51,sidewall],[r-t*.68,t*.495,sidewall],[b+3,t*.415,sidewall],[b-3,w*.76]];
  tyre.turn(origin,[...half.slice(1).reverse().map(([r,z,c])=>[r,-z,c]),...half],0x141518,96);
  if(gravel)tread(tyre,r);
  const axle=index?60:51;
  hub.turn(origin,[[0,-axle],[9,-axle],[9,-24],[16,-22],[13,-13],[13,13],
    [16,21],[9,24],[9,axle],[0,axle]],violet);
  const points=[];
  for(const s of [-1,1]){
    const flange=s*(geared&&index&&s>0?15:28);
    hub.turn(at(origin,flange),[[9,-7],[19,-6,plum],[23,-3],[31,-2],[32,0,0xe39cff],
      [31,2],[22,3],[17,6,plum],[9,7]],violet,24);
    if(disc)continue;
    for(let i=0;i<12;i++){
      const a=(i*2+(s>0?1:0))*tau/24,exit=a+(i%2?1:-1)*(index||geared ? .64 : 0);
      points.push(...polar(27,exit,flange),...polar(inner+1,a,0));
      hub.rod(polar(inner-8,a,0),polar(inner+1,a,0),1.7,steel,5);
    }
  }
  if(!disc){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    wheel.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x85858c,transparent:true,opacity:.64})));
    hub.rod([0,inner,0],[0,inner-32,0],2.4,steel);
    if(index)mountCard(T,wheel,r);
  }
  if(geared){
    hub.ring([0,0,-39],79,69,2,0x979daa,60);
    for(let k=0;k<36;k++)hub.ring(polar(74,k*tau/36,-39),2.5,0,2.5,black,6);
    hub.ring([0,0,-39],33,20,3,graphite,24);
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      hub.rod(polar(27,a,-39),polar(72,a+.34,-39),4,graphite,6);
    }
  }
  if(index){
    if(geared){
      for(let j=0;j<12;j++){
        const radius=20+Math.round(j*3.7+j*j*.32);
        const z=54-3.4*j;
        hub.ring([0,0,z],radius-2,Math.max(9,radius-14),1.8,j%2?steel:bright,36);
        const teeth=Math.round(tau*radius/12.7);
        for(let k=0;k<teeth;k++){
          const a=k*tau/teeth+.09*j;
          hub.rod(polar(radius-4,a,z),polar(radius+1.5,a,z),2.4,steel,4,1.7);
        }
      }
      hub.turn(origin,[[12,15],[92,16],[19,52],[10,53]],0x494b55);
    }else hub.ring([0,0,49],33,13,5,steel);
  }
  rim.mount(wheel,materials.carbon);
  tyre.mount(wheel,materials.rubber);
  hub.mount(wheel,materials.alloy);
  return wheel;
}

function transmission(metal,back,bb,geared){
  // The fifth cassette sprocket is aligned with both jockey wheels.
  const z=geared?54-4*3.4:49;
  const [x,y]=back;
  const wheels=[[bb[0],bb[1],96],[x,y,geared?40:33]];
  if(geared){
    const pulleys=[[x-10,y-90,-21],[x+21,y-156,25]];
    wheels.push(...pulleys);
    for(const [u,v,r] of pulleys){
      metal.ring([u,v,z],Math.abs(r),8,6,black,20);
      metal.ring([u,v,z+6],7,0,4,steel,10);
    }
    const a=at(pulleys[0],z+5),b=at(pulleys[1],z+5);
    metal.rod(a,b,8,graphite,8,6);
    metal.rod([x,y,66],[x-33,y-39,71],11,steel,10,14);
    metal.rod([x-33,y-39,71],a,17,black,10,12);
    metal.ring([x-33,y-39,73],14,0,12,0x494959);
  }
  const chain=chainPath(wheels);
  const plates=chain.map(pt=>{
    const t=T.MathUtils.clamp((pt[0]-x-40)/Math.max(1,bb[0]-x-136),0,1);
    return at(pt,z+(49-z)*t);
  });
  for(let i=0;i<plates.length;i++){
    const a=plates[i],b=plates[(i+1)%plates.length];
    const offset=i%2?2.5:1.6;
    for(const s of [-1,1])metal.rod(at(a,a[2]+s*offset),at(b,b[2]+s*offset),3.3,i%2?bright:steel,5);
    metal.ring(a,3.65,0,9,0x929199,6);
  }
}

export function crankset(parent,bb,sides,geared,materials){
  const crank=new T.Group(),metal=new Parts();
  crank.name='crank';parent.add(crank);crank.position.set(...bb);
  const col=geared?graphite:violet;
  metal.turn([0,0,49],[[70,-2],[90,-3],[93,-2,steel],[95,0],[93,2,steel],[90,3],[73,3],[70,2],[70,-2]],col,72);
  if(geared)metal.turn([0,0,49],[[16,-1],[78,-1],[78,2],[66,3],[20,5],[16,4]],black,56);
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    if(!geared)metal.rod(polar(10,a,49),polar(78,a,49),15,col,8,8);
    metal.ring(polar(77,a,53),6,2.6,3,geared?graphite:bright,12);
  }
  metal.ring(origin,21,0,84,graphite);
  metal.ring(origin,14,0,116,steel);
  for(const s of sides){
    const [x,y,z]=s.pedal.map((x,i)=>x-bb[i]),side=Math.sign(z);
    const tip=[x,y,side*69],root=[0,0,side*60],l=Math.hypot(x,y);
    const shape=[[0,19,8],[.13,17,9],[.55,12,8],[.85,13,7],[1,15,7]];
    metal.loft(shape.map(([t,w,h])=>[mix(root,tip,t),w,h]),geared?black:steel,10,[-y/l,x/l,0]);
    for(const [center,r] of [[root,19],[tip,15]]){
      metal.ring(center,r,0,16,geared?black:steel,20);
      metal.ring(at(center,center[2]+side*8),r*.66,0,3,graphite,16);
      metal.ring(at(center,center[2]+side*10),r*.36,0,2,steel,8);
    }
    metal.rod(tip,[x,y,z],6,steel);
    metal.ring([x,y,z],10,0,41,black,10);
  }
  metal.mount(crank,materials.alloy);
  return crank;
}

export function frameParts(frame,bike,back,nose,style,materials,pose){
  const {headBottom:c,headTop:top,bb,seatTop}=bike;
  const fork=new Parts(),metal=new Parts();
  const axis=vec(nose).sub(vec(c)).normalize();
  const u=[-axis.y,axis.x,0];
  for(const s of [-1,1]){
    // Flare the shoulders away from the tread before narrowing at the axle.
    const path=[[0,0,23,21],[.025,11,24,20],[.07,31,23,16],[.16,41,21,12],
      [.52,48,17,9],[.83,51,13,8],[.97,51,12,8],[1,51,11,7]];
    fork.loft(path.map(([t,z,w,h])=>{
      const a=at(mix(c,nose,t),s*z);
      a[0]-=Math.sin(Math.PI*t)*12;
      return [a,w*(style.aero?1.24:1),h];
    }),black,16,u);
    for(const [point,dist] of [[nose,51],[back,60]]){
      metal.ring(at(point,dist*s),14,0,16,point===nose?black:graphite,22);
      metal.ring(at(point,(dist+8)*s),10,0,3,steel,16);
      metal.ring(at(point,(dist+10)*s),6,0,2,ink,8);
    }
  }
  if(style.geared){
    for(const pt of [nose,back]){
      const pad=mix(pt,pt===nose?c:seatTop,.16);
      metal.rod(at(pad,-45),at(mix(pt,pt===nose?c:seatTop,.21),-42),12,graphite,10,10);
    }
  }
  // Headset, seat clamp and machined bottom bracket.
  metal.rod(c,mix(c,top,.048),23.5,steel,32,22);
  metal.rod(mix(c,top,.966),top,22,graphite,32,23);
  metal.rod(mix(bb,seatTop,.978),seatTop,style.aero?30:18,graphite,28);
  metal.ring(bb,24,14,72,graphite);
  transmission(metal,back,bb,style.geared);
  const controls=handlebars(frame,pose,style,materials,metal);
  fork.mount(frame,materials.carbon);metal.mount(frame,materials.alloy);
  return controls;
}

export function saddle(parent,seatTop,hip,height,materials){
  const skin=new Parts(),rails=new Parts();
  const x=hip[0]+28,y=hip[1]-.052*height,clamp=[x-17,y-34,0];
  rails.rod(seatTop,clamp,13.6,0x81868e,24);
  rails.ring(clamp,11,0,47,graphite);
  // Studio's sport saddle stations, split at the central relief channel.
  const profile=[[-130,1,10,0],[-126,36,13,0],[-120,51,14,0],[-105,66,11,0],
    [-91,69,7,12],[-69,64,2,16],[-42,51,0,13],[-20,38,-1,10],[9,26,-2,8],
    [41,22,0,6],[81,20,1,0],[108,18,0,0],[120,10,-3,0],[123,0,-6,0]];
  for(const s of [-1,1]){
    skin.loft(profile.map(([a,w,h,g])=>[[x+a,y+h-8,s*(w+g)/2],8,(w-g)/2]),0x292b31,16);
    const path=[[-98,1,37],[-64,-32,25],[-41,-34,21],[38,-34,21],[78,-12,12]];
    for(let j=1;j<path.length;j++){
      const to=([a,h,z])=>[x+a,y+h,z*s];
      rails.rod(to(path[j-1]),to(path[j]),3.7,steel);
    }
  }
  skin.mount(parent,materials.carbon);rails.mount(parent,materials.alloy);
  const light=new T.Mesh(new T.SphereGeometry(1,16,8),new T.MeshBasicMaterial({color:0xff2139}));
  light.scale.set(8,6,23);light.position.set(x-88,y-13,0);parent.add(light);
}

function handlebars(parent,pose,style,materials,metal){
  const hoods=new Parts(),levers=new Parts();
  const grips=pose.sides.map(s=>s.gripCenter||s.grip);
  metal.rod(...grips,15.9,0x565960,24);
  for(const {side:s,gripCenter,grip} of pose.sides){
    const [x,y,z]=gripCenter||grip,end=z+s*76;
    const a=[x,y,z*.49],b=[x,y,end];
    metal.rod(a,at(a,z*.49-s*5),16.6,steel,16);
    if(style.mini){
      hoods.rod(a,b,17.2,black,16);
      metal.ring(b,17.8,0,6,graphite,16);
      continue;
    }
    const path=new T.CatmullRomCurve3([a,[x,y,end-s*35],[x+6,y,end-s*11],[x+24,y-1,end],
      [x+67,y-5,end],[x+99,y-38,end],[x+89,y-99,end],[x-7,y-119,end]].map(vec));
    const tube=new T.TubeGeometry(path,36,16.8,12);
    const uv=tube.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
    parent.add(new T.Mesh(tube,materials.tape));
    metal.rod([x-9,y-119,end],[x-8,y-119,end],.01,graphite,16,17);
    metal.rod([x-8,y-119,end],[x-3,y-119,end],17,steel,16);
    if(style.geared){
      const rows=[[34,-2,14,15],[64,2,19,19],[91,8,24,18],[106,14,28,16],[116,15,21,12],[120,16,0,0]];
      hoods.loft(rows.map(([dx,dy,w,h])=>[[x+dx,y+dy,end],w,h]),black,16);
      const tip=[x+139,y-84,end],mid=[x+147,y-61,end];
      levers.rod([x+108,y+3,end],mid,9,black,10,5);
      levers.rod(mid,tip,5,black,10,4);
      levers.ring([x+106,y,end+17*s],6,2,3,steel,12);
    }
  }
  if(style.geared){
    const controls=new T.Group();
    hoods.mount(controls,materials.rubber);levers.mount(controls,materials.alloy);
    parent.add(controls);return controls;
  }
  if(hoods.p.length)hoods.mount(parent,materials.rubber);
}

// The same last as the Studio road shoe. Anchor each sole at the pedal,
// including during the running handoff. The shoe is rigid between poses.
const shoeLast=[
  [-169,20,0,0,0],[-168,17,9,28,0],[-165,15,16,51,0],[-160,13,23,66,0],
  [-153,11,29,76,0],[-141,10,34,74,0],[-123,9,36,68,0],[-106,9,36,64,0],
  [-89,10,35,66,0],[-76,11,35,72,0],[-60,11,36,73,1],[-43,9,38,66,2],
  [-25,6,43,57,3],[-8,4,48,49,3],[8,4,50,43,2],[23,5,49,39,0],
  [39,6,47,37,-3],[54,8,43,34,-6],[67,11,37,30,-9],[77,14,30,25,-11],
  [84,17,23,19,-12],[89,20,16,12,-13],[92,22,9,7,-13],[93,23,0,0,-13]
];
export function shoe(parent,side,pose,kit,materials){
  const body=new Parts(),group=new T.Group(),road=!['skate','trail'].includes(kit.shoes);
  const rows=shoeLast.map(([x,h,w,r,z])=>[[x,h+(road?7:15),z*side],r,w]);
  body.loft(rows.map(([[x,h,z],r,w])=>[[x,h+r*.37,z],r*.62,w]),road?0xe7e7e2:0x252838,18);
  body.loft(rows.map(([[x,h,z],r,w])=>[[x,h-4,z],road?5:10,w]),road?graphite:0xe5dfd3,14);
  for(const [x,y] of [[-61,83],[-23,62]]){
    body.ring([x,y-9,side*23],10,0,8,graphite,12);
    body.ring([x,y-9,side*28],7,0,2,steel,12);
  }
  body.mount(group,materials.carbon);
  group.scale.setScalar(pose.height/1800);
  parent.add(group);
  return group;
}
