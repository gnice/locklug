import {clamp01,ease,exchangeAt,crossing,duration,ground,clearance} from './exchange.mjs?v=1';

// Animation keys in seconds. Each ground contact has a compression and
// toe-off key. The airborne keys arc the trailing shoe around the saddle.
export const keys=[0,.13,.26,.38,.495,
  ...Array.from({length:7},(_,i)=>[.56+i*.26,.63+i*.26,.73+i*.26]).flat(),
  2.38,2.445,2.47,2.57,2.67,2.78,2.88,2.96,duration];
const mix=(a,b,u)=>a+(b-a)*u;
const blend=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,u)=>a.map(v=>v*u);
const length=a=>Math.hypot(...a);
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
function between(a,b,l1,l2,pole){
  const v=sub(b,a),d=length(v),axis=mul(v,1/d);
  const toward=(d*d+l1*l1-l2*l2)/(2*d);
  const normal=sub(pole,mul(axis,dot(axis,pole)));
  return add(add(a,mul(axis,toward)),mul(normal,Math.sqrt(Math.max(0,l1*l1-toward*toward))/length(normal)));
}
function sample(rows,t){
  let i=1;
  while(i<rows.length-1&&rows[i][0]<t)i++;
  const a=rows[i-1],b=rows[i];
  return blend(a.slice(1),b.slice(1),clamp01((t-a[0])/(b[0]-a[0])));
}
// Shoe position at the ball of the foot, relative to the moving bottom
// bracket. During support the world-space contact stays fixed.
function stride(t,side){
  const first=side<0?.56:.82,cycle=.52;
  const plant=first+cycle*Math.floor((t-first+.065)/cycle);
  const phase=t-plant,air=clamp01((phase-.065)/.39);
  const u=ease(0,1,air),swing=Math.sin(Math.PI*air);
  const reach=mix(crossing(plant).distance,crossing(plant+cycle).distance,u)-crossing(t).distance;
  const drive=1-.66*ease(1.25,1.6,t)+.56*ease(1.87,2.36,t);
  const pitch=-.92*swing*(1-air)*drive;
  return [reach*1000+55-190*swing*drive,-268+swing*(195+110*Math.cos(Math.PI*air))*drive,side*107,pitch];
}
function shoePose(s,t,hip){
  const side=s.side,run=stride(t,side);
  const a=s.sole[0],b=s.sole[1],end=[...a,Math.atan2(b[1]-a[1],b[0]-a[0])];
  let shoe=run;
  if(t<.495){
    shoe=sample(side===1?[
      [0,...end],[.13,75,140,185,-.52],[.26,-383,405,286,-.87],
      [.38,-635,395,64,-.79],[.495,...stride(.495,side)]
    ]:[
      [0,...end],[.13,-106,-60,-182,-.28],[.26,-114,-130,-193,-.27],
      [.38,42,-145,-126,-.28],[.495,...stride(.495,side)]
    ],t);
  }
  if(t>2.445){
    shoe=sample(side===1?[
      [2.445,...stride(2.445,side)],[2.47,-241,-175,109,-.45],[2.57,-532,398,220,-.96],
      [2.67,-505,624,385,-.87],[2.78,-160,407,285,-.65],[2.88,120,110,163,-.21],
      [2.96,...end]
    ]:[
      [2.445,...stride(2.445,side)],[2.47,-106,-157,-115,-.3],[2.57,-235,-63,-126,-.48],
      [2.67,-236,48,-145,-.48],[2.78,-194,19,-124,-.42],[2.88,...end]
    ],t);
  }
  const [x,y,z,pitch]=shoe,sole=[x,y,z+hip[2]],c=Math.cos(pitch),sn=Math.sin(pitch);
  const ankle=add(sole,[-116*c-80*sn,-116*sn+80*c,0]);
  return {ankle,sole:[sole,add(sole,[180*c,180*sn,0])],pitch};
}
function handle(s,angle,dx){
  const c=Math.cos(angle),sn=Math.sin(angle);
  function rotate([x,y,z]){return [x+dx,(y+ground)*c-z*sn-ground+clearance(angle),(y+ground)*sn+z*c]}
  return {gripCenter:rotate(s.gripCenter),wrist:rotate(s.wrist),gripAxis:[0,-sn,c]};
}
export function vaultPose(base,t){
  if(t===0||t===duration)return base;
  const {distance,nextX,nextRoll,oldRoll,oldX}=exchangeAt(t);
  const stridePhase=Math.PI*(t-.56)/.26;
  const bob=32*Math.sin(stridePhase)**2;
  const [x,y,z,lean]=sample([
    [0,-191,810,0,.88],[.13,-78,887,-72,.96],[.26,-67,914,-235,.86],
    [.38,-89,814,-448,.66],[.56,-65,595,-603,.38],[.74,-40,620,-668,.32],
    [1.30,-40,607,-690,.34],[1.47,-55,556,-695,.72],[1.64,-105,396,-689,1.64],
    [1.76,-90,386,-642,1.68],[1.93,-45,487,-553,1.22],[2.12,-40,601,-452,.64],
    [2.31,-48,614,-414,.62],[2.38,-48,557,-393,.75],[2.47,-65,707,-348,.89],
    [2.57,-90,903,-282,1.20],[2.67,-121,1002,-165,1.30],[2.78,-145,962,-57,1.18],
    [2.88,-170,847,-8,.93],[2.96,-191,785,0,.89],[duration,-191,810,0,.88]
  ],t);
  const run=ease(.38,.60,t)*(1-ease(1.32,1.61,t));
  // Stay outside the rear wheel and saddle until the bar is up.
  const stepAside=470*ease(.89,1.44,t)*(1-ease(1.77,2.16,t));
  const hip=[x,y+bob*run,z-stepAside],feet=base.sides.map(s=>shoePose(s,t,hip));
  // Lower the pelvis over a supporting leg rather than stretching the shin.
  base.sides.forEach((s,i)=>{
    const [dx,,dz]=sub(feet[i].ankle,add(hip,[0,0,s.hip[2]]));
    hip[1]=Math.min(hip[1],feet[i].ankle[1]+Math.sqrt(Math.max(0,(s.thighLength+s.shinLength-4)**2-dx*dx-dz*dz)));
  });
  const forward=Math.sin(lean),up=Math.cos(lean);
  const shoulder=add(hip,[478*forward,478*up,stepAside*.48+62*ease(1.43,1.65,t)*(1-ease(2.06,2.43,t))+228*ease(1.82,2.12,t)*(1-ease(2.34,2.74,t))]);
  const neck=add(shoulder,[90*forward,90*up,0]),head=add(neck,[66+37*up,72+60*up,0]);
  const sides=base.sides.map((s,i)=>{
    const side=s.side,leg=add(hip,[0,0,s.hip[2]]);
    const knee=between(leg,feet[i].ankle,s.thighLength,s.shinLength,[1,0,side*.22]);
    const swing=side*Math.cos(stridePhase);
    const arm=add(shoulder,[42*run*swing,0,s.shoulder[2]]);
    const placed=t<.35?handle(s,oldRoll,1000*(oldX-distance)):handle(s,nextRoll,1000*(nextX-distance));
    const reach=t<.35?1-ease(.13,side<0?.33:.26,t):ease(side>0?1.37:1.74,side>0?1.64:2.05,t);
    const free=add(arm,[90+305*swing,-361+96*swing,side*65]);
    const aim=blend(free,placed.wrist,reach);
    const upper=length(sub(s.shoulder,s.elbow)),lower=length(sub(s.wrist,s.elbow));
    const wrist=add(arm,mul(sub(aim,arm),Math.min(1,(upper+lower-2)/length(sub(aim,arm)))));
    const elbow=between(arm,wrist,upper,lower,[-1,-.66,.49*side]);
    const gripping=reach===1&&length(sub(wrist,aim))<3;
    return {...s,...feet[i],hip:leg,knee,shoulder:arm,elbow,wrist,
      gripCenter:gripping?placed.gripCenter:null,gripAxis:gripping?placed.gripAxis:null};
  });
  return {...base,hip,shoulder,neck,head,sides};
}
