// Millimetres relative to the handlebar centre, X forward and Y up.
// Use the frame's actual steering axis for the spacer stack and preload cap.
export function stemFit({headTop,headBottom},[gx,gy]){
  const tilt=Math.atan2(headBottom[0]-headTop[0],headTop[1]-headBottom[1]);
  // Extend the spacer stack to meet the bar at its actual height.
  const stack=42,mid=(gy-headTop[1])/Math.cos(tilt),spacers=mid-stack/2;
  const x=headTop[0]-gx-mid*Math.sin(tilt),y=0;
  return {x,y,tilt,stack,spacers,length:-x,rise:0,
    barRadius:15.9,steererRadius:14.3};
}

// All the race bikes use the same fit. Bake the metalwork into a single
// indexed mesh once and instance the geometry for the relay and the POV.
export function buildStem(T,bike,grip){
  const {x,y,tilt,stack,spacers,length,rise,barRadius,steererRadius}=stemFit(bike,grip);
  const model=new T.Group(),position=[],normal=[],rgb=[],indices=[];
  const ink=0x10121c,body=0x596071,edge=0xa3acbb,steel=0xc9d0d9,shadow=0x050610;
  const color=new T.Color(),v=new T.Vector3();
  const transform=(angle,x,y)=>new T.Matrix4().makeRotationZ(angle).setPosition(x,y,0);
  const headset=transform(tilt,x,y),extension=transform(rise,x,y);
  function bake(geo,c,matrix){
    if(matrix)geo.applyMatrix4(matrix);
    const {position:p,normal:n}=geo.attributes,start=position.length/3;
    color.setHex(c);
    for(let i=0;i<p.count;i++){
      position.push(p.getX(i),p.getY(i),p.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
      rgb.push(color.r,color.g,color.b);
    }
    for(let k=0;k<(geo.index?.count??p.count);k++)indices.push(start+(geo.index?geo.index.getX(k):k));
    geo.dispose();
  }
  function turn(profile,c,mat,segments=40){
    bake(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments),c,mat);
  }
  function round(r,low,high,c,mat,bevel=.45){
    turn([[0,low],[r-bevel,low],[r,low+bevel],[r,high-bevel],[r-bevel,high],[0,high]],c,mat);
  }
  function mount(parent,at,axis){
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.fromArray(axis).normalize());
    const m=new T.Matrix4().makeRotationFromQuaternion(q).setPosition(...at);
    return parent?m.premultiply(parent):m;
  }
  function bolt(mat,r){
    // Socket cap screw with a recessed hex and a bright chamfer.
    turn([[r,-1],[r,.3],[r-.6,.85],[r*.56,.85],[r*.5,.5],[r*.5,-1]],steel,mat,24);
    turn([[r*.56,.83],[r*.48,-.9],[0,-.9]],shadow,mat,6);
  }
  const base=-stack/2,foot=base-spacers;
  round(steererRadius,foot,20,ink,headset);
  turn([[14.3,foot],[23,foot],[22,foot+2],[18,foot+7],[14.3,foot+7]],body,headset);
  round(17.8,foot+7,base,ink,headset);
  round(17.9,foot+8,foot+9,edge,headset,.17);
  round(17.9,base-7,base-6,shadow,headset,.17);
  // Split clamp behind the steerer with a pair of transverse pinch bolts.
  turn([[14.3,base],[18.7,base],[19.7,base+1],[19.7,20],[18.7,21],[14.3,21]],body,headset);
  for(const h of [-10,10]){
    for(const s of [-1,1]){
      const m=mount(headset,[-21,h,s*.8],[0,0,s]);
      round(7.6,0,9,body,m,1);
    }
    bolt(mount(headset,[-21,h,9.8],[0,0,1]),4.6);
  }
  // The lower face of the cap seat follows the steerer. Its upper
  // face is parallel to the stem, centred on the same steering axis.
  const capHeight=28,capX=x-capHeight*Math.tan(tilt);
  const cap=transform(0,capX,capHeight);
  const seat=new T.CylinderGeometry(17.8,17.8,1,40,1,true);
  const ring=seat.attributes.position,point=new T.Vector3();
  for(let i=0;i<ring.count;i++){
    point.fromBufferAttribute(ring,i);
    if(point.y>0){point.y=0;point.applyMatrix4(cap)}
    else{point.y=stack/2;point.applyMatrix4(headset)}
    ring.setXYZ(i,point.x,point.y,point.z);
  }
  seat.computeVertexNormals();bake(seat,shadow);
  turn([[0,0],[17.8,0],[17.8,1],[16.9,2],[6.2,2],[5.8,1.6],[5.8,.3],[0,.3]],ink,cap);
  turn([[16.9,2],[16,2.1]],steel,cap);
  turn([[13.3,2.1],[12.8,2.1]],edge,cap);
  turn([[6.8,2.1],[6.2,2.1],[5.8,1.6]],edge,cap);
  bolt(mount(cap,[0,1.1,0],[0,1,0]),5.4);

  // Forged beam with a flat crown, narrower waist, and flared ends.
  const sections=[[7,17,19],[15,16.8,18.4],[23,15.3,16.9],[34,14,16],
    [length-40,14,16],[length-29,15.3,17],[length-20,18,19.8],[length-11,19,21]];
  const vertices=[],faces=[],n=32;
  const profile=u=>Math.sign(u)*Math.pow(Math.abs(u),.56);
  sections.forEach(([d,h,w],j)=>{
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      vertices.push(d,h*profile(Math.cos(a)),w*profile(Math.sin(a)));
      if(j){
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
        faces.push(a,b,a+n,b,b+n,a+n);
      }
    }
  });
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shell.setIndex(faces);shell.computeVertexNormals();bake(shell,body,extension);

  // Two distinct pieces around a 31.8 mm bar. The seam opens forward and
  // the four screws thread back into the shoulders of the extension.
  function clampHalf(front){
    const path=new T.Shape(),r=barRadius,R=21.5,gap=.95;
    const a=Math.acos(gap/R),b=Math.acos(gap/r),start=front?0:Math.PI;
    path.absarc(0,0,R,start-a,start+a,false);
    path.absarc(0,0,r,start+b,start-b,true);path.closePath();
    const geo=new T.ExtrudeGeometry(path,{depth:42,bevelThickness:1,bevelSize:.65,bevelSegments:2,curveSegments:20});
    geo.translate(0,0,-21);bake(geo,front?ink:body);
  }
  clampHalf(false);clampHalf(true);
  for(const s of [-1,1])for(const top of [-1,1]){
    const axis=[.97,.24*top,0];
    const m=mount(null,[0,20.6*top,15*s],axis);
    round(6.9,-17,-.9,body,m,1);
    round(6.8,.9,10,ink,m,1);
    round(5.2,9.9,10.5,edge,m,.16);
    bolt(mount(m,[0,10.4,0],[0,1,0]),4.5);
  }

  // Underslung lamp on an out-front bracket. Keep the top of the stem free.
  const lamp=mount(null,[43,-34,0],[1,0,0]);
  for(const s of [-1,1]){
    const arm=new T.BoxGeometry(33,7,7).rotateZ(-.17).translate(22,-22,s*14);
    bake(arm,ink);
  }
  round(16,-20,25,ink,lamp,1.3);
  round(16.3,22,26.5,edge,lamp);
  round(15.8,26.5,28,ink,lamp);
  const metal=new T.BufferGeometry();
  for(const [key,values] of Object.entries({position,normal,color:rgb}))
    metal.setAttribute(key,new T.Float32BufferAttribute(values,3));
  metal.setIndex(indices);
  model.add(new T.Mesh(metal,new T.MeshStandardMaterial({vertexColors:true,metalness:.54,roughness:.29})));

  const decal=document.createElement('canvas');decal.width=256;decal.height=448;
  const ctx=decal.getContext('2d');ctx.fillStyle='#eceefa';ctx.textAlign='center';
  ctx.font='italic 900 70px Arial';ctx.fillText('TANO',127,113,226);
  ctx.fillRect(34,138,188,5);
  ctx.font='bold 30px Arial';ctx.fillText('東京  /  01',128,187);
  const logo=new T.Mesh(new T.PlaneGeometry(26,45),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(decal),transparent:true,depthWrite:false,opacity:.92}));
  logo.rotation.set(-Math.PI/2,-Math.PI/2,0,'YXZ');
  logo.position.set(length*.5,14.25,0);logo.applyMatrix4(extension);model.add(logo);
  model.position.set(grip[0],grip[1],0);
  return {model,x,y,tilt,lens:[grip[0]+71,grip[1]-34,0]};
}
