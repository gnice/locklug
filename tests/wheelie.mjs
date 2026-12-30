import assert from 'node:assert/strict';
import {wheelie,pivot,trickSummary} from '../ride/wheelie.mjs';
import * as trail from '../ride/gravel/trail.mjs';
import * as relay from '../ride/tokyo/relay.mjs';
import * as coast from '../ride/course.mjs';

const dt=1/90,hold={wheelie:true,gas:true,turn:0,sprint:false};
function roll(p,keys,n){
  for(let j=0;j<n;j++)wheelie(p,keys,dt,p.v*dt);
}
const rider=()=>({...trail.spawn(),phase:'ride',v:10});
const p=rider();
roll(p,hold,90);
assert(p.lift>.59&&p.lift<.72&&p.wheelieMeters>8&&p.liftCam>.99);
const first=p.wheelieMeters;
assert(!p.steeez);
roll(p,{},5);
assert(p.lift>.1&&p.lift<.65);
roll(p,{},60);
assert.equal(p.lift,0);
assert.equal(p.steeez,Math.round(first*10));
roll(p,hold,45);roll(p,{},100);
assert.equal(first,p.longest);
assert(p.steeez>first*10);
assert(trickSummary(p).includes(first.toFixed(1)));
for(const setup of [{air:true},{land:.22},{phase:'ready'},{phase:'count'},{v:2},{v:-2},{hit:.3}]){
  const r={...rider(),...setup};
  roll(r,hold,70);assert(!r.lift&&!r.steeez);
}
for(const reason of ['air','hit','skid','slip','collision']){
  const r=rider();
  roll(r,hold,60);
  r[reason]=1;
  wheelie(r,{...hold,skid:reason==='skid'},dt,.1,reason==='collision');
  roll(r,{},90);
  assert(!r.steeez&&!r.lift,reason);
}
for(const phase of ['swap','done']){
  const r=rider();roll(r,hold,60);r.phase=phase;roll(r,hold,5);
  assert(!r.lift&&r.steeez>40&&!r.liftCam);
}
// The rear hub must stay fixed for small wheels and non-level Studio frames.
for(const hub of [{x:-407,y:70},{x:-358,y:-26}])for(const level of [-.07,0,.12]){
  const rig={position:{},rotation:{}};
  for(const lift of [.1,.64,0]){
    pivot(rig,hub,level,275,lift);
    const a=rig.rotation.z;
    assert(Math.abs(rig.position.x+hub.x*Math.cos(a)-hub.y*Math.sin(a)-(hub.x*Math.cos(level)-hub.y*Math.sin(level)))<1e-8);
    assert(Math.abs(rig.position.y+hub.x*Math.sin(a)+hub.y*Math.cos(a)-(275+hub.x*Math.sin(level)+hub.y*Math.cos(level)))<1e-8);
  }
}
for(const course of [trail,relay]){
  const r={...course.spawn(),phase:'ride'},control={...course.spawn(),phase:'ride'};
  for(let j=0;j<24000&&r.phase!=='done';j++){
    const d=r.d,keys={...hold,wheelie:j%300<180};
    course.step(r,keys,dt);wheelie(r,keys,dt,r.d-d);
    course.step(control,{gas:true,turn:0,sprint:false},dt);
    assert.equal(r.d,control.d);
    if(r.phase!=='ride')assert(!r.lift);
  }
  assert.equal(r.phase,'done');
  assert.equal(r.elapsed,control.elapsed);
  assert(r.steeez>0);
}
const c=coast.spawn();
for(let j=0;j<270;j++){
  const d=c.distance,keys=j<210?hold:{turn:0};
  const ok=coast.advance(c,keys,dt);
  wheelie(c,keys,dt,c.distance-d,!ok);
}
assert(c.steeez>40&&!c.lift);
console.log('Wheelies, scores, pivots, interruptions and course timing passed');
