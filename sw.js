// Naikkan versi ini tiap kali file aplikasi diganti, biar HP ngambil yang baru.
const V='jejak-mimpi-v3';
const SHELL=['./','./index.html','./app.js','./fb.js','./ai.js','./config.js','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png',
  './vendor/firebase-app.js','./vendor/firebase-auth.js','./vendor/firebase-firestore.js','./vendor/firebase-ai.js','./vendor/firebase-app-check.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // Coba internet dulu (maks 3 detik), kalau gagal pakai salinan di HP.
    e.respondWith((async()=>{
      const c=await caches.open(V);
      try{
        const res=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(()=>no(new Error('lambat')),3000))]);
        if(res.ok)c.put(r,res.clone());return res;
      }catch(err){
        return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./index.html'):undefined)||Response.error();
      }
    })());
    return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(V+'-font').then(async c=>(await c.match(r))||fetch(r).then(res=>{c.put(r,res.clone());return res})));
  }
});
