import {coastEye,cockpitPose} from '../ride/camera.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawn,events,start,clear,advance,courseLength,lineFor,hitGate} from '../ride/course.mjs';
import {capture} from '../ride/capture.mjs';
const bike=JSON.parse(readFileSync('ride/road.json'));
assert.equal(bike.frames.length,12);
for(const f of bike.frames)for(const s of f.sides){
  assert.ok(Math.abs(Math.hypot(...s.pedal.slice(0,2))-170)<.1);
  const [a,b]=s.sole,angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const cleat=.00208*f.height;
  assert.ok(Math.abs(a[0]-cleat*Math.sin(angle)-s.pedal[0])<.01);
  assert.ok(Math.abs(a[1]+cleat*Math.cos(angle)-s.pedal[1]-10)<.01);
}
assert.equal(capture({}),null);
assert.equal(courseLength(events[0]),700);
for(const e of events){
  assert.ok(e.points.every(pt=>clear(...pt)));
  if(e.type==='Courier')continue;
  const line=lineFor(e);
  for(const lane of [-2.03,1.66]){
    let gate=0;
    for(let i=0;i<=line.length;i+=.25){
      const q=line.sample(i,lane);
      assert.ok(clear(q.x,q.z),'racer stays on road');
      if(gate<e.points.length&&hitGate(q,e,gate))gate++;
    }
    assert.equal(gate,e.points.length);
  }
}
for(const hz of [30,60,120]){
  const p=spawn();let gate=0,t=0;
  while(gate<5&&t<65){
    advance(p,{gas:true,turn:0},1/hz);
    if(hitGate(p,events[0],gate))gate++;
    t+=1/hz;
  }
  assert.equal(gate,5);
  assert.ok(t>50&&t<56);
  assert.ok(p.distance>=699&&p.distance<=701);
}
const p=spawn();
for(let i=0;i<600;i++)advance(p,{turn:0,sprint:true},1/60);
assert.equal(p.energy,0);
for(let i=0;i<120;i++)advance(p,{turn:0,brake:true},1/60);
assert.ok(p.speed<0&&p.energy>0);
const wall=spawn();wall.yaw=Math.PI/2;
for(let i=0;i<300;i++)advance(wall,{turn:0,gas:true},1/60);
assert.ok(clear(wall.x,wall.z)&&wall.x<8);
const traffic=spawn();
for(let i=0;i<300;i++)advance(traffic,{turn:0,gas:true},1/60,[{x:start[0],z:start[1]-10}]);
assert.ok(traffic.distance<8);
console.log('Coast Ride courses, opponents, pedal contacts, steering limits and traffic passed.');

// Coast steers freely, even in reverse. The view faces the heading of
// the bike and the rider's hands rotate with steering at low speed.
for(const yaw of [-Math.PI/2,0,Math.PI/2,Math.PI,5*Math.PI]){
  for(const speed of [-2,0,19])for(const steer of [-1,0,1]){
    const r=Object.freeze({...spawn(),speed,yaw,steer,lean:.4,drive:1,stroke:2});
    const shot=coastEye(r,16/9,false);
    const pose=cockpitPose(r,16/9,shot,false);
    assert.equal(shot.yaw,yaw);
    assert.equal(pose.steer,steer*.17);
    assert(Math.abs((shot.eye.x-r.x)*Math.sin(yaw)-(shot.eye.z-r.z)*Math.cos(yaw)-.32)<1e-6);
    assert(Math.abs(pose.angle+shot.pitch)<1e-7);
    const still=coastEye(r,393/852,true);
    assert(still.bank===0&&still.lateral===0);
    assert(cockpitPose(r,393/852,still,true).bank===0);
  }
}
console.log('Coast POV free steering, reverse and reduced motion passed.');
