const CACHE_PREFIX = 'hisab-pro-pwa-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./pwa.css",
  "./pwa.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./style.css",
  "./math.js",
  "./app.js",
  "./favicon.svg"
];
const base = new URL(self.registration.scope);
const shellUrls = new Set(APP_SHELL.map(path=>new URL(path,base).href));
const appDocument = new URL('./index.html',base).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL.map(path=>new Request(new URL(path,base).href,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function networkOrCache(request,key){
  const cache=await caches.open(CACHE_NAME);
  const saved=await cache.match(key);
  const controller=new AbortController();
  const timer=saved?setTimeout(()=>controller.abort(),4200):null;
  try{
    const response=await fetch(request,{signal:controller.signal});
    if(response.ok){try{await cache.put(key,response.clone());}catch(_){/* Storage limits must never prevent opening the app. */}return response;}
    return saved||response;
  }catch(error){return saved||new Response('تعذر الاتصال. افتح التطبيق مرة واحدة أثناء الاتصال بالإنترنت.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
  finally{if(timer!==null)clearTimeout(timer);}
}
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
  if(request.mode==='navigate'){event.respondWith(networkOrCache(request,appDocument));return;}
  if(shellUrls.has(url.href))event.respondWith(networkOrCache(request,url.href));
});
