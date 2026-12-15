const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||'dist';
const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const release=/^const RELEASE = '([^']+)'/m.exec(worker)[1];
const base='https://preview.example/';
const cache=new Map(),handlers={};
let brokenPage,offline=false;
const fetch=async request=>{
  if(offline) throw new Error('offline');
  const url=new URL(typeof request==='string'?request:request.url);
  const file=url.pathname.slice(1)||'index.html';
  const contents=fs.readFileSync(path.join(root,file));
  const payload=file===brokenPage?contents.toString().replace(release,'stale-build'):contents;
  return new Response(payload,{headers:{'Content-Type':file.endsWith('.html')?'text/html':'application/octet-stream'}});
};
const storage={
  addAll:async requests=>{for(const r of requests) cache.set(r.url,await fetch(r));},
  match:async url=>cache.get(typeof url==='string'?url:url.url)?.clone(),
  put:async (url,response)=>cache.set(url,response.clone())
};
vm.runInNewContext(worker,{URL,Request,Response,AbortController,setTimeout,clearTimeout,fetch,caches:{open:async()=>storage},self:{registration:{scope:base},location:{origin:new URL(base).origin},addEventListener:(key,cb)=>handlers[key]=cb}});
async function install(){
  let event;handlers.install({waitUntil:p=>event=p});return await event;
}
async function route(name){
 let event;
 handlers.fetch({request:{method:'GET',headers:new Headers(),mode:'navigate',url:new URL(name,base).href},respondWith:p=>event=p});
 return await (await event).text();
}
(async()=>{
 await install();
 offline=true;
 for(const name of ['','work.html','samples.html','resume.html','privacy.html']){
  const html=await route(name);
  assert(html.includes('<meta name="pwa-release" content="'+release+'">'),name||'home');
 }
 offline=false;brokenPage='resume.html';
 await assert.rejects(install(),/page release does not match/);
 console.log('Passed: actual SW install, five offline document responses, and stale-page rejection.');
})().catch(error=>{console.error(error);process.exitCode=1;});
