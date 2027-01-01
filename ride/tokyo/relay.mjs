import {duration,runSpeed,crossing,ease,pickup} from './exchange.mjs?v=1';
// Arc length in metres, heading clockwise from north, time in seconds.
export const legs=[
  {name:'Lantern Row',jp:'提灯横丁',bike:'Fixed gear',color:'#ff4266',speed:12,thrust:4.8,steer:3.25,ratio:.88,end:270},
  {name:'Metro Line 02',jp:'地下鉄',bike:'Mini velo',color:'#46f8ff',speed:11,thrust:6.6,steer:4.5,ratio:1.02,end:540},
  {name:'Skyline Express',jp:'首都高速',bike:'Aero pursuit',color:'#ffbc41',speed:15.2,thrust:3.7,steer:2.85,ratio:.74,end:900}
];
export const finish=legs.at(-1).end;
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const beats=[
// distance, barrier position, boost ribbon position, cargo type (default cones)
 [39,-.35,1.1,'tea'],[78,1.08,-.6,'sake'],[111,.13,-1.24],[146,-1,.7,'fish'],[188,.84,-.92,'tea'],[225,-.81,1],
 [303,-.52,1,'sake'],[330,1.08,-.66],[353,-.94,.84,'fish'],[378,-.73,.92],[401,.62,-1.1,'tea'],[424,1.08,-.7],[452,-.68,.96,'sake'],[483,.58,-1.1],
 [577,.07,-1.84,'fish'],[615,-1.75,1.45],[662,-.38,1.92,'sake'],[706,1.54,-1.26],[757,.21,-1.92,'tea'],[798,-1.45,1.38],[833,-.6,1.94,'fish'],[872,1.15,-1.62]
];
// Course stations are measured in plan view. The bridges begin at
// storefront boundaries and meet the level streets with zero grade.
export const drops=[
  {start:63,end:159,fall:32,name:'Neon Fall'},
  {start:363,end:447,fall:31,name:'Tunnel Dive'},
  {start:627,end:807,fall:76,name:'Impossible Edge'}
];
export function height(d){
  let y=0;
  for(const {start,end,fall} of drops){
    if(d<=start)break;
    const t=Math.min(1,(d-start)/(end-start));
    y-=fall*t*t*(3-2*t);
  }
  return y;
}
export function grade(d){
  for(const {start,end,fall} of drops)if(d>start&&d<end){
    const t=(d-start)/(end-start);
    return -6*fall*t*(1-t)/(end-start);
  }
  return 0;
}
export function exposure(d){
  for(const {start,end} of drops)if(d>start-3&&d<end+3){
    const u=Math.min(1,(d-start+3)/18,(end+3-d)/20);
    return u*u*(3-2*u);
  }
  return 0;
}
// One continuous centreline. Keep the two platforms level and straight
// through the running exchanges. Tighter reversals suit the short wheelbase.
const road=[
  [0,0],[44,0],[68,.87],[93,.87],[112,-.31],[140,-.31],[166,-1.05],[186,-1.05],[218,0],
  [327,0],[345,-.92],[353,-.92],[379,.71],[387,.71],[408,-.61],[419,-.61],
  [444,.94],[455,.94],[478,0],
  [562,0],[620,.82],[643,.82],[714,-.78],[752,-.78],[817,.56],[829,.56],[878,0],[970,0]
];
export function districtAt(d){
  return d<legs[0].end?0:d<legs[1].end?1:2;
}
// Only the first bridge and final expressway open onto the city.
export function skyline(d){
  if(d<legs[0].end)return exposure(d);
  return ease(legs[1].end-3,legs[1].end+14,d);
}
function heading(d){
  const i=road.findIndex(([s])=>s>d);
  if(i<1)return 0;
  const [a,u]=road[i-1],[b,v]=road[i],t=(d-a)/(b-a);
  return u+(v-u)*t*t*(3-2*t);
}
const path=[[0,0]];
for(let j=0;j<970;j++){
  const a=heading(j+.5),[x,z]=path[j];
  path.push([x+Math.sin(a),z-Math.cos(a)]);
}
export function point(d,lane=0){
  d=clamp(d,-50,969);
  const n=Math.max(0,Math.floor(d)),t=d-n,[x,z]=path[n],[u,v]=path[n+1],yaw=heading(d);
  return {x:x+(u-x)*t+Math.cos(yaw)*lane,y:height(d),z:z+(v-z)*t+Math.sin(yaw)*lane,yaw};
}
export function width(d){
  const street=2.73+.27*Math.sin(d*.085)-.23*Math.cos(d*.14)+.22*Math.cos(d*.03);
  const platform=ease(252,267,d);
  const bore=ease(315,342,d)*(1-ease(466,489,d));
  const deck=ease(540,569,d);
  return street+(2.95-street)*platform-.71*bore+deck*(1.18+.29*Math.cos(.038*d));
}
export const splitTime=t=>Math.floor(Math.round(t*100)/6000)+':'+(Math.round(t*100)%6000/100).toFixed(2).padStart(5,'0');
export function spawn(){
  return {d:0,travel:0,v:0,lane:0,side:0,lean:0,energy:1,stroke:0,slide:0,charge:0,skidding:false,skids:0,rolling:0,leg:0,beat:0,hits:0,boosts:0,boost:0,hit:0,elapsed:0,splits:[],phase:'ready',wait:0};
}
function resetSlide(p){
  p.charge=0;p.skidding=false;
}
export const bend=d=>(heading(d+3)-heading(d-3))/6;
export function step(p,k,dt){
  if(p.phase==='done'||p.phase==='ready')return;
  if(p.phase==='count'){
    p.wait-=dt;
    if(p.wait<=0){p.phase='ride';return 'go'}
    return;
  }
  p.elapsed+=dt;
  if(p.phase==='swap'){
    p.wait=Math.max(0,p.wait-dt);
    const {distance,speed}=crossing(duration-p.wait);
    const d=legs[p.leg].end+distance;
    p.travel+=d-p.d;
    p.d=d;p.v=speed;
    if(p.wait<=1e-8){
      p.leg++;p.phase='ride';p.energy=1;p.stroke=p.lane=0;p.wait=0;
      p.rolling=distance-pickup;p.hubOffset=p.travel-p.rolling;
      return 'changed';
    }
    return;
  }
  const bike=legs[p.leg],sprint=!k.skid&&k.sprint&&!k.brake&&p.energy>.001;
  p.energy=clamp(p.energy+dt*(sprint?-.225:k.sprint?0:.071),0,1);
  p.hit=Math.max(0,p.hit-dt);p.boost=Math.max(0,p.boost-dt);
  const speed=bike.speed+(p.boost?5:0)+(sprint?3.7:0);
  const drive=(k.gas||sprint||p.boost)?bike.thrust*(sprint||p.boost?1.55:1)*(1-(p.v/speed)**2):-.82-.019*p.v*p.v;
  // Gravity acts along the road. Keep brake authority on the steepest ramp.
  const slope=grade(p.d),horizontal=1/Math.hypot(1,slope);
  const gravity=-9.81*slope*horizontal;
  p.v=clamp(p.v+dt*((k.brake?-11:drive)+gravity),0,23);
  const curve=bend(p.d);
  // Lock the back wheel. Countersteer is deliberately slower while it slides.
  const slip=clamp(curve*19+k.turn*.78,-1,1);
  const gap=bike.end-p.d,approach=p.leg<legs.length-1&&gap<14;
  const locked=!approach&&!!k.skid&&!k.brake&&p.v>5&&!p.hit&&Math.abs(slip)>.08;
  let reward;
  if(locked){
    p.skidding=true;
    p.charge=Math.min(1,p.charge+dt*Math.abs(slip)*1.62);
    p.v-=dt*1.9;
  }else if(p.skidding){
    if(!k.skid&&!k.brake&&p.charge>=.46&&p.v>5){
      p.v+=p.charge*2.6;p.boost=1+p.charge;p.skids++;reward='exit';
    }
    resetSlide(p);
  }
  p.slide+=((locked?slip:0)-p.slide)*(1-Math.exp(-dt*(locked?6:9)));
  const lateral=(approach?0:k.turn)*bike.steer*(locked?.63:1)*Math.min(1,p.v/2)-curve*p.v*p.v*(locked?.13:.09);
  p.side+=(lateral-p.side)*(1-Math.exp(-dt*(locked?4:12)));
  const lean=clamp(curve*p.v*p.v/16+p.side*.095+p.slide*.21,-.61,.61);
  p.lean+=(lean-p.lean)*(1-Math.exp(-dt*6));
  // Brake into the chute progressively, letting go of steering only
  // inside the unobstructed run-in. Never accelerate a braking player.
  if(approach){
    p.v=Math.min(p.v,Math.sqrt(runSpeed**2+gap*20));
    const free=Math.exp(-dt*15);
    p.side*=free;p.lean*=free;p.slide*=free;
    resetSlide(p);p.boost=0;reward=undefined;
  }
  const delta=Math.min(p.v*dt*horizontal,bike.end-p.d);
  p.d=Math.min(p.d+delta,bike.end);
  p.travel+=delta/horizontal;
  if(!locked)p.rolling+=delta/horizontal;
  if(!locked&&(!p.leg||k.gas||sprint))p.stroke+=delta*bike.ratio/horizontal;
  const limit=width(p.d)-.71;
  if(approach){
    // Distance-based alignment is independent of the fixed tick rate.
    p.lane*=gap>0?ease(0,14,gap-delta)/ease(0,14,gap):0;
  }else p.lane+=p.side*dt;
  if(Math.abs(p.lane)>limit){
    resetSlide(p);p.lane=clamp(p.lane,-limit,limit);p.v*=Math.exp(-dt*1.9);p.boost=0;p.side=0;reward=undefined;
  }
  const beat=beats[p.beat];
  if(beat&&p.d>=beat[0]){
    p.beat++;
    if(Math.abs(p.lane-beat[1])<.65){
      resetSlide(p);p.v*=.32;p.hit=.48;p.hits++;p.boost=0;return 'hit';
    }
    if(Math.abs(p.lane-beat[2])<.61){
      p.energy=Math.min(1,p.energy+.22);p.v+=1.8;p.boost=1.6;p.boosts++;return 'boost';
    }
  }
  if(p.d>=bike.end){
    resetSlide(p);p.slide=0;p.splits.push(p.elapsed);p.side=p.lean=p.boost=0;
    if(p.leg===legs.length-1){p.v=0;p.phase='done';return 'done'}
    p.lane=0;p.phase='swap';p.wait=duration;return 'swap';
  }
  return reward;
}
