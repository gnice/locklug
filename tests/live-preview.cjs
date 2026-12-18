// Run from the repository root with Playwright, Chrome and access to the pinned Three.js build.
// THREE_CACHE can point to an offline mirror of esm.sh with matching URL paths.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:393,height:852},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    let offline=false;
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin==='https://esm.sh'&&url.pathname.startsWith('/three@0.181.1')){
        if(offline)return route.abort();
        if(!process.env.THREE_CACHE)return route.continue();
        return route.fulfill({path:process.env.THREE_CACHE+url.pathname+(url.pathname==='/three@0.181.1'?'.mjs':''),contentType:'application/javascript',
          headers:{'Access-Control-Allow-Origin':'*'}});
      }
      if(url.hostname!=='local.test')return route.abort();
      const path='.'+url.pathname+(url.pathname.endsWith('/')?'index.html':'');
      return fs.existsSync(path)?route.fulfill({path}):route.abort();
    });
    for(const [path,button] of [['/','#liveBike'],['/paint-shop/','#openLiveStudio'],['/bag-shop/','#liveBag'],
      ['/rider-preview/','#liveBike'],['/bespoke-bags/','#liveMounted']]){
      await page.goto('http://local.test'+path);
      await page.click(button,{timeout:6000});
      await page.waitForSelector('#liveStage canvas');
      await page.click('[data-light=dawn]');
      await page.click('#liveTurn');
      await page.click('#liveSide');
      assert.equal(await page.getAttribute('#liveTurn','aria-pressed'),'false');
      if(path==='/bag-shop/'){
        const pending=page.waitForEvent('download');
        await page.click('#liveSave');
        const file=await pending;
        assert.equal(file.suggestedFilename(),'TANO-bag.png');
        const png=fs.readFileSync(await file.path());
        assert.equal(Math.max(png.readUInt32BE(16),png.readUInt32BE(20)),2400);
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('#liveStudio',{state:'detached'});
      console.log('Passed',path);
    }
    offline=true;
    await page.goto('http://local.test/');
    await page.click('#liveBike');
    await page.getByText(/3D preview unavailable/).waitFor();
    await page.click('#liveClose');
    await page.waitForSelector('#liveStudio',{state:'detached'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})();
