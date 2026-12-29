// Pose offsets are transient display state. Never write them into a bike,
// measurement profile, print pattern or saved garment.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(v,k)=>v.map(x=>x*k);
const length=v=>Math.hypot(...v);
const unit=v=>mul(v,1/(length(v)||1));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);

// Solve the intermediate joint in the plane of its previous bend.
function joint(a,b,start,mid,end,pole){
  const v=sub(b,a),n=unit(v),l=length(v);
  const r=length(sub(mid,start)),s=length(sub(end,mid));
  if(l>=r+s)return plus(a,mul(v,r/(r+s)));
  const along=(l*l+r*r-s*s)/(2*Math.max(1,l));
  const bend=unit(sub(pole,mul(n,dot(pole,n))));
  return plus(plus(a,mul(n,along)),mul(bend,Math.sqrt(Math.max(0,r*r-along*along))));
}

// Ease out of the original bend plane as a hand or foot moves away from
// its resting point. A tiny drag should not pop the elbow or knee sideways.
function bendPlane(a,b,c,direction,amount){
  const axis=unit(sub(c,a)),v=sub(b,a);
  const atRest=unit(sub(v,mul(axis,dot(v,axis))));
  return plus(mul(atRest,1-amount),mul(direction,amount));
}

// The portrait camera works in a normalized 1,800 mm space. Retain the
// rider's proportions in that space and keep the soles on the ground.
export function portraitRig(base,dimensions){
  if(!dimensions)return base;
  const {height,leg,arm,torso,shoulderWidth,build}=dimensions;
  const scale=base.height/height;
  const width=shoulderWidth*scale;
  const rise=clamp((leg/height-.46)*base.height,-105,105);
  const upper=rise+clamp((torso/height-.30)*base.height,-90,90);
  const armRatio=clamp(arm/height/.33,.78,1.22);
  const shoulder=plus(base.shoulder,[0,upper,0]);
  const sides=base.sides.map(s=>{
    const origin=plus(s.shoulder,[0,upper,s.side*(width-base.shoulderWidth)/2]);
    const place=p=>plus(origin,mul(sub(p,s.shoulder),armRatio));
    const hip=plus(s.hip,[0,rise,0]);
    return {...s,hip,knee:plus(s.knee,[0,.48*rise,0]),shoulder:origin,
      elbow:place(s.elbow),wrist:place(s.wrist)};
  });
  return {...base,build,shoulderWidth:width,sides,hip:plus(base.hip,[0,rise,0]),shoulder,
    neck:plus(base.neck,[0,upper,0]),head:plus(base.head,[0,upper,0])};
}

export function stand(base,edits){
  if(!Object.keys(edits).length)return base;
  const shift=edits.shoulders||[0,0,0];
  const shoulder=plus(base.shoulder,shift),neck=plus(base.neck,shift);
  const head=plus(plus(base.head,shift),edits.head||[0,0,0]);
  const sides=base.sides.map(s=>{
    const hand=edits['hand'+s.side],step=edits['foot'+s.side];
    const t={...s,shoulder:plus(s.shoulder,shift)};
    if(hand){
      const reach=sub(plus(s.wrist,hand),s.shoulder);
      // Bring a raised hand in front of the torso before the elbow folds.
      reach[0]+=clamp(hand[1]/240,0,1)*clamp(190-Math.abs(s.wrist[2]+hand[2]),0,105);

      const max=length(sub(s.shoulder,s.elbow))+length(sub(s.elbow,s.wrist))-2;
      t.wrist=plus(t.shoulder,mul(unit(reach),clamp(length(reach),288,max)));
      const amount=clamp(length(hand)/185,0,1);
      const pole=bendPlane(s.shoulder,s.elbow,s.wrist,[-1,-.45,.65*s.side],amount);
      t.elbow=joint(t.shoulder,t.wrist,s.shoulder,s.elbow,s.wrist,pole);
      const palm=unit(plus(unit(sub(t.wrist,t.elbow)),[0,-.65,-.08*s.side]));
      t.pointing=unit(plus(mul(s.pointing,1-amount),mul(palm,amount)));
    }else if(edits.shoulders){
      t.elbow=plus(s.elbow,shift);
      t.wrist=plus(s.wrist,shift);
    }
    if(step){
      t.ankle=plus(s.ankle,step);
      t.footPoint=(...args)=>plus(s.footPoint(...args),step);
      const pole=bendPlane(s.hip,s.knee,s.ankle,[1,0,s.side*.22],clamp(length(step)/135,0,1));
      t.knee=joint(s.hip,t.ankle,s.hip,s.knee,s.ankle,pole);
    }
    return t;
  });
  return {...base,head,neck,shoulder,sides,headPitch:edits.pitch||0};
}

