const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..','dist');
const initial=fs.readFileSync(root+'/index.html','utf8').match(/<meta name="pwa-release" content="([^"]+)">/)[1];
const failed=initial+'-failed', updated=initial+'-updated';
let revision=initial,skew=false,calls=[];
const base='http://127.0.0.1:4195';
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.svg':'image/svg+xml','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,base), p=url.pathname;calls.push(req.method+' '+req.url);
  if(p==='/__network_probe'){res.end('uncached');return}
  let file=p.endsWith('/')?p+'index.html':p;
  try{
    const type=mime[path.extname(file)]??'application/octet-stream';
    let raw=fs.readFileSync(root+file);
    if(file==='/sw.js'||(file.endsWith('.html')&&!skew)){
      raw=raw.toString().replaceAll(initial,revision);
    }
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(raw);
  }catch{res.writeHead(404).end()}
});
(async()=>{
 await new Promise(r=>server.listen(4195,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM_PATH});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const session=await context.newCDPSession(page);
  const manifest=await session.send('Page.getAppManifest');
  assert.equal(JSON.parse(manifest.data).display,'standalone');
  assert.deepEqual(manifest.errors,[]);
  try{console.log('CDP installability',JSON.stringify(await session.send('Page.getInstallabilityErrors')))}catch(e){console.log('CDP installability unavailable',e.message)}
  const browserSession=await browser.newBrowserCDPSession();
  try{
   await browserSession.send('PWA.install',{manifestId:base+'/',installUrlOrBundleUrl:base+'/'});
   console.log('Native install invoked',JSON.stringify(await browserSession.send('PWA.getOsAppState',{manifestId:base+'/'})));
   const app=await browserSession.send('PWA.launch',{manifestId:base+'/'});
   console.log('Native launch',JSON.stringify(app));
  }catch(e){console.log('Native install/launch unsupported in test runtime:',e.message)}
  await page.locator('.app-nav a[href="#projects"]').click();
  assert.equal(new URL(page.url()).hash,'#projects');
  await page.waitForFunction(()=>document.querySelector('.app-nav [aria-current]')?.hash==='#projects');
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const axe=await page.evaluate(async()=> (await window.axe.run(document.querySelector('.app-nav'))).violations.map(x=>x.id));
  assert.deepEqual(axe,[]);
  await page.evaluate(()=>{
    const event=new Event('beforeinstallprompt',{cancelable:true});
    event.prompt=async()=>{window.fixtureInstallPrompts=(window.fixtureInstallPrompts||0)+1};
    dispatchEvent(event);
  });
  await page.locator('#install-app').click();
  assert.equal(await page.evaluate(()=>window.fixtureInstallPrompts),1);
  console.log('Manifest, mobile navigation, axe and install button event wiring passed');
  const warm=await page.evaluate(()=>caches.keys());
  assert.ok(warm.some(x=>x.endsWith(initial)));
  await context.setOffline(true);
  const before=calls.length;
  await page.goto(base+'/?offline-check=1');
  await page.locator('#assistant-open').click();await page.locator('#portfolio-assistant').waitFor({state:'visible'});
  const field=page.locator('#assistant-question');
  await field.fill('Website ka link kya hai?');await field.press('Enter');
  assert.match(await page.locator('#assistant-log p').last().innerText(),/mirzarameez.com/);
  const icon=await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  assert.equal(await page.evaluate(async icon=>(await fetch(icon)).ok,icon),true);
  assert.ok(!calls.slice(before).includes('GET /?offline-check=1'));
  assert.equal(await page.evaluate(()=>fetch('/__network_probe').then(()=>true,()=>false)),false);
  await page.keyboard.press('Escape');
  console.log('Offline navigation, uncached-route isolation, icons and first-open Rahnuma passed');
  await context.setOffline(false);
  revision=failed;skew=true;
  await page.evaluate(async()=>{await caches.open('unrelated-test-cache');await(await navigator.serviceWorker.ready).update().catch(()=>{})});
  await page.waitForFunction(async()=>!(await navigator.serviceWorker.ready).installing);
  assert.ok(await page.locator('#refresh-app').isHidden());
  assert.equal(await page.locator('meta[name=pwa-release]').getAttribute('content'),initial);
  skew=false;revision=updated;
  await page.evaluate(async()=>{await(await navigator.serviceWorker.ready).update()});
  await page.locator('#refresh-app').waitFor({state:'visible'});
  await page.locator('#refresh-app').click();
  await page.waitForFunction(expected=>document.querySelector('meta[name=pwa-release]')?.content===expected,updated);
  const cacheNames=await page.evaluate(()=>caches.keys());
  assert.ok(cacheNames.some(x=>x.endsWith(updated)));
  assert.equal(cacheNames.some(x=>x.endsWith(initial)),false);
  assert.ok(cacheNames.includes('unrelated-test-cache'));
  await context.setOffline(true);
  await page.goto(base);
  assert.equal(await page.locator('meta[name=pwa-release]').getAttribute('content'),updated);
  assert.deepEqual(errors,[]);
  console.log('Valid update, failed-version isolation, cache cleanup and updated offline release passed');
  await context.close();
  const desktop=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await desktop.goto(base);
  assert.equal(await desktop.locator('.app-nav').isHidden(),true);
  await desktop.goto(base+'/app-preview/');
  assert.match(await desktop.locator('h1').innerText(),/app has moved/);
  assert.equal(new URL(await desktop.locator('main a').getAttribute('href'),desktop.url()).href,base+'/');
  console.log('Desktop visual isolation and old preview handoff passed');
  const legacyContext=await browser.newContext();
  const legacy=await legacyContext.newPage();
  await legacy.goto(base+'/app-preview/');
  await legacy.evaluate(async()=>{
    await caches.open('mr-portfolio:'+location.href+':v18');
    await caches.open('legacy-unrelated-fixture');
    await navigator.serviceWorker.register('./sw.js');
  });
  await legacy.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/app-preview/sw.js'));
  assert.ok(!(await legacy.evaluate(()=>caches.keys())).some(name=>name.endsWith(':v18')));
  assert.ok((await legacy.evaluate(()=>caches.keys())).includes('legacy-unrelated-fixture'));
  await legacyContext.setOffline(true);
  await legacy.reload();
  assert.match(await legacy.locator('h1').innerText(),/app has moved/);
  console.log('Legacy worker migration, old cache removal and offline message passed');
  await legacyContext.close();
  const ios=await browser.newPage({
    viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1'
  });
  await ios.goto(base);
  await ios.locator('#install-app').click();
  assert.match(await ios.locator('#app-status').innerText(),/Add to Home Screen/);
  console.log('iPhone user-agent install instructions passed (Chromium emulation)');

 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
