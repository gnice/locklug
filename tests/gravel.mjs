import {gravelEye} from '../ride/gravel/eye.mjs';
import {cockpitPose} from '../ride/camera.mjs';
import assert from 'node:assert/strict';
import {spawn, step, finish, point, width, bend, surface, hazards, jumps, mud, descents, exposed, hills} from '../ride/gravel/trail.mjs';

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

// Braking in a turn locks the rear wheel and slides it wide. Releasing
// restores grip. The brake must still stop the rider on a straight.
for(const hz of [60,90,120]){
  for(const turn of [-1,1]){
    const rider=rolling(1,0,14);
    rider.rolling=rider.d;
    for(let i=0;i<.4*hz;i++)step(rider,{...coast,turn,brake:true},1/hz);
    assert(rider.slip>.92&&rider.drift*turn>.28);
    assert(rider.rolling<rider.d-2);
    assert(rider.v>8&&rider.v<14);
    for(let i=0;i<hz;i++)step(rider,coast,1/hz);
    assert(rider.slip<.002&&Math.abs(rider.drift)<.005);
  }
  const stop=rolling(0,0,12);
  for(let i=0;i<2*hz;i++)step(stop,{...coast,brake:true},1/hz);
  assert.equal(stop.v,0);
  function land(vy){
    const p=rolling(20,0,9);
    p.air=true;p.vy=vy;p.y+=.005;
    assert.equal(step(p,coast,1/hz),'land');
    let peak=0,rebound=0;
    for(let i=0;i<hz;i++){
      step(p,coast,1/hz);
      peak=Math.max(peak,p.compression);
      rebound=Math.min(rebound,p.compression);
      assert.equal(p.y,surface(p.d,p.lane));
    }
    assert.equal(p.landings,1);
    assert(peak>0&&peak<1.1&&rebound<0&&Math.abs(p.compression)<.001);
    return peak;
  }
  assert(land(-9)>land(-3)*1.6);
}
console.log('Rear wheel slip, brake release, landing compression and rebound passed');

import {raster,governor} from '../ride/gravel/quality.mjs';
import {aggregate} from '../ride/gravel/aggregate.mjs';
assert.deepEqual(raster(1280,720,2,false),[2560,1440]);
assert.deepEqual(raster(1920,1080,2,false),[3840,2160]);
assert.deepEqual(raster(3840,2160,2,false),[3840,2160]);
for(const [w,h] of [[390,844],[1024,1366],[1440,1024]]){
  const [x,y]=raster(w,h,3,true);
  assert(x*y<=3200000&&Math.abs(x/y-w/h)<.002);
}
for(const ms of [8.33,16.66]){
  const pace=governor();
  for(let i=0;i<280;i++)assert.equal(pace(i===60?6:ms),1);
  assert(Array.from({length:180},()=>pace(ms*2)).some(x=>x<1));
  assert(Array.from({length:850},()=>pace(ms)).some(x=>x>1));
}
const tile=aggregate(128);
assert.equal(tile.length,128*128*4);
assert.deepEqual(tile,aggregate(128));
assert(new Set(tile).size>180);
console.log('Gravel pixel limits, resolution recovery and deterministic surface passed');

// A timed sector includes one continuous drop. Verify the entire line,
// including the crests and the transition back into the woods.
assert.equal(descents.length,3);
for(const [i,{start,end,drop}] of descents.entries()){
  assert(start>400*i&&end<400*(i+1));
  assert(hills(start)-hills(end)>drop*.79);
  assert.equal(exposed((start+end)*.5),1);
  for(let d=start-17;d<=end+13;d+=.25){
    assert(width(d)>1.55);
    assert(Math.abs(hills(d)-hills(d+.25))<.21);
    assert(Math.abs(exposed(d+.25)-exposed(d))<.018);
    assert(Math.abs(surface(d+.25)-surface(d))<.28);
  }
}
console.log('All three exposed descents have continuous terrain and camera transitions');

// Check the first-person camera over a full run, including the jump
// crests, the flight arcs and the landing spring, on desktop and phone.
for(const aspect of [393/852,16/9]){
  const p=rolling(0,0,0);
  let last,air=0;
  for(let i=0;i<90*160&&p.phase==='ride';i++){
    step(p,coast,1/90);
    const shot=gravelEye(p,aspect,false);
    const pose=cockpitPose(p,aspect,shot,false);
    assert(Object.values(pose).every(Number.isFinite));
    assert(shot.eye.y>surface(p.d,p.lane)+1.1);
    assert(Math.abs(shot.yaw-point(p.d).yaw)<.35);
    assert(Math.abs(pose.angle)<.42);
    if(last){
      assert(Math.abs(shot.pitch-last.pitch)<.03);
      assert(Math.abs(shot.eye.y-last.eye.y)<.35);
    }
    if(p.air)air++;
    const still=gravelEye(p,aspect,true);
    assert(still.bank===0&&still.height===1.51);
    last=shot;
  }
  assert.equal(p.phase,'done');
  assert(air>180&&p.landings>0);
}
console.log('Gravel POV descent, jump, landing and reduced motion passed.');
