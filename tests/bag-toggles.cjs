// Run with node tests/bag-toggles.cjs from the Studio root.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio-runtime.js','utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  assert(a>=0&&b>a,start);
  return source.slice(a,b);
}
const html=fs.readFileSync('index.html','utf8');
const bagStyleButtons=[...html.matchAll(/<button type="button" name="style" value="(\w+)"><svg[^>]*><\/svg>([^<]+)/g)]
  .map(([,value,textContent])=>({value,textContent,
    toggleAttribute(key,val){this[key]=val;},setAttribute(key,val){this[key]=val;}}));
assert.equal(bagStyleButtons.length,8);
const controls={},revealed=[];
const context={bagStyleButtons,studioBags:{},studioBagOptions:{},bagMounted:false,bagArrival:null,
  bagStudio:{style:'frame',width:312,color:'#423c57',material:'ripstop',closure:'zip'},
  bagDimensions:{frame:[320,160,60],bar:[240,110,90],burrito:[230,100,100],top:[220,95,65]},
  frameMountDefaults:{},highlightMountedBag(style){revealed.push(style);},$:id=>controls[id]??={}};
context.studioBagOptions.frame=context.bagStudio;
const {selectBagStyle:select,toggleBagMount,syncBagStyles}=vm.runInNewContext(
  section('const bagMountKey=', 'let fittedBagProfile=')+
  section('function syncBagStyles()', 'function updateBagSwipeCue()')+
  section('function showSelectedBag()', "$('#toggleSelectedBag').onclick=")+
  '({selectBagStyle,toggleBagMount,syncBagStyles})',context);
function check(styles,current){
  syncBagStyles();
  assert.deepEqual(bagStyleButtons.filter(b=>b['data-mounted']).map(b=>b.value),styles);
  assert.deepEqual(bagStyleButtons.filter(b=>b['aria-current']==='true').map(b=>b.value),[current]);
  for(const b of bagStyleButtons)assert.equal(b['aria-label'],(styles.includes(b.value)?'Edit ':'Add ')+b.textContent);
}
select('frame');check(['frame'],'frame');
select('bar');check(['frame','bar'],'bar');
context.bagStudio.width=255;
select('frame');select('frame');check(['frame','bar'],'frame');
assert.equal(context.bagStudio,context.studioBags.frame);
assert.equal(context.bagStudio.width,312);
assert.equal(controls['#bagStyleStatus'].textContent,'Editing Frame');
assert.equal(controls['#toggleSelectedBag'].textContent,'Remove this bag');
select('bar');check(['frame','bar'],'bar');
assert.equal(context.bagStudio.width,255);
assert.deepEqual(revealed,['frame','bar']);
select('burrito');check(['frame','burrito'],'burrito');
select('frame');check(['frame','burrito'],'frame');
toggleBagMount();check(['burrito'],'frame');
assert.equal(controls['#bagStyleStatus'].textContent,'Frame hidden');
assert.equal(controls['#toggleSelectedBag'].textContent,'Mount this bag');
toggleBagMount();check(['frame','burrito'],'frame');
assert.equal(context.bagStudio.width,312);
context.bagMounted=false;check([],'frame');
context.bagMounted=true;check(['frame','burrito'],'frame');
context.bagMounted=false;
select('top');check(['top'],'top');
toggleBagMount();check([],'top');
assert.equal(context.bagMounted,false);
console.log('Passed multi-bag editing, explicit removal, shared handlebar mount and saved options.');
