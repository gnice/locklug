// Bike-local millimetres. +X is forward, +Y is up, +Z is the rider's right.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const move=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const length=v=>Math.hypot(...v);
const dot=(a,b)=>a.reduce((d,v,i)=>d+v*b[i],0);

// Preserve each segment length in the plane picked by the knee/elbow pole.
function joint(a,b,upper,lower,pole){
  const axis=delta(b,a),d=length(axis),unit=axis.map(x=>x/d);
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  const projection=dot(unit,pole);
  const bend=pole.map((x,i)=>x-unit[i]*projection);
  const scale=Math.sqrt(Math.max(0,upper*upper-along*along))/length(bend);
  return a.map((x,i)=>x+along*unit[i]+scale*bend[i]);
}

// Solve a second cycle once at load time. The cleat pivots on the pedal
// spindle and the hands keep the exact grip transform of the Studio fit.
export function sprintPose(frame,bb){
  const k=frame.height/1800;
  const right=frame.sides.find(s=>s.side===1).pedal;
  const dx=right[0]-bb[0],dy=right[1]-bb[1],radius=Math.hypot(dx,dy);
  const down=-dy/radius,drive=dx/radius*.94+down*.34;
  const surge=1-2*down*down;
  const reach=clamp((bb[0]-frame.hip[0])*.78,55*k,170*k);
  let rise=(61+10*surge)*k;
  const shift=drive*67*k;
  const legs=frame.sides.map(s=>{
    const dip=-.19*Math.max(0,.5+.5*s.side*down);
    const c=Math.cos(dip),t=Math.sin(dip);
    function pivot(pt){
      const [x,y]=delta(pt,s.pedal);
      return move(s.pedal,c*x-t*y,t*x+c*y,pt[2]-s.pedal[2]);
    }
    const ankle=pivot(s.ankle);
    const drop=-30*k*s.side*down;
    const hip=move(s.hip,reach,drop,shift);
    // Leave some knee flex through bottom dead centre, including short legs.
    const span=s.thighLength+s.shinLength-6*k;
    const height=Math.sqrt(Math.max(0,span*span-(hip[0]-ankle[0])**2-(hip[2]-ankle[2])**2));
    rise=Math.min(rise,ankle[1]+height-hip[1]);
    return {s,ankle,hip,pivot};
  });
  const hip=move(frame.hip,reach,rise,shift);
  const forward=reach-7*k,up=rise-19*k;
  const shoulder=move(frame.shoulder,forward,up,139*k*drive);
  const sides=legs.map(({s,ankle,hip:base,pivot})=>{
    const hip=move(base,0,rise,0);
    const knee=joint(hip,ankle,s.thighLength,s.shinLength,[1,0,s.side*.14]);
    const arm=move(s.shoulder,forward-16*k*s.side*drive,up-23*k*s.side*drive,139*k*drive);
    const elbow=joint(arm,s.wrist,length(delta(s.elbow,s.shoulder)),length(delta(s.wrist,s.elbow)),[-1,-.6,.6*s.side]);
    return {...s,hip,knee,ankle,shoulder:arm,elbow,sole:s.sole.map(pivot),toe:pivot(s.toe)};
  });
  return {...frame,hip,shoulder,sides,
    neck:move(frame.neck,forward,up,126*k*drive),
    head:move(frame.head,forward,up-6*k,114*k*drive)};
}

// Smooth effort in simulation time, independently of the camera and FPS.
// The bike settles for skids, hops, wheelies, exchanges and freewheeling.
export function pedalEffort(p,input,dt){
  const speed=p.v??p.speed;
  const driving=(!p.phase||p.phase==='ride')&&speed>0&&!p.air&&!p.hit&&!input.brake&&
    !input.skid&&!p.skidding&&!p.lift&&!input.wheelie&&(input.gas||p.phase==='ride'||input.sprint&&p.energy>0);
  const power=driving?Math.min(1,speed/3):0;
  const launch=p.phase==='ride'&&p.elapsed<2.35;
  const attack=launch||p.boost>0||input.sprint&&p.energy>0;
  const stand=attack?power:0;
  const ease=1-Math.exp(-dt*(driving?6:12));
  p.drive=(p.drive||0)*(1-ease)+power*ease;
  p.stand=(p.stand||0)*(1-ease)+stand*ease;
  if(p.stand<.001)p.stand=0;
  if(p.drive<.001)p.drive=0;
}

// Frame zero has the right crank forward. Weight transfers as the pedal
// passes horizontal, then changes sides half a turn later.
export function powerSide(stroke){
  return .94*Math.cos(stroke)+.34*Math.sin(stroke);
}
