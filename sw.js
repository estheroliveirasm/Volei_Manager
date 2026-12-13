<<<<<<< HEAD
const V="vm-v14",F=["./","index.html","css/style.css","js/app.js","js/torneios.js","js/extras.js","js/agenda.js","js/transfer.js","js/ui.js","manifest.json","data/clubs.json","data/players.json","data/selecoes.json","assets/logo.jpg","assets/avatars/avatar-1.jpg","assets/avatars/avatar-2.jpg","assets/avatars/avatar-3.jpg","assets/avatars/avatar-4.jpg"];
=======
const V="vm-v11",F=["./","index.html","css/style.css","js/app.js","js/torneios.js","js/extras.js","js/ui.js","manifest.json","data/clubs.json","data/players.json","data/selecoes.json","assets/logo.jpg","assets/avatars/avatar-1.jpg","assets/avatars/avatar-2.jpg","assets/avatars/avatar-3.jpg","assets/avatars/avatar-4.jpg"];
>>>>>>> d9ef5eae2d9b80b9f246d3ad94b8471fc000f852
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x))))));
self.addEventListener("fetch",e=>e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request))));
