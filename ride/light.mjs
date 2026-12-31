import * as T from 'https://esm.sh/three@0.181.1';
export function atmosphere(scene,renderer){
  const sun=new T.Vector3(-.51,.115,-1).normalize();
  scene.background=new T.Color(0xffb195);
  scene.fog=new T.FogExp2(0xf3a496,.0064);
  scene.add(new T.HemisphereLight(0xffe4ff,0xd39092,1.74));
  const key=new T.DirectionalLight(0xffc084,3.15);
  key.position.set(-35,19,-58);scene.add(key);
  const rim=new T.DirectionalLight(0x84bbff,1.14);
  rim.position.set(18,24,40);scene.add(rim);
  const data=new Uint8Array(512*512);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*256;
  const grit=new T.DataTexture(data,512,512,T.RedFormat);
  grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.generateMipmaps=true;
  grit.minFilter=T.LinearMipMapLinearFilter;grit.magFilter=T.LinearFilter;grit.needsUpdate=true;
  const time={value:0},grain={value:grit},light={value:sun};
  const sky=new T.Mesh(new T.SphereGeometry(680,40,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{time,grain,light},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    varying vec3 d;uniform sampler2D grain;uniform vec3 light;uniform float time;
    float cloud(vec2 p){return texture2D(grain,p).r*.52+texture2D(grain,p*2.1).r*.25+texture2D(grain,p*4.3).r*.15+texture2D(grain,p*9.).r*.08;}
    void main(){
      vec3 v=normalize(d);float h=max(v.y,0.),s=length(light-v);
      vec3 c=mix(vec3(1.,.61,.42),vec3(.78,.43,.59),smoothstep(0.,.21,h));
      c=mix(c,vec3(.15,.22,.48),smoothstep(.10,.65,h));
      vec2 uv=v.xz/(h+.085)*vec2(.008,.019)+time*.00014;
      float m=cloud(uv);
      c=mix(c,mix(vec3(1.,.63,.48),vec3(.35,.24,.49),smoothstep(.56,.82,m)),smoothstep(.5,.69,m)*smoothstep(.035,.29,h)*.78);
      c+=vec3(1.,.47,.12)*exp(-4.9*s)+vec3(.64,.5,.19)*exp(-16.*s);
      c=mix(c,vec3(1.,1.,.897),1.-smoothstep(.044,.046,s));
      gl_FragColor=vec4(c,1.);
    }`}));
  scene.add(sky);
  // Mirror the skyline into the asphalt and water in a single reduced pass.
  const target=new T.WebGLRenderTarget(480,270);
  const mirror=new T.PerspectiveCamera(),vp=new T.Matrix4();
  const floor=new T.Mesh(new T.PlaneGeometry(2600,2200).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{time,grain,light,reflection:{value:target.texture},vp:{value:vp}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`
    uniform sampler2D grain,reflection;uniform vec3 light;uniform mat4 vp;uniform float time;varying vec3 p;
    float noise(vec2 q){return texture2D(grain,q).r;}
    float line(float v,float w){float aa=min(.15,fwidth(v)*.55);return 1.-smoothstep(w-aa,w+aa+.001,abs(v));}
    void main(){
      vec3 v=normalize(p-cameraPosition);float d=distance(cameraPosition,p);
      vec2 uv=p.xz; bool ocean=p.x< -20.;
      float a=noise(uv*.007),b=noise(uv*.117),c=noise(uv*.52);
      float wet=smoothstep(.30,.66,a*.31+noise(uv*.0013)*.59+b*.10);
      vec4 q=vp*vec4(p,1.);
      vec2 st=q.xy/q.w*.5+.5;
      float wave=noise(uv*vec2(.002,.023)+time*.006)-.5;
      float wobble=ocean?wave*.18:(b-.5)*.024+(a-.5)*.021;
      st.y+=wobble;st.x+=wobble*.15;
      vec3 refl=texture2D(reflection,clamp(st,vec2(.002),vec2(.998))).rgb;
      float glare=exp(-abs(normalize(v.xz).x-normalize(light.xz).x)*16.)*step(0.,dot(v,light));
      vec3 col;
      if(ocean){
        col=mix(vec3(.1,.24,.35),refl,.45+wave*.4)+glare*(.4+wave)*vec3(1.,.59,.25);
      }else{
        vec2 block=abs(mod(uv+70.,140.)-70.);
        bool north=block.x<block.y;
        float x=min(block.x,block.y),z=max(block.x,block.y),t=north?p.z:p.x;
        float dust=b*.055+c*.07+a*.04;
        col=vec3(.072,.073,.11)+dust+vec3(.026,.018,.022)*sin(x*2.9)*a;
        float paint=0.;
        if(z>10.9){
          float gold=line(x-.135,.055);
          col=mix(col,vec3(1.,.60,.15),gold*(.66+c*.34));
          paint=max(line(x-7.5,.085),line(x-4.3,.065)*step(3.,mod(t,6.)));
          paint=max(paint,line(z-12.9,.14)*step(x,7.5));
        }
        if(z>8.8&&z<11.9&&x<7.5)paint=max(paint,step(.45,fract(x*.88)));
        col=mix(col,vec3(.94,.83,.74),paint*(.62+b*.28));
        float fresnel=pow(1.-abs(v.y),4.);
        col=mix(col,refl,(.11+.37*wet+.12*fresnel)*(1.-paint*.53));
        col+=glare*vec3(.96,.43,.12)*(.1+.48*wet)*(.2+b)*fresnel;
        col*=1.-.35*smoothstep(6.4,8.6,x);
      }
      col=mix(col,vec3(.98,.62,.53),1.-exp(-.000033*d*d));
      gl_FragColor=vec4(col,1.);
    }`}));
  scene.add(floor);
  const look=new T.Vector3();
  return (camera,t,refresh,player)=>{
    time.value=t;sky.position.copy(camera.position);
    if(!refresh)return;
    const w=Math.min(670,Math.round(innerWidth*.54)),h=Math.round(w/camera.aspect);
    if(w!==target.width||h!==target.height)target.setSize(w,h);
    mirror.copy(camera,false);mirror.position.y*=-1;mirror.up.set(0,-1,0);
    camera.getWorldDirection(look);look.y*=-1;mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
    vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    floor.visible=player.visible=false;sky.position.copy(mirror.position);
    renderer.setRenderTarget(target);renderer.render(scene,mirror);renderer.setRenderTarget(null);
    floor.visible=player.visible=true;sky.position.copy(camera.position);
  };
}
