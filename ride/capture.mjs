// Transfer only the contact geometry, the posed skeletons and the selected kit.
// Keep the full CAD model and the member's measurements in Studio.
export function capture(g,pose,paint){
  const c=g.riderContact;
  if(!c?.wheels||!g.seatTop||g.isTall||g.isCargo||g.rearTrack||g.stokerContact||c.standing||c.recumbent)return null;
  const [front,rear]=c.wheels;
  if(front[0][0]-rear[0][0]>1400)return null;
  const frames=Array.from({length:12},(_,i)=>{
    const p=pose(-Math.PI*2*i/12);
    return {...p,sides:p.sides.map(s=>({...s,sole:[s.footPoint(0,0),s.footPoint(.1,0)]}))};
  });
  const {seatTop,headTop,headBottom,bb,topJoint}=g;
  return {seatTop,headTop,headBottom,bb,topJoint,front,rear,frames,paint,
    level:Math.atan2(g.level([1,0,0])[1],g.level([1,0,0])[0])};
}
