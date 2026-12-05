// Ağ önce; ağ yoksa son kopya. Yalnızca bu sitenin kendi dosyaları saklanır (Deezer verisi ve sesi saklanmaz).
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=self.location.origin||u.search)return;
if(e.request.mode!="navigate"&&!/\.(js|css|png|json|html)$/.test(u.pathname))return;
// no-cache: tarayıcının eski kopyası yerine her seferinde sunucuya sorulur; güncellemeler hemen görünür
e.respondWith(fetch(e.request.url,{cache:"no-cache"}).then(r=>{if(r.redirected&&e.request.mode=="navigate")return Response.redirect(r.url);if(r.ok){const c=r.clone();caches.open("v2").then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});
