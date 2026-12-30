import * as T from 'https://esm.sh/three@0.181.1';
import {clamp,point,surface} from './trail.mjs?v=ridge1';

// Bake a soft, irregular plume once. Rotate and expand the same texture
// for each puff. Stones and clods share the draw but have faceted edges.
function plume(){
  const size=64,map=new Uint8Array(size*size);
  for(let i=0;i<map.length;i++){
    const x=(i%size-31.5)/32,y=(Math.floor(i/size)-31.5)/32;
    const n=.16*Math.sin(7*x+Math.cos(12*y))+.12*Math.cos(9*y+2*x)+.08*Math.cos(26*x-16*y);
    const edge=Math.max(0,1-Math.hypot(x,y));
    map[i]=255*clamp(edge*(edge+.41+n),0,1);
  }
  const tex=new T.DataTexture(map,size,size,T.RedFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export function roost(scene){
  const count=240;
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const state=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('info',state);
  const uniforms={scale:{value:1},smoke:{value:plume()}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 info;
      uniform float scale;
      varying vec4 data;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(scale*info.x/max(.4,-p.z),1.,342.);
        data=vec4(info.y*smoothstep(.57,1.65,-p.z),info.z,cos(info.w),sin(info.w));
      }`,
    fragmentShader:`uniform sampler2D smoke;
      varying vec4 data;
      void main(){
        vec2 q=mat2(data.z,data.w,-data.w,data.z)*(gl_PointCoord*2.-1.);
        if(data.y<0.){
          float a=texture2D(smoke,q*.5+.5).r;
          gl_FragColor=vec4(mix(vec3(.74,.52,.32),vec3(1.,.92,.675),-data.y),a*data.x);
        }else{
          float h=max(max(abs(q.y-.13*q.x)*1.33,abs(q.x+.19*q.y)),abs(q.x-q.y)*.84);
          if(h>.87)discard;
          vec3 stone=mix(vec3(.24,.164,.11),vec3(.64,.515,.361),data.y);
          float light=.76+.24*step(q.y,.08)+.61*step(.4,q.x-q.y);
          gl_FragColor=vec4(stone*light,data.x);
        }
      }`
  });
  const cloud=new T.Points(geo,mat);
  cloud.frustumCulled=false;scene.add(cloud);
  const rut=skidTrace(scene);
  const particles=Array.from({length:count},()=>({life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:0,tone:0,alpha:0,spin:0,age:0}));
  let head=0,carry=0,smoke=0,landings=0,last=null;
  const rand=Math.random;
  return (p,dt,x,z,yaw,scale)=>{
    rut(p,yaw);
    if(last!==p){
      for(const b of particles)b.life=0;
      last=p;landings=0;carry=smoke=0;
    }
    const burst=landings!==p.landings?p.impact:0;
    landings=p.landings;
    const sin=Math.sin(yaw),cos=Math.cos(yaw),wet=p.mud>.12;
    const skid=p.slip,pressure=clamp(p.v/12,0,1.25);
    const scatter=1+skid*1.7+burst*2;
    if(!p.air&&p.v>1){
      carry+=dt*pressure*((wet?168:26)+skid*184)+burst*39;
      smoke+=wet?0:dt*pressure*(5+skid*75)+burst*21;
      function emit(fog){
        const b=particles[head];head=(head+1)%count;
        const lateral=(rand()-.5)*(burst?1.18:.14);
        const back=.43+(burst?rand()*.16:rand()*Math.min(.46,dt*p.v));
        const spread=(rand()-.5)*3.46*scatter-p.drift*7.2;
        const launch=(rand()*.85+.33)*scatter;
        b.x=x-sin*back+cos*lateral;b.z=z+cos*back+sin*lateral;
        b.y=p.y+.066-back*Math.sin(p.pitch)+(fog?.14:0);
        b.vx=cos*spread-sin*launch;b.vz=sin*spread+cos*launch;
        b.vy=.55+rand()*(wet?5.5:scatter*1.98);
        b.age=0;b.life=fog?.57+rand()*.45:.34+rand()*.2;
        b.spin=(rand()-.5)*(fog?6:27);
        b.alpha=fog?.21+.5*skid+.33*burst:.97;
        b.size=fog?.47+rand()*.49:(.021+rand()**2*.066)*Math.min(1.35,scatter);
        b.tone=fog?-.12-rand()*.84:wet?rand()*.16:rand();
      }
      while(carry>=1){emit(false);carry--}
      while(smoke>=1){emit(true);smoke--}
    }
    let n=0;
    for(const b of particles){
      if(b.age>=b.life)continue;
      const fog=b.tone<0;
      b.age+=dt;
      const t=Math.min(1,b.age/b.life);
      if(fog){
        b.vx*=1-1.9*dt;b.vz*=1-1.9*dt;b.vy*=1-2.6*dt;
      }else b.vy-=9.81*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      pos.setXYZ(n,b.x,b.y,b.z);
      state.setXYZW(n++,b.size*(fog?1+4*t:1),b.alpha*(1-t*t),b.tone,(b.age+.6)*b.spin);
    }
    uniforms.scale.value=scale;
    geo.setDrawRange(0,n);cloud.visible=n>0;
    if(n)state.needsUpdate=pos.needsUpdate=true;
  };
}

// A short, feathered track follows the sliding contact patch. Reuse a
// fixed strip and break it whenever the wheel lifts or regains grip.
function skidTrace(scene){
  const n=44,geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(6*n),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(4*n),2).setUsage(T.DynamicDrawUsage);
  const indices=[];
  for(let i=0;i<n-1;i++){const k=2*i;indices.push(k,k+1,k+2,k+2,k+1,k+3)}
  geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setIndex(indices);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;
      void main(){
        float coverage=1.-smoothstep(.21,1.,abs(coord.x));
        gl_FragColor=vec4(.094,.055,.032,coord.y*coverage);
      }`
  });
  mat.forceSinglePass=true;
  const strip=new T.Mesh(geo,mat);strip.frustumCulled=false;strip.renderOrder=-1;scene.add(strip);
  let count=0,previous=null,d=-1;
  return (p,yaw)=>{
    if(previous!==p){previous=p;count=0;d=-1}
    const active=!p.air&&p.slip>.12&&p.v>1;
    if(active){
      if(d<0||p.d-d>.7)count=0;
      if(p.d-d>.11){
        d=p.d;
        const s=d-.43,x=p.lane-.43*Math.sin(yaw-point(s).yaw),width=.048+.073*p.slip;
        pos.array.copyWithin(6,0);uv.array.copyWithin(4,0);
        for(let j=0;j<2;j++){
          const sign=2*j-1,lane=x+sign*width,q=point(s,lane);
          pos.setXYZ(j,q.x,surface(s,lane)+.013,q.z);
          uv.setXY(j,sign,.48*p.slip);
        }
        count=Math.min(n,count+1);
        pos.needsUpdate=uv.needsUpdate=true;
        geo.setDrawRange(0,Math.max(0,count-1)*6);
      }
    }else if(p.d-d>5||p.v<1)count=0;
    strip.visible=count>1;
  };
}
