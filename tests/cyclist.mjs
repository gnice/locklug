import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import packed from '../studio/cyclist-scan.mjs';
import {pose,riderPose} from '../studio/character.mjs';
import {bodyMesh,headwear} from '../studio/cyclist.mjs';

// Original vertex IDs survive refinement. Identify the distal fingers by
// rest coordinates, even when the near hand is posed over the front pocket.
const rest=Buffer.from(packed,'base64');
const fingerSide=id=>id<rest.readUInt16LE()? -rest.readInt16LE(2+id*6)/10:0;
// Check that the contrapposto has opposite hip and shoulder slopes, with
// one foot ahead and both soles at the same ground height.
const [a,b]=pose.sides;
assert.ok((a.hip[1]-b.hip[1])*(a.shoulder[1]-b.shoulder[1])<0);
assert.ok(Math.abs(a.ankle[0]-b.ankle[0])>100);
assert.equal(a.footPoint(0,0)[1],b.footPoint(0,0)[1]);
const kit={skin:[165,123,80],shirt:[201,176,241],helmet:[37,34,44],accent:[210,234,63],
  shorts:[32,24,41],socks:[224,207,252],atlas:{}};
function check(person,uniform){
  const faces=bodyMesh(person,uniform);
  const edges=new Map();
  const hems=faces.filter(f=>f.binding);
  assert.ok(hems.length>20);
  for(const f of hems){
    const thickness=Math.hypot(...f.points[0].map((x,i)=>x-f.points[3][i]));
    assert.ok(thickness>1&&thickness<(f.cuff?125:31),'Cloth edge thickness '+thickness);
  }
  if(!person.standing&&uniform.gloves!=='bare'){
    // Check the skin/mitten join on each hand, not just the palm span.
    const skin=new Set(faces.filter(f=>f.finish==='skin').flatMap(f=>f.ids));
    for(const s of person.sides){
      const seam=faces.filter(f=>f.finish==='glove').flatMap(f=>
        f.points.filter((p,i)=>skin.has(f.ids[i])&&p[2]*s.side>0&&Math.hypot(...p.map((x,j)=>x-s.wrist[j]))<90));
      const span=Math.max(...[0,1,2].map(i=>Math.max(...seam.map(p=>p[i]))-Math.min(...seam.map(p=>p[i]))));
      assert.ok(span>30,'Pinched glove opening '+span);
    }
  }
  let max=0;
  for(const f of faces){
    assert.ok(f.points.length>=3);
    for(let i=0;i<f.points.length;i++){
      const p=f.points[i],j=(i+1)%f.points.length,q=f.points[j];
      assert.ok(p.every(Number.isFinite)&&f.corners[i].every(Number.isFinite));
      if(f.kitUV)assert.ok(f.kitUV[i].every(t=>t>=0&&t<=1));
      const a=f.ids[i],b=f.ids[j],key=Math.min(a,b)*100000+Math.max(a,b);
      if(edges.has(key))edges.delete(key);
      else edges.set(key,p);
      max=Math.max(max,Math.hypot(...p.map((v,i)=>v-q[i])));
    }
  }
  assert.equal(faces.some(f=>f.finish==='glove'),uniform.gloves!=='bare');
  assert.equal(faces.some(f=>f.finish==='sock'),uniform.sockHeight!==0);
  assert.ok(faces.some(f=>f.kitMap===uniform.atlas));
  for(const f of faces)if(f.kitMap){
    assert.equal(f.shade.length,f.ids.length);
    assert.ok(f.shade.every(v=>v>0&&v<=1));
  }
  // Only the shoe and head attachment loops can be open.
  if(person.standing){
    const middle=[...edges.values()].filter(p=>p[1]>155&&p[1]<1500);
    assert.equal(middle.length,0,'Unexpected openings at '+JSON.stringify(middle.slice(0,2)));
    assert.ok(max<100);
    for(const {side,wrist} of person.sides){
      let length=0;
      for(const f of faces)for(let i=0;i<f.ids.length;i++){
        if(fingerSide(f.ids[i])*side>835){
          length=Math.max(length,Math.hypot(...f.points[i].map((x,j)=>x-wrist[j])));
        }
      }
      assert.ok(length>150&&length<200,'Relaxed wrist to fingertip length '+length);
    }
  }
  assert.ok(max<185,'Excessive stretch at a joint: '+max);
  const gear=[];
  headwear(person,uniform,gear);
  assert.equal(gear.some(f=>f.finish==='visor'),uniform.glasses!=='none');
  assert.ok(gear.every(f=>f.points.every(p=>p.every(Number.isFinite))));
  for(const f of [...gear,...faces])if(f.tints){
    assert.equal(f.tints.length,f.points.length);
    assert.ok(f.tints.flat().every(Number.isFinite));
  }
  if(person.standing&&uniform.facialHair){
    const smooth=[];
    headwear(person,{...uniform,facialHair:'none'},smooth);
    assert.deepEqual(gear,smooth,'Legacy beard setting should have no effect');
  }
  const tandem=[],first=gear[0].points[0].slice();
  headwear({...person,head:[-903,1220,0]},uniform,tandem,true);
  assert.deepEqual(gear[0].points[0],first);
  assert.notDeepEqual(tandem[0].points[0],first);
}
for(const outfit of [{long:true},{long:false},
  {top:'linen',bottom:'regular',glasses:'none',headgear:'hair',gloves:'bare',facialHair:'beard',fit:39,sockHeight:0},
  {top:'crew',bottom:'chino',glasses:'none',headgear:'hair',gloves:'bare',fit:25,sockHeight:0},
  {top:'tee',bottom:'cargo',glasses:'round',fit:100,sockHeight:33},
  {top:'gravel',bottom:'pants',glasses:'square',fit:70,sockHeight:12},
  {top:'tee',bottom:'regular',glasses:'none',fit:0,sockHeight:0}]){
  const uniform={...kit,...outfit},long=outfit.long;
  check(pose,uniform);
  for(const phase of [0,Math.PI/2,Math.PI,1.5*Math.PI]){
    const shoulder=[329,1280,0];
    check({...pose,standing:false,head:[404,1430,0],shoulder,sides:pose.sides.map(s=>{
      const {side}=s,px=side*160*Math.cos(phase),py=side*160*Math.sin(phase);
      return {...s,shoulder:[329,1280,side*195],elbow:[388,996,side*200],wrist:[618,822,side*223],
        pointing:null,gripAxis:long?[.1*side,0,.995]:[0,0,1],gripRadius:17,gripCenter:[640,780,side*225],
        knee:[347+py*.4,727+py,side*91],ankle:[169+px,332+py,side*98]};
    })},uniform);
  }
}
console.log('Rider mesh connectivity, joint motion, texture bounds and headwear passed.');

