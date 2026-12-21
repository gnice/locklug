// Run from the Studio root with node tests/bag-sliders.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return src.slice(a,b);
}
const {frameBagTubeClearance, syncBagReadout}=vm.runInNewContext(
  section('const vec =','const frameMetals=')+
  section('function frameBagTubeClearance(', 'function updateMountedBagNotice(')+
  section('function setBagText(', 'function syncCustomBagLink(')+
  '({frameBagTubeClearance,syncBagReadout})',{Node:{TEXT_NODE:3}}
);
// Check sampled seams, panel interiors, end caps, and a degenerate segment.
const profile=[[0,0],[32,0],[32,-24],[0,-24]];
const point=([x,y],z)=>[x,y,z];
const rings=[-5,5].map(z=>profile.map(p=>point(p,z)));
function check(path,radius=2){
  const frame={fixtureMap:{paths:[path],radii:[radius]}};
  return frameBagTubeClearance(frame,rings,point,profile,10);
}
assert.equal(check([[1,0,0],[1,0,0]]),null);
assert.equal(check([[0,0,5],[32,0,5]],0),null);
assert.match(check([[12,-12,4],[12,-12,6]]),/^Bag touches/);
assert.match(check([[16,2,5],[16,3,5]]),/^Bag touches/);
assert.match(check([[0,5,5],[32,5,5]]),/^Tight fit · about 1.4 mm/);
assert.match(check([[38,8,5],[44,16,5]]),/^Clear of the frame · about 6.5 mm/);

// A range change should reuse its text node and expose units to assistive tech.
const text={nodeType:3,data:'0'};
const output={firstChild:text,get textContent(){return text.data;},
  set textContent(_){assert.fail('Replaced the readout node during a drag');}};
for(const [name,value,visible,spoken=visible] of [
  ['width','379','379 mm'],['fillLevel','76','76%','76% full'],
  ['rearAngle','-12','-12°'],['mountFront','80','80%']
]){
  const slider={name,value,setAttribute(key,val){this[key]=val;}};
  syncBagReadout(slider,output);
  assert.equal(output.textContent,visible);
  assert.equal(slider['aria-valuetext'],spoken);
}
console.log('Passed bag clearance, readout reuse and slider unit checks.');
