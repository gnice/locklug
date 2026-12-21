// Standalone geometry regression test. Run with Node from repo root.
// Exercises the actual mesh and chain code without requiring a browser or WebGL.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function model(s){
  const code=[
    section(s,'const vec =','const frameMetals='),
    section(s,'const frameMetals=','const anodizedFinishes='),
    'let meshTarget=null,faces=[],state={rearOLD:148,gravelCog:19};'+
    'const colors={black:[47,53,50]},gravelCogs=[10,11,12,13,15,17,19,21,24,28,32,38,46];'+
    'const chainPitch=12.7, stockRingHalfThickness=1.7, sprocketToothTip=2.3, trackCrankAngle=radians(37);'+
    'const pitchRadius=teeth=>chainPitch/(2*Math.sin(Math.PI/teeth));'+
    'const componentAnodizing=()=>({body:[158,166,169],edge:[111,122,127]});'+
    'const face=(points,normal,color,brushed=null)=>{(meshTarget??faces).push({points,normal,color,brushed});};',
    section(s,'function tube(points','const jointMeshes='),
    section(s,'function rod(a,b,r,color,sides)','function fixtureRail('),
    section(s,'function canFitCassette(','function trackDrive('),
    '({run:(old,gear,detail=false)=>{state.rearOLD=old;state.gravelCog=gear;faces=[];meshTarget=detail?[]:null;'+
      'const front=vec(440,-65,44),back=vec(0,0,cassettePlane(state,gear));'+
      'const spans=gravelTransmission(front,back,42,gear,0);'+
      'const result={faces:meshTarget??faces,spans,front,back};meshTarget=null;return result;},'+
      'body:(old,gear)=>{state.rearOLD=old;faces=[];const r=pitchRadius(gear),back=vec(0,0,cassettePlane(state,gear)),guide=vec(-r*.65,-r-pitchRadius(15)-6,back[2]),'+
      'dx=-26+95*(gear-10)/36,tension=add(guide,vec(dx,-Math.sqrt(96**2-dx**2)));'+
      'if(typeof drawRedXplrDerailleur!=="function")return null;drawRedXplrDerailleur(back,guide,tension,42);return faces;}})'
  ].join('\n');
  return vm.runInNewContext(code);
}
const current=model(source);
const gears=[10,11,12,13,15,17,19,21,24,28,32,38,46];
let total=0;
for(const old of [142,148])for(const gear of gears){
  const b=current.run(old,gear);
  assert.equal(b.spans.length,8);
  const radius=t=>12.7/(2*Math.sin(Math.PI/t));
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,gear+'T mismatch '+a+' vs '+b);
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const guideCenter=b.faces.find(f=>f.driveRatio===-42/15).drivePivot;
  const tensionCenter=b.faces.find(f=>f.driveRatio===42/19&&f.drivePivot[1]<0).drivePivot;
  close(distance(guideCenter,tensionCenter),96);
  assert(distance(b.back,guideCenter)>radius(gear)+radius(15)+5);
  for(const [i,[length,at]] of b.spans.entries()){
    assert(length>0&&Number.isFinite(length));
    close(distance(at(1),b.spans[(i+1)%8][1](0)),0);
    if(i%2===0)continue;
    const j=(i-1)/2,center=[b.back,guideCenter,tensionCenter,b.front][j];
    const r=radius([gear,15,19,42][j]);
    assert(length<2*Math.PI*r);
    for(const t of [0,.13,.5,.83,1])close(distance(at(t),center),r);
    const incoming=b.spans[i-1][1];
    close([0,1].reduce((sum,k)=>sum+(incoming(1)[k]-incoming(0)[k])*(at(0)[k]-center[k]),0),0);
  }
  for(const detail of [false,true]){
    const m=detail?current.run(old,gear,true):b;
    assert.ok(m.faces.length<20000,gear+'T mesh complexity');
    for(const f of m.faces){
      assert.ok(f.points.length>=3 && f.points.flat().every(Number.isFinite),gear+'T finite mesh');
      assert.ok(f.normal.every(Number.isFinite),gear+'T finite normal');
    }
    const cuts=m.faces.filter(f=>f.brushed?.polishedCog&&f.points.length===3);
    assert.equal(cuts.length,gears.reduce((sum,t)=>sum+t*10,0),'two facets per tooth sector');
    let offset=0;
    for(const teeth of gears){
      const center=old/2-6.5-3.35*gears.indexOf(teeth);
      const land=cuts.slice(offset,offset+teeth*10);
      assert.ok(land.every(f=>f.normal[2]>0&&!f.brushed.corners&&
        f.points.every(p=>Math.abs(p[2]-center)<=.78)),teeth+'T crisp facets inside cog');
      const [first,second]=land;
      assert.ok(Math.hypot(...first.normal.map((v,i)=>v-second.normal[i]))>.1,teeth+'T distinct cuts');
      assert.equal(first.color[0]<150,teeth===46,'only the 46T land is gunmetal');
      offset+=land.length;
    }
    const guide=m.faces.filter(f=>f.driveRatio===-42/15);
    const lower=m.faces.filter(f=>f.driveRatio===42/19&&f.drivePivot[1]<0);
    assert.ok(guide.length>100 && lower.length>100,gear+'T both pulleys rotate');
    assert.ok(guide.every(f=>distance(f.drivePivot,guideCenter)<1e-8));
    assert.ok(lower.every(f=>distance(f.drivePivot,tensionCenter)<1e-8));
    assert.ok(m.faces.some(f=>f.cockpitFinish==='cageMark'&&!f.drivePivot));
    total++;
  }
}
if(process.env.XPLR_MESH_OUTPUT)fs.writeFileSync(process.env.XPLR_MESH_OUTPUT,JSON.stringify(current.body(148,19)));
console.log('PASS: 13 gears × 2 hub widths × 2 mesh resolutions; 15/19T tangents and wrap continuity, cassette facets, pulley motion and finite mesh coordinates verified ('+total+' configurations).');
