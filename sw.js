const prefix='chill-'+self.registration.scope+'-',name=prefix+'v2.4.2';
const files=['index.html','manifest.json','mascot48.png','dog48.png','icon-192.png','icon-512.png'].map(s=>new URL(s,self.registration.scope).href);
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 let url=e.request.url;
 if(url===self.registration.scope)url=files[0];
 // 犬の絵はオンラインなら再検証し、オフラインでは保存済みの画像を使う。
 if(e.request.method==='GET'&&url===new URL('dog48.png',self.registration.scope).href){
  e.respondWith(caches.open(name).then(async c=>{
   try{
    const r=await fetch(e.request,{cache:'no-cache'});
    if(r.ok&&r.headers.get('content-type')?.startsWith('image/')){
     await c.put(url,r.clone()).catch(()=>{});return r
    }
    return (await c.match(url))||r
   }catch(error){
    const saved=await c.match(url);
    if(saved)return saved;
    throw error
   }
  }));
  return
 }
 if(e.request.method==='GET'&&files.includes(url))e.respondWith(caches.open(name).then(async c=>(await c.match(url))||fetch(e.request)))
}
