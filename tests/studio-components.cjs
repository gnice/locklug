// Run from the Studio root with node tests/studio-components.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
const section=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start+1);assert(start>=0&&end>start,a);return source.slice(start,end)};
const code=[
  section('const miniVeloRim','const galleryImage='),
  section('const vec =','let showMobileExplodedNames'),
  section('function tube(points','const jointMeshes='),
  section('function miterPoint(','function fabricationMiter'),
  section('function fitHeadJoint(','function centerlineLength'),
  section('function paintColor(','function renderGrip'),
  section('const chainPitch=','function closestStayClearance'),
  section('function crankModel(s)','const treadPatterns='),
  section('const bottleHeights=','function syncWaterBottles'),
  'const paintSheen={};const defaultPaint={chain:"#e4b64d",crank:"#d6dcdc"},paint={...defaultPaint};',
  'let state={...defaults},meshTarget=null,faces=[],renderingPresetThumbnail=false;',
  'function face(points,normal,color,brushed){(meshTarget??faces).push({points,normal,color,brushed})}',
  'function rod(a,b,r,color,sides){tube([a,b],r,color,sides)}',
  `(preset,edits,detail,drive)=>{
    activeBikePreset=preset;
    state=readBikeSettings({...defaults,...bikePresets[preset],...edits});
    meshTarget=detail?[]:null;faces=[];
    const s=driveSettings(state),bb=vec(0,0);
    const top=vec(s.reach,s.stack),head={a:add(top,mul(vec(Math.cos(radians(s.head)),-Math.sin(radians(s.head))),s.headLength)),b:top,r:s.tube*.62,endMargin:8};
    const seat={a:bb,b:mul(vec(-Math.cos(radians(s.seat)),Math.sin(radians(s.seat))),s.seatTubeLength),r:s.tube*.43};
    const down={a:bb,b:fitHeadJoint(bb,s.tube*.54,head,.14),r:s.tube*.54};
    const rail={a:seat.b,b:fitHeadJoint(seat.b,s.tube*.41,head,.9),r:s.tube*.41};
    const models=s.waterBottles?planWaterBottles(s,down,seat,head,rail,s.bossMount?[{station:s.bossStation},{station:s.bossStation+s.bossSpacing}]:[]):[];
    for(const m of models)drawWaterBottle(m,s.bottleCage);
    if(drive){
      trackCranksMesh(bb,s.chainring);
      trackDriveMesh(bb,vec(-400,s.drop),s.chainring,gravelDrive(s)?s.gravelCog:s.cog,false,gravelDrive(s));
      if(s.kit?.rings.length===2)frontDerailleur(bb,s);
    }
    const mesh=meshTarget??faces;
    return {models,mesh,state,s};
  }`
].join('\n');
const model=vm.runInNewContext(code);
assert.equal(model('current',{}).mesh.length,0);
for(const preset of ['current','gravel','mini'])for(const bottleMount of [1,2,3])for(const size of [0,500,620,750]){
  const {models,mesh}=model(preset,{waterBottles:1,bottleMount,downBottleSize:size,seatBottleSize:size,bottleCage:size%3},false);
  assert.equal(models.length,bottleMount===3?2:1,preset+' '+bottleMount+' '+size);
  if(models.length===2){
    const [a,b]=models;
    assert([a.axis,a.out,b.axis,b.out].some(n=>Math.abs(n.reduce((v,x,i)=>v+x*(a.mid[i]-b.mid[i]),0))>a.radius(n)+b.radius(n)));
  }
  assert(mesh.length>100&&mesh.every(f=>f.points.flat().every(Number.isFinite)&&f.normal.every(Number.isFinite)));
}
const both={waterBottles:1,bottleMount:3};
const fixed=model('gravel',{...both,bossMount:1,bossStation:155,bossSpacing:64},true);
assert.equal(fixed.models[0].station+66-32,155);
assert.equal(model('current',{...both,stack:270,reach:80,seatTubeLength:95}).models.length,0);
assert.equal(model('current',{...both,downBottleColor:55}).state.downBottleColor,0);
if(process.env.BOTTLE_PREVIEW)fs.writeFileSync(process.env.BOTTLE_PREVIEW,JSON.stringify(fixed.mesh));
console.log('Bottle placements, sizes, colors, fixed bosses, clearance and mesh checks passed.');
for(const preset of ['current','gravel'])for(const style of [0,1,2,3,4,5])for(const length of [90,165,185]){
  const {mesh}=model(preset,{chainringStyle:style,crankLength:length,chainring:length===90?18:length===185?60:preset==='gravel'?42:49},false,true);
  assert(mesh.every(f=>f.points.flat().every(Number.isFinite)&&f.normal.every(Number.isFinite)&&f.color.every(Number.isFinite)));
  const pivots=new Set(mesh.filter(f=>f.pedalPivot).map(f=>f.pedalPivot));
  assert.equal(pivots.size,2);
  for(const [x,y,z] of pivots){
    assert(Math.abs(Math.hypot(x,y)-length)<1e-6);
    assert.equal(Math.abs(z),65);
  }
  if(process.env.CRANK_PREVIEW&&length===165&&style<2){
    fs.writeFileSync(process.env.CRANK_PREVIEW+preset+style+'.json',JSON.stringify(mesh.filter(f=>f.crankPivot||f.drivePivot?.[0]===0)));
  }
}
console.log('Crank and drivetrain mesh checks passed across 36 builds.');
// Check the shape at the same radius from the spindle. The track spider
// has five open gaps, while the meter and the aero disc close the center.
function frontHardware(preset,chainringStyle){
  return model(preset,{chainringStyle,chainring:42},false,true).mesh.filter(f=>f.drivePivot?.[0]===0);
}
const aero=frontHardware('current',1),meter=frontHardware('gravel',0),track=frontHardware('current',0);
// Pursuit Auto must use the original three rows of anodized triangular cuts.
const pursuit=model('current',{},false,true);
const purpleFacets=mesh=>mesh.filter(f=>f.points.length===3&&f.color.join(',')==='150,65,192');
assert.equal(purpleFacets(pursuit.mesh).length,Math.ceil(pursuit.state.chainring/2)*12);
assert.equal(purpleFacets(frontHardware('current',4)).length,0);
assert.equal(purpleFacets(meter).length,0);
function occupied(mesh,x,y){
  return mesh.some(f=>{
    if(f.normal[2]<.05)return false;
    const turns=f.points.map(([a,b],i)=>{
      const [c,d]=f.points[(i+1)%f.points.length];
      return (c-a)*(y-b)-(d-b)*(x-a);
    });
    return turns.every(t=>t>=-1e-8)||turns.every(t=>t<=1e-8);
  });
}
const sample=mesh=>Array.from({length:100},(_,i)=>occupied(mesh,40*Math.cos(i*Math.PI/50),40*Math.sin(i*Math.PI/50)));
const arms=sample(track);
assert.equal(arms.filter((inside,i)=>inside&&!arms[(i+99)%100]).length,5);
assert(sample(meter).every(Boolean)&&sample(aero).every(Boolean));
const hexHeads=mesh=>mesh.filter(f=>f.points.length===8&&f.normal[2]>.99).length;
assert.equal(hexHeads(aero),0);
assert.equal(hexHeads(track),5);
assert(meter.some(f=>f.points.length===38&&f.normal[2]>.99&&f.points[0][0]<-20),'meter battery cover');
console.log('Verified five track arms, an uninterrupted aero disc and a covered RED power meter.');

