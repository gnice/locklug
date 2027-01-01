import {stemFit} from '../ride/stem.mjs';
import {framing,cockpitPose} from '../ride/camera.mjs';
import {riderEye} from '../ride/tokyo/pov.mjs';
import {duration,exchangeAt,exchangeEnd,pickup,roll,exitSpeed} from '../ride/tokyo/exchange.mjs';
import {keys,vaultPose} from '../ride/tokyo/vault.mjs';
import {readFileSync as readPose} from 'node:fs';
import assert from 'node:assert/strict';
import {spawn,step,finish,beats,point,width,splitTime,legs,drops,height,grade,exposure} from '../ride/tokyo/relay.mjs';

for(let d=0;d<=finish;d++){
  const a=point(d),b=point(d+1);
  assert(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-1)<1e-8);
  assert(Math.abs(a.yaw-b.yaw)<.1);
}
for(const [d,c,b] of beats){
  assert(Math.abs(c-b)>1.27);
  assert(Math.abs(b)<width(d)-.71);
}
// Each bike gets one smooth descent with flat approaches and exchanges.
assert.equal(drops.length,legs.length);
for(const [i,{start,end,fall}] of drops.entries()){
  assert((legs[i-1]?.end??0)<start&&start<end&&end<legs[i].end);
  assert.equal(height(start)-height(end),fall);
  for(const d of [start,end,legs[i].end])assert.equal(grade(d),0);
  assert.equal(exposure(legs[i].end),0);
  const mid=(start+end)/2;
  assert.equal(exposure(mid),1);
  for(let d=start+.5;d<end;d++){
    assert(grade(d)<0&&grade(d)>-.65);
    assert(Math.abs(grade(d)-(height(d+.01)-height(d-.01))/.02)<1e-6);
    assert.equal(point(d,1).y,height(d));
  }
  const coast={...spawn(),phase:'ride',d:mid,v:10,leg:i,beat:beats.findIndex(b=>b[0]>mid)};
  const brake={...coast};
  step(coast,{turn:0},1/90);
  step(brake,{turn:0,brake:true},1/90);
  assert(coast.v>10&&brake.v<10);
  assert(coast.travel>coast.d-mid&&coast.rolling===coast.travel);
}
assert.equal(height(finish),-139);
const drive={gas:true,turn:0};
function race(hz,steer){
  const p=spawn(),swaps=[],dt=1/hz;
  assert.equal(step(p,drive,dt),undefined);assert.equal(p.d,0);
  p.phase='count';p.wait=3;
  for(let i=0;i<150*hz&&p.phase!=='done';i++){
    const gap=(beats[p.beat]?.[2]??0)-p.lane;
    const input=steer?{...drive,turn:Math.abs(gap)>.16?Math.sign(gap):0,sprint:p.energy>.22}:drive;
    const old=p.d,event=step(p,input,dt);
    if(event==='swap')swaps.push(p.d);
    else if(p.phase==='swap')assert(p.d>old&&p.v>0&&p.lane===0&&p.wait>=0);
    if(event==='changed'){assert(Math.abs(p.v-exitSpeed)<1e-6);assert.equal(p.energy,1);assert.equal(p.d,legs[p.leg-1].end+exchangeEnd)}
    assert(p.energy>=0&&p.energy<=1);
    assert(p.d>=old&&Math.abs(p.lane)<=width(p.d)-.709);
  }
  assert.deepEqual(swaps,legs.slice(0,-1).map(b=>b.end));
  assert.equal(p.d,finish);assert.equal(p.splits.length,3);
  assert.equal(p.beat,beats.length);
  assert.equal(p.phase,'done');assert.equal(p.leg,2);
  step(p,drive,dt);assert.equal(p.elapsed,p.splits[2]);
  return p;
}
const idle=race(90,false),skilled=race(90,true);
assert.equal(skilled.hits,0);assert.equal(skilled.boosts,beats.length);
assert(idle.hits>0&&skilled.elapsed<idle.elapsed);
assert(Math.abs(race(120,false).elapsed-idle.elapsed)<.25);
assert.equal(splitTime(59.999),'1:00.00');

