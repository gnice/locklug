// Run from the repository root with Playwright, Chrome and access to the pinned Three.js build.
// THREE_CACHE can point to an offline mirror of esm.sh with matching URL paths.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.stack));
    page.on('console',message=>{
      if(/Shader Error|Live (3D|bag preview) unavailable/.test(message.text()))errors.push(message.text());
    });
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin==='https://esm.sh'&&url.pathname.startsWith('/three@0.181.1')){
        if(!process.env.THREE_CACHE)return route.continue();
        return route.fulfill({path:process.env.THREE_CACHE+url.pathname+(url.pathname==='/three@0.181.1'?'.mjs':''),contentType:'application/javascript',
          headers:{'Access-Control-Allow-Origin':'*'}});
      }
      if(url.hostname!=='local.test')return route.abort();
      const path='.'+url.pathname+(url.pathname.endsWith('/')?'index.html':'');
      return fs.existsSync(path)?route.fulfill({path}):route.abort();
    });
    const base='http://local.test/';
    const read=()=>page.evaluate(()=>[activeBikePreset,state.gravelCog,state.reach,
      document.querySelector('[data-bike=gravel]').getAttribute('aria-pressed')]);
    const check=async (cog,reach)=>{
      await page.waitForSelector('#scene[data-renderer=live]',{timeout:6000});
      assert.deepEqual(await read(),['gravel',cog,reach,'true']);
    };
    await page.goto(base);
    await page.locator('[data-bike=gravel]').click();
    await check(19,420);
    await page.evaluate(()=>{
      const slider=inputs.get('reach')[0];
      slider.value=432;
      for(const event of ['input','change'])slider.dispatchEvent(new Event(event));
    });
    await page.selectOption('#gravelCog','28',{force:true});
    await page.reload();
    await check(28,432);
    await page.evaluate(()=>{setTubesExploded(true);rebuild();setTubesExploded(false);rebuild()});
    await page.goto(base+'?preset=gravel');
    await check(19,420);
    await page.selectOption('#gravelCog','46',{force:true});
    await page.reload();
    await check(46,420);
    await page.evaluate(()=>undoRemix.click());
    await check(28,432);
    await page.reload();
    await check(28,432);
    assert.deepEqual(errors,[]);
    console.log('Passed carousel, refresh, direct preset and original build restoration');
  }finally{await browser.close()}
})();
