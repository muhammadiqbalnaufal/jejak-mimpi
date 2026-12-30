// Naikkan V tiap kali file aplikasi diganti (samain sama ISI.APP.versi di tambahan.js), biar HP ngambil yang baru.
const V = 'eou-berdua-2', SETELAN = './config.js', VENDOR = './vendor/';
const ISI = ['./', './index.html', './isi.js', './inti.js', './peta.js', './peta-berdua.js', './tambahan.js', './app.js', './nyala-berdua.js', './awan-berdua.js', './masuk-berdua.js', './ai.js', './gaya.css', './tambahan.css', './manifest.webmanifest',
  './padang-pagi.webp', './padang-senja.webp', './padang-malam.webp', './ikon/ikon-192.png', './ikon/ikon-512.png', './ikon/maskable-512.png', './ikon/apple-touch-icon.png',
  SETELAN, ...['app', 'auth', 'firestore', 'ai', 'app-check'].map(n => `${VENDOR}firebase-${n}.js`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Cuma simpanan versi ini yang lama yang dibuang. Punya aplikasi lama (jejak-mimpi-*) dibuang kalau file ini udah gantiin dia di alamat yang sama.
const punyaLama = k => (k.startsWith('eou-berdua-') || (new URL(self.registration.scope).pathname.endsWith('/jejak-mimpi/') && k.startsWith('jejak-mimpi-'))) && k !== V && k !== `${V}-huruf`;
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(punyaLama).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    // Coba internet dulu, paling lama 3 detik. Kalau gagal pakai salinan di HP.
    e.respondWith((async () => {
      const c = await caches.open(V);
      try { const res = await Promise.race([fetch(r, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(() => no(new Error('lambat')), 3000))]); if (res.ok && !res.redirected) c.put(r, res.clone()); return res; }
      catch { return (await c.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? await c.match('./index.html') : undefined) || Response.error(); }
    })());
  } else if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname)) e.respondWith(caches.open(`${V}-huruf`).then(async c => (await c.match(r)) || fetch(r).then(res => { c.put(r, res.clone()); return res; })));
});
