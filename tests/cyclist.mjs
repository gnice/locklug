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
  assert.ok(faces.some(f=>f.finish==='glove'));
  assert.ok(faces.some(f=>f.finish==='sock'));
  assert.ok(faces.some(f=>f.kitMap===uniform.atlas));
  // Only the shoe and head attachment loops can be open.
  if(person.standing){
    const middle=[...edges.values()].filter(p=>p[1]>155&&p[1]<1500);
    assert.equal(middle.length,0,'Unexpected openings at '+JSON.stringify(middle.slice(0,2)));
    assert.ok(max<100);
  }
  assert.ok(max<185,'Excessive stretch at a joint: '+max);
  const gear=[];
  headwear(person,uniform,gear);
  assert.equal(gear.some(f=>f.finish==='visor'),uniform.glasses!=='none');
  assert.ok(gear.every(f=>f.points.every(p=>p.every(Number.isFinite))));
}
for(const outfit of [{long:true},{long:false},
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