const driftTurn={...drive,skid:true};
for(const [d,sign] of [[51,1],[100,-1]]){
  const rider={...spawn(),d,v:11,phase:'ride',beat:beats.findIndex(b=>b[0]>d)};
  for(let f=0;f<54;f++)step(rider,driftTurn,1/90);
  assert(rider.skidding&&rider.charge>.46&&rider.slide*sign>.35);
  assert.equal(rider.rolling,0);assert.equal(rider.stroke,0);
  const speed=rider.v;
  assert.equal(step(rider,drive,1/90),'exit');
  assert(rider.v>speed&&rider.boost>0&&rider.skids===1);
  for(let f=0;f<50;f++)step(rider,drive,1/90);
  assert(!rider.skidding&&Math.abs(rider.slide)<.03&&rider.skids===1);
}
const p={...spawn(),v:10,phase:'ride'};
for(let i=0;i<50;i++)step(p,driftTurn,1/90);
assert(!p.skidding&&p.rolling>0);
step(p,{...driftTurn,turn:1},1/90);assert(p.skidding);
step(p,drive,1/90);assert.equal(p.skids,0);
p.lane=width(p.d)-.71;p.side=2;p.charge=1;
step(p,{...driftTurn,turn:1},1/90);assert(!p.skidding&&p.charge===0);
console.log('Tokyo full runs:',splitTime(idle.elapsed),splitTime(skilled.elapsed));

// All sixteen graphics appear on the route, without a projecting sign
// covering another on the same storefront.
const {storefront}=await import('../ride/tokyo/signage.mjs');
const art=new Set();
for(let k=-5;k<finish/6;k++)for(const side of [-1,1]){
  const marks=storefront(k,side);
  assert.deepEqual(marks,storefront(k,side));
  assert(Object.values(marks).filter(v=>v!==null).length<=1);
  for(const [surface,id] of Object.entries(marks)){
    if(id===null)continue;
    assert(k>=0&&Number.isInteger(id)&&id>=0&&id<8);
    art.add((surface==='blade'?'blade':'barLogo')+id);
  }
}
assert.equal(art.size,16);

const {shopAt,festoon}=await import('../ride/tokyo/district.mjs');
const street=[],strings=[];
for(let k=0;k<finish/6;k++){
  for(const side of [-1,1]){
    const address=shopAt(k,side);
    assert.deepEqual(address,shopAt(k,side));
    assert(street.slice(-8).every(s=>s.kind!==address.kind));
    street.push(address);
  }
  const strand=festoon(k);
  if(strand)strings.push(strand);
}
const signs=street.flatMap(s=>[s.wall,s.sign]);
assert.equal(signs.length,600);
assert.equal(signs.filter(s=>s.startsWith('barEspinosa')).length,signs.length/10);
assert.equal(new Set(signs.filter(s=>s.startsWith('barEspinosa'))).size,4);
assert.equal(new Set(street.map(s=>s.kind)).size,16);
assert.equal(new Set(strings.flatMap(s=>s.lamps.map(l=>l.style))).size,16);
assert.equal(new Set(strings.map(s=>JSON.stringify(s))).size,strings.length);
assert(strings.length>=45);
for(const strand of strings){
  assert(strand.lamps.length>=5&&strand.lamps.length<=9);
  for(const l of strand.lamps)assert(4.54-strand.sag-.34-l.drop-.33*l.scale>2);
}

const {passages,shadeAt,fixtureAt}=await import('../ride/tokyo/backstreet.mjs');
for(const [start,end] of passages){
  assert.equal(shadeAt(start),0);
  assert.equal(shadeAt((start+end)/2),1);
  assert.equal(shadeAt(end),0);
  let lights=0;
  for(let k=Math.ceil(start/6);k*6<end;k++)if(fixtureAt(k))lights++;
  assert(lights>=2);
}
for(const {end} of legs)assert.equal(shadeAt(end),0);
for(let d=0;d<=finish;d++){
  assert(Math.abs(shadeAt(d+1)-shadeAt(d))<.14);
  // The road shader can sample three lamps in the active window.
  let count=0;
  for(let k=Math.ceil((d-10)/6);k*6<=d+40;k++)if(fixtureAt(k))count++;
  assert(count<=3);
}

