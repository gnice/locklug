// Use the model space of the unrotated frame in both GPU views. Preserve
// the last sector's unwrapped turn so it interpolates towards 1, not 0.
export function coatCoordinates(metal,point,index){
  const {axis,coat,sector}=metal;
  const {origin,offset,drip}=coat;
  const x=point[0]-offset[0],y=point[1]-offset[1],z=point[2]-offset[2];
  const station=(x-origin[0])*axis[0]+(y-origin[1])*axis[1]+(z-origin[2])*axis[2];
  const turn=sector[0]+(index===1||index===2?sector[1]:0);
  if(!drip)return [x,y,z,station,turn];
  const right=x*drip.right[0]+y*drip.right[1],height=x*drip.up[0]+y*drip.up[1];
  const f=(right-origin[0]*drip.right[0]-origin[1]*drip.right[1])/drip.horizontalSpan;
  const lip=drip.vertical?drip.ceiling-drip.radius*.25:
    drip.startHeight+Math.min(1,Math.max(0,f))*drip.rise+drip.radius*.48;
  return [(right+z*.81)/22,lip-height,drip.seed,drip.vertical?154:77,turn];
}

// Match the integer noise and layout controls used by the CPU swatches.
const coatingGLSL=`
varying vec3 enamelPoint;
varying vec2 enamelUV;
uniform vec3 enamelBase, enamelMid, enamelEdge, enamelLayout, enamelFade;
float coatRand(vec2 p){
  uint a=uint(int(p.x))*374761393u+uint(int(p.y))*668265263u;
  a=(a^(a>>13u))*1274126177u;
  return float(a^(a>>16u))/4294967296.;
}
float wash(vec2 p){
  vec2 i=floor(p),t=smoothstep(0.,1.,fract(p));
  return mix(mix(coatRand(i),coatRand(i+vec2(1,0)),t.x),mix(coatRand(i+vec2(0,1)),coatRand(i+1.),t.x),t.y);
}
float lineAA(float d,float width,float softness){
  float feather=max(softness,fwidth(d)*.55);
  // Account for coverage on both edges of subpixel lines as the camera turns.
  return smoothstep(-width-feather,-width+feather,d)-
    smoothstep(width-feather,width+feather,d);
}
float spray(vec2 p,float cell,float threshold,float scale){
  vec2 t=p/cell,dir=step(.5,fract(t))*2.-1.;
  float total=0.,aa=max(.018,length(fwidth(t))*.35);
  for(int k=0;k<4;k++){
    vec2 i=floor(t)+vec2(k%2,k/2)*dir;
    float weight=coatRand(i);
    if(weight<threshold)continue;
    vec2 d=t-i-.15-.7*vec2(coatRand(i+vec2(19,7)),coatRand(i+vec2(-7,29)));
    float slant=coatRand(i+vec2(29,-3))-.5,stretch=.68+coatRand(i+vec2(1,-17))*.9;
    float r=scale*(.12+.49*weight*weight*weight);
    float shape=length(vec2((d.x+d.y*slant)*stretch,d.y/stretch));
    float tail=length(vec2((d.x-.4*d.y)*2.6,.62*d.y));
    total=max(total,max(1.-smoothstep(r-aa,r+aa,shape),.28*(1.-smoothstep(.58*r-aa,.58*r+aa,tail))));
  }
  return total;
}
vec3 enamel(){
  vec3 p=enamelPoint,b=enamelBase,m=enamelMid,a=enamelEdge;
  float x=p.x,y=p.y,z=p.z,s=enamelUV.x,h=enamelUV.y,w=h*6.2831853;
  float v=(y-.85*z)*enamelLayout.x,u=(x+y*.45+z*.55+enamelLayout.z)*enamelLayout.x;
  float strength=enamelLayout.y;
  float edge=pow(clamp(1.-abs(normalize(vNormal).z),0.,1.),.48);
  float f=0.;
  #if defined(STYLE_fade) || defined(STYLE_tripleFade)
    float t=clamp(.5+(x+y*enamelFade.z-enamelFade.x)/enamelFade.y,0.,1.);
    #ifdef STYLE_fade
      f=smoothstep(0.,1.,t);
    #else
      return mix(mix(b,m,smoothstep(0.,.5,t)),a,smoothstep(.5,1.,t));
    #endif
  #elif defined(STYLE_topo)
    float d=abs(sin(u*.048+v*.03+5.*wash(vec2(u/135.,v/105.))));
    f=lineAA(d,.157,.065)*strength;
  #elif defined(STYLE_aurora)
    float t=.5+.5*sin(u*.021+3.*wash(vec2(u/100.,v/66.))+sin(v*.035));
    vec3 c=mix(b,mix(m,a,t),strength*clamp((t-.24)*1.4,0.,1.));
    return mix(c,m,.68*strength*edge);
  #elif defined(STYLE_prism)
    float phase=(u+v*.66)/110.,t=fract(phase);
    float ramp=max(.0625,fwidth(phase)*.65);
    return mix(b,mix(m,a,t),strength*smoothstep(0.,ramp,min(t,1.-t)));
  #elif defined(STYLE_smoke)
    float t=.5+.5*sin(x*.026+y*.018+sin(y*.038-z*.048)*2.3+sin(x*.041+z*.03)*.65);
    f=t*t*t*.9;
  #elif defined(STYLE_marble)
    u=dot(p,vec3(.72,.67,.29));v=y*.65-z*.81;
    float bend=wash(vec2(u/77.,v/66.))*4.+wash(vec2(u/28.,v/34.))*1.7;
    f=lineAA(abs(sin(u*.058+v*.071+bend)),.14,.14)
      +.14*lineAA(abs(sin(u*.12-v*.043+bend*.73)),.09,.09);
  #elif defined(STYLE_splatter)
    vec2 t=vec2(x+y*.57+z*.38,y-x*.43+z*.91);
    float cluster=wash((t+vec2(90,-80))/vec2(104,92));
    f=max(spray(t,16.,.54,.28)*(.38+cluster*.58),max(spray(t+vec2(27,-16),33.,.49,.86),
      spray(t+vec2(-41,74),68.,.62,1.07)*clamp((cluster-.28)*2.5,0.,1.)));
  #elif defined(STYLE_drip)
    float rim=2.5*sin(x*1.7)+3.5*(wash(vec2(x*.61,z))-.5);
    f=1.-smoothstep(rim-1.5,rim+1.5,y);
    float aa=max(.023,fwidth(x)*.55);
    for(int k=-1;k<=1;k++){
      vec2 i=vec2(floor(x)+float(k),z);
      float r=coatRand(i),wt=coatRand(i+vec2(-11,31));
      if(r<.24)continue;
      float len=s*(.10+.90*pow(r,2.85));
      float dx=i.x+coatRand(i+vec2(23,-7))*1.26-.13+(coatRand(i+vec2(43,0))-.5)*.25*pow(clamp(y/len,0.,1.),1.4);
      float rad=.019+.07*wt+(.07+.14*wt)*exp(-max(y,0.)/(4.+wt*10.))
        +(.04+.095*wt)*exp(-pow(abs(y-len+3.),2.)/(7.+wt*22.));
      f=max(f,(1.-smoothstep(rad-aa,rad+aa,abs(x-dx)))*(1.-smoothstep(len-1.7,len+1.4,y)));
    }
  #elif defined(STYLE_flames)
    float lobe=h*5.,t=.5+.5*cos(6.2831853*(lobe+.07*sin(s*.06)));
    float pulse=fract(s/155.+.26*coatRand(vec2(floor(lobe),11)));
    float delta=.12+.69*t*t-pulse;
    float feather=max(.0385,.5*fwidth(delta));
    f=smoothstep(.0385-feather,.0385+feather,delta)*(.28+.65*t);
  #elif defined(STYLE_lace)
    vec2 d=fract(vec2(s/22.+floor(h*8.)*.5,h*8.))-.5;
    float r=abs(length(d)-.28-.065*sin(atan(d.y,d.x)*6.));
    f=max(lineAA(r,.032,.03),.42*lineAA(min(abs(d.x),abs(d.y)),.018,.018))*.87;
  #elif defined(STYLE_hammer)
    vec2 cell=vec2(s/12.,h*15.);
    float g=coatRand(floor(cell));
    vec2 d=fract(cell)-vec2(.36+.28*g,.64-.28*g);
    f=clamp(.14+max(0.,.55-length(d))*.864+lineAA(abs(length(d)-.4),.035,.035)*(d.y>0.?.16:.04)+g*.15,0.,.9);
  #elif defined(STYLE_coach)
    float bristles=w*28.+sin(s*.036+w*3.)*.75;
    float contrast=1.-smoothstep(1.2,5.8,fwidth(bristles));
    f=clamp(.38+.26*sin(w*6.+sin(s*.018))+.2*sin(bristles)*contrast,0.,.85);
  #elif defined(STYLE_pinstripe)
    float lane=abs(fract(h*2.+.5)-.5);
    f=max(lineAA(abs(lane-.083),.035,.001),lineAA(abs(lane-.18),.019,.001));
  #elif defined(STYLE_flake)
    vec2 cell=vec2(s*.93,h*102.);
    vec2 i=floor(cell),d=fract(cell)-.22-.56*vec2(coatRand(i),coatRand(i+13.));
    float grain=coatRand(i+47.),footprint=length(fwidth(cell));
    float sparkle=lineAA(length(d),.07+.10*grain,.015)*(1.-smoothstep(.48,1.8,footprint));
    float glint=pow(max(0.,cos(17.*grain+normalize(vNormal).x*8.+normalize(vNormal).y*5.)),6.);
    float pearl=mix(wash(cell),.5,smoothstep(.65,2.,footprint));
    return mix(mix(b,a,.12+.12*pearl),vec3(1.,.97,1.),sparkle*(.46+.54*glint));
  #elif defined(STYLE_candy)
    float t=.5+.5*cos(w-.7+sin(s*.012)*.26);
    f=.12+.58*t*t;
  #elif defined(STYLE_cobweb)
    u=dot(p,vec3(.58,.32,.62));v=dot(p,vec3(.23,.84,-.55));
    float t=wash(vec2(u/61.,v/44.)),d=wash(vec2((u+92.)/31.,(v-54.)/59.));
    float gap=wash(vec2((u+71.)/46.,(v+23.)/33.));
    f=max(lineAA(abs(sin(s*.092+w*3.+t*7.5+d*4.8)),.09+.13*d,.092)*clamp((gap-.21)*3.5,0.,1.),
      max(lineAA(abs(sin(s*.046-w*5.+t*5.4-d*7.)),.06+.12*t,.06)*clamp((.78-gap)*3.1,0.,1.),
      .6*lineAA(abs(sin(s*.137+w*2.+t*9.-d*3.2)),.08,.08)*clamp((gap-.48)*3.2,0.,1.)));
  #elif defined(STYLE_pane)
    float t=fract(s/109.+h*2.),band=fract(h*4.);
    float d=min(min(t,1.-t),min(band,1.-band));
    float feather=max(.0065,.55*max(fwidth(s/109.+h*2.),fwidth(h*4.)));
    f=smoothstep(.0725-feather,.0725+feather,d)*(.15+.80*(1.-band)*t);
  #elif defined(STYLE_flip)
    f=edge;
  #endif
  return mix(b,a,clamp(f,0.,1.));
}`;

// Batches are reused during slider drags. Update uniforms without recompiling
// unless the actual finish changes.
export function applyEnamel(material,coat){
  const {layout:l,base,middle,accent}=coat;
  const satin=l.finish==='satin'||l.finish==='coach';
  const rgb=c=>c.map(v=>v/255);
  const params={enamelBase:rgb(base),enamelMid:rgb(middle??base),enamelEdge:rgb(accent),
    enamelLayout:[100/l.patternScale,l.patternStrength/100,l.patternPhase],
    enamelFade:[l.fadeCenter,l.fadeWidth,Math.tan(l.fadeAngle*Math.PI/180)]};
  material.enamelUniforms??=Object.fromEntries(Object.keys(params).map(key=>[key,{}]));
  for(const [key,value] of Object.entries(params))material.enamelUniforms[key].value=value;
  if(material.enamelMode===l.finish)return;
  if(material.enamelMode)delete material.defines['STYLE_'+material.enamelMode];
  material.enamelMode=l.finish;
  material.roughness=satin?.46:l.finish==='candy'?.135:.185;
  material.metalness=satin?.18:l.finish==='flake'?.54:.31;
  material.clearcoat=satin?.26:1;
  material.clearcoatRoughness=satin?.36:.095;
  material.defines['STYLE_'+l.finish]=1;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,material.enamelUniforms);
    shader.vertexShader='attribute vec3 coatPoint; varying vec3 enamelPoint; varying vec2 enamelUV;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nenamelPoint=coatPoint; enamelUV=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
      'diffuseColor.rgb=sRGBTransferEOTF(vec4(enamel(),1.)).rgb;');
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',coatingGLSL+'\nvoid main() {');
  };
  material.needsUpdate=true;
}
