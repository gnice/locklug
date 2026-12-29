import * as T from 'https://esm.sh/three@0.181.1';
import {point,surface,hills,bend,clamp} from './trail.mjs?v=1';
import {grove} from './grove.mjs?v=1';

function dust(scene){
  const n=120,pos=new T.BufferAttribute(new Float32Array(n*3),3),color=new T.BufferAttribute(new Float32Array(n*3),3);
  const g=new T.BufferGeometry();
  g.setAttribute('position',pos);g.setAttribute('color',color);
  const material=new T.PointsMaterial({vertexColors:true,size:.055,transparent:true,opacity:.82,depthWrite:false});
  const cloud=new T.Points(g,material);cloud.frustumCulled=false;scene.add(cloud);
  const grains=Array.from({length:n},()=>({vel:new T.Vector3(),life:0}));
  let i=0;
  return (p,dt,x,z,yaw)=>{
    const wet=p.mud>.08;
    if(!p.air&&p.v>2){
      for(let j=0;j<Math.min(18,Math.ceil(dt*(wet?430:p.land>.26?320:55)));j++){
        const b=grains[i],a=yaw+(Math.random()-.5)*2.6,f=1+Math.random()*(wet?4:2);
        b.life=.32+Math.random()*.26;
        b.vel.set(-f*Math.sin(a),Math.random()*(wet?4.8:2.2),f*Math.cos(a));
        pos.setXYZ(i,x-.49*Math.sin(yaw),p.y+.08,z+.49*Math.cos(yaw));
        color.setXYZ(i,...(wet?[.16,.067,.026]:[.55,.32,.13]));
        i=(i+1)%n;
      }
    }
    for(let j=0;j<n;j++){
      const b=grains[j];
      b.life-=dt;
      if(b.life<=0){pos.setY(j,-100);continue}
      b.vel.y-=dt*9.8;
      pos.setXYZ(j,pos.getX(j)+b.vel.x*dt,pos.getY(j)+b.vel.y*dt,pos.getZ(j)+b.vel.z*dt);
    }
    pos.needsUpdate=color.needsUpdate=true;
  };
}

