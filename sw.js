const CACHE="command-centre-v30";
const ASSETS=["./","./index.html","./app.js","./enhancements.js","./training-suite.js","./nutrition-suite.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("command-centre-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET"||new URL(req.url).origin!==self.location.origin)return;
 const url=new URL(req.url),isShell=req.mode==="navigate"||["index.html","app.js","sw.js"].includes(url.pathname.split("/").pop());
 if(isShell){
  event.respondWith(fetch(new Request(req,{cache:"no-store"})).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}
   return response;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match("./index.html"))));
 }else{
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}
   return response;
  })));
 }
});
