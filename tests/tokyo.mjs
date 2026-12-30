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
    if(event==='changed'){assert.equal(p.v,0);assert.equal(p.energy,1)}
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
assert.equal(signs.filter(s=>s.startsWith('barEspinoza')).length,signs.length/10);
assert.equal(new Set(signs.filter(s=>s.startsWith('barEspinoza'))).size,4);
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
