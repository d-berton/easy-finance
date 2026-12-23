const version='easy-finance-v20';
const files=['./','index.html','style.css','designs.css','app.js','controls.js','finance.js','i18n.js','icon.png','jakarta.woff2','easy-finance.webmanifest','demo.json'];
// The query skips CDN copies left from the previous release; responses are stored under the clean URL.
self.oninstall=e=>e.waitUntil((async()=>{
  const responses=await Promise.all(files.map(async url=>{
    const response=await fetch(url+'?v='+version.split('-v')[1],{cache:'reload'});
    if(!response.ok)throw Error(url+' '+response.status);
    return response;
  }));
  const cache=await caches.open(version);
  await Promise.all(files.map((url,i)=>cache.put(url,responses[i])));
})());
self.onactivate=e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(/^(cashly|easy-finance)-v\d+$/.test(key)&&key!==version) await caches.delete(key);
  await clients.claim();
})());
self.onfetch=e=>e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
