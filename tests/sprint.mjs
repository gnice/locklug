import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sprintPose,powerSide,pedalEffort} from '../ride/sprint.mjs';
const {frames,bb}=JSON.parse(readFileSync(new URL('../ride/road.json',import.meta.url)));
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const close=(a,b)=>assert(Math.abs(a-b)<1e-4,a+' != '+b);
const cycle=frames.map(f=>sprintPose(f,bb));
for(const [i,f] of frames.entries()){
  const pose=cycle[i],opposite=cycle[(i+frames.length/2)%frames.length];
  assert(pose.hip[0]>f.hip[0]+100&&pose.hip[1]>f.hip[1]+45);
  close(pose.shoulder[2],-opposite.shoulder[2]);
  close(pose.shoulder[2],139*powerSide(i*2*Math.PI/frames.length));
  for(const [j,s] of pose.sides.entries()){
    const original=f.sides[j];
    for(const point of ['pedal','grip','gripCenter','wrist'])assert.deepEqual(s[point],original[point]);
    close(dist(s.hip,s.knee),s.thighLength);
    close(dist(s.ankle,s.knee),s.shinLength);
    close(dist(s.ankle,s.pedal),dist(original.ankle,original.pedal));
    close(dist(s.sole[0],s.pedal),dist(original.sole[0],original.pedal));
    close(dist(s.elbow,s.shoulder),dist(original.elbow,original.shoulder));
    close(dist(s.elbow,s.wrist),dist(original.elbow,original.wrist));
  }
}
for(const hz of [60,90,120]){
  const p={phase:'ride',v:11,energy:1,elapsed:1};
  const step=input=>{for(let i=0;i<hz;i++)pedalEffort(p,input,1/hz)};
  step({});assert(p.stand>.99);
  p.elapsed=5;step({});assert(p.stand<.01&&p.drive>.99);
  for(const key of ['brake','skid','wheelie']){
    step({sprint:true});assert(p.stand>.99);
    step({sprint:true,[key]:true});assert.equal(p.stand,0);
  }
  for(const key of ['air','hit','lift']){
    step({sprint:true});p[key]=1;step({sprint:true});
    assert.equal(p.drive,0);p[key]=0;
  }
  p.energy=0;step({sprint:true});assert(!p.stand);
  p.phase='swap';step({});assert(!p.drive);
}
console.log('Sprint contacts, segment lengths, stroke symmetry and effort fades passed');
