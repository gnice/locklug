import {cyberTokyo} from './edge.mjs?v=1';
import {shadeAt,fixtureAt} from './backstreet.mjs?v=13';
import * as T from 'https://esm.sh/three@0.181.1';
import {alley} from './alley.mjs?v=edge1';
import {point,width,grade,exposure,height as altitude} from './relay.mjs?v=edge1';

// A soft shaft of mist through the lens axis. The road and storefronts
// share its world position and direction, including when the rear slides.
function headlamp(scene){
  const source={value:new T.Vector3()},forward={value:new T.Vector2()};
  const uniforms={source,forward,slope:{value:0}};
  const mist=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`uniform vec3 source; uniform vec2 forward;uniform float slope;
      varying vec4 ray;
      void main(){
        float d=uv.y*10.5;
        vec3 axis=vec3(forward.x,slope-.143,forward.y);
        vec3 across=normalize(cross(axis,cameraPosition-source));
        float width=.028+.29*d;
        float lateral=width*(uv.x*2.-1.);
        vec3 p=source+axis*d+across*lateral;
        ray=vec4(d,lateral,width,p.y-source.y+1.-slope*d);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec4 ray;
      void main(){
        float r=ray.y/ray.z;
        float haze=exp(-4.8*r*r)+.7*exp(-21.*r*r);
        float amount=(1.-smoothstep(.8,10.5,ray.x))/(1.+ray.x*.49);
        gl_FragColor=vec4(.55,.81,1.,.27*amount*haze*smoothstep(0.,.28,ray.w));
      }`
  }));
  mist.frustumCulled=false;scene.add(mist);
  return uniforms;
}

