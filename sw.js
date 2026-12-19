// B&L Shop: เปิดเว็บได้แม้ไม่มีอินเทอร์เน็ต (ใช้ตัวใหม่จากเน็ตก่อนเสมอ ถ้าเน็ตไม่มาค่อยใช้ตัวที่เก็บไว้)
const C='bl-shop-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bl-shop-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const nav=r.mode==='navigate',key=nav?new URL('./',self.registration.scope).href:r;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);
  let served=false;const tag=x=>x&&(x.headers.get('etag')||x.headers.get('last-modified')||'');
  const net=fetch(r).then(async x=>{if(x.ok&&!x.redirected){await c.put(key,x.clone()).catch(()=>{});
    if(served&&nav&&tag(old)&&tag(x)&&tag(old)!==tag(x)){const w=await self.clients.get(e.resultingClientId);if(w)w.postMessage({nv:1})}}return x});
  e.waitUntil(net.catch(()=>{}));
  if(!old)return net;
  const keep=()=>{served=true;return old.clone()};
  // เน็ตตอบช้ากว่า 1.2 วินาที หรือเว็บตอบผิดพลาด: เปิดจากที่เก็บไว้ทันที แล้วโหลดตัวใหม่เบื้องหลัง
  return Promise.race([net.then(x=>x.ok?x:keep(),keep),new Promise(s=>setTimeout(()=>s(keep()),1200))])})());
});
