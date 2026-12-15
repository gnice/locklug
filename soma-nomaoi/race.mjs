const duration=15;
const turns=[
  {at:2.2,side:-1,name:'Print Shop'},
  {at:5.3,side:1,name:'Loading Dock'},
  {at:8.5,side:1,name:'Rail Yard'},
  {at:11.7,side:-1,name:'Dispatch'},
];
const keys={ArrowLeft:-1,ArrowRight:1,a:-1,d:1,A:-1,D:1};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const initialRace=()=>({elapsed:0,stamp:0,turn:0,lane:0,lean:0,corner:0,feedback:null});
function resolveTurn(race,side,elapsed){
  const turn=turns[race.turn];
  if(!turn||elapsed<turn.at||elapsed>=turn.at+1.35)return;
  const success=side===turn.side;
  if(success){race.stamp++;race.corner=side;}
  race.feedback={line:success?turn.name+' stamped':'Missed '+turn.name,success,until:elapsed+.8};
  race.turn++;
}
function advance(race,elapsed,seconds,side){
  race.elapsed=elapsed;
  const turn=turns[race.turn];
  if(turn&&elapsed>=turn.at+1.35){
    race.feedback={line:'Missed '+turn.name,success:false,until:elapsed+.8};
    race.turn++;
  }
  race.lane=clamp(race.lane+side*seconds*1.35,-.85,.85);
  race.lean+=(side-race.lean)*(1-Math.exp(-seconds*9));
  race.corner*=Math.exp(-seconds*2.35);
}

const canvas=document.querySelector('#course'),ctx=canvas.getContext('2d');
const clock=document.querySelector('#clock'),stamps=document.querySelector('#stamps'),best=document.querySelector('#best');
const cue=document.querySelector('#turn-cue'),next=document.querySelector('#next');
const startButton=document.querySelector('#start'),card=document.querySelector('#race-card'),result=document.querySelector('#result');
const pads=[...document.querySelectorAll('[data-dir]')],held=new Map();
let race=initialRace(),start=0,last=0,running=false,record=0;
try{record=Number(localStorage.getItem('locklug-soma-best-turns'))||0;}catch{}
if(record)best.value=record+' / 4';

