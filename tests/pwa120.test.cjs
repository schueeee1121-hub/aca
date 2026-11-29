const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const handlers={};
const assets=new Map();
const base='https://example.test/aca/';
let online=true;
const network=async request=>{
  if(!online)throw Error('offline');
  const url=typeof request==='string'?request:request.url;
  const name=new URL(url).pathname.split('/').at(-1)||'index.html';
  const body=name==='index.html'?fs.readFileSync('index.html','utf8'):fs.readFileSync(name);
  return new Response(body,{status:200});
};
const key=request=>typeof request==='string'?request:request.url;
const cache={
  match:async request=>assets.get(key(request))?.clone(),
  put:async(request,response)=>assets.set(key(request),response.clone()),
  add:async request=>assets.set(key(request),(await network(request)).clone()),
  addAll:async requests=>{for(const request of requests)await cache.add(request)}
};
const caches={open:async()=>cache};
const self={registration:{scope:base},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>handlers[name]=fn};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,fetch:network,URL,Request,Response});

(async()=>{
  let pending;
  handlers.install({waitUntil:p=>pending=p});await pending;
  assert.ok(assets.has(base+'index.html'));
  assert.ok(assets.has(base+'v120.js'));
  online=false;
  let answer;
  handlers.fetch({request:{url:base+'v120.js',method:'GET',mode:'same-origin'},respondWith:p=>answer=p});
  assert.ok((await answer).ok,'offline script');
  handlers.fetch({request:{url:base,method:'GET',mode:'navigate'},respondWith:p=>answer=p});
  let shell=await answer;
  assert.ok(shell.ok,'offline navigation');
  assert.ok((await shell.text()).includes('<script src="./v120.js"></script>'));
  console.log('PWA install cache and offline shell/script tests passed');
})().catch(error=>{console.error(error);process.exitCode=1});