const barriers={};
for(const [beat,[d,lane,,type='cones']] of beats.entries()){
  const leg=legs.findIndex(l=>d<l.end);
  const player={...spawn(),phase:'ride',leg,beat,d:d-.05,lane,v:10};
  assert.equal(step(player,drive,1/90),'hit');
  assert.equal(player.hits,1);
  assert.equal(player.beat,beat+1);
  assert(player.v<4);
  barriers[type]=(barriers[type]||0)+1;
}
assert.deepEqual(barriers,{tea:4,sake:4,fish:4,cones:10});

// A bare-metal Studio bike keeps the relay palette. Match an active
// snapshot to the saved palette before reusing its secondary colours.
const {ridePaint,enamel}=await import('../ride/finish.mjs');
const fade={finish:'tripleFade',base:'#9dff00',middle:'#26d8d0',accent:'#ff60ce',fadeAngle:45};
assert.equal(ridePaint(),null);
assert.equal(ridePaint({...fade,finish:'raw'},'#babfc8'),null);
assert.equal(ridePaint(fade,'#babfc8'),null);
assert.equal(ridePaint({...fade,finish:'unknown'}),null);
assert.equal(ridePaint({...fade,base:'bad'}),null);
assert.deepEqual(ridePaint(fade,'#F0F0F0'),{finish:'solid',base:'#F0F0F0'});
assert.equal(ridePaint({...fade,base:'#babfc8'},'#babfc8').finish,'tripleFade');
assert.deepEqual(ridePaint(fade,'#9DFF00'),ridePaint(fade));
const applied=enamel({defines:{}},ridePaint(fade)).enamelUniforms;
assert.equal(applied.enamelBase.value[0],157/255);
assert.equal(applied.enamelMid.value[2],208/255);
assert.equal(applied.enamelEdge.value[1],96/255);
assert(Math.abs(applied.enamelFade.value[2]-1)<1e-7);
assert.equal(ridePaint({...fade,fadeWidth:0}).fadeWidth,80);
assert.equal(ridePaint({...fade,patternScale:0}).patternScale,40);

const {canals,bankAt,filmDuration,shotAt}=await import('../ride/tokyo/waterfront.mjs');
// A single flat reflection plane spans each reach, including the ends.
for(const bay of canals){
  const a=bay.first*6-3,b=bay.last*6+3;
  for(let d=a;d<b;d+=.5){
    assert.equal(grade(d),0);
    assert.equal(point(d).yaw,point(a).yaw);
    assert.equal(bankAt(Math.floor((d+3)/6)),bay);
  }
  assert(legs.every(l=>l.end<a||l.end>b));
}
for(const portrait of [false,true]){
  for(let i=0;i<filmDuration*60;i++){
    const shot=shotAt(i/60,portrait);
    assert(Object.values(shot).every(Number.isFinite));
    assert(shot.y>0&&shot.d<30&&shot.fov>=40&&shot.fov<80);
    assert(Math.hypot(shot.tx-shot.x,shot.ty-shot.y,shot.td-shot.d)>1);
  }
  assert.deepEqual(shotAt(filmDuration,portrait),shotAt(0,portrait));
}
console.log('Waterfront elevations, exchange clearance and tour cameras passed.');

