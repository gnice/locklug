// Run from the Studio root with node tests/bag-occlusion.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return src.slice(a,b);
}
const batches=[];
let polygons=0,projections=0;
const ctx={
  canvas:{width:1277,height:926},getTransform(){return {a:3,d:3};},setTransform(){},resetTransform(){},clearRect(){},
  save(){},restore(){},beginPath(){polygons=0;},moveTo(){},lineTo(){},closePath(){polygons++;},
  fill(){batches.push(polygons);},drawImage(c,x,y,w,h,...dest){
    assert.equal(c.width,this.canvas.width);assert.equal(c.height,this.canvas.height);
    assert.deepEqual([x,y,w,h],dest);
    assert(x===0&&y===0&&w>230&&w<300&&h>50&&h<100);
  }
};
const {drawBagOccludedDecals,bagFaceGroups,decalArea,overlapsInk}=vm.runInNewContext(
  section('const bagViewportBounds=', '// Fit at the opening pose')+
  section('const bagMaskGroups=', 'function validMountedCustomCorners')+
  '({drawBagOccludedDecals,bagFaceGroups,decalArea,overlapsInk})',
  {vec:(x,y,z)=>[x,y,z],document:{createElement:()=>({getContext:()=>ctx})}}
);
const word=decalArea([0,0],1,1,40,4),name=decalArea([70,8],-1,0,10,3);
assert(overlapsInk([[-40,-40],[40,40],[-40,40]],[word]));
assert(!overlapsInk([[-10,10],[-12,9],[-11,6]],[word]));
assert(overlapsInk([[68,8],[72,7],[71,10]],[word,name]));
function face(x,y){return {points:[[x,y,0],[x+1,y,1],[x+1,y+1,0],[x,y+1,0]]};}
const faces=Array.from({length:15000},(_,i)=>face(200+i%50,60));
faces.push(...Array.from({length:67},()=>face(0,0)));
const groups=bagFaceGroups(faces);
assert.equal(bagFaceGroups(faces),groups);
assert.notEqual(bagFaceGroups(faces.slice()),groups);
const project=p=>{projections++;return p;};
drawBagOccludedDecals(ctx,[{faces}],project,()=>{});
assert.equal(projections,0);
drawBagOccludedDecals(ctx,[{faces},{faces:[face(70,8)]}],project,(_,areas)=>areas.push(word,name));
assert.equal(batches.reduce((sum,n)=>sum+n,0),68);
assert(Math.max(...batches)<=32);
assert(projections<4000);
console.log('Passed bag culling, rotated labels, two bags, mesh cache and full-size mask checks.');
