// Run with node tests/motion-clearance.cjs from the Studio root.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('studio-runtime.js','utf8');
const collect=vm.runInNewContext(src.slice(src.indexOf('function motionPedals('),
  src.indexOf('function motionTireSection('))+'motionPedals');
const crank=[400,270,0],left=[235,270,-90],right=[565,270,90];
const faces=[left,right].map(pedalPivot=>({crankPivot:crank,pedalPivot,points:[pedalPivot]}));
faces.push(faces[0],{crankPivot:crank,points:[]},{points:[]});
for(const center of [crank,[...crank]]){
  const pedals=collect(faces,center);
  assert.equal(pedals.length,2);
  assert.equal(pedals[0].side,-1);
  assert.equal(pedals[1].side,1);
  assert.equal(pedals[0].points.size,1);
  assert(pedals[1].points.has(right));
}
for(const axis of [0,1,2]){
  const other=[...crank];
  other[axis]++;
  assert.equal(collect(faces,other).length,0);
}
console.log('Passed motion clearance pedal detection after cached frame edits.');
