import assert from 'node:assert/strict';
import {spawn, step, finish, point, width, bend, surface, hazards, jumps, mud} from '../ride/gravel/trail.mjs';

const coast={sprint:false,hop:false,turn:0,brake:false};
function rolling(d,lane,v=11){
  return {...spawn(),phase:'ride',d,lane,v,y:surface(d,lane),
    barrier:hazards.filter(([s])=>s<d).length,lip:jumps.filter(s=>s<d).length,
    splits:Array(Math.floor(d/400)).fill(0)};
}
function run(sprint,hz){
  const p=spawn(),input={...coast,sprint};
  p.phase='count';
  for(let n=0;n<160*hz&&p.phase!=='done';n++){
    step(p,input,1/hz);
    assert(Number.isFinite(point(p.d,p.lane).x));
    assert(Math.abs(p.lane)<width(p.d));
    assert(p.energy>=0&&p.energy<=1);
    assert(p.y>=surface(p.d,p.lane)-.01);
  }
  assert.equal(p.phase,'done');
  assert.equal(p.d,finish);
  assert.equal(p.splits.length,3);
  assert(p.splits[0]<p.splits[1]&&p.splits[1]<p.splits[2]);
  assert.equal(p.lip,jumps.length);
  assert.equal(p.barrier,hazards.length);
  assert(p.airTime>2);
  const time=p.elapsed;
  step(p,input,1/hz);
  assert.equal(p.elapsed,time);
  return time;
}
for(const hz of [90,120])assert(run(true,hz)<run(false,hz));
for(const [d,x] of mud){
  const rider=rolling(d,x,0);
  step(rider,coast,1/90);
  assert(rider.mud>.9);
  for(let i=0;i<900;i++)step(rider,coast,1/90);
  assert(rider.d>d+6,'stuck in mud at '+d);
}
for(const lip of jumps){
  const p=rolling(lip-.05,0);
  assert.equal(step(p,coast,1/90),'jump');
  for(let i=0;i<180;i++)step(p,coast,1/90);
  assert(!p.air&&p.airTime>.3);
}
for(const hop of [true,false]){
  const [d,x]=hazards.find(h=>h[2]==='log');
  const rider=rolling(d-3.5,x);
  rider.energy=.4;
  for(let i=0;i<120;i++)step(rider,{...coast,hop},1/90);
  assert.equal(rider.hits,Number(!hop));
  assert.equal(rider.clears,Number(hop));
  assert.equal(rider.hops,Number(hop));
  assert.equal(rider.energy>.6,hop);
}
const d=30,out=-1.2*Math.sign(bend(d));
assert(surface(d,out)>surface(d,-out));
const high=rolling(d,out),low=rolling(d,-out);
for(let i=0;i<24;i++)for(const p of [high,low])step(p,coast,1/90);
assert(high.bank>.9&&low.bank===0&&high.v>low.v);
console.log('Gnice Gravel race, jumps, hops, berms and mud passed');