const front=([x,y,z])=>[-z,-y,x],profile=([x,y,z])=>[x,-y,z];
const {controls,stand,ride}=riderPose;
const start=JSON.stringify(pose),pins=controls(pose,front);
assert.equal(pins.length,6);
assert.equal(stand(pose,{}),pose);
const moved=pins.reduce((s,t)=>t.drag(s,t.x>0?43:-60,-110),{});
const portrait=stand(pose,moved);
assert.notDeepEqual(portrait.sides[0].wrist,pose.sides[0].wrist);
assert.equal(portrait.sides[0].footPoint(0,0)[1],pose.sides[0].footPoint(0,0)[1]);
check(portrait,{...kit,top:'tee',bottom:'pants',fit:69});
assert.equal(JSON.stringify(pose),start);
const bike={...pose,standing:false,hip:[0,930,0],shoulder:[330,1260,0],head:[399,1410,0],
  sides:pose.sides.map(({side})=>({side,hip:[0,930,side*90],shoulder:[330,1260,side*192],
    elbow:[440,1020,side*198],wrist:[620,820,side*220],gripCenter:[640,781,side*223],
    gripAxis:[0,0,1],gripRadius:16,knee:[340,666,side*95],ankle:[60,358,side*98],pedal:[160*side,275,side*98]}))};
const crank=[0,275,0],targets=controls(bike,profile,crank);
assert.equal(controls(bike,profile).length,4);
assert.equal(targets.length,5);
assert.equal(ride(bike,{}),bike);
assert.equal(targets.find(t=>t.name==='Pedal').drag({crank:90},-160,160).crank,180);
for(const t of targets.slice(0,-1)){
  const edit=t.drag({},27,55),person=ride(bike,edit);
  assert.notDeepEqual(person,bike);
  for(let j=0;j<2;j++)for(const key of ['wrist','gripCenter','ankle','pedal'])
    assert.equal(person.sides[j][key],bike.sides[j][key]);
  check(person,{...kit,top:'tee',bottom:'cargo',fit:72});
}
console.log('On-bike and standing pose handles, contact anchors, cuffs and hems passed.');

for(const v of [-20,20]){
  const shape={shoulders:v,chest:v,waist:-v,arms:v,forearms:v,thighs:v,calves:v};
  const outfit={...kit,top:'crew',bottom:'chino',shape,fit:50+v,bottomFit:50-v};
  check(pose,outfit);
  check(ride(bike,{lean:.2,hip:[13,36,0]}),outfit);
}

