import assert from 'node:assert/strict';
import {pose} from '../studio/character.mjs';
import {bodyMesh,headwear} from '../studio/cyclist.mjs';

const kit={skin:[165,123,80],shirt:[201,176,241],helmet:[37,34,44],accent:[210,234,63],
  shorts:[32,24,41],socks:[224,207,252],atlas:{}};
function check(person,uniform){
  const faces=bodyMesh(person,uniform);
  const edges=new Map();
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
      const hand=faces.filter(f=>f.finish==='skin').flatMap(f=>f.points)
        .filter(p=>p[2]*side>212&&p[1]<wrist[1]&&p[1]>wrist[1]-245);
      const length=wrist[1]-Math.min(...hand.map(p=>p[1]));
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
