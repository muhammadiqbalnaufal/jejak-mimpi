// Pintu masuk versi Bale dan Salsa: login Google, pilih ini HP siapa, terus nyambung ke data Jejak Mimpi yang udah ada.
export const gerbangBerdua = ({ A, auth, F, fs, buatAwan, X, P, EoU, saran, dok = document, muatUlang = () => location.reload() }) => {
  const W = dok.defaultView, $ = id => dok.getElementById(id), layar = $('layar'), esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let awan = null, sibuk = false;
  const dalamAplikasi = /Instagram|FBAN|FBAV|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(W.navigator.userAgent);
  const PESAN = { 'auth/network-request-failed': 'Internetnya lagi putus. Coba lagi sebentar.', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', unavailable: 'Internetnya lagi putus. Coba lagi sebentar.' };
  const pesan = e => (e?.code in PESAN ? PESAN[e.code] : 'Belum berhasil. Coba lagi sebentar.');
  const kepala = () => { $('tirai').hidden = true; $('lembar').innerHTML = ''; $('badan').inert = false; EoU.kePintu(); layar.className = 'wadah'; };
  const pasang = isi => { kepala(); layar.innerHTML = `<div class="awal">${isi}</div>`; W.scrollTo(0, 0); };
  const GAGAL = '<p class="gagal" id="m-gagal" role="alert"></p>', LAIN = '<button class="tombol polos" data-m="keluar" id="m-keluar">Pakai akun lain</button>';
  const jalan = async fn => {
    if (sibuk) return; sibuk = true; if ($('m-gagal')) $('m-gagal').textContent = ''; layar.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try { await fn(); } catch (e) { if (!e?.code) console.warn(e); if ($('m-gagal')) $('m-gagal').textContent = pesan(e); }
    sibuk = false; layar.querySelectorAll('button').forEach(b => { b.disabled = false; });
  };

  const layarDepan = () => { kepala(); layar.innerHTML = EoU.layarDepan({ dalamAplikasi, cumaGoogle: true }); };
  const layarSiapa = () => pasang(`<h2>Ini HP siapa?</h2><p>Dipilih sekali aja, biar habit yang kebuka punya kamu.</p>${GAGAL}<button class="tombol utama" id="m-a" data-m="pilihA">Bale</button><button class="tombol utama" id="m-b" data-m="pilihB">Salsa</button>${LAIN}`);
  const layarDitolak = () => pasang(`<h2>Akun ini belum diizinin</h2><p>${esc(auth.currentUser?.email)} nggak ada di daftar akun kalian. Coba masuk pakai akun Google yang biasa dipakai di Jejak Mimpi.</p>${LAIN.replace('polos', 'utama')}`);
  const layarPutus = t => pasang(`<h2>Belum bisa kebuka</h2><p>${esc(t || 'Datanya nggak kejangkau. Cek internet, terus coba lagi.')}</p><button class="tombol utama" data-m="ulang" id="m-ulang">Coba lagi</button>${LAIN}`);

  // Salinan data di HP sengaja nggak dibuang pas keluar: aplikasi lama di alamat ini pakai simpanan yang sama.
  const keluar = async () => { awan?.henti(); await A.signOut(auth); muatUlang(); };
  const masukApp = sisi => {
    const terima = EoU.mulaiAwan(awan, { sisi, email: auth.currentUser.email || '', keluar, gantiSisi: () => { awan.henti(); layarSiapa(); }, saran });
    awan.mulaiDengar(sisi, (S, info) => (S ? terima(S, info) : info.rusak === 'permission-denied' ? layarDitolak() : layarPutus()));
  };
  const pilih = s => jalan(async () => { await awan.pilihSisi(s); masukApp(s); });
  const TINDAKAN = {
    google: () => jalan(async () => {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await A.signInWithPopup(auth, p); } catch (e) { if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e?.code)) return A.signInWithRedirect(auth, p); throw e; }
    }),
    pilihA: () => pilih('a'), pilihB: () => pilih('b'), keluar, ulang: muatUlang
  };
  dok.addEventListener('click', e => { const t = e.target.closest?.('[data-m]'); if (t && !t.disabled) TINDAKAN[t.dataset.m]?.(); });

  A.getRedirectResult(auth).catch(e => { if ($('m-gagal')) $('m-gagal').textContent = pesan(e); });
  return A.onAuthStateChanged(auth, async u => {
    awan?.henti(); awan = null;
    if (!u) return layarDepan();
    pasang('<p class="redup">Lagi dibuka…</p>');
    awan = buatAwan({ F, fs, uid: u.uid, X, P });
    try { const p = await awan.profil(); if (p) masukApp(p.sisi); else layarSiapa(); }
    catch (e) { if (e?.code === 'permission-denied') layarDitolak(); else { console.warn(e); layarPutus(pesan(e)); } }
  });
};
