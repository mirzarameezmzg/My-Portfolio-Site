const assert = require('node:assert/strict');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width,height] of [[320,740],[375,812],[390,844],[768,850],[1024,768],[1440,900],[844,390],[1024,360]]) {
      const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      // Keep this test local. The intercepted response places the real client at its approved response-length limit.
      await page.route('https://challenges.cloudflare.com/**',route=>route.fulfill({
        contentType:'text/javascript',
        body:"window.turnstile={render(_element, options){queueMicrotask(()=>options.callback('fixture'));return 1},remove(){}}"
      }));
      const fixtureReply = 'A first paragraph of readable portfolio evidence.\n\n' + 'A longer line that must wrap within the conversation region without hiding the composer. '.repeat(6);
      await page.route('https://*.workers.dev/ask',route=>route.fulfill({json:{
        mode:'generated',answer_type:'evidence-selected',sources:['chaskabox'],answer:fixtureReply
      }}));
      await page.goto('http://127.0.0.1:4173/');
      await page.getByRole('button',{name:'Open Rahnuma'}).click();
      const composer=page.getByRole('textbox',{name:'Your question'});
      await composer.fill('How did ChaskaBox use search?');
      await composer.press('Enter');
      await page.locator('.guide-reply').filter({hasText:'A first paragraph of readable portfolio evidence.'}).waitFor();
      const dims=await page.evaluate(()=>{
        const b=id=>document.getElementById(id).getBoundingClientRect();
        const d=b('portfolio-assistant'), c=b('guide-scroll'), f=b('assistant-form');
        return {ratio:c.height/d.height,width:d.width,composerBottom:f.bottom,viewportHeight:innerHeight,
          horizontalOverflow:document.getElementById('guide-scroll').scrollWidth>c.width+1};
      });
      console.log(JSON.stringify({width,height,...dims}));
      if (height >= 700) assert.ok(dims.ratio>=.75,JSON.stringify({width,height,...dims}));
      assert.ok(dims.composerBottom<=dims.viewportHeight+1);
      assert.equal(dims.horizontalOverflow,false);
      assert.equal(await page.locator('#guide-welcome').isVisible(),false);
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      const violations=await page.evaluate(async()=> (await axe.run('#portfolio-assistant')).violations.map(v=>v.id));
      assert.deepEqual(violations,[]);
      await composer.press('Escape');
      await page.getByRole('button',{name:'Open Rahnuma'}).click();
      assert.equal(await page.locator('#assistant-log .visitor-message').count(),1);
      console.log(JSON.stringify({width,height,percent:Math.round(dims.ratio*1000)/10,axe:violations}));
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