function polygon(points,fill){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function line(points,color,width){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
}
function draw(){
  const {elapsed,lane,lean,corner}=race;
  const horizon=183+Math.sin(elapsed*13)*1.8,travel=elapsed*21;
  const sky=ctx.createLinearGradient(0,0,0,350);
  sky.addColorStop(0,'#161a28');sky.addColorStop(1,'#687173');
  ctx.fillStyle=sky;ctx.fillRect(0,0,640,480);
  ctx.fillStyle='#e2c798';ctx.beginPath();ctx.arc(510,76,19,0,Math.PI*2);ctx.fill();
  for(let i=0;i<22;i++){
    const h=16+(i*73)%62;
    ctx.fillStyle=i%2?'#252d3e':'#333b49';ctx.fillRect(i*32,horizon-h,30,h);
  }
  const edge=(distance,side,bias=0)=>{
    const size=310/distance;
    return [320+corner*100*(1-Math.min(1,size/78))+(side*(3+bias)-lane*1.75)*size,horizon+size*3.25];
  };
  const n=-Math.floor(travel/5),shift=travel%5;
  for(let row=26;row>=0;row--){
    const far=(row+1)*5+1.9-shift,near=Math.max(.95,row*5+1.9-shift);
    if(far<=near)continue;
    const left=edge(near,-1),right=edge(near,1),farLeft=edge(far,-1),farRight=edge(far,1);
    const odd=(row+n)%2===0;
    polygon([farLeft,farRight,right,left],odd?'#303235':'#2b2d31');
    for(const side of [-1,1]){
      const inner=edge(near,side,.08),outer=edge(near,side,.85);
      const outerFar=edge(far,side,.85),innerFar=edge(far,side,.08);
      polygon([innerFar,outerFar,outer,inner],odd?'#4a4849':'#424145');
      const base=edge(near,side,.90),back=edge(far,side,.90);
      const h=5+((row+n+140)*13%5)*.48;
      const roof=[base[0],base[1]-h*310/near],rearRoof=[back[0],back[1]-h*310/far];
      polygon([rearRoof,roof,base,back],odd?(side===1?'#433e49':'#343b49'):(side===1?'#373745':'#293443'));
      if(odd&&row>0){
        const lamp=[(base[0]+back[0])/2,(base[1]+back[1])/2-1000/far];
        const glow=ctx.createRadialGradient(lamp[0],lamp[1],0,lamp[0],lamp[1],Math.max(3,290/far));
        glow.addColorStop(0,'#ffd18acc');glow.addColorStop(1,'#ffc36b00');
        ctx.fillStyle=glow;const reach=290/far;
        ctx.fillRect(lamp[0]-reach,lamp[1]-reach,2*reach,2*reach);
        line([lamp,[lamp[0]+Math.max(2,120/far),lamp[1]]],'#e8bd7d',Math.max(1,55/far));
      }
    }
    if(odd){
      const a=edge(near,0),b=edge(far,0);
      line([a,b],'#c3b29270',Math.max(1,8/near));
    }
  }
  const nextTurn=turns[race.turn];
  if(nextTurn&&elapsed>nextTurn.at-.65&&elapsed<nextTurn.at+1.35){
    const flash=elapsed>=nextTurn.at;
    const x=320+nextTurn.side*63,y=horizon+35;
    ctx.save();ctx.translate(x,y);ctx.scale(nextTurn.side,1);
    line([[-16,0],[15,0],[5,-10],[15,0],[5,10]],flash?'#c6f37a':'#a4be85',flash?5:3);
    ctx.restore();
  }
  // The close cockpit stays in view as the alley moves beneath it.
  const bob=Math.sin(elapsed*13)*4;
  ctx.save();ctx.translate(320+lean*17,417+bob);ctx.rotate(lean*.105+corner*.09);
  const stroke=[[-160,-10],[-108,-12],[-70,4],[-19,8],[19,8],[70,4],[108,-12],[160,-10]];
  line(stroke,'#11171b',17);line(stroke,'#87949a',10);line(stroke,'#bdc7c6',2);
  line([[0,9],[0,45]],'#354344',14);
  for(const side of [-1,1]){
    const x=side*141;
    line([[side*116,-11],[side*175,-10]],'#232624',17);
    line([[x,-13],[side*185,69]],'#171d23',33);
    line([[side*135,-13],[side*155,7]],'#a47b66',15);
    line([[side*138,-15],[side*149,-7]],'#c79c82',4);
    const foot=side*Math.sin(elapsed*13);
    polygon([[side*33,53+foot*12],[side*56,49+foot*12],[side*62,83],[side*31,83]],'#272c39');
  }
  polygon([[-29,57],[28,57],[42,92],[-42,92]],'#796c94');
  line([[-26,61],[25,61]],'#d1bedf',2);
  ctx.restore();
}
function displayRace(){
  clock.value=(Math.max(0,duration-race.elapsed)).toFixed(1);
  stamps.value=race.stamp+' / 4';
  const turn=turns[race.turn];
  const active=turn&&race.elapsed>=turn.at;
  const feedback=race.feedback&&race.elapsed<race.feedback.until?race.feedback:null;
  const label=active?(turn.side<0?'← LEFT':'RIGHT →'):feedback?.line??'';
  if(cue.textContent!==label)cue.textContent=label;
  cue.hidden=!label;
  cue.style.color=feedback&&!feedback.success&&!active?'#ffb69a':'#c6f37a';
  next.textContent=turn?'Next · '+turn.name:'Sprint to Dispatch';
  for(const button of pads)button.toggleAttribute('data-active',Boolean(active)&&(button.dataset.dir==='left'?-1:1)===turn.side);
}
function finish(){
  running=false;held.clear();cue.hidden=true;
  for(const button of pads)button.removeAttribute('data-active');
  if(race.stamp>record){
    record=race.stamp;best.value=record+' / 4';
    try{localStorage.setItem('locklug-soma-best-turns',String(record));}catch{}
  }
  result.textContent=race.stamp===4?'Clean run · 4 / 4 turns':race.stamp+' / 4 turns made';
  next.textContent='Back at Dispatch.';
  startButton.textContent='Ride again';card.hidden=false;startButton.focus();
}
function tick(now){
  if(!running)return;
  const elapsed=Math.min(duration,(now-start)/1000);
  const steering=clamp([...new Set(held.values())].reduce((sum,value)=>sum+value,0),-1,1);
  advance(race,elapsed,Math.min(.045,(now-last)/1000),steering);last=now;
  displayRace();draw();
  if(elapsed>=duration)finish();
  else requestAnimationFrame(tick);
}
function press(id,side){
  if(!running||held.has(id))return;
  held.set(id,side);
  resolveTurn(race,side,(performance.now()-start)/1000);
}
startButton.onclick=()=>{
  race=initialRace();held.clear();running=true;card.hidden=true;
  start=last=performance.now();displayRace();draw();
  canvas.focus({preventScroll:true});requestAnimationFrame(tick);
};
document.addEventListener('keydown',event=>{
  if(!running||!keys[event.key])return;
  event.preventDefault();press(event.code,keys[event.key]);
});
document.addEventListener('keyup',event=>held.delete(event.code));
window.addEventListener('blur',()=>held.clear());
for(const button of pads){
  button.onpointerdown=event=>{
    if(!running)return;
    event.preventDefault();button.setPointerCapture(event.pointerId);
    press(event.pointerId,button.dataset.dir==='left'?-1:1);
  };
  button.onlostpointercapture=event=>held.delete(event.pointerId);
}
draw();
