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
