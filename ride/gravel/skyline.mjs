import * as T from 'https://esm.sh/three@0.181.1';
import {point,hills,descents,clamp} from './trail.mjs?v=ridge1';

// Distant fields follow a horizontal plane below the camera. The bridges
// and both skylines in front of it are actual geometry, with full parallax.
export const horizon=`
  uniform float opening;
  uniform sampler2D haze;
  float cloud(vec2 p){
    return dot(vec4(texture2D(haze,p).r,texture2D(haze,p*2.2).g,
      texture2D(haze,p*4.8).b,texture2D(haze,p*11.).a),vec4(.52,.26,.15,.07));
  }
  vec3 valley(vec3 d,vec3 c,float a){
    float h=d.y;
    vec3 blue=mix(vec3(.93,.903,.787),vec3(.16,.55,.88),smoothstep(-.2,.28,h));
    vec2 p=d.xz*.058/(abs(h-.03)+.11);
    float n=cloud(p);
    blue=mix(blue,vec3(1.,.968,.88),smoothstep(.5,.72,n)*smoothstep(-.12,.14,h));
    float ridge=-.093+.035*sin(a*7.)+.014*sin(a*17.)+.008*sin(a*51.);
    blue=mix(vec3(.46,.64,.72),blue,smoothstep(ridge-.006,ridge,h));
    if(h<-.085){
      vec2 q=c.xz+d.xz*(320.+c.y)/max(.06,-h);
      vec2 uv=mat2(.8,.6,-.6,.8)*q;
      float river=abs(uv.x-175.*sin(uv.y*.006)-76.*sin(uv.y*.013));
      vec2 parcel=uv/vec2(51.,76.);
      vec3 tile=texture2D(haze,(floor(parcel)+.5)/256.).rgb;
      vec3 field=mix(vec3(.11,.31,.23),vec3(.54,.62,.31),tile.g);
      vec2 edge=abs(fract(parcel)-.5);
      field*=.8+.38*texture2D(haze,q*.002).r;
      field*=1.-.2*smoothstep(.44,.5,max(edge.x,edge.y));
      field=mix(field,vec3(.16,.52,.72),1.-smoothstep(18.,27.,river));
      field+=.28*smoothstep(.55,.78,cloud(q*.000025));
      blue=mix(blue,field,.86*smoothstep(.105,.6,-h));
    }
    return blue;
  }`;

