// Nyalain versi asli Bale dan Salsa. Pengaturan Firebase dibaca dari config.js (isinya cuma ada di repo, bukan di salinan ini).
import { initializeApp } from './vendor/firebase-app.js';
import * as A from './vendor/firebase-auth.js';
import * as F from './vendor/firebase-firestore.js';
import { buatAwanBerdua } from './awan-berdua.js';
import { gerbangBerdua } from './masuk-berdua.js';

const layar = document.getElementById('layar'), alamatSetelan = document.documentElement.dataset.setelan || './config.js';
const bilang = isi => { EoU.kePintu(); layar.className = 'wadah'; layar.innerHTML = `<div class="awal">${isi}</div>`; };
// config.js dibaca sebagai teks, jadi kotak dari Firebase bisa ditempel utuh.
const teks = await fetch(alamatSetelan).then(r => (r.ok ? r.text() : '')).catch(() => ''), setelan = {};
for (const k of ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId']) { const m = teks.match(new RegExp(`\\b${k}["']?\\s*:\\s*["']([^"']+)["']`)); if (m) setelan[k] = m[1]; }

if (!teks) bilang('<h2>Internetnya lagi putus</h2><p>Sambungin dulu, terus coba lagi.</p><button class="tombol utama" onclick="location.reload()">Coba lagi</button>');
else if (!setelan.apiKey) bilang('<h2>Belum nyambung ke Firebase</h2><p>File config.js-nya masih kosong.</p>');
else {
  const app = initializeApp(setelan), auth = A.getAuth(app); auth.languageCode = 'id';
  let fs;
  try { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true }); }
  gerbangBerdua({ A, auth, F, fs, buatAwan: buatAwanBerdua, X: INTI, P: PETA_BERDUA, EoU, saran: isi => import('./ai.js').then(m => m.saran(app, isi)) });
}
