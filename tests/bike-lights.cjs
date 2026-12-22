// Run from the Studio root with node tests/bike-lights.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(a,b,s=source){
  const first=s.indexOf(a),last=s.indexOf(b,first+1);
  assert(first>=0&&last>first,a);
  return s.slice(first,last);
}
const {read,setup,flash}=vm.runInNewContext([
  section('const miniVeloRim','const galleryImage='),
  section('const vec =','const frameMetals='),
  section('function bikeLightSetup','function syncBikeLights'),
  section('function flashPhase','// Keep meshes',fs.readFileSync('bike-lights.mjs','utf8')),
  'let tubesExploded=false;({read:readBikeSettings,setup:bikeLightSetup,flash:flashPhase})'
].join('\n'));
const frame={contactY:-260,lightMounts:{bar:[520,540,80],end:[520,540,90],
  top:[-190,600,0],post:[-170,520,0],postRadius:14}};
const level=([x,y,z])=>[x,y+30,z],motion={turn:([x,y,z])=>[-z,y,x]};
assert.equal(setup(frame,read({}),level),null);
assert.equal(setup({},read({bikeLights:1}),level),null);
const invalid=read({bikeLights:1,headlight:4,beamPower:300,taillight:-1,flashRate:400,beamAim:40});
assert.equal(invalid.headlight,1);assert.equal(invalid.beamPower,100);
assert.equal(invalid.taillight,2);assert.equal(invalid.flashRate,60);assert.equal(invalid.beamAim,14);
for(const [model,max] of [0,2400,2000,1300].entries())for(const mode of [0,1,2]){
  const settings={bikeLights:1,headlight:model,taillight:mode,beamPower:35,beamAim:24,flashRate:105};
  const saved=read(JSON.parse(JSON.stringify(read(settings))));
  const s=setup(frame,saved,level,motion);
  if(!model&&!mode){assert.equal(s,null);continue;}
  assert.equal(s.power,max*35/100);assert.equal(s.angle,24);assert.equal(s.tail,mode);assert.equal(s.rate,105);
  assert.deepEqual([...s.bar],[-80,570,520]);
  assert.deepEqual([...s.forward],[0,0,1]);
  assert.deepEqual([...s.post],[-170,550,0]);
  assert(Math.abs(Math.hypot(...s.seat)-1)<1e-9);
}
for(const rate of [30,60,105,120]){
  const period=60000/rate;
  assert.equal(flash(rate,0).on,true);
  assert.equal(flash(rate,period*.5).on,false);
  assert.equal(flash(rate,period+1).on,true);
  assert.equal(flash(rate,0).delay,Math.ceil(.44*period));
}
console.log('Lights passed settings, independent modes, steering, mount and blink timing checks.');