// A grounded frame waits past each gate. The old bike coasts to rest
// independently, the pickup stays in view and the new wheels roll away.
const road=JSON.parse(readPose(new URL('../ride/road.json',import.meta.url)));
const base=road.frames[0];
assert.equal(road.rear[1]-road.rear[0][1],274);
for(let t=0;t<duration;t+=.01){
  const a=exchangeAt(t),b=exchangeAt(t+.001);
  assert(b.distance>a.distance&&b.nextX>=a.nextX&&b.oldX>=a.oldX);
  assert(Math.abs((b.distance-a.distance)/.001-a.speed)<.01);
  if(t<1.64){assert.equal(a.nextX,pickup);assert.equal(a.nextRoll,roll)}
  if(t>2.78){assert.equal(a.nextX,a.distance);assert(Math.abs(a.nextRoll)<1e-8)}
}
assert(legs.slice(0,-1).every(leg=>beats.find(([d])=>d>leg.end)[0]-leg.end-exchangeEnd>15));
const span=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
for(const [index,t] of keys.entries()){
  if(index)assert(t>keys[index-1]);
  const body=vaultPose(base,t);
  for(const [i,s] of body.sides.entries()){
    const ref=base.sides[i];
    for(const [a,b] of [['hip','knee'],['knee','ankle'],['shoulder','elbow'],['elbow','wrist']]){
      assert(Math.abs(span(s[a],s[b])-span(ref[a],ref[b]))<2,t+' '+a+' '+b);
    }
    if(t>=2.12)assert(s.gripCenter);
    if(t>1.65&&s.side===1)assert(s.gripCenter);
    if(t>=.56&&t<=1.34)assert(!s.gripCenter);
    assert(s.sole[0][1]>=-274);
  }
}
for(const [i,t] of [.56,.82,1.08,1.34,1.60,1.86,2.12,2.38].entries()){
  const strike=u=>vaultPose(base,u).sides[i%2].sole[0];
  assert(Math.abs(strike(t)[1]+274)<10);
  const footprint=u=>strike(u)[0]+exchangeAt(u).distance*1000;
  assert(Math.abs(footprint(t+.04)-footprint(t-.04))<1);
}
assert.deepEqual(vaultPose(base,duration),base);
console.log('Running contacts, segment lengths, bike pickup and flying mount passed.');

// The POV follows the road and looks into corners. It has no influence
// on the relay clock, bike state or the world-space extent of the course.
for(const aspect of [360/860,393/852,1,16/9,21/9]){
  let prior;
  for(let d=0;d<=finish;d+=.5){
    const p=Object.freeze({...spawn(),d,v:17,drive:.8,stand:.5,stroke:d*.88,lean:.44});
    const cam=riderEye(p,aspect,false),still=riderEye(p,aspect,true);
    assert(still.bank===0);
    assert(Math.abs(cam.bank)<.1);
    assert(cam.eye.y-height(d)>1.2&&cam.eye.y-height(d)<1.7);
    assert(Math.abs(cam.pitch-Math.atan(grade(d)))<.25);
    assert(Math.abs(cam.yaw-point(d).yaw)<.32);
    if(prior){
      assert(Math.abs(cam.pitch-prior.pitch)<.07);
      assert(Math.abs(cam.yaw-prior.yaw)<.075);
    }
    const {depth,halfHeight}=framing(aspect,cam.fov);
    assert(depth>260&&halfHeight*aspect>225);
    assert(Math.abs(depth*Math.tan(cam.fov*Math.PI/360)-halfHeight)<1e-6);
    prior=cam;
  }
}
console.log('First-person horizon, curve lookahead and grip framing passed.');

// Both views use the same steering axis and handlebar contact point.
const grip=base.sides[0].gripCenter;
const fit=stemFit(road,grip);
const {x,y,tilt,stack,spacers,length,rise,steererRadius,barRadius}=fit;
assert.equal(barRadius*2,31.8);
assert.equal(steererRadius*2,28.6);
assert.equal(stack,42);
assert(length>119&&length<120);
assert.equal(rise,0);
assert.equal(y,0);
assert(Math.abs(x+length*Math.cos(rise))<1e-6);
assert(Math.abs(y+length*Math.sin(rise))<1e-6);
const drop=spacers+stack/2;
assert(Math.abs(grip[0]+x+drop*Math.sin(tilt)-road.headTop[0])<1e-6);
assert(Math.abs(grip[1]+y-drop*Math.cos(tilt)-road.headTop[1])<1e-6);
console.log('Stem extension, steering axis and bar clamp contacts passed.');

