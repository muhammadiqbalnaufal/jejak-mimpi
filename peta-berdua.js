// Peta buat versi Bale dan Salsa: isi aplikasi (S) <-> dokumen Jejak Mimpi yang udah ada. Nggak nyentuh jaringan.
// Bentuk items, goals, days, evals, dan config/aspects SENGAJA nggak diubah, soalnya dibaca juga sama Jembatan Kalender (BOY dan GIRL) dan aplikasi lama.
// Yang baru dari EoU ditaruh di kumpulan sendiri: bersama, evaluasi, jawab, arsip, pemakai, pribadi.
const PETA_BERDUA = (() => {
  const P = typeof PETA !== 'undefined' ? PETA : require('./peta.js');
  const I = typeof ISI !== 'undefined' ? ISI : require('./isi.js');
  const taruh = P.taruh, SISI = ['a', 'b'], ORANG = { a: 'bale', b: 'salsa', bareng: 'bareng' }, DARI = { bale: 'a', salsa: 'b', bareng: 'bareng' };
  const jamOk = j => /^([01]\d|2[0-3]):[0-5]\d$/.test(j || ''), teks = v => (typeof v === 'string' ? v : '');
  const RAHASIA = ['intim']; // Aspek yang nggak pernah keluar aplikasi: nggak ke kalender, rekap WA, atau laporan.
  const aspekBawaan = [['fin', 'Finance', '💰', '#1f9d6b'], ['pd', 'Personal Development', '📚', '#3a7bd5'], ['pdiri', 'Penghargaan Diri', '🏅', '#e0a422'], ['sehat', 'Kesehatan', '💪', '#e2553f'], ['spirit', 'Spiritual', '🕌', '#0f7c73'], ['intim', 'Intimate Relationship', '💞', '#d6457c'], ['anak', 'Anak-anak', '👶', '#f08a3c'], ['hibur', 'Hiburan', '🎮', '#8a5cd1'], ['sosial', 'Sosial', '🤝', '#2a9bb8'], ['bisnis', 'Bisnis', '💼', '#5b6b7a']].map(([id, name, emoji, color]) => ({ id, name, emoji, color }));

  // Tanggal kapan habit bareng dianggap beres. Yang harian: dua-duanya centang di hari itu. Yang berkala: pas yang terakhir nyusul.
  const tglBeres = (S, h, X) => {
    const t = Object.keys(S.centang).filter(d => S.centang[d][h.id]).sort(), hasil = new Set();
    for (const d of t) {
      if (!X.berkala(h)) { if (X.bersama(S, h.id, d)) hasil.add(d); continue; }
      const [a, b] = SISI.map(w => X.tglCentang(S, h, w, d)); if (a && b) hasil.add(a > b ? a : b);
    }
    return hasil;
  };

  const X = typeof INTI !== 'undefined' ? INTI : require('./inti.js');
  // aku = sisi akun yang lagi login. Centang dua sisi ikut ditulis, soalnya dari dulu dua-duanya boleh ngisi punya pasangan.
  const keDok = (S, { aku, uid }) => {
    const D = { 'bersama/isi': {}, [`pemakai/${uid}`]: { sisi: aku, gaya: S.orang[aku].gaya }, [`pribadi/${uid}`]: {} }, B = D['bersama/isi'], R = D[`pribadi/${uid}`];
    const aspekEmoji = Object.fromEntries(S.aspek.map(a => [a.id, a.emoji])), semua = [...S.habit, ...S.buruk], pribadi = new Set(S.habit.filter(h => h.pribadi).map(h => h.id));
    if (S.aspekAda) D['config/aspects'] = { list: S.aspek };
    for (const h of semua) {
      const isi = { id: h.id, type: h.jenis, title: h.teks, aspect: h.aspek, freq: h.freq || 'd', created: h.mulai, order: h.urut, ...(jamOk(h.jam) && { jam: h.jam }), ...(h.emoji && h.emoji !== aspekEmoji[h.aspek] && { emoji: h.emoji }), ...(h.selesai && { selesai: h.selesai }) };
      if (h.pribadi) taruh(R, ['habit', h.id], isi); else D[`${h.selesai ? 'arsip' : 'items'}/${h.id}`] = { ...isi, owner: ORANG[h.untuk] };
    }
    for (const w of SISI) for (const [a, t] of Object.entries(S.tujuan[w])) D[`goals/${ORANG[w]}_${a}`] = { owner: ORANG[w], aspect: a, now: t.kini, want: t.mau };
    for (const v of S.visi) D[`goals/${v.id}`] = { owner: 'bareng', aspect: v.aspek, now: v.kini || '', want: v.teks, ...(Object.keys(v.cek || {}).length && { cek: v.cek }), ...(v.tonggak.length && { tonggak: Object.fromEntries(v.tonggak.map((t, i) => [t.id, { teks: t.teks, ok: !!t.ok, no: i, ...(t.tgl && { tgl: t.tgl }) }])) }) };

    const hari = (o, d) => (D[`days/${o}_${d}`] ??= { owner: o, date: d }), kenal = Object.fromEntries(semua.map(h => [h.id, h]));
    for (const [d, c] of Object.entries(S.centang)) for (const [id, w] of Object.entries(c)) {
      const h = kenal[id]; if (!h || !Object.keys(w).length) continue;
      if (pribadi.has(id)) taruh(D, [`pribadi/${uid}/hari/${d}`, 'c', id], 1);
      else if (h.untuk !== 'bareng') { if (w[h.untuk]) taruh(hari(ORANG[h.untuk], d), ['done', id], 1); }
      else if (h.jenis === 'bad') taruh(hari('bareng', d), ['done', id], 1);
      else for (const s of SISI) if (w[s]) taruh(hari('bareng', d), ['oleh', id, s], 1);
    }
    for (const h of S.habit) if (h.untuk === 'bareng') for (const d of tglBeres(S, h, X)) taruh(hari('bareng', d), ['done', h.id], 1);
    for (const [d, l] of Object.entries(S.libur)) for (const w of SISI) if (l[w]) hari(ORANG[w], d).libur = 1;
    for (const [d, f] of Object.entries(S.fokus)) for (const [w, x] of Object.entries(f)) if (x.menit) Object.assign(hari(ORANG[w], d), { focus: x.menit, focusBy: x.per });
    for (const [w, c] of Object.entries(S.catatan)) for (const [k, n] of Object.entries(c)) D[`evals/${ORANG[w]}_${k}`] = { owner: ORANG[w], week: k, win: n.win, fix: n.fix, next: n.next };

    if (S.tanya) {
      B.tanya = { id: S.tanya.id, teks: S.tanya.teks };
      for (const w of SISI) if (S.tanya.jawab[w]) taruh(B, ['sudah', S.tanya.id, w], true);
      if (S.tanya.jawab[aku]) D[`jawab/tanya_${S.tanya.id}/isi/${aku}`] = { teks: S.tanya.jawab[aku] };
    }
    for (const { id, ...m } of S.momen) taruh(B, ['momen', id], m);
    if (S.janji) B.janji = { ...S.janji };
    for (const [b, j] of Object.entries(S.syukur)) for (const w of SISI) if (j[w]) { taruh(B, ['syukur', b, w], true); if (w === aku) D[`jawab/syukur_${b}/isi/${w}`] = { teks: j[w] }; }
    for (const [k, ev] of Object.entries(S.evaluasi)) {
      const E = `evaluasi/${k}`;
      if (ev.rekap) taruh(D, [E, 'rekap'], true);
      if (ev.ngobrol) taruh(D, [E, 'ngobrol'], ev.ngobrol);
      for (const w of SISI) if (ev[w]) taruh(D, [E, 'sudah', w], true);
      if (ev[aku] && !ev[aku].nunggu) {
        const { rasa, bantu, nasib = {} } = ev[aku], umum = {};
        for (const [id, n] of Object.entries(nasib)) if (pribadi.has(id)) taruh(R, ['nasib', k, id], n); else umum[id] = n;
        D[`jawab/evaluasi_${k}/isi/${aku}`] = { rasa, bantu, nasib: umum };
      }
    }
    return D;
  };

  // dok: { aspek, items, arsip, goals, days, evals, bersama, evaluasi, aku, pribadi, hariku }, jawab: { alamat: isi }
  const dariDok = (dok, jawab, { aku }) => {
    const B = dok.bersama || {}, R = dok.pribadi || {}, daftar = Array.isArray(dok.aspek) && dok.aspek.length ? dok.aspek : null, aspek = (daftar || aspekBawaan).map(a => ({ ...a }));
    const urutan = Object.fromEntries(aspek.map((a, i) => [a.id, i])), emoji = Object.fromEntries(aspek.map(a => [a.id, a.emoji]));
    const S = { v: 1, orang: Object.fromEntries(SISI.map(w => [w, { nama: w === 'a' ? 'Bale' : 'Salsa', gaya: I.gayaSah(w === aku ? dok.aku?.gaya : 'pagi'), jam: '20:30' }])), aspek, aspekAda: !!daftar, visi: [], tanya: null, habit: [], buruk: [], centang: {}, libur: {}, evaluasi: {}, momen: [], janji: null, syukur: {}, tujuan: { a: {}, b: {} }, fokus: {}, catatan: { a: {}, b: {}, bareng: {} }, contoh: false };

    for (const [id, g] of Object.entries(dok.goals).sort(([x], [y]) => (x < y ? -1 : 1))) {
      const w = DARI[g.owner] || DARI[id.split('_')[0]], a = g.aspect || id.split('_')[1], mau = teks(g.want), kini = teks(g.now); if (!w || !a) continue;
      if (w !== 'bareng') { S.tujuan[w][a] = { kini, mau }; continue; }
      if (mau.trim()) S.visi.push({ id, teks: mau, kini, aspek: a, cek: { ...g.cek }, tonggak: Object.entries(g.tonggak || {}).filter(([, t]) => t?.teks).sort(([x, p], [y, q]) => (p.no ?? 0) - (q.no ?? 0) || (x < y ? -1 : 1)).map(([tid, t]) => ({ id: tid, teks: t.teks, ok: !!t.ok, ...(t.ok && t.tgl && { tgl: t.tgl }) })) });
    }
    S.visi.sort((x, y) => (urutan[x.aspek] ?? 99) - (urutan[y.aspek] ?? 99) || (x.id < y.id ? -1 : 1));
    const visiAspek = Object.fromEntries([...S.visi].reverse().map(v => [v.aspek, v.id]));
    const masuk = (id, it, pribadi) => {
      const untuk = pribadi ? aku : DARI[it.owner]; if (!untuk || !teks(it.title)) return;
      const h = { id, untuk, teks: it.title, jenis: it.type || 'step', aspek: it.aspect || '', emoji: it.emoji || emoji[it.aspect] || '🌱', visi: visiAspek[it.aspect] || '', pribadi, mulai: it.created || '2000-01-01', urut: it.order || 0, freq: ['w', 'm'].includes(it.freq) ? it.freq : 'd', ...(jamOk(it.jam) && { jam: it.jam }), ...(it.selesai && { selesai: it.selesai }), ...(RAHASIA.includes(it.aspect) && { rahasia: true }) };
      (h.jenis === 'bad' ? S.buruk : S.habit).push(h);
    };
    for (const [id, it] of Object.entries(dok.arsip)) if (!dok.items[id]) masuk(id, it, false);
    for (const [id, it] of Object.entries(dok.items)) masuk(id, it, false);
    for (const [id, it] of Object.entries(R.habit || {})) masuk(id, it, true);
    // Yang ada jamnya duluan, urut jam. Sisanya urut aspek.
    const susun = (x, y) => (x.jam || '99').localeCompare(y.jam || '99') || (urutan[x.aspek] ?? 99) - (urutan[y.aspek] ?? 99) || x.urut - y.urut || (x.id < y.id ? -1 : 1);
    S.habit.sort(susun); S.buruk.sort(susun);

    const kenal = Object.fromEntries([...S.habit, ...S.buruk].map(h => [h.id, h]));
    for (const [id, h] of Object.entries(dok.days)) {
      const w = DARI[h.owner] || DARI[id.split('_')[0]], d = h.date || id.split('_')[1]; if (!w || !/^\d{4}-\d\d-\d\d$/.test(d || '')) continue;
      for (const i of Object.keys(h.done || {})) {
        const x = kenal[i]; if (!x || x.pribadi) continue;
        if (w !== 'bareng') { if (x.untuk === w) taruh(S.centang, [d, i, w], 1); }
        else if (x.untuk === 'bareng' && !h.oleh?.[i]) SISI.forEach(s => taruh(S.centang, [d, i, s], 1)); // Centang bareng dari aplikasi lama: dianggap dua-duanya.
      }
      if (w === 'bareng') for (const [i, o] of Object.entries(h.oleh || {})) if (kenal[i]?.untuk === 'bareng') for (const s of SISI) if (o?.[s]) taruh(S.centang, [d, i, s], 1);
      if (h.libur && w !== 'bareng') taruh(S.libur, [d, w], 1);
      if (Number(h.focus)) taruh(S.fokus, [d, w], { menit: Number(h.focus), per: { ...h.focusBy } });
    }
    for (const [d, h] of Object.entries(dok.hariku || {})) for (const i of Object.keys(h.c || {})) if (kenal[i]?.pribadi) taruh(S.centang, [d, i, aku], 1);
    for (const [id, n] of Object.entries(dok.evals)) { const w = DARI[n.owner] || DARI[id.split('_')[0]], k = n.week || id.split('_')[1]; if (w && k) S.catatan[w][k] = { win: teks(n.win), fix: teks(n.fix), next: teks(n.next) }; }

    if (B.tanya?.id) {
      const q = B.tanya; S.tanya = { id: q.id, teks: q.teks, jawab: {} };
      for (const w of SISI) { const j = jawab[`jawab/tanya_${q.id}/isi/${w}`]?.teks; if (j || B.sudah?.[q.id]?.[w]) S.tanya.jawab[w] = j || '…'; }
    }
    S.momen = Object.entries(B.momen || {}).filter(([, m]) => m.teks && m.tgl).sort(([x], [y]) => (x < y ? -1 : 1)).map(([id, m]) => ({ id, teks: m.teks, tgl: m.tgl, ...(m.era && { era: m.era }) }));
    if (B.janji?.tgl && B.janji.teks && B.janji.jam) S.janji = { teks: B.janji.teks, tgl: B.janji.tgl, jam: B.janji.jam };
    for (const [b, s] of Object.entries(B.syukur || {})) for (const w of SISI) { const j = jawab[`jawab/syukur_${b}/isi/${w}`]?.teks; if (s[w] || j) taruh(S.syukur, [b, w], j || '…'); }
    for (const [k, e] of Object.entries(dok.evaluasi || {})) {
      const ev = (S.evaluasi[k] = {});
      if (e.rekap) ev.rekap = true;
      if (e.ngobrol) ev.ngobrol = { selesai: !!e.ngobrol.selesai, catatan: [...(e.ngobrol.catatan || [])] };
      for (const w of SISI) if (e.sudah?.[w]) {
        const j = jawab[`jawab/evaluasi_${k}/isi/${w}`];
        ev[w] = j ? { rasa: j.rasa, bantu: [...(j.bantu || [])], nasib: { ...j.nasib, ...(w === aku ? R.nasib?.[k] : null) } } : { rasa: '…', bantu: [], nasib: {}, nunggu: true };
      }
    }
    return S;
  };

  // Selisihnya pakai PETA.beda, ditambah tiga penjagaan khusus data ini.
  const beda = (lama, baru) => {
    const ops = P.beda(lama, baru).map(o => {
      // Satu habit atau tujuan yang hilang utuh: dokumennya dihapus beneran, biar jembatan kalender nggak nemu sisa kosong.
      if (!baru[o.alamat] && /^(items|arsip|goals)\/[^/]+$|^jawab\//.test(o.alamat)) return { alamat: o.alamat, hapus: true };
      if (/^(days|evals)\//.test(o.alamat)) o.hilang = o.hilang.filter(j => !['owner', 'date', 'week'].includes(j[0]));
      // Centang bareng dari aplikasi lama belum nyatet siapa. Begitu disentuh, catetannya ditulis lengkap.
      if (o.alamat.startsWith('days/bareng_')) {
        const kena = new Set([...o.isi.map(([j]) => j), ...o.hilang].filter(j => ['oleh', 'done'].includes(j[0])).map(j => j[1])), udah = new Set(o.isi.map(([j]) => JSON.stringify(j)));
        for (const id of kena) for (const w of SISI) if (baru[o.alamat]?.oleh?.[id]?.[w] && !udah.has(JSON.stringify(['oleh', id, w]))) o.isi.push([['oleh', id, w], 1]);
        for (const d of ['owner', 'date']) if (baru[o.alamat] && !udah.has(JSON.stringify([d]))) o.isi.push([[d], baru[o.alamat][d]]);
      }
      return o;
    });
    // Pertanyaan ditutup atau diganti: jawaban dua-duanya dibuang.
    const q = lama['bersama/isi']?.tanya?.id;
    if (q && baru['bersama/isi']?.tanya?.id !== q) for (const w of SISI) { const alamat = `jawab/tanya_${q}/isi/${w}`; if (!ops.some(o => o.alamat === alamat)) ops.push({ alamat, hapus: true }); }
    return ops.filter(o => o.hapus || o.isi.length || o.hilang.length);
  };

  return { keDok, dariDok, beda, taruh, tglBeres, RAHASIA, ORANG, aspekBawaan, jamOk };
})();
if (typeof module !== 'undefined') module.exports = PETA_BERDUA;
