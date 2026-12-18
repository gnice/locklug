/* Run from the repository root with Node, Playwright and Chrome.
   Set BASELINE_JS to a prior studio-runtime.js to compare the same scene. */
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'reduce'});
const errors=[];
page.on('pageerror',err=>errors.push(err.message));
await page.route('**/*',route=>{
const u=new URL(route.request().url());let f='.'+u.pathname;
if(u.hostname!=='local.test')return route.abort();
if(f.endsWith('/'))f+='index.html';
if(f==='./studio-runtime.js'&&process.env.BASELINE_JS)f=process.env.BASELINE_JS;
return fs.existsSync(f)?route.fulfill({path:f}):route.abort()
});
await page.goto('http://local.test/');
await page.waitForTimeout(500);
console.log(await page.evaluate(async()=>{
const res={faces:faces.length,thumbs:[...document.querySelectorAll('.preset-preview')].filter(i=>i.naturalWidth).length};
for(const key of ['orbit','edit']){
let times=[];cameraMoving=true;
for(let i=0;i<21;i++){
await new Promise(requestAnimationFrame);
const start=performance.now();if(key==='edit'){if(typeof previewEditorChange==='function')previewEditorChange();else rebuild()};yaw+=.01;render();times.push(performance.now()-start)
}
res[key]=times.slice(6).sort((a,b)=>a-b)[7]}
cameraMoving=false;if(typeof previewEditorChange==='function')flushEditorRebuild();yaw=.25;render();return res}));
if(process.env.SCENE_PNG)await page.locator('#scene').screenshot({path:process.env.SCENE_PNG});
if(!process.env.BASELINE_JS){
await page.setViewportSize({width:393,height:852});
await page.evaluate(async()=>{
  const slider=inputs.get('reach')[0],start=state.reach;
  for(let i=1;i<=5;i++){slider.value=start+i;slider.dispatchEvent(new Event('input',{bubbles:true}));}
  await new Promise(requestAnimationFrame);
  slider.dispatchEvent(new Event('change',{bubbles:true}));
  if(state.reach!==start+5||editorRefineTimer!==undefined)throw Error('Reach failed to commit');
  for(const key of Object.keys(bikePresets)){
    applyBikePreset(key);cameraMoving=true;previewEditorChange();render();
    flushEditorRebuild();cameraMoving=false;render();
  }
});
for(const url of ['/paint-shop/','/bespoke-bags/','/rider-preview/','/workshop/','/bag-shop/']){
  await page.goto('http://local.test'+url);
  if(url!=='/bag-shop/'){
    await page.waitForFunction(key=>window.document.readyState==='complete'&&typeof studioWorkspaces!=='undefined'&&studioWorkspaces[key].isOpen(),url.split('/')[1]);
  }
}
await page.evaluate(()=>{
  const slider=document.querySelector('[name=width]').closest('label').nextElementSibling;
  const view=document.querySelector('#bag-orbit'),before=view.innerHTML;
  for(let i=0;i<8;i++){
    slider.value=330+i;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  }
  slider.dispatchEvent(new Event('change',{bubbles:true}));
  const saved=Object.keys(localStorage).find(key=>key.startsWith('locklug-advanced-bag-v1:'));
  if(view.innerHTML===before||JSON.parse(localStorage.getItem(saved))?.fields.width!=='337'){
    throw Error('Bag length failed to render or persist');
  }
});
}
if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close()}
})();
