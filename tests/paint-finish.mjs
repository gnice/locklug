import assert from 'node:assert/strict';
import {coatCoordinates,applyEnamel} from '../paint-finish.mjs';
const layout={finish:'topo',patternScale:50,patternStrength:75,patternPhase:25,
  fadeCenter:90,fadeWidth:100,fadeAngle:45};
const coat={layout,base:[0,0,0],accent:[255,127,0],origin:[12,30,0],offset:[8,12,20]};
const metal={axis:[1,0,0],sector:[47/48,1/48],coat};
assert.deepEqual(coatCoordinates(metal,[70,42,24],0),[62,30,4,50,47/48]);
assert.equal(coatCoordinates(metal,[70,42,24],1)[4],1);
coat.drip={up:[0,1],right:[1,0],vertical:true,horizontalSpan:0,ceiling:150,seed:20,radius:20};
assert.deepEqual(coatCoordinates(metal,[20,42,20],1),[12/22,115,20,154,1]);
const material={defines:{}};
applyEnamel(material,coat);
const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'void main() {\n#include <color_fragment>\n}'};
material.onBeforeCompile(shader);
assert(shader.fragmentShader.includes('vec3 enamel()'));
assert.deepEqual(shader.uniforms.enamelLayout.value,[2,.75,25]);
layout.patternScale=100;
material.needsUpdate=false;
applyEnamel(material,coat);
assert.equal(material.needsUpdate,false);
assert.deepEqual(shader.uniforms.enamelLayout.value,[1,.75,25]);
for(const finish of ['flake','satin','topo']){
  layout.finish=finish;
  applyEnamel(material,coat);
  assert.deepEqual(Object.keys(material.defines),['STYLE_'+finish]);
}
assert.equal(shader.uniforms.enamelBase,material.enamelUniforms.enamelBase);
console.log('Paint coordinates, seam, gravity, slider updates and finish switching passed.');
