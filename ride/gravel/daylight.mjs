import * as T from 'https://esm.sh/three@0.181.1';

// Restrict shadow casters to the rider and solid trail geometry. The
// transparent canopy and distant scenery never enter this pass.
export function daylight(render,scene,sun){
  const n=640,span=17;
  const depth=new T.DepthTexture(n,n,T.UnsignedIntType);
  const target=new T.WebGLRenderTarget(n,n,{depthTexture:depth});
  const light=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.2,68);
  light.layers.set(2);light.position.copy(sun);light.lookAt(0,0,0);
  const matrix=new T.Matrix4(),projected=new T.Vector3(),snap=n/span;
  const flat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
  const inv=light.quaternion.clone().invert();
  function cast(center){
    // Quantize in light space so static shadows don't crawl while moving.
    projected.copy(center).applyQuaternion(inv);
    projected.x=Math.round(projected.x*snap)/snap;
    projected.y=Math.round(projected.y*snap)/snap;
    projected.z+=42;
    light.position.copy(projected).applyQuaternion(light.quaternion);
    light.updateMatrixWorld();
    matrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
    scene.overrideMaterial=flat;
    render.setRenderTarget(target);render.render(scene,light);
    scene.overrideMaterial=null;
  }
  return {cast,uniforms:{sunSpace:{value:matrix},shadeDepth:{value:depth}}};
}
