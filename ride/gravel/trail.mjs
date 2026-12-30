// Distances are metres along the centreline. Rendering, contact and
// steering sample the same surface, including the outside of each berm.
export const finish=1200;
export const sectors=['Cathedral Grove','Fern Canyon','Sunset Ridge'];
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=t=>t*t*(3-2*t);
const turns=[[0,0],[12,0],[50,.78],[99,-.68],[139,.42],[168,.42],[225,-1.06],[289,.88],[325,.88],[382,-.94],[433,.25],[468,.25],[521,1.07],[582,-1],[611,-1],[661,.46],[703,.46],[762,-1.12],[831,.99],[870,.99],[920,-.33],[963,-.33],[1004,.77],[1069,-1.03],[1129,.25],[1180,0],[1400,0]];
function heading(d){
  if(d<=0)return 0;
  for(let i=1;i<turns.length;i++){
    const [b,v]=turns[i];
    if(d<=b){const [a,u]=turns[i-1];return u+(v-u)*smooth((d-a)/(b-a))}
  }
  return 0;
}
const path=[[0,0]];
for(let i=0;i<1400;i++){
  const a=heading(i+.5),[x,z]=path[i];
  path.push([x+Math.sin(a),z-Math.cos(a)]);
}
export function point(d,lane=0){
  if(d<=0)return {x:lane,z:-d,yaw:0};
  const i=Math.floor(d),f=d-i,[x,z]=path[i],[u,v]=path[i+1],yaw=heading(d);
  return {x:x+(u-x)*f+Math.cos(yaw)*lane,z:z+(v-z)*f+Math.sin(yaw)*lane,yaw};
}
export const bend=d=>(heading(d+4)-heading(d-4))/8;
// Centreline distances and vertical drop in metres. Ease both ends so
// the crest and compression at the run-out are continuous in pitch.
export const descents=[
  {start:45,end:135,drop:24,name:'Skyfall'},
  {start:452,end:588,drop:44,name:'Hanging City'},
  {start:851,end:1060,drop:66,name:'Infinity Ridge'}
];
const ramp=t=>smooth(clamp(t,0,1));
export function exposed(d){
  for(const {start,end} of descents)if(d>start-16&&d<end+12)
    return ramp((d-start+16)/23)*ramp((end+12-d)/24);
  return 0;
}
export const width=d=>2.63+.21*Math.sin(d*.063)+.19*Math.cos(d*.036)-.57*exposed(d);
export const jumps=[62,148,309,446,595,680,851,944,1091,1161];
export const mud=[[97,-.82,1.58],[202,1,1.69],[256,-.47,1.42],[360,.86,1.65],[418,-1,1.53],[488,.77,1.58],[553,-.81,1.6],[635,.81,1.68],[727,-.96,1.51],[791,.6,1.71],[884,-.34,1.34],[980,-.98,1.54],[1042,.83,1.61],[1135,-.72,1.5]];
// d, lateral position, kind, half-width, clearance
export const hazards=[
 [35,-.85,'rock'],[117,.61,'log'],[179,-.1,'rock'],[237,-.65,'log'],[282,.57,'rock'],[335,-.4,'rock'],[386,.3,'log'],
 [466,-.53,'rock'],[511,.95,'log'],[538,-.7,'rock'],[575,.23,'log'],[617,.83,'rock'],[661,-.65,'rock'],[704,.35,'log'],
 [749,-.63,'rock'],[772,.37,'log'],[818,1,'rock'],[908,.5,'log'],[1007,-.72,'rock'],[1062,-.54,'log'],[1114,.9,'rock'],[1182,-.37,'log']
].map(([d,l,kind])=>[d,l,kind,kind==='rock'?.59:1.06,kind==='rock'?.54:.34]);
export function hills(d){
  let h=3.7*Math.cos((d-5)*.032)+2.35*Math.sin(d*.052)-.027*d+.37*Math.cos(d*.105);
  for(const {start,end,drop} of descents){
    if(d<=start)break;
    h-=drop*ramp((d-start)/(end-start));
  }
  return h;
}
export function surface(d,x=0){
  let y=hills(d);
  const outer=Math.max(0,-x*Math.sign(bend(d)));
  y+=Math.min(1,Math.abs(bend(d))*24)*(.175*outer*outer-.1*x*Math.sign(bend(d)));
  for(const j of jumps){
    const t=d-j;
    if(t>=-7&&t<=7)y+=t<0?1.16*(1+t/7)**2:1.16*(1-smooth(t/7));
  }
  return y;
}
export const grade=(d,x=0)=>surface(d+.5,x)-surface(d-.5,x);
export function spawn(){
  return {phase:'ready',wait:3,d:0,v:0,lane:0,side:0,lean:0,stroke:0,elapsed:0,energy:1,
    y:surface(0),vy:0,air:false,airTime:0,flight:0,land:0,pitch:0,hopHeld:false,hops:0,
    slip:0,drift:0,rolling:0,impact:0,compression:0,spring:0,landings:0,
    mud:0,hit:0,hits:0,clears:0,barrier:0,lip:0,splits:[],bank:0};
}
export function step(p,k,dt){
  if(p.phase==='count'){
    p.wait-=dt;
    if(p.wait<=0){p.phase='ride';return 'go'}
    return;
  }
  if(p.phase!=='ride')return;
  let event;
  p.elapsed+=dt;
  p.hit=Math.max(0,p.hit-dt);p.land=Math.max(0,p.land-dt);
  const curve=bend(p.d),slope=grade(p.d,p.lane);
  p.mud=0;
  if(!p.air)for(const [d,x,w] of mud){
    if(Math.abs(d-p.d)<6)p.mud=Math.max(p.mud,clamp((1-((p.d-d)/5.6)**2-((p.lane-x)/w)**2)*4,0,1));
  }
  const onBank=!p.air&&p.lane*Math.sign(curve)<-.73&&Math.abs(curve)>.019;
  p.bank=clamp(p.bank+dt*(onBank?4:-2.5),0,1);
  const sprint=k.sprint&&p.energy>0&&!k.brake&&!p.air;
  p.energy=clamp(p.energy+dt*(sprint?-.25:.083),0,1);
  const target=12.6+4.7*Number(sprint)+p.bank*2.6;
  // Straight braking sheds speed quickly. A turned, locked rear wheel
  // tracks wide while the front tyre still steers into the corner.
  const speedFactor=clamp((p.v-2)/6,0,1);
  const locking=k.brake&&!p.air;
  const bite=clamp(k.turn+curve*p.v*.94,-1,1);
  p.slip+=((locking?speedFactor:0)-p.slip)*(1-Math.exp(-dt*(locking?12:8)));
  const yaw=locking?bite*speedFactor*(.38+p.mud*.12):0;
  p.drift+=(yaw-p.drift)*(1-Math.exp(-dt*(p.air?3:locking?8:6)));
  // Rolling resistance drops as the bike slows, so coasting into an
  // uphill mud patch cannot strand the rider after a collision.
  const drive=k.brake?-13+6.8*p.slip*Math.abs(bite):(sprint?7.4:5.35)*(1-(p.v/target)**2)-
    Math.min(4.1,10.6*slope)-p.mud*7.2*Math.min(1,p.v/11);
  if(!p.air)p.v=clamp(p.v+dt*drive,0,22);
  const side=(k.turn*4.35-curve*p.v*p.v*.073-p.drift*p.v*.39)*Math.min(1,p.v/2);
  p.side+=(side-p.side)*(1-Math.exp(-dt*(p.air?1.6:p.slip>.25?3.7:p.mud?4.7:11)));
  const tilt=clamp(curve*p.v*p.v*.055+p.side*.084+p.drift*.34,-.6,.6);
  p.lean+=(tilt-p.lean)*(1-Math.exp(-dt*7));
  const old=p.d,ds=p.v*dt;
  p.rolling+=ds*(1-p.slip);
  p.d=Math.min(finish,p.d+ds);
  const limit=width(p.d)-.34;
  p.lane+=p.side*dt;
  if(Math.abs(p.lane)>limit){
    p.lane=clamp(p.lane,-limit,limit);p.side=0;
    if(!p.air)p.v*=Math.exp(-dt*1.45);
  }
  const floor=surface(p.d,p.lane);
  const takeoff=p.d>=jumps[p.lip];
  if(takeoff)p.lip++;
  if(!p.air&&!p.hit&&((takeoff&&p.v>5)||(k.hop&&!p.hopHeld&&p.v>2&&p.land<=0))){
    p.air=true;p.hops++;p.flight=0;
    p.vy=(hills(old+.5)-hills(old-.5))*p.v+(takeoff?Math.min(5,p.v*.32):3.68);
    event='jump';
  }
  p.hopHeld=k.hop;
  if(p.air){
    p.y+=p.vy*dt-4.905*dt*dt;p.vy-=9.81*dt;p.airTime+=dt;p.flight+=dt;
    // Measure closing speed relative to the landing slope, including
    // sideways motion across a bank. Never leave a wheel under the trail.
    if(p.y<=floor){
      const bank=(surface(p.d,p.lane+.08)-surface(p.d,p.lane-.08))/.16;
      const closing=(grade(p.d,p.lane)*p.v+bank*p.side-p.vy)/Math.hypot(1,slope,bank);
      p.impact=clamp(closing/8,.09,1.3);
      p.spring=30*p.impact;
      p.landings++;
      p.air=false;p.land=.32;p.vy=0;event='land';
    }
  }
  if(!p.air){
    p.y=floor;
    if(!k.brake)p.stroke+=ds*.84;
  }
  // Damped rider and tyre response. The spring settles independently
  // of the cooldown for a second hop and the tyre contact height.
  p.spring-=(430*p.compression+22*p.spring)*dt;
  p.compression+=p.spring*dt;
  const pitch=p.air?clamp(Math.atan2(p.vy,Math.max(9,p.v))*.86,-.39,.41):Math.atan(grade(p.d,p.lane));
  p.pitch+=(pitch-p.pitch)*(1-Math.exp(-dt*(p.air?7:21)));
  const item=hazards[p.barrier];
  if(item&&p.d>=item[0]){
    p.barrier++;
    if(Math.abs(item[1]-p.lane)<item[3]+.16){
      if(p.y-floor<item[4]){
        p.v*=.38;p.hit=.53;p.hits++;event=item[2];
      }else{
        p.clears++;p.energy=Math.min(1,p.energy+.23);event='clear';
      }
    }
  }
  if(p.d>=(p.splits.length+1)*400){
    p.splits.push(p.elapsed);
    if(p.d===finish){p.phase='done';return 'done'}
    return 'split';
  }
  return event;
}
