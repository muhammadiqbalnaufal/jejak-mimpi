// Sinkron versi Bale dan Salsa. Datanya tetap di database Jejak Mimpi yang lama, jadi nggak ada yang dipindah.
// F = fungsi Firestore, X = INTI, P = PETA_BERDUA. Dititipin dari luar biar bisa dites tanpa browser.
export const buatAwanBerdua = ({ F, fs, uid, X, P, hariIni = () => X.kunci(new Date()) }) => {
  const ref = alamat => F.doc(fs, alamat), U = `pemakai/${uid}`, R = `pribadi/${uid}`;
  let aku, dok, jawab, dasar, terakhir = '', lepas = [], cb = () => {}, jam = 0, offline = false, lagiAmbil = new Set(), gagalTulis = false, belum = new Set();

  const kirim = async ops => {
    for (let i = 0; i < ops.length; i += 400) {
      const b = F.writeBatch(fs);
      for (const o of ops.slice(i, i + 400)) {
        if (o.hapus) { b.delete(ref(o.alamat)); continue; }
        const isi = {}; o.isi.forEach(([j, v]) => P.taruh(isi, j, v)); o.hilang.forEach(j => P.taruh(isi, j, F.deleteField()));
        b.set(ref(o.alamat), isi, { merge: true });
      }
      await b.commit();
    }
  };
  const tulis = ops => { if (ops.length) kirim(ops).catch(e => { console.warn('Gagal nyimpen', e?.code); gagalTulis = true; jadwal(); }); };

  const profil = async () => { const d = await F.getDoc(ref(U)); return d.exists() && ['a', 'b'].includes(d.data().sisi) ? d.data() : null; };
  const pilihSisi = sisi => F.setDoc(ref(U), { sisi }, { merge: true });

  const jadwal = () => { if (!jam) jam = setTimeout(() => { jam = 0; susun(); }, 0); };
  const susun = () => {
    if (belum.size) return;
    const S = P.dariDok(dok, jawab, { aku }); dasar = P.keDok(S, { aku, uid });
    ambilJawaban();
    const info = { aku, berdua: true, offline, gagalTulis }, kini = JSON.stringify([S, info]);
    gagalTulis = false;
    if (kini === terakhir) return;
    terakhir = kini; cb(S, info);
  };

  // Jawaban evaluasi, visi, dan syukur dibaca satu-satu, soalnya punya pasangan baru boleh dibaca kalau dua-duanya udah isi.
  const ambil = async (alamat, coba = 0) => {
    lagiAmbil.add(alamat);
    try {
      let d = await F.getDocFromCache(ref(alamat)).catch(() => null);
      if (!d?.exists()) d = await F.getDoc(ref(alamat));
      if (d.exists()) { jawab[alamat] = d.data(); jadwal(); }
      lagiAmbil.delete(alamat);
    } catch {
      if (coba < 6) setTimeout(() => { if (lagiAmbil.has(alamat)) ambil(alamat, coba + 1); }, 400 * 2 ** coba); else lagiAmbil.delete(alamat);
    }
  };
  const ambilJawaban = () => {
    const perlu = [], B = dok.bersama || {}, dia = X.lain(aku);
    const lihat = (kunci, s, nunggu) => { if (s?.[aku]) { perlu.push(`jawab/${kunci}/isi/${aku}`); if (s[dia] && !nunggu) perlu.push(`jawab/${kunci}/isi/${dia}`); } };
    if (B.tanya?.id) lihat(`tanya_${B.tanya.id}`, B.sudah?.[B.tanya.id], dok.nunggu);
    for (const [b, s] of Object.entries(B.syukur || {})) lihat(`syukur_${b}`, s, dok.nunggu);
    for (const [k, e] of Object.entries(dok.evaluasi)) if (k >= dok.batasEv || dok.pekan.has(k)) lihat(`evaluasi_${k}`, e.sudah, dok.evNunggu[k]);
    for (const p of perlu) if (!jawab[p] && !lagiAmbil.has(p)) ambil(p);
  };

  // Dua-duanya nyentang yang bareng dari HP masing-masing: tanda beresnya disusulin, soalnya itu yang dibaca kalender.
  const susulin = (id, lama, baru) => {
    if (!id.startsWith('bareng_') || belum.size) return;
    const penuh = o => Object.keys(o?.oleh || {}).filter(i => o.oleh[i]?.a && o.oleh[i]?.b), udah = new Set(penuh(lama)), baruPenuh = penuh(baru).filter(i => !udah.has(i) && !baru.done?.[i]);
    if (baruPenuh.length) tulis([{ alamat: `days/${id}`, isi: baruPenuh.map(i => [['done', i], 1]), hilang: [] }]);
  };

  const mulaiDengar = (sisi, terima) => {
    henti(); aku = sisi; cb = terima; terakhir = '';
    const t = hariIni(), opsi = { includeMetadataChanges: true };
    dok = { aspek: null, items: {}, arsip: {}, goals: {}, days: {}, evals: {}, bersama: {}, evaluasi: {}, evNunggu: {}, aku: {}, pribadi: {}, hariku: {}, nunggu: false, pekan: new Set(), batasEv: X.geser(X.pekanEvaluasi(t), -56) };
    jawab = {}; lagiAmbil = new Set(); belum = new Set();
    const cache = {}, sejak = X.geser(t, -400);
    const rusak = e => { console.warn('Putus', e?.code); const c = cb; henti(); c(null, { rusak: e?.code || 'galat' }); };
    const tanda = (nama, s) => { belum.delete(nama); cache[nama] = s.metadata.fromCache; offline = Object.values(cache).some(Boolean); jadwal(); };
    const dengarDok = (alamat, fn) => { belum.add(alamat); lepas.push(F.onSnapshot(ref(alamat), opsi, d => { fn(d.exists() ? d.data() : null, d); tanda(alamat, d); }, rusak)); };
    const dengar = (nama, q, isi, tiap) => { belum.add(nama); lepas.push(F.onSnapshot(q, opsi, s => {
      for (const c of s.docChanges(opsi)) { const id = c.doc.id, baru = c.type === 'removed' ? null : c.doc.data(); tiap?.(id, isi[id], baru, c.doc); if (baru) isi[id] = baru; else delete isi[id]; }
      tanda(nama, s);
    }, rusak)); };
    const kumpulan = n => F.collection(fs, n);
    dengarDok('config/aspects', d => { dok.aspek = d?.list || null; });
    dengarDok('bersama/isi', (d, s) => { dok.bersama = d || {}; dok.nunggu = s.metadata.hasPendingWrites; });
    dengarDok(U, d => { dok.aku = d || {}; });
    dengarDok(R, d => { dok.pribadi = d || {}; });
    for (const n of ['items', 'arsip', 'goals', 'evals']) dengar(n, kumpulan(n), dok[n]);
    dengar('evaluasi', kumpulan('evaluasi'), dok.evaluasi, (id, _, b, d) => { dok.evNunggu[id] = !!b && d.metadata.hasPendingWrites; });
    dengar('days', F.query(kumpulan('days'), F.where('date', '>=', sejak)), dok.days, (id, lama, baru) => { if (lama && baru) susulin(id, lama, baru); });
    dengar('hariku', F.query(kumpulan(`${R}/hari`), F.where(F.documentId(), '>=', sejak)), dok.hariku);
  };
  const henti = () => { lepas.forEach(f => f()); lepas = []; clearTimeout(jam); jam = 0; lagiAmbil.clear(); };
  const muatPekan = k => { if (!dok.pekan.has(k)) { dok.pekan.add(k); jadwal(); } };

  const simpan = S => {
    const baru = P.keDok(S, { aku, uid }), ops = P.beda(dasar, baru);
    for (const o of ops) if (o.alamat.startsWith('jawab/')) { if (o.hapus) { delete jawab[o.alamat]; lagiAmbil.delete(o.alamat); } else jawab[o.alamat] = baru[o.alamat]; }
    dasar = baru; tulis(ops);
  };
  const batal = (lama, baru) => { const o = { aku, uid }; tulis(P.beda(P.keDok(baru, o), P.keDok(lama, o))); };

  // ---------- Cadangan ----------
  // Bentuk filenya sama kayak cadangan Jejak Mimpi, jadi bisa dibaca dua-duanya. Habit "cuma aku" dan jawaban yang masih ketutup nggak ikut.
  const cadangan = () => {
    const docs = {}; if (dok.aspek) docs['config/aspects'] = { list: dok.aspek };
    if (Object.keys(dok.bersama).length) docs['bersama/isi'] = dok.bersama;
    for (const n of ['items', 'arsip', 'goals', 'days', 'evals', 'evaluasi']) for (const [id, d] of Object.entries(dok[n])) docs[`${n}/${id}`] = d;
    return { app: 'jejak-mimpi', version: 1, exported: new Date().toISOString(), docs };
  };
  const bacaCadangan = teks => {
    const j = JSON.parse(teks), sah = /^(config\/aspects|bersama\/isi|(items|arsip|goals|days|evals|evaluasi)\/[A-Za-z0-9_.-]+)$/;
    if (j.app !== 'jejak-mimpi' || !j.docs || typeof j.docs !== 'object') throw new Error('format');
    const isi = Object.entries(j.docs).filter(([p, d]) => sah.test(p) && d && typeof d === 'object' && !Array.isArray(d));
    if (!isi.length) throw new Error('kosong');
    return isi;
  };
  const impor = async isi => { for (let i = 0; i < isi.length; i += 400) { const b = F.writeBatch(fs); isi.slice(i, i + 400).forEach(([p, d]) => b.set(ref(p), d)); await b.commit(); } };

  return { profil, pilihSisi, mulaiDengar, henti, muatPekan, simpan, batal, cadangan, bacaCadangan, impor };
};
