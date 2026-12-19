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
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{
      if(/Shader Error|Live (3D|bag preview) unavailable/.test(message.text()))errors.push(message.text());
    });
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
      const scene=path==='/bag-shop/'?'#bag-orbit':'#scene';
      await page.waitForSelector(scene+'[data-renderer=live]');
      if(path==='/'){
        assert.ok(await page.locator('#frameDragToggle').isHidden());
        const icons=await page.evaluate(()=>['liveBike','bagStudioToggle','paintShopToggle']
          .map(id=>document.getElementById(id).getBoundingClientRect().toJSON()));
        for(let i=1;i<icons.length;i++){
          assert.equal(icons[i].x,icons[0].x);
          assert.equal(icons[i].top-icons[i-1].bottom,6);
        }
      }
      if(path==='/bespoke-bags/')assert.ok(await page.locator('#frameDragToggle').isHidden());
      if(path==='/rider-preview/'){
        await page.waitForSelector('[data-style="fit"][aria-pressed="true"]');
        await page.click('[data-style="mesh"]');
        await page.click('[data-style="fit"]');
        await page.waitForSelector(scene+'[data-renderer=live]');
      }
      if(path==='/bag-shop/'){
        for(const [width,height] of [[320,568],[852,393],[393,852]]){
          await page.setViewportSize({width,height});
          await page.waitForSelector('.orbit-viewport>canvas');
          assert.ok(await page.evaluate(()=>{
            const bounds=sel=>document.querySelector(sel).getBoundingClientRect();
            const canvas=bounds('.orbit-viewport>canvas');
            return canvas.height>100&&canvas.bottom<=bounds('.orbit-footer').top&&
              [...document.querySelectorAll('.orbit-actions button')].every(button=>{
                const r=button.getBoundingClientRect();
                return !r.width||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===button;
              });
          }), 'Bag controls at '+width);
        }
        await page.click('#bag-view-tools-toggle');
        await page.click('[data-orbit-camera=profile]');
        await page.click('#bag-view-tools-toggle');
      }
      if(path==='/'||path==='/bag-shop/'){
        const {x,y,width,height}=await page.locator(scene).boundingBox();
        const touch=await page.context().newCDPSession(page);
        const gesture=(type,...points)=>touch.send('Input.dispatchTouchEvent',{type,
          touchPoints:points.map(([u,v],id)=>({x:x+u*width,y:y+v*height,id}))});
        const before=await page.locator(scene).screenshot();
        await gesture('touchStart',[.3,.4]);
        await gesture('touchMove',[.43,.44]);
        await gesture('touchEnd');
        await gesture('touchStart',[.35,.4],[.65,.4]);
        await gesture('touchMove',[.28,.48],[.72,.48]);
        await gesture('touchEnd');
        await page.waitForTimeout(400);
        await page.waitForSelector(scene+'[data-renderer=live]');
        assert.ok(!before.equals(await page.locator(scene).screenshot()));
        if(path==='/'){
          await page.setViewportSize({width:1280,height:850});
          await page.click('#frameDragToggle');
          await page.waitForFunction(()=>frameDragTargets.some(h=>h.label==='Head tube'));
          const handle=await page.evaluate(()=>{
            const h=frameDragTargets.find(h=>h.label==='Head tube');
            return {x:h.x,y:h.y,reach:state.reach};
          });
          const box=await page.locator(scene).boundingBox();
          await page.mouse.move(box.x+handle.x,box.y+handle.y);
          await page.mouse.down();
          await page.mouse.move(box.x+handle.x+24,box.y+handle.y-14,{steps:4});
          await page.mouse.up();
          await page.waitForFunction(start=>state.reach!==start,handle.reach);
          await page.click('#frameDragToggle');
          await page.setViewportSize({width:393,height:852});
          await page.waitForSelector('#frameDragToggle',{state:'hidden'});
        }
        await touch.detach();
      }
      if(path==='/'||path==='/bag-shop/'){
        await page.evaluate(async selector=>{
          const view=document.querySelector(selector);
          const range=selector==='#scene'?inputs.get('reach')[0]:
            document.querySelector('[name=width]').closest('label').nextElementSibling;
          const start=Number(range.value);
          const next=()=>new Promise(requestAnimationFrame);
          for(let i=1;i<=5;i++){
            range.value=start-i*2;
            range.dispatchEvent(new Event('input',{bubbles:true}));
            await next();
            await next();
            if(view.dataset.renderer!=='live')throw Error('Renderer changed while dragging '+selector);
          }
          range.dispatchEvent(new Event('change',{bubbles:true}));
          if(selector==='#scene'&&state.reach!==start-10)throw Error('Reach out of sync');
        },scene);
      }
      if(path==='/bag-shop/'){
        await page.evaluate(()=>{
          const slider=document.querySelector('[name=width]').closest('label').nextElementSibling;
          slider.value=337;
          slider.dispatchEvent(new Event('input',{bubbles:true}));
          slider.dispatchEvent(new Event('change',{bubbles:true}));
        });
        await page.waitForSelector('#bag-orbit[data-renderer=live]');
        await page.evaluate(()=>document.querySelector('#orbit-open-top').click());
        await page.waitForSelector('#bag-orbit[data-renderer=live]');
      }
      if(path==='/'){
        await page.evaluate(()=>{
          const slider=inputs.get('reach')[0],start=state.reach;
          slider.value=start+4;
          for(const name of ['input','change'])slider.dispatchEvent(new Event(name,{bubbles:true}));
          if(state.reach!==start+4)throw Error('Reach edit failed');
          applyBikePreset(Object.keys(bikePresets)[1]);
        });
        await page.waitForSelector('#scene[data-renderer=live]');
      }
      if(path==='/paint-shop/'){
        await page.evaluate(()=>paintButtons.get('flip').button.click());
        await page.waitForSelector('#scene[data-renderer=live]');
      }
      await page.click(button,{timeout:10000});
      await page.waitForSelector('#liveStage canvas');
      assert.ok(await page.locator('#liveStage canvas').evaluate(canvas=>{
        const bounds=canvas.getBoundingClientRect();
        return bounds.top===0&&bounds.left===0&&bounds.height===innerHeight&&bounds.width===innerWidth;
      }));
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
    await page.goto('http://local.test/workshop/');
    await page.waitForSelector('#scene[data-renderer=live]');
    // Watch animation frames, including brief switches back to the fallback.
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto('http://local.test/');
    await page.waitForSelector('#scene[data-renderer=live]');
    await page.evaluate(()=>{
      window.previewFallbacks=0;
      const observer=new MutationObserver(records=>{
        for(const record of records)if(record.oldValue==='canvas'||record.target.dataset.renderer==='canvas')window.previewFallbacks++;
      });
      for(const scene of document.querySelectorAll('#scene,#fixtureScene')){
        observer.observe(scene,{attributeFilter:['data-renderer'],attributeOldValue:true});
      }
    });
    const slide=selector=>page.locator(selector).evaluate(input=>{
      input.value=(Number(input.min)+Number(input.max))/2;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await page.click('#explodeTubes');
    await page.waitForFunction(()=>tubesExploded&&!tubeReveal);
    await slide('#tubeSeparation');
    await page.click('#lineupTubes');
    await page.waitForFunction(()=>lineupMix===1);
    await page.click('#closeTubeExplosion');
    await page.waitForFunction(()=>!tubesExploded);
    await page.click('#explodeView');
    await page.waitForSelector('#fixtureScene[data-renderer=live]');
    await page.waitForSelector('#fixtureIntro',{state:'hidden'});
    for(const location of ['bottom','head','seat','rear','frame']){
      await page.click('[data-fixture-location="'+location+'"]');
      await slide('#fixtureSpread');
      assert.equal(await page.getAttribute('#fixtureScene','data-renderer'),'live');
    }
    await page.click('#closeFixtureExplorer');
    assert.equal(await page.evaluate(()=>window.previewFallbacks),0);
    console.log('Passed explosion, lineup and fixture playback');
    await page.click('#bagStudioToggle');
    await page.waitForSelector('#frameDragToggle',{state:'hidden'});
    await page.waitForFunction(()=>bagArrival&&!bagArrival.spread&&
      performance.now()-bagArrival.start>bagArrival.sheenDelay+bagArrival.sheenDuration);
    assert.equal(await page.evaluate(()=>window.previewFallbacks),0);
    assert.equal(await page.getAttribute('#scene','data-renderer'),'live');
    await page.click('#closeBagStudio');
    await page.waitForSelector('#bagStudioToggle');
    assert.ok(await page.locator('#frameDragToggle').isHidden());
    await page.emulateMedia({reducedMotion:'reduce'});
    offline=true;
    await page.goto('http://local.test/');
    await page.waitForSelector('#scene[data-renderer=canvas]');
    await page.click('#liveBike');
    await page.getByText(/3D preview unavailable/).waitFor();
    await page.click('#liveClose');
    await page.waitForSelector('#liveStudio',{state:'detached'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})();