const runtime=readFileSync(new URL('../studio-runtime.js',import.meta.url),'utf8');
const extract=(a,b)=>runtime.slice(runtime.indexOf(a),runtime.indexOf(b,runtime.indexOf(a)));
const dimensions=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('function riderDimensions(','function riderSilhouette(')+'\nriderDimensions');
const builds=[65,90].map(weight=>dimensions({height:180,weight,shoulders:37}));
const rigs=builds.map(d=>riderPose.portraitRig(pose,d));
assert.deepEqual(rigs[0].sides,rigs[1].sides);
function span(points,axis){
  const coords=points.map(p=>p[axis]);
  return Math.max(...coords)-Math.min(...coords);
}
const casual={...kit,top:'linen',bottom:'regular',gloves:'bare',fit:50};
const depth=rigs.map(rig=>{
  const pts=bodyMesh(rig,casual).flatMap(f=>f.points);
  return span(pts.filter(p=>Math.abs(p[1]-1130)<24&&Math.abs(p[2])<110),0);
});
assert.ok(depth[0]>.65*depth[1]&&depth[0]<.92*depth[1],'Weight should affect waist depth '+depth);
for(const {build} of builds){
  const rider={...bike,build};
  check(rider,casual);
  check(ride(rider,{lean:.15}),casual);
}
for(const bottom of ['pants','chino']){
  const cloth=bodyMesh(pose,{...kit,top:'tee',bottom,fit:50});
  const cuffs=cloth.filter(f=>f.cuff).map(f=>f.points[0]);
  for(const {side} of pose.sides){
    const width=span(cuffs.filter(p=>p[2]*side>0),2);
    assert.ok(width>120&&width<200,'Trouser opening width '+width);
  }
}
console.log('Profile proportions, bar grips and loose trouser openings passed.');

// Check sections against the moving tibia, not screen X. The rear calf
// must remain behind the shin on both sides, including at top dead centre.
const silhouette=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('function riderJoint(','// Meshcapade SMPL_male')+'\nriderSilhouette',
  {activeBikePreset:'road',riderProfile:{},pedalPlatform:{radius:10,thicknessScale:1},trackCrankAngle:()=>0});
const contact={saddle:[-175,732,0],crank:[0,0,0],sides:[-1,1].map(side=>({
  side,grip:[510,588,side*119],gripCenter:[510,570,side*119],gripAxis:[0,0,1],
  gripRadius:17,pedal:[side*164,0,side*105]}))};
const fit={measurements:{height:180.34,weight:65.77,shoulders:37,torso:53,arm:59,inseam:84}};
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
// Measure actual distal pads, independent of the runtime's finger weights.
// In particular the ring finger should sit close to the index in reach.
function checkOpenHands(person){
  const faces=bodyMesh(person,{...kit,gloves:'bare'});
  const byEdge=new Map();
  for(const {side,wrist} of person.sides){
    const reach=[0,0,0,0,0];
    for(const f of faces){
      if(!f.rest?.every(([x])=>-side*x>680))continue;
      f.ids.forEach((id,i)=>{
        const next=f.ids[(i+1)%f.ids.length],key=Math.min(id,next)*100000+Math.max(id,next);
        const normal=byEdge.get(key);
        if(normal)assert.ok(normal.reduce((v,n,j)=>v+n*f.normal[j],0)>0,'Folded open hand at '+f.rest[i]);
        byEdge.set(key,f.normal);
        const [x,,z]=f.rest[i],d=Math.abs(x);
        if(d<830&&z<15)return;
        const digit=z>15?4:z< -122?3:z< -89?2:z< -56?1:0;
        reach[digit]=Math.max(reach[digit],distance(f.points[i],wrist)*1800/person.height);
      });
    }
    const [index,middle,ring,little,thumb]=reach;
    assert.ok(middle>175&&middle<190&&middle-index>5&&middle-index<15,'Middle finger '+reach);
    assert.ok(Math.abs(index-ring)<6&&middle>ring,'Ring finger '+reach);
    assert.ok(ring-little>20&&ring-little<38&&thumb<little&&thumb>116,'Short digits '+reach);
  }
}
checkOpenHands(pose);
checkOpenHands(portrait);
console.log('Relaxed finger proportions and palm surface continuity passed on both sides.');

