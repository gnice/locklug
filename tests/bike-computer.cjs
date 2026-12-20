// Run with node tests/bike-computer.cjs from the Studio root.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  assert(a>=0&&b>a,start);
  return source.slice(a,b);
}
const studio=vm.runInNewContext([
  section('const miniVeloRim','const galleryImage='),
  section('const vec =','let showMobileExplodedNames'),
  section('function tube(points','const jointMeshes='),
  section('function drawSteeringMesh','function drawRefinableMesh'),
  section('const handlebarProfiles=','function dropControl'),
  section('function styledBarPoint','function handlebarExtras'),
  section('function computerBody','function syncBikeComputer'),
  `let meshTarget=null,faces=[];
  function face(points,normal,color){(meshTarget??faces).push({points,normal,color})}
  function rod(a,b,r,color,sides){tube([a,b],r,color,sides)}
  ({devices:bikeComputers,read:readBikeSettings,build(settings,detail){
    const s=readBikeSettings(settings),center=vec(100,0);
    const barPoint=styledBarPoint(s,center,z=>vec(100,0,z));
    meshTarget=detail?[]:null;faces=[];
    drawSteeringMesh(()=>drawBikeComputer(s,center,barPoint,vec(0,0)));
    return meshTarget??faces;
  }})`
].join('\n'));
assert.equal(studio.build({},false).length,0);
assert.equal(studio.build({bikeComputer:999},true).length,0);
assert.equal(studio.read({computerTilt:36}).computerTilt,12);
let checks=0;
for(const id of Object.keys(studio.devices))for(let bar=0;bar<=12;bar++){
  for(const mount of [0,1])for(const tilt of [0,35])for(const screen of [0,1]){
    const settings={handlebarType:bar,bikeComputer:+id,computerMount:mount,computerTilt:tilt,computerScreen:screen};
    const saved=studio.read(JSON.parse(JSON.stringify(settings)));
    for(const key in settings)assert.equal(saved[key],settings[key]);
    const mesh=studio.build(saved,Boolean(checks%2));
    assert(mesh.every(f=>f.steers&&f.points.every(p=>p.every(Number.isFinite))&&f.normal.every(Number.isFinite)));
    const glass=mesh.find(f=>f.computerDisplay);
    assert(glass);
    assert.equal(glass.computerDisplay[0]>100,!mount);
    assert(Math.abs(glass.normal[0]+Math.sin(tilt*Math.PI/180))<1e-6);
    assert(Math.abs(glass.normal[1]-Math.cos(tilt*Math.PI/180))<1e-6);
    checks++;
  }
}
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/<div class="frame-actions">[^]*?id="manualFrameMode"[^]*?id="openRiderFit"[^]*?<\/div>/);
assert(html.indexOf('id="geometryDrivers"')>html.indexOf('id="controls"'));
console.log('Bike computer settings, mounts, steering, tilt and finite meshes passed across '+checks+' configurations.');
