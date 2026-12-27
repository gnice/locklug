// Run from the Studio root with node tests/bag-sliders.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return src.slice(a,b);
}
const {frameBagTubeClearance, syncBagReadout}=vm.runInNewContext(
  section('const vec =','const frameMetals=')+
  section('function frameBagTubeClearance(', 'function updateMountedBagNotice(')+
  section('function setBagText(', 'function syncCustomBagLink(')+
  '({frameBagTubeClearance,syncBagReadout})',{Node:{TEXT_NODE:3}}
);
// Check sampled seams, panel interiors, end caps, and a degenerate segment.
const profile=[[0,0],[32,0],[32,-24],[0,-24]];
const point=([x,y],z)=>[x,y,z];
const rings=[-5,5].map(z=>profile.map(p=>point(p,z)));
function check(path,radius=2){
  const frame={fixtureMap:{paths:[path],radii:[radius]}};
  return frameBagTubeClearance(frame,rings,point,profile,10);
}
assert.equal(check([[1,0,0],[1,0,0]]),null);
assert.equal(check([[0,0,5],[32,0,5]],0),null);
assert.match(check([[12,-12,4],[12,-12,6]]),/^Bag touches/);
assert.match(check([[16,2,5],[16,3,5]]),/^Bag touches/);
assert.match(check([[0,5,5],[32,5,5]]),/^Tight fit · about 1.4 mm/);
assert.match(check([[38,8,5],[44,16,5]]),/^Clear of the frame · about 6.5 mm/);

// A range change should reuse its text node and expose units to assistive tech.
const text={nodeType:3,data:'0'};
const output={firstChild:text,get textContent(){return text.data;},
  set textContent(_){assert.fail('Replaced the readout node during a drag');}};
for(const [name,value,visible,spoken=visible] of [
  ['width','379','379 mm'],['fillLevel','76','76%','76% full'],
  ['rearAngle','-12','-12°'],['mountFront','80','80%']
]){
  const slider={name,value,setAttribute(key,val){this[key]=val;}};
  syncBagReadout(slider,output);
  assert.equal(output.textContent,visible);
  assert.equal(slider['aria-valuetext'],spoken);
}
console.log('Passed bag clearance, readout reuse and slider unit checks.');

// Compare the optimized hardware with the regular high-detail tube builder.
// The same vertices, normals and canvas shading must survive every drag.
const {regular,hardware,seam}=vm.runInNewContext(
  section('const vec =','const frameMetals=')+
  section('function tube(points,','const jointMeshes=')+
  section('const meshLight=', 'function markBlueprintFaces(')+
  section('class BagHardwareFace','function wrapBagWebbing(')+
  `let meshTarget=[];
  ({
    regular(a,b,r,color,sides){meshTarget=[];tube([a,b],r,color,sides);return meshTarget;},
    seam(path,stream){
      meshTarget=[];
      if(stream)meshTarget.instanceRods=true;
      tube(path,1.75,[46,45,40],8);
      return meshTarget;
    },
    hardware(...args){meshTarget=[];bagRod(...args);return meshTarget;}
  })`,{anodizedColors:new Set(),brazeMaterial:Symbol()}
);
const gpu=fs.readFileSync('studio-gpu.mjs','utf8');
const append=vm.runInNewContext(gpu.slice(gpu.indexOf('function appendBagHardware('),
  gpu.indexOf('function buildParts('))+'appendBagHardware',{reserve(batch,count){assert(count<=batch.capacity);}});
