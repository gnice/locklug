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
  {top:'crew',bottom:'chino',glasses:'none',headgear:'cap',gloves:'bare',fit:25,sockHeight:0},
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
        pointing:null,gripAxis:long?[side,0,0]:[0,0,1],gripRadius:17,gripCenter:[640,780,side*225],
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
  const hoods=bike.sides.map(s=>({...s,gripAxis:[s.side,0,0]}));
  const rider={...bike,build,sides:hoods};
  check(rider,casual);
  // Identify the distal thumb and the index finger in the rest scan,
  // then check that they straddle the hood after each pose change.
  for(const person of [rider,ride(rider,{lean:.15})]){
    const mesh=bodyMesh(person,casual);
    for(const {side,gripCenter} of person.sides){
      const thumb=[],index=[],wrist=[];
      for(const face of mesh)face.ids.forEach((id,j)=>{
        const d=fingerSide(id)*side;
        if(d<709)return;
        const z=rest.readInt16LE(6+id*6)/10;
        const p=face.points[j],offset=(p[2]-gripCenter[2])*side;
        if(d>799&&z>14)thumb.push(offset);
        if(d>835&&d<865&&z>-49&&z<-30)index.push(offset);
        if(d<729)wrist.push(p);
      });
      assert.ok(thumb.length&&Math.max(...thumb)<-12,'Thumb must stay inboard');
      assert.ok(index.length&&Math.min(...index)>8,'Index must stay outboard');
      assert.ok(span(wrist,2)>30,'Collapsed wrist');
    }
  }
}
for(const bottom of ['pants','chino']){
  const cloth=bodyMesh(pose,{...kit,top:'tee',bottom,fit:50});
  const cuffs=cloth.filter(f=>f.cuff).map(f=>f.points[0]);
  for(const {side} of pose.sides){
    const width=span(cuffs.filter(p=>p[2]*side>0),2);
    assert.ok(width>120&&width<200,'Trouser opening width '+width);
  }
}
console.log('Profile proportions, road hood grips and loose trouser openings passed.');

// Check sections against the moving tibia, not screen X. The rear calf
// must remain behind the shin on both sides, including at top dead centre.
const silhouette=runInNewContext(extract('const vec =','const frameMetals=')+
  extract('function riderJoint(','// Meshcapade SMPL_male')+'\nriderSilhouette',
  {activeBikePreset:'road',riderProfile:{},pedalPlatform:{radius:10,thicknessScale:1},trackCrankAngle:()=>0});
const contact={saddle:[-175,732,0],crank:[0,0,0],sides:[-1,1].map(side=>({
  side,grip:[575,588,side*206],gripCenter:[575,570,side*206],gripAxis:[side,0,0],
  gripRadius:17,pedal:[side*164,0,side*105]}))};
const fit={measurements:{height:180.34,weight:65.77,shoulders:37,torso:53,arm:59,inseam:84}};
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
for(let step=0;step<12;step++){
  const angle=Math.PI*step/6;
  const base=silhouette(contact,angle,fit);
  assert.ok(base.head[0]-base.shoulder[0]>155&&base.head[1]-base.shoulder[1]<130);
  assert.ok(Math.abs(distance(base.hip,base.shoulder)-(530-.034*base.height))<.01);
  const person=ride(base,{head:[40*Math.sin(angle),27*Math.cos(angle),0],pitch:.38*Math.sin(angle)});
  const vertices=new Map();
  for(const f of bodyMesh(person,{...casual,headgear:'hair'}))f.ids.forEach((id,i)=>{
    if(id<rest.readUInt16LE())vertices.set(id,f.points[i]);
  });
  for(const s of person.sides){
    assert.ok(Math.abs(distance(s.shoulder,s.elbow)+distance(s.elbow,s.wrist)-590)<.01);
    assert.equal(s.wrist,s.hoodWrist);
    const [dx,dy]=s.ankle.map((v,i)=>v-s.knee[i]),len=Math.hypot(dx,dy);
    const belly=[],achilles=[],neck=[],thumb=[];
    for(const [id,p] of vertices){
      if(fingerSide(id)*s.side<=0)continue;
      const y=rest.readInt16LE(4+id*6)/10;
      if(fingerSide(id)*s.side>799&&rest.readInt16LE(6+id*6)>140)thumb.push(p);
      if(y>=1553&&Math.abs(fingerSide(id))<65)neck.push(distance(p,person.head));
      const forward=((p[0]-s.knee[0])*(-dy)+(p[1]-s.knee[1])*dx)/len;
      if(y>320&&y<390)belly.push(forward);
      if(y>156&&y<225)achilles.push(forward);
    }
    assert.ok(thumb.length&&Math.max(...thumb.map(p=>p[0]-s.gripCenter[0]))>36,'Thumb reaches forward along hood');
    assert.ok(neck.length&&Math.max(...neck)<72,'Neck insertion '+Math.max(...neck));
    assert.ok(belly.length&&achilles.length);
    assert.ok(-Math.min(...belly)>Math.max(...belly)+15,'Calf faces rearward');
    assert.ok(Math.min(...belly)<Math.min(...achilles)-14,'Achilles taper');
    assert.ok(Math.abs(Math.max(...belly)-Math.max(...achilles))<20,'Straight shin');
  }
}
console.log('Road posture, skull attachment and both calves throughout the pedal stroke passed.');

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