// Check edges incident to original thigh vertices, including their new
// subdivision neighbors. Long triangles at the hip used to span over 100 mm.
const thighIds=new Set();
for(let id=0;id<rest.readUInt16LE();id++){
  const y=rest.readInt16LE(4+id*6)/10;
  if(y>620&&y<880)thighIds.add(id);
}
const meshKit={...casual,headgear:'hair'};
for(let step=0;step<12;step++){
  const angle=Math.PI*step/6;
  const base=silhouette(contact,angle,fit);
  assert.ok(base.head[0]-base.shoulder[0]>155&&base.head[1]-base.shoulder[1]<130);
  assert.ok(Math.abs(distance(base.hip,base.shoulder)-(530-.034*base.height))<.01);
  const person=ride(base,{head:[40*Math.sin(angle),27*Math.cos(angle),0],pitch:.38*Math.sin(angle)});
  let longest=0;
  const thigh=new Map();
  for(const f of bodyMesh(person,meshKit,false,true)){
    for(let i=0;i<f.ids.length;i++){
      if(!thighIds.has(f.ids[i]))continue;
      thigh.set(f.ids[i],f.points[i]);
      longest=Math.max(longest,distance(f.points[i],f.points[(i+1)%f.ids.length]));
    }
  }
  assert.ok(longest>0&&longest<60,'Thigh edge at '+step*30+' degrees measured '+longest+' mm');
  const vertices=new Map();
  for(const f of bodyMesh(person,{...casual,headgear:'hair'}))f.ids.forEach((id,i)=>{
    if(id<rest.readUInt16LE())vertices.set(id,f.points[i]);
  });
  for(const s of person.sides){
    assert.ok(Math.abs(distance(s.shoulder,s.elbow)+distance(s.elbow,s.wrist)-590)<.01);
    assert.ok(Number.isFinite(s.gripPitch));
    // Sample the front of the scan perpendicular to the moving femur.
    // The old raised thigh peaked near 100 mm just above the bib band.
    const [fx,fy]=s.knee.map((v,i)=>v-s.hip[i]),length=Math.hypot(fx,fy);
    const quad=[0,0,0];
    for(const [id,p] of thigh){
      if(fingerSide(id)*s.side<=0)continue;
      const x=p[0]-s.hip[0],y=p[1]-s.hip[1];
      const bin=Math.floor(((x*fx+y*fy)/length-115)/60);
      if(bin>=0&&bin<3)quad[bin]=Math.max(quad[bin],(y*fx-x*fy)/length);
    }
    assert.ok(quad[1]>72&&quad[1]<89&&quad[1]-(quad[0]+quad[2])/2<8,
      'Quad profile at '+step*30+' degrees, side '+s.side+': '+quad);
    const [dx,dy]=s.ankle.map((v,i)=>v-s.knee[i]),len=Math.hypot(dx,dy);
    const belly=[],achilles=[],neck=[];
    for(const [id,p] of vertices){
      if(fingerSide(id)*s.side<=0)continue;
      const y=rest.readInt16LE(4+id*6)/10;
      if(y>=1553&&Math.abs(fingerSide(id))<65)neck.push(distance(p,person.head));
      const forward=((p[0]-s.knee[0])*(-dy)+(p[1]-s.knee[1])*dx)/len;
      if(y>320&&y<390)belly.push(forward);
      if(y>156&&y<225)achilles.push(forward);
    }
    assert.ok(neck.length&&Math.max(...neck)<72,'Neck insertion '+Math.max(...neck));
    assert.ok(belly.length&&achilles.length);
    assert.ok(-Math.min(...belly)>Math.max(...belly)+15,'Calf faces rearward');
    assert.ok(Math.min(...belly)<Math.min(...achilles)-14,'Achilles taper');
    assert.ok(Math.abs(Math.max(...belly)-Math.max(...achilles))<20,'Straight shin');
  }
}
console.log('Road posture, skull attachment, thigh contours and both calves throughout the pedal stroke passed.');

// The clearance sweep builds a unit right shoe and reflects its local Z.
// Confirm that envelope agrees with the modeled left and right toe boxes.
const shoeMesh=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('// Last stations in mm','function easeTubeMotion(')+
  '\n(shoes,side)=>{riderKit={shoes,accent:[120,100,45]};return riderMesh({height:1800,sides:[{side,footPoint:(x,y,z=0)=>[1800*x,1800*y,1800*z]}]},true)}');
for(const style of ['road','skate','trail']){
  const shoes=[-1,1].map(side=>shoeMesh(style,side));
  const outlines=shoes.map((faces,index)=>{
    assert.ok(faces.every(f=>f.normal.every(Number.isFinite)&&f.points.every(p=>p.every(Number.isFinite))));
    const pts=faces.flatMap(f=>f.points);
    const tip=pts.filter(p=>p[0]>90);
    assert.ok(span(tip,2)<36&&span(pts.filter(p=>p[0]>0&&p[0]<32),2)>90);
    assert.ok(tip.every(p=>p[2]*(index?1:-1)<0),'Toe should round toward the big toe');
    return [0,1,2].map(i=>span(pts,i));
  });
  assert.ok(outlines[0].every((v,i)=>Math.abs(outlines[1][i]-v)<.1));
}
console.log('Shoe geometry, toe taper and left/right envelopes passed.');

const shell=[];
headwear(pose,{...kit,glasses:'none',headgear:'helmet'},shell);
const channels=shell.filter(f=>f.finish==='rubber'&&f.color[0]===12);
assert.ok(channels.length>500&&channels.every(f=>distance(f.points[0],f.points[3])>5));
assert.ok(shell.every(f=>f.corners.every(n=>n.every(Number.isFinite))));
const webbing=shell.filter(f=>f.finish==='rubber'&&f.color[0]===21).flatMap(f=>f.points);
assert.ok(webbing.some(([x,y,z])=>y<pose.head[1]-100&&Math.abs(z-pose.head[2])<8),'Straps meet beneath jaw');
console.log('Vented shell and chin straps passed.');

