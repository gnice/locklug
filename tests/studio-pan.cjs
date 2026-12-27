// Exercise the Studio pointer, keyboard and wheel handlers at a fixed viewport size.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
const handlers={},canvas={clientWidth:800,getBoundingClientRect:()=>({width:800,height:500}),
  addEventListener:(name,fn)=>handlers[name]=fn,setPointerCapture(){}};
const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const view=vm.runInNewContext([
  'let zoom=2,yaw=0,pitch=0,framePartDrag=null,frameDragEnabled=false,tubeReveal=null;',
  section('function changeZoom(factor)','let remixOriginal='),
  section('let studioPanX=','frameDragToggle.onclick'),
  section('const viewPointers=new Map();','function previewOpeningOrbit'),
  '()=>[studioPanX,studioPanY,zoom,yaw,pitch]'
].join('\n'),{canvas,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),cameraInteraction(){},schedule(){},setView(){}});
function send(type,args){handlers[type]({pointerId:1,pointerType:'mouse',button:0,clientX:30,clientY:20,preventDefault(){},...args});}
send('pointerdown',{ctrlKey:true});
send('pointermove',{clientX:90,clientY:5});
send('pointerup',{});
assert.deepEqual([...view()],[60,-15,2,0,0]);
send('keydown',{ctrlKey:true,key:'ArrowLeft'});
send('keydown',{shiftKey:true,key:'ArrowDown'});
send('wheel',{deltaX:20,deltaY:1});
assert.deepEqual([...view()],[26,-1,2,0,0]);
send('wheel',{deltaX:0,deltaY:-80});
assert(view()[2]>2);
send('pointerdown',{});
send('pointermove',{clientX:140});
send('pointerup',{});
assert(view()[3]>0);
send('pointerdown',{pointerType:'touch'});
send('pointerdown',{pointerType:'touch',pointerId:2,clientX:100});
send('pointermove',{pointerType:'touch',pointerId:2,clientX:140,clientY:30});
assert.deepEqual([...view()].slice(0,2),[46,4]);
console.log('Two-axis panning, orbit, pinch and wheel checks passed.');

const live=fs.readFileSync('live-preview.mjs','utf8');
const liveEvents={};
const preview=vm.runInNewContext([
  'let panX=0,panY=0,zoom=1,yaw=0;const pointers=new Map();',
  live.slice(live.indexOf('  function pan(dx,dy)'),live.indexOf('  observer=new ResizeObserver(request)')),
  'function move(dx,dy,k=1){zoom*=k;yaw+=dx}()=>[panX,panY,zoom,yaw]'
].join('\n'),{on:(_,event,fn)=>liveEvents[event]=fn,canvas,stage:{clientWidth:800,clientHeight:500},
  T:{MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}}});
liveEvents.keydown({ctrlKey:true,key:'ArrowRight',preventDefault(){}});
liveEvents.keydown({shiftKey:true,key:'ArrowUp',preventDefault(){}});
liveEvents.wheel({deltaX:-80,deltaY:1,preventDefault(){}});
assert.deepEqual([...preview()],[12/800+80/800,-12/500,1,0]);

// Advanced bags use SVG units, including when WebGL renders the model.
// Simulate a 2x viewport with a translated origin and a zoomed camera.
const bagSource=fs.readFileSync('bag-shop/orbit.mjs','utf8');
function bagCamera(){
  const listeners={};
  const matrix={a:.5,b:0,c:0,d:.5,e:-10,f:-20};
  const view={clientWidth:1400,clientHeight:784,viewBox:{baseVal:{width:700,height:392}},
    getScreenCTM:()=>({inverse:()=>matrix}),setPointerCapture(){},
    addEventListener(name,fn){listeners[name]=fn;}};
  class DOMPoint{
    constructor(x,y){this.x=x;this.y=y;}
    matrixTransform(m){return {x:this.x*m.a+m.e,y:this.y*m.d+m.f};}
  }
  const read=vm.runInNewContext([
    'let offset=[0,0],zoom=1,yaw=0,pitch=0,hitTimer;const partTargets=new Map(),zipperTargets=[];',
    'function rotate(x,y){yaw+=x;pitch+=y;}',
    bagSource.slice(bagSource.indexOf('  const pointers=new Map();'),bagSource.indexOf('  return {\n    update(model,')),
    '()=>[...offset,zoom,yaw,pitch]'
  ].join('\n'),{view,DOMPoint,thumbnail:false,stopOpening(){},setAutoOrbit(){},
    requestCameraRender(){},ResizeObserver:class{observe(){}}});
  return {
    send(type,args={}){
      listeners[type]({pointerId:1,pointerType:'mouse',clientX:120,clientY:200,
        button:0,target:{closest:()=>null},preventDefault(){},...args});
    },
    state:()=>[...read()]
  };
}
const bag=bagCamera();
bag.send('pointerdown',{ctrlKey:true});
bag.send('pointermove',{clientX:200,clientY:160});
bag.send('pointerup');
assert.deepEqual(bag.state(),[40,-20,1,0,0]);
bag.send('pointerdown',{ctrlKey:true,button:2});
bag.send('pointermove',{clientX:40,clientY:240});
bag.send('pointerup');
assert.deepEqual(bag.state(),[0,0,1,0,0]);
bag.send('keydown',{ctrlKey:true,key:'ArrowRight'});
bag.send('keydown',{shiftKey:true,key:'ArrowUp'});
bag.send('wheel',{deltaX:30,deltaY:1});
assert.deepEqual(bag.state(),[0,-15,1,0,0]);
bag.send('pointerdown');
bag.send('pointermove',{clientX:150});
bag.send('pointerup');
assert(bag.state()[3]>0);

const detail=bagCamera();
for(let i=0;i<10;i++)detail.send('keydown',{key:'+'});
const beforePan=detail.state();
assert.equal(beforePan[2],5);
detail.send('pointerdown',{ctrlKey:true});
detail.send('pointermove',{clientX:100,clientY:230});
assert.deepEqual(detail.state(),[beforePan[0]-10,beforePan[1]+15,5,0,0]);
detail.send('pointercancel');
detail.send('pointermove',{clientX:140});
assert.equal(detail.state()[0],beforePan[0]-10);

const touch=bagCamera();
touch.send('pointerdown',{pointerType:'touch'});
touch.send('pointerdown',{pointerType:'touch',pointerId:2,clientX:320});
touch.send('pointermove',{pointerType:'touch',pointerId:2,clientX:520});
// The two-finger midpoint moves from (100,80) to (150,80) while zoom doubles.
assert.deepEqual(touch.state(),[-50,-80,2,0,0]);
console.log('Advanced bag two-axis pan, zoom limits, keyboard, wheel and pinch checks passed.');

// The drawing buffer fills both tall and wide stages without stretching
// or changing the SVG coordinates of the bag and its editable parts.
const viewport=vm.runInNewContext(bagSource.slice(bagSource.indexOf('function bagViewport('),
  bagSource.indexOf('export function createBagOrbit('))+'bagViewport');
for(const [w,h] of [[828,459],[369,239],[610,880],[1390,430],[700,392]]){
  const box=viewport(w,h);
  const scale=Math.min(w/700,h/392);
  assert(Math.abs(box.width*scale-w)<1e-6&&Math.abs(box.height*scale-h)<1e-6);
  assert(Math.abs((box.left+350)*scale-w/2)<1e-6);
  assert(Math.abs((box.top+196)*scale-h/2)<1e-6);
}
console.log('Full bag viewport and SVG alignment checks passed.');
