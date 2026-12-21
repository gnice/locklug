// Run from the Studio root with node tests/saddles.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  assert(a>=0&&b>a,start);
  return source.slice(a,b);
}
const saddleSource=[
  section('const vec =','const anodizedFinishes='),
  section('const colors={frame:', 'let showMobileExplodedNames'),
  section('function tube(points','const jointMeshes='),
  section('const meshLight=', 'function markBlueprintFaces'),
  section('function rod(a,b,','function fixtureRail('),
  section('function rotateRiderCrank(', '// Meshcapade'),
  section('function saddlePoint(', 'function drawBananaSaddle('),
  'const anodizedColors=new Set(),brazeMaterial={}; let faces=[],meshTarget=null,state;',
  `function build(saddleType,saddleWidth,saddleSetback,saddleTilt,detail){
    state={saddleType,saddleWidth,saddleSetback,saddleTilt};
    faces=[];meshTarget=detail?[]:null;
    lowProfileSaddleMesh([0,0,0],norm([-.29,.96,0]),14);
    return meshTarget??faces;
  }`
].join('\n');
const build=vm.runInNewContext(saddleSource+'\nbuild');
const skins=['sportSkin','latticeSkin','hideSkin','raceSkin','tourSkin'];
let count=0;
for(const [type,skin] of skins.entries())for(const width of [110,138,190]){
  for(const detail of [false,true])for(const [setback,tilt] of [[0,0],[-30,-12],[-30,12],[50,-12],[50,12]]){
    const mesh=build(type,width,setback,tilt,detail);
    const panels=mesh.filter(f=>f.saddleFinish);
    assert(panels.some(f=>f.saddleFinish==='saddleWelt'));
    assert(panels.some(f=>f.saddleFinish==='saddlePan'));
    const cover=panels.filter(f=>f.saddleFinish===skin);
    assert(cover.length>0);
    for(const f of mesh){
      assert(f.points.every(p=>p.length===3&&p.every(Number.isFinite)));
      const n=f.brushed?.normal??f.surfaceNormal;
      assert(Math.abs(Math.hypot(...n)-1)<1e-6);
      if(f.saddleUV){
        assert.equal(f.saddleFinish,skin);
        assert.equal(f.saddleUV.length,f.points.length);
        assert(f.saddleUV.every(p=>p.length===2&&p.every(Number.isFinite)));
      }
    }
    const points=cover.flatMap(f=>f.points);
    const z=points.map(p=>p[2]);
    assert(Math.abs(Math.max(...z)-width/2)<1e-6);
    assert(Math.abs(Math.min(...z)+width/2)<1e-6);
    // Undo the saddle controls to check the same physical cross section.
    const angle=tilt*Math.PI/180;
    const localX=([x,y])=>(x+setback)*Math.cos(angle)+y*Math.sin(angle);
    const mid=points.filter(p=>Math.abs(localX(p)+44)<3);
    assert(mid.length>0);
    const gap=Math.min(...mid.map(p=>Math.abs(p[2])));
    if(type===2||type===4)assert.equal(gap,0);
    else assert(gap>8);
    // The bolt center stays on the mast while the seat slides through it.
    const post=[-.29,.96].map(v=>6*v/Math.hypot(.29,.96));
    for(const side of [-1,1]){
      assert(mesh.some(f=>f.points.some(([x,y,z])=>Math.abs(z-side*28)<1e-6&&
        Math.hypot(x-post[0],y-post[1]+4)<1e-6)));
    }
    count++;
  }
}
console.log('Passed '+count+' saddle builds including width, tilt, setback, coverage, cutouts and clamp position.');
