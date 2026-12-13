const prefix='jeju-east-public-',key=prefix+'b510914542-seoul1',list=["./seoul.js?v=1","./app.js?v=8f2cee55781d", "./art/aqua.jpg", "./art/cake.jpg", "./art/chili.jpg", "./art/cutlet.jpg", "./art/fish.jpg", "./art/forest.jpg", "./art/icon192.png", "./art/icon512.png", "./art/museum.jpg", "./art/pasta.jpg", "./art/pork.jpg", "./art/rain.jpg", "./art/sea.jpg", "./art/set.jpg", "./art/sky.jpg", "./art/soup.jpg", "./art/tea.jpg", "./art/wol.jpg", "./index.html", "./manifest.webmanifest", "./style.css", "./trip-data.js?v=25de3c648859"];
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(list)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==key).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const cache=await caches.open(key);const target=r.mode==='navigate'?'./index.html':r;
 const old=await cache.match(target,{ignoreSearch:r.mode==='navigate'});if(old&&r.url.includes('/art/'))return old;
 try{let response=await fetch(r,{cache:'no-cache'});if(response.ok)await cache.put(target,response.clone());return response.ok?response:old||response}catch{return old||Response.error()}})())
});