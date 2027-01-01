// Static interleaved poses are shared by every bike. Switching crank intervals
// only changes the vertex bindings. The exchange still owns its writable buffer.
const sockets=[['position','normal'],['nextP','nextN'],['standP','standN'],['riseP','riseN']];
const attributes=new WeakMap();
function pair(T,pose){
  let cached=attributes.get(pose);
  if(!cached){
    const buffer=new T.InterleavedBuffer(pose,6);
    cached=[0,3].map(offset=>new T.InterleavedBufferAttribute(buffer,3,offset));
    attributes.set(pose,cached);
  }
  return cached;
}
export function pedalBlend(T,mesh,anchor){
  const geo=mesh.geometry;
  const original=[geo.attributes.position,geo.attributes.normal];
  const mix={value:new T.Vector4()},shift={value:new T.Vector3()};
  // Only the moving rider gets these uniforms. The cockpit keeps the neutral
  // fabric materials and the pacer has independent animation weights.
  mesh.material=mesh.material.map(source=>{
    const mat=source.clone(),key=source.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-pedal1';
    mat.onBeforeCompile=function(shader,renderer){
      source.onBeforeCompile.call(this,shader,renderer);
      shader.uniforms.poseMix=mix;
      shader.uniforms.poseShift=shift;
      shader.uniforms.gripY={value:anchor};
      shader.vertexShader=`
        attribute vec3 nextP, nextN, standP, standN, riseP, riseN;
        uniform vec4 poseMix;
        uniform vec3 poseShift;
        uniform float gripY;
      `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        objectNormal=normal*poseMix.x+nextN*poseMix.y+standN*poseMix.z+riseN*poseMix.w;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed=position*poseMix.x+nextP*poseMix.y+standP*poseMix.z+riseP*poseMix.w;
        transformed+=poseShift*clamp((transformed.y-gripY)/410.,0.,1.);
      `);
    };
    return mat;
  });
  function bind(slot,data){
    const [p,n]=sockets[slot];
    if(geo.attributes[p]===data[0])return;
    geo.setAttribute(p,data[0]);geo.setAttribute(n,data[1]);
  }
  return (a,b,c,d,t,stand,lift,sway)=>{
    if(!a){
      for(let i=0;i<4;i++)bind(i,original);
      mix.value.set(1,0,0,0);shift.value.set(0,0,0);return;
    }
    bind(0,pair(T,a));bind(1,pair(T,b));
    bind(2,pair(T,stand?c:a));bind(3,pair(T,stand?d:b));
    mix.value.set((1-t)*(1-stand),t*(1-stand),(1-t)*stand,t*stand);
    shift.value.set(105*lift,-47*lift,sway);
  };
}
