import {batch} from './batch.mjs';
import {cockpitPose} from './camera.mjs?v=year1';

// Copy only the hand and forearm triangles from the rider's neutral grip.
// Keep UVs, skin, sleeves and normals, independent of later running poses.
function arms(T,rider,[gx,gy,gz]){
  const spread=Math.abs(gz);
  const src=rider.geometry,geo=new T.BufferGeometry();
  const {position,normal,color,uv}=src.attributes;
  const indices=[],vertices=[],normals=[],colors=[],tex=[],ids=new Map();
  for(const {start,count,materialIndex} of src.groups){
    const first=indices.length;
    for(let j=start;j<start+count;j+=3){
      const a=src.index.getX(j),x=position.getX(a),y=position.getY(a);
      // Enclose the two wrist-to-elbow lines and the curled fingers.
      if(x<gx-256||Math.abs(position.getZ(a))<Math.max(15,spread-67)||Math.abs(y-gy+(x-gx)*.75)>119)continue;
      for(let k=j;k<j+3;k++){
        const n=src.index.getX(k);
        if(!ids.has(n)){
          ids.set(n,vertices.length/3);
          // Centre the grip on the tops even for wide Studio bars.
          const z=position.getZ(n);
          vertices.push(position.getX(n)-gx,position.getY(n)-gy,z+Math.sign(z)*(130-spread));
          normals.push(normal.getX(n),normal.getY(n),normal.getZ(n));
          colors.push(color.getX(n),color.getY(n),color.getZ(n));
          tex.push(uv.getX(n),uv.getY(n));
        }
        indices.push(ids.get(n));
      }
    }
    geo.addGroup(first,indices.length-first,materialIndex);
  }
  geo.setIndex(indices);
  for(const [name,data] of Object.entries({position:vertices,normal:normals,color:colors,uv:tex}))
    geo.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3));
  return new T.Mesh(geo,rider.material);
}

// A camera-relative foreground rig uses the street's lights and post
// effects. It shares the main render pass and never enters the mirror.
export function cockpit(T,camera,actor){
  const {stem,grip}=actor;
  const rider=actor.player.getObjectByName('cyclist');
  const root=new T.Group(),frame=new T.Group(),steerAxis=new T.Group(),bars=new T.Group(),drops=new T.Group(),flat=new T.Group();
  camera.add(root);root.add(frame);
  const assembly=stem.model.clone();
  assembly.position.set(0,0,0);
  // Rotate the entire cockpit about the inclined steerer, leaving the
  // head tube and top tube fixed to the bike when the rider turns.
  const axis=new T.Vector3(-Math.sin(stem.tilt),Math.cos(stem.tilt),0);
  steerAxis.position.set(stem.x,stem.y,0);
  bars.position.copy(steerAxis.position).negate();
  const hands=arms(T,rider,grip);
  frame.add(steerAxis);steerAxis.add(bars);bars.add(assembly,hands,drops,flat);
  const finish=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const rubber=finish(0x373749,.16,.46),alloy=finish(0x515569,.68,.26);
  // One tile of perforated tape. The diagonal overlap winds around the tube.
  const tile=document.createElement('canvas');tile.width=64;tile.height=256;
  const ctx=tile.getContext('2d');
  ctx.fillStyle='#a2a7bc';ctx.fillRect(0,0,64,256);
  for(let y=0;y<256;y+=16)for(let x=0;x<64;x+=16){
    const u=x+(y%32?12:4);
    ctx.fillStyle='#d0d2da';ctx.beginPath();ctx.arc(u,y+9,2.6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#31334b';ctx.beginPath();ctx.arc(u,y+8,2.6,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#353551';ctx.fillRect(0,0,5,256);
  ctx.fillStyle='#e5e8f0';ctx.fillRect(5,0,3,256);
  const tape=new T.CanvasTexture(tile);tape.colorSpace=T.SRGBColorSpace;
  tape.wrapS=T.RepeatWrapping;tape.anisotropy=4;
  rubber.map=tape;
  const black=finish(0x090c16,.4,.36);
  const accent=finish(0xffffff,.44,.26);
  const up=new T.Vector3(0,1,0);
  function pipe(a,b,r,mat,parent=bars,sides=22){
    const d=new T.Vector3(...b).sub(new T.Vector3(...a));
    const item=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),sides),mat);
    item.position.set(...a).addScaledVector(d,.5);
    item.quaternion.setFromUnitVectors(up,d.normalize());parent.add(item);
    return item;
  }
  const across=(a,b,r,mat,parent)=>pipe([0,0,a],[0,0,b],r,mat,parent);
  across(-169,169,15.9,alloy);
  frame.add(...stem.frames);
  for(const s of [-1,1]){
    across(64*s,206*s,17,black,flat);
    across(59*s,65*s,17.5,black);
    across(56*s,59*s,16.4,accent);
    across(203*s,218*s,18,alloy,flat);
    across(218*s,221*s,17,accent,flat);
    const path=new T.CatmullRomCurve3([[0,0,64],[0,0,165],[6,0,191],[24,-1,204],[67,-5,206],
      [99,-38,206],[89,-99,206],[-7,-119,206]].map(([x,y,z])=>new T.Vector3(x,y,s*z)));
    const wrap=new T.TubeGeometry(path,64,16.8,20),uv=wrap.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*19+s*uv.getY(i));
    drops.add(new T.Mesh(wrap,rubber));
    const ring=new T.Mesh(new T.TorusGeometry(16.4,1.7,8,24),accent);
    path.getPointAt(.48,ring.position);
    ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),path.getTangentAt(.48));
    drops.add(ring);
  }
  batch(flat);batch(drops);batch(bars);
  const led=new T.MeshBasicMaterial({color:0x68ffe1});
  const gauge=[35,42,49].map(x=>pipe([x,-18,-4],[x,-18,4],1.4,led));
  root.visible=false;
  function place(p,shot,reduced,color){
    const leg=p.leg??0;
    const {depth,zoom,angle,steer,bank,gripRoll,x,y}=cockpitPose(p,camera.aspect,shot,reduced);
    root.scale.set(.001,.001,.001*zoom);
    root.position.set(.001*x,.001*y,-.001*depth);
    root.rotation.z=bank;
    hands.rotation.z=gripRoll;
    steerAxis.quaternion.setFromAxisAngle(axis,-steer);
    frame.rotation.set(0,Math.PI/2,angle,'YXZ');
    stem.frames.forEach((part,i)=>part.visible=i===leg);
    flat.visible=leg===1;drops.visible=!flat.visible;
    accent.color.set(color);
    for(let i=0;i<gauge.length;i++)gauge[i].material=p.energy>i/3?led:alloy;
    actor.player.visible=false;
    root.visible=true;
  }
  function restore(){actor.player.visible=true;root.visible=false}
  return {place,restore};
}