export function ride(base,edits,release=0){
  if(!Object.keys(edits).length)return base;
  if(!edits.hip&&!edits.lean&&!edits.flare){
    if(!edits.head)return base;
    return {...base,head:plus(base.head,mul(edits.head,base.height/1800)),headPitch:edits.pitch};
  }
  const k=base.height/1800;
  const offset=mul(edits.hip||[0,0,0],k);
  const hip=plus(base.hip,offset);
  const line=sub(base.shoulder,base.hip),angle=Math.atan2(line[0],line[1])+(edits.lean||0);
  // As the hips rise, rotate the trunk toward the bar at full extension.
  // A fixed grip should never force a long, rubbery forearm.
  const torso=length(line);
  let tilt=angle;
  for(const s of base.sides){
    const ref=sub(s.shoulder,base.shoulder);
    const [x,y,z]=sub(s.wrist,plus(hip,ref)),distance=Math.hypot(x,y);
    const reach=length(sub(s.shoulder,s.elbow))+length(sub(s.elbow,s.wrist))+k*12;
    const arc=Math.acos(clamp((torso**2+x*x+y*y+z*z-reach**2)/(2*torso*distance||1),-1,1));
    const center=Math.atan2(x,y);
    tilt=clamp(tilt,center-arc,center+arc);
  }
  const shoulder=plus(hip,mul([Math.sin(tilt),Math.cos(tilt),0],torso));
  const shift=sub(shoulder,base.shoulder);
  const head=plus(plus(base.head,shift),mul(edits.head||[0,0,0],k));
  const neck=plus(base.neck,shift);
  const sides=base.sides.map(s=>{
    const a=plus(s.shoulder,shift),b=plus(s.hip,offset);
    const flare=edits.flare||0;
    const arm=s.regrip&&!s.pointing?s.regrip(a,flare,release):
      {elbow:joint(a,s.wrist,s.shoulder,s.elbow,s.wrist,[-1,-.28,s.side*(.36+flare)])};
    const leg=!edits.hip?null:s.pedalLeg?s.pedalLeg(b):
      {knee:joint(b,s.ankle,s.hip,s.knee,s.ankle,line[0]<0?[0,1,s.side*.12]:[1,.06,s.side*.12])};
    return {...s,hip:b,shoulder:a,...arm,...leg};
  });
  return {...base,hip,shoulder,neck,head,headPitch:edits.pitch||0,sides};
}