// Project the near and far edges of the level top cap in a straight grip.
// +1 is the bottom of the viewport. Check both ends of the lift on hills too.
for(const aspect of [360/860,393/852,1,16/9,21/9]){
  for(let d=0;d<=finish;d+=1)for(const lift of [0,.66]){
    const p={...spawn(),d,lift,v:17};
    const cam=riderEye(p,aspect,false);
    const pose=cockpitPose(p,aspect,cam,false);
    const {halfHeight}=framing(aspect,cam.fov);
    assert(Math.abs(pose.angle+cam.pitch-Math.atan(grade(d))-lift)<1e-8);
    const c=Math.cos(pose.angle),s=Math.sin(pose.angle);
    for(const edge of [-17.8,17.8]){
      const dx=x-28*Math.tan(tilt)+edge,dy=30.1;
      const depth=pose.depth+pose.zoom*(dx*c-dy*s);
      const screenY=-(pose.y+dx*s+dy*c)*pose.depth/(depth*halfHeight);
      assert(depth>0);
      assert(lift ? screenY>0&&screenY<1 : screenY>1,
        `cap at ${screenY}, aspect ${aspect}, distance ${d}, lift ${lift}`);
    }
  }
}
console.log('Level stem and wheelie-only headset framing passed.');

// The three routes must feel different without introducing a seam at pickup.
const {districtAt,skyline,bend}=await import('../ride/tokyo/relay.mjs');
const {metro,skyway}=await import('../ride/tokyo/lines.mjs');
assert.deepEqual([0,269,270,539,540,900].map(d=>districtAt(d)),[0,0,1,1,2,2]);
for(const {end} of legs.slice(0,-1)){
  for(let d=end-14;d<=end+exchangeEnd;d+=.25){
    assert.equal(grade(d),0);assert.equal(point(d).yaw,point(end).yaw);
    assert(width(d)>2.4);
  }
}
for(let d=1;d<=finish;d++){
  assert(Math.abs(width(d)-width(d-1))<.09);
  assert(Math.abs(skyline(d)-skyline(d-1))<.1);
  if(d>=270&&d<537)assert.equal(skyline(d),0);
  if(d>=570)assert(skyline(d)===1&&width(d)>3.8&&Math.abs(bend(d))<.04);
}
assert(width(396)<2.3&&Math.abs(bend(397))>.07);
for(const hz of [60,120]){
  const run=race(hz,true);
  assert.equal(run.boosts,beats.length);assert.equal(run.hits,0);
}
const marks=[new Set(),new Set(),new Set()];
for(let d=270;d<=900;d+=6){
  const i=districtAt(d),b=point(d),w=width(d);
  let overhead=false;
  const check=(...args)=>assert(args.every(a=>typeof a!=='number'||Number.isFinite(a)));
  (i===1?metro:skyway)({d,w,b,strip:check,box:check,roof:on=>overhead=on,
    flat(...args){check(...args);marks[i].add(args[7])},
    chevron(at,s,tile){assert.equal(Math.sign(bend(d+5)),-s);marks[i].add(tile)},
    wire(base,x,y,z,X,Y,Z){
      check(x,y,z,X,Y,Z);
      // Cable ends must rest on the parapet, including on steep grades.
      const c=Math.cos(b.yaw),sn=Math.sin(b.yaw);
      const attached=[-1,1].some(dir=>[1,2,3,4,5].some(j=>{
        const at=d+dir*j*3.6,q=point(at,Math.sign(x)*(width(at)+.05));
        return Math.hypot(b.x+c*X-sn*Z-q.x,b.z+sn*X+c*Z-q.z,b.y+Y-q.y-.38)<1e-5;
      }));
      assert(attached);
    }});
  assert.equal(overhead,false);
}
for(const tile of ['barTrain','barStation','left','right'])assert(marks[1].has(tile)&&!marks[2].has(tile));
assert(marks[2].has('barExpress')&&!marks[1].has('barExpress'));
console.log('Distinct Tokyo routes, tunnel clearances, bridge anchors and boost lines passed.');
