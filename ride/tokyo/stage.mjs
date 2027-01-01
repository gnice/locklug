import {legs,point} from './relay.mjs?v=routes1';
import {exchangeAt,pickup,roll,duration,clamp01,ground,clearance} from './exchange.mjs?v=1';
import {keys,vaultPose} from './vault.mjs?v=1';

// Roll each bicycle about its tyre contact line. Allow the protruding
// pedal and bar end to support the frame as it settles on the pavement.
function tilt(frame,x,a){
  frame.rotation.x=a;
  frame.position.set(x*1000,ground*(Math.cos(a)-1)+clearance(a),ground*Math.sin(a));
}
function wheels(b,front,rear){
  b.wheels[0].rotation.z=-front*1000/b.radii[0];
  b.wheels[1].rotation.z=-rear*1000/b.radii[1];
}

export function relayStage({T,scene,rig,builds,shoes,base,actor,unpack}){
  // Slots use the same millimetre coordinates as the riding rig. The
  // waiting bikes are anchored to the street, independent of steering.
  const slots=legs.slice(0,-1).map(({end},i)=>{
    const pos=point(end+pickup),slot=new T.Group();
    slot.position.set(pos.x,pos.y+.012+ground/1000,pos.z);
    slot.rotation.y=Math.PI/2-pos.yaw;
    slot.scale.setScalar(.001);scene.add(slot);
    // Reflective corner tape frames the laid-down bike in the headlight.
    const tape=new T.MeshBasicMaterial({color:legs[i+1].color});
    const paint=new T.BoxGeometry(1,1,1);
    for(const x of [-1,1])for(const z of [-1,1]){
      const edge=new T.Mesh(paint,tape),tip=new T.Mesh(paint,tape);
      edge.scale.set(320,4,35);tip.scale.set(35,4,210);
      edge.position.set(55+x*890,-ground-6,-510+z*640);
      tip.position.set(55+x*1032,-ground-6,-510+z*539);
      slot.add(edge,tip);
    }
    return slot;
  });
  const buffer=actor.mesh.geometry.attributes.position.data;
  const poses=keys.map(t=>unpack(vaultPose(base,t)));
  // The first pose comes from the actual pedal angle at the gate.
  const samples=[null];
  let active=-1,entry,entryShoes;
  function warm(){
    if(samples.length<keys.length)samples.push(actor.capture(poses[samples.length],true));
  }
  function pose(t){
    if(!entry){
      entry=buffer.array.slice();
      entryShoes=shoes.map(s=>({sole:[s.position.toArray()],pitch:s.rotation.z}));
    }
    let j=1;
    while(j<keys.length-1&&keys[j]<t)j++;
    const i=j-1,u=clamp01((t-keys[i])/(keys[j]-keys[i]));
    const a=i===0?entry:samples[i],b=samples[j];
    const dst=buffer.array;
    for(let k=0;k<dst.length;k++)dst[k]=a[k]+(b[k]-a[k])*u;
    buffer.needsUpdate=true;
    shoes.forEach((shoe,k)=>{
      const from=i===0?entryShoes[k]:poses[i].sides[k],to=poses[j].sides[k];
      for(let axis=0;axis<3;axis++){
        const v=from.sole[0][axis];
        shoe.position.setComponent(axis,v+(to.sole[0][axis]-v)*u);
      }
      shoe.rotation.z=from.pitch+(to.pitch-from.pitch)*u;
    });
  }
  function draw(p){
    if(active!==p.leg||entry&&p.phase!=='swap'){
      active=p.leg;
      builds.forEach((b,i)=>{
        if(i===active){
          rig.add(b.frame);tilt(b.frame,0,0);b.frame.visible=true;
        }else if(i>active){
          slots[i-1].add(b.frame);tilt(b.frame,0,roll);b.frame.visible=true;
          wheels(b,0,0);b.crank.rotation.z=0;
        }else b.frame.visible=false;
      });
    }
    slots.forEach((slot,i)=>slot.visible=legs[i].end-p.d<34&&p.d-legs[i].end<pickup+10);
    const old=builds[active];
    if(p.phase!=='swap'){
      entry=null;
      return old.lamp;
    }
    const t=duration-p.wait;
    const {distance,oldX,oldRoll,nextX,nextRoll}=exchangeAt(t);
    const next=builds[active+1];
    tilt(old.frame,oldX-distance,oldRoll);
    wheels(old,p.travel-(p.hubOffset||0)-distance+oldX,p.rolling+oldX);
    tilt(next.frame,nextX-pickup,nextRoll);
    wheels(next,nextX-pickup,nextX-pickup);
    pose(t);
    return t<1.65?old.lamp:next.lamp;
  }
  return {warm,draw,get posing(){return !!entry}};
}
