export function shotAtTime(mode,t){
  if(mode!=='director')return mode;
  const sec=t%29;
  return sec<7?'chase':sec<12?'side':sec<18?'drone':sec<24?'pov':'wide';
}
// Local right and rear vectors keep the tracking rig inside the lane.
export function trackShot(camera,mode,pos,y,yaw,room=4,slope=0){
  if(mode!=='side'&&mode!=='drone')return;
  const drone=mode==='drone',portrait=camera.aspect<.9;
  const side=drone?0:Math.max(0,Math.min(room-.3,portrait?2.6:2.28));
  const back=drone?3.2:Math.sqrt((portrait?9:6.5)-side*side);
  const c=Math.cos(yaw),s=Math.sin(yaw),ahead=drone?3:.16;
  camera.position.set(pos.x+c*side-s*back,y+(drone?6.5:1.19)-back*slope,pos.z+s*side+c*back);
  camera.lookAt(pos.x+s*ahead,y+(drone ? .42 : .86)+ahead*slope,pos.z-c*ahead);
  camera.fov=drone?(portrait?72:59):Math.max(51,2*Math.atan(1.22/(camera.aspect*Math.hypot(side,back)))*180/Math.PI);
}
// Keep the same controls and selected view on links between rides.
export function cameraModes(button,params){
  const modes=['chase','pov','wide','side','drone','director'];
  const displays=['race','cruise','cinema'];
  let hud=displays.includes(params.get('display'))?params.get('display'):'race';
  const toggle=document.getElementById('displayMode');
  function change(){hud=displays[(displays.indexOf(hud)+1)%displays.length];show()}
  toggle.onclick=change;
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)change();
  });
  let mode=modes.includes(params.get('view'))?params.get('view'):'chase';
  function show(){
    document.body.dataset.view=mode;
    document.body.dataset.display=hud;
    toggle.textContent='Display · '+hud[0].toUpperCase()+hud.slice(1)+'  (H)';
    const label={chase:'Chase',pov:'POV',wide:'Wide',side:'Side',drone:'Drone',director:'Director'}[mode];
    button.querySelector('span').textContent=label;
    button.title='Change camera (C) · '+label;
    button.setAttribute('aria-label','Change camera, current view '+label);
    for(const link of document.querySelectorAll('a.switch,a#coast,a#back,a#tokyo,a#destinations')){
      const url=new URL(link.href);
      for(const k of ['crew','studio','stock','look','body','paint'])if(params.has(k))url.searchParams.set(k,params.get(k));
      if(hud==='race')url.searchParams.delete('display');else url.searchParams.set('display',hud);
      if(mode==='chase')url.searchParams.delete('view');
      else url.searchParams.set('view',mode);
      link.href=url;
    }
  }
  show();
  return {at:t=>shotAtTime(mode,t),get mode(){return mode},cycle(){mode=modes[(modes.indexOf(mode)+1)%modes.length];show()}};
}

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// Eye offset relative to tyre contact. The world and cockpit share a
// horizon, while only the bike takes the full roll and wheelie angle.
export function riderView(p,aspect,reduced){
  const speed=clamp((p.v??p.speed)/22,0,1),lift=p.lift||0;
  const pulse=reduced?0:(.012+.024*(p.stand||0))*(p.drive||0);
  const lean=reduced?0:p.lean;
  return {
    height:1.51+.064*(p.stand||0)+.32*lift+.35*pulse*Math.cos(2*p.stroke),
    lateral:.21*lean+pulse*Math.sin(p.stroke),
    pitch:-.154+.075*lift,bank:-lean*.16,
    fov:68+clamp(1.25-aspect,0,1)*26+(reduced?0:5*speed)
  };
}

export function coastEye(p,aspect,reduced){
  const shot=riderView(p,aspect,reduced);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const eye={x:p.x+.32*s+shot.lateral*c,y:shot.height,z:p.z-.32*c+shot.lateral*s};
  return {...shot,eye,yaw:p.yaw,bikePitch:0,steer:p.steer*.17};
}

export function aimCamera(camera,{eye,yaw,pitch,bank,fov}){
  camera.position.set(eye.x,eye.y,eye.z);
  camera.rotation.set(pitch,-yaw,bank,'YXZ');
  camera.fov=fov;
}

// Width is measured in model millimetres at the grip plane. Preserve
// the distance between hands on narrow phones and the road above them.
export function framing(aspect,fov){
  const halfHeight=Math.max(246,255/aspect);
  return {depth:halfHeight/Math.tan(fov*Math.PI/360),halfHeight};
}

// The rider looks forward, not down the steerer. Use the same grade
// as the bike and cancel the pitch of the view. Only actual wheel lift
// and the rider leaning back can bring the headset up into the shot.
export function cockpitPose(p,aspect,{fov,pitch,bikePitch,steer:turn},reduced){
  const lift=p.lift||0,up=clamp(lift/.66,0,1);
  const shift=up*up*(3-2*up);
  const {depth,halfHeight:h}=framing(aspect,fov);
  const sway=reduced?0:Math.sin(p.stroke)*(.012*(p.drive||0)+.036*(p.stand||0));
  const steer=clamp(turn,-.17,.17);
  const bank=(reduced?0:-.21*p.lean)+sway;
  const angle=bikePitch+lift-pitch;
  // Leave thumb room on portrait displays. Lean back and extend the
  // arms progressively as the front wheel rises.
  const portrait=clamp((h-246)/290,0,1);
  const reach=207+18*portrait+(140+40*portrait)*shift;
  const height=.665-.06*portrait;
  return {depth,zoom:depth/reach,angle,steer,bank,gripRoll:.4*(1-shift),
    x:h*sway,y:h*(-height+(height-.225)*shift+.25*sway)};
}
