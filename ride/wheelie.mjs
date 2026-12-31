import {unlock} from './collection.mjs';
// Run after each physics step. Distance comes from the course, so coasting,
// skidding in place and changes in the display refresh rate can't add points.
export function wheelie(p,keys,dt,travel,collision=false){
  const crash=collision||p.hit;
  const riding=!p.phase||p.phase==='ride';
  const speed=p.v??p.speed;
  const sliding=keys.skid||p.skidding||p.slip>.14;
  const hold=riding&&keys.wheelie&&speed>3&&!crash&&!p.air&&!p.land&&
    !keys.brake&&!sliding;
  let angle=p.lift||0;
  if(p.trickTime>0)p.trickTime-=dt;
  // Follow the pull and release, filtering out individual pedal strokes.
  if(hold||p.liftCam){
    const goal=hold?1:0;
    p.liftCam=goal+((p.liftCam||0)-goal)*Math.exp(-dt*6.5);
    if(!riding||p.liftCam<.001)p.liftCam=0;
  }
  if(!hold&&!angle)return;
  // Soft pull-up and a quicker catch. Ease the front end down while cornering.
  const target=hold ? .66+.027*Math.sin(p.stroke*2)-.26*Math.abs(p.lean) : 0;
  const spring=hold?9:14;
  let rate=p.liftRate||0;
  rate+=((target-angle)*spring*spring-1.72*spring*rate)*dt;
  angle+=rate*dt;
  if(crash||p.air||sliding)p.wheelieMeters=0;
  if(hold&&angle>.24)p.wheelieMeters=(p.wheelieMeters||0)+Math.max(0,travel);
  // At the line and at exchanges the race clock can freeze immediately.
  if(!riding||(!hold&&angle<.008)){
    bankWheelie(p);
    angle=rate=0;
  }
  p.lift=angle;p.liftRate=rate;
}

export function bankWheelie(p){
  if(p.wheelieMeters>=1){
    p.lastTrick=Math.round(p.wheelieMeters*10);
    p.steeez=(p.steeez||0)+p.lastTrick;
    p.longest=Math.max(p.longest||0,p.wheelieMeters);
    if(p.wheelieMeters>=100&&unlock('lift'))p.newLift=true;
    p.trickTime=1.65;
  }
  p.wheelieMeters=0;
}

// Correct the chassis translation for a rotation about the current rear hub.
// x/y here are bike-local millimetres, prior to terrain pitch and world yaw.
export function pivot(chassis,hub,level,baseY,lift){
  const angle=level+lift;
  const dc=Math.cos(level)-Math.cos(angle),ds=Math.sin(level)-Math.sin(angle);
  chassis.rotation.z=angle;
  chassis.position.x=hub.x*dc-hub.y*ds;
  chassis.position.y=baseY+hub.x*ds+hub.y*dc;
}

export function trickHud(el,p){
  const active=p.wheelieMeters>0;
  const show=active||p.trickTime>0;
  if(!show){if(!el.hidden)el.hidden=true;return}
  if(el.hidden)el.hidden=false;
  const title=active?'WHEELIE  '+p.wheelieMeters.toFixed(1)+' m':'+'+p.lastTrick+'  STEEEZ';
  const sub=active?'+'+Math.round(p.wheelieMeters*10)+' STEEEZ':p.steeez+' TOTAL';
  if(el.firstChild.textContent!==title)el.firstChild.textContent=title;
  if(el.lastChild.textContent!==sub)el.lastChild.textContent=sub;
}
export function trickSummary(p){
  return p.steeez?p.steeez+' Steeez · '+p.longest.toFixed(1)+' m best wheelie':'';
}
