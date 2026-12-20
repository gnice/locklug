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
  live.slice(live.indexOf('const motion=moving||turning;'),live.indexOf('const width=Math.round(w*scale)'))+
  'return scale;}');
const code=section('const touchGraphics=','let studioGPU;')+
  section('function realViewModel(','function drawRealViewBackground(')+
  '({previewDpr,realViewModel,touchGraphics,phoneGraphics,tabletGraphics})';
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
  const scale=liveScale(api,393,852,3);
  if(touch&&!phone)assert(393*852*scale**2<=1600001);
  else assert.equal(scale,3.25);
  assert.equal(api.previewDpr(393,477,3.25),touch&&!phone?1.5:3.25);
  assert.equal(api.previewDpr(393,477,1.1),1.1);
  if(phone){
    assert.equal(liveScale(api,440,956,2),3.25);
    assert(liveScale(api,393,852,3,true)>1.8);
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