// Loose clothes must never inflate or animate the opening fit mesh.
{
  const baggy={...kit,top:'crew',bottom:'pants',fit:95,bottomFit:90};
  const fit=bodyMesh(bike,baggy,false,true);
  assert.ok(fit.length>0&&fit.every(f=>!f.flow&&!f.binding&&!f.kitMap));
  const fitted=bodyMesh(bike,{...kit,top:'jersey',bottom:'bib'},false,true);
  assert.deepEqual(fit.map(f=>f.points),fitted.map(f=>f.points));
  const dressed=bodyMesh(bike,baggy);
  assert.ok(dressed.some(f=>f.flow&&f.kitMap));
  assert.equal(bodyMesh(bike,baggy,false,true),fit);
  assert.notEqual(bodyMesh(bike,baggy,true,true),fit);
}
console.log('Fit mesh stays independent of clothes and wind when switching modes.');

// The same rider can toggle Mesh repeatedly, even at a fixed crank angle.
for(const headgear of ['hair','helmet','cap']){
  const look={...kit,headgear,glasses:'none'};
  const dressed=[],mesh=[],again=[];
  headwear(bike,look,dressed);
  headwear(bike,look,mesh,false,true);
  headwear(bike,look,again);
  assert.equal(look.headgear,headgear);
  if(headgear==='helmet')assert.ok(mesh.length<dressed.length);
  else assert.deepEqual(dressed,mesh,'Legacy caps and bare heads must display the same hair as Mesh');
  assert.ok(mesh.some(f=>f.finish==='hair'));
  assert.ok(mesh.every(f=>f.finish!=='helmet'&&f.finish!=='rubber'));
  assert.deepEqual(mesh.filter(f=>f.finish==='skin').map(f=>f.points),
    dressed.filter(f=>f.finish==='skin').map(f=>f.points));
  assert.equal(again.length,dressed.length);
}
console.log('Mesh removes headwear and preserves hair, alignment and outfit choices.');

// Check both sides of a real wrapped cockpit. Clearance by itself does
// not catch the thumb web folding back through the palm, so also compare
// the normals on opposite sides of each shared edge in that area.
const cockpit=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('const handlebarProfiles=','const hoodProfile=')+
  extract('function styledBarPoint','function handlebarExtras')+
  extract('function barTopGrip(','function wrapDropBar(')+'\n({styledBarPoint,barTopGrip,dropWrapPath})');
for(const [width,handlebarType,height] of [[420,3,164],[420,3,180],[420,3,193],[460,4,180],[500,4,180]]){
  const settings={width,handlebarType,back:0,up:0,rise:0,bar:31.8};
  const bar=cockpit.styledBarPoint(settings,[510,570,0]);
  const sides=contact.sides.map(s=>({...s,tops:cockpit.barTopGrip(settings,bar,s.side),
    centers:cockpit.dropWrapPath(settings,bar,s.side),clamp:bar(s.side*(width/2-99))}));
  const rig=silhouette({...contact,sides},1.57,{measurements:{...fit.measurements,height}});
  const faces=bodyMesh(rig,casual);
  for(const {side,tops,centers,clamp} of sides){
    const arm=rig.sides.find(s=>s.side===side);
    assert.equal(arm.gripCenter,tops.gripCenter);
    const tips=[[],[],[],[]];
    const edges=new Map(),seen=new Set();
    let minimum=Infinity;
    for(const f of faces){
      if(!f.rest||!f.rest.every(r=>r[0]*side< -710))continue;
      for(let j=0;j<f.ids.length;j++){
        const a=f.ids[j],b=f.ids[(j+1)%f.ids.length],r=f.rest[j];
        if(Math.abs(r[0])<800&&r[2]>-42){
          const key=Math.min(a,b)*100000+Math.max(a,b);
          const prev=edges.get(key);
          if(prev)assert.ok(prev.reduce((v,n,k)=>v+n*f.normal[k],0)>0,'Inverted thumb web '+[side,width,height,r]);
          edges.set(key,f.normal);
        }
        if(seen.has(a))continue;
        seen.add(a);
        const [x,y,z]=f.points[j],d=-r[0]*side,w=r[2];
        assert.ok((clamp[2]-z)*side>20,'Hand overlaps hood or lever');
        const dy=y-tops.gripCenter[1],dx=x-tops.gripCenter[0];
        const curl=dy*Math.cos(arm.gripPitch)+dx*Math.sin(arm.gripPitch);
        if(d>844&&w< -125)tips[3].push(curl);
        else if(d>885&&w< -98)tips[2].push(curl);
        else if(d>903&&w< -65)tips[1].push(curl);
        else if(d>894&&w> -55)tips[0].push(curl);
        for(let i=1;i<centers.length;i++){
          const [cx,cy,cz]=centers[i],prev=centers[i-1];
          const vx=prev[0]-cx,vy=prev[1]-cy,vz=prev[2]-cz;
          const t=Math.min(1,Math.max(0,((x-cx)*vx+(y-cy)*vy+(z-cz)*vz)/(vx*vx+vy*vy+vz*vz)));
          minimum=Math.min(minimum,(x-cx-t*vx)**2+(y-cy-t*vy)**2+(z-cz-t*vz)**2);
        }
      }
    }
    for(const tip of tips)assert.ok(tip.length&&tip.reduce((n,x)=>n+x,0)/tip.length< -14,'Finger reaching for lever');
    assert.ok(edges.size>100&&seen.size>1000);
    assert.ok(minimum>=18.45**2&&minimum<22**2,'Tape contact '+[width,height,side,Math.sqrt(minimum)]);
  }
}
console.log('Thumb web orientation and wrapped road and gravel bars passed.');

