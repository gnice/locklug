// World units are metres. North is -Z. Bearings increase clockwise.
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const blocks=140, start=[3,350];
export const events=[
  {name:'Ocean Drive',type:'Sprint',target:65,points:[[3,210],[3,70],[3,-70],[3,-210],[3,-350]]},
  {name:'Last delivery',type:'Courier',target:120,points:[[3,280],[280,140],[420,280],[560,0],[700,-140],[840,-280]]},
  {name:'Palma circuit',type:'Circuit',target:152,points:[[3,140],[3,0],[140,0],[280,0],[420,0],[420,140],[420,280],[420,420],[280,420],[140,420],[3,420],start]}
];
export function street(x,z){
  return Math.abs(x/blocks-Math.round(x/blocks))*blocks<7.9 ||
         Math.abs(z/blocks-Math.round(z/blocks))*blocks<7.9;
}
export function clear(x,z){
  return x>=-7.9&&x<=847.9&&Math.abs(z)<=427.9&&street(x,z);
}
export function spawn(){
  return {x:start[0],z:start[1],yaw:0,speed:0,steer:0,lean:0,energy:1,stroke:0,distance:0};
}
export function advance(p,k,dt,cars=[]){
  const v=p.speed;
  const sprint=k.sprint&&p.energy>0&&!k.brake;
  p.energy=clamp(p.energy+dt*(sprint?-.19:k.sprint?0:.075),0,1);
  const drive=sprint?6:k.gas?3.4:v>0?-.34:0;
  p.speed=clamp(v+dt*(drive-.018*v*Math.abs(v)-(k.brake?(v>0?9:1.8):0)),k.brake?-2:0,19);
  p.steer+=(k.turn-p.steer)*(1-Math.exp(-dt*10));
  const turn=p.steer*clamp(16/(Math.abs(v)+1),.82,2.55)*(v<-.1?-1:1);
  p.yaw+=turn*dt;
  p.lean+=(Math.atan(turn*v/18)-p.lean)*(1-Math.exp(-dt*6));
  const d=dt*p.speed, x=p.x+Math.sin(p.yaw)*d,z=p.z-Math.cos(p.yaw)*d;
  if(!clear(x,z)||cars.some(c=>Math.abs(c.x-x)<(c.east?2.65:1.32)&&Math.abs(c.z-z)<(c.east?1.32:2.65))){
    p.speed=0;return false;
  }
  p.x=x;p.z=z;p.distance+=Math.abs(d);
  if(k.gas||sprint)p.stroke+=Math.max(0,d)*.81;
  return true;
}
export function courseLength(e){
  return e.points.reduce((d,[x,z],i)=>{
    const [a,b]=e.points[i-1]||start;return d+Math.hypot(x-a,z-b);
  },0);
}
export function crossed(p,gate){return Math.hypot(gate[0]-p.x,gate[1]-p.z)<9.6}

// Interpolate through the middle of each junction. Over a short corner the
// rider follows a quadratic arc that stays on the tarmac at racing speed.
export function lineFor(e){
  const pts=[start,...e.points],line=[],lengths=[0];
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function append(a){
    const last=line.at(-1);
    if(last)lengths.push(lengths.at(-1)+Math.hypot(a[0]-last[0],a[1]-last[1]));
    line.push(a);
  }
  append(start);
  for(let i=1;i<pts.length-1;i++){
    const b=pts[i];
    const near=a=>lerp(b,a,12/Math.hypot(a[0]-b[0],a[1]-b[1]));
    const a=near(pts[i-1]),c=near(pts[i+1]);
    for(let j=0;j<=10;j++){
      const t=j/10;append(lerp(lerp(a,b,t),lerp(b,c,t),t));
    }
  }
  append(pts.at(-1));
  const length=lengths.at(-1);
  function at(d){
    let i=1;while(i<line.length-1&&lengths[i]<d)i++;
    return lerp(line[i-1],line[i],(d-lengths[i-1])/(lengths[i]-lengths[i-1]));
  }
  function direction(d){
    const a=at(d-2),b=at(d+2);
    return Math.atan2(b[0]-a[0],a[1]-b[1]);
  }
  return {length,sample(d,lane){
    const [x,z]=at(d),yaw=direction(d),angle=direction(d+3)-direction(d-3);
    const lean=clamp(Math.atan2(Math.sin(angle),Math.cos(angle))*.78,-.54,.54);
    return {x:x+Math.cos(yaw)*lane,z:z+Math.sin(yaw)*lane,yaw,lean};
  }};
}

// Check the actual line on a finish straight. Intermediate junctions need
// room for a turning arc and delivery stops can be approached from any road.
export function hitGate(p,e,i){
  const gate=e.points[i];
  if(i!==e.points.length-1||e.type==='Courier')return crossed(p,gate);
  const [a,b]=e.points[i-1],dx=gate[0]-a,dz=gate[1]-b;
  return Math.abs((p.x-gate[0])*dx+(p.z-gate[1])*dz)<Math.hypot(dx,dz)*.95&&
    Math.abs((p.x-gate[0])*dz-(p.z-gate[1])*dx)<Math.hypot(dx,dz)*8;
}