export function skyline(scene){
  let seed=7347;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const data=new Uint8Array(256*256*4);
  for(let i=0;i<data.length;i++)data[i]=rand()*256;
  const texture=new T.DataTexture(data,256,256);
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true;
  const uniforms={haze:{value:texture},opening:{value:0},clock:{value:0}};
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:`
      varying vec3 w,n,tint;
      void main(){
        vec4 local=instanceMatrix*vec4(position,1.);
        w=(modelMatrix*local).xyz;
        n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
        tint=instanceColor;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:`
      varying vec3 w,n,tint;
      uniform float opening;
      uniform sampler2D haze;
      void main(){
        vec3 ray=w-cameraPosition;
        float range=length(ray);
        float sun=max(0.,dot(n,normalize(vec3(.44,.7,-.77))));
        vec3 col=tint*(vec3(.43,.54,.68)+sun*vec3(1.1,.94,.73)+max(0.,n.y)*.22);
        vec2 uv=vec2(abs(n.x)>.5?w.z:w.x,w.y)/vec2(2.2,3.2);
        float window=step(.26,fract(uv.x))*step(.45,fract(uv.y))*(1.-abs(n.y))*step(.22,tint.b);
        float pane=texture2D(haze,(floor(uv)+.5)/256.).r;
        col*=1.-window*.32;
        col+=window*step(.93,pane)*vec3(.61,.42,.2);
        float fog=1.-opening*exp(-.00155*range);
        float veil=texture2D(haze,w.xz*.00013).r;
        vec3 sky=mix(vec3(.51,.68,.79),vec3(1.,.945,.82),.37*veil);
        gl_FragColor=vec4(mix(col,sky,fog),1.);
      }`
  });
  const transforms=[],colors=[],part=new T.Object3D();
  const stone=[.56,.53,.46],slate=[.235,.292,.326],copper=[.73,.299,.148],cream=[.85,.797,.664];
  function box(x,y,z,w,h,d,color,yaw=0,roll=0){
    part.position.set(x,y,z);part.rotation.set(0,yaw,roll,'YXZ');part.scale.set(w,h,d);
    part.updateMatrix();transforms.push(part.matrix.clone());colors.push(...color);
  }
  function tower(x,base,z,w,h,dir=1){
    const wall=rand()<.52?stone:slate;
    box(x,base+dir*h*.45,z,w,h*.9,w,wall);
    box(x,base+dir*h*.86,z,w*1.17,h*.055,w*1.2,cream);
    box(x,base+dir*h*.94,z,w*.76,h*.125,w*.76,stone);
    if(h>46){
      box(x,base+dir*h*1.04,z,w*.39,h*.12,w*.39,copper);
      box(x,base+dir*h*1.15,z,w*.079,h*.18,w*.079,slate);
      for(const s of [-1,1])box(x+s*w*.47,base+dir*h*.44,z+w*.45,w*.11,h*.89,w*.16,cream);
    }
  }
  // Elevated towns on Romanesque viaducts, braced on multiple levels.
  function viaduct(x,z,y,yaw,count,span){
    const c=Math.cos(yaw),s=Math.sin(yaw),len=count*span;
    function beam(t,h,l,w,r,d,col,roll=0){
      box(x+c*t+s*l,y+h,z-s*t+c*l,w,r,d,col,yaw,roll);
    }
    beam(0,0,0,len,6,23,stone);beam(0,3,0,len,1.6,25,cream);
    for(let i=0;i<=count;i++){
      const a=i*span-len*.5;
      beam(a,-163,0,13,326,17,slate);
      beam(a,-11,0,18,9,22,cream);
      beam(a,-54,0,15,4,19,stone);
      if(i===count)break;
      const r=span*.5;
      for(let j=0;j<14;j++){
        const b=(j+.5)*Math.PI/14;
        beam(a+r+r*Math.cos(b),-r-5+r*Math.sin(b),0,span*.124,5,17,stone,Math.PI/2+b);
      }
      for(let j=0;j<10;j++){
        const t=a+(j+.5)*span/10,h=3+rand()*8;
        for(const side of [-1,1]){
          beam(t,3+h*.5,side*7,span*.086,h,7,rand()>.54?cream:stone);
          beam(t,3+h,side*7,span*.091,1.6,7.6,rand()>.35?copper:slate);
        }
      }
      if(i%3===1)tower(x+c*a,y+3,z-s*a,16,36+rand()*49);
    }
  }
  viaduct(0,-240,-94,.27,12,74);
  viaduct(10,-380,-146,-.54,12,83);
  viaduct(273,-112,-74,1.31,8,71);
  viaduct(-294,-98,-116,-1.19,8,76);
  for(let i=0;i<740;i++){
    const angle=(rand()-.5)*3.94,r=202+rand()*630;
    const x=r*Math.sin(angle),z=-r*Math.cos(angle);
    const h=23+rand()**3*123,w=8+rand()*23;
    box(x,-304+h*.5,z,w,h,w,rand()<.6?stone:slate);
    if(i%29===0)tower(x,-304,z,w,158+rand()*87);
  }
  // Inverted districts and isolated spires hanging across a band of sky.
  for(let i=0;i<295;i++){
    const a=(rand()-.5)*4.2,r=400+rand()*410;
    const x=r*Math.sin(a),z=-r*Math.cos(a),w=9+rand()*28;
    const tip=r*(.12+.048*Math.sin(8*a)+.11*rand());
    box(x,tip+174,z,w,348,w,rand()<.63?slate:stone);
    if(i%8===0)tower(x,tip+3,z,w*.84,35+rand()*71,-1);
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,transforms.length);
  transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);
  mesh.frustumCulled=false;mesh.renderOrder=6;
  scene.add(mesh);
  // Soft clouds between the player and the distant architecture. Depth
  // testing hides the wisps behind nearby ridges and bridge piers.
  const veil=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 plane;
      void main(){
        plane=uv;
        vec4 center=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        center.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 plane;
      uniform sampler2D haze;
      uniform float opening,clock;
      void main(){
        vec2 p=plane*2.-1.;
        vec2 q=plane*vec2(.048,.016)-vec2(clock*.00055,0.);
        float r=texture2D(haze,q).r*.55+texture2D(haze,q*2.61).g*.31+texture2D(haze,q*6.5).b*.14;
        float edge=dot(p,p)+r*1.33;
        float a=(1.-smoothstep(.64,1.47,edge))*opening;
        vec3 color=mix(vec3(.64,.787,.88),vec3(1.,.967,.892),smoothstep(.13,.84,plane.y+r*.3));
        gl_FragColor=vec4(color,a*.73);
      }`
  });
  const clouds=new T.InstancedMesh(new T.PlaneGeometry(1,1),veil,41);
  for(let i=0;i<clouds.count;i++){
    const angle=(rand()-.5)*4,r=174+rand()*332;
    part.position.set(Math.sin(angle)*r,-(i%3===0?95:38)+37*(rand()-.5),-Math.cos(angle)*r);
    part.rotation.set(0,0,0);
    part.scale.set(55+rand()*160,15+rand()*37,1);part.updateMatrix();
    clouds.setMatrixAt(i,part.matrix);
  }
  clouds.frustumCulled=false;scene.add(clouds);
  const origins=descents.map(({start,end})=>{
    const d=(start+end)/2;
    return {...point(d),y:hills(d)};
  });
  return {uniforms,draw(d,time){
    uniforms.clock.value=time;
    const i=descents.findIndex(({start,end})=>d>=start-39&&d<end+28);
    clouds.visible=mesh.visible=i>=0;
    if(i<0){uniforms.opening.value=0;return}
    const {start,end}=descents[i],origin=origins[i];
    const u=clamp(Math.min((d-start+39)/25,(end+28-d)/21),0,1);
    uniforms.opening.value=u*u*(3-2*u);
    mesh.position.set(origin.x,origin.y,origin.z);
    mesh.rotation.y=[-.15,.25,-.33][i];
    clouds.position.copy(mesh.position);clouds.rotation.y=mesh.rotation.y;
  }};
}
