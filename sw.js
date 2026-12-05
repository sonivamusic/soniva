// Ağ önce; ağ yoksa son kopya. Yalnızca bu sitenin kendi dosyaları saklanır (Deezer verisi ve sesi saklanmaz).
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=self.location.origin||u.search)return;
if(e.request.mode!="navigate"&&!/\.(js|css|png|json|html)$/.test(u.pathname))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open("v2").then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});
