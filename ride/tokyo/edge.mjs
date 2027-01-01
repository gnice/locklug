import * as T from 'https://esm.sh/three@0.181.1';
import {drops,point,legs} from './relay.mjs?v=routes1';

// Keep the skyline fixed in world space for the whole descent. Only move
// the set to the next district when the rider is back between storefronts.
export function cyberTokyo(scene,time){
  let seed=17119;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new T.Group();scene.add(group);
  const bytes=new Uint8Array(256*256*4);
  for(let i=0;i<bytes.length;i++)bytes[i]=rand()*256;
  const grain=new T.DataTexture(bytes,256,256);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
  const uniforms={time,dawn:{value:0},grain:{value:grain},moon:{value:new T.Vector3()},dusk:{value:new T.Color()}};
  const sky=new T.Mesh(new T.SphereGeometry(1390,36,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:`varying vec3 ray;uniform vec3 moon,dusk;uniform float dawn;uniform sampler2D grain;
      void main(){
        vec3 d=normalize(ray);
        float h=d.y,dist=length(d-moon);
        vec2 q=d.xz*.03/(.1+abs(h));
        vec3 n=texture2D(grain,q).rgb;
        float cloud=.65*n.r+.25*texture2D(grain,q*3.).r+.1*texture2D(grain,q*9.).b;
        vec3 c=mix(vec3(.009,.003,.043),dusk,exp(-abs(h)*5.5)*(.6+.56*cloud));
        c+=vec3(.83,.046,.066)*exp(-dist*6.);
        c+=dawn*(vec3(.6,.18,.035)*exp(-abs(h)*11.)+vec3(.72,.46,.14)*exp(-dist*3.2));
        c+=dawn*vec3(.07,.1,.22)*smoothstep(.02,.6,h);
        float disc=1.-smoothstep(.094,.096,dist);
        float stripe=smoothstep(-.15,.06,h-moon.y)+step(.17,fract(94.*h));
        c+=mix(vec3(1.95,.34,.15),vec3(3.,1.78,.61),dawn)*disc*max(dawn,min(1.,stripe));
        c+=vec3(.08,.29,.62)*pow(max(0.,cloud-.4),2.);
        if(h<-.1){
          vec2 p=d.xz/(-h);
          vec3 far=texture2D(grain,p*.38).rgb;
          c+=vec3(.14,.1,.27)*far.r*far.g;
        }
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=9;group.add(sky);

  // Windows, roof beacons, inverted districts and the lattice spire all
  // share a single instanced batch. The fragment grid is in world metres.
  const blocks=[],tints=[],details=[],obj=new T.Object3D();
  const pink=[1.9,.012,.19],aqua=[.012,1.05,1.64],orange=[1.84,.23,.025],
    gold=[1.78,.83,.27],iris=[.36,.055,1.6],white=[1.3,1.43,1.63];
  const colors=[pink,aqua,orange,iris,aqua,white];
  function box(x,y,z,w,h,l,color,type=0,rotation=0){
    obj.position.set(x,y,z);obj.rotation.set(0,0,rotation);obj.scale.set(w,h,l);obj.updateMatrix();
    blocks.push(obj.matrix.clone());tints.push(...color);details.push(type,rand(),h,w);
  }
  function tower(x,z,base,h,w,dir){
    const color=colors[Math.floor(rand()*colors.length)],l=w*(.6+rand()*.92);
    const y=base+dir*h;
    box(x,base+dir*h*.5,z,w,h,l,color,1);
    if(rand()<.45)box(x,y-dir*.56,z,w+.21,.62,l+.21,color);
    if(rand()<.49){
      box(x,y+dir*3,z,w*.66,6,l*.68,color,1);
      box(x,y+dir*8,z,.66,12,.66,[.026,.021,.064]);
      box(x,y+dir*14,z,1.45,1.47,1.45,pink,2);
    }
    if(rand()<.3)box(x-w/2,y-dir*h*.21,z+l/2,.64,h*.42,.64,color);
  }
  for(let i=0;i<930;i++){
    const a=rand()*4.45-2.225,r=153+Math.pow(rand(),1.53)*820;
    const x=Math.sin(a)*r,z=-Math.cos(a)*r;
    const tip=-128+Math.min(1,(r-150)/400)*103+rand()**2*131;
    const roof=r<259?Math.min(-78,tip):tip;
    tower(x,z,-356,356+roof,9+rand()*24,1);
  }
  for(let i=0;i<222;i++){
    const a=rand()*4-2,r=369+rand()*450;
    const tip=r*(.085+.09*rand()+.069*Math.sin(a*6))+rand()*36;
    tower(Math.sin(a)*r,-Math.cos(a)*r,448,448-tip,10+rand()*20,-1);
  }
  // Towers at the lip of the drop give a close parallax reference.
  for(let i=0;i<35;i++){
    const x=(i%2?-1:1)*(78+rand()*54),z=106-rand()*235;
    tower(x,z,-315,152+rand()*129,9+rand()*16,1);
  }
  function spire(x,z,y,scale){
    function beam(a,b,c,d,w,col,depth=0){
      box(x+scale*(a+c)/2,y+scale*(b+d)/2,z+depth*scale,w*scale,
        scale*Math.hypot(c-a,d-b),w*scale,col,0,-Math.atan2(c-a,d-b));
    }
    for(let side of [-1,1]){
      const radius=i=>side*(3+30*(1-i/20)**2.6);
      for(let j=0;j<20;j++){
        const a=radius(j),b=radius(j+1),bottom=j*7;
        beam(a,bottom,b,bottom+7,1.6,orange);
        beam(a,bottom,-b,bottom+7,.74,j%4===0?gold:orange);
        beam(a,bottom,-a,bottom,.65,orange);
      }
    }
    for(const [h,w] of [[71,27],[125,14]]){
      box(x,y+h*scale,z,w*scale,7*scale,w*scale,orange,1);
      for(const off of [-3.5,1.4,3.5])box(x,y+(h+off)*scale,z,(w+1)*scale,scale,(w+1)*scale,gold);
    }
    for(let j=0;j<10;j++)beam(0,140+j*4,0,144+j*4,2.7-j*.19,j%2?white:orange);
    box(x,y+182*scale,z,2.8*scale,3*scale,2.8*scale,pink,2);
  }
  spire(121,-201,-134,1.03);spire(-163,-272,-166,1.24);
  const geo=new T.BoxGeometry();
  geo.setAttribute('detail',new T.InstancedBufferAttribute(new Float32Array(details),4));
  const buildings=new T.InstancedMesh(geo,new T.ShaderMaterial({
    uniforms,vertexShader:`
      attribute vec4 detail;
      varying vec4 info;varying vec3 tint,n,w,local;
      void main(){
        info=detail;tint=instanceColor;
        vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
        w=p.xyz;local=position;n=normal;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D grain;uniform float time;uniform vec3 dusk;
      varying vec4 info;varying vec3 tint,n,w,local;
      void main(){
        float dist=length(w-cameraPosition);
        vec3 c=tint;
        if(info.x==1.){
          vec2 face=vec2(abs(n.z)>.5?local.x:local.z,local.y)*info.wz;
          vec2 cell=face/vec2(1.9+info.y*1.3,3.3)+info.y*96.;
          vec3 id=texture2D(grain,(floor(cell)+.5)/256.).rgb;
          vec2 a=abs(fract(cell)-.5);
          vec2 aa=min(fwidth(cell)*.45,vec2(.28));
          vec2 glass=1.-smoothstep(vec2(.36,.26)-aa,vec2(.37,.27)+aa,a);
          float pane=glass.x*glass.y;
          float floorLight=texture2D(grain,vec2(info.y,floor(cell.y)/256.)).r;
          float on=step(.57,id.r*.64+floorLight*.36);
          vec3 lit=mix(vec3(.29,.61,1.),vec3(1.,.63,.31),id.g);
          float band=1.-smoothstep(.25,.77,abs(mod(face.y+info.y*30.,29.)-14.5));
          c=vec3(.004,.006,.024)+tint*.008;
          if(abs(n.y)<.5){
            c+=lit*on*pane*(.15+id.b*.94);
            c+=tint*band*(info.y>.64?.62:.04);
            c+=tint*.34*step(.92,id.b)*pane;
            c*=.72+.28*abs(n.z);
          }else{
            c+=vec3(.02,.023,.05)*id.r;
            c+=tint*.29*smoothstep(.455,.49,max(abs(local.x),abs(local.z)));
          }
        }else if(info.x>1.5)c*=.3+1.7*step(.5,sin(time*4.+info.y*30.));
        float fog=1.-exp(-dist*.0019);
        vec3 haze=mix(vec3(.026,.018,.107),dusk*.65,.65+.35*sin(w.y*.027));
        gl_FragColor=vec4(mix(c,haze,fog),1.);
      }`
  }),blocks.length);
  blocks.forEach((m,i)=>buildings.setMatrixAt(i,m));
  buildings.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3);
  buildings.frustumCulled=false;buildings.renderOrder=5;group.add(buildings);

  // Curved expressways on several levels. UV advances in metres so the
  // two streams of tail lights can travel independently of the rider.
  const pos=[],uv=[],indices=[];
  for(let i=0;i<8;i++){
    const yaw=i*1.91,r=94+i*25;
    for(let j=0;j<=144;j++){
      const a=yaw+(j-72)*.041;
      const y=-55-i*19+Math.cos(a*2+2*i)*12;
      for(const side of [-1,1]){
        pos.push(Math.sin(a)*(r+side*6)+i*4,y,Math.cos(a)*(r+side*6)-25);
        uv.push(j*.041*r+100*i,side);
      }
      const k=pos.length/3-2;
      if(j)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  const roads=new T.BufferGeometry();
  roads.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  roads.setAttribute('uv',new T.Float32BufferAttribute(uv,2));roads.setIndex(indices);
  const traffic=new T.Mesh(roads,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,
    vertexShader:`varying vec2 lane;
      void main(){lane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 lane;uniform float time;
      void main(){
        float s=sign(lane.y),a=abs(lane.y);
        float t=lane.x+s*time*28.;
        vec3 color=mix(vec3(2.1,.016,.075),vec3(.24,1.24,2.1),step(0.,s));
        float streak=smoothstep(.46,.97,fract(t*.055+.14*sin(.23*t)));
        float cars=(1.-smoothstep(.09,.26,abs(a-.5)))*streak;
        float edge=smoothstep(.82,.98,a);
        gl_FragColor=vec4(vec3(.019,.014,.061)+color*(edge*.51+cars),1.);
      }`
  }));group.add(traffic);

  const sets=drops.map(({start,end},i)=>{
    const o=point((start+end)/2);
    const yaw=i===0?.65:.13;
    return {o,moon:new T.Vector3(Math.sin(yaw),.037,-Math.cos(yaw)).normalize(),
      dusk:new T.Color([0xaf296c,0x413fa5,0xd35150][i])};
  });
  return d=>{
    const i=d>=legs[1].end-59?2:d>=drops[0].start-24&&d<=drops[0].end+14?0:-1;
    group.visible=i>=0;
    if(i<0)return;
    const {o,moon,dusk}=sets[i];
    group.position.set(o.x,o.y,o.z);
    group.rotation.y=i===2?-.18:0;
    uniforms.dawn.value=Number(i===2);
    uniforms.moon.value.copy(moon);uniforms.dusk.value.copy(dusk);
  };
}
