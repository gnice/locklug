// Run from Studio with node tests/laser.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(a,b){
  const start=source.indexOf(a),end=source.indexOf(b,start+1);
  assert(start>=0&&end>start,a);
  return source.slice(start,end);
}
const markup=fs.readFileSync('index.html','utf8');
const carousel=Array.from(markup.matchAll(/<button [^>]*data-bike="([^"]+)"/g),m=>m[1]);
assert.equal(carousel.filter(id=>id==='laser').length,1);
assert.equal(carousel.indexOf('laser'),carousel.indexOf('mini')+1);
assert(fs.existsSync('assets/studio/preset-laser.svg'));
const {preset,read,frontAxle,build}=vm.runInNewContext([
  section('const miniVeloRim','const galleryImage='),
  section('const vec =','let showMobileExplodedNames'),
  section('function tube(points','const jointMeshes='),
  section('function crankTurn(','function crankLoft('),
  section('function frontAxleFromHead(','function computerBody('),
  section('const laserBlue=','const marcLabels='),
  section('const handlebarProfiles=', 'function handlebarExtras('),
  `const paint={finish:'raw'},paintSheen={},renderingPresetThumbnail=false;
   const faces=[];let meshTarget=null;
   function face(points,normal,color){(meshTarget??faces).push({points,normal,color})}
   for(const k of ['laser-disc','laser-crest','laser-frame'])laserTransfers.set(k,{});
   ({preset:bikePresets.laser,read:readBikeSettings,frontAxle:frontAxleFromHead,build(s,detail){
     faces.length=0;meshTarget=detail?[]:null;
     const top=vec(s.reach,s.stack),axis=vec(-Math.cos(radians(s.head)),Math.sin(radians(s.head)));
     const crown=add(top,mul(axis,-s.headLength-9)),axle=add(top,frontAxleFromHead(s));
     const center=add(top,vec(s.stem,-6)),bar=styledBarPoint(s,center,null,true);
     const half=s.width/2;
     const rear=vec(-Math.sqrt(s.stay**2-s.drop**2),s.drop);
     laserFork(crown,axle,axis,s);
     laserNose(top,crown,center);
     laserShoulders({a:vec(-168,586),b:top},{a:vec(0,0),b:crown,r:18},
       [-1,1].map(side=>({seatStay:{b:add(rear,vec(0,0,side*60))}})));
     for(const [hub,rim] of [[axle,s.frontRim],[rear,s.rearRim]])laserDisc(hub,rim/2,10.92,detail?240:56);
     return {mesh:meshTarget??faces,left:bar(-half),right:bar(half),center};
   }})`
].join('\n'));
const saved=read(JSON.parse(JSON.stringify(preset)));
for(const [key,value] of Object.entries(preset))assert.equal(saved[key],value,key);
assert.equal(saved.frontRim,571);assert.equal(saved.rearRim,622);
assert.equal(saved.rearWheelStyle,1);assert.equal(saved.frontWheelStyle,1);
assert.equal(saved.gravelCog,0);assert.equal(saved.brakeLeverType,0);
const delta=saved.stack+frontAxle(saved)[1]-saved.drop;
assert(Math.abs(delta-(saved.frontRim-saved.rearRim)/2)<1,'wheel contact alignment');
for(const detail of [true,false])for(const width of [380,400,600]){
  const {mesh,left,right,center}=build({...saved,width},detail);
  assert.equal(left[2],-right[2]);assert(left[1]>center[1]+50);
  assert.equal(mesh.filter(f=>f.cargoLabel?.kind==='laser-disc'&&f.wheelPivot).length,4);
  assert.equal(mesh.filter(f=>f.cargoLabel?.kind==='laser-frame').length,2);
  assert(mesh.some(f=>f.wheelSurface==='gumwall'));
  assert(mesh.some(f=>f.wheelSurface==='laserCarbon'));
  for(const {points,normal} of mesh){
    for(const p of points)assert(p.every(Number.isFinite));
    if(normal)assert(normal.every(Number.isFinite));
  }
}
console.log('Laser preset, saved dimensions, staggered wheels, fairings, bullhorns and disc graphics passed.');
