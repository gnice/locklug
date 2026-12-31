// One batched field per scene. Wrap in world space, so moving the camera
// or switching to a side shot never drags the particles with the lens.
export function drift(T,scene,kind,reduced){
  if(reduced)return ()=>{};
  const coast=kind==='coast',night=kind==='tokyo';
  const geo=new T.BufferGeometry(),count=coast?12:night?104:220;
  const data=new Float32Array(count*(coast?18:3));
  geo.setAttribute('position',new T.BufferAttribute(data,3));
  const ink=coast?new T.MeshBasicMaterial({color:0x312335,side:T.DoubleSide}):
    new T.PointsMaterial({color:night?0xff96bf:0xffe898,size:night ? .04 : .026,
      transparent:true,opacity:night ? .72 : .59,depthWrite:false});
  const field=coast?new T.Mesh(geo,ink):new T.Points(geo,ink);
  field.frustumCulled=false;scene.add(field);
  const wrap=(v,n)=>v-n*Math.floor(v/n);
  return (x,y,z,t)=>{
    if(coast){
      // A loose V of gulls heads inland above the waterfront.
      for(let i=0;i<count;i++){
        const h=i%2?-1:1;
        const u=x+wrap(t*4.8-x,184)-90-i*1.4;
        const v=17+Math.sin(i*2.6+t*.6)*1.2+i*.4;
        const w=z+wrap(i*h*1.1-z+69,138)-69;
        const tip=.16+.38*Math.sin(5*t+i*7.4);
        let j=i*18;
        for(const side of [-1,1]){
          data[j++]=u+.24;data[j++]=v;data[j++]=w;
          data[j++]=u-.19;data[j++]=v;data[j++]=w;
          data[j++]=u-.22;data[j++]=v+tip;data[j++]=w+side*.83;
        }
      }
    }else{
      for(let i=0;i<count;i++){
        const a=i*2.39996+t;
        data[3*i]=x+wrap(i*5.276+.28*t+.38*Math.sin(a)-x,16)-8;
        data[3*i+1]=y+wrap(i*3.55+.24*Math.cos(a)-(night ? .64 : .11)*t-y,8)-1;
        data[3*i+2]=z+wrap(i*13.213+.41*Math.sin(.57*a)-z,32)-16;
      }
    }
    geo.attributes.position.needsUpdate=true;
  };
}
