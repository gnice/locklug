// Run from the Studio root with node tests/preview-graphics.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=js.indexOf(start),b=js.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return js.slice(a,b);
}
const live=fs.readFileSync('live-preview.mjs','utf8');
const liveScale=vm.runInNewContext('(model,w,h,devicePixelRatio)=>{const moving=false,turning=false;'+
  live.match(/const stillBudget=.*?;/)[0]+live.match(/const scale=Math.min\(devicePixelRatio.*?;/)[0]+'return scale;}');
const code=section('const touchGraphics=','let studioGPU;')+
  section('function realViewModel(','function drawRealViewBackground(')+
  '({previewDpr,editorDpr,realViewModel,touchGraphics,phoneGraphics})';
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
  const scale=liveScale(api,393,852,3);
  if(touch&&!phone)assert(393*852*scale**2<=1600001);
  else assert.equal(scale,3.25);
  assert.equal(api.editorDpr(393,477,3.25),touch&&!phone?1.5:3.25);
  assert.equal(api.editorDpr(393,477,1.1),1.1);
  if(phone)assert(540*1080*api.editorDpr(540,1080,3.25)**2<=3200001);
  for(const [w,h] of [[1024,1366],[1366,1024],[820,1180],[768,1024],[390,844]]){
    for(const budget of [900000,1600000]){
      const scale=api.previewDpr(w,h,3,budget);
      if(touch)assert(scale>0&&scale<=1.5&&w*h*scale**2<=budget+1);
      else assert.equal(scale,3);
    }
  }
  assert.equal(api.realViewModel(true).surfaces,touch?faces:refined);
  assert.equal(api.realViewModel().surfaces,refined);
}
console.log('Passed tablet, phone and desktop buffer limits and interactive vs export mesh checks.');
