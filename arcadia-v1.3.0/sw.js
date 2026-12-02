'use strict';
const BASE=new URL('./',self.registration.scope), CACHE='academy-aca-shell-130', SHELL=new URL('index.html',BASE).href;
const ASSETS=['manifest.json','icon-192.png','icon-512.png','v120.js','v130.js'].map(x=>new URL(x,BASE).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);if(!await c.match(SHELL))await c.add(new Request(SHELL,{cache:'reload'}));await c.addAll(ASSETS);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
if(u.pathname===new URL('version.json',BASE).pathname)return;
if(e.request.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL('index.html',BASE).pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);const old=await c.match(SHELL);const wanted=u.searchParams.get('__aca_update');if(!wanted&&old)return old;try{const r=await fetch(new Request(u.href,{cache:'no-store'}));if(!r.ok)throw Error();const html=await r.clone().text();if(wanted&&!html.includes('<meta name="academy-version" content="'+wanted+'">'))throw Error();await c.put(SHELL,r.clone());return r}catch(err){return old||new Response('인터넷 연결 후 게임을 다시 실행하세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return;}
if(ASSETS.includes(u.origin+u.pathname))e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(u.origin+u.pathname)||fetch(e.request)})());
});