for(const [groupset,rings,gears] of [
  [1,[52,36],[11,12,13,14,15,16,17,19,21,24,27,30]],
  [2,[42],[10,12,14,16,18,21,24,28,33,39,45,51]],
  [3,[50,34],[10,11,12,13,14,15,16,18,20,23,26,29,33]]
]){
  for(const [groupRing,front] of rings.entries())for(const [groupGear,rear] of gears.entries()){
    const edits={groupset,groupRing,groupGear,chainring:47,gravelCog:24};
    const {s,state,mesh}=model('road',edits,groupGear===0,true);
    assert.equal(s.gravelCog,rear);
    assert.equal(s.activeTeeth,front);
    assert.equal(s.chainring,rings[0]);
    assert.equal(state.chainring,47);
    assert.equal(state.gravelCog,24);
    assert(mesh.some(f=>f.driveRatio===front/rear&&f.drivePivot[0]===-400));
    assert(mesh.some(f=>f.driveRatio===-front/s.kit.pulleys[0]));
    assert(mesh.some(f=>f.driveRatio===front/s.kit.pulleys[1]));
    assert(!mesh.some(f=>f.cockpitFinish==='cageMark'));
    assert(mesh.every(f=>f.points.every(p=>p.every(Number.isFinite))&&f.normal.every(Number.isFinite)));
    const loaded=model('road',JSON.parse(JSON.stringify(state))).s;
    assert.equal(loaded.activeTeeth,front);
    assert.equal(loaded.gravelCog,rear);
  }
  for(const preset of ['allRoad','gravel','gravel700'])assert(model(preset,{groupset}).s.kit);
  assert(!model('laser',{groupset}).s.kit);
  assert(!model('road',{groupset,rearThroughAxle:0}).s.kit);
}
console.log('Verified all 62 flagship gear combinations, saved selections and frame gating.');
