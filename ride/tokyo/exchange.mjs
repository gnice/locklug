// Both exchanges happen on a straight, level stretch. The animation and
// simulation share this clock and distance profile, including the rollout.
export const duration=3.04,runSpeed=4.5,exitSpeed=5.8;
export const clamp01=t=>Math.min(1,Math.max(0,t));
export function ease(a,b,t){
  const u=clamp01((t-a)/(b-a));
  return u*u*(3-2*u);
}
export function crossing(t){
  const braking=Math.max(0,Math.min(t-1.3,.46)),push=Math.max(0,t-1.76);
  const decel=(runSpeed-1.15)/.46,accel=(exitSpeed-1.15)/(duration-1.76);
  const speed=runSpeed-braking*decel+push*accel;
  const distance=Math.min(t,1.3)*runSpeed+braking*(runSpeed-.5*decel*braking)+push*(1.15+.5*accel*push);
  return {distance,speed};
}
export const pickup=crossing(1.76).distance,roll=-1.32;
// Bottom bracket height and pedal clearance for the relay road rig (mm).
export const ground=274;
export const clearance=angle=>47*Math.sin(angle)**2;
export const exchangeEnd=crossing(duration).distance;
export function exchangeAt(t){
  const {distance,speed}=crossing(t);
  const lift=ease(1.64,2.13,t),fall=ease(.32,1.08,t);
  const coast=clamp01((t-.32)/.77);
  const oldX=Math.min(.32,t)*runSpeed+.77*runSpeed*coast*(1-.5*coast);
  return {distance,speed,oldX,oldRoll:1.30*fall+.05*Math.sin(Math.PI*ease(1.05,1.23,t)),
    nextX:Math.max(pickup,distance),nextRoll:roll*(1-lift)+.10*Math.sin(Math.PI*ease(2.13,2.77,t))};
}
