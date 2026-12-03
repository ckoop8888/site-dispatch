// 離線快取：先抓最新版，失敗才用快取，讓工地沒訊號也能開；另處理通知點擊
const C='site-dispatch-v107';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./tpl/check.docx','./tpl/photo.docx'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  const mine=u.origin===location.origin,
        lib=(u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||(u.origin==='https://cdn.jsdelivr.net'&&/tesseract|xlsx|jszip/.test(u.pathname));
  if(!mine&&!lib)return;
  const req=mine?new Request(e.request,{cache:'no-store'}):e.request;
  e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c)return c.focus()}
    return self.clients.openWindow('./index.html');
  }));
});
