const prefix='chill-'+self.registration.scope+'-',version='2.9.3',name=prefix+'v'+version;
const files=['index.html','manifest.json','mascot48.png','dog48.png','icon-32.png','icon-192.png?v=293','icon-512.png?v=293'].map(s=>new URL(s,self.registration.scope).href);
// 配信途中の旧HTMLや取得失敗があれば、稼働中の版を維持する。
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 const html=await fetch(files[0],{cache:'no-store'});
 if(!html.ok||!(await html.clone().text()).includes('CHILL WALK '+version+' <button'))throw Error('Release not ready');
 await cache.addAll(files.slice(1).map(url=>new Request(url,{cache:'reload'})));
 await cache.put(files[0],html);
 await self.skipWaiting()
})());
self.onmessage=e=>{
 if(e.data==='chill:version')e.source?.postMessage({type:'chill:version',version})
};
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 let url=e.request.url;
 if(e.request.mode==='navigate'){
  const page=new URL(url);page.search='';page.hash='';
  if(page.href===self.registration.scope||page.href===files[0])url=files[0]
 }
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
