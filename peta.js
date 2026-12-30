// Nerjemahin isi aplikasi (S) ke dokumen Firestore dan balik lagi. Nggak nyentuh jaringan, jadi bisa dites sendiri.
// Yang ditulis cuma bagian yang boleh ditulis pemakainya. Isian pribadi selalu ke pemakai/{uid}, nggak pernah ke pasangan/{pid}.
const PETA = (() => {
  const I = typeof ISI !== 'undefined' ? ISI : require('./isi.js');
  const polos = v => v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
  const urutId = o => Object.entries(o || {}).sort(([x], [y]) => (x < y ? -1 : 1));
  const taruh = (o, jalur, v) => { let x = o; jalur.slice(0, -1).forEach(k => { x = x[k] ??= {}; }); x[jalur.at(-1)] = v; };

  const keDok = (S, { aku, pid, uid }) => {
    const P = `pasangan/${pid}`, U = `pemakai/${uid}`, D = { [P]: {}, [U]: { gaya: S.orang[aku].gaya, jam: S.orang[aku].jam }, [`${U}/rahasia/isi`]: {} };
    const psg = D[P], rhs = D[`${U}/rahasia/isi`], pribadi = new Set(S.habit.filter(h => h.pribadi).map(h => h.id));
    psg.nama = { a: S.orang.a.nama, b: S.orang.b.nama };
    for (const v of S.visi) taruh(psg, ['visi', v.id], { teks: v.teks, cek: v.cek || {}, tonggak: Object.fromEntries(v.tonggak.map(t => [t.id, { teks: t.teks, ok: !!t.ok, ...(t.tgl && { tgl: t.tgl }) }])) });
    for (const h of S.habit) {
      const { id, pribadi: p, ...isi } = h;
      taruh(p ? rhs : psg, ['habit', id], Object.fromEntries(Object.entries(isi).filter(([, v]) => v !== undefined)));
    }
    if (S.tanya) {
      psg.tanya = { id: S.tanya.id, teks: S.tanya.teks };
      const j = S.tanya.jawab[aku];
      if (j) { taruh(psg, ['sudah', S.tanya.id, aku], true); D[`${P}/tanya/${S.tanya.id}/jawab/${aku}`] = { teks: j }; }
    }
    for (const { id, ...m } of S.momen) taruh(psg, ['momen', id], m);
    if (S.janji) psg.janji = { ...S.janji };
    // Syukur bulanan: tandanya kelihatan berdua, isinya baru kebuka kalau dua-duanya udah nulis.
    for (const [b, j] of Object.entries(S.syukur)) if (j[aku]) { taruh(psg, ['syukur', b, aku], true); D[`${P}/syukur/${b}/jawab/${aku}`] = { teks: j[aku] }; }
    for (const [d, c] of Object.entries(S.centang)) for (const [id, w] of Object.entries(c)) {
      if (w[aku]) taruh(D, pribadi.has(id) ? [`${U}/hariku/${d}`, 'c', id] : [`${P}/hari/${d}`, aku, id], 1);
    }
    for (const [d, l] of Object.entries(S.libur)) if (l[aku]) taruh(D, [`${P}/hari/${d}`, `l${aku}`], 1);
    for (const [k, ev] of Object.entries(S.evaluasi)) {
      const E = `${P}/evaluasi/${k}`;
      if (ev.rekap) taruh(D, [E, 'rekap'], true);
      if (ev.ngobrol) taruh(D, [E, 'ngobrol'], ev.ngobrol);
      if (ev[aku] && !ev[aku].nunggu) {
        const { rasa, bantu, nasib = {} } = ev[aku], umum = {};
        // Nasib habit pribadi disimpan terpisah, biar pasangan nggak tahu habit itu ada.
        for (const [id, n] of Object.entries(nasib)) if (pribadi.has(id)) taruh(rhs, ['nasib', k, id], n); else umum[id] = n;
        taruh(D, [E, 'sudah', aku], true); D[`${E}/jawab/${aku}`] = { rasa, bantu, nasib: umum };
      }
      const cara = ev.ngobrol?.selesai ? 'Ngobrol' : ev.a && ev.b ? 'Kilat' : ev.rekap ? 'Rekap' : ev.lama;
      if (cara) taruh(psg, ['beres', k], cara);
    }
    return D;
  };

  // dok: { psg, hari:{tgl}, evaluasi:{pekan}, aku:{}, rahasia:{}, hariku:{tgl} }, jawab: { alamat: isi }
  const dariDok = (dok, jawab, { aku, pid }) => {
    const p = dok.psg || {}, r = dok.rahasia || {}, dia = aku === 'a' ? 'b' : 'a', P = `pasangan/${pid}`;
    const orang = w => ({ nama: p.nama?.[w] || '', gaya: I.gayaSah(w === aku ? dok.aku?.gaya : 'pagi'), jam: (w === aku && dok.aku?.jam) || '20:30' });
    const S = { v: 1, orang: { a: orang('a'), b: orang('b') }, visi: [], tanya: null, habit: [], centang: {}, libur: {}, evaluasi: {}, momen: [], janji: null, syukur: {}, contoh: false };
    S.visi = urutId(p.visi).filter(([, v]) => v.teks).map(([id, v]) => ({ id, teks: v.teks, cek: { ...v.cek }, tonggak: urutId(v.tonggak).filter(([, t]) => t.teks).map(([tid, t]) => ({ id: tid, teks: t.teks, ok: !!t.ok, ...(t.ok && t.tgl && { tgl: t.tgl }) })) }));
    const H = (o, pribadi) => Object.entries(o || {}).filter(([, h]) => h.teks && h.mulai).map(([id, h]) => ({ ...h, id, pribadi }));
    S.habit = [...H(p.habit, false), ...H(r.habit, true)].sort((x, y) => (x.id < y.id ? -1 : 1));
    if (p.tanya?.id) {
      const q = p.tanya, s = p.sudah?.[q.id] || {}, A = w => jawab[`${P}/tanya/${q.id}/jawab/${w}`]?.teks;
      S.tanya = { id: q.id, teks: q.teks, jawab: {} };
      for (const w of ['a', 'b']) if (s[w] || A(w)) S.tanya.jawab[w] = A(w) || '…';
    }
    S.momen = urutId(p.momen).filter(([, m]) => m.teks && m.tgl).map(([id, m]) => ({ id, teks: m.teks, tgl: m.tgl, ...(m.era && { era: m.era }) }));
    if (p.janji?.tgl && p.janji.teks && p.janji.jam) S.janji = { teks: p.janji.teks, tgl: p.janji.tgl, jam: p.janji.jam };
    for (const [b, s] of urutId(p.syukur)) for (const w of ['a', 'b']) {
      const teks = jawab[`${P}/syukur/${b}/jawab/${w}`]?.teks;
      if (s[w] || teks) taruh(S.syukur, [b, w], teks || '…');
    }
    for (const [d, h] of Object.entries(dok.hari || {})) for (const w of ['a', 'b']) {
      for (const id of Object.keys(h[w] || {})) taruh(S.centang, [d, id, w], 1);
      if (h[`l${w}`]) taruh(S.libur, [d, w], 1);
    }
    for (const [d, h] of Object.entries(dok.hariku || {})) for (const id of Object.keys(h.c || {})) taruh(S.centang, [d, id, aku], 1);
    for (const [k, cara] of Object.entries(p.beres || {})) S.evaluasi[k] = { lama: cara };
    for (const [k, e] of Object.entries(dok.evaluasi || {})) {
      const ev = (S.evaluasi[k] ??= {});
      if (e.rekap) ev.rekap = true;
      if (e.ngobrol) ev.ngobrol = { selesai: !!e.ngobrol.selesai, catatan: [...(e.ngobrol.catatan || [])] };
      for (const w of ['a', 'b']) if (e.sudah?.[w]) {
        const j = jawab[`${P}/evaluasi/${k}/jawab/${w}`];
        ev[w] = j ? { rasa: j.rasa, bantu: [...(j.bantu || [])], nasib: { ...j.nasib, ...(w === aku ? r.nasib?.[k] : null) } } : { rasa: '…', bantu: [], nasib: {}, nunggu: true };
      }
    }
    return S;
  };

  const daun = (o, awal = [], hasil = new Map()) => {
    for (const [k, v] of Object.entries(o)) if (polos(v)) daun(v, [...awal, k], hasil); else hasil.set(JSON.stringify([...awal, k]), v);
    return hasil;
  };
  // Selisih dua keadaan, per isian. Jadi dua HP yang ngubah hal beda nggak saling nimpa.
  const beda = (lama, baru) => {
    const ops = [];
    for (const alamat of new Set([...Object.keys(lama), ...Object.keys(baru)])) {
      const x = daun(lama[alamat] || {}), y = daun(baru[alamat] || {}), isi = [];
      for (const [k, v] of y) if (JSON.stringify(x.get(k)) !== JSON.stringify(v)) isi.push([JSON.parse(k), v]);
      const ada = j => j.reduce((o, k) => (polos(o) ? o[k] : undefined), baru[alamat] || {}) !== undefined;
      const buang = new Map();
      for (const k of x.keys()) if (!y.has(k)) {
        // Kalau satu isian hilang utuh (misalnya satu habit), buang sekalian induknya.
        const j = JSON.parse(k); let n = Math.min(2, j.length); while (n < j.length && ada(j.slice(0, n))) n++;
        buang.set(JSON.stringify(j.slice(0, n)), j.slice(0, n));
      }
      const hilang = [...buang.values()];
      const jwb = alamat.match(/^(pasangan\/[^/]+\/tanya\/[^/]+\/jawab\/)[ab]$/);
      if (jwb && !baru[alamat]) ops.push({ alamat, hapus: true });
      else if (isi.length || hilang.length) ops.push({ alamat, isi, hilang });
    }
    // Pertanyaan diganti: jawaban dua-duanya dan tandanya ikut dibuang.
    const P = Object.keys(lama).find(k => /^pasangan\/[^/]+$/.test(k)), q = lama[P]?.tanya?.id;
    if (q && baru[P]?.tanya?.id !== q) {
      for (const w of ['a', 'b']) if (!ops.some(o => o.alamat === `${P}/tanya/${q}/jawab/${w}`)) ops.push({ alamat: `${P}/tanya/${q}/jawab/${w}`, hapus: true });
      const induk = ops.find(o => o.alamat === P);
      if (!induk.hilang.some(j => j[0] === 'sudah' && j[1] === q)) induk.hilang.push(['sudah', q]);
    }
    return ops;
  };

  return { keDok, dariDok, beda, taruh };
})();
if (typeof module !== 'undefined') module.exports = PETA;
