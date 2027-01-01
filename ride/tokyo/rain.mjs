import * as T from 'https://esm.sh/three@0.181.1';
import {point} from './relay.mjs?v=routes1';
import {canals} from './waterfront.mjs?v=routes1';

// Small rings in world coordinates, shared by the pools and wet road.
export const rings=`
  vec2 rainRing(vec2 p,float time){
    vec2 grid=p*1.68;
    float seed=texture2D(grain,(floor(grid)+.5)/256.).r;
    vec2 delta=fract(grid)-.5+.3*(fract(seed*vec2(21.,43.))-.5);
    float t=fract(time*1.48+seed*7.);
    float radius=length(delta);
    float w=radius-t*.32;
    float wave=cos(139.*w)*(1.-smoothstep(.0,.061,abs(w)));
    return delta*wave*(1.-t)*step(.56,seed)*smoothstep(0.,.06,t);
  }`;

// One bank is visible at a time. Reproject the street reflection through
// a moving water normal. The canal is just below the paving stones.
export function waterways(scene,mirror,vp,clock,grain){
  const water=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{clock,grain,mirror:{value:mirror},vp:{value:vp}},
    vertexShader:`varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 p;
      uniform sampler2D grain,mirror;uniform mat4 vp;uniform float clock;
      ${rings}
      float oval(vec2 v,vec2 size){return 1.-smoothstep(.88,1.,length(v/size));}
      vec3 carp(vec3 water, vec2 q, float t, vec3 scales){
        q.y+=.041*sin(4.*t+12.*q.x)*smoothstep(-.09,.36,q.x);
        vec2 fin=vec2(q.x-.018,abs(q.y)-.086);
        float fins=oval(vec2(fin.x-.63*fin.y,fin.y),vec2(.044,.052));
        float tail=oval(vec2(q.x-.302-abs(q.y)*.81,q.y),vec2(.085,.084));
        float body=oval(q,vec2(.292,.087-.148*q.x));
        float fleck=texture2D(grain,q*.056+.085).r;
        vec3 ink=mix(vec3(.87,.19,.027),scales,smoothstep(.4,.54,fleck));
        ink*=.76+.23*cos(q.y*24.);
        ink*=1.-.86*oval(vec2(q.x+.208,abs(q.y)-.068),vec2(.013,.014));
        water=mix(water,scales,.37*max(tail,fins));
        return mix(water,ink,body*.83);
      }
      void main(){
        vec2 q=p.xz;
        float t=clock;
        vec2 n=vec2(texture2D(grain,q*.017+.011*t).r,texture2D(grain,q*.031-.013*t).r)-.5;
        vec2 wave=rainRing(q,t);
        vec2 curl=n+.27*sin(q.yx*vec2(8.,13.)+t*2.)+wave*5.;
        vec4 r=vp*vec4(p,1.);
        vec2 uv=r.xy/r.w*.5+.5+curl*vec2(.008,.023);
        vec3 glints=texture2D(mirror,uv).rgb;
        vec3 pool=vec3(.009,.046,.047)*(.79+.42*n.x);
        if(distance(q,vec2(5.8,-12.))<3.){
          for(int i=0;i<4;i++){
            float a=.31*t+float(i)*1.57;
            vec2 u=vec2(cos(a),sin(a));
            vec2 v=q-vec2(5.8,-12.)-u*(.68+.24*float(i))+curl*.024;
            vec2 local=vec2(dot(v,vec2(u.y,-u.x)),dot(v,u));
            pool=carp(pool,local,t+float(i),i==1?vec3(.88,.51,.05):vec3(.85,.84,.72));
          }
        }
        float grazing=1.-normalize(cameraPosition-p).y;
        vec3 c=pool+glints*(.15+.52*grazing*grazing)+vec3(.36,.62,.72)*length(wave);
        gl_FragColor=vec4(mix(c,vec3(.044,.079,.096),smoothstep(19.,65.,length(cameraPosition-p))),1.);
      }`
  }));
  scene.add(water);
  return {water,update(d){
    const bay=canals.find(({first,last})=>d>=first*6-50&&d<last*6+11);
    if(!bay)return false;
    const mid=point(3*(bay.first+bay.last),bay.side*5.28);
    water.position.set(mid.x,mid.y-.09,mid.z);
    water.rotation.set(-Math.PI/2,-mid.yaw,0,'YXZ');
    water.scale.set(6.96,6*(bay.last-bay.first+1),1);
    return true;
  }};
}

// Rain is a single batch of lines in a repeating world-space volume.
// Wrap each axis relative to the camera to avoid restarting at cuts.
export function rainfall(scene,clock){
  const pos=[],geometry=new T.BufferGeometry();
  for(let i=0;i<2400;i++){
    const x=Math.random()*19,y=Math.random()*11,z=Math.random()*19;
    pos.push(x,y,z,x,y,z);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const rain=new T.LineSegments(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock},
    vertexShader:`uniform float clock;varying float opacity;
      void main(){
        vec3 size=vec3(19.,11.,19.);
        vec3 speed=vec3(.46,-7.5-fract(position.x)*2.,.13);
        vec3 rel=mod(position+speed*clock-cameraPosition+.5*size,size)-.5*size;
        float tail=mod(float(gl_VertexID),2.);
        vec3 p=cameraPosition+rel+tail*speed*.014;
        opacity=(1.-tail*.91)*.24*smoothstep(.64,2.5,length(rel))*(1.-smoothstep(6.,9.5,length(rel)));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying float opacity;
      void main(){gl_FragColor=vec4(.46,.66,.72,opacity);}`
  }));
  rain.frustumCulled=false;scene.add(rain);return rain;
}
