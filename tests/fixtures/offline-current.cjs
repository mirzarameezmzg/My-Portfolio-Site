const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const base='https://example.invalid/';
const routes=['','work.html','samples.html','resume.html','privacy.html','work','samples','resume','privacy'];
async function test(root) {
  const listeners=new Map(), entries=new Map();
  const release=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const RELEASE = '([^']+)'/)[1];
  let online=true;
  async function fetch(req) {
    if(!online) throw Error('Offline');
    const url=new URL(typeof req==='string'?req:req.url);
    const target=url.pathname==='/'?'index.html':url.pathname;
    const file=path.join(root,target);
    if(!fs.existsSync(file)) return new Response('Not found',{status:404});
    const response=new Response(fs.readFileSync(file),{headers:{'Content-Type':file.endsWith('.html')?'text/html':'application/octet-stream'}});
    if (url.pathname.endsWith('.html')) Object.defineProperty(response,'redirected',{value:true});
    return response;
  }
  const key=x=>typeof x==='string'?x:x.url;
  const cache={
    async put(k,v){entries.set(key(k),v.clone());},
    async match(k){return entries.get(key(k))?.clone();},
    async addAll(requests){for(const r of requests){const p=await fetch(r);assert.equal(p.status,200);await this.put(r,p);}}
  };
  const self={registration:{scope:base},location:new URL(base),clients:{claim:async()=>{}},addEventListener:(k,v)=>listeners.set(k,v)};
  vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),{self,caches:{open:async()=>cache,keys:async()=>[]},URL,Request,Response,fetch,AbortController,setTimeout,clearTimeout});
  const lifecycle=async k=>{let p;listeners.get(k)({waitUntil:x=>p=x});await p;};
  await lifecycle('install');
  await lifecycle('activate');
  online=false;
  let rows=[];
  for(const route of routes){
    let pending;
    const request={method:'GET',headers:new Headers(),mode:'navigate',url:base+route};
    listeners.get('fetch')({request,respondWith:x=>pending=x});
    const response=await pending;
    assert.equal(response.status,200);
    assert.equal(response.redirected,false);
    const html=await response.text();
    assert.ok(html.includes(`<meta name="pwa-release" content="${release}">`),route);
    rows.push({route:'/'+route,status:response.status});
  }
  const fileRequest=new Request(base+'downloads/Mirza-Rameez-CV.pdf');
  let pdf;
  listeners.get('fetch')({request:fileRequest,respondWith:p=>pdf=p});
  assert.match(await (await pdf).text(),/^%PDF-/);
  let intercepted=false;
  listeners.get('fetch')({request:{method:'POST',headers:new Headers(),mode:'cors',url:base+'ask'},respondWith:()=>intercepted=true});
  assert.equal(intercepted,false);
  return {rows,pdfCached:true,postIntercepted:intercepted,cachedEntries:entries.size};
}
test(process.argv[2]).then(result=>console.log(JSON.stringify(result,null,2)));
