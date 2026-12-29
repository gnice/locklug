// Run from the Studio root with node tests/drop-cockpit.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  assert(a>=0&&b>a,start);
  return source.slice(a,b);
}
const sourceCode=[
  section('const vec =','const anodizedFinishes='),
  section('function tube(points','const jointMeshes='),
  section('const meshLight=', 'function markBlueprintFaces'),
  section('function rod(a,b,','function fixtureRail('),
  section('const handlebarProfiles=', 'function handlebarExtras('),
  'const anodizedColors=new Set(),brazeMaterial={}; let faces=[],meshTarget=null;',
  `function build(handlebarType,detail,settings={}){
    const s={handlebarType,width:handlebarType===4?500:420,bar:31.8,back:0,up:0,rise:0,
      brakeLeverReach:54,brakeLeverAngle:20,brakeLeverInset:99,brakeLeverLength:104,...settings};
    faces=[];meshTarget=detail?[]:null;
    const half=s.width/2,barPoint=styledBarPoint(s,vec(0,0));
    const barPath=(start,end,n)=>Array.from({length:n+1},(_,i)=>barPoint(start+(end-start)*i/n));
    tube(barPath(-half,half,detail?220:88),s.bar/2,frameMetals[1].body,24,0,2*Math.PI,1,frameMetals[1]);
    for(const side of [-1,1]){
      const path=dropWrapPath(s,barPoint,side);
      wrapDropBar(path,side,s.bar/2,[47,53,50],detail?30:18);
      dropControl(barPoint(side*(half-s.brakeLeverInset)),side,s,path);
    }
    return {mesh:meshTarget??faces,paths:[-1,1].map(side=>dropWrapPath(s,barPoint,side))};
  }`
].join('\n');
const build=vm.runInNewContext(sourceCode+'\nbuild');
for(const type of [3,4])for(const detail of [false,true])for(const settings of [
  {},{kit:{model:'grx'}},{width:380,brakeLeverInset:108},{width:460,brakeLeverInset:85},{brakeLeverReach:20,brakeLeverAngle:70,brakeLeverLength:45},
  {brakeLeverReach:65,brakeLeverAngle:-15,brakeLeverLength:115}
]){
  const {mesh,paths}=build(type,detail,settings);
  const blade=settings.kit?settings.kit.model+'Lever':'carbonLever';
  for(const kind of [blade,'shiftPaddle']){
    let min=Infinity;
    for(const panel of mesh.filter(p=>p.cockpitFinish===kind)){
      const center=panel.points[0].map((_,i)=>panel.points.reduce((n,p)=>n+p[i],0)/panel.points.length);
      for(const [x,y,z] of [center,...panel.points]){
        const path=paths[z<0?0:1];
        for(let i=1;i<path.length;i++){
          const [a,b,c]=path[i],prev=path[i-1];
          const u=prev[0]-a,v=prev[1]-b,w=prev[2]-c;
          const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v+(z-c)*w)/(u*u+v*v+w*w)));
          min=Math.min(min,(x-a-t*u)**2+(y-b-t*v)**2+(z-c-t*w)**2);
        }
      }
    }
    const gap=Math.sqrt(min)-18.45;
    if(kind===blade&&!settings.brakeLeverAngle){
      const stations=mesh.filter(p=>p.cockpitFinish===blade);
      const pivot=stations.find(p=>p.cockpitUV[0][0]>.06);
      const tip=stations.at(-1);
      assert.ok(pivot.points[0][0]>tip.points[0][0],'Default blade should curve toward the drop');
    }
    assert.ok(gap>(kind===blade?15:9),kind+' gap '+[type,gap]);
  }
  for(const kind of ['barTape','hoodSkin',blade,'shiftPaddle']){
    const panels=mesh.filter(f=>f.cockpitFinish===kind);
    assert(panels.length>100);
    for(const [i,panel] of panels.entries()){
      assert.equal(panel.cockpitUV.length,panel.points.length);
      assert(panel.cockpitUV.every(([u,v])=>u>=0&&u<=1&&v>=-.5&&v<=1));
      const step=panel.cockpitUV[2][1]-panel.cockpitUV[0][1];
      assert.equal(step<0,kind===blade&&i<panels.length/2);
      assert(Math.abs(Math.hypot(...panel.surfaceNormal)-1)<1e-6);
      if(i>=panels.length/2)continue;
      const mirror=panels[i+panels.length/2];
      for(const [j,[x,y,z]] of panel.points.entries()){
        const [a,b,c]=mirror.points[j];
        assert(Math.hypot(x-a,y-b,z+c)<1e-6);
      }
    }
    assert.equal(panels[0].cockpitUV[0][0],0);
    assert.equal(panels.at(-1).cockpitUV[2][0],1);
  }
}
console.log('Road and gravel controls, mirrored wraps, UVs and fit limits passed.');
