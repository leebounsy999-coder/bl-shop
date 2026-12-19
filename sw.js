// B&L Shop: เปิดเว็บได้แม้ไม่มีอินเทอร์เน็ต (ใช้ตัวใหม่จากเน็ตก่อนเสมอ ถ้าเน็ตไม่มาค่อยใช้ตัวที่เก็บไว้)
const C='bl-shop-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bl-shop-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const nav=r.mode==='navigate',key=nav?new URL('./',self.registration.scope).href:r;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);
  const net=fetch(r).then(x=>{if(x.ok&&!x.redirected)c.put(key,x.clone());return x});net.catch(()=>{});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old),6000))])})());
});