export function controls(person,project,crank){
  const standing=person.standing;
  const targets=[];
  function target(name,point,move){
    const [x,y]=project(point);
    // Convert screen motion to millimetres in the plane facing the camera.
    const axes=[[10,0,0],[0,10,0],[0,0,10]].map(step=>project(plus(point,step)));
    const right=axes.map(p=>(p[0]-x)/10),up=axes.map(p=>(p[1]-y)/10);
    const sx=Math.max(.001,dot(right,right)),sy=Math.max(.001,dot(up,up));
    targets.push({name,x,y,drag:(state,dx,dy)=>move(state,plus(mul(right,dx/sx),mul(up,dy/sy)))});
  }
  const adjust=(s,key,v,lo,hi)=>v.map((x,i)=>clamp((s[key]?.[i]||0)+x,lo[i],hi[i]));
  target('Head',person.head,(s,v)=>({...s,head:adjust(s,'head',v,[-41,-27,-32],[46,27,32]),
    pitch:clamp((s.pitch||0)-v[1]*.005,-.38,.43)}));
  if(standing){
    target('Shoulders',person.shoulder,(s,v)=>({...s,shoulders:adjust(s,'shoulders',v,[-60,-34,-73],[85,23,76])}));
    for(const side of person.sides){
      const sign=side.side,hand='hand'+sign,foot='foot'+sign;
      const name=sign===1?'Right':'Left';
      target(name+' hand',side.wrist,(s,v)=>({...s,[hand]:adjust(s,hand,v,[-155,-120,sign>0?-80:-275],[316,580,sign>0?275:49])}));
      target(name+' foot',side.ankle,(s,v)=>({...s,[foot]:adjust(s,foot,v,[-128,0,sign>0?-68:-157],[140,0,sign>0?154:84])}));
    }
  }else{
    const near=project(person.sides[0].elbow)[2]>project(person.sides[1].elbow)[2]?person.sides[0]:person.sides[1];
    const line=sub(person.shoulder,person.hip);
    target('Lean',person.shoulder,(s,v)=>({...s,lean:clamp((s.lean||0)+(line[1]*v[0]-line[0]*v[1])/dot(line,line),-.32,.41)}));
    target('Hips',person.hip,(s,v)=>({...s,hip:adjust(s,'hip',v,[-81,-12,0],[91,143,0])}));
    // In profile the rider tucks as the elbow lowers. Drag laterally from
    // the front to flare both elbows out without unlocking either hand.
    target('Elbow',near.elbow,(s,v)=>({...s,
      lean:clamp((s.lean||0)-v[1]*.0024-v[0]*.00045,-.32,.41),
      flare:clamp((s.flare||0)+(v[2]*near.side+v[0]*.43)*.013,-.34,2)}));
    if(crank){
      const radial=sub(near.pedal,crank);
      target('Pedal',near.pedal,(s,v)=>({...s,crank:((s.crank||0)+
        (Math.atan2(radial[1],radial[0])-Math.atan2(radial[1]+v[1],radial[0]+v[0]))*180/Math.PI+720)%360}));
    }
  }
  return targets;
}

export function handles(canvas,onChange){
  const host=document.createElement('div');
  host.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4';
  canvas.parentElement.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    button{position:absolute;pointer-events:auto;touch-action:none;cursor:grab;font:600 12px system-ui;color:#f2ecff;
      transform:translate(-50%,-50%);width:36px;height:36px;padding:0;border:none;background:none}
    button:before{content:"";display:block;margin:auto;width:14px;height:14px;border-radius:50%;
      background:#cdb6ff;border:2px solid #23183a;box-shadow:0 0 0 5px #cdb6ff44}
    button:active{cursor:grabbing}button:active:before,button:focus-visible:before{background:white}
    span{position:absolute;top:50%;left:100%;transform:translateY(-50%);background:#151121cf;padding:3px 7px;border-radius:6px;white-space:nowrap;pointer-events:none}
    .left span{right:100%;left:auto}
    @media(max-width:780px),(max-height:530px){span{display:none}button:is(:active,:focus-visible) span{display:block}button:before{width:17px;height:17px}}
  </style>`;
  const pins=new Map();
  function create(name){
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-label','Move '+name.toLowerCase());
    button.title=name+' · Drag or use arrow keys';
    const label=document.createElement('span');label.textContent=name;button.append(label);
    let drag;
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();button.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,apply:button.apply,start:button.state};
    };
    button.onpointermove=e=>{
      if(drag&&button.hasPointerCapture(e.pointerId))onChange(drag.apply(drag.start,e.clientX-drag.x,e.clientY-drag.y),name);
    };
    button.onlostpointercapture=()=>{drag=null;};
    button.onkeydown=e=>{
      const step=e.shiftKey?14:4;
      const move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
      if(move){e.preventDefault();e.stopPropagation();onChange(button.apply(button.state,...move),name);}
    };
    root.append(button);pins.set(name,button);return button;
  }
  return (targets,state)=>{
    for(const [name,button] of pins)if(!targets.some(t=>t.name===name))button.hidden=true;
    const mid=canvas.clientWidth/2;
    for(const {name,x,y,drag} of targets){
      const button=pins.get(name)||create(name);
      button.hidden=false;button.apply=drag;button.state=state;
      button.style.left=x+'px';button.style.top=y+'px';
      const paired=name.endsWith('hand')||name.endsWith('foot');
      button.classList.toggle('left',paired?x<mid:name==='Hips');
    }
  };
}
