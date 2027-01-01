import assert from 'node:assert/strict';
import {touchControls} from '../ride/controls.mjs';
import {pedalBlend} from '../ride/pedal-blend.mjs';

const buttons=['ArrowLeft','ArrowRight','KeyW','Space'].map((key,i)=>({
  dataset:{key},setPointerCapture(){},classList:{toggle(_,value){this.held=value}},
  getBoundingClientRect:()=>({left:50*i,right:50*(i+1)})
}));
const [left,right,go,hop]=buttons;
let hops=0;
const world=new EventTarget(),pad=new EventTarget();
pad.ownerDocument={getElementById:id=>id==='world'?world:null};
pad.querySelectorAll=()=>buttons;
const keys=touchControls(pad,k=>{if(k==='Space')hops++});
const down=(button,id)=>button.onpointerdown({pointerId:id,button:0});
down(go,1);down(left,2);
left.onpointermove({pointerId:2,clientX:51});
assert.ok(keys.has('KeyW')&&keys.has('ArrowLeft'));
left.onpointermove({pointerId:2,clientX:76});
assert.ok(!keys.has('ArrowLeft')&&keys.has('ArrowRight')&&keys.has('KeyW'));
down(right,3);left.onlostpointercapture({pointerId:2});
assert.ok(keys.has('ArrowRight'));
right.onpointercancel({pointerId:3});go.onpointerup({pointerId:1});
down(hop,4);assert.equal(hops,1);
keys.clear();
assert.ok(buttons.every(b=>!keys.has(b.dataset.key)&&!b.classList.held));
console.log('Two-thumb steering, overlapping holds, cancellation and pause passed');

// A tap can produce both pointer and touch events on iOS. Keep every
// pointer action while preventing the browser tap on the race surfaces.
function touch(target,type,count,changed=1){
  const e=new Event(type,{cancelable:true});
  Object.assign(e,{touches:Array(count),changedTouches:Array(changed)});
  target.dispatchEvent(e);
  return e.defaultPrevented;
}
down(go,10);
for(let id=11;id<31;id++){
  down(hop,id);
  assert(touch(pad,'touchstart',2));
  assert(keys.has('Space')&&keys.has('KeyW'));
  hop.onpointerup({pointerId:id});
  assert(touch(pad,'touchend',1));
  assert(!keys.has('Space')&&keys.has('KeyW'));
}
go.onpointerup({pointerId:10});
assert.equal(hops,21);
assert(!keys.has('KeyW'));
for(let i=0;i<12;i++){
  assert(!touch(world,'touchstart',1));
  assert(touch(world,'touchend',0));
}
// Let a pinch finish whether the two fingers lift together or separately.
for(const together of [true,false]){
  assert(!touch(world,'touchstart',1));
  assert(!touch(world,'touchstart',2));
  if(!together)assert(!touch(world,'touchend',1));
  assert(!touch(world,'touchend',0,together?2:1));
}
console.log('Rapid ride taps, held pedal, independent hops and pinch recovery passed');

// Exercise the same attribute swaps as WebGL without a graphics context.
class Vector{set(...v){this.values=v}}
const T={Vector3:Vector,Vector4:Vector,InterleavedBuffer:class{
  constructor(array){this.array=array}
},InterleavedBufferAttribute:class{
  constructor(data,size,offset){Object.assign(this,{data,size,offset})}
}};
const neutral={position:{},normal:{}};
function instance(){
  const mesh={geometry:{attributes:{...neutral},setAttribute(key,v){this.attributes[key]=v}},
    material:[{clone:()=>({}),customProgramCacheKey:()=>'',onBeforeCompile(){}}]};
  const set=pedalBlend(T,mesh,620);
  const shader={uniforms:{},vertexShader:'#include <beginnormal_vertex>\n#include <begin_vertex>'};
  mesh.material[0].onBeforeCompile(shader);
  return {set,uniforms:shader.uniforms,attrs:mesh.geometry.attributes};
}
const main=instance(),other=instance();
const poses=[0,1,2,3].map(i=>new Float32Array([i,750,1,0,0,1]));
main.set(...poses,.25,.5,.3,14);
other.set(...poses,.75,0,0,0);
assert.deepEqual(main.uniforms.poseMix.value.values,[.375,.125,.375,.125]);
assert.deepEqual(main.uniforms.poseShift.value.values,[31.5,-14.1,14]);
assert.deepEqual(other.uniforms.poseMix.value.values,[.25,.75,0,0]);
assert.equal(main.attrs.position,other.attrs.position);
assert.equal(main.attrs.riseN.data.array,poses[3]);
assert.equal(other.attrs.riseN.data.array,poses[1]);
assert.equal(main.attrs.riseN.offset,3);
main.set();
assert.equal(main.attrs.position,neutral.position);
assert.equal(main.attrs.normal,neutral.normal);
assert.deepEqual(main.uniforms.poseMix.value.values,[1,0,0,0]);
assert.deepEqual(main.uniforms.poseShift.value.values,[0,0,0]);
assert.equal(other.attrs.position.data.array,poses[0]);
console.log('Shared pose buffers, independent weights and relay handoff passed');