// On a flat grip the forearm and the fist must share a carpal joint.
// Check the actual refined skin including the spaces between the fingers.
for(const [height,radius,sweep,width] of [[158,20,0,500],[164,15.3,0,460],[180.34,16.2,0,500],
  [193,20.1,0,760],[180,18.5,.18,640],[171,16,-.22,480]]){
  const sides=contact.sides.map(s=>({...s,
    gripCenter:[514,570,s.side*(width/2-55)],grip:[514,570+radius+3,s.side*(width/2-55)],
    gripAxis:[s.side*Math.sin(sweep),0,Math.cos(sweep)],gripRadius:radius}));
  const base=silhouette({...contact,sides},0,{measurements:{...fit.measurements,height}});
  for(const rider of [base,ride(base,{lean:.09,flare:.15})]){
    const mesh=bodyMesh(rider,casual);
    for(const s of rider.sides){
      const {side,gripAxis,gripCenter}=s,edges=new Map(),wrist=[],tips=[[],[],[],[],[]];
      const dot=(a,b)=>a.reduce((n,x,j)=>n+x*b[j],0);
      const local=p=>p.map((x,j)=>x-gripCenter[j]);
      const c=Math.cos(s.gripPitch),t=Math.sin(s.gripPitch);
      const frame=p=>{
        const v=local(p),x=v[0]*gripAxis[2]-v[2]*gripAxis[0];
        return [x*c-v[1]*t,x*t+v[1]*c,dot(v,gripAxis)*side];
      };
      const sections=[[],[],[],[]],k=height/180;
      let clearance=Infinity;
      for(const f of mesh){
        if(!f.rest||!f.rest.every(r=>r[0]*side< -677))continue;
        const pts=f.points.map(frame);
        for(let i=0;i<pts.length;i++){
          const [x,y,z]=pts[i],next=(i+1)%pts.length,[nx,ny]=pts[next];
          const d=-f.rest[i][0]*side,w=f.rest[i][2];
          // Cross-section just above the middle joints, where the grip
          // used to pinch. Intersect edges to avoid sampling vertex density.
          const h=y-.27*x,nh=ny-.27*nx;
          if(x>0&&nx>0&&(h>0)!==(nh>0)){
            const u=h/(h-nh),across=z+(pts[next][2]-z)*u;
            const digit=across< -19*k?0:across<0?1:across<19*k?2:3;
            sections[digit].push([Math.hypot(x+(nx-x)*u,y+(ny-y)*u),across]);
          }
          if(d>=711&&d<=726)wrist.push(f.points[i]);
          if(d>805&&w>12)tips[4].push(pts[i]);
          else if(d>844&&w< -125)tips[3].push(pts[i]);
          else if(d>885&&w< -98)tips[2].push(pts[i]);
          else if(d>903&&w< -65)tips[1].push(pts[i]);
          else if(d>894&&w> -55)tips[0].push(pts[i]);
          clearance=Math.min(clearance,Math.hypot(x,y)-radius,Math.hypot(x+nx,y+ny)/2-radius);
          const a=f.ids[i],b=f.ids[next],key=Math.min(a,b)*100000+Math.max(a,b);
          if(edges.has(key))assert.ok(dot(edges.get(key),f.normal)>0,'Hand fold '+[height,radius,side,sweep,d,w]);
          edges.set(key,f.normal);
        }
      }
      assert.ok(clearance>=0&&clearance<1,'Flat grip contact '+[height,radius,side,clearance]);
      for(const [i,section] of sections.entries()){
        const depth=span(section,0)/k,breadth=span(section,1)/k;
        assert.ok(depth>[16,16,14.6,11.6][i]&&breadth>[17.5,16,14.6,13.2][i]&&breadth<21,
          'Grip finger profile '+[height,radius,side,i,depth,breadth]);
      }
      const mean=pts=>pts[0].map((_,j)=>pts.reduce((sum,p)=>sum+p[j],0)/pts.length);
      assert.ok(wrist.length>40&&distance(mean(wrist),s.wrist)<9,'Misaligned wrist');
      const finger=tips.map(mean);
      assert.ok(finger.every(p=>p[1]< -radius*.80),'Tips must curl under bar');
      for(let i=1;i<4;i++)assert.ok(finger[i][2]>finger[i-1][2]+12,'Fingers out of order');
      assert.ok(finger[4][1]<finger[0][1]-7&&finger[4][2]<0,'Thumb must oppose index');
    }
  }
}
console.log('Flat grip joint alignment, individual finger placement, web normals and contact passed.');


