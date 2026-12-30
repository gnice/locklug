import * as T from 'https://esm.sh/three@0.181.1';
import {point,surface,width,exposed,bend,mud,jumps,hazards,finish,clamp} from './trail.mjs?v=ridge1';

function random(seed){
  let x=seed;
  return ()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);
}
function noiseMap(){
  const data=new Uint8Array(512*512*4),rand=random(886);
  for(let i=0;i<data.length;i++)data[i]=rand()*256;
  const t=new T.DataTexture(data,512,512);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
  return t;
}

// Cutouts for distant crowns, fern beds and trailside race markings.
// All foliage shares one mipmapped sheet and one draw per forest section.
function woodland(){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=2048;
  const c=canvas.getContext('2d'),rand=random(991),tiles={};
  function area(name,x,y,w,h){
    tiles[name]=[(x+2)/2048,1-(y+h-2)/2048,(w-4)/2048,(h-4)/2048];
    c.setTransform(1,0,0,1,x,y);
  }
  function line(x,y,a,b,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function leaf(x,y,a,b,w,color){
    const dx=a-x,dy=b-y,m=Math.hypot(dx,dy)||1,u=dy/m*w,v=-dx/m*w;
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.57+u,y+dy*.57+v,a,b);
    c.quadraticCurveTo(x+dx*.36-u*.67,y+dy*.36-v*.67,x,y);c.fill();
  }
  for(let k=0;k<4;k++){
    area('fir'+k,k*512,0,512,1024);
    c.save();c.beginPath();c.rect(0,0,512,1024);c.clip();
    line(256,26,256,1024,9,'#473528');
    for(let j=0;j<145;j++){
      const f=1-j/145,y=20+(765+k*53)*f;
      const off=j%2?1:-1,len=off*(19+211*Math.pow(f,.71))*(.26+.74*rand());
      const slope=rand()*.34+.09;
      const col=['#132e23','#1a3b2a','#254931','#345535','#4e693d','#718444'][Math.floor(rand()*3.6+(1-f)*1.1+(off<0?.95:0))];
      line(256,y,256+len,y+Math.abs(len)*slope,3,col);
      for(let i=0;i<26;i++){
        const t=rand(),x=256+len*t,h=y+Math.abs(len)*t*slope,dy=(rand()-.43)*75*(1.25-t*.69);
        leaf(x,h,x+off*(10+rand()*29),h+dy,6+rand()*15,col);
        for(let a=0;a<3;a++)line(x+off*a*5,h+dy*a*.19,x+off*(14+rand()*20),h+dy+rand()*15,1.65,col);
      }
    }
    c.restore();
  }
  for(let k=0;k<4;k++){
    area('fern'+k,k*512,1024,512,512);
    c.save();c.beginPath();c.rect(0,0,512,512);c.clip();
    for(let i=0;i<(k===0?400:24);i++){
      const x=256+(rand()-.5)*(k===0?370:43),s=rand()*2-1;
      const reach=s*(k===0?115:236),h=(154+rand()*305)*(1-.52*Math.abs(s));
      const tint=['#26452a','#587130','#94a845','#c8c054','#84973c','#3a602f'][Math.floor(rand()*6)];
      if(!k){leaf(x,512,x+reach,512-h*.78,4+rand()*10,tint);continue}
      let a=x,b=511;
      for(let j=1;j<=18;j++){
        const t=j/18,u=x+reach*t*t,v=511-h*t*(1.51-.51*t);
        line(a,b,u,v,3*(1.13-t),tint);
        const len=(1-t)*31+5;
        for(let sign of [-1,1])leaf(u,v,u+sign*len+reach*t*.09,v-len*(.37+rand()*.7)+sign*s*len*.8,k===2?18:7,tint);
        if(k===3&&j>12){c.fillStyle=rand()<.5?'#ffbe4c':'#fff1aa';c.beginPath();c.arc(u+rand()*13-6,v,4+rand()*6,0,7);c.fill()}
        a=u;b=v;
      }
    }
    c.restore();
  }
  for(const [i,word] of ['GNICE','TANO','FINISH','GRAVEL'].entries()){
    area(word,(i%2)*768,1536+Math.floor(i/2)*256,768,256);
    c.fillStyle=i===1?'#ec5620':i===3?'#182e29':'#f3ff61';c.fillRect(0,0,768,256);
    c.fillStyle=i===0||i===2?'#102824':'#fffadf';c.font='italic 1000 186px Arial';c.textAlign='center';c.fillText(word,380,197,680);
  }
  for(const [i,name] of ['left','right','jump','warning'].entries()){
    area(name,1536+i%2*256,1536+Math.floor(i/2)*256,256,256);
    c.save();c.translate(128,128);c.fillStyle=i===3?'#fc5f19':'#ecff51';c.fillRect(-128,-128,256,256);
    c.strokeStyle='#18261b';c.lineWidth=10;c.strokeRect(-116,-116,232,232);
    c.rotate([-Math.PI/2,Math.PI/2,0,0][i]);
    if(i===3){c.fillStyle='#1c1c14';c.font='1000 200px Arial';c.fillText('!',0,70)}
    else{c.lineJoin='miter';c.lineWidth=38;c.beginPath();c.moveTo(-76,45);c.lineTo(0,-41);c.lineTo(76,45);c.stroke()}
    c.restore();
  }
  const tex=new T.CanvasTexture(canvas);tex.anisotropy=4;
  return {tex,tiles};
}

