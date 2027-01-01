import {drift} from '../air.mjs';
import {cockpit} from '../cockpit.mjs?v=year1';
import {aimCamera,trackShot} from '../camera.mjs?v=year1';
import {gravelEye} from './eye.mjs?v=year1';
import {skyline,horizon} from './skyline.mjs?v=1';
import * as T from 'https://esm.sh/three@0.181.1';
import {point,surface,hills,exposed,bend,clamp,width} from './trail.mjs?v=ridge1';
import {grove} from './grove.mjs?v=ridge1';
import {roost} from './roost.mjs?v=ridge1';

import {gravelBike} from './bike.mjs?v=year1';
import {daylight} from './daylight.mjs?v=1';
import {raster,governor} from './quality.mjs?v=1';

export function forest(canvas){
  const render=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.07,2050);
  const sun=new T.Vector3(.42,.36,-1).normalize();
  const city=skyline(scene);
  const sky=new T.Mesh(new T.SphereGeometry(1870,40,26),new T.ShaderMaterial({
    uniforms:{...city.uniforms,sun:{value:sun}},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:horizon+`varying vec3 dir;uniform vec3 sun;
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
        if(opening>0.)c=mix(c,valley(d,cameraPosition,a),opening);
        c+=vec3(1.,.67,.29)*(pow(k,12.)*.45+pow(k,116.)*.78+pow(k,1600.));
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sky.renderOrder=10;scene.add(sky);
  const sunKey=new T.DirectionalLight(0xffe2a9,4.5);
  sunKey.position.copy(sun);
  const fill=new T.DirectionalLight(0xffe1c4,1.83);fill.position.set(-.61,1,.7);
  const ambient=new T.HemisphereLight(0xd0edff,0xd8a572,1.32);
  scene.add(ambient,sunKey,fill);
  const light=daylight(render,scene,sun);
  const drawGrove=grove(scene,sun,light.uniforms),spray=roost(scene);
  const frame=new T.WebGLRenderTarget(1,1),post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  // Light shafts are low-frequency. Accumulate more samples at one
  // ninth of the pixel count, then composite over the sharp scene.
  const rays=new T.Scene(),glow=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uniforms={image:{value:frame.texture},light:{value:new T.Vector3()},impact:{value:0},
    shafts:{value:glow.texture},texel:{value:new T.Vector2()}};
  const vertexShader=`varying vec2 v;
    void main(){v=uv;gl_Position=vec4(position,1.);}`;
  const quad=new T.PlaneGeometry(2,2);
  rays.add(new T.Mesh(quad,new T.ShaderMaterial({
    uniforms,vertexShader,
    fragmentShader:`varying vec2 v;uniform sampler2D image;uniform vec3 light;
      void main(){
        vec2 toward=light.xy-v;
        float scatter=0.;
        for(int i=0;i<20;i++){
          float t=(float(i)+.35)/20.;
          vec2 uv=v+toward*(.36*t);
          vec3 ray=texture2D(image,uv).rgb;
          scatter+=smoothstep(.64,.98,ray.r*.48+ray.g*.52)*(1.-t*.78);
        }
        gl_FragColor=vec4(scatter*.08,0.,0.,1.);
      }`
  })));
  post.add(new T.Mesh(quad,new T.ShaderMaterial({
    uniforms,vertexShader,
    fragmentShader:`varying vec2 v;uniform sampler2D image,shafts;
      uniform vec3 light;uniform float impact;uniform vec2 texel;
      void main(){
        vec3 c=texture2D(image,v).rgb;
        vec2 toward=light.xy-v;
        float scatter=texture2D(shafts,v).r;
        // Bounded local contrast preserves the fine tyre tread and fabric
        // without ringing along high-contrast silhouettes.
        vec3 avg=.25*(texture2D(image,v+texel.xy).rgb+texture2D(image,v-texel.xy).rgb+
            texture2D(image,v+vec2(texel.x,-texel.y)).rgb+texture2D(image,v+vec2(-texel.x,texel.y)).rgb);
        c+=clamp((c-avg)*.36,vec3(-.036),vec3(.036));
        // Cool the shade, warm sunlit edges and feather highlights in
        // the existing shafts pass. Keep the trail readable in deep cover.
        float l=dot(c,vec3(.23,.69,.08));
        float hot=smoothstep(.46,.95,l);
        c=mix(vec3(.94,1.,1.12),vec3(1.085,1.018,.92),hot)*c;
        c+=.22*(c-l);
        c=c*(1.115-.08*c)-.019;
        c+=light.z*vec3(1.,.685,.31)*(.381*scatter+.265*exp(-dot(toward,toward)*9.));
        float r=dot(v-.5,v-.5);
        c*=1.-r*.79;
        c+=impact*r*vec3(1.,.08,.01);
        gl_FragColor=vec4(max(c,vec3(0.)),1.);
      }`
  })));
  const mobile=matchMedia('(pointer:coarse)').matches;
  let maxPixels,minPixels,adjust,previous=0;
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    const [x,y]=raster(w,h,devicePixelRatio,mobile);
    maxPixels=x*y;minPixels=Math.min(2050000,w*h*devicePixelRatio**2,maxPixels);
    render.setSize(x,y,false);frame.setSize(x,y);
    glow.setSize(Math.ceil(x/3),Math.ceil(y/3));
    camera.aspect=w/h;camera.updateProjectionMatrix();
    adjust=governor();
  }
  function adapt(){
    const now=performance.now(),scale=adjust(now-previous);previous=now;
    if(scale===1)return;
    const pixels=frame.width*frame.height;
    const target=clamp(pixels*scale,minPixels,maxPixels);
    if(Math.abs(target-pixels)<pixels*.02)return;
    const f=Math.sqrt(target/maxPixels);
    frame.setSize(Math.round(canvas.width*f),Math.round(canvas.height*f));
  }
  resize();window.addEventListener('resize',resize);
  const direction=new T.Vector3(),aim=new T.Vector3(),source=new T.Vector3();
  let near=1,roll=0;
  const load={value:0},sunlight={value:1};
  // Three renders the rider into a linear target. Bring out the
  // shadow detail in the kit before compositing with the forest.
  function exposeRider(root){
    const seen=new Set();
    root.traverse(obj=>{
      if(obj.isMesh)obj.layers.enable(2);
      for(const m of [obj.material].flat()){
        if(!m?.isMeshStandardMaterial||seen.has(m))continue;
        seen.add(m);
        const base=m.onBeforeCompile,originalKey=m.customProgramCacheKey();
        const body=obj.name==='cyclist';
        // Deform only the rider. Keep the cleats and hands anchored while
        // the upper body folds and rebounds over the bars on hard landings.
        m.customProgramCacheKey=()=>originalKey+'-gravel-'+body;
        m.onBeforeCompile=function(shader,renderer){
          base.call(this,shader,renderer);
          shader.uniforms.pressure=load;shader.uniforms.sunlight=sunlight;
          if(body)shader.vertexShader='uniform float pressure;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float torso=smoothstep(690.,1110.,transformed.y);
            float seat=smoothstep(270.,800.,transformed.y)*(1.-smoothstep(-125.,310.,transformed.x));
            transformed.y-=pressure*(112.*torso+23.*seat);
            transformed.x-=pressure*(22.*torso+13.*seat);
          `);
          shader.fragmentShader='uniform float sunlight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
            float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
            float gloss=max(.0,1.-roughnessFactor);
            float canopy=smoothstep(.15,.68,reflected.y);
            float glint=pow(max(0.,dot(reflected,vec3(.366,.314,-.876))),32.);
            vec3 skyLight=vec3(.48,.70,1.)*canopy+vec3(1.,.74,.39)*glint*2.;
            outgoingLight*=sunlight;
            outgoingLight+=skyLight*(.38*gloss*gloss+.32*edge*edge)*sunlight;
            outgoingLight=mix(outgoingLight,sRGBTransferOETF(vec4(outgoingLight,1.)).rgb,.62);
            #include <opaque_fragment>`);
        };
      }
    });
  }
  scene.add(camera);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let bars;
  const air=drift(T,scene,'gravel',motion.matches);
  function preparePov(actor){
    gravelBike(actor.player);
    exposeRider(actor.player);
    bars=cockpit(T,camera,actor);
  }
  function draw(p,actor,dt,t,rig){
    const mode=rig.mode;
    if(p.phase!=='ready')adapt();
    const start=p.phase==='ready',portrait=camera.aspect<.88;
    const center=point(p.d,p.lane),yaw=center.yaw+.52*Math.atan2(p.side,4+p.v)+p.drift;
    load.value=p.compression;
    sunlight.value=.93+.14*Math.sin(p.d*.6)+.08*Math.cos(p.d*1.91);
    city.draw(p.d,t);
    const vista=exposed(p.d),trick=p.liftCam||0;
    actor.animate({...center,yaw,lift:p.lift,stand:p.stand,drive:p.drive,lean:p.lean,stroke:p.stroke,distance:p.d,rolling:p.rolling});
    actor.player.rotation.x=p.pitch-.026*p.compression;
    actor.player.position.y=p.y+.012-.014*p.compression;
    drawGrove(p.d,center.x,center.z,yaw,Math.max(0,p.y-surface(p.d,p.lane)),t);
    const shot=mode==='pov'&&!start&&gravelEye(p,camera.aspect,motion.matches);
    if(shot){
      aimCamera(camera,shot);
    }else{
      const curve=bend(p.d+5),speed=p.v/19;
      near+=(Number(mode!=='wide')-near)*(1-Math.exp(-dt*8));
      const offset=start?(portrait?.78:1.73)+.15*Math.sin(.38*t):-.48*curve*17+.94*p.drift;
      const follow=start?(portrait?3.59:3.32):4.95-1.66*near+.36*speed+.51*p.slip+vista*(portrait?2.03:2.67);
      const slide=trick*Math.min(portrait?1.13:1.8,2.5-p.lane*.77);
      const eye=point(p.d-follow,p.lane*.77+offset+slide);
      const look=point(p.d+(start?3:5.6+speed),p.lane*.42-slide*(5.6+speed)/follow+(start?(portrait?-.22:-2.32):0));
      const landing=p.compression*.162;
      const rise=Math.max(0,p.y-hills(p.d));
      const grade=(hills(p.d+9)-hills(p.d-8))/17;
      const cy=Math.max(surface(p.d-follow,p.lane*.6)+.92,hills(p.d)+rise*.6+
        (start?1.37:2.52-.42*near-.54*trick+vista*1.14-grade*follow*.94));
      camera.position.set(eye.x,cy-landing+Math.sin(t*1.81)*.013,eye.z);
      aim.set(look.x,hills(p.d)+rise*.55+(start?(portrait?.25:.52):-.29-.39*p.slip+1.38*trick+vista*1.66)+grade*(start?5:4.4),look.z);
      camera.fov=(portrait?68:55)+(start?-7:speed*6.3+vista*12.);
      camera.lookAt(aim);
      roll+=(-p.lean*.185-p.drift*.08-roll)*(1-Math.exp(-dt*5));
      camera.rotateZ(roll);
    }
    air(center.x,p.y,center.z,t);
    if(p.phase==='ride')trackShot(camera,mode,center,p.y,center.yaw,width(p.d)-p.lane,(hills(p.d+2)-hills(p.d-2))/4,
      rig,width(p.d)+p.lane,(offset,x)=>surface(p.d+offset,p.lane+x));
    if(p.phase==='count'&&mode==='chase'&&!motion.matches){
      const rise=(p.wait/3)**2;
      camera.position.y+=3.3*rise;
      camera.rotateX(-.47*rise);
    }
    camera.updateProjectionMatrix();
    spray(p,dt,center.x,center.z,yaw,.5*frame.height*camera.projectionMatrix.elements[5]);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    fill.intensity=1.54+.46*Math.sin(p.d*.63)+.31*Math.sin(p.d*1.29);
    source.copy(camera.position).addScaledVector(sun,100).project(camera);
    const visible=Math.max(0,camera.getWorldDirection(direction).dot(sun));
    uniforms.light.value.set(source.x*.5+.5,source.y*.5+.5,visible**4);
    uniforms.impact.value=p.hit;
    light.cast(actor.player.position);
    // Keep the full rider in the trail shadow pass.
    if(shot)bars.place(p,shot,motion.matches,0xedff80);
    render.setRenderTarget(frame);render.render(scene,camera);
    if(shot)bars.restore();
    if(uniforms.light.value.z>.01){
      render.setRenderTarget(glow);render.render(rays,ortho);
    }else uniforms.light.value.z=0;
    uniforms.texel.value.set(.88/frame.width,.88/frame.height);
    render.setRenderTarget(null);render.render(post,ortho);
  }
  return {draw,scene,preparePov};
}