export function forest(canvas){
  const render=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.07,248);
  const sun=new T.Vector3(.42,.36,-1).normalize();
  const sky=new T.Mesh(new T.SphereGeometry(206,40,26),new T.ShaderMaterial({
    uniforms:{sun:{value:sun}},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform vec3 sun;
      void main(){
        vec3 d=normalize(dir);
        float k=max(0.,dot(d,sun));
        vec3 c=mix(vec3(1.,.875,.65),vec3(.31,.65,.78),smoothstep(.01,.52,d.y));
        // Three wooded ridges, progressively warmer in the distance.
        float a=atan(d.x,-d.z);
        for(int i=0;i<3;i++){
          float f=float(i),b=a+2.19*f;
          float edge=.108-.067*f+.036*sin(b*6.)+.021*sin(b*13.)+.01*sin(b*35.);
          edge+=.004*sin(b*82.)+.003*cos(b*221.)+.002*sin(b*631.);
          vec3 ridge=mix(vec3(.76,.735,.6),vec3(.215,.418,.39),.47*f);
          ridge+=vec3(.12,.11,.07)*smoothstep(.0,.1,edge-d.y);
          c=mix(ridge,c,smoothstep(edge,edge+.004,d.y));
        }
        c+=vec3(1.,.67,.29)*(pow(k,12.)*.45+pow(k,116.)*.78+pow(k,1600.));
        gl_FragColor=vec4(c,1.);
      }`
  }));
  scene.add(sky);
  const sunKey=new T.DirectionalLight(0xffe2a9,3.7);
  sunKey.position.copy(sun);
  const fill=new T.DirectionalLight(0xffe1c4,1.83);fill.position.set(-.61,1,.7);
  const ambient=new T.HemisphereLight(0xfff6ee,0xd8a572,1.45);
  scene.add(ambient,sunKey,fill);
  const drawGrove=grove(scene,sun),spray=dust(scene);
  const frame=new T.WebGLRenderTarget(1,1),post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={image:{value:frame.texture},light:{value:new T.Vector3()},impact:{value:0}};
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D image;uniform vec3 light;uniform float impact;
      void main(){
        vec3 c=texture2D(image,v).rgb;
        vec2 toward=light.xy-v;
        float scatter=0.;
        if(light.z>.01){
          for(int i=0;i<12;i++){
            vec2 uv=v+toward*(.023*float(i));
            vec3 ray=texture2D(image,uv).rgb;
            scatter+=smoothstep(.71,1.,ray.r*.48+ray.g*.52)*(1.-float(i)*.062);
          }
        }
        c+=light.z*vec3(1.,.71,.33)*(.031*scatter+.17*exp(-dot(toward,toward)*8.));
        c=1.09*c-.017;
        float r=dot(v-.5,v-.5);
        c*=1.-r*.79;
        c+=impact*r*vec3(1.,.08,.01);
        gl_FragColor=vec4(max(c,vec3(0.)),1.);
      }`
  })));
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const scale=Math.min(devicePixelRatio,1.7,Math.sqrt(2050000/(w*h)));
    render.setSize(w*scale,h*scale,false);frame.setSize(canvas.width,canvas.height);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  const direction=new T.Vector3(),aim=new T.Vector3(),source=new T.Vector3();
  let near=1,roll=0;
  // Three renders the rider into a linear target. Bring out the
  // shadow detail in the kit before compositing with the forest.
  function exposeRider(root){
    const seen=new Set();
    root.traverse(obj=>{
      for(const m of [obj.material].flat()){
        if(!m?.isMeshStandardMaterial||seen.has(m))continue;
        seen.add(m);
        const base=m.onBeforeCompile;
        m.onBeforeCompile=function(shader,renderer){
          base.call(this,shader,renderer);
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
            'outgoingLight=mix(outgoingLight,sRGBTransferOETF(vec4(outgoingLight,1.)).rgb,.58);\n#include <opaque_fragment>');
        };
      }
    });
  }
  let fitted=false;
  function draw(p,actor,dt,t,close){
    if(!fitted){exposeRider(actor.player);fitted=true}
    const start=p.phase==='ready',portrait=camera.aspect<.88;
    const center=point(p.d,p.lane),yaw=center.yaw+.52*Math.atan2(p.side,4+p.v);
    actor.animate({...center,yaw,lean:p.lean,stroke:p.stroke,distance:p.d});
    actor.player.rotation.x=p.pitch;
    actor.player.position.y=p.y+.012;
    drawGrove(p.d,center.x,center.z,yaw);
    spray(p,dt,center.x,center.z,yaw);
    const curve=bend(p.d+5),speed=p.v/19;
    near+=(Number(close)-near)*(1-Math.exp(-dt*8));
    const offset=start?(portrait?.78:1.73)+.15*Math.sin(.38*t):-.48*curve*17;
    const follow=start?(portrait?3.59:3.32):4.95-1.69*near+.34*speed;
    const eye=point(p.d-follow,p.lane*.77+offset);
    const look=point(p.d+(start?3:5.6+speed),p.lane*.42+(start?(portrait?-.22:-2.32):0));
    const landing=Math.sin(p.land*9.82)*.093;
    const rise=Math.max(0,p.y-hills(p.d));
    const grade=(hills(p.d+9)-hills(p.d-8))/17;
    const cy=Math.max(surface(p.d-follow,p.lane*.6)+.92,hills(p.d)+rise*.6+
      (start?1.37:2.52-.42*near-grade*follow*.81));
    camera.position.set(eye.x,cy-landing+Math.sin(t*1.81)*.013,eye.z);
    aim.set(look.x,hills(p.d)+rise*.55+(start?(portrait?.25:.52):.105)+grade*(start?5:4.4),look.z);
    camera.fov=(portrait?68:55)+(start?-7:speed*6.3);
    camera.updateProjectionMatrix();camera.lookAt(aim);
    roll+=(-p.lean*.14-roll)*(1-Math.exp(-dt*5));
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    fill.intensity=1.54+.46*Math.sin(p.d*.63)+.31*Math.sin(p.d*1.29);
    source.copy(camera.position).addScaledVector(sun,100).project(camera);
    const visible=Math.max(0,camera.getWorldDirection(direction).dot(sun));
    uniforms.light.value.set(source.x*.5+.5,source.y*.5+.5,visible**4);
    uniforms.impact.value=p.hit;
    render.setRenderTarget(frame);render.render(scene,camera);
    render.setRenderTarget(null);render.render(post,ortho);
  }
  return {draw,scene};
}
