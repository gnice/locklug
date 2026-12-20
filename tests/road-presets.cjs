// Run from the Studio root with node tests/road-presets.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
const start=source.indexOf('const miniVeloRim'),end=source.indexOf('const galleryImage=',start);
assert(start>=0&&end>start);
const {defaults,bikePresets,readBikeSettings}=vm.runInNewContext(source.slice(start,end)+'\n({defaults,bikePresets,readBikeSettings})');
const html=fs.readFileSync('index.html','utf8');
for(const [key,tire,type,bar] of [['road',28,0,3],['gravel700',45,2,4],['allRoad',35,0,3]]){
  const preset=bikePresets[key];
  assert(preset&&html.includes(`data-bike="${key}"`));
  // Start with conflicting wheels and hardware to exercise the real preset overlay.
  const state=readBikeSettings({...defaults,...bikePresets.gravel,...preset});
  assert.equal(state.frontRim,622); assert.equal(state.rearRim,622);
  assert.equal(state.frontTire,tire); assert.equal(state.rearTire,tire);
  assert.equal(state.frontTireType,type); assert.equal(state.handlebarType,bar);
  assert.equal(state.rearOLD,142); assert.equal(state.rearThroughAxle,1);
  assert.equal(state.frontDiscMount,3); assert.equal(state.rearDiscMount,3);
  assert.equal(state.gravelCog,19); assert.equal(state.seatpostType,1);
  assert.equal(state.frameMaterial,2);
  for(const value of Object.values(state))if(typeof value==='number')assert(Number.isFinite(value));
}
assert.equal(bikePresets.gravel.frontRim,686,'retain the 32-inch gravel preset');
assert(bikePresets.road.stay<bikePresets.allRoad.stay&&bikePresets.allRoad.stay<bikePresets.gravel700.stay);
console.log('Road, 700c gravel and all-road preset selections and switching passed.');

// Run the actual picker and catalog handlers with the DOM and rendering stubbed.
const pick=source.slice(source.indexOf('function applyBikePreset('),source.indexOf('const studioMenu='));
const catalog=source.slice(source.indexOf('function openCatalogBike('),source.indexOf('function clearCatalogBikeLink('));
const run=vm.runInNewContext(source.slice(start,end)+pick+catalog+`
  let state={...defaults,reach:413,fixtures:1,explode:37},remixOriginal,paint={},environment='studio';
  const yaw=0,pitch=0,zoom=1,activeView='Orbit',copyRemix={},location={search:''};
  const $=()=>({}),announceRemix=()=>{},restoreReloadBike=()=>false;
  function saveConfiguration(){}
  function animatePresetSliders(){}
  function rebuild(){}
  key=>{
    if(key.startsWith('?')){
      location.search=key;
      if(!openCatalogBike())throw Error(key);
    }else applyBikePreset(key);
    return {state,activeBikePreset,remixOriginal};
  }
`,{URLSearchParams});
const carousel=Array.from(html.matchAll(/<button [^>]*data-bike="([^"]+)"/g),m=>m[1]);
assert.equal(carousel.filter(key=>key==='road').length,1);
assert.equal(carousel.indexOf('road'),carousel.indexOf('tall')+1);
const landing=fs.readFileSync('bikes/index.html','utf8');
for(const [key,slug] of [['road','road'],['allRoad','all-road'],['gravel700','700c-gravel']]){
  const {state:s}=run(key);
  assert.equal(s.fixtures,1);
  assert.equal(s.explode,37);
  // Equal wheels should contact the ground without rotating the design appreciably.
  const angle=s.head*Math.PI/180;
  const crownY=s.stack-(s.headLength+9)*Math.sin(angle);
  const axleY=crownY-Math.sqrt(s.fork**2-s.rake**2)*Math.sin(angle)+s.rake*Math.cos(angle);
  assert(Math.abs(axleY-s.drop)<.5,key+' axle mismatch');
  assert(landing.includes('href="../index.html?preset='+key+'"'));
  const detail=fs.readFileSync('bikes/'+slug+'/index.html','utf8');
  const query=detail.match(/href="\.\.\/\.\.\/index\.html(\?preset=\w+)"/)[1];
  const preview=run(query);
  assert.equal(preview.activeBikePreset,key);
  assert.equal(preview.state.reach,s.reach);
  assert.equal(preview.state.frontTire,s.frontTire);
  assert.equal(preview.remixOriginal.state.explode,37);
  assert(fs.existsSync('bikes/'+slug+'/profile.webp'));
  assert(fs.existsSync('assets/studio/preset-'+key+'.webp'));
}
assert.equal(run('gravel').state.frontRim,686);
assert.equal(run('current').state.frontRim,622);
console.log('Catalog routes, fixture preservation, axle alignment and 32-inch Gravel switching passed.');