const vertex=`
  uniform float breeze;
  attribute vec3 tint;
  attribute vec4 info;
  varying vec3 w,albedo;
  varying vec4 v;
  varying vec2 t;
  void main(){
    w=position;v=info;t=uv;albedo=tint;
    if(info.x==0.&&info.y==0.&&info.z>0.){
      float flutter=sin(breeze+dot(position.xz,vec2(.73,.31)));
      w.x+=.024*flutter;w.z+=.014*flutter;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }`;
const light=`
  uniform sampler2D grain;
  uniform vec3 sun;
  varying vec3 w,albedo;
  varying vec4 v;
  varying vec2 t;
  float noise2(vec2 q){return texture2D(grain,q).r;}
  float dapple(vec3 p){
    vec2 q=p.xz-sun.xz*p.y/sun.y;
    float d=.58*noise2(q*.00039)+.27*noise2(q*.0015)+.15*noise2(q*.007);
    return smoothstep(.432,.64,d);
  }
  vec3 mist(vec3 rgb){
    vec3 ray=w-cameraPosition;
    float dist=length(ray),direct=max(0.,dot(ray/dist,sun));
    float haze=1.-exp(-dist*(.015+max(0.,-ray.y)*.0006));
    vec3 sky=mix(vec3(.41,.615,.64),vec3(1.,.824,.55),pow(direct,5.));
    return mix(rgb,sky,haze)+vec3(1.,.63,.21)*pow(direct,34.)*min(.43,dist*.012);
  }`;
