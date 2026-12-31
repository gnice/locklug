import assert from 'node:assert/strict';
import {earned,unlock,read} from '../ride/collection.mjs';
import {bankWheelie} from '../ride/wheelie.mjs';
import {director} from '../ride/angles.mjs';
import {shotAtTime,trackShot} from '../ride/camera.mjs';
import {challengeTime,challengeLink} from '../ride/challenge.mjs';
import {line} from '../ride/pacer.mjs';
import * as tokyo from '../ride/tokyo/relay.mjs';
import * as gravel from '../ride/gravel/trail.mjs';
const store=new Map();
globalThis.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
assert.deepEqual(earned('tokyo',{hits:0,longest:100}),['tokyo','lift','clean']);
assert.deepEqual(earned('gravel',{hits:3,longest:99.99}),['gravel']);
assert.deepEqual(earned('coast',{hits:0}),['coast']);
assert.equal(unlock('tokyo'),true);
const serial=read('spoke-tokyo');
assert.match(serial,/^[0-9A-F]{8}$/);
assert.equal(unlock('tokyo'),false);
assert.equal(read('spoke-tokyo'),serial);
bankWheelie({wheelieMeters:102});
assert.ok(read('spoke-lift'));
assert.equal(read('equipped'),'tokyo');
for(const event of [0,1,2,undefined]){
  const url=new URL(challengeLink('https://example.com/ride/?studio=1&look=nightbus#private',83.157,event));
  assert.equal(url.hash,'');
  assert.equal(url.searchParams.has('studio'),false);
  assert.equal(url.searchParams.has('look'),false);
  assert.equal(challengeTime(url.searchParams,event),83.16);
  if(event!==undefined)assert.equal(challengeTime(url.searchParams,(event+1)%3),0);
}
for(const raw of ['abc','Infinity','0','-20','1e300'])assert.equal(challengeTime(new URLSearchParams({beat:raw})),0);
assert.deepEqual([0,7,12,18,24,29,33,39,43,48,52,57].map(t=>shotAtTime('director',t)),['chase','side','drone','pov','wide','low','orbit','front','chase','overhead','side','chase']);
const cut=director();
assert.equal(cut(2,{lift:.35}),'side');
assert.equal(cut(3,{skidding:true}),'side');
assert.equal(cut(5,{skidding:true}),'chase');
assert.equal(cut(10,{skidding:true}),'low');
assert.equal(cut(18,{air:true}),'side');
assert.equal(cut(19,{phase:'swap'}),'pov');
assert.equal(cut(0,{}),'chase');
const lens={aspect:1.78,position:{set(x){lens.x=x}},lookAt(){}};
trackShot(lens,'side',{x:0,z:0},0,0);
const x=lens.x, fov=lens.fov;
trackShot(lens,'side',{x:0,z:0},0,0,4,0,{reverse:true,zoom:1.25});
assert.equal(lens.x,-x);
assert.equal(lens.fov,fov/1.25);
assert.equal(shotAtTime('pov',8),'pov');
for(const route of [tokyo,gravel]){
  const obstacles=route.beats||route.hazards;
  for(let d=0;d<route.finish-8;d+=.5){
    const ahead=line({d},obstacles);
    assert.ok(ahead.d>d+4&&Math.abs(ahead.lane)<route.width(ahead.d));
    for(const [at,x] of obstacles)if(Math.abs(ahead.d-at)<.6)assert.ok(Math.abs(ahead.lane-x)>1.1);
    const pos=route.point(d);
    for(const mode of ['drone','side','front','low','orbit','overhead'])for(const aspect of [.46,1.78])for(const room of [.2,route.width(d),4]){
      const coords=[];
      const camera={aspect,position:{set:(...a)=>coords.push(...a)},lookAt:(...a)=>coords.push(...a)};
      trackShot(camera,mode,pos,0,pos.yaw,room,route.grade(d),{time:d/10,reverse:d%1!==0});
      assert.ok(coords.length===6&&coords.every(Number.isFinite));
      assert.ok(camera.fov>=40&&camera.fov<=108);
      assert.ok((coords[0]-pos.x)*Math.cos(pos.yaw)+(coords[2]-pos.z)*Math.sin(pos.yaw)<=room+.001);
    }
  }
}
console.log('Spoke card awards, challenge links, ten camera modes and pacer lines passed');
