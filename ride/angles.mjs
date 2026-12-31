// One continuous clock per ride. Timed cuts use absolute race time, so
// neither frame rate nor pausing changes the sequence.
const reels=[
  [7,'chase'],[12,'side'],[18,'drone'],[24,'pov'],[29,'wide'],
  [33,'low'],[39,'orbit'],[43,'front'],[48,'chase'],[52,'overhead'],[57,'side']
];
export function shotAtTime(mode,t){
  if(mode!=='director')return mode;
  const sec=t%reels.at(-1)[0];
  return reels.find(([end])=>sec<end)[1];
}
export function director(){
  let until=-1,previous=-1,cut=null,next=0;
  return (t,p)=>{
    if(t<previous||p.phase==='swap'){next=t+1.8;until=-1}
    previous=t;
    if(t>=next){
      const action=p.lift>.27||p.air?'side':p.skidding||p.slip>.45?'low':null;
      if(action){cut=action;until=t+2.6;next=t+7}
    }
    if(t<until)return cut;
    return shotAtTime('director',t);
  };
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rad=Math.PI/180;
// Local right and back are measured from the tyre contact patch. The
// ground sampler keeps a low tracking shot above crests and banked turns.
export function trackShot(camera,mode,pos,y,yaw,room=4,slope=0,rig={},left=room,ground){
  const {time=0,zoom=1,reverse=false,azimuth=0,elevation=0,moving=true,auto=false}=rig;
  const t=moving?time:0;
  const portrait=camera.aspect<.9,sign=reverse?-1:1;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  let side=0,back=0,rise=0,lead=0,focus=.83,fov=51;
  const swing=Math.sin(t*.61);
  switch(mode){
    case 'side':{
      // A near profile, easing forward and back along the bike.
      const clearance=Math.max(0,(reverse?left:room)-.38);
      const radius=portrait?2.85:2.48;
      side=sign*Math.min(clearance,radius-.03);
      back=Math.sqrt(Math.max(.01,radius*radius-side*side))-.23+.21*swing;
      rise=.79+.12*Math.cos(t*.53);
      lead=portrait?.04:.32;focus=.78;
      break;
    }
    case 'low':
      side=1.04*sign;back=1.98+.16*swing;rise=.29+.055*swing;
      focus=.67;lead=.32;fov=59;
      break;
    case 'front':
      side=sign*(.94+.47*swing);back=-3.02-.14*Math.cos(t*.53);
      rise=1.06+.23*Math.cos(t*.36);focus=.85;fov=42;
      break;
    case 'orbit':{
      const a=auto?sign*(moving?(t%57-33)*.82+.32:.82):sign*t*.44+azimuth;
      const radius=portrait?2.8:2.52;
      side=radius*Math.sin(a);back=radius*Math.cos(a);
      rise=clamp(1.43+.64*Math.sin(t*.58)+(auto?0:elevation),.38,5.1);
      // Lift over a narrow shoulder instead of passing through a shop.
      break;
    }
    case 'drone':
      back=3.2+.47*swing;side=sign*.95*Math.sin(t*.4);
      rise=6.5+.58*Math.cos(t*.34);lead=3;focus=.42;fov=portrait?72:59;
      break;
    case 'overhead':
      // Keep a small horizontal component to preserve a stable up vector.
      back=.34;rise=8.6+.58*swing;lead=.86;focus=0;fov=portrait?64:50;
      break;
    default:
      if(mode!=='pov')camera.fov/=zoom;
      return;
  }
  const requested=side;
  side=clamp(side,-Math.max(0,left-.32),Math.max(0,room-.32));
  if(mode==='orbit')rise+=Math.max(0,2.32-Math.hypot(side,back))*1.44;
  if(mode==='low')back+=Math.abs(requested-side)*.39;
  const floor=ground?ground(-back,side):-Infinity;
  const eyeY=Math.max(y+rise-back*slope,floor+(mode==='low'?.24:.38));
  camera.position.set(pos.x+c*side-s*back,eyeY,pos.z+s*side+c*back);
  camera.lookAt(pos.x+s*lead,y+focus+lead*slope,pos.z-c*lead);
  const fit=2*Math.atan(1.22/(camera.aspect*Math.max(1.65,Math.hypot(side,back,eyeY-y-focus))))/rad;
  camera.fov=clamp(Math.max(fov,fit)/zoom,30,108);
}