const ground=light+`
  uniform mat4 sunSpace;
  uniform sampler2D shadeDepth;
  uniform sampler2D aggregate;
  uniform vec4 shadow;
  uniform float clearance;
  void main(){
    vec2 q=w.xz;
    vec4 grit=texture2D(aggregate,q*.3125);
    vec4 sand=texture2D(grain,q*.141);
    vec4 patches=texture2D(grain,q*.0027);
    float warm=dapple(w);
    vec3 projected=(sunSpace*vec4(w,1.)).xyz;
    float border=max(abs(projected.x),abs(projected.y));
    float shade=0.;
    if(border<1.){
      vec2 uv=projected.xy*.5+.5;
      vec2 grid=uv*640.-.5;
      vec2 f=fract(grid);
      vec2 origin=(floor(grid)+.5)/640.;
      vec2 texel=vec2(1./640.,0.);
      vec4 z=vec4(texture2D(shadeDepth,origin).r,texture2D(shadeDepth,origin+texel.xy).r,
                  texture2D(shadeDepth,origin+texel.yx).r,texture2D(shadeDepth,origin+texel.xx).r);
      vec4 hit=step(z,vec4(projected.z*.5+.4994));
      shade=mix(mix(hit.x,hit.y,f.x),mix(hit.z,hit.w,f.x),f.y)*(1.-smoothstep(.66,.99,border));
    }
    warm*=1.-.91*shade;
    float dist=abs(t.x);
    float line=abs(dist-.8+.18*sin(t.y*.39)+.11*patches.r);
    float track=1.-smoothstep(.06,.33,line);
    float grass=smoothstep(v.x-.41,v.x+.45,dist+.93*(patches.g-.5)+.24*(grit.b-.5));
    float wet=1.-smoothstep(.68,1.04,v.y+.31*(patches.g-.5)+.1*(grit.b-.5));
    // Packed sand in the tyre lanes, loose granite on the shoulders.
    float pebbles=grit.a*(1.-.63*track);
    vec3 dirt=mix(vec3(.31,.192,.119),vec3(.77,.571,.365),.21+.7*patches.b);
    dirt=mix(dirt,vec3(.58,.529,.46),pebbles*(.39+.42*patches.a));
    float mineral=.44+grit.b*.91+.17*sand.b;
    dirt*=mineral*(.9+patches.a*.21-.15*track);
    vec3 moss=mix(vec3(.063,.114,.052),vec3(.41,.456,.145),patches.b*.97);
    moss*=mineral*(.69+.59*texture2D(grain,q*.035).g);
    float cliff=smoothstep(v.x+.8,v.x+2.4,dist);
    vec3 color=mix(dirt,moss,grass);
    vec3 facet=normalize(cross(dFdx(w),dFdy(w)));
    if(cliff>0.){
      vec2 face=vec2(abs(facet.x)>.6?w.z:w.x,w.y);
      vec3 shale=texture2D(grain,face*.006).rgb;
      vec3 chips=texture2D(aggregate,face*.18).rgb;
      float band=.47+.19*sin(w.y*4.+shale.g*3.+face.x*1.3);
      vec3 mineral=mix(vec3(.24,.22,.205),vec3(.68,.61,.49),shale.r);
      color=mix(color,mineral*(band+.73*chips.b+.22*shale.b),cliff*(1.-smoothstep(.55,.94,abs(facet.y))));
    }
    color=mix(color,vec3(.27,.152,.087)*mineral,wet);
    color*=mix(vec3(.57,.65,.74),vec3(1.29,1.13,.83),warm);
    float pool=1.-smoothstep(.42,.65,v.y+.31*(patches.g-.5)+.09*grit.b);
    // Use the actual bank and slope for specular response. Gravel has
    // a rough micro-normal, standing water a smooth, rippled surface.
    vec3 eye=normalize(cameraPosition-w);
    vec3 N=facet;
    N*=sign(N.y);
    N.xz+=mix((grit.rg-.5)*(1.2+pebbles)+.13*(sand.rg-.5),.042*(patches.rg-.5),pool);
    N=normalize(N);
    float relief=dot(N,sun);
    color*=1.+(.52*warm+.23)*(relief-sun.y)*(1.-pool);
    vec3 reflection=reflect(-eye,N);
    float sunDot=max(0.,dot(reflection,sun));
    float rim=pow(1.-clamp(dot(eye,N),0.,1.),3.);
    float spec=pow(sunDot,22.)*(.08+.28*wet)+pow(sunDot,128.)*(.23+.71*wet);
    float sparkle=smoothstep(.74,.99,sand.a)*pebbles*.44;
    color+=vec3(1.,.83,.52)*warm*(spec+sparkle*(.28+rim))*(1.-grass);
    if(pool>0.){
      vec2 reflectedTrees=reflection.xz/(.26+abs(reflection.y))+.035*w.xz;
      float canopy=smoothstep(.32,.68,noise2(reflectedTrees*.019)+.42*reflection.y);
      vec3 sky=mix(vec3(.10,.18,.16),vec3(.67,.823,.92),canopy);
      vec3 water=mix(vec3(.24,.155,.085),sky,.32+.63*rim);
      water+=vec3(1.,.84,.56)*(.83*pow(sunDot,55.)+.14*warm);
      color=mix(color,water,pool);
    }
    vec2 delta=q-shadow.xy;
    vec2 r=vec2(dot(delta,shadow.zw),dot(delta,vec2(-shadow.w,shadow.z)));
    float contact=exp(-2.*r.x*r.x-30.*r.y*r.y)/(1.+clearance*7.);
    float occlusion=.32*exp(-1.8*dot(r,r))/(1.+3.*clearance);
    color*=1.-.76*min(occlusion+contact,1.);
    color*=(1.-.38*v.z)*(1.-.235*shade);
    gl_FragColor=vec4(mist(color),1.);
  }`;
