const version='easy-finance-v18';
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','style.css','app.js','controls.js','finance.js','i18n.js','icon.png','jakarta.woff2','easy-finance.webmanifest','demo.json'])));
self.onactivate=e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(/^(cashly|easy-finance)-v\d+$/.test(key)&&key!==version) await caches.delete(key);
  await clients.claim();
})());
self.onfetch=e=>e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
