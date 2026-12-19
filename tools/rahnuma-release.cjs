// Browser integration test with real audio, no hosted inference or microphone access.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const types={html:'text/html',mjs:'text/javascript',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',webmanifest:'application/manifest+json'};
const current='2026-12-19.portfolio.14';
let revision='2026-12-16.portfolio.9';
const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(file.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile() || file.endsWith('/en-scope.mp3'))return res.writeHead(404).end();
  let bytes=fs.readFileSync(file);
  if (file.endsWith('.html')||file==='sw.js')bytes=Buffer.from(bytes.toString().replaceAll(current,revision));
  res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(bytes);
});
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try {
   const base='http://127.0.0.1:'+server.address().port+'/';
   browser=await chromium.launch();
   const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(14000);
   await page.addInitScript(()=>{
     Object.defineProperty(navigator,'standalone',{value:true});
     window.played=[];
     document.addEventListener('play',()=>{});
     const play=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function() {
       if(this.tagName==='AUDIO') this.addEventListener('playing',()=>window.played.push(this.src),{once:true});
       return play.call(this);
     };
   });
   await page.goto(base);
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   revision=current;
   await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()});
   const update=page.getByRole('button',{name:'Update app',exact:true});
   await update.waitFor();
   await Promise.all([page.waitForEvent('load'),update.click()]);
   assert.equal(await page.locator('meta[name=pwa-release]').getAttribute('content'),current);
   await page.getByRole('button',{name:'Check for updates'}).click();
   await page.waitForFunction(()=>document.querySelector('#app-status').textContent.includes('up to date'));
   console.log('New worker activated, update button acknowledged, optional MP3 failure tolerated');
   await context.setOffline(true);
   await page.reload();
   await page.getByRole('button',{name:'Open Rahnuma'}).click();
   const q=page.locator('#assistant-question');
   async function ask(prompt){
     await q.fill(prompt); await q.press('Enter');
     return page.locator('.guide-reply').last().innerText();
   }
   await ask('Bandagi ka Safar kis qisam ka creative project hai?');
   assert.match(await ask('Is mein kis qisam ka kaam nazar aata hai?'),/Logo aur video/);
   await page.getByRole('button',{name:'Read reply aloud'}).last().click();
   await page.waitForFunction(()=>played.some(s=>s.endsWith('ur-bandagi-design.mp3')));
   await page.getByRole('button',{name:'Stop reading'}).click();
   await page.evaluate(()=>{document.querySelector('#guide-auto-read').checked=true;});
   await ask('یوٹیوب آٹومیشن ایجنٹس پروجیکٹ میں کون سے مراحل ہیں؟');
   assert.match(await ask('کیا یہ مکمل تجارتی سروس ہے؟'),/تجرباتی منصوبہ/);
   await page.waitForFunction(()=>played.some(s=>s.endsWith('ur-youtube-readiness.mp3')));
   await ask('Who are you?');
   await page.waitForFunction(()=>played.some(s=>s.endsWith('en-assistant-identity.mp3')));
   await page.keyboard.press('Escape');
   await page.goto(base+'resume.html');
   assert.equal(await page.locator('meta[name=pwa-release]').getAttribute('content'),current);
   assert.deepEqual(errors,[]);
   console.log('Offline CV, automatic English and Urdu MP3 playback, manual Roman Urdu playback, stop and follow-ups passed');
 } catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
});