const plants=light+`
  uniform sampler2D aggregate;
  uniform sampler2D atlas;
  void main(){
    vec4 a=texture2D(atlas,t);
    if(v.x<.5&&a.a<.43)discard;
    vec3 color=albedo;
    float day=dapple(w);
    if(v.x<.5){
      color*=a.rgb;
      if(v.y<.5)color*=mix(vec3(.53,.65,.7),vec3(1.4,1.2,.82),day)*(.51+v.z*.64);
    }else{
      if(v.x<1.5){
        // Cylindrical coordinates keep the grain aligned with each log.
        vec2 q=t;
        q.x+=.041*noise2(t*vec2(.017,.002))+.019*noise2(t*vec2(.038,.004));
        vec3 ridges=texture2D(grain,q*vec2(.069,.005)).rgb;
        float fissure=smoothstep(.18,.45,ridges.r*.63+.37*noise2(q*vec2(.031,.002)));
        vec3 bark=texture2D(aggregate,q*vec2(.73,.068)).rgb;
        color*=.53+.46*fissure+.39*ridges.g+.53*(bark.b-.5)+.22*(bark.r-.5);
        color*=.68+.32*smoothstep(0.,2.4,t.y);
      }else {
        vec3 facet=normalize(cross(dFdx(w),dFdy(w)));
        vec3 axis=facet*facet;
        vec3 fleck=texture2D(aggregate,w.xz*.48).rgb*axis.y+
                   texture2D(aggregate,w.xy*.48).rgb*axis.z+
                   texture2D(aggregate,w.zy*.48).rgb*axis.x;
        vec3 cracks=texture2D(grain,w.xz*.012).rgb*axis.y+
                    texture2D(grain,w.xy*.012).rgb*axis.z+
                    texture2D(grain,w.zy*.012).rgb*axis.x;
        float seam=noise2((w.xz+vec2(.75,-.91)*w.y)*.053);
        float lichen=smoothstep(.42,.69,.47*cracks.g+.26*seam+.27*fleck.b+.31*(v.y-.59));
        color=mix(color,color*vec3(.84,1.28,.39),lichen);
        color*=.36+.6*cracks.r+.62*fleck.b+.22*seam;
        facet.xz+=.49*(fleck.rg-.5);
        vec3 glint=reflect(normalize(w-cameraPosition),normalize(facet));
        color+=vec3(.87,.76,.52)*pow(max(0.,dot(glint,sun)),19.)*.66;
      }
      color*=mix(vec3(.57,.66,.73),vec3(1.28,1.07,.74),day);
    }
    gl_FragColor=vec4(mist(color),1.);
  }`;

