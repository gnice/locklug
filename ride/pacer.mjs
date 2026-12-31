// Independent pose buffer, shared bike geometry and independent jersey color.
export function pacer(scene,actor){
  const ghost=actor.player.clone(),move=actor.riderMotion(ghost);
  const rider=ghost.getObjectByName('cyclist');
  const tint=m=>{
    const copy=m.clone();
    if(copy.map){copy.map=null;copy.color.set(0x35e5ba)}
    copy.emissive?.set(0x042933);
    return copy;
  };
  rider.material=Array.isArray(rider.material)?rider.material.map(tint):tint(rider.material);
  ghost.visible=false;scene.add(ghost);
  return (pt,d,pitch=0,lean=0)=>{
    ghost.visible=!!pt;
    if(!pt)return;
    move({...pt,lean,stroke:Math.abs(d)*.92,distance:d,drive:.7,stand:.36});
    ghost.position.y+=(pt.y||0);
    ghost.rotation.x=pitch;
  };
}
export function line(p,obstacles){
  const d=p.d+5.8+1.7*Math.sin(.065*p.d);
  let lane=.83*Math.cos(d*.049),weight=0;
  let drift=-.83*.049*Math.sin(d*.049);
  for(const [at,x] of obstacles){
    const w=Math.max(0,1-Math.abs(at-d)/13);
    if(w<=weight)continue;
    weight=w;
    const ease=w*w*(3-2*w);
    const shift=(x>0?-1.16:1.16)-lane;
    drift=drift*(1-ease)+shift*6*w*(1-w)*Math.sign(at-d)/13;
    lane+=shift*ease;
  }
  return {d,lane,steer:Math.atan(drift)};
}
