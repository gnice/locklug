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
const {regular,hardware}=vm.runInNewContext(
  section('const vec =','const frameMetals=')+
  section('function tube(points,','const jointMeshes=')+
  section('const meshLight=', 'function markBlueprintFaces(')+
  section('class BagHardwareFace','function wrapBagWebbing(')+
  `let meshTarget=[];
  ({
    regular(a,b,r,color,sides){meshTarget=[];tube([a,b],r,color,sides);return meshTarget;},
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