// Test both rider builds on the same skeleton. Changing clothing, body
// proportions or calf volume must not disturb the bar or pedal contact.
for(const bodyType of ['male','female']){
  const base={...casual,bodyType,top:'tee',headgear:'hair',glasses:'none',sockHeight:7};
  check(pose,base);
  check(bike,{...base,headgear:'helmet',top:'jersey',bottom:'bib',sockHeight:20});
  check(ride(bike,{lean:.05,head:[19,12,0],pitch:-.23}),{...base,headgear:'hair',bottom:'pants',shape:{calves:40}});
  const sizes=[-40,0,40].map(calves=>{
    const faces=bodyMesh(pose,{...base,shape:{calves}});
    const calf=new Map(),anchors=new Map();
    for(const f of faces)f.ids.forEach((id,i)=>{
      if(id>=rest.readUInt16LE())return;
      const y=rest.readInt16LE(4+id*6)/10;
      if(y>320&&y<370&&fingerSide(id)>0)calf.set(id,f.points[i]);
      if(y<85||Math.abs(fingerSide(id))>740)anchors.set(id,f.points[i]);
    });
    return {depth:span([...calf.values()],0),anchors};
  });
  assert.ok(sizes[0].depth+10<sizes[1].depth&&sizes[1].depth+10<sizes[2].depth);
  assert.deepEqual(sizes[0].anchors,sizes[2].anchors);
}
const widths=['male','female'].map(bodyType=>{
  const faces=bodyMesh(pose,{...casual,bodyType});
  const section=at=>span(faces.flatMap(f=>f.points.filter((p,i)=>{
    const id=f.ids[i];
    return id<rest.readUInt16LE()&&Math.abs(fingerSide(id))<195&&Math.abs(rest.readInt16LE(4+id*6)/10-at)<18;
  })),2);
  return [section(1110),section(942)];
});
assert.ok(widths[0][0]>widths[1][0]&&widths[1][1]>widths[0][1]);
console.log('Standing and riding silhouettes, calves and fixed extremities passed.');

// Cloth travel is a rest-space attribute. It must agree at both sides of
// each shared vertex, including collar cuts and the return on a rolled hem.
const deflection=(top,bottom)=>{
  const panels=bodyMesh(pose,{...kit,top,bottom,fit:50});
  const flow=new Map();
  let maxTop=0,maxBottom=0;
  for(const f of panels){
    f.ids.forEach((id,i)=>{
      const coeff=f.flow?.[i]??null;
      if(flow.has(id))assert.equal(flow.get(id),coeff,'Wind mismatch at '+id);
      flow.set(id,coeff);
      if(!coeff)return;
      assert.ok(coeff.every(Number.isFinite));
      assert.ok(f.kitMap||f.binding);
      if(f.top)maxTop=Math.max(maxTop,coeff[0]);
      else if(!f.binding)maxBottom=Math.max(maxBottom,coeff[0]);
    });
  }
  assert.ok(maxTop>0&&maxBottom>0);
  return [maxTop,maxBottom];
};
const sportWind=deflection('jersey','bib');
for(const [top,bottom] of [['tee','regular'],['crew','chino'],['gravel','cargo'],['linen','pants']]){
  const cloth=deflection(top,bottom);
  assert.ok(cloth[0]>sportWind[0]&&cloth[1]>sportWind[1]);
}
console.log('Wind stays continuous at garment boundaries and follows fabric ease.');

// Half-degree samples expose the old knee snap at full extension, including
// for a shorter inseam and after the rider lifts off the saddle.
const previewRig=(angle,inseam=84,bar=contact)=>
  silhouette(bar,angle,{measurements:{...fit.measurements,inseam}},0,undefined,0,undefined,true);