export function grove(scene,sun,lightUniforms){
  const {tex,tiles}=woodland(),shadow=new T.Vector4();
  const uniforms={breeze:{value:0},...lightUniforms,clearance:{value:0},shadow:{value:shadow},sun:{value:sun},grain:{value:noiseMap()},atlas:{value:tex}};
  // Keep the trail usable while the worker prepares the fine relief.
  const tile=new T.DataTexture(new Uint8Array([128,128,135,64]),1,1);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true;
  tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;
  tile.anisotropy=4;tile.needsUpdate=true;uniforms.aggregate={value:tile};
  function install(data){
    tile.dispose();tile.image={data,width:1024,height:1024};tile.needsUpdate=true;
  }
  function fallback(){import('./aggregate.mjs?v=1').then(m=>install(m.aggregate()))}
  try{
    const worker=new Worker(new URL('./aggregate.mjs?v=1',import.meta.url),{type:'module'});
    worker.onmessage=e=>{worker.terminate();install(e.data)};
    worker.onerror=()=>{worker.terminate();fallback()};
  }catch{fallback()}
  const material=fragmentShader=>new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader});
  const soil=material(ground),trees=material(plants);
  // Precompute weathered boulder variants. Tiny chips share a cheap mesh.
  // Collapse repeated face corners once, then reuse the compact
  // topology for every rock and the depth pass.
  function indexed(shape){
    const map=new Map(),positions=[],ids=[],p=shape.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const key=[x,y,z].map(v=>Math.round(v*10000)).join('/');
      if(!map.has(key)){map.set(key,positions.length/3);positions.push(x,y,z)}
      ids.push(map.get(key));
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(ids);geo.computeVertexNormals();
    return geo;
  }
  const chip=indexed(new T.IcosahedronGeometry(1,0));
  const stones=Array.from({length:12},(_,i)=>{
    const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const r=1+.125*Math.sin(x*5+y*2+i)*Math.cos(6*z-i)+.057*Math.sin(15*y+11*z+i);
      p.setXYZ(j,x*r,Math.min(.86,y*r)+.093*x,z*r);
    }
    return indexed(g);
  });
  function* section(id){
    const pos=[],uv=[],info=[],tint=[],index=[],rand=random(38021+id*671);
    const start=id*40,end=start+40;
    function vert(x,y,z,u,v,col,a=0,b=0,c=0){
      pos.push(x,y,z);uv.push(u,v);info.push(a,b,c,0);tint.push(...col);
    }
    function quad(i,n=2){index.push(i,i+1,i+n,i+n,i+1,i+n+1)}
    const white=[1,1,1];
    // The first two metres beyond the track follow its banking, then
    // become the forest floor. The same function roots the undergrowth.
    function floor(d,x){
      const edge=width(d),excess=Math.max(0,Math.abs(x)-edge);
      const y=surface(d,clamp(x,-edge,edge));
      if(!excess)return y;
      const reveal=exposed(d);
      const skirt=(5.4+1.5*Math.sin(d*.33)+.52*Math.cos(d*1.91))*Math.max(0,excess-8)**2;
      const bank=excess*(.21+.25*Math.sin(d*.054+Math.sign(x)*2)+.15*Math.cos(x*.48+d*.18));
      if(!reveal)return y+bank-skirt;
      // Grass gives way to a crumbling lip. Keep the whole rideable width
      // on the same collision surface, with the abyss beyond the shoulder.
      const wall=x<0?clamp(.61+.68*Math.sin(.068*d+.63),0,1):0;
      const lip=Math.max(0,excess-.89-.21*Math.sin(d*.92));
      const ridge=Math.min(1,lip*.4);
      const crest=wall*ridge*(7.4+1.6*Math.sin(d*.54)+.85*Math.cos(x*4+d*1.17));
      const cliff=crest-(1-wall)*lip*3.7-2.75*Math.max(0,lip-3.3);
      return y+bank*(1-reveal)+reveal*(cliff-.21*excess)-skirt;
    }
    const columns=[-15,-13,-11,-10,-7,-5,-4,-3.5];
    for(let j=-12;j<=12;j++)columns.push(j*.25);
    columns.push(3.5,4,5,7,10,11,13,15);
    const obstacles=hazards.filter(([s])=>s>=start-2&&s<=end+2);
    const puddles=mud.filter(([s])=>s>=start-7&&s<=end+7);
    for(let i=0;i<=80;i++){
      if(i&&i%28===0)yield;
      const d=start+i*.5,edge=width(d);
      for(const [j,x] of columns.entries()){
        const p=point(d,x);
        let wet=2;
        for(const [s,l,r] of puddles)wet=Math.min(wet,((d-s)/5.6)**2+((x-l)/r)**2);
        if(i<80&&j+1<columns.length)quad(pos.length/3,columns.length);
        let shade=0;
        for(const [s,l,,r] of obstacles)shade=Math.max(shade,Math.exp(-((d-s)**2)*4-((x-l)/r)**4));
        vert(p.x,floor(d,x),p.z,x,d,white,edge,wet,shade);
      }
    }
    const dirtCount=index.length;
    function card(name,x,y,z,w,h,angle,gain=1,banner=false){
      const [a,b,u,v]=tiles[name],dx=Math.cos(angle)*w*.5,dz=Math.sin(angle)*w*.5;
      const color=[gain,gain,gain];
      quad(pos.length/3);
      for(let j=0;j<=1;j++)for(const sign of [-1,1])
        vert(x+sign*dx,y+h*j,z+sign*dz,a+(sign>0?u:0),b+j*v,color,0,+banner,j);
    }
    function stick(from,to,r,top,col,sides=7){
      const length=to.distanceTo(from);
      const axis=to.clone().sub(from).normalize();
      const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
      const v=new T.Vector3().crossVectors(axis,u);
      for(let j=0;j<=sides;j++){
        const angle=j*6.283185/sides,dir=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
        const lum=.66+.36*dir.dot(sun)+.11*rand();
        if(j<sides)quad(pos.length/3);
        for(const [p,radius,h] of [[from,r,0],[to,top,1]]){
          const q=p.clone().addScaledVector(dir,radius);
          vert(q.x,q.y,q.z,r*angle,length*h,col.map(c=>c*lum),1,0,h);
        }
      }
    }
    function rock(p,y,r,obstacle=false){
      const stone=r<.16?chip:stones[Math.floor(Math.abs(p.x*52+p.z*11))%stones.length];
      const g=stone.attributes.position,n=stone.attributes.normal;
      const a=rand()*Math.PI,c=Math.cos(a),s=Math.sin(a),aspect=obstacle?1:.56+.69*rand();
      const sx=sun.x*c-sun.z*s,sz=sun.z*c+sun.x*s;
      const offset=pos.length/3;
      for(const id of stone.index.array)index.push(offset+id);
      for(let j=0;j<g.count;j++){
        const bright=.75+.26*(sx*n.getX(j)+sun.y*n.getY(j)+sz*n.getZ(j))+.21*n.getY(j);
        const x=g.getX(j),z=g.getZ(j)*.87;
        vert(p.x+r*(x*c+z*s),y+r*.86*g.getY(j)*aspect,p.z+r*(z*c-x*s),
          0,0,[.456*bright,.432*bright,.395*bright],2,obstacle?0:g.getY(j));
      }
    }
    const brown=[.47,.29,.18];
    const canyon=start>=400&&start<800,ridge=start>=800;
    for(const s of [-1,1]){
      // Open up the valley side of the final descent.
      const meadow=ridge&&s===1&&start<1160;
      for(let j=0;j<(meadow?0:canyon?89:72);j++){
        const d=start+rand()*40,near=j<(canyon?20:15);
        const x=s*(width(d)+(near?1.32+rand()*4:5+rand()*5.8));
        const p=point(d,x),y=floor(d,x);
        const size=rand(),h=10+size*16;
        if(exposed(d)>.07||Math.abs(x)>width(d)+8)continue;
        if(!near&&Math.abs(bend(d)*x)>.63)continue;
        if(near){
          const r=.13+size**2*.54,base=new T.Vector3(p.x,y-1.1,p.z);
          const top=base.clone().add(new T.Vector3(rand()-.5,h,rand()-.5));
          stick(base,top,r,.025,brown,9);
          if(r>.31){
            const root=base.clone();root.y+=1.84;
            for(let k=0;k<5;k++){
              const a=k*1.2566+size*12;
              const tip=base.clone().add(new T.Vector3(Math.cos(a)*r*2.35,.94,Math.sin(a)*r*2.35));
              stick(root,tip,r*.65,r*.15,brown,5);
            }
          }
          for(let b=0;b<3;b++){
            const a=rand()*6.28,origin=base.clone();origin.y+=2.9+rand()*5;
            stick(origin,origin.clone().add(new T.Vector3(Math.sin(a)*1.47,.16+rand(),Math.cos(a)*1.47)),.081,.012,brown,4);
          }
        }
        for(let j=0;j<(near?2:1);j++)card('fir'+Math.floor(rand()*4),p.x,y+(near?2.3:-3),p.z,h*(.29+.18*rand()),h,rand()*.8-.4+(near?j*1.55:p.yaw),.65+rand()*.57);
      }
      yield;
      if(canyon)for(let i=0;i<28;i++){
        const d=start+rand()*40,x=s*(width(d)+3.4+rand()*2.6),p=point(d,x);
        if(exposed(d)<.2)rock(p,floor(d,x),1.65+rand()*1.5);
      }
      if(s<0&&exposed(start+20)>0)for(let i=0;i<40;i++){
        const d=start+i;
        const wall=clamp(.61+.68*Math.sin(.068*d+.63),0,1)*exposed(d);
        if(wall<.54)continue;
        const r=1.2+rand()*1.7,x=-width(d)-r-1;
        const root=floor(d,x);
        rock(point(d,x),root-r*.4,r);
        rock(point(d,x-.55),root+r*.53,r*.95);
      }
      // Broken granite outcrops carry the forest wall down into the haze.
      if(exposed(start+20)<1)for(let j=0;j<22;j++){
        const d=start+40*rand(),x=s*(9+2*rand());
        if(exposed(d)>.08)continue;
        const y=floor(d,x);
        rock(point(d,x),y-5-rand()*16,4+rand()*3.5);
      }
      for(let i=0;i<436;i++){
        if(i===218)yield;
        const d=start+rand()*40,x=s*(width(d)-.09+rand()**2*5.5),p=point(d,x);
        const y=floor(d,x),a=rand()*3.14;
        if(i%17===0){rock(p,y,.16+rand()*Math.min(1.24,Math.abs(x)-width(d)+.22));continue}
        const k=meadow&&i%4===0?3:i%3===0?(i%15===0?3:rand()<.5?1:2):0;
        const h=(.21+rand()**2*.87)*(k===0?.7:1);
        card('fern'+k,p.x,y-.08,p.z,h*1.45,h,a,.72+rand()*.54);
        if(k)card('fern'+k,p.x,y-.08,p.z,h*1.44,h,a+1.57,.9);
      }
    }
    yield;
    for(let i=0;i<90;i++){
      if(i===45)yield;
      const d=start+rand()*40,x=(rand()-.5)*5;
      rock(point(d,x),floor(d,x)-.016,.025+rand()**3*.06);
    }
    const xyz=(d,x,h)=>{const p=point(d,x);return new T.Vector3(p.x,floor(d,x)+h,p.z)};
    function sign(d,x,name,w=.72,h=.72,base=.74){
      const p=point(d,x),y=floor(d,x);
      stick(xyz(d,x,-.15),xyz(d,x,base+h),.056,.048,brown);
      card(name,p.x-.06*Math.sin(p.yaw),y+base,p.z+.06*Math.cos(p.yaw),w,h,p.yaw,1,true);
    }
    for(const [d,x,kind,r] of hazards)if(d>=start&&d<end){
      if(kind==='rock')rock(point(d,x),surface(d,x)+.05,r,true);
      else {
        // Two sections follow the bank. Bright cut ends read against dark dirt.
        for(const side of [-1,1]){
          const mid=xyz(d,x,.155),tip=xyz(d,x+side*r,.15);
          stick(mid,tip,.18,.16,[.69,.355,.16],12);
          const n=tip.clone().sub(mid).normalize();
          const hub=tip.clone().addScaledVector(n,.003);
          stick(tip,hub,.155,.001,[1.4,.94,.52],12);
        }
      }
      sign(d-2,(x<0?-1:1)*(width(d-2)+.1),'warning',.54,.54,.48);
    }
    for(const d of jumps)if(d>=start&&d<end)for(const s of [-1,1]){
      sign(d-3,s*(width(d-3)+.13),'jump',.62,.62,.62);
      const post=xyz(d,s*width(d),-.04);
      stick(post,post.clone().add(new T.Vector3(0,1.4,0)),.045,.034,[1.6,.63,.17]);
    }
    for(let d=start;d<end;d+=10){
      const curve=bend(d);
      if(d%100!==0&&Math.abs(curve)>.024&&!jumps.some(j=>Math.abs(j-3-d)<5)&&!hazards.some(([h])=>Math.abs(h-2-d)<4))sign(d,-Math.sign(curve)*(width(d)+.21),curve>0?'right':'left');
      if((d>0&&d<finish&&d%100===0&&d%400!==0)){
        const s=(d/100)%2===0?-1:1;
        sign(d,s*(width(d)+.32),d%200?'GNICE':'TANO',1.97,.65,1.28);
      }
    }
    for(const d of [400,800,finish])if(d>=start&&d<end){
      for(const s of [-1,1])stick(xyz(d,s*2.89,-1),xyz(d,s*2.89,4),.126,.126,brown);
      const p=point(d);
      card(d===finish?'FINISH':'GRAVEL',p.x,surface(d)+2.75,p.z,6.25,1.36,p.yaw,1,true);
    }
    // Race tape and wooden boundary stakes mark the exposed ridge.
    for(let d=start;d<end;d+=4){
      if(!ridge&&exposed(d)<.2)continue;
      const a=xyz(d,width(d)+.32,.71),b=xyz(d+4,width(d+4)+.32,.71);
      stick(xyz(d,width(d)+.32,-.16),a,.057,.042,brown);
      stick(a,b,.025,.025,d%8?[2.2,2.1,.43]:[1.91,.7,.21],4);
    }
    yield;
    const g=new T.BufferGeometry();
    for(const [name,data,n] of [['position',pos,3],['uv',uv,2],['tint',tint,3],['info',info,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    g.setIndex(index);g.addGroup(0,dirtCount,0);g.addGroup(dirtCount,index.length-dirtCount,1);
    g.computeBoundingSphere();
    const section=new T.Mesh(g,[soil,trees]);
    // Share positions with the main mesh. Only trunks and large rocks
    // cast onto the trail, avoiding alpha-tested leaves in the depth pass.
    const solid=[];
    for(let k=dirtCount;k<index.length;k+=3){
      if(info[index[k]*4]>0)solid.push(index[k],index[k+1],index[k+2]);
    }
    const proxy=new T.BufferGeometry();
    proxy.setAttribute('position',g.attributes.position);
    proxy.setIndex(solid);proxy.boundingSphere=g.boundingSphere;
    const caster=new T.Mesh(proxy,trees);caster.layers.set(2);
    section.add(caster);
    return section;
  }
  const chunks=new Map();
  // Build the next 40 m of forest in slices while it is still beyond
  // the draw distance. On restart or a seek, finish visible slices now.
  let next;
  function advance(id){
    if(next?.id!==id)next={id,steps:section(id)};
    if(!next.mesh)next.mesh=next.steps.next().value;
    return next.mesh;
  }
  return (d,x,z,yaw,clearance,time)=>{
    uniforms.breeze.value=time*1.84;
    uniforms.clearance.value=clearance;
    shadow.set(x,z,Math.sin(yaw),-Math.cos(yaw));
    const first=Math.floor((d-23)/40),last=Math.floor((d+154)/40);
    // At the start, build the immediate bend first. Stream the hidden
    // sections while the stationary rider and countdown are displayed.
    const visibleEnd=d===0?1:last;
    for(const [i,m] of chunks)if(i<first||i>last){m.children[0].geometry.dispose();m.geometry.dispose();scene.remove(m);chunks.delete(i)}
    for(let i=first;i<=visibleEnd;i++)if(!chunks.has(i)){
      let mesh=advance(i);
      while(!mesh)mesh=advance(i);
      chunks.set(i,mesh);scene.add(mesh);
    }
    for(let i=visibleEnd+1;i<=last;i++){
      if(chunks.has(i))continue;
      const mesh=advance(i);
      if(mesh){chunks.set(i,mesh);scene.add(mesh)}
      return;
    }
    if((last+1)*40<finish+154)advance(last+1);
  };
}
