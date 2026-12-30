// Tambahan buat versi Bale dan Salsa. Dimuat sebelum app.js, dan app.js manggil bagian ini lewat window.TAMBAHAN.
// Isinya yang dari Jejak Mimpi dan nggak ada di Era of Us publik: aspek, tujuan, habit pekanan dan bulanan, jam per habit,
// habit yang mau ditinggalin, fokus, jejak 18 pekan, tren bulanan, catatan evaluasi, saran AI, cadangan.
{
  const PB = PETA_BERDUA, FREQ = { d: 'Tiap hari', w: '1x sepekan', m: '1x sebulan' };
  Object.assign(ISI.APP, { versi: 'berdua-1' });
  Object.assign(ISI.MAKS, { sendiri: 40, bareng: 20, visi: 12 });
  ISI.KUNCI = 'eou-berdua-contoh-v1'; ISI.cumaGoogle = true;
  ISI.PAKET[0].aspek = 'spirit'; ISI.PAKET[1].aspek = 'sosial';
  const WARNA = ['#1f9d6b', '#3a7bd5', '#e0a422', '#e2553f', '#0f7c73', '#d6457c', '#f08a3c', '#8a5cd1', '#2a9bb8', '#5b6b7a', '#9b7b3a', '#c0392b'];
  const adaAspek = (s, id) => s.aspek.find(a => a.id === id), aspekSah = (s, id) => (adaAspek(s, id) ? id : s.aspek[0].id);
  const visiAspek = (s, id) => s.visi.find(v => v.aspek === id)?.id || '';
  // Visi pertama di satu aspek pakai id lama (bareng_spirit), soalnya itu yang dibaca kalender. Yang berikutnya dikasih buntut.
  const idVisi = (s, a) => (s.visi.some(v => v.id === `bareng_${a}`) ? `bareng_${a}_${INTI.idBaru('v')}` : `bareng_${a}`);
  ISI.lengkapi = {
    habit: (s, h, d) => {
      h.aspek = aspekSah(s, d.aspek); h.freq = FREQ[d.freq] ? d.freq : 'd'; h.jenis = 'good'; h.urut = Date.now(); h.visi = visiAspek(s, h.aspek);
      if (!d.emoji || d.emoji === '🌱') h.emoji = adaAspek(s, h.aspek).emoji;
      if (PB.jamOk(d.jam)) h.jam = d.jam;
      if (PB.RAHASIA.includes(h.aspek)) h.rahasia = true;
    },
    visi: (s, v, d) => { v.aspek = aspekSah(s, d.aspek); v.kini = d.kini || ''; v.id = idVisi(s, v.aspek); }
  };

  window.TAMBAHAN = C => {
    const { X, IK, ui, $, esc, D, nama, dia, tamu, pemilik, hariIni, isian, gagal, tombolPilih, kabar } = C, S = () => C.S(), punya = () => ui.aku;
    const asp = id => adaAspek(S(), id) || { id, name: 'Lainnya', emoji: '•', color: '#5b6b7a' };
    const jamTeks = j => `jam ${j.replace(':', '.')}`, persen = (a, b) => (b ? Math.round(a / b * 100) : null), menit = m => (m >= 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit` : `${m} menit`);
    const bulat = a => `<span class="asp" style="--c:${esc(a.color)}" aria-hidden="true">${esc(a.emoji)}</span>`;
    const pilihAspek = (id, nilai) => `<label class="isian">Aspek<select id="${id}">${S().aspek.map(a => `<option value="${esc(a.id)}" ${D(id, nilai) === a.id ? 'selected' : ''}>${esc(`${a.emoji} ${a.name}`)}</option>`).join('')}</select></label>`;
    const wilayah = (id, label, nilai, attr = '') => `<label class="isian">${label}<textarea id="${id}" ${attr}>${esc(D(id, nilai))}</textarea></label>`;
    const aktifHabit = (w, k) => S().habit.filter(h => h.untuk === w && X.aktif(h, k) && (!h.pribadi || !tamu()));

    // ---------- Hari ini ----------
    const ketHabit = (h, k) => {
      const t = X.berkala(h) && X.tglCentang(S(), h, ui.aku, k);
      return [X.berkala(h) ? FREQ[h.freq] : '', esc(asp(h.aspek).name), h.jam ? jamTeks(h.jam) : '', t && t !== k ? `udah ${X.namaHari(t)}` : ''].filter(Boolean).join(' · ');
    };
    const hariBersih = h => { let n = 0, k = hariIni(); while (n < 400 && k >= h.mulai && !S().centang[k]?.[h.id]) { n++; k = X.geser(k, -1); } return n; };
    const burukKu = k => (tamu() ? [] : S().buruk.filter(h => (h.untuk === ui.aku || h.untuk === 'bareng') && X.aktif(h, k)));
    const hariBawah = k => {
      const berkala = ['bareng', ui.aku].flatMap(u => X.habitBerkala(S(), u, k)), buruk = burukKu(k), f = S().fokus[k]?.[ui.aku]?.menit || 0;
      return `${berkala.length ? `<section class="seksi"><h2>Pekanan dan bulanan</h2><ul class="daftar">${berkala.map(h => C.barisHabit(h, k)).join('')}</ul></section>` : ''}
      ${tamu() ? '' : `<section class="seksi"><div class="baris antara"><h2>Mau ditinggalin</h2><button class="tombol polos" id="tambah-buruk" data-k="burukBaru">Tambah</button></div>${buruk.length ? `<ul class="daftar">${buruk.map(h => { const on = !!S().centang[k]?.[h.id]; return `<li><button class="habit lepas" role="checkbox" aria-checked="${on}" id="lp-${h.id}" data-k="lepas" data-id="${h.id}"><span class="teks">${esc(h.teks)}<small>${on ? 'Kepleset hari itu' : `${hariBersih(h)} hari bersih`}</small></span><span class="kotakcek aku">${IK.tutup}</span></button><button class="ikon" id="ubah-${h.id}" data-k="ubahBuruk" data-id="${h.id}" aria-label="Ubah ${esc(h.teks)}">${IK.ubah}</button></li>`; }).join('')}</ul>` : '<p class="redup">Kebiasaan yang mau kamu kurangin. Cuma muncul di layarmu, nggak pernah ke kalender atau rekap.</p>'}</section>
      <section class="seksi"><div class="baris antara"><div><h2>Fokus</h2><p class="redup" id="fk-ket">${FOKUS.jalan ? `Lagi jalan, sisa ${jamFokus()}` : f ? `${menit(f)} ${k === hariIni() ? 'hari ini' : 'di hari itu'}` : 'Pasang timer, kerjain satu hal.'}</p></div><button class="tombol" id="fokus" data-k="fokus">${FOKUS.jalan ? 'Lihat' : 'Mulai'}</button></div></section>`}`;
    };

    // ---------- Fokus ----------
    const FOKUS = { menit: 25, sisa: 25 * 60, akhir: 0, jalan: false, aspek: '' }; let detak = 0, suara = null;
    const dua = n => String(n).padStart(2, '0'), jamFokus = () => `${dua(Math.floor(FOKUS.sisa / 60))}.${dua(FOKUS.sisa % 60)}`;
    const tunjuk = () => {
      if (FOKUS.jalan) { FOKUS.sisa = Math.max(0, Math.round((FOKUS.akhir - Date.now()) / 1000)); if (!FOKUS.sisa) return beresFokus(); }
      if ($('fk-jam')) { $('fk-jam').textContent = jamFokus(); $('fk-ring').style.setProperty('--p', 100 - FOKUS.sisa / (FOKUS.menit * 60) * 100); }
      if ($('fk-ket') && FOKUS.jalan) $('fk-ket').textContent = `Lagi jalan, sisa ${jamFokus()}`;
    };
    const beresFokus = () => {
      const w = pemilik(), k = hariIni(), f = ((S().fokus[k] ??= {})[w] ??= { menit: 0, per: {} }), a = FOKUS.aspek || 'bebas';
      f.menit += FOKUS.menit; f.per[a] = (Number(f.per[a]) || 0) + FOKUS.menit;
      clearInterval(detak); Object.assign(FOKUS, { jalan: false, sisa: FOKUS.menit * 60 });
      try { const o = suara.createOscillator(), g = suara.createGain(); o.connect(g); g.connect(suara.destination); o.frequency.value = 660; g.gain.setValueAtTime(.3, suara.currentTime); g.gain.exponentialRampToValueAtTime(.001, suara.currentTime + 1.2); o.start(); o.stop(suara.currentTime + 1.2); } catch {}
      C.ulang(); kabar(`Fokus ${FOKUS.menit} menit beres. Istirahat dulu ya.`);
    };

    // ---------- Tujuan per aspek ----------
    const statAspek = (w, pk) => {
      const o = {};
      for (const h of X.habitPekan(S(), pk, hariIni())) { if (h.untuk !== w || (h.pribadi && tamu())) continue; const x = X.statPekan(S(), h, pk, hariIni()), a = (o[h.aspek] ??= { beres: 0, target: 0 }); a.beres += x.beres; a.target += x.target; }
      return o;
    };
    const layarTujuan = () => {
      const st = statAspek(ui.aku, X.senin(hariIni())), k = hariIni();
      return `<section class="seksi"><p class="redup">Tujuan ${tamu() ? esc(nama(ui.aku)) : 'kamu sendiri'} di tiap aspek. Yang bareng ada di Visi.</p><ul class="daftar">${S().aspek.map(a => {
        const t = S().tujuan[ui.aku][a.id] || {}, n = aktifHabit(ui.aku, k).filter(h => h.aspek === a.id).length, p = persen(st[a.id]?.beres, st[a.id]?.target);
        return `<li><button class="habit" id="tj-${esc(a.id)}" data-k="tujuan" data-id="${esc(a.id)}">${bulat(a)}<span class="teks">${esc(a.name)}<small>${t.mau?.trim() ? esc(t.mau.length > 90 ? `${t.mau.slice(0, 88)}…` : t.mau) : 'Belum ada tujuan'}</small><small>${n} habit${p === null ? '' : ` · ${p}% pekan ini`}</small></span></button></li>`;
      }).join('')}</ul><button class="tombol" id="aspek-baru" data-k="aspek">Tambah aspek</button></section>`;
    };

    // ---------- Habit: isian tambahan dan jejak ----------
    const isianHabit = (h, l) => `${pilihAspek('h-aspek', h?.aspek || aspekSah(S(), l.aspek))}
      <label class="isian">Seberapa sering<select id="h-freq">${Object.entries(FREQ).map(([k, t]) => `<option value="${k}" ${D('h-freq', h?.freq || 'd') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="isian">Jam pengingat, boleh kosong<input type="time" id="h-jam" value="${esc(D('h-jam', h?.jam || ''))}"></label>
      <p class="redup">HP bunyi di jam itu kalau belum dicentang. Kalau kosong, diingetin jam 20.30. Yang "cuma aku" dan aspek Intimate Relationship nggak pernah masuk kalender.</p>`;
    const ambilHabit = () => {
      if (!$('h-aspek')) return {};
      const lama = ui.lembar?.id && S().habit.find(h => h.id === ui.lembar.id), aspek = $('h-aspek').value, jam = $('h-jam').value;
      return { aspek, freq: $('h-freq').value, jam: PB.jamOk(jam) ? jam : undefined, ...(lama && { visi: visiAspek(S(), aspek), rahasia: PB.RAHASIA.includes(aspek) || undefined, ...(lama.emoji === asp(lama.aspek).emoji && !ui.draf['h-emoji'] && { emoji: asp(aspek).emoji }) }) };
    };
    const beres = (h, k, w = ui.aku) => !!X.tglCentang(S(), h, w, k);
    const beruntun = h => {
      let n = 0, k = hariIni();
      if (h.jenis === 'bad') return [hariBersih(h), 'hari bersih'];
      const mundur = h.freq === 'w' ? d => X.geser(d, -7) : h.freq === 'm' ? d => X.geser(`${d.slice(0, 7)}-01`, -1) : d => X.geser(d, -1);
      if (!beres(h, k)) k = mundur(k);
      for (let i = 0; i < 400; i++) { if (beres(h, k)) n++; else if (!(!X.berkala(h) && X.lagiLibur(S(), k, ui.aku) && k >= h.mulai)) break; k = mundur(k); }
      return [n, `${h.freq === 'w' ? 'pekan' : h.freq === 'm' ? 'bulan' : 'hari'} beruntun`];
    };
    const jejakHabit = h => {
      const t = hariIni(), awal = X.geser(X.senin(t), -17 * 7), [n, satuan] = beruntun(h), buruk = h.jenis === 'bad'; let kotak = '';
      for (let i = 0; i < 126; i++) { const d = X.geser(awal, i), on = buruk ? !!S().centang[d]?.[h.id] : X.dicentang(S(), h.id, d, ui.aku), nanti = d > t; kotak += `<button id="kl-${d}" data-k="kotakLama" data-hari="${d}" class="${on ? (buruk ? 'lepas' : 'ok') : ''} ${d < h.mulai ? 'pra' : ''} ${d === t ? 'ini' : ''}" ${nanti ? 'disabled' : ''} aria-pressed="${on}" aria-label="${X.namaHari(d)} ${X.tanggal(d)}"></button>`; }
      return `<div class="kotak tumpuk"><div><h3>${n} ${satuan}</h3><p class="redup">18 pekan terakhir, Senin paling atas. Ketuk kotaknya buat ngisi hari yang kelewat.</p></div><div class="petak w${ui.aku}">${kotak}</div></div>`;
    };

    // ---------- Evaluasi ----------
    const catatanAda = n => n && (n.win || n.fix || n.next);
    const bacaCatatan = (judul, n) => (catatanAda(n) ? `<div class="kotak tumpuk"><h3>${judul}</h3>${[['Yang berhasil', n.win], ['Yang perlu dibenerin', n.fix], ['Fokus pekan depan', n.next]].filter(x => x[1]?.trim()).map(([j, t]) => `<p><span class="redup">${j}</span><br>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}</div>` : '');
    const tren = () => {
      const b = ui.bulanTren || hariIni().slice(0, 7), t = hariIni(), nilai = X.sebulan(`${b}-01`).map(d => { if (d > t) return null; const x = X.hitungHari(S(), ui.aku, d, pemilik()); return x.total && !X.lagiLibur(S(), d, ui.aku) ? Math.round(x.beres / x.total * 100) : null; }), ada = nilai.filter(x => x !== null);
      return `<section class="seksi"><div class="baris antara"><button class="ikon" id="tr-lalu" data-k="bulanTren" data-geser="-1" aria-label="Bulan sebelumnya">${IK.balik}</button><h2>${X.namaBulan(b)}</h2><button class="ikon maju" id="tr-depan" data-k="bulanTren" data-geser="1" ${b >= t.slice(0, 7) ? 'disabled' : ''} aria-label="Bulan berikutnya">${IK.balik}</button></div>
        <div class="tren w${ui.aku}" role="img" aria-label="Capaian harian ${X.namaBulan(b)}">${nilai.map((p, i) => `<i class="${p === null ? 'kosong' : ''} ${`${b}-${dua(i + 1)}` === t ? 'ini' : ''}" style="height:${p === null ? 3 : Math.max(p, 3)}%"></i>`).join('')}</div>
        <p class="redup">${ada.length ? `Rata-rata ${Math.round(ada.reduce((x, y) => x + y, 0) / ada.length)}% per hari.` : 'Belum ada yang kehitung di bulan ini.'}</p></section>`;
    };
    const evaluasi = pk => {
      const st = statAspek(ui.aku, pk), isi = S().aspek.filter(a => st[a.id]?.target), jml = Object.values(st).reduce((o, x) => ({ b: o.b + x.beres, t: o.t + x.target }), { b: 0, t: 0 });
      const lepas = tamu() ? [] : S().buruk.filter(h => h.untuk === ui.aku || h.untuk === 'bareng').map(h => [h, X.pekan(pk).filter(d => S().centang[d]?.[h.id]).length]).filter(x => x[1]);
      const fokus = X.pekan(pk).reduce((n, d) => n + (S().fokus[d]?.[ui.aku]?.menit || 0), 0), cat = S().catatan[ui.aku][pk], catB = S().catatan.bareng[pk];
      return `<section class="seksi"><div class="baris antara"><h2>Per aspek</h2>${jml.t ? `<b>${persen(jml.b, jml.t)}%</b>` : ''}</div>${isi.length ? isi.map(a => { const p = persen(st[a.id].beres, st[a.id].target); return `<div class="aspekbar" style="--c:${esc(a.color)}"><p><span>${esc(`${a.emoji} ${a.name}`)}</span><span>${p}%</span></p><div><i style="width:${p}%"></i></div></div>`; }).join('') : '<p class="redup">Belum ada habit yang kehitung pekan ini.</p>'}
          ${fokus ? `<p class="redup">Fokus ${menit(fokus)}.</p>` : ''}${lepas.length ? `<p class="redup">Kepleset: ${lepas.map(([h, n]) => `${esc(h.teks)} ${n}x`).join(', ')}.</p>` : ''}</section>
        <section class="seksi"><h2>Catatan pekan ini</h2>${bacaCatatan(tamu() ? esc(nama(ui.aku)) : 'Punyaku', cat)}${bacaCatatan('Bareng', catB)}${catatanAda(cat) || catatanAda(catB) ? '' : '<p class="redup">Apa yang berhasil, apa yang perlu dibenerin, terus fokus pekan depan.</p>'}<button class="tombol" id="catatan" data-k="catatan">${catatanAda(cat) ? 'Ubah catatan' : 'Tulis catatan'}</button><button class="tombol polos" id="laporan" data-k="laporan">Laporan siap salin</button></section>${tren()}`;
    };
    const teksLaporan = pk => {
      // Aspek rahasia dan habit yang mau ditinggalin nggak pernah ikut, soalnya teks ini buat ditempel ke luar.
      const st = statAspek(ui.aku, pk), n = S().catatan[ui.aku][pk] || {}, b = [`*Evaluasi pekanan ${nama(ui.aku)}*`, X.rentang(pk), ''], fokus = X.pekan(pk).reduce((x, d) => x + (S().fokus[d]?.[ui.aku]?.menit || 0), 0);
      for (const a of S().aspek) if (st[a.id]?.target && !PB.RAHASIA.includes(a.id)) b.push(`${a.emoji} ${a.name}: ${persen(st[a.id].beres, st[a.id].target)}% (${st[a.id].beres}/${st[a.id].target})`);
      if (fokus) b.push('', `Fokus: ${menit(fokus)}`);
      for (const [j, t] of [['Yang berhasil', n.win], ['Yang perlu dibenerin', n.fix], ['Fokus pekan depan', n.next]]) if (t?.trim()) b.push('', `${j}:`, t.trim());
      return b.join('\n');
    };

    // ---------- Pengaturan ----------
    const layarAtur = () => {
      if (tamu()) return `<section class="seksi"><h2>Lagi lihat punya ${esc(nama(ui.aku))}</h2><p class="redup">Pengaturannya dibuka dari HP masing-masing.</p><button class="tombol utama" id="atur-balik" data-k="lihatPasangan">Balik ke punyaku</button></section>`;
      const a = C.akun(), p = esc(nama(dia()));
      return `<div class="kolom"><div>
        <section class="seksi"><h2>Gaya</h2><p class="redup">Cuma ganti punyamu. ${p} bisa pilih sendiri.</p>${C.pilihGaya()}</section>
        <section class="seksi"><h2>Pengingat</h2><p class="redup">Udah jalan sendiri lewat Google Kalender, jadi nggak perlu dipasang lagi. Jamnya diatur di tiap habit. Yang jamnya kosong diingetin jam 20.30.</p></section>
        <section class="seksi"><h2>Punya ${p}</h2><p class="redup">Kalian saling bisa lihat dan ngisi, kayak di Jejak Mimpi. Yang ditandai "cuma aku" nggak kelihatan.</p><button class="tombol" id="lihat-dia" data-k="lihatPasangan">Buka punya ${p}</button></section></div>
      <div><section class="seksi"><h2>Paket siap pakai</h2>${C.daftarPaket()}</section>
        ${C.awan() ? `<section class="seksi"><h2>Data</h2><p class="redup">Cadangannya satu file. Habit "cuma aku" sama jawaban yang belum kebuka nggak ikut.</p><button class="tombol" id="cadangan" data-k="cadangan">Simpan cadangan</button><button class="tombol polos" id="impor" data-k="impor">Impor cadangan</button></section>
        <section class="seksi"><h2>Akun</h2><p class="redup">Masuk pakai ${esc(a.email)}, sebagai ${esc(nama(pemilik()))}.</p><button class="tombol" id="keluar" data-k="keluar">Keluar</button><button class="tombol polos" id="ganti-sisi" data-k="gantiSisi">Aku bukan ${esc(nama(pemilik()))}</button></section>`
        : `<section class="seksi"><h2>Data</h2><p class="redup">Ini contoh, isinya karangan dan cuma ada di perangkat ini.</p><button class="tombol" id="balik-contoh" data-k="tanyaContoh">Balikin data contoh</button>${C.adaDepan() ? '<button class="tombol" id="ke-depan" data-k="keDepan">Lihat halaman depan</button>' : ''}</section>`}
        <p class="tanda">${C.logo}<span>${esc(ISI.APP.nama)}</span></p><p class="redup tengah">Versi ${esc(ISI.APP.versi)}</p></div></div>`;
    };

    // ---------- Saran AI ----------
    const kata = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2), samar = t => kata(t).length < 2 || kata(t).join('').length < 6;
    const mirip = (a, b) => { const x = new Set(kata(a)), y = new Set(kata(b)); if (!x.size || !y.size) return false; let n = 0; x.forEach(w => { if (y.has(w)) n++; }); return n / Math.min(x.size, y.size) >= .75 || n / new Set([...x, ...y]).size >= .5; };
    const GAGAL_SARAN = { offline: 'Lagi offline. Sarannya butuh internet, bagian lain tetap bisa dipakai.', kuota: 'Jatah gratis AI-nya lagi habis. Coba lagi nanti atau besok.', sibuk: 'AI Google lagi sibuk. Coba lagi sebentar.', lama: 'AI-nya kelamaan jawab. Coba lagi sebentar.', izin: 'Google belum bisa mastiin ini aplikasi kalian. Tutup aplikasinya, buka lagi, terus coba sekali lagi.', ditolak: 'AI-nya nggak mau jawab isian ini. Coba tulis dengan kata lain.', gagal: 'Sarannya gagal kebaca. Coba lagi sebentar.' };
    let stok = { kunci: '', antre: [], lihat: [] };
    const cariSaran = async (id, lagi) => {
      const w = ui.aku, a = asp(id), t = S().tujuan[w][id] || {}, kini = (t.kini || '').trim(), mau = (t.mau || '').trim(), kurang = [samar(kini) && 'Sekarang gimana', samar(mau) && 'Maunya gimana'].filter(Boolean), kunci = JSON.stringify([w, id, kini, mau]);
      const simpan = lagi && ui.lembar?.hasil ? ui.lembar.hasil.filter((_, i) => D(`sr-${i}`, false)) : [];
      if (!lagi || stok.kunci !== kunci) stok = { kunci, antre: [], lihat: [] };
      C.buka('saran', { id, simpan }); const l = ui.lembar, bilang = (pesan, ulangi) => { if (ui.lembar === l) { Object.assign(l, { pesan, ulangi }); C.gambar(); } };
      if (kurang.length) return bilang(`"${kurang.join('" dan "')}" masih kependekan buat dikasih saran. Tulis satu kalimat aja, misalnya "Baru olahraga kalau inget" terus "Rutin olahraga tiga kali sepekan".`);
      const tampil = () => { const m = stok.antre.splice(0, 5); stok.lihat.push(...m.map(x => x.teks)); l.hasil = [...simpan, ...m]; simpan.forEach((_, i) => { ui.draf[`sr-${i}`] = true; }); C.gambar(); };
      if (stok.antre.length >= 3) return tampil();
      l.nyari = true; C.gambar(); let r;
      try { const tanya = C.akun()?.saran || contohSaran; r = await tanya({ istilah: 'habit', aspek: a.name, sekarang: kini.slice(0, 600), mimpi: mau.slice(0, 600) }); } catch (e) { return bilang(GAGAL_SARAN[e?.why] || (navigator.onLine ? GAGAL_SARAN.gagal : GAGAL_SARAN.offline), true); }
      if (ui.lembar !== l) return; l.nyari = false;
      if (r?.status === 'kurang') return bilang(String(r.pertanyaan || '').trim().slice(0, 300) || 'Isiannya masih terlalu umum. Coba tulis lebih jelas.');
      const ada = S().habit.filter(h => h.untuk === w && h.aspek === id && X.aktif(h, hariIni())).map(h => h.teks);
      for (const x of Array.isArray(r?.langkah) ? r.langkah : []) { const teks = String(x?.judul || '').trim().replace(/\.$/, '').slice(0, 80); if (teks && ![...ada, ...stok.lihat, ...stok.antre.map(y => y.teks)].some(y => mirip(y, teks))) stok.antre.push({ teks, freq: FREQ[x.freq] ? x.freq : 'w', alasan: String(x.alasan || '').trim().slice(0, 140) }); }
      if (!stok.antre.length && !simpan.length) return bilang('Belum ada saran baru yang beda dari habit kamu. Coba tulis kondisinya lebih detail.', true);
      tampil();
    };
    const contohSaran = async () => ({ status: 'ok', langkah: [['Jalan kaki 15 menit habis Subuh', 'd', 'Paling gampang dimulai, nggak perlu alat.'], ['Siapin baju olahraga dari malam', 'd', 'Biar paginya tinggal berangkat.'], ['Ajak pasangan jalan sore', 'w', 'Dapet geraknya, dapet ngobrolnya.'], ['Cek berat badan', 'm', 'Biar kelihatan arahnya.']].map(([judul, freq, alasan]) => ({ judul, freq, alasan })) });

    // ---------- Lembar ----------
    const lembar = {
      visi: l => {
        const v = l.id && C.visiById(l.id), tg = Array.from({ length: ISI.MAKS.tonggak }, (_, i) => i);
        return [v ? 'Ubah visi' : 'Visi bareng', `${l.gabung ? C.jawaban(S().tanya.jawab) : ''}${wilayah('v-teks', 'Maunya gimana?', v?.teks || '', 'maxlength="600" placeholder="Umroh berdua"')}${wilayah('v-kini', 'Sekarang gimana? Boleh kosong', v?.kini || '', 'maxlength="600"')}${pilihAspek('v-aspek', v?.aspek || 'spirit')}
          <div class="tumpuk"><h3>Tonggak menuju ke sana</h3>${tg.map(i => `<input type="text" id="v-t${i}" aria-label="Tonggak ${i + 1}" maxlength="60" autocomplete="off" value="${esc(D(`v-t${i}`, v?.tonggak[i]?.teks || ''))}" ${i ? '' : 'placeholder="Langkah pertama yang bisa dicentang"'}>`).join('')}</div>${gagal()}
          <button class="tombol utama" id="v-simpan" data-k="simpanVisi">Simpan</button>${v ? '<button class="tombol polos" id="v-hapus" data-k="hapusVisi">Hapus visi ini</button>' : ''}`];
      },
      tujuan: l => {
        const a = asp(l.id), t = S().tujuan[ui.aku][a.id] || {}, hs = aktifHabit(ui.aku, hariIni()).filter(h => h.aspek === a.id);
        return [`${a.emoji} ${a.name}`, `${wilayah('t-kini', 'Sekarang gimana?', t.kini || '')}${wilayah('t-mau', 'Maunya gimana?', t.mau || '')}<button class="tombol utama" id="t-simpan" data-k="simpanTujuan">Simpan</button>
          <div class="kotak tumpuk"><h3>Habit di aspek ini</h3>${hs.length ? `<ul class="daftar">${hs.map(h => `<li><span class="habit"><span class="teks">${esc(h.teks)}<small>${[FREQ[h.freq], h.jam && jamTeks(h.jam)].filter(Boolean).join(' · ')}</small></span></span><button class="ikon" id="tu-${h.id}" data-k="ubahHabit" data-id="${h.id}" aria-label="Ubah ${esc(h.teks)}">${IK.ubah}</button></li>`).join('')}</ul>` : '<p class="redup">Belum ada.</p>'}<button class="tombol" id="t-habit" data-k="habitAspek" data-id="${esc(a.id)}">Tambah habit</button><button class="tombol" id="t-saran" data-k="saran" data-id="${esc(a.id)}">Minta saran AI</button>
          <p class="redup">Kalau minta saran, nama aspek dan dua tulisan di atas dikirim ke AI Google. Isinya bisa dibaca peninjau mereka, jadi jangan tulis hal pribadi atau sensitif.</p></div>
          <button class="tombol polos" id="t-aspek" data-k="aspek" data-id="${esc(a.id)}">Ubah nama atau emoji aspek</button>`];
      },
      aspek: l => {
        const a = l.id && adaAspek(S(), l.id), warna = D('a-warna', a?.color || WARNA[S().aspek.length % WARNA.length]), n = a ? [...S().habit, ...S().buruk].filter(h => h.aspek === a.id && !h.selesai).length : 0;
        return [a ? 'Ubah aspek' : 'Aspek baru', `<p class="redup">Aspeknya dipakai kalian berdua.</p>${isian('a-nama', 'Nama', a?.name || '', 'maxlength="40"')}${isian('a-emoji', 'Emoji', a?.emoji || '⭐', 'maxlength="8"')}
          <div class="tumpuk"><h3>Warna</h3><div class="warna" role="group" aria-label="Warna">${WARNA.map((c, i) => `<button type="button" id="wr-${i}" data-k="pilih" data-grup="a-warna" data-nilai="${c}" style="background:${c}" aria-pressed="${c === warna}" aria-label="Warna ${i + 1}"></button>`).join('')}</div></div>${gagal()}<button class="tombol utama" id="a-simpan" data-k="simpanAspek">Simpan</button>
          ${a && S().aspek.length > 1 ? (l.hapus ? `<div class="kotak tumpuk"><h3>Hapus ${esc(a.name)}?</h3><p>Tujuan pribadi kalian berdua di aspek ini ikut kehapus.${n ? ` ${n} habit dan visinya pindah ke:` : ' Visinya pindah ke:'}</p><select id="a-ke" aria-label="Pindahin ke aspek">${S().aspek.filter(x => x.id !== a.id).map(x => `<option value="${esc(x.id)}">${esc(`${x.emoji} ${x.name}`)}</option>`).join('')}</select><button class="tombol utama" id="a-ya" data-k="hapusAspek">Ya, hapus</button></div>` : '<button class="tombol polos" id="a-hapus" data-k="tanyaAspek">Hapus aspek ini</button>') : ''}`];
      },
      buruk: l => {
        const h = l.id && S().buruk.find(x => x.id === l.id), untuk = D('k-untuk', h ? (h.untuk === 'bareng' ? 'bareng' : 'aku') : 'aku');
        return [h ? 'Ubah kebiasaan' : 'Yang mau ditinggalin', `${isian('k-teks', 'Kebiasaan apa?', h?.teks || '', 'maxlength="80" placeholder="Begadang tanpa alasan"')}${h ? '' : `<div class="tumpuk"><h3>Punya siapa?</h3>${tombolPilih('k-untuk', [{ id: 'aku', nama: 'Aku sendiri' }, { id: 'bareng', nama: 'Bareng' }], untuk)}</div>`}${pilihAspek('k-aspek', h?.aspek || S().aspek[0].id)}
          <p class="redup">Dicentang cuma pas kepleset. Nggak pernah masuk kalender, rekap, atau laporan.</p>${gagal()}<button class="tombol utama" id="k-simpan" data-k="simpanBuruk">Simpan</button>${h ? '<button class="tombol polos" id="k-hapus" data-k="hapusBuruk">Hapus dari daftar</button>' : ''}${h ? jejakHabit(h) : ''}`];
      },
      habitPasangan: () => {
        const w = dia(), k = ui.hari, baris = h => { const on = X.tglCentang(S(), h, w, k); return `<li><span class="habit" ${on ? 'aria-checked="true"' : ''}><span class="teks">${esc(h.teks)}<small>${[X.berkala(h) ? FREQ[h.freq] : '', esc(asp(h.aspek).name), h.jam ? jamTeks(h.jam) : ''].filter(Boolean).join(' · ')}</small></span><span class="kotakcek w${w} ${on ? 'on' : ''}">${IK.cek}</span></span></li>`; };
        const hs = S().habit.filter(h => h.untuk === w && !h.pribadi && X.aktif(h, k)).sort((x, y) => X.berkala(x) - X.berkala(y));
        return [`Habit ${nama(w)}`, `<p class="redup">${X.namaHari(k)}, ${X.tanggal(k)}</p>${hs.length ? `<ul class="daftar">${hs.map(baris).join('')}</ul>` : '<p>Belum ada habit.</p>'}<button class="tombol" id="hp-buka" data-k="lihatPasangan">Buka punya ${esc(nama(w))}</button>`];
      },
      fokus: () => ['Fokus', `<div class="fokus"><div class="cincin" id="fk-ring"><div id="fk-jam">${jamFokus()}</div></div></div>${tombolPilih('fk-menit', [15, 25, 45, 60].map(m => ({ id: String(m), nama: `${m} menit` })), String(FOKUS.menit)).replace(/data-k="pilih"/g, `data-k="menitFokus" ${FOKUS.jalan ? 'disabled' : ''}`)}
        <label class="isian">Buat aspek apa?<select id="fk-aspek"><option value="">Bebas</option>${S().aspek.map(a => `<option value="${esc(a.id)}" ${FOKUS.aspek === a.id ? 'selected' : ''}>${esc(`${a.emoji} ${a.name}`)}</option>`).join('')}</select></label>
        <button class="tombol utama" id="fk-mulai" data-k="jalanFokus">${FOKUS.jalan ? 'Jeda' : 'Mulai'}</button><button class="tombol polos" id="fk-ulang" data-k="ulangFokus">Ulang dari awal</button><p class="redup">Hari ini udah ${menit(S().fokus[hariIni()]?.[pemilik()]?.menit || 0)}. Aplikasinya jangan ditutup selama timernya jalan.</p>`],
      catatan: l => {
        const w = D('ct-siapa', 'aku') === 'bareng' ? 'bareng' : ui.aku, n = S().catatan[w][l.pekan] || {};
        return [`Catatan ${X.rentang(l.pekan)}`, `${tombolPilih('ct-siapa', [{ id: 'aku', nama: tamu() ? nama(ui.aku) : 'Punyaku' }, { id: 'bareng', nama: 'Bareng' }], w === 'bareng' ? 'bareng' : 'aku')}${wilayah(`ct-win-${w}`, 'Yang berhasil', n.win || '')}${wilayah(`ct-fix-${w}`, 'Yang perlu dibenerin', n.fix || '')}${wilayah(`ct-next-${w}`, 'Fokus pekan depan', n.next || '')}<button class="tombol utama" id="ct-simpan" data-k="simpanCatatan">Simpan</button>`];
      },
      laporan: l => { const t = teksLaporan(l.pekan); return ['Laporan siap salin', `<label class="isian">Isinya<textarea id="lp-teks" style="min-height:260px">${esc(D('lp-teks', t))}</textarea></label><button class="tombol utama" id="lp-salin" data-k="salin" data-dari="lp-teks">Salin teksnya</button><p class="redup">Aspek Intimate Relationship sama yang mau ditinggalin nggak ikut.</p>`]; },
      saran: l => [`Saran buat ${asp(l.id).name}`, l.pesan ? `<p>${esc(l.pesan)}</p>${l.ulangi ? `<button class="tombol utama" id="sr-ulang" data-k="saran" data-id="${esc(l.id)}">Coba lagi</button>` : `<button class="tombol utama" id="sr-isi" data-k="tujuan" data-id="${esc(l.id)}">Isi dulu</button>`}`
        : !l.hasil ? '<p class="redup" role="status">Lagi nyari yang pas…</p>' : `<p class="redup">Centang yang cocok. Yang nggak dicentang nggak disimpan.</p><div>${l.hasil.map((x, i) => C.centangan(`sr-${i}`, `<b>${esc(x.teks)}</b><br><span class="redup">${FREQ[x.freq]}${x.alasan ? `. ${esc(x.alasan)}` : ''}</span>`, false)).join('')}</div>${gagal()}<button class="tombol utama" id="sr-pakai" data-k="pakaiSaran">Tambahin yang dicentang</button><button class="tombol" id="sr-lagi" data-k="saranLagi" data-id="${esc(l.id)}">Cari lagi</button>
        <p class="redup">Saran AI bisa meleset, pilih yang masuk akal buat kamu. Dilindungi reCAPTCHA, berlaku <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Kebijakan Privasi</a> dan <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Ketentuan</a> Google.</p>`],
      impor: l => ['Impor cadangan', l.isi ? `<p>Ada ${l.isi.length} data di file ini. Yang namanya sama bakal ketimpa.</p>${gagal()}<button class="tombol utama" id="im-ya" data-k="imporYa" ${l.sibuk ? 'disabled' : ''}>${l.sibuk ? 'Lagi diimpor…' : 'Ya, impor'}</button><button class="tombol polos" id="im-batal" data-k="tutup">Nggak jadi</button>` : `<p>Pilih file cadangan Era of Us atau Jejak Mimpi.</p><label class="isian">File<input type="file" id="im-file" accept=".json,application/json"></label>${gagal()}`]
    };

    // ---------- Tombol ----------
    const pekanLihat = () => ui.pekan || X.pekanEvaluasi(hariIni()), galat = t => { ui.lembar.gagal = t; C.gambar(); };
    const simpanTonggak = v => Array.from({ length: ISI.MAKS.tonggak }, (_, i) => $(`v-t${i}`).value).map((t, i) => (t.trim() ? { id: X.idBaru('t'), ok: false, ...v?.tonggak[i], teks: t.trim() } : null)).filter(Boolean);
    const k = {
      lihatPasangan: () => { if (!C.akun()) { ui.lembar = null; ui.aku = dia(); } else { ui.lembar = null; ui.aku = dia(); } Object.assign(ui, { tab: 'hari', bagian: 'visi', draf: {}, ev: null, pekan: null, hari: hariIni() }); C.gambar(); scrollTo(0, 0); kabar(tamu() || !C.akun() ? `Kamu lagi lihat punya ${nama(ui.aku)}.` : 'Balik ke punyamu.'); },
      habitPasangan: () => C.buka('habitPasangan'),
      lepas: d => { const h = S().buruk.find(x => x.id === d.id), c = (S().centang[ui.hari] ??= {}), on = !!c[h.id] && Object.keys(c[h.id]).length; if (on) delete c[h.id]; else c[h.id] = h.untuk === 'bareng' ? { a: 1, b: 1 } : { [h.untuk]: 1 }; C.ulang(); if (!on) kabar('Nggak apa-apa, besok mulai lagi.'); },
      burukBaru: () => C.buka('buruk'), ubahBuruk: d => C.buka('buruk', { id: d.id }),
      simpanBuruk: () => {
        const l = ui.lembar, teks = $('k-teks').value.trim(), aspek = $('k-aspek').value, h = l.id && S().buruk.find(x => x.id === l.id); if (!teks) return galat('Tulis dulu kebiasaannya.');
        if (h) Object.assign(h, { teks, aspek, emoji: asp(aspek).emoji }); else S().buruk.push({ id: X.idBaru('h'), untuk: D('k-untuk', 'aku') === 'bareng' ? 'bareng' : ui.aku, teks, jenis: 'bad', aspek, emoji: asp(aspek).emoji, visi: '', pribadi: false, mulai: hariIni(), urut: Date.now(), freq: 'd' });
        C.simpan(); C.tutup(); kabar(h ? 'Udah diubah.' : 'Udah masuk daftar.');
      },
      hapusBuruk: () => { const id = ui.lembar.id; ui.lembar = null; ui.draf = {}; C.denganBatal('Udah dihapus dari daftar.', () => { const h = S().buruk.find(x => x.id === id); if (h.mulai >= hariIni()) S().buruk = S().buruk.filter(x => x !== h); else h.selesai = hariIni(); }); },
      kotakLama: d => {
        const id = ui.lembar.id, h = S().habit.find(x => x.id === id), b = S().buruk.find(x => x.id === id), c = ((S().centang[d.hari] ??= {})[id] ??= {});
        if (h) { if (c[ui.aku]) delete c[ui.aku]; else c[ui.aku] = 1; } else for (const w of b.untuk === 'bareng' ? ['a', 'b'] : [b.untuk]) if (c[w]) delete c[w]; else c[w] = 1;
        C.ulang();
      },
      fokus: () => C.buka('fokus'),
      menitFokus: d => { Object.assign(FOKUS, { menit: +d.nilai, sisa: d.nilai * 60 }); C.gambar(); },
      jalanFokus: () => {
        try { suara ??= new (window.AudioContext || window.webkitAudioContext)(); suara.resume?.(); } catch {}
        if (FOKUS.jalan) { tunjuk(); FOKUS.jalan = false; clearInterval(detak); } else { FOKUS.akhir = Date.now() + FOKUS.sisa * 1000; FOKUS.jalan = true; clearInterval(detak); detak = setInterval(tunjuk, 500); }
        C.gambar();
      },
      ulangFokus: () => { clearInterval(detak); Object.assign(FOKUS, { jalan: false, sisa: FOKUS.menit * 60 }); C.gambar(); },
      tujuan: d => C.buka('tujuan', { id: d.id }),
      simpanTujuan: () => { S().tujuan[ui.aku][ui.lembar.id] = { kini: $('t-kini').value.trim(), mau: $('t-mau').value.trim() }; C.simpan(); C.tutup(); kabar('Tujuannya kesimpen.'); },
      habitAspek: d => C.buka('habit', { untuk: 'aku', aspek: d.id }),
      aspek: d => C.buka('aspek', { id: d.id }), tanyaAspek: () => { ui.lembar.hapus = true; C.gambar(); },
      simpanAspek: () => {
        const l = ui.lembar, name = $('a-nama').value.trim(), a = l.id && adaAspek(S(), l.id); if (!name) return galat('Namanya diisi dulu.');
        const v = { name, emoji: $('a-emoji').value.trim() || '⭐', color: D('a-warna', a?.color || WARNA[S().aspek.length % WARNA.length]) };
        if (a) { for (const h of [...S().habit, ...S().buruk]) if (h.aspek === a.id && h.emoji === a.emoji) h.emoji = v.emoji; Object.assign(a, v); } else S().aspek.push({ id: X.idBaru('a'), ...v });
        S().aspekAda = true; C.simpan(); C.tutup(); kabar('Aspeknya kesimpen.');
      },
      hapusAspek: () => {
        const id = ui.lembar.id, ke = $('a-ke').value, s = S(), lama = asp(id); ui.lembar = null; ui.draf = {};
        C.denganBatal('Aspeknya dihapus.', () => {
          for (const h of [...s.habit, ...s.buruk]) if (h.aspek === id) { h.aspek = ke; if (h.emoji === lama.emoji) h.emoji = asp(ke).emoji; if (PB.RAHASIA.includes(ke) || PB.RAHASIA.includes(id)) h.rahasia = true; }
          for (const w of ['a', 'b']) delete s.tujuan[w][id];
          for (const v of s.visi) if (v.aspek === id) { v.aspek = ke; v.id = idVisi(s, ke); }
          for (const h of s.habit) h.visi = visiAspek(s, h.aspek);
          s.aspek = s.aspek.filter(a => a.id !== id); s.aspekAda = true;
        });
      },
      simpanVisi: () => {
        const l = ui.lembar, s = S(), teks = $('v-teks').value.trim(), kini = $('v-kini').value.trim(), aspek = $('v-aspek').value, v = l.id && C.visiById(l.id); if (!teks) return galat('Visinya diisi dulu.');
        if (v) { v.teks = teks; v.kini = kini; v.tonggak = simpanTonggak(v); if (v.aspek !== aspek) { v.aspek = aspek; v.id = idVisi(s, aspek); } }
        else { const r = X.tambahVisi(s, teks, simpanTonggak(null).map(t => t.teks), { aspek, kini }); if (r.gagal) return galat(r.gagal); if (l.gabung) s.tanya = null; }
        for (const h of s.habit) h.visi = visiAspek(s, h.aspek);
        C.simpan(); C.tutup(); kabar(v ? 'Visinya udah diubah.' : `Visi baru masuk. Habit di aspek ${asp(aspek).name} otomatis nempel.`);
      },
      catatan: () => C.buka('catatan', { pekan: pekanLihat() }),
      simpanCatatan: () => {
        for (const w of [ui.aku, 'bareng']) { const n = S().catatan[w][ui.lembar.pekan] || { win: '', fix: '', next: '' }, baru = { win: D(`ct-win-${w}`, n.win), fix: D(`ct-fix-${w}`, n.fix), next: D(`ct-next-${w}`, n.next) }; if (S().catatan[w][ui.lembar.pekan] || catatanAda(baru)) S().catatan[w][ui.lembar.pekan] = baru; }
        C.simpan(); C.tutup(); kabar('Catatannya kesimpen.');
      },
      laporan: () => C.buka('laporan', { pekan: pekanLihat() }),
      bulanTren: d => { const [y, m] = (ui.bulanTren || hariIni().slice(0, 7)).split('-').map(Number), n = new Date(y, m - 1 + Number(d.geser), 1); ui.bulanTren = X.kunci(n).slice(0, 7); C.gambar(); },
      saran: d => { if (ui.lembar?.jenis === 'tujuan') { S().tujuan[ui.aku][d.id] = { kini: $('t-kini').value.trim(), mau: $('t-mau').value.trim() }; C.simpan(); } cariSaran(d.id); }, saranLagi: d => cariSaran(d.id, true),
      pakaiSaran: () => {
        const l = ui.lembar, pilih = l.hasil.filter((_, i) => $(`sr-${i}`).checked); if (!pilih.length) return galat('Centang dulu yang kamu mau.');
        let n = 0; for (const x of pilih) if (X.tambahHabit(S(), { teks: x.teks, freq: x.freq, aspek: l.id, untuk: ui.aku }, hariIni()).habit) n++;
        C.simpan(); C.tutup(); kabar(`${n} habit masuk.`);
      },
      cadangan: () => C.simpanFile(`era-of-us-cadangan-${hariIni()}.json`, new Blob([JSON.stringify(C.awan().cadangan(), null, 1)], { type: 'application/json' })),
      impor: () => C.buka('impor'),
      imporYa: async () => { const l = ui.lembar; if (l.sibuk) return; l.sibuk = true; l.gagal = ''; C.gambar(); try { await C.awan().impor(l.isi); if (ui.lembar === l) C.tutup(); kabar(`${l.isi.length} data udah masuk.`); } catch { l.sibuk = false; l.gagal = 'Belum berhasil. Cek internet, terus coba lagi.'; if (ui.lembar === l) C.gambar(); } },
      gantiSisi: () => C.akun().gantiSisi()
    };
    document.addEventListener('change', async e => {
      if (e.target.id === 'fk-aspek') FOKUS.aspek = e.target.value;
      if (e.target.id === 'im-file' && e.target.files[0]) { const l = ui.lembar; try { l.isi = C.awan().bacaCadangan(await e.target.files[0].text()); l.gagal = ''; } catch { l.gagal = 'File ini bukan cadangan Era of Us atau Jejak Mimpi.'; } if (ui.lembar === l) C.gambar(); }
    });

    return {
      bagian: [['tujuan', 'Tujuan']], layar: { tujuan: layarTujuan }, lembar, k, ketHabit, hariBawah, isianHabit, ambilHabit, jejakHabit, evaluasi, layarAtur,
      ketVisi: v => `<p class="redup">${esc(asp(v.aspek).name)}${v.kini?.trim() ? `. Sekarang: ${esc(v.kini)}` : ''}</p>`,
      judul: { visi: () => ['Visi kita', S().visi.length ? `${S().visi.length} visi bareng` : 'Belum ada visi bareng'], tujuan: () => [tamu() ? 'Tujuannya' : 'Tujuanku', `${S().aspek.length} aspek hidup`] },
      sesudah: l => { if (l.jenis === 'fokus') tunjuk(); }
    };
  };

  // Data contoh: karangan, bentuknya sama persis kayak dokumen aslinya, jadi sekalian nyobain petanya.
  INTI.contoh = t => {
    const X = INTI, awal = X.geser(X.senin(t), -28), dok = { aspek: PB.aspekBawaan, items: {}, arsip: {}, goals: {}, days: {}, evals: {}, bersama: {}, evaluasi: {}, aku: { gaya: 'pagi' }, pribadi: { habit: {} }, hariku: {} };
    const I = (id, owner, title, aspect, x = {}) => { dok.items[id] = { id, owner, title, aspect, type: 'good', freq: 'd', created: awal, order: Object.keys(dok.items).length, ...x }; };
    for (const o of ['bale', 'salsa']) {
      I(`${o}-subuh`, o, 'Subuh tepat waktu', 'spirit', { jam: '04:20' }); I(`${o}-pagi`, o, 'Dzikir pagi', 'spirit', { jam: '05:00' }); I(`${o}-tilawah`, o, 'Tilawah 1 halaman', 'spirit'); I(`${o}-petang`, o, 'Dzikir petang', 'spirit', { jam: '17:00' });
      I(`${o}-gerak`, o, 'Jalan kaki 20 menit', 'sehat'); I(`${o}-uang`, o, 'Review keuangan', 'fin', { freq: 'w' });
    }
    I('bale-baca', 'bale', 'Baca buku 10 halaman', 'pd', { jam: '07:00' }); I('bale-karya', 'bale', 'Garap konten', 'bisnis'); I('bale-cv', 'bale', 'Rapihin portofolio', 'bisnis', { freq: 'm' }); I('salsa-tugas', 'salsa', 'Nyicil tugas kuliah', 'pd', { jam: '19:00' });
    I('bareng-makan', 'bareng', 'Makan malam tanpa HP', 'sosial'); I('bareng-ahad', 'bareng', 'Evaluasi Ahad', 'fin', { freq: 'w' });
    I('bale-begadang', 'bale', 'Begadang', 'sehat', { type: 'bad' });
    dok.goals = { bareng_spirit: { owner: 'bareng', aspect: 'spirit', now: 'Baru mulai nabung', want: 'Umroh berdua', tonggak: { t1: { teks: 'Tentuin bulan berangkat', ok: true, no: 0, tgl: X.geser(awal, 12) }, t2: { teks: 'Bikin paspor', ok: false, no: 1 }, t3: { teks: 'Lunasin paket', ok: false, no: 2 } } }, bale_sehat: { owner: 'bale', aspect: 'sehat', now: 'Baru olahraga kalau inget', want: 'Rutin gerak tiap hari' }, bale_pd: { owner: 'bale', aspect: 'pd', now: 'Jarang baca', want: 'Selesai satu buku tiap bulan' }, salsa_pd: { owner: 'salsa', aspect: 'pd', now: 'Tugas suka numpuk', want: 'Lulus tepat waktu' } };
    const acak = s => { let n = 2166136261; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return ((n >>> 0) % 1000) / 1000; };
    for (let d = awal; d <= t; d = X.geser(d, 1)) for (const it of Object.values(dok.items)) {
      const h = (dok.days[`${it.owner}_${d}`] ??= { owner: it.owner, date: d, done: {} }), r = acak(d + it.id), ini = d === t;
      if (it.type === 'bad') { if (r < .1 && !ini) h.done[it.id] = 1; } else if (it.freq === 'w') { if (X.tgl(d).getDay() === 0 && r < .8) h.done[it.id] = 1; } else if (it.freq === 'm') { if (d.endsWith('-10')) h.done[it.id] = 1; } else if (it.owner === 'bareng') { if (r < .7) h.done[it.id] = 1; } else if (r < (ini ? .5 : .76)) h.done[it.id] = 1;
    }
    dok.days[`bale_${X.geser(t, -1)}`].focus = 50; dok.days[`bale_${X.geser(t, -1)}`].focusBy = { bisnis: 50 };
    const pk = X.pekanEvaluasi(t), lalu = X.geser(pk, -7), dua = X.geser(pk, -14);
    dok.evals = { [`bale_${lalu}`]: { owner: 'bale', week: lalu, win: 'Subuh nggak ada yang bolong', fix: 'Tidur masih kemaleman', next: 'HP ditaruh di luar kamar' } };
    dok.evaluasi = { [lalu]: { sudah: { a: true, b: true } }, [dua]: { ngobrol: { selesai: true, catatan: ['Sempat jalan pagi berdua', '', '', '', ''] } }, [pk]: { sudah: { b: true } } };
    dok.bersama = { tanya: { id: 'q1', teks: ISI.TANYA[0] }, sudah: { q1: { b: true } }, momen: { m1: { teks: 'Nikah', tgl: X.geser(awal, -10), era: 'Era pengantin baru' } }, janji: { teks: 'Jalan pagi', tgl: X.geser(t, 2), jam: '06:30' }, syukur: { [t.slice(0, 7)]: { b: true } } };
    dok.pribadi.habit.p1 = { id: 'p1', type: 'good', title: 'Nulis jurnal', aspect: 'pdiri', freq: 'd', created: awal, order: 99 };
    const jawab = { 'jawab/tanya_q1/isi/b': { teks: 'Rumah yang tenang, dan kita masih sering masak berdua.' }, [`jawab/syukur_${t.slice(0, 7)}/isi/b`]: { teks: 'Kamu sabar nemenin aku nugas sampai malam.' }, [`jawab/evaluasi_${lalu}/isi/a`]: { rasa: 'biasa', bantu: ['Didoain'], nasib: {} }, [`jawab/evaluasi_${lalu}/isi/b`]: { rasa: 'ringan', bantu: ['Waktu berdua'], nasib: {} }, [`jawab/evaluasi_${pk}/isi/b`]: { rasa: 'biasa', bantu: ['Didengerin'], nasib: {} } };
    const S = PB.dariDok(dok, jawab, { aku: 'a' }); S.contoh = true; S.orang.b.gaya = 'senja';
    return S;
  };
}