for(const inseam of [74,80.5,84,94]){
  let previous,velocity;
  for(let step=-1;step<=720;step++){
    const angle=step*Math.PI/360;
    const base=previewRig(angle,inseam);
    const {sides}=inseam===80.5?ride(base,{hip:[14,34,0]}):base;
    const speed=sides.map((s,i)=>{
      assert.ok(Math.abs(distance(s.pedal,contact.crank)-distance(contact.sides[i].pedal,contact.crank))<1e-6);
      if(!previous)return;
      const v=s.knee.map((x,j)=>x-previous[i].knee[j]);
      assert.ok(Math.hypot(...v)<3,'Knee jump at '+step/2+' degrees');
      if(velocity?.[i])assert.ok(distance(v,velocity[i])<.12,'Abrupt bend at '+step/2+' degrees');
      return v;
    });
    previous=sides;velocity=speed;
  }
}
const advance=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('function advancePedals(','function setRiderGhost(')+'\nadvancePedals');
const clock={angle:0,last:null};
for(let i=0;i<=1000;i++)advance(clock,i*16,true);
assert.ok(Math.abs(clock.angle+Math.PI*2)<1e-9);
const paused=advance(clock,16010,false);
assert.equal(advance(clock,32000,true),paused);
assert.ok(Math.abs(advance(clock,33000,true)-paused)<.016,'Stall skipped poses');
console.log('Continuous pedal motion, constant radius, pause and resume passed.');

for(const sweep of [0,.2,-.12]){
  const bar={...contact,sides:contact.sides.map(s=>({...s,gripAxis:[sweep,0,1]}))};
  const base=previewRig(0,84,bar);
  const edits={lean:.25,flare:.12};
  const lifted=ride(base,{lean:-.14}),tucked=ride(base,edits),moving=ride(base,edits,1);
  for(const [i,s] of tucked.sides.entries()){
    assert.equal(s.gripCenter,base.sides[i].gripCenter);
    assert.ok(lifted.sides[i].gripPitch-s.gripPitch>.4);
    assert.ok(distance(lifted.sides[i].wrist,s.wrist)>30);
    assert.ok(Math.abs(distance(s.wrist,s.gripCenter)-distance(base.sides[i].wrist,s.gripCenter))<1e-6);
    assert.ok(moving.sides[i].clearance>0&&s.clearance===0);
    assert.ok(distance(moving.sides[i].wrist,s.gripCenter)>distance(s.wrist,s.gripCenter));
  }
}
console.log('Both wrists roll with the elbows and regrip straight and swept bars.');

// Each cut should reshape the crown without modifying the skull. Exercise
// the head cache by changing styles on the same model in both views.
for(const person of [pose,bike]){
  const look={...kit,headgear:'hair',glasses:'none'};
  let skull;
  const heights=[];
  for(const hairStyle of ['buzz','crew','crop','undercut']){
    look.hairStyle=hairStyle;
    const out=[];
    headwear(person,look,out);
    const skin=out.filter(f=>f.finish==='skin').flatMap(f=>f.points);
    skull??=skin;
    assert.deepEqual(skin,skull);
    const hair=out.filter(f=>f.finish==='hair');
    assert.ok(hair.length>0&&hair.every(f=>f.tints.every(c=>c.every(Number.isFinite))));
    heights.push(Math.max(...hair.flatMap(f=>f.points.map(p=>p[1]))));
  }
  for(let j=1;j<heights.length;j++)assert.ok(heights[j]>heights[j-1],'Distinct haircut profiles '+heights);
}
console.log('Cropped haircuts, scalp shading and stable skull passed.');

// A folded collar is its own closed layer of shirt fabric, including
// the underside and both tips, even with the torso bent over the bars.
for(const person of [pose,silhouette(contact,-Math.PI/2,fit)]){
  for(const top of ['gravel','linen','tee','jersey']){
    const look={...kit,top,bottom:'regular',fit:50,gloves:'bare',sockHeight:0,headgear:'hair'};
    const panels=bodyMesh(person,look).filter(f=>f.collar);
    if(top==='tee'||top==='jersey'){
      assert.equal(panels.length,0);
      continue;
    }
    assert.ok(panels.length>0);
    const edges=new Map();
    for(const f of panels){
      assert.equal(f.kitMap,look.atlas);
      assert.ok(f.kitUV.flat().every(t=>t>=0&&t<=1));
      assert.ok(f.points.flat().every(Number.isFinite));
      if(f.binding)assert.ok(distance(f.points[0],f.points.at(-1))>1,'Turned edge has thickness');
      f.ids.forEach((a,i)=>{
        const b=f.ids[(i+1)%f.ids.length],key=[Math.min(a,b),Math.max(a,b)].join('/');
        edges.set(key,(edges.get(key)??0)+1);
      });
    }
    assert.ok([...edges.values()].every(count=>count===2),'No open collar edges');
    assert.ok(!bodyMesh(person,look,false,true).some(f=>f.collar),'Plain fit mesh');
  }
}
console.log('Folded button-up collars passed standing and on the bike.');
