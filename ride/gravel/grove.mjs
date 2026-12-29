import * as T from 'https://esm.sh/three@0.181.1';
import {point,surface,width,bend,mud,jumps,hazards,finish,clamp} from './trail.mjs?v=2';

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
  attribute vec3 tint;
  attribute vec4 info;
  varying vec3 w,albedo;
  varying vec4 v;
  varying vec2 t;
  void main(){
    w=position;v=info;t=uv;albedo=tint;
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
  uniform vec4 shadow;
  uniform float clearance;
  void main(){
    vec2 q=w.xz;
    vec4 grit=texture2D(grain,q*.046);
    vec4 patches=texture2D(grain,q*.0027);
    float warm=dapple(w);
    float dist=abs(t.x);
    float line=abs(dist-.8+.18*sin(t.y*.39)+.11*patches.r);
    float track=1.-smoothstep(.06,.33,line);
    float grass=smoothstep(v.x-.41,v.x+.45,dist+.93*(patches.g-.5)+.24*(grit.g-.5));
    float wet=1.-smoothstep(.68,1.04,v.y+.31*(patches.g-.5)+.1*(grit.g-.5));
    vec3 dirt=mix(vec3(.35,.238,.157),vec3(.83,.635,.395),.37+.37*patches.b+.26*track);
    dirt*=.73+grit.b*.47+patches.a*.19-.19*track;
    float pebbles=smoothstep(.68,.91,grit.x);
    dirt+=vec3(.24,.22,.2)*pebbles-.085*step(.72,grit.g);
    vec3 moss=mix(vec3(.122,.18,.08),vec3(.46,.49,.17),patches.b*.82);
    moss*=.7+.5*grit.g;
    vec3 color=mix(dirt,moss,grass);
    color=mix(color,vec3(.27,.152,.087)*(.76+.34*grit.y),wet);
    color*=mix(vec3(.49,.57,.63),vec3(1.3,1.13,.79),warm);
    float pool=1.-smoothstep(.42,.65,v.y+.31*(patches.g-.5)+.09*grit.y);
    // Use the actual bank and slope for specular response. Gravel has
    // a rough micro-normal, standing water a smooth, rippled surface.
    vec3 eye=normalize(cameraPosition-w);
    vec3 N=normalize(cross(dFdx(w),dFdy(w)));
    N*=sign(N.y);
    N.xz+=(grit.rg-.5)*mix(.48,.035,pool);
    N=normalize(N);
    vec3 reflection=reflect(-eye,N);
    float sunDot=max(0.,dot(reflection,sun));
    float rim=pow(1.-clamp(dot(eye,N),0.,1.),3.);
    float spec=pow(sunDot,22.)*(.08+.28*wet)+pow(sunDot,128.)*(.23+.71*wet);
    float sparkle=smoothstep(.63,.9,grit.a)*pebbles;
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
    vec2 projectedShade=r+clearance*vec2(.52,.23);
    float contact=exp(-2.*r.x*r.x-30.*r.y*r.y)/(1.+clearance*7.);
    float occlusion=.75*exp((-1.7*projectedShade.x*projectedShade.x-3.*pow(abs(projectedShade.y-.38),2.))/(1.+clearance))/(1.+.8*clearance);
    color*=1.-.76*min(occlusion+contact,1.);
    color*=1.-.52*v.z;
    gl_FragColor=vec4(mist(color),1.);
  }`;
const plants=light+`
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
      vec2 q=vec2(w.x+w.z,w.y);
      vec3 detail=texture2D(grain,q*vec2(.093,.012)).rgb;
      if(v.x<1.5){
        color*=(.58+detail.x*.71+.41*noise2(q*vec2(.028,.003)))*(.68+.38*v.z);
      }else {
        vec2 rock=w.xz+vec2(.75,-.91)*w.y;
        float lithic=.53*noise2(rock*.021)+.22*noise2(rock*.086)+.25*noise2(rock*.006);
        color*=.41+1.25*lithic;
        vec3 facet=normalize(cross(dFdx(w),dFdy(w)));
        vec3 glint=reflect(normalize(w-cameraPosition),facet);
        color+=vec3(.87,.76,.52)*pow(max(0.,dot(glint,sun)),19.)*(.32+.65*lithic);
      }
      color*=mix(vec3(.57,.66,.73),vec3(1.28,1.07,.74),day);
    }
    gl_FragColor=vec4(mist(color),1.);
  }`;

export function grove(scene,sun){
  const {tex,tiles}=woodland(),shadow=new T.Vector4();
  const uniforms={clearance:{value:0},shadow:{value:shadow},sun:{value:sun},grain:{value:noiseMap()},atlas:{value:tex}};
  const material=fragmentShader=>new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader});
  const soil=material(ground),trees=material(plants);
  const stone=new T.DodecahedronGeometry(1,0);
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
      return surface(d,clamp(x,-edge,edge))+excess*(.21+.25*Math.sin(d*.054+Math.sign(x)*2)+.15*Math.cos(x*.48+d*.18));
    }
    const columns=[-14,-10,-7,-5,-4,-3.5];
    for(let j=-12;j<=12;j++)columns.push(j*.25);
    columns.push(3.5,4,5,7,10,14);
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
      const axis=to.clone().sub(from).normalize();
      const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
      const v=new T.Vector3().crossVectors(axis,u);
      for(let j=0;j<=sides;j++){
        const angle=j*6.283185/sides,dir=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
        const lum=.66+.36*dir.dot(sun)+.11*rand();
        if(j<sides)quad(pos.length/3);
        for(const [p,radius,h] of [[from,r,0],[to,top,1]]){
          const q=p.clone().addScaledVector(dir,radius);
          vert(q.x,q.y,q.z,0,0,col.map(c=>c*lum),1,0,h);
        }
      }
    }
    function rock(p,y,r,obstacle=false){
      const g=stone.attributes.position,n=stone.attributes.normal;
      const a=rand()*Math.PI,c=Math.cos(a),s=Math.sin(a),aspect=obstacle?1:.56+.69*rand();
      // Rotate the light once per stone instead of allocating two
      // vectors and a rotation per vertex. Faces share one normal.
      const sx=sun.x*c-sun.z*s,sz=sun.z*c+sun.x*s;
      for(let j=0;j<g.count;j+=3){
        const bright=.75+.26*(sx*n.getX(j)+sun.y*n.getY(j)+sz*n.getZ(j))+.21*n.getY(j);
        const green=n.getY(j)>.52&&!obstacle;
        const col=green?[.46*bright,.5*bright,.22*bright]:[.47*bright,.421*bright,.374*bright];
        for(let k=j;k<j+3;k++){
          index.push(pos.length/3);
          const x=g.getX(k),z=g.getZ(k)*.87;
          vert(p.x+r*(x*c+z*s),y+r*.86*g.getY(k)*aspect,p.z+r*(z*c-x*s),0,0,col,2);
        }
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
        if(!near&&Math.abs(bend(d)*x)>.63)continue;
        if(near){
          const r=.13+size**2*.54,base=new T.Vector3(p.x,y-1.1,p.z);
          const top=base.clone().add(new T.Vector3(rand()-.5,h,rand()-.5));
          stick(base,top,r,.025,brown,9);
          if(r>.31)stick(base,base.clone().add(new T.Vector3(0,2.18,0)),r*1.73,r*.95,brown,9);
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
        rock(p,floor(d,x),1.65+rand()*1.5);
      }
      for(let i=0;i<436;i++){
        if(i===218)yield;
        const d=start+rand()*40,x=s*(width(d)-.09+rand()**2*5.5),p=point(d,x);
        const y=floor(d,x),a=rand()*3.14;
        if(i%17===0){rock(p,y,.16+rand()*Math.min(1.24,Math.abs(x)-width(d)+.22));continue}
        const k=meadow&&i%4===0?3:i%3===0?(i%15===0?3:rand()<.5?1:2):0;
        const h=(.18+rand()**2*.75)*(k===0?.64:1);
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
    if(ridge)for(let d=start;d<end;d+=4){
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
    return new T.Mesh(g,[soil,trees]);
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
  return (d,x,z,yaw,clearance)=>{
    uniforms.clearance.value=clearance;
    shadow.set(x,z,Math.sin(yaw),-Math.cos(yaw));
    const first=Math.floor((d-23)/40),last=Math.floor((d+154)/40);
    for(const [i,m] of chunks)if(i<first||i>last){m.geometry.dispose();scene.remove(m);chunks.delete(i)}
    for(let i=first;i<=last;i++)if(!chunks.has(i)){
      let mesh=advance(i);
      while(!mesh)mesh=advance(i);
      chunks.set(i,mesh);scene.add(mesh);
    }
    if(d<finish&&(last+1)*40<finish+154)advance(last+1);
  };
}
