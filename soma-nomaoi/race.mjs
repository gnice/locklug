const blocks=[
  [73,62,152,99],[277,60,93,102],[426,60,136,102],
  [74,218,102,170],[232,220,136,103],[421,217,143,138],
  [231,382,135,44],[425,408,139,26]
];
const stops=[
  {x:49,y:123,name:'Print Shop'},
  {x:397,y:43,name:'North Gate'},
  {x:594,y:244,name:'Loading Dock'},
  {x:199,y:410,name:'Bike Kitchen'},
  {x:47,y:435,name:'Dispatch'}
];
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
const freshRace=()=>({x:47,y:414,angle:-Math.PI/2,next:0});
const blocked=(x,y)=>x<18||x>622||y<18||y>462||
  blocks.some(([bx,by,w,h])=>x>bx-9&&x<bx+w+9&&y>by-9&&y<by+h+9);
function advance(race,held,seconds){
  let dx=0,dy=0;
  for(const dir of new Set(held)){
    dx+=directions[dir][0];dy+=directions[dir][1];
  }
  if(dx||dy){
    race.angle=Math.atan2(dy,dx);
    const travel=158*seconds/Math.hypot(dx,dy);
    if(!blocked(race.x+dx*travel,race.y))race.x+=dx*travel;
    if(!blocked(race.x,race.y+dy*travel))race.y+=dy*travel;
  }
  const stop=stops[race.next];
  if(stop&&Math.hypot(race.x-stop.x,race.y-stop.y)<20)race.next++;
}

const canvas=document.querySelector('#course'),ctx=canvas.getContext('2d');
const clock=document.querySelector('#clock'),stamps=document.querySelector('#stamps');
const best=document.querySelector('#best'),next=document.querySelector('#next');
const startButton=document.querySelector('#start'),card=document.querySelector('#race-card'),result=document.querySelector('#result');
const held=new Map();
let race=freshRace(),start=0,last=0,running=false,record=0;
try{record=Number(localStorage.getItem('locklug-soma-best'))||0;}catch{}
if(record)best.value=record.toFixed(1)+'s';

function draw(){
  ctx.fillStyle='#303633';ctx.fillRect(0,0,640,480);
  ctx.strokeStyle='#bfcbb428';ctx.lineWidth=1;
  ctx.setLineDash([8,9]);
  for(const y of [42,190,370,446]){
    ctx.beginPath();ctx.moveTo(18,y);ctx.lineTo(622,y);ctx.stroke();
  }
  ctx.setLineDash([]);
  for(const [i,[x,y,w,h]] of blocks.entries()){
    ctx.fillStyle='#161b19';ctx.fillRect(x+4,y+5,w,h);
    ctx.fillStyle=['#3b4948','#474539','#45414b'][i%3];ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='#687169';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    ctx.fillStyle='#202a25';ctx.fillRect(x+9,y+9,w-18,5);
    for(let window=15;window<w-12;window+=18){
      ctx.fillStyle=window%3?'#8c8259':'#c1a66b';
      ctx.fillRect(x+window,y+h-8,8,3);
    }
  }
  for(const [i,stop] of stops.entries()){
    const active=i===race.next,complete=i<race.next;
    ctx.fillStyle=active?'#c6f37a':complete?'#71875d':'#596761';
    ctx.beginPath();ctx.arc(stop.x,stop.y,active?13:8,0,2*Math.PI);ctx.fill();
    if(active){
      ctx.strokeStyle='#c6f37a';ctx.beginPath();ctx.arc(stop.x,stop.y,19,0,2*Math.PI);ctx.stroke();
      ctx.fillStyle='#172019';ctx.font='bold 11px monospace';ctx.textAlign='center';
      ctx.fillText(i===4?'F':i+1,stop.x,stop.y+4);
    }
  }
  ctx.save();ctx.translate(race.x,race.y);ctx.rotate(race.angle);
  ctx.fillStyle='#101410';ctx.fillRect(-15,-3,10,6);ctx.fillRect(7,-3,10,6);
  ctx.strokeStyle='#e6f5df';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(12,0);ctx.stroke();
  ctx.fillStyle='#c4a7f1';ctx.fillRect(-7,-5,12,10);
  ctx.fillStyle='#efbb71';ctx.beginPath();ctx.arc(5,0,4,0,2*Math.PI);ctx.fill();
  ctx.restore();
}
function updateStop(){
  stamps.value=Math.min(race.next,4)+' / 4';
  next.textContent=race.next<4?'Next stop · '+stops[race.next].name:race.next===4?'Finish · Dispatch':'Manifest complete';
}
function finish(won,elapsed){
  running=false;
  held.clear();
  if(won&&(!record||elapsed<record)){
    record=elapsed;
    best.value=record.toFixed(1)+'s';
    try{localStorage.setItem('locklug-soma-best',String(record));}catch{}
  }
  result.textContent=won?'Manifest complete · '+elapsed.toFixed(1)+' seconds':'Time. '+Math.min(race.next,4)+' of 4 stamps collected.';
  startButton.textContent='Ride again';
  card.hidden=false;
  startButton.focus();
}
function tick(now){
  if(!running)return;
  const elapsed=(now-start)/1000;
  clock.value=Math.max(0,30-elapsed).toFixed(1);
  if(elapsed>=30){finish(false,30);return;}
  const previous=race.next;
  advance(race,held.values(),Math.min(.04,(now-last)/1000));last=now;
  if(previous!==race.next)updateStop();
  draw();
  if(race.next===stops.length)finish(true,elapsed);
  else requestAnimationFrame(tick);
}
startButton.onclick=()=>{
  race=freshRace();held.clear();running=true;card.hidden=true;
  start=last=performance.now();clock.value='30.0';updateStop();draw();
  canvas.focus({preventScroll:true});requestAnimationFrame(tick);
};
document.addEventListener('keydown',event=>{
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  if(!running||!keys[key])return;
  event.preventDefault();held.set(key,keys[key]);
});
document.addEventListener('keyup',event=>held.delete(event.key.length===1?event.key.toLowerCase():event.key));
window.addEventListener('blur',()=>held.clear());
for(const button of document.querySelectorAll('[data-dir]')){
  button.onpointerdown=event=>{
    if(!running)return;
    event.preventDefault();button.setPointerCapture(event.pointerId);held.set(event.pointerId,button.dataset.dir);
  };
  button.onlostpointercapture=event=>held.delete(event.pointerId);
}
draw();
