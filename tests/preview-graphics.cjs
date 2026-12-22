// Run from the Studio root with node tests/preview-graphics.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=js.indexOf(start),b=js.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return js.slice(a,b);
}
const live=fs.readFileSync('live-preview.mjs','utf8');
const liveScale=vm.runInNewContext('(model,w,h,devicePixelRatio,moving=false)=>{const turning=false;'+
  live.slice(live.indexOf('const stillBudget='),live.indexOf("on(canvas,'webglcontextlost'"))+
  live.slice(live.indexOf('const motion=turning||'),live.indexOf('const width=Math.round(w*scale)'))+
  'return scale;}');
const code=section('const touchGraphics=','let studioGPU;')+
  section('function realViewModel(','function drawRealViewBackground(')+
  '({previewDpr,realViewModel,touchGraphics,phoneGraphics,tabletGraphics})';
// Exercise the same moving/still decisions as the editor and the inner GPU pass.
const gpu=fs.readFileSync('studio-gpu.mjs','utf8');
const editorScale=vm.runInNewContext(`(api,width,height,compactView,cameraMoving,riderVisible=false,orbit=false)=>{
  const {phoneGraphics,tabletGraphics,previewDpr}=api;
  const studioGPU=true,mainView=true,baseDpr=3,settled=!cameraMoving&&!riderVisible&&!orbit;
  const windView=false,tubesExploded=false,motionActive=false,startupFrame=false;
  const photo=false,preview=false,previewSize=null;
  ${section('  const simpleStudio=mainView','  const pixelWidth=Math.round(width*dpr)')}
  const moving=${js.match(/lens:liveLens,moving:([^,]+),models/)[1]};
  ${gpu.match(/const ratio=Math.min\(dpr,.*?;/)[0]}
  return {dpr,ratio};
}`);
for(const [platform,maxTouchPoints,coarse,touch,width=1024,height=1366,phone=false] of [
  ['iPhone',5,true,true,393,852,true],['Linux',5,true,true,852,393,true],
  ['MacIntel',5,true,true,393,852],['iPad',5,true,true,393,852],
  ['MacIntel',5,false,true],['iPad',5,true,true],['Linux',5,true,true],['MacIntel',0,false,false]
]){
  const faces=[],refined=[];
  const api=vm.runInNewContext(code,{
    screen:{width,height},navigator:{platform,maxTouchPoints},matchMedia:()=>({matches:coarse}),geometry:{},tubesExploded:false,
    faces,settledJointFaces:()=>refined,bagMounted:false,segments:[],activeBikePreset:'road',
    paint:{finish:'raw'},state:{frameMaterial:1},frameMetals:{1:{}},paintSheen:{},
    candySheen:{},flakeSheen:{},brushSheen:{},bagArtwork:new Map()
  });
  assert.equal(api.touchGraphics,touch);
  assert.equal(api.phoneGraphics,phone);
  assert.equal(api.tabletGraphics,touch&&!phone);
  for(const [w,h] of [[393,285],[393,477],[430,520],[852,393],[1280,612]]){
    const still=editorScale(api,w,h,w<=780,false);
    const drag=editorScale(api,w,h,w<=780,true);
    if(api.tabletGraphics){
      assert(drag.ratio<=1.5&&drag.ratio**2*w*h<=650001);
    }else{
      assert.deepEqual(drag,still);
      assert.deepEqual(editorScale(api,w,h,w<=780,false,true),still,'pedaling rider');
      assert.deepEqual(editorScale(api,w,h,w<=780,false,false,true),still,'auto orbit');
      assert.equal(drag.dpr,drag.ratio);
      if(phone&&w===393)assert.equal(drag.ratio,3.25);
    }
  }
  const scale=liveScale(api,393,852,3);
  if(!api.tabletGraphics)assert.equal(liveScale(api,393,852,3,true),scale);
  if(touch&&!phone)assert(393*852*scale**2<=1600001);
  else assert.equal(scale,3.25);
  assert.equal(api.previewDpr(393,477,3.25),touch&&!phone?1.5:3.25);
  assert.equal(api.previewDpr(393,477,1.1),1.1);
  if(phone){
    assert.equal(liveScale(api,440,956,2),3.25);
    assert.equal(liveScale(api,393,852,3,true),scale);
  }
  for(const [w,h] of [[1024,1366],[1366,1024],[820,1180],[768,1024],[390,844]]){
    for(const budget of [900000,1600000]){
      const scale=api.previewDpr(w,h,3,budget);
      if(touch&&!phone)assert(scale>0&&scale<=1.5&&w*h*scale**2<=budget+1);
      else assert.equal(scale,3);
    }
  }
  assert.equal(api.realViewModel(true).surfaces,touch&&!phone?faces:refined);
  assert.equal(api.realViewModel().surfaces,refined);
}
console.log('Passed tablet, phone and desktop buffer limits and interactive vs export mesh checks.');

// Exercise the actual reflection map without a GPU or a network import.
const real=fs.readFileSync('real-view.mjs','utf8');
const lights=real.slice(real.indexOf('const normalized='),real.indexOf('export function weaveTexture'));
const {bikeFinishes,studioLights}=vm.runInNewContext(lights.replaceAll('export ','')+'({bikeFinishes,studioLights})',{
  THREE:{DataTexture:class{constructor(pixels,width,height){Object.assign(this,{pixels,width,height});}}}
});
const {width,height,pixels}=studioLights();
assert.equal(width*height,256*128);
assert.equal(pixels.length,width*height*4);
assert(pixels.every(v=>Number.isFinite(v)&&v>=0));
assert(pixels.some(v=>v>5)&&pixels.some(v=>v<.1));
assert(bikeFinishes.polishedCog.roughness<bikeFinishes.metal.roughness);
assert(bikeFinishes.paint.roughness<bikeFinishes.tire.roughness);

const fit=vm.runInNewContext(section('const vec =','const frameMetals=')+
  section('function openingBikeFit(','function render(preview,')+'openingBikeFit',{cameraViews:{Orbit:[.24,.30]}});
const wheels=[[[0,375,0],375],[[1070,375,0],375]];
const saddle=[305,1030,0],sides=[{grip:[985,920,205]},{grip:[985,920,-205]}];
const model={level:p=>p,riderContact:{wheels,saddle,sides}};
for(const [w,h,compact] of [[393,383,true],[930,530,false]]){
  const {scale,dx,dy,height}=fit(model,[535,510,0],3400,w,h,compact);
  assert(scale>0&&height<=h*.9&&height>h*.4);
  function check([x,y,z]){
    x-=535;y-=510;
    const depth=x*Math.sin(.24)+z*Math.cos(.24);
    const k=scale*3400/(3400-depth*Math.cos(.30)-y*Math.sin(.30));
    const u=w/2+dx+k*(x*Math.cos(.24)-z*Math.sin(.24));
    const v=h/2+dy-k*(y*Math.cos(.30)-depth*Math.sin(.30));
    assert(u>0&&u<w&&v>0&&v<h);
  }
  check(saddle);
  sides.forEach(s=>check(s.grip));
  for(const [[x,y],radius] of wheels){
    for(let i=0;i<100;i++)check([x+radius*Math.cos(i),y+radius*Math.sin(i),0]);
  }
}
console.log('Passed studio reflection map, material contrast and opening camera checks.');
