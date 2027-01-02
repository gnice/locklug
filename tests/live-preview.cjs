// Run from the repository root with Playwright, Chrome and access to the pinned Three.js build.
// THREE_CACHE can point to an offline mirror of esm.sh with matching URL paths.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,reducedMotion:'reduce'});
    // Include the offscreen WebGL buffer used by the frame compositor.
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      window.gpuBuffers=new Set();
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        const result=get.call(this,type,...args);
        if(result&&type.startsWith('webgl'))gpuBuffers.add(this);
        return result;
      };
    });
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
      ['/rider-preview/','#closeRiderPreview'],['/bespoke-bags/','#liveMounted']]){
      await page.goto('http://local.test'+path);
      const scene=path==='/bag-shop/'?'#bag-orbit':'#scene';
      await page.waitForSelector(scene+'[data-renderer=live]');
      if(path==='/'){
        assert.ok(await page.locator('#frameDragToggle').isHidden());
        // Test the same triangle fan the GPU sees, without the axle hardware.
        await page.evaluate(()=>{
          const target=meshTarget,original=state.rearThroughAxle;
          try{
            for(const thru of [0,1]){
              state.rearThroughAxle=thru;
              meshTarget=[];
              trackDropout(vec(0,0),1,false);
              const covered=(x,y)=>meshTarget.some(({points})=>{
                const edge=([a,b],[c,d])=>(c-a)*(y-b)-(d-b)*(x-a);
                for(let i=2;i<points.length;i++){
                  const a=points[0],b=points[i-1],c=points[i];
                  const signs=[edge(a,b),edge(b,c),edge(c,a)];
                  if(signs.every(s=>s>=0)&&signs.some(s=>s>0)||
                     signs.every(s=>s<=0)&&signs.some(s=>s<0))return true;
                }
                return false;
              });
              if(covered(0,0)||!covered(-12,9)||!covered(-12,-9)||!covered(12,0))
                throw Error('Missing dropout material or obstructed bore');
              for(let x=-16;x<0;x++)for(const y of [-5,0,5])
                if(covered(x,y)!==Boolean(thru&&Math.hypot(x,y)>6.1))
                  throw Error('Incorrect rear axle opening');
            }
          }finally{meshTarget=target;state.rearThroughAxle=original;}
        });
        assert.ok(await page.locator('#liveBike').isHidden());
        assert.ok(await page.locator('#homeRace svg').isVisible());
        const icons=await page.evaluate(()=>['homeRace','bagStudioToggle','paintShopToggle'].map(id=>{
          const el=document.getElementById(id),style=getComputedStyle(el);
          return {...el.getBoundingClientRect().toJSON(),background:style.backgroundColor,color:style.color};
        }));
        for(let i=1;i<icons.length;i++){
          assert.equal(icons[i].x,icons[0].x);
          assert.equal(icons[i].top-icons[i-1].bottom,6);
          assert.equal(icons[i].background,icons[0].background);
          assert.equal(icons[i].color,icons[0].color);
        }
      }
      if(path==='/bespoke-bags/'||path==='/paint-shop/'){
        const bags=path==='/bespoke-bags/';
        const panel=page.locator(bags?'#bagStudioPanel':'#paintShop');
        const exit=page.locator(bags?'#closeBagStudio':'#closePaintShop');
        await exit.waitFor({state:'visible'});
        for(const scroll of [200,0]){
          await panel.evaluate((el,y)=>el.scrollTop=y,scroll);
          assert.ok(await exit.evaluate(close=>{
            if(close.closest('aside'))return false;
            const title=close.parentElement.querySelector('h2').getBoundingClientRect();
            const r=close.getBoundingClientRect();
            return title.left===14&&title.top===12&&r.top===12&&innerWidth-r.right===14&&
              document.elementFromPoint(r.x+22,r.y+22)===close;
          }));
        }
        if(bags){
          // Keep the whole preview above the controls and show the rear reference without scrolling.
          assert.ok(await panel.evaluate(el=>{
            const preview=document.querySelector('#scene').getBoundingClientRect();
            const rail=el.getBoundingClientRect();
            const guide=el.querySelector('#bagRearGuide').getBoundingClientRect();
            return preview.height>=240&&Math.abs(preview.bottom-rail.top)<1&&
              rail.height>=innerHeight*.59&&guide.height>0&&guide.bottom<=rail.bottom;
          }));
          assert.ok(await page.locator('#liveMounted').isHidden());
          assert.ok(await page.locator('#frameDragToggle').isHidden());
        }
      }
      if(path==='/rider-preview/'){
        await page.waitForSelector('[data-style="mesh"][aria-pressed="true"]');
        assert.ok(await page.locator('[data-style="fit"]').isHidden());
        assert.ok(await page.evaluate(()=>riderDisplayStyle==='mesh'&&
          !riderMesh(riderSilhouette(geometry.riderContact,0)).some(f=>['helmet','visor'].includes(f.finish))));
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
          for(const [label,keys,dx,dy,fixed] of [
            ['Head tube length',['headLength','head'],0,12,'head'],
            ['Head tube length',['headLength','head'],10,0,'headLength'],
            ['Fork',['fork','rake'],12,0,'fork'],
            ['Fork',['fork','rake'],0,8,'rake'],
            ['Bottom bracket',['drop'],0,-12],
            ['Crank',['crankLength'],-10,8]
          ]){
            const read=()=>page.evaluate(({label,keys})=>{
              const {x,y}=frameDragTargets.find(h=>h.label===label);
              return {x,y,values:keys.map(key=>state[key]),synced:keys.every(key=>
                inputs.get(key).every(control=>Number(control.value)===state[key]))};
            },{label,keys});
            await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
            const start=await read();
            await page.mouse.move(box.x+start.x,box.y+start.y);
            await page.mouse.down();
            await page.mouse.move(box.x+start.x+dx,box.y+start.y+dy,{steps:4});
            await page.mouse.up();
            await page.evaluate(()=>new Promise(requestAnimationFrame));
            const end=await read();
            assert.ok(end.synced,label+' sliders out of sync');
            for(const [i,key] of keys.entries()){
              if(key===fixed)assert.equal(end.values[i],start.values[i],key);
              else assert.notEqual(end.values[i],start.values[i],key);
            }
            if(label==='Bottom bracket')assert.ok(end.y<start.y&&end.values[0]<start.values[0]);
          }
          await page.click('#frameDragToggle');
          await page.setViewportSize({width:393,height:852});
          await page.waitForSelector('#frameDragToggle',{state:'hidden'});
        }
        await touch.detach();
      }
      if(['/', '/bag-shop/', '/bespoke-bags/'].includes(path)){
        await page.evaluate(async ({selector,path})=>{
          const view=document.querySelector(selector);
          const range=path==='/bespoke-bags/'?document.querySelector('#bagStudioDepth'):
            path==='/'?inputs.get('reach')[0]:document.querySelector('[name=width]').closest('label').nextElementSibling;
          const start=Number(range.value);
          const next=()=>new Promise(requestAnimationFrame);
          await next();await next();
          const buffers=[...gpuBuffers];
          if(!buffers.length)throw Error('No WebGL drawing buffer');
          if(selector==='#scene')buffers.push(view);
          const sizes=()=>buffers.map(c=>c.width+'x'+c.height).join(',');
          const initial=sizes();
          const observer=new MutationObserver(()=>{resized=true;});
          let resized=false;
          for(const canvas of buffers)observer.observe(canvas,{attributeFilter:['width','height']});
          const wheelCount=()=>path==='/'?faces.filter(f=>f.wheelSurface).length:0;
          const wheels=wheelCount();
          const check=()=>{
            if(view.dataset.renderer!=='live')throw Error('Renderer changed while dragging '+path);
            if(resized||sizes()!==initial)throw Error('Buffer resized on '+path+' '+initial+' -> '+sizes());
            if(wheels!==wheelCount())throw Error('Wheel detail changed while dragging');
          };
          for(let i=1;i<=5;i++){
            range.value=start-i*2;
            range.dispatchEvent(new Event('input',{bubbles:true}));
            await next();await next();
            check();
          }
          range.dispatchEvent(new Event('change',{bubbles:true}));
          await new Promise(resolve=>setTimeout(resolve,250));
          check();
          observer.disconnect();
          if(path==='/'&&state.reach!==start-10)throw Error('Reach out of sync');
        },{selector:scene,path});
      }
      if(path==='/bag-shop/'){
        await page.evaluate(()=>{
          const slider=document.querySelector('[name=width]').closest('label').nextElementSibling;
          slider.value=337;
          slider.dispatchEvent(new Event('input',{bubbles:true}));
          slider.dispatchEvent(new Event('change',{bubbles:true}));
        });
        await page.waitForSelector('#bag-orbit[data-renderer=live]');
        // Orbit should reuse the live mesh and refresh picking paths only after settling.
        const previous=await page.evaluateHandle(async()=>{
          const view=document.querySelector('#bag-orbit'),child=view.firstElementChild;
          view.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
          await new Promise(requestAnimationFrame);
          if(!child||view.firstElementChild!==child||view.dataset.renderer!=='live')
            throw Error('Orbit rebuilt the bag hit map during movement');
          return child;
        });
        await page.waitForFunction(node=>!node.isConnected,previous,{timeout:5000});
        await previous.dispose();
        await page.evaluate(()=>document.querySelector('#orbit-open-top').click());
        await page.waitForSelector('#bag-orbit[data-renderer=live]');
      }
      if(path==='/'){
        await page.evaluate(()=>{
          const slider=inputs.get('reach')[0],start=state.reach;
          slider.value=start+4;
          for(const name of ['input','change'])slider.dispatchEvent(new Event(name,{bubbles:true}));
          if(state.reach!==start+4)throw Error('Reach edit failed');
          applyBikePreset('gravel');
          const cog=document.querySelector('#gravelCog');
          if(cog.value!=='19'||cog.closest('.field').hidden)throw Error('Missing gravel preset gearing');
          for(const teeth of [10,11,12,13,15,17,19,21,24,28,32,38,46]){
            cog.value=String(teeth);
            cog.dispatchEvent(new Event('change'));
            if(state.gravelCog!==teeth||geometry.riderContact.driveRatio!==42/teeth)throw Error('Gravel shift failed '+teeth);
            const link=faces.find(f=>f.chainLink)?.chainLink;
            if(!link)throw Error('Missing gravel chain');
            for(let d=0;d<2000;d+=5){
              const gap=Math.hypot(...sub(link.linkPoint(d+5),link.linkPoint(d)));
              if(!(gap>4.8&&gap<5.01))throw Error('Broken chain path '+teeth+'T at '+d);
            }
          }
          cog.value='0';
          cog.dispatchEvent(new Event('change'));
          if(gravelDrive(state)||document.querySelector('#cog').closest('.field').hidden)throw Error('Single cog reset failed');
          applyBikePreset(Object.keys(bikePresets)[1]);
        });
        await page.waitForSelector('#scene[data-renderer=live]');
      }
      if(path==='/paint-shop/'){
        await page.evaluate(()=>paintButtons.get('flip').button.click());
        await page.waitForSelector('#scene[data-renderer=live]');
      }
      if(path==='/rider-preview/'){
        for(const [width,height] of [[320,680],[393,852],[768,1024],[1024,768],[1280,850]]){
          await page.setViewportSize({width,height});
          assert.ok(await page.locator('#liveBike').isHidden());
          assert.equal(await page.locator('#manualFrameMode').isVisible(),width>780);
          assert.ok(await page.locator('#closeRiderPreview').evaluate(button=>{
            const r=button.getBoundingClientRect(),viewer=document.querySelector('#scene').getBoundingClientRect();
            const right=innerWidth-(innerWidth>780?document.querySelector('aside').offsetWidth:0);
            return r.width>=44&&r.height>=44&&r.top-viewer.top<32&&right-r.right<32&&
              document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===button;
          }));
          const mobile=width<=780;
          const visibleTools=()=>page.locator('.rider-toolbar button:visible').evaluateAll(buttons=>
            buttons.map(b=>b.getAttribute('aria-label')||b.innerText));
          const visual=['Rider Studio','Mesh','Wheelie'];
          const fitting=['Geometry','Fit Autopilot','Precision fit tools'];
          assert.equal(await page.locator('#riderModes').isVisible(),mobile);
          if(!mobile){
            assert.deepEqual(await visibleTools(),['Rider Studio','Mesh','Geometry','Wheelie','Fit Autopilot','Precision fit tools']);
            continue;
          }
          const checkRow=async labels=>{
            assert.deepEqual(await visibleTools(),labels);
            assert.ok(await page.locator('.rider-toolbar').evaluate(bar=>{
              const top=bar.getBoundingClientRect().top;
              return bar.scrollWidth<=bar.clientWidth&&[...bar.querySelectorAll('button')].every(b=>{
                const r=b.getBoundingClientRect();
                return !r.width||(r.top===top&&r.width>=44&&r.height>=44&&b.scrollWidth<=b.clientWidth);
              });
            }));
          };
          await checkRow(visual);
          assert.ok(await page.locator('#frameConfiguration').isHidden());
          assert.ok((await page.locator('#scene').boundingBox()).height>height*.75);
          await page.click('#fitRiderMode');
          await checkRow(fitting);
          assert.ok(await page.locator('#rideLooks').isHidden());
          assert.ok(await page.locator('#openRiderFit').isVisible());
          const fitHeight=(await page.locator('#scene').boundingBox()).height;
          await page.click('#toggleRiderFitTools');
          await page.click('#riderCrankBottom');
          await page.click('#riderContactGuides');
          await page.click('#toggleRiderGeometry');
          await page.waitForSelector('#mobileFitPanel #toggleRiderReference');
          await checkRow(fitting);
          assert.equal((await page.locator('#scene').boundingBox()).height,fitHeight);
          await page.click('#visualRiderMode');
          await checkRow(visual);
          assert.ok(await page.locator('#rideLooks').isVisible());
          assert.ok(await page.locator('#riderFitTools').isHidden());
          assert.equal(await page.getAttribute('#riderContactGuides','aria-pressed'),'false');
          assert.equal(await page.getAttribute('#toggleRiderGeometry','aria-pressed'),'false');
        }
        await page.click(button);
        await page.waitForSelector('#liveBike');
        await page.click('#liveBike');
      }else{
        if(path==='/')await page.setViewportSize({width:1280,height:850});
        if(path==='/bespoke-bags/'){
          await page.setViewportSize({width:1024,height:768});
          await page.waitForSelector('#liveMounted');
        }
        await page.click(button,{timeout:10000});
      }
      await page.waitForSelector('#liveStage canvas');
      assert.ok(await page.locator('#liveStage canvas').evaluate(canvas=>{
        const bounds=canvas.getBoundingClientRect();
        return bounds.top===0&&bounds.left===0&&bounds.height===innerHeight&&bounds.width===innerWidth;
      }));
      if(path==='/'||path==='/bag-shop/'){
        for(const name of ['tele','deep','dreamy']){
          const look=page.locator('[data-light='+name+']');
          assert.ok(await look.evaluate(b=>b.getBoundingClientRect().right<=innerWidth&&b.scrollWidth<=b.clientWidth));
          await look.click();
          await page.waitForSelector('#liveLandscape:visible');
          assert.equal(await look.getAttribute('aria-pressed'),'true');
        }
        await page.click('[data-light=studio]');
        await page.waitForSelector('#liveLandscape',{state:'hidden'});
      }
      await page.click('[data-light=dawn]');
      await page.click('#liveTurn');
      await page.click('#liveSide');
      assert.equal(await page.getAttribute('#liveTurn','aria-pressed'),'false');
      if(path==='/bag-shop/'){
        await page.click('[data-light=deep]');
        await page.waitForSelector('#liveLandscape:visible');
        const pending=page.waitForEvent('download');
        await page.click('#liveSave');
        const file=await pending;
        assert.equal(file.suggestedFilename(),'TANO-bag.png');
        const png=fs.readFileSync(await file.path());
        assert.equal(Math.max(png.readUInt32BE(16),png.readUInt32BE(20)),2400);
      }
      await page.keyboard.press('Escape');
      await page.waitForSelector('#liveStudio',{state:'detached'});
      await page.setViewportSize({width:393,height:852});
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
    await page.setViewportSize({width:1280,height:850});
    await page.goto('http://local.test/');
    await page.waitForSelector('#scene[data-renderer=canvas]');
    await page.click('#liveBike');
    await page.getByText(/3D preview unavailable/).waitFor();
    await page.click('#liveClose');
    await page.waitForSelector('#liveStudio',{state:'detached'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})();
