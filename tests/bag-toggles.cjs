// Run with node tests/bag-toggles.cjs from the Studio root.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  assert(a>=0&&b>a,start);
  return source.slice(a,b);
}
const html=fs.readFileSync('index.html','utf8');
const bagStyleInputs=[...html.matchAll(/type="checkbox" name="style" value="(\w+)"><svg[^>]*><\/svg>([^<]+)/g)]
  .map(([,value,textContent])=>({value,parentElement:{textContent}}));
assert.equal(bagStyleInputs.length,8);
const controls={};
const context={bagStyleInputs,studioBags:{},studioBagOptions:{},bagMounted:false,bagArrival:null,
  highlightMountedBag(){},$:id=>controls[id]??={}};
const {toggleBagMount,syncBagStyles}=vm.runInNewContext(
  section('const bagMountKey=', 'let fittedBagProfile=')+
  section('function syncBagStyles()', 'function updateBagSwipeCue()')+
  section('function toggleBagMount()', "$('#toggleSelectedBag').onclick=")+
  '({toggleBagMount,syncBagStyles})',context);
function check(styles){
  syncBagStyles();
  assert.deepEqual(bagStyleInputs.filter(input=>input.checked).map(input=>input.value),styles);
}
function toggle(style){
  context.bagStudio=context.studioBagOptions[style]??{style};
  toggleBagMount();
}
toggle('frame');
context.bagStudio.width=312;
check(['frame']);
toggle('bar');check(['frame','bar']);
toggle('burrito');check(['frame','burrito']);
toggle('frame');check(['burrito']);
assert.equal(controls['#bagStyleStatus'].textContent,'Frame hidden');
toggle('frame');check(['frame','burrito']);
assert.equal(context.bagStudio.width,312);
assert.equal(controls['#bagStyleStatus'].textContent,'Editing Frame');
context.bagMounted=false;check([]);
context.bagMounted=true;check(['frame','burrito']);
context.bagMounted=false;
toggle('top');check(['top']);
toggle('top');check([]);
assert.equal(context.bagMounted,false);
console.log('Passed multi-bag toggles, shared handlebar mount, hidden state and option retention.');
