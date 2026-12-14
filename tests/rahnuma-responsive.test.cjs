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
      const ticker=page.getByRole('region',{name:'Selected Work & Projects'});
      const tickerHeight=await ticker.evaluate(el=>el.getBoundingClientRect().height);
      assert.ok(tickerHeight>=32 && tickerHeight<=36, 'Ticker height: '+tickerHeight);
      assert.equal(await ticker.getByRole('heading').count(),0);
      assert.equal(await ticker.getByRole('link').count(),4);
      assert.equal(await page.locator('#strip-motion').isVisible(),false);
      assert.equal(await ticker.locator('.strip-track').evaluate(el=>getComputedStyle(el).animationName),'none');
      console.log(JSON.stringify({width,height,tickerHeight,reducedMotion:true}));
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
    const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const page = await context.newPage();
    await page.route('https://challenges.cloudflare.com/**', route=>route.fulfill({
      contentType:'text/javascript',
      body:"window.turnstile={render(_element,options){queueMicrotask(()=>options.callback('fixture'));return 1},remove(){}}"
    }));
    const replyByLanguage = {
      en:'ChaskaBox demonstrates mobile storefront navigation, category discovery and clearer ordering copy. ',
      ur:'چسکا باکس میں موبائل پر مصنوعات کی فہرست، زمرے اور آرڈر کا تجربہ دیکھا گیا۔ ',
      roman:'ChaskaBox mein mobile storefront, categories aur order ki wazahat ka jaiza liya gaya. '
    };
    await page.route('https://*.workers.dev/ask',route=>{
      const lang=route.request().postDataJSON().language;
      return route.fulfill({json:{mode:'generated',answer_type:'evidence-selected',sources:['chaskabox'],answer:replyByLanguage[lang].repeat(10).slice(0,620)}});
    });
    await page.goto('http://127.0.0.1:4173/');
    await page.getByRole('button',{name:'Open Rahnuma'}).click();
    const field=page.getByRole('textbox',{name:'Your question'});
    const replies=page.locator('#assistant-log .guide-reply');
    const questions=[
      ['What did ChaskaBox review?','en'],
      ['چسکا باکس کی تفصیل بتائیں','ur'],
      ['ChaskaBox ka project kya hai?','ur-Latn']
    ];
    for(let i=0;i<10;i++){
      if(i===5) await page.getByRole('button',{name:'Expand assistant'}).click();
      const [question,lang]=questions[i%questions.length];
      await field.fill(question);
      await field.press('Enter');
      await replies.nth(i).waitFor();
      assert.equal(await replies.nth(i).getAttribute('lang'),lang);
      assert.equal(await replies.nth(i).getAttribute('dir'),lang==='ur'?'rtl':'ltr');
      assert.ok((await replies.nth(i).textContent()).length>=600);
    }
    await field.fill('اس کے کیٹلاگ کے بارے میں بتائیں');
    const started=Date.now();
    await field.press('Enter');
    await replies.nth(10).waitFor();
    assert.match(await replies.nth(10).textContent(),/پروڈکٹ کیٹلاگ/);
    const observedMs=Date.now()-started;
    await page.getByRole('button',{name:'Restore assistant size'}).click();
    assert.equal(await replies.count(),11);
    assert.equal(await page.locator('#assistant-log .visitor-message').count(),11);
    console.log(JSON.stringify({messages:22,longFixtureReplies:10,urduCatalogueVisibleByMs:observedMs}));
    await context.close();
    const moving=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
    await moving.goto('http://127.0.0.1:4173/');
    const strip=moving.getByRole('region',{name:'Selected Work & Projects'});
    assert.ok(await strip.evaluate(el=>el.getBoundingClientRect().height)<=36);
    assert.equal(await strip.locator('.strip-track').evaluate(el=>getComputedStyle(el).animationName),'marquee');
    await moving.getByRole('button',{name:'Pause project strip'}).click();
    assert.equal(await strip.locator('.strip').getAttribute('data-static'),'');
    assert.equal(await strip.locator('.strip-track').evaluate(el=>getComputedStyle(el).animationName),'none');
    assert.equal(await strip.getByRole('link').count(),4);
    await moving.getByRole('button',{name:'Play project strip'}).click();
    assert.equal(await strip.locator('.strip').getAttribute('data-static'),null);
    await moving.close();
    // Visit each actual professional page and validate local navigation and printable CV.
    const professional = await browser.newPage({viewport:{width:1440,height:900}});
    const base='http://127.0.0.1:4173/';
    for(const path of ['', 'work.html','samples.html','resume.html','privacy.html']){
      const response=await professional.goto(base+path);
      assert.equal(response.status(),200,path);
      assert.equal(await professional.locator('h1').count(),1,path);
      assert.equal(await professional.locator('meta[name="pwa-release"]').getAttribute('content'),'2026-12-14.unified.6');
      assert.equal(await professional.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,path);
      console.log(JSON.stringify({professionalRoute:path||'/',status:response.status()}));
    }
    await professional.goto(base+'resume.html');
    const pdf=await professional.request.get(base+'downloads/Mirza-Rameez-CV.pdf');
    assert.equal(pdf.status(),200);
    assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
    const printed=await professional.pdf({format:'A4',printBackground:true});
    assert.equal(printed.subarray(0,5).toString(),'%PDF-');
    await professional.goto(base);
    await professional.route('https://*.workers.dev/ask',()=>{throw Error('Profile lookup must stay local')});
    await professional.getByRole('button',{name:'Open Rahnuma'}).click();
    await professional.getByRole('textbox',{name:'Your question'}).fill('Instagram ka link do');
    await professional.getByRole('textbox',{name:'Your question'}).press('Enter');
    const socialLink=professional.getByRole('link',{name:'Open Instagram'});
    await socialLink.waitFor();
    assert.equal(await socialLink.getAttribute('href'),'https://www.instagram.com/mirzarameez.mzg/');
    await professional.close();
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
