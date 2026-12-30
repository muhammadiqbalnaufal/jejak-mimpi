// Hitungan dan aturan aplikasi. Nggak nyentuh layar, jadi bisa dites sendiri.
const INTI = (() => {
  const I = typeof ISI !== 'undefined' ? ISI : require('./isi.js');
  const pad = n => String(n).padStart(2, '0');
  const kunci = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const tgl = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const geser = (k, n) => { const d = tgl(k); d.setDate(d.getDate() + n); return kunci(d); };
  const senin = k => geser(k, -((tgl(k).getDay() + 6) % 7));
  const pekan = k => Array.from({ length: 7 }, (_, i) => geser(senin(k), i));
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const namaHari = k => HARI[tgl(k).getDay()];
  const tanggal = k => `${tgl(k).getDate()} ${BULAN[tgl(k).getMonth()]}`;
  const rentang = k => {
    const p = pekan(k), a = tgl(p[0]), b = tgl(p[6]);
    return a.getMonth() === b.getMonth() ? `${a.getDate()} sampai ${tanggal(p[6])}` : `${tanggal(p[0])} sampai ${tanggal(p[6])}`;
  };
  const BULAN_PENUH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const namaBulan = b => `${BULAN_PENUH[+b.slice(5, 7) - 1]} ${b.slice(0, 4)}`;
  const tanggalTahun = k => `${tanggal(k)} ${k.slice(0, 4)}`;
  const tanggalSah = k => /^\d{4}-\d\d-\d\d$/.test(k || '') && kunci(tgl(k)) === k;
  // Jarak dua tanggal dalam kata-kata: 12 hari, 4 bulan, 1 tahun 3 bulan.
  const lama = (dari, sampai) => {
    const a = tgl(dari), b = tgl(sampai), bln = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
    if (bln < 1) return `${Math.round((b - a) / 864e5)} hari`;
    return [bln >= 12 && `${Math.floor(bln / 12)} tahun`, bln % 12 && `${bln % 12} bulan`].filter(Boolean).join(' ');
  };
  const lain = w => (w === 'a' ? 'b' : 'a');
  let urut = 0;
  // Urutan id = urutan dibuat, dipakai buat ngurutin isi yang disimpan online.
  const idBaru = p => `${p}${Date.now().toString(36)}${(urut++ % 46656).toString(36).padStart(3, '0')}`;

  // Senin dan Selasa masih boleh ngevaluasi pekan kemarin.
  const pekanEvaluasi = hariIni => {
    const h = tgl(hariIni).getDay();
    return h === 1 || h === 2 ? geser(senin(hariIni), -7) : senin(hariIni);
  };

  const kosong = () => ({
    v: 1, orang: { a: { nama: '', gaya: 'pagi', jam: '20:30' }, b: { nama: '', gaya: 'pagi', jam: '20:30' } },
    visi: [], tanya: null, habit: [], centang: {}, libur: {}, evaluasi: {}, momen: [], janji: null, syukur: {}, contoh: false
  });

  const aktif = (h, k) => h.mulai <= k && (!h.selesai || k < h.selesai);
  // Habit berkala: freq 'w' cukup sekali sepekan, 'm' sekali sebulan. Tanpa freq artinya tiap hari.
  const berkala = h => h.freq === 'w' || h.freq === 'm';
  const habitSendiri = (s, w, k) => s.habit.filter(h => h.untuk === w && !berkala(h) && aktif(h, k));
  const habitBareng = (s, k) => s.habit.filter(h => h.untuk === 'bareng' && !berkala(h) && aktif(h, k));
  const habitBerkala = (s, untuk, k) => s.habit.filter(h => h.untuk === untuk && berkala(h) && aktif(h, k));
  const sebulan = k => { const d = tgl(k), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return Array.from({ length: n }, (_, i) => `${k.slice(0, 7)}-${pad(i + 1)}`); };
  const masa = (h, k) => (h.freq === 'w' ? pekan(k) : h.freq === 'm' ? sebulan(k) : [k]);
  // Tanggal habit ini dicentang w di masa yang sama dengan k. Kosong kalau belum.
  const tglCentang = (s, h, w, k, sampai = '9999') => masa(h, k).find(d => d <= sampai && dicentang(s, h.id, d, w)) || '';
  const siapa = h => (h.untuk === 'bareng' ? ['a', 'b'] : [h.untuk]);
  const dicentang = (s, id, k, w) => !!(s.centang[k] && s.centang[k][id] && s.centang[k][id][w]);
  const lagiLibur = (s, k, w) => !!(s.libur[k] && s.libur[k][w]);
  const bersama = (s, id, k) => dicentang(s, id, k, 'a') && dicentang(s, id, k, 'b');

  // Berapa yang beres hari itu. Isian pribadi nggak ikut kehitung kalau yang lihat pasangannya.
  const hitungHari = (s, w, k, yangLihat = w) => {
    const punya = [...habitSendiri(s, w, k).filter(h => yangLihat === w || !h.pribadi), ...habitBareng(s, k)];
    return { beres: punya.filter(h => dicentang(s, h.id, k, w)).length, total: punya.length };
  };
  const hitungBareng = (s, k) => {
    const b = habitBareng(s, k);
    return { beres: b.filter(h => bersama(s, h.id, k)).length, total: b.length };
  };

  // Hari yang libur nggak masuk hitungan.
  const statPekan = (s, h, k, hariIni) => {
    if (berkala(h)) {
      const p = pekan(k), sampai = p[6] < hariIni ? p[6] : hariIni;
      return { beres: siapa(h).every(w => tglCentang(s, h, w, h.freq === 'm' ? p[6] : k, sampai)) ? 1 : 0, target: 1 };
    }
    let beres = 0, target = 0;
    for (const d of pekan(k)) {
      if (d > hariIni || !aktif(h, d)) continue;
      const ok = siapa(h).every(w => dicentang(s, h.id, d, w));
      if (ok) beres++;
      if (ok || !siapa(h).some(w => lagiLibur(s, d, w))) target++;
    }
    return { beres, target };
  };
  const hariBareng = (s, k, hariIni) => pekan(k).filter(d => d <= hariIni && habitBareng(s, d).some(h => bersama(s, h.id, d))).length;
  const habitPekan = (s, k, hariIni) => s.habit.filter(h => pekan(k).some(d => d <= hariIni && aktif(h, d)));

  const statTeks = (h, x) => (berkala(h) ? `${x.beres ? 'udah' : 'belum'} ${h.freq === 'w' ? 'pekan' : 'bulan'} ini` : `${x.beres} dari ${x.target} hari`);

  const ubahCentang = (s, id, k, w) => {
    // Yang berkala: kalau di pekan atau bulan itu udah dicentang, ketukannya ngelepas centang yang itu.
    const h = s.habit.find(x => x.id === id), lama = h && berkala(h) && tglCentang(s, h, w, k);
    if (lama) { delete s.centang[lama][id][w]; return; }
    const c = ((s.centang[k] ??= {})[id] ??= {});
    if (c[w]) delete c[w]; else c[w] = 1;
  };
  const ubahLibur = (s, k, w) => {
    const l = (s.libur[k] ??= {});
    if (l[w]) delete l[w]; else l[w] = 1;
  };

  const sisa = (s, untuk, k) => untuk === 'bareng' ? I.MAKS.bareng - habitBareng(s, k).length : I.MAKS.sendiri - habitSendiri(s, untuk, k).length;
  const tambahHabit = (s, d, k) => {
    if (!d.teks.trim()) return { gagal: 'Habitnya diisi dulu.' };
    if (sisa(s, d.untuk, k) <= 0) return { gagal: d.untuk === 'bareng' ? `Habit bareng maksimal ${I.MAKS.bareng}. Hapus satu dulu.` : `Habit sendiri maksimal ${I.MAKS.sendiri}. Hapus satu dulu.` };
    const h = { id: idBaru('h'), untuk: d.untuk, teks: d.teks.trim(), emoji: d.emoji || '🌱', visi: d.visi || '', pribadi: d.untuk !== 'bareng' && !!d.pribadi, mulai: k };
    I.lengkapi?.habit(s, h, d);
    s.habit.push(h);
    return { habit: h };
  };
  // Dihapus dari hari ini ke depan, catatan lamanya tetap ada.
  const hapusHabit = (s, id, k) => {
    const h = s.habit.find(x => x.id === id);
    if (!h) return;
    if (h.mulai >= k) s.habit = s.habit.filter(x => x.id !== id); else h.selesai = k;
  };

  const tambahVisi = (s, teks, tonggak, lain = {}) => {
    if (!teks.trim()) return { gagal: 'Visinya diisi dulu.' };
    if (s.visi.length >= I.MAKS.visi) return { gagal: `Visi maksimal ${I.MAKS.visi}, biar fokus.` };
    const v = { id: idBaru('v'), teks: teks.trim(), tonggak: tonggak.map(t => t.trim()).filter(Boolean).slice(0, I.MAKS.tonggak).map(t => ({ id: idBaru('t'), teks: t, ok: false })), cek: {} };
    I.lengkapi?.visi(s, v, lain);
    s.visi.push(v);
    return { visi: v };
  };

  const ubahTonggak = (t, k) => { t.ok = !t.ok; if (t.ok) t.tgl = k; else delete t.tgl; };
  // Visinya dihapus, tapi tonggak yang udah kecapai tetap jadi cerita di linimasa.
  const hapusVisi = (s, id) => {
    const v = s.visi.find(x => x.id === id);
    if (!v) return 0;
    const jadi = v.tonggak.filter(t => t.ok && t.tgl).map(t => ({ id: t.id, teks: t.teks, tgl: t.tgl }));
    s.momen.push(...jadi); s.visi = s.visi.filter(x => x.id !== id);
    for (const h of s.habit) if (h.visi === id) h.visi = '';
    return jadi.length;
  };

  // ---------- Linimasa ----------
  // Satu jenis catatan: momen. Momen yang punya nama era jadi awal era baru.
  const simpanMomen = (s, d, k) => {
    const teks = (d.teks || '').trim(), era = d.era ? (d.nama || '').trim() : '';
    if (!teks) return { gagal: 'Tulis dulu apa yang terjadi.' };
    if (!tanggalSah(d.tgl) || d.tgl < '1950-01-01') return { gagal: 'Tanggalnya diisi dulu.' };
    if (d.tgl > k) return { gagal: 'Tanggalnya belum lewat. Linimasa buat yang udah kejadian.' };
    if (d.era && !era) return { gagal: 'Kasih nama eranya dulu.' };
    const isi = { teks, tgl: d.tgl, ...(era && { era }) }, i = d.id ? s.momen.findIndex(m => m.id === d.id) : -1;
    if (i >= 0) s.momen[i] = { id: d.id, ...isi };
    else if (s.momen.length >= I.MAKS.momen) return { gagal: `Momen maksimal ${I.MAKS.momen}. Hapus satu dulu.` };
    else s.momen.push({ id: idBaru('m'), ...isi });
    return { momen: isi };
  };
  // Era paling baru di atas. Tonggak yang kecapai masuk sendiri, pekan yang dievaluasi kehitung per era.
  const linimasa = s => {
    const semua = [...s.momen.map(m => ({ ...m, jenis: 'momen' })),
      ...s.visi.flatMap(v => v.tonggak.filter(t => t.ok).map(t => ({ jenis: 'tonggak', id: t.id, visi: v.id, ket: v.teks, teks: t.teks, tgl: t.tgl || '' })))];
    const isi = semua.filter(x => x.tgl).sort((x, y) => (x.tgl < y.tgl ? -1 : x.tgl > y.tgl ? 1 : !!y.era - !!x.era || (x.id < y.id ? -1 : 1)));
    const era = [], bernama = isi.some(x => x.era), beres = pekanBeres(s).map(k => geser(k, 6));
    for (const x of isi) {
      if (x.era || !era.length) era.push({ id: x.era ? x.id : 'awal', nama: x.era || (bernama ? 'Sebelum itu' : ''), mulai: x.era ? x.tgl : '', isi: [] });
      era.at(-1).isi.unshift(x);
    }
    era.forEach((e, i) => { e.akhir = era[i + 1]?.mulai || ''; e.pekan = beres.filter(a => a >= e.mulai && (!e.akhir || a < e.akhir)).length; });
    return { era: era.reverse(), belum: semua.filter(x => !x.tgl), jumlah: semua.length };
  };

  const pasangPaket = (s, paket, pilih, w, k) => {
    let visi = '', masuk = 0, penuh = 0;
    if (pilih.visi && s.visi.length < I.MAKS.visi) visi = tambahVisi(s, paket.visi, paket.tonggak, paket).visi.id;
    paket.habit.forEach((h, i) => {
      if (!pilih.habit.includes(i)) return;
      const r = tambahHabit(s, { aspek: paket.aspek, ...h, untuk: h.untuk === 'bareng' ? 'bareng' : w, visi }, k);
      if (r.habit) masuk++; else penuh++;
    });
    return { visi: !!visi, masuk, penuh };
  };

  // Jawaban kilat baru kebuka kalau dua-duanya udah isi.
  const terbuka = ev => !!(ev && ev.a && ev.b);
  const beresEvaluasi = ev => !!(ev && (terbuka(ev) || ev.ngobrol?.selesai || ev.rekap || ev.lama));
  const caraEvaluasi = ev => (ev?.ngobrol?.selesai ? 'Ngobrol' : terbuka(ev) ? 'Kilat' : ev?.rekap ? 'Rekap' : ev?.lama || '');
  const pekanBeres = s => Object.keys(s.evaluasi).filter(k => beresEvaluasi(s.evaluasi[k])).sort();
  const kartuPekan = k => {
    const n = Math.round((tgl(senin(k)) - tgl('2026-01-05')) / 6048e5);
    return I.KARTU.map(p => p[((n % p.length) + p.length) % p.length]);
  };

  // Teks buat ditempel ke WhatsApp. Isian pribadi nggak pernah ikut.
  const teksRekap = (s, k, hariIni) => {
    const ev = s.evaluasi[k] || {}, b = [`*Rekap pekan ${rentang(k)}*`];
    const hs = habitPekan(s, k, hariIni).filter(h => !h.pribadi && !h.rahasia);
    const baris = h => `- ${h.teks}: ${statTeks(h, statPekan(s, h, k, hariIni))}`;
    for (const [w, judul] of [['bareng', 'Bareng'], ['a', s.orang.a.nama], ['b', s.orang.b.nama]]) {
      const g = hs.filter(h => h.untuk === w);
      if (g.length) b.push('', `${judul}:`, ...g.map(baris));
    }
    if (terbuka(ev)) {
      b.push('', 'Evaluasi:');
      for (const w of ['a', 'b']) b.push(`- ${s.orang[w].nama}: pekannya ${ev[w].rasa}${ev[w].bantu.length ? `, butuh ${ev[w].bantu.join(', ').toLowerCase()}` : ''}`);
    }
    return b.join('\n');
  };

  const icsTeks = t => t.replace(/([\\,;])/g, '\\$1').replace(/\s+/g, ' ');
  // aturan kosong = sekali aja. durasi dalam menit, ingatkan = berapa menit sebelumnya.
  const ics = (judul, k, jam, aturan = '', durasi = 15, ingatkan = 0) => {
    const [h, m] = jam.split(':').map(Number), a = k.replace(/-/g, '');
    const selesai = new Date(2000, 0, 1, h, m + durasi);
    const akhir = selesai.getDate() === 1 ? `${a}T${pad(selesai.getHours())}${pad(selesai.getMinutes())}00` : `${geser(k, 1).replace(/-/g, '')}T${pad(selesai.getHours())}${pad(selesai.getMinutes())}00`;
    const mulai = `${a}T${pad(h)}${pad(m)}00`;
    return {
      mulai, akhir,
      teks: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//era-of-us//ID', 'BEGIN:VEVENT', `UID:${aturan.replace(/\W/g, '') || `berdua${pad(h)}${pad(m)}`}-${a}@era-of-us`, `DTSTAMP:${a}T000000Z`, `DTSTART:${mulai}`, `DTEND:${akhir}`, ...(aturan ? [`RRULE:${aturan}`] : []), `SUMMARY:${icsTeks(judul)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsTeks(judul)}`, `TRIGGER:${ingatkan ? '-' : ''}PT${ingatkan}M`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
    };
  };

  // Data contoh, orang dan isinya karangan. Tanggalnya ngikut hari ini.
  const contoh = hariIni => {
    const s = kosong(), awal = geser(senin(hariIni), -28);
    s.contoh = true;
    s.orang.a = { nama: 'Raka', gaya: 'pagi', jam: '20:30' };
    s.orang.b = { nama: 'Nisa', gaya: 'senja', jam: '20:30' };
    s.visi = [
      { id: 'v1', teks: 'Rutin ngaji bareng', cek: {}, tonggak: [{ id: 't1', teks: 'Khatam satu juz bareng', ok: true, tgl: geser(awal, 9) }, { id: 't2', teks: 'Sebulan ikut kajian tiap pekan', ok: false }, { id: 't3', teks: 'Khatam Al-Qur’an berdua', ok: false }] },
      { id: 'v2', teks: 'Punya dana darurat', cek: {}, tonggak: [{ id: 't4', teks: 'Catat belanja sebulan penuh', ok: true, tgl: geser(awal, 5) }, { id: 't5', teks: 'Sisihin tiap gajian', ok: true, tgl: geser(awal, 20) }, { id: 't6', teks: 'Cukup buat tiga bulan', ok: false }] }
    ];
    const H = (id, untuk, teks, emoji, visi, pribadi = false) => ({ id, untuk, teks, emoji, visi, pribadi, mulai: awal });
    s.habit = [
      H('h1', 'a', 'Subuh di masjid', '🌅', 'v1'), H('h2', 'a', 'Tilawah 1 halaman', '📖', 'v1'), H('h3', 'a', 'Olahraga 15 menit', '🏃', ''), H('h4', 'a', 'Nulis jurnal 5 menit', '📝', '', true),
      H('h5', 'b', 'Dhuha', '🌅', 'v1'), H('h6', 'b', 'Catat belanja harian', '💰', 'v2'), H('h7', 'b', 'Minum air 8 gelas', '💧', ''), H('h8', 'b', 'Tidur sebelum jam 10', '😴', '', true),
      H('h9', 'bareng', 'Dzikir petang', '🤲', 'v1'), H('h10', 'bareng', 'Makan malam tanpa HP', '🍽️', '')
    ];
    const acak = t => { let n = 2166136261; for (const c of t) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return ((n >>> 0) % 1000) / 1000; };
    for (let d = awal; d < hariIni; d = geser(d, 1)) {
      for (const h of s.habit) for (const w of h.untuk === 'bareng' ? ['a', 'b'] : [h.untuk]) {
        if (acak(d + h.id + (h.untuk === 'bareng' && acak(d + h.id) < 0.7 ? '' : w)) < 0.76) ((s.centang[d] ??= {})[h.id] ??= {})[w] = 1;
      }
    }
    s.centang[hariIni] = { h1: { a: 1 }, h2: { a: 1 }, h5: { b: 1 }, h6: { b: 1 }, h9: { b: 1 }, h10: { a: 1, b: 1 } };
    const pk = pekanEvaluasi(hariIni), lib = geser(pk, 2);
    s.libur[lib] = { b: 1 };
    const K = (rasa, bantu, nasib = {}) => ({ rasa, bantu, nasib });
    s.evaluasi[geser(pk, -21)] = { a: K('berat', ['Didengerin']), b: K('biasa', ['Waktu berdua']) };
    s.evaluasi[geser(pk, -14)] = { ngobrol: { selesai: true, catatan: ['Bisa pulang bareng tiga kali', '', '', 'Tukar jadwal nyuci', ''] } };
    s.evaluasi[geser(pk, -7)] = { a: K('biasa', ['Didoain']), b: K('ringan', ['Dibantu kerjaan rumah']) };
    s.evaluasi[pk] = { b: K('biasa', ['Dibantu kerjaan rumah', 'Didengerin'], { h7: 'kecil' }) };
    s.tanya = { id: 'q1', teks: I.TANYA[0], jawab: { b: 'Rumah yang tenang, ada pojok baca, dan kita masih sering masak berdua.' } };
    s.momen = [
      { id: 'm1', teks: 'Nikah', tgl: geser(awal, -430), era: 'Era pengantin baru' },
      { id: 'm2', teks: 'Liburan berdua pertama ke Jogja', tgl: geser(awal, -210) },
      { id: 'm3', teks: 'Pindah ke kontrakan sendiri', tgl: geser(awal, -75), era: 'Era rumah pertama' }
    ];
    s.janji = { teks: 'Jalan pagi', tgl: geser(hariIni, 2), jam: '06:30' };
    const bln = hariIni.slice(0, 7);
    s.syukur = {
      [geser(`${bln}-01`, -1).slice(0, 7)]: { a: 'Kamu sabar banget waktu aku lembur terus.', b: 'Kamu selalu nyempetin nganter, padahal capek.' },
      [bln]: { b: 'Kamu masakin sahur pas aku lagi nggak enak badan.' }
    };
    return s;
  };

  return { berkala, habitBerkala, sebulan, masa, tglCentang, statTeks, namaBulan, tanggalTahun, tanggalSah, lama, ubahTonggak, hapusVisi, simpanMomen, linimasa, kunci, tgl, geser, senin, pekan, namaHari, tanggal, rentang, lain, idBaru, pekanEvaluasi, kosong, aktif, habitSendiri, habitBareng, dicentang, lagiLibur, bersama, hitungHari, hitungBareng, statPekan, hariBareng, habitPekan, ubahCentang, ubahLibur, sisa, tambahHabit, hapusHabit, tambahVisi, pasangPaket, terbuka, beresEvaluasi, caraEvaluasi, pekanBeres, kartuPekan, teksRekap, ics, contoh };
})();
if (typeof module !== 'undefined') module.exports = INTI;
