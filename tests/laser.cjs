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
const thumbnail=fs.readFileSync('assets/studio/preset-laser.svg','utf8');
assert.match(markup,/data-bike="laser"[^>]*>C Homage</);
assert.match(thumbnail,/>TANO</);
assert.doesNotMatch(markup+source+thumbnail,/cinelli|laserTransfer|gumwall/i);
const {arc,preset,read,frontAxle,build,triangle,topStock}=vm.runInNewContext([
  section('const miniVeloRim','const galleryImage='),
  section('const vec =','let showMobileExplodedNames'),
  section('function tube(points','const jointMeshes='),
  section('const jointMeshes=', 'let jointDetailFaces='),
  section('function markBlueprintFaces(', 'function rod('),
  section('function miterPoint(', 'function fabricationMiter('),
  section('function fitHeadJoint(', 'function centerlineLength('),
  section('function lugWrapSpans(', 'function brazeFill('),
  section('function frameTubeMesh(', 'function rearFrameBridges('),
  section('function crankTurn(','function crankLoft('),
  section('function frontAxleFromHead(','function computerBody('),
  section('const brazeMaterial=', 'let tubeReveal='),
  section('const meshLight=', 'function markBlueprintFaces('),
  section('function laserFinish(', 'const marcLabels='),
  section('const chainPitch=', 'const chainringSpiderScale='),
  section('const chainringSpiderScale=', '\n'),
  section('const chainringBore=', 'let rearClearanceSelection='),
  section('function crankModel(', 'function crankTurn('),
  section('function bendRearStay(', 'function fixtureMapModel('),
  section('const handlebarProfiles=', 'function handlebarExtras('),
  `const paint={finish:'raw'},paintSheen={},renderingPresetThumbnail=false;
   const faces=[],paintUp=vec(0,1),paintRight=vec(1,0),mobileToolbar={matches:false};let meshTarget=null;
   activeBikePreset='laser';const state=bikePresets.laser;
   ({arc:laserFairingArc,preset:bikePresets.laser,read:readBikeSettings,frontAxle:frontAxleFromHead,
   topStock(s,detail){
     faces.length=0;meshTarget=null;
     const headTop=vec(s.reach,s.stack),axis=vec(-Math.cos(radians(s.head)),Math.sin(radians(s.head)));
     const headTube={a:add(headTop,mul(axis,-s.headLength)),b:headTop,r:s.headTubeOD/2,limitMiter:true,endMargin:8};
     const topStart=vec(-168,586),radius={top:s.topTubeOD/2},knee=null,topStation=.90,isLaser=true,isChatgpt=false;
     ${section('const topJoint=fitHeadJoint(knee??topStart,','const downJoint=isLaser')}
     const topPath=[topStart,topJoint];
     ${section('const topTube=isChatgpt?', 'const returnRail=')}
     drawFrameJoint(topTube,'b',headTube,8);
     faces.length=0;
     frameTubeMesh(topTube,vec(0,0),[null,headTube],undefined,detail);
     const direction=norm(sub(topTube.b,topTube.a));
     return faces.filter(f=>f.brushed).flatMap(f=>f.points.map(p=>Math.hypot(...cross(sub(p,topTube.a),direction))));
   },
   triangle(s){
     faces.length=0;meshTarget=null;
     const bb=vec(0,0),rear=vec(-Math.sqrt(s.stay**2-s.drop**2),s.drop);
     const axis=vec(-Math.cos(radians(s.head)),Math.sin(radians(s.head)));
     const shell={a:vec(0,0,-34),b:vec(0,0,34),r:20};
     const bracket=laserBottomBracket(shell,{a:bb,b:add(vec(s.reach,s.stack),mul(axis,17-s.headLength)),r:s.downTubeOD/2});
     bracket.draw();
     const branches=[-1,1].map(side=>{
       const dropout=add(rear,vec(0,0,side*(s.rearOLD/2+4)));
       const bend=stay=>bendRearStay(stay,side,rear,s.rearRim,s.rearTire);
       return {dropout,lowerStay:bend(bracket.brace(side,dropout)),
         chainStay:bend({a:vec(0,0,side*bracket.chainOffset),b:add(dropout,vec(24,-9)),r:s.chainStayOD/2}),
         seatStay:bend({a:vec(-168,586,side*8),b:add(dropout,vec(23,11)),r:s.seatStayOD/2})};
     });
     return {branches,rear,mesh:faces,checks:rearTriangleClearances(branches,[rear],s.rearRim,s.rearTire,bb,s.chainring,s.frontChainline,s.chainringThickness)};
   },build(s,detail){
     faces.length=0;meshTarget=detail?[]:null;
     const top=vec(s.reach,s.stack),axis=vec(-Math.cos(radians(s.head)),Math.sin(radians(s.head)));
     const crown=add(top,mul(axis,-s.headLength-9)),axle=add(top,frontAxleFromHead(s));
     const center=add(top,vec(s.stem,-6)),bar=styledBarPoint(s,center,null,true);
     const half=s.width/2;
     const rear=vec(-Math.sqrt(s.stay**2-s.drop**2),s.drop);
     laserFork(crown,axle,axis,s);
     const rimPoint=(meshTarget??faces)[0].points[0];
     const crownSpan=Math.hypot(rimPoint[0]-crown[0],rimPoint[1]-crown[1]);
     laserNose(top,crown,center,axle,s.frontRim/2+s.frontTire);
     laserShoulders({a:vec(-168,586),b:top,r:s.topTubeOD/2},{a:vec(0,0),b:crown,r:18},
       [-1,1].map(side=>({seatStay:{b:add(rear,vec(0,0,side*60))}})));
     for(const [hub,rim] of [[axle,s.frontRim],[rear,s.rearRim]])laserDisc(hub,rim/2,10.92,detail?240:56);
     return {mesh:meshTarget??faces,crownSpan,left:bar(-half),right:bar(half),center};
   }})`
].join('\n'));
const saved=read(JSON.parse(JSON.stringify(preset)));
for(const [key,value] of Object.entries(preset))assert.equal(saved[key],value,key);
assert.equal(saved.frameMaterial,1);
assert.equal(saved.topTubeOD,31.75);
for(const topTubeOD of [25.4,28.6,31.75,34.9])for(const detail of [false,true]){
  const radii=topStock({...saved,topTubeOD},detail);
  assert(radii.length>100);
  assert(radii.every(r=>Math.abs(2*r-topTubeOD)<1e-6),'round top tube through both ends at '+topTubeOD);
}
for(const stay of [378,405]){
  const {branches,mesh,rear,checks}=triangle({...saved,stay});
  for(const {lowerStay,dropout} of branches){
    assert.equal(lowerStay.r*2,12.7);
    assert(lowerStay.a[1]<-65&&lowerStay.a[0]<-45);
    assert.equal(lowerStay.b[0],dropout[0]+14);
    assert.equal(lowerStay.b[1],dropout[1]-14);
  }
  assert.equal(branches[0].lowerStay.a[2],-branches[1].lowerStay.a[2]);
  assert.equal(checks.filter(c=>c.label.includes('stabilizer')).length,3);
  for(const {label,gap} of checks)assert(gap>0,label+' gap '+gap);
  let minGap=Infinity,lowest=0;
  for(const {points,brazeNormal} of mesh){
    assert(brazeNormal.every(Number.isFinite));
    for(const [x,y,z] of points){
      assert(Math.hypot(x,y)>19,'shell bore remains open');
      assert(Math.abs(z)<34,'shell faces stay exposed');
      lowest=Math.min(y,lowest);
      minGap=Math.min(minGap,Math.hypot(x-rear[0],y-rear[1])-saved.rearRim/2-saved.rearTire);
    }
  }
  assert(lowest<-85);
  assert(minGap>0,'fillet to rear wheel '+minGap);
}
assert.equal(saved.jointStyle,0);
assert.equal(saved.brazeFinish,1);
for(const tireRadius of [304.5,306.5,312,332]){
  const hub=[538,57,0],{path,radius}=arc([405,382,0],hub,tireRadius);
  for(const [i,p] of path.entries()){
    const gap=Math.hypot(p[0]-hub[0],p[1]-hub[1])-radius(i)-tireRadius;
    assert(Math.abs(gap-10)<.001,'tire-concentric lower edge');
  }
}
assert.equal(saved.frontRim,571);assert.equal(saved.rearRim,622);
assert.equal(saved.rearWheelStyle,1);assert.equal(saved.frontWheelStyle,1);
assert.equal(saved.gravelCog,0);assert.equal(saved.brakeLeverType,0);
const delta=saved.stack+frontAxle(saved)[1]-saved.drop;
assert(Math.abs(delta-(saved.frontRim-saved.rearRim)/2)<1,'wheel contact alignment');
for(const detail of [true,false])for(const width of [380,400,600]){
  const {mesh,crownSpan,left,right,center}=build({...saved,width},detail);
  assert(Math.abs(crownSpan-14)<1e-6,'round fork crown');
  assert.equal(left[2],-right[2]);assert(left[1]>center[1]+50);
  assert(!mesh.some(f=>f.cargoLabel));
  assert(mesh.some(f=>f.brushed?.base.join()==='153,165,172'));
  assert(mesh.some(f=>f.brazeNormal&&f.albedo.join()==='184,117,69'));
  assert(mesh.some(f=>f.wheelSurface==='laserCarbon'));
  for(const f of mesh){
    const {points}=f,normal=f.brushed?.normal??f.brazeNormal??f.surfaceNormal;
    for(const corner of f.corners??[])assert(corner.every(Number.isFinite));
    for(const p of points)assert(p.every(Number.isFinite));
    if(normal)assert(normal.every(Number.isFinite));
  }
}
console.log('C Homage round stock, lower stays, BB fillet, tire and ring clearances, unbranded discs and bullhorns passed.');