function pavement(target,vp,clock,bike,dark,pools,poolColors,light){
  const noise=new T.DataTexture(crypto.getRandomValues(new Uint8Array(256*256)),256,256,T.RedFormat);
  noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true;
  const mat=new T.ShaderMaterial({
    uniforms:{...light,dark,pools:{value:pools},poolColors:{value:poolColors},mirror:{value:target.texture},vp:{value:vp},clock,bike:{value:bike},grain:{value:noise}},
    side:T.DoubleSide,vertexShader:`varying vec3 p;varying vec2 lane;varying float exposed;
      attribute float edgeGain;
      void main(){lane=uv;exposed=edgeGain;p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D mirror,grain;uniform mat4 vp;
      uniform vec3 source;uniform vec2 forward;
      varying vec3 p;varying vec2 lane;varying float exposed;uniform vec3 bike;uniform float clock,dark;uniform vec2 pools[3];uniform vec3 poolColors[3];
      float noise2(vec2 p){return texture2D(grain,p).r-.5;}
      void main(){
        vec4 r=vp*vec4(p,1.); vec2 uv=r.xy/r.w*.5+.5;
        vec2 q=p.xz;
        // The UV is the signed distance to the rim in metres, plus
        // centreline station. The deck and crash rail share one mesh.
        float rim=abs(lane.x);
        vec3 neon=mix(vec3(1.,.008,.094),vec3(.006,.65,1.),step(0.,lane.x));
        float fine=noise2(q*.431),mid=noise2(q*vec2(.064,.14));
        float puddle=smoothstep(-.22,.34,noise2(.0022*q)+.48*noise2(.01*q)+.16*mid);
        float a=fine*.8+mid*.6+.55*noise2(q*.043);
        vec2 ripple=vec2(a*.016,.144*a+.055*noise2(vec2(q.x*.013,q.y*.12)));
        uv+=ripple*(.22+.84*puddle)+.001*sin(q.yx*10.+clock*4.);
        vec3 reflection=texture2D(mirror,uv).rgb;
        reflection+=.54*(texture2D(mirror,uv+ripple*.51).rgb+texture2D(mirror,uv-ripple*.5).rgb);
        float z=length(cameraPosition-p);
        vec3 base=vec3(.023,.018,.039)*(1.+fine*.61+mid*.23);
        vec3 col=base+reflection*(.28-.19*puddle)*(.9+fine*.38);
        vec2 d=q-bike.xz;
        d=mat2(cos(bike.y),-sin(bike.y),sin(bike.y),cos(bike.y))*d;
        // Wet asphalt carries the pools of light from the overhead lamps.
        col*=1.-dark*.30;
        for(int i=0;i<3;i++){
          vec2 f=q-pools[i];
          float falloff=1./(1.+dot(f,f)*.17);
          col+=poolColors[i]*falloff*falloff*(.22+.1*mid+.09*fine);
        }
        // A broad near field and a narrower throw. Surface grain breaks up
        // the reflected light, preserving the markings on the wet road.
        vec2 delta=q-source.xz;
        float reach=dot(delta,forward);
        float side=dot(delta,vec2(-forward.y,forward.x));
        float radius=side/(.52+.205*max(reach,0.));
        float edge=radius*radius;
        float spot=smoothstep(.9,4.2,reach)*(1.-smoothstep(5.,13.,reach));
        float spill=smoothstep(.2,3.,reach)*(1.-smoothstep(3.,9.,reach));
        float beam=spot*exp(-2.8*edge)+.46*spill*exp(-.86*edge);
        col+=vec3(.105,.189,.245)*beam*(.77+dark*.32)*(.91+mid*.35+fine*.53);
        col+=vec3(.33,.002,.036)*exp(-9.*d.x*d.x-1.55*pow(abs(d.y-.74),2.));
        col*=1.-.84*exp(-9.*d.x*d.x-.98*d.y*d.y);
        if(exposed>0.){
          float gap=3.-rim;
          float marker=1.-smoothstep(.04,.08,abs(gap-.23));
          float chase=smoothstep(.76,.99,fract(lane.y*.117-clock*.72));
          float stripe=1.-smoothstep(.016,.047,abs(gap-.056));
          float edgeGlow=exp(-4.8*abs(gap));
          col+=exposed*neon*(edgeGlow*(.23+.17*mid)+marker*(.41+chase*2.)+stripe*1.52);
          col+=exposed*neon*exp(-abs(gap-.45)*3.)*(.055+fine*.05)*puddle;
          if(gap<0.)col=mix(vec3(.012,.01,.038),neon,.11+stripe);
        }
        gl_FragColor=vec4(mix(col,vec3(.056,.044,.182),smoothstep(26.,86.,z)),1.);
      }`
  });
  const xyz=[],uv=[],gain=[],indices=[],geometry=new T.BufferGeometry();
  for(let station=-36;station<=960;station+=.5){
    const w=width(station),open=exposure(station),offset=xyz.length/3;
    for(const s of [-1,1]){
      const edge=point(station,w*s);
      const vertex=(rise,rim)=>{
        xyz.push(edge.x,edge.y+rise,edge.z);
        uv.push(rim*s,station);gain.push(open);
      };
      if(s===-1)vertex(-.52,3.52);
      vertex(0,3);
      if(s===1)vertex(-.52,3.52);
    }
    if(station<960)for(let i=offset;i<offset+3;i++)indices.push(i,i+1,i+4,i+1,i+5,i+4);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('edgeGain',new T.Float32BufferAttribute(gain,1));
  geometry.setIndex(indices);
  const m=new T.Mesh(geometry,mat);m.frustumCulled=false;return m;
}

function spray(scene){
  const count=260,life=new Float32Array(count),geometry=new T.BufferGeometry();
  const dots=new Float32Array(count*3),velocity=new Float32Array(count*3);
  dots.fill(-1000);
  const pos=new T.BufferAttribute(dots,3);geometry.setAttribute('position',pos);
  const mist=new T.Points(geometry,new T.PointsMaterial({size:.029,color:0xbceaff,blending:T.AdditiveBlending,transparent:true,opacity:.72,depthWrite:false}));
  mist.frustumCulled=false;scene.add(mist);
  const trail=new T.InstancedMesh(new T.PlaneGeometry(.102,1),new T.MeshBasicMaterial({color:0x12081a,transparent:true,opacity:.84,depthWrite:false}),140);
  trail.frustumCulled=false;scene.add(trail);
  const stamp=new T.Object3D(),last=new T.Vector3(),to=new T.Vector3();
  let i=0,n=0,previous=false;
  return (p,dt,x,z,yaw,base)=>{
    if(p.phase==='ready'||p.phase==='count'){trail.count=0;n=0;previous=false;life.fill(0);dots.fill(-1000)}
    for(let j=0;j<dots.length;j+=3)if(life[j/3]>0){
      dots[j]+=dt*velocity[j];dots[j+1]+=dt*velocity[j+1];dots[j+2]+=dt*velocity[j+2];
      velocity[j+1]-=14*dt;life[j/3]-=dt;if(life[j/3]<=0)dots[j+1]=-1000;
    }
    if(p.skidding){
      to.set(x-(p.leg===1?.358:.407)*Math.sin(yaw),.018,z+(p.leg===1?.358:.407)*Math.cos(yaw));
      const floor=altitude(p.d),slope=grade(p.d);
      to.y+=floor+slope*((to.x-x)*Math.sin(base)-(to.z-z)*Math.cos(base));
      if(previous){
        const l=to.distanceTo(last);
        stamp.position.lerpVectors(last,to,.5);stamp.rotation.set(-Math.PI/2+Math.asin((to.y-last.y)/Math.max(l,.001)),Math.atan2(last.x-to.x,last.z-to.z),0,'YXZ');
        stamp.scale.y=l+.025;stamp.updateMatrix();trail.setMatrixAt(n,stamp.matrix);
        trail.count=Math.min(140,trail.count+1);n=(n+1)%140;trail.instanceMatrix.needsUpdate=true;
      }
      last.copy(to);
      for(let j=0;j<Math.min(38,dt*460);j++){
        dots.set([to.x,to.y+.02,to.z],i);life[i/3]=.23;
        const side=(Math.random()-.5)*2.4-p.slide*1.6;
        velocity.set([Math.cos(yaw)*side-Math.sin(yaw),Math.random()*3.3,Math.sin(yaw)*side+Math.cos(yaw)],i);
        i=(i+3)%dots.length;
      }
    }else if(!trail.count)n=0;
    previous=p.skidding;pos.needsUpdate=true;
  };
}

export function night(canvas){
  const render=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.06,1780),mirror=camera.clone();
  scene.background=new T.Color(0x453591);
  const time={value:0},bike=new T.Vector3(),vp=new T.Matrix4(),dir=new T.Vector3();
  const city=cyberTokyo(scene,time);
  const normal=new T.Vector3(),contact=new T.Vector3();
  const light=headlamp(scene);
  const env=alley(scene,time,light);env(0);
  const target=new T.WebGLRenderTarget(640,360);
  const dark={value:0},pools=Array.from({length:3},()=>new T.Vector2());
  const poolColors=pools.map(()=>new T.Color());
  const fixtures=[];
  for(let k=0;k<=150;k++){
    const lamp=fixtureAt(k);
    if(!lamp||exposure(k*6)>0)continue;
    const d=k*6,{x,z}=point(d,(width(d)-.9)*lamp.side);
    fixtures.push({x,z,d,color:new T.Color(lamp.color)});
  }
  const road=pavement(target,vp,time,bike,dark,pools,poolColors,light);scene.add(road);
  const skid=spray(scene);
  const sky=new T.HemisphereLight(0xc8d5ff,0xff7099,1.15);
  const street=new T.PointLight(0xffffff,0,5);
  scene.add(sky,street);
  const key=new T.DirectionalLight(0xffc58e,2.35),rim=new T.DirectionalLight(0x37d7ff,3.74);
  key.position.set(-4,5,2);rim.position.set(2,3,-5);scene.add(key,rim);
  const glow=new T.PointLight(0xff0948,6,5);scene.add(glow);
  const lamp=new T.PointLight(0x47ccff,4,5);scene.add(lamp);
  const post=new T.Scene(),quad=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const image=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const rush={value:0},flash={value:0},hit={value:0};
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{frame:{value:image.texture},time,rush,flash,hit},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D frame;uniform float time,rush,flash,hit;
      void main(){
        vec2 p=v-.5;float r=dot(p,p);
        vec3 c=texture2D(frame,v).rgb;
        float f=rush*r*.068;
        c=mix(c,(texture2D(frame,v-f*p).rgb+texture2D(frame,v-2.*f*p).rgb)*.5,rush*.5);
        vec3 haze=textureLod(frame,v,3.).rgb*.31+textureLod(frame,v,4.6).rgb*.45+textureLod(frame,v,6.).rgb*.42;
        c+=max(haze-.09,vec3(0.))*.69+haze*.125;
        c*=1.1-r*1.38;c=max(vec3(0.),(c-.012)*1.1);
        c+=hit*r*vec3(2.,.08,.16)+rush*r*r*vec3(.03,.56,.74);
        // Short glints at the edge of the lens when the sprint kicks in.
        float angle=atan(p.y,p.x+.0001);
        float lane=floor(angle*87.);
        float seed=fract(sin(lane*91.31)*727.32);
        float streak=smoothstep(.92,1.,fract(angle*87.))*step(.77,seed);
        float tick=fract(length(p)*2.-time*2.5+seed*54.);
        c+=rush*streak*tick*tick*smoothstep(.13,.42,r)*vec3(.45,.7,.97);
        c+=flash*vec3(.55,.86,1.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })));
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const px=Math.min(devicePixelRatio,1.7,Math.sqrt(2050000/(w*h)));
    render.setSize(w*px,h*px,false);
    image.setSize(canvas.width,canvas.height);
    const m=Math.min(.58,820/canvas.width);
    target.setSize(Math.floor(canvas.width*m),Math.floor(canvas.height*m));
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize);resize();
  let shown=-1,near=1;
  function draw(p,actor,dt,t,close){
    env(p.d);time.value=t;city(p.d);
    const cliff=exposure(p.d),slope=grade(p.d),floor=altitude(p.d);
    road.geometry.setDrawRange(Math.floor((p.d+22)*2)*18,(190+Math.ceil(cliff*214))*18);
    const exchanging=p.phase==='swap',arrival=p.phase==='ready'||p.phase==='done';
    const wave=exchanging?Math.sin(Math.PI*p.wait/2.1):0;
    const riding=p.leg+Number(exchanging&&p.wait<1.05);
    if(riding!==shown){actor.changeBike(riding);shown=riding}
    const center=point(p.d,p.lane),base=center.yaw;
    const yaw=base+.6*Math.atan2(p.side,p.v+4)+p.slide*.66;
    const trick=p.liftCam||0;
    actor.animate({...center,yaw,lift:p.lift,stand:p.stand,drive:p.drive,lean:p.lean,stroke:p.stroke,distance:p.travel,bike:riding,rolling:p.rolling});
    actor.player.rotation.x=Math.atan(slope*Math.cos(yaw-base));
    actor.player.position.y+=floor;
    light.slope.value=slope;
    actor.headlight.getWorldPosition(light.source.value);
    light.forward.value.set(Math.sin(yaw),-Math.cos(yaw));
    bike.set(center.x,yaw,center.z);
    skid(p,dt,center.x,center.z,yaw,base);
    const aspect=camera.aspect,portrait=aspect<.88;
    const speed=p.v/21;
    // Keep the sight line over the helmet, and retain the wide view on C.
    near+=(Number(close)-near)*(1-Math.exp(-dt*10));
    const distance=arrival?(portrait?3.22:3.02):4.07-near*(portrait?1.18:1.04);
    const dist=distance+((portrait?3.02:2.2)-distance)*wave+cliff*(portrait?2.2:3.15);
    const offset=arrival?(portrait?.68:1.22)+.13*Math.sin(t*.36):0;
    const lane=p.lane*(portrait?.85:.72)+offset-1.56*wave-p.slide*.36;
    const slide=trick*Math.min(portrait?1.07:1.56,width(p.d-dist)-.42-lane);
    const eye=point(p.d-dist,lane+slide);
    const look=point(p.d+3.85-3.85*wave,p.lane*.56-slide*3.85/dist+(arrival?(portrait?-.26:-1.65):0));
    const height=arrival?1.58:2.45-near*.17+.08*speed-.56*trick;
    camera.position.set(eye.x,eye.y+cliff*1.36+height+(1.06-height)*wave+.022*Math.cos(t*2.1),eye.z);
    camera.position.x+=p.hit*.11*Math.sin(99*t);
    camera.fov=(portrait?68:55)+(arrival?-6:0)+speed*6+5*wave+cliff*12;
    const aimHeight=arrival?(portrait?.14:.28):.72-near*.68+1.08*trick;
    camera.updateProjectionMatrix();camera.lookAt(look.x,look.y+cliff*1.51+aimHeight+(.74-aimHeight)*wave,look.z);
    camera.rotateZ(-p.lean*.085-p.slide*.043);
    glow.position.set(center.x-Math.cos(base)*1.55,floor+1.8,center.z-Math.sin(base)*1.55);
    glow.intensity=5.5+3*Math.sin(p.d*1.04);lamp.position.set(2*center.x-glow.position.x,floor+2.05,2*center.z-glow.position.z);
    lamp.intensity=4+3*Math.sin(p.d*.79+.9);
    const shade=dark.value=shadeAt(p.d)*(1-cliff);
    sky.intensity=1.15-.79*shade;
    key.intensity=2.35-1.76*shade;
    rim.intensity=3.74-1.14*shade;
    glow.intensity*=1-.79*shade;lamp.intensity*=1-.81*shade;
    let j=0,nearest=10;
    street.intensity=0;
    for(const light of fixtures){
      if(light.d<p.d-10||light.d>p.d+40)continue;
      pools[j].set(light.x,light.z);poolColors[j].copy(light.color);j++;
      const distance=Math.abs(light.d-p.d);
      if(distance<nearest){
        nearest=distance;
        street.position.set(light.x,altitude(light.d)+3.6,light.z);
        street.color.copy(light.color);street.intensity=28;
      }
    }
    while(j<3)poolColors[j++].set(0);
    rush.value=Math.min(1,Math.abs(p.slide)*.76+(p.boost?.64:0)+speed*.25);
    flash.value=exchanging?Math.exp(-(((p.wait-1.05)*12)**2)):0;hit.value=p.hit;
    // Reflect in the tangent plane under the tyres, including grade.
    normal.set(-slope*Math.sin(base),1,slope*Math.cos(base)).normalize();
    contact.set(center.x,floor,center.z);
    mirror.copy(camera);
    mirror.position.sub(contact).reflect(normal).add(contact);
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);
    camera.getWorldDirection(dir).reflect(normal);
    mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld();
    vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    road.visible=false;render.setRenderTarget(target);render.render(scene,mirror);
    road.visible=true;render.setRenderTarget(image);render.render(scene,camera);
    render.setRenderTarget(null);render.render(post,quad);
  }
  return {scene,draw};
}