const n={
  fromArray([x,y,z]){this.x=x;this.y=y;this.z=z;return this;},
  normalize(){const len=Math.hypot(this.x,this.y,this.z)||1;this.x/=len;this.y/=len;this.z/=len;}
};
for(const end of [[1,3,2],[1,0,15],[0,0,-9],[12,.5,0]]){
  for(const sides of [4,5,6,7,8,10]){
    const args=[[0,0,0],end,.53,[119,114,111],sides];
    const reference=regular(...args),actual=hardware(...args);
    assert.equal(actual.length,reference.length);
    const batch={count:0,capacity:24*sides,position:[],normal:[],color:[]};
    for(const [i,face] of actual.entries()){
      assert.deepEqual(face.points,reference[i].points);
      assert.deepEqual(face.surfaceNormal,reference[i].surfaceNormal);
      assert.equal(face.fill,reference[i].fill);
      assert.equal(face.tubeWall,!!reference[i].tubeWall);
      append(batch,face,{r:.1,g:.2,b:.3},n);
    }
    assert.equal(batch.count,batch.capacity);
    for(let k=0;k<batch.count*3;k+=9){
      const p=batch.position,normal=batch.normal;
      const bx=p[k+3]-p[k],by=p[k+4]-p[k+1],bz=p[k+5]-p[k+2];
      const cx=p[k+6]-p[k],cy=p[k+7]-p[k+1],cz=p[k+8]-p[k+2];
      const winding=(by*cz-bz*cy)*normal[k]+(bz*cx-bx*cz)*normal[k+1]+(bx*cy-by*cx)*normal[k+2];
      assert(winding>0);
      assert.deepEqual(batch.color.slice(k,k+3),[.1,.2,.3]);
    }
  }
}
console.log('Passed hardware parity, full GPU triangle counts, winding and color checks.');

// A curved seam must keep every cap, section, point and facet normal.
const path=[[10,20,3],[13,14,4],[14,13,31],[5,12,8],[10,20,3]];
const curved=seam(path,true),original=seam(path,false);
assert.equal(curved.length,original.length);
for(const [i,f] of curved.entries()){
  assert.deepEqual(f.points,original[i].points);
  assert.deepEqual(f.surfaceNormal,original[i].surfaceNormal);
  assert.deepEqual(f.albedo,original[i].albedo);
  assert.equal(f.fill,original[i].fill);
}
const unitRod=vm.runInNewContext(gpu.slice(gpu.indexOf('function unitBagRod('),
  gpu.indexOf('function updateBagRods('))+'unitBagRod');
for(const sides of [4,5,6,7,8,10]){
  const {positions,normals}=unitRod(sides);
  const ref=hardware([0,0,0],[0,0,1],1,[100,90,70],sides);
  assert.equal(positions.length,24*sides*3);
  // The vertical reference rod uses -X and -Y for its transverse axes.
  function matches(buffer,offset,p){
    return Math.abs(buffer[offset]+p[0])<1e-12&&Math.abs(buffer[offset+1]+p[1])<1e-12&&
      Math.abs(buffer[offset+2]-p[2])<1e-12;
  }
  for(let i=0;i<positions.length;i+=3){
    const tri=Math.floor(i/9);
    const f=tri%4<2?ref[Math.floor(tri/4)]:ref.at(tri%4-4);
    assert(matches(normals,i,f.surfaceNormal));
    assert(f.points.some(p=>matches(positions,i,p)));
  }
}

// Multiple samples in a frame update the readout immediately, fit only
// the newest value, and commit before a different control or navigation.
const handlers={},commits=[];
const form={addEventListener(name,fn){handlers[name]=fn;}};
const slider={type:'range',name:'width'},height={type:'range',name:'height'};
const flush=vm.runInNewContext(
  'let queuedBagSlider=null;'+section('function flushBagSlider()', 'function applyBagInput(')+'flushBagSlider',
  {bagStudioForm:form,bagStudioPanel:form,bagSliderOutputs:new Map(),
    syncBagReadout(el){el.shown=el.value;},schedule(){},
    applyBagInput(el){commits.push(el.name+'='+el.value);}}
);
function drag(target,value){
  target.value=value;
  handlers.input({target});
  assert.equal(target.shown,value);
}
for(let i=100;i<=200;i++)drag(slider,i);
assert.equal(commits.length,0);
flush();flush();
assert.deepEqual(commits,['width=200']);
drag(slider,210);drag(height,91);handlers.change({target:height});
drag(height,95);handlers.click();flush();
assert.deepEqual(commits,['width=200','width=210','height=91','height=95']);
console.log('Passed streamed seam, instanced rod, slider coalescing and release checks.');
