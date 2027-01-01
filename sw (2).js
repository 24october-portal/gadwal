/* جدولى برو — service worker: شبكة أولاً للصفحة، وكاش للأصول */
var CACHE='gadwalpro-v1';
var FILES=['./','./index.html','./manifest.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){ return c.add(f).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(function(res){
      if(res&&res.ok){ var cp=res.clone(); caches.open(CACHE).then(function(c){ try{c.put(req,cp);}catch(err){} }); }
      return res;
    }).catch(function(){ return caches.match(req).then(function(h){ return h||caches.match('./index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    if(hit) return hit;
    return fetch(req).then(function(res){
      if(res&&res.ok){ var cp=res.clone(); caches.open(CACHE).then(function(c){ try{c.put(req,cp);}catch(err){} }); }
      return res;
    }).catch(function(){ return hit; });
  }));
});
