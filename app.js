{
  const KUNCI_SIMPAN = ISI.KUNCI || 'visi-berdua-contoh-v1';
  const X = INTI, root = document.documentElement, $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const hariIni = () => X.kunci(new Date());

  // ---------- Simpanan ----------
  let S, unduh = null, awan = null, akun = null, info = {};
  const ui = { tab: 'hari', pintu: 'depan', bagian: 'visi', aku: 'a', hari: hariIni(), lembar: null, draf: {}, ev: null, pekan: null, awal: 0, akhirAwal: 2 };
  const muat = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI_SIMPAN)); if (d && d.v === 1) { const s = { ...X.kosong(), ...d }; for (const w of ['a', 'b']) s.orang[w].gaya = ISI.gayaSah(s.orang[w].gaya); return s; } } catch {} return null; };
  const simpan = () => { if (awan) return awan.simpan(S); try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(S)); } catch {} };

  // ---------- Gambar kecil ----------
  const ik = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IK = {
    cek: ik('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>'), hari: ik('<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M8 13.5l2.8 2.8L16 11"/>'),
    visi: ik('<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>'), evaluasi: ik('<path d="M4 5.5h16v11H12l-4.5 4v-4H4z"/><path d="M8.5 11h7"/>'),
    atur: ik('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), ubah: ik('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
    kunci: ik('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'), tutup: ik('<path d="M6 6l12 12M18 6L6 18"/>'), balik: ik('<path d="M15 5l-7 7 7 7"/>')
  };

  // Logo: dua lingkaran O yang saling beririsan, sama kayak lingkaran di layar Hari ini.
  const LOGO = '<svg class="logo" viewBox="0 0 48 32" aria-hidden="true" fill="none" stroke-width="5"><circle cx="17" cy="16" r="11" stroke="var(--la)"/><circle cx="31" cy="16" r="11" stroke="var(--lb)"/><path d="M18.9 5.17A11 11 0 0128 16" stroke="var(--la)"/></svg>';

  // ---------- Pintu masuk: halaman depan, login, dan kenalan ----------
  // Dipakai versi asli (masuk.js) dan versi contoh, jadi yang dilihat di contoh sama persis.
  const kePintu = (strip = '') => {
    $('badan').classList.add('pintu'); $('strip').innerHTML = strip; $('tab').hidden = true;
    $('kepala').innerHTML = `<div class="wadah besar-kepala"><span class="lencana">${LOGO}</span><p class="hias">Buat suami istri</p><h1>${esc(ISI.APP.nama)}</h1><p class="ajak">Visi berdua, habit tiap hari, evaluasi tiap Ahad.</p></div>`;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || '#eadfd2');
  };
  const GAGAL = '<p class="gagal" id="m-gagal" role="alert"></p>';
  const layarDepan = ({ undangan, dalamAplikasi, contoh, cumaGoogle } = {}) => `<div class="awal">
      ${undangan ? '<div class="kotak"><p><b>Pasanganmu ngundang kamu.</b> Masuk dulu, kodenya udah kesimpen.</p></div>' : ''}
      <h2>${undangan ? 'Gabung ke era kalian' : 'Mulai era kalian'}</h2>
      ${dalamAplikasi ? `<p class="redup">Kamu buka ini dari dalam aplikasi lain, jadi masuk pakai Google biasanya ditolak. ${cumaGoogle ? 'Buka' : 'Pakai email, atau buka'} tautannya di Chrome atau Safari.</p>` : '<button class="tombol utama" id="m-google" data-m="google">Lanjut pakai Google</button>'}
      ${cumaGoogle ? '' : `<button class="tombol ${dalamAplikasi ? 'utama' : ''}" id="m-pakai-email" data-m="pakaiEmail">Lanjut pakai email</button>`}
      ${GAGAL}${contoh ? '<button class="tombol polos" id="m-contoh" data-m="contoh">Lihat contohnya dulu</button>' : cumaGoogle ? '' : '<a class="tombol polos" id="m-contoh" href="contoh.html">Lihat contohnya dulu</a>'}</div>
    <ul class="isinya">${[['visi', 'Visi dari jawaban berdua', 'Jawab sendiri-sendiri dulu, baru disatuin.'], ['hari', 'Habit sendiri dan bareng', 'Kalau yang bareng beres, lingkaran kalian nempel.'], ['evaluasi', 'Evaluasi tiap Ahad', 'Tiga menit, terus pilih satu hal buat pekan depan.']].map(([i, b, t]) => `<li><span>${IK[i]}</span><p><b>${b}</b>${t}</p></li>`).join('')}</ul>
    ${contoh || cumaGoogle ? '' : '<p class="kakinya"><a href="privasi.html" target="_blank" rel="noopener">Kebijakan privasi</a></p>'}`;
  const layarEmail = ({ daftar, undangan, dalamAplikasi, contoh } = {}) => {
    const isi = (id, label, attr, nilai) => `<label class="isian">${label}<input id="${id}" ${contoh ? `type="${id === 'm-sandi' ? 'password' : 'text'}" readonly value="${nilai}"` : attr}></label>`;
    return `<div class="awal">${undangan ? '<div class="kotak"><p><b>Pasanganmu ngundang kamu.</b> Masuk dulu, kodenya udah kesimpen.</p></div>' : ''}
      <h2>${daftar ? 'Bikin akun' : 'Masuk pakai email'}</h2>
      ${contoh ? '<p class="redup">Ini cuma contoh, jadi isinya nggak bisa diketik.</p>' : ''}
      <form id="m-form" class="tumpuk" novalidate>${isi('m-email', 'Email', 'type="email" autocomplete="email" inputmode="email"', 'kamu@contoh.id')}${isi('m-sandi', daftar ? 'Kata sandi baru, minimal 8 karakter' : 'Kata sandi', `type="password" autocomplete="${daftar ? 'new-password' : 'current-password'}"`, 'contohaja')}
      ${GAGAL}<button class="tombol utama" id="m-kirim" ${contoh ? 'type="button" data-m="kirim"' : 'type="submit"'}>${daftar ? 'Bikin akun' : 'Masuk'}</button></form>
      <button class="tombol" id="m-tukar" data-m="tukar">${daftar ? 'Udah punya akun? Masuk' : 'Belum punya akun? Daftar'}</button>
      ${daftar ? '' : '<button class="tombol polos" id="m-lupa" data-m="lupa">Lupa kata sandi</button>'}
      <button class="tombol polos" id="m-depan" data-m="depan">Balik ke halaman depan</button></div>`;
  };
  // Versi contoh dengan halaman depan: tombolnya nggak login beneran, langsung masuk ke data contoh.
  const adaDepan = 'depan' in root.dataset;
  const masukContoh = teks => { Object.assign(ui, { tab: S.orang.a.nama ? 'hari' : 'awal', awal: 0, akhirAwal: 2 }); gambar(); scrollTo(0, 0); if (teks) kabar(teks); };
  const kePintuContoh = p => { ui.tab = 'depan'; ui.pintu = p; gambar(); scrollTo(0, 0); };
  const PINTU = {
    google: () => masukContoh('Di aplikasi aslinya, ini buka login Google.'), kirim: () => masukContoh('Di aplikasi aslinya, email dan sandinya dicek dulu.'), contoh: () => masukContoh(),
    pakaiEmail: () => kePintuContoh('masuk'), depan: () => kePintuContoh('depan'), tukar: () => kePintuContoh(ui.pintu === 'daftar' ? 'masuk' : 'daftar'), lupa: () => kabar('Di aplikasi aslinya, tautan ganti sandinya dikirim ke email.')
  };
  const layarPintuContoh = () => (ui.pintu === 'depan' ? layarDepan({ contoh: true, cumaGoogle: ISI.cumaGoogle }) : layarEmail({ contoh: true, daftar: ui.pintu === 'daftar' }));

  // ---------- Bantuan ----------
  const nama = w => S.orang[w].nama || (w === ui.aku ? 'Aku' : 'Pasangan');
  const dia = () => X.lain(ui.aku);
  // Sisi yang punya HP ini. Bedanya sama ui.aku cuma waktu lagi lihat punya pasangan (ada di versi tambahan aja).
  const pemilik = () => akun?.sisi || ui.aku, tamu = () => pemilik() !== ui.aku;
  const D = (id, awal = '') => (id in ui.draf ? ui.draf[id] : awal);
  const visiById = id => S.visi.find(v => v.id === id);
  let jamKabar, batalkan = null;
  const kabar = (teks, batal) => {
    clearTimeout(jamKabar); batalkan = batal || null;
    $('kabar').innerHTML = `<div><span>${esc(teks)}</span>${batal ? '<button data-k="batal" id="batal">Batalin</button>' : ''}</div>`;
    jamKabar = setTimeout(() => { $('kabar').innerHTML = ''; batalkan = null; }, batal ? 7000 : 3500);
  };
  const buka = (jenis, isi = {}) => { ui.lembar = { jenis, ...isi }; ui.draf = {}; gambar(); $('tirai').scrollTop = 0; $('lembar').focus(); };
  let asalFokus = null;
  const tutup = () => { ui.lembar = null; ui.draf = {}; gambar(); const f = asalFokus && $(asalFokus); if (f) f.focus(); };
  const ulang = () => { simpan(); gambar(); };
  const denganBatal = (teks, fn) => { const lama = JSON.stringify(S); fn(); ulang(); const baru = JSON.stringify(S); kabar(teks, () => { if (awan) return awan.batal(JSON.parse(lama), JSON.parse(baru)); S = JSON.parse(lama); ulang(); }); };

  const tombolPilih = (grup, opsi, dipilih, banyak = false) => `<div class="pilihan" role="group">${opsi.map((o, i) => {
    const id = o.id ?? o, on = banyak ? dipilih.includes(id) : dipilih === id;
    return `<button type="button" class="tombol" id="${grup}-${i}" data-k="pilih" data-grup="${grup}" data-nilai="${esc(id)}" ${banyak ? 'data-banyak="1"' : ''} aria-pressed="${on}">${esc(o.nama ?? o)}</button>`;
  }).join('')}</div>`;
  const isian = (id, label, nilai, attr = '') => `<label class="isian">${label}<input type="text" id="${id}" value="${esc(D(id, nilai))}" autocomplete="off" ${attr}></label>`;
  const centangan = (id, label, nilai, attr = '') => `<label class="centang"><input type="checkbox" id="${id}" ${D(id, nilai) ? 'checked' : ''} ${attr}><span>${label}</span></label>`;
  const gagal = () => (ui.lembar?.gagal ? `<p class="gagal" role="alert">${esc(ui.lembar.gagal)}</p>` : '');

  const TB = window.TAMBAHAN?.({
    X, ISI, IK, ui, $, esc, D, nama, dia, tamu, pemilik, hariIni, isian, centangan, gagal, tombolPilih, visiById, kabar, jawaban: (...a) => jawaban(...a), denganBatal,
    S: () => S, akun: () => akun, info: () => info, awan: () => awan, buka: (...a) => buka(...a), tutup: () => tutup(), ulang: () => ulang(), simpan: () => simpan(), gambar: () => gambar(),
    barisHabit: (...a) => barisHabit(...a), pilihGaya: () => pilihGaya(), daftarPaket: () => daftarPaket(), simpanFile: (...a) => simpanFile(...a), logo: LOGO, adaDepan: () => adaDepan
  });

  // ---------- Kepala ----------
  const gambarKepala = () => {
    root.dataset.gaya = S.orang[pemilik()].gaya;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', ISI.GAYA.find(g => g.id === root.dataset.gaya).kepala);
    if (ui.tab === 'awal') return kePintu();
    if (ui.tab === 'depan') return kePintu('<div class="wadah"><span>Ini contoh, tombolnya nggak login beneran</span></div>');
    $('badan').classList.remove('pintu');
    $('strip').innerHTML = !awan ? `<div class="wadah"><span>${S.contoh ? 'Data contoh' : 'Versi coba'}, ini HP ${esc(nama(ui.aku))}</span><button id="tukar" data-k="tukar">Lihat HP ${esc(nama(dia()))}</button></div>`
      : tamu() ? `<div class="wadah"><span>Lagi lihat punya ${esc(nama(ui.aku))}</span><button id="balik-tamu" data-k="lihatPasangan">Balik ke punyaku</button></div>`
      : info.offline ? '<div class="wadah"><span>Lagi offline. Tetap bisa diisi, nanti nyusul sendiri.</span></div>'
      : info.berdua ? '' : `<div class="wadah"><span>${esc(nama(dia()))} belum gabung</span><button id="undang" data-k="undang">Undang sekarang</button></div>`;
    const j = { hari: ['Hari ini', `${X.namaHari(hariIni())}, ${X.tanggal(hariIni())}`], visi: ui.bagian === 'linimasa' ? ['Linimasa kita', 'Cerita kalian sejauh ini'] : TB?.judul?.[ui.bagian]?.() || ['Visi kita', `${S.visi.length} dari ${ISI.MAKS.visi} visi`], evaluasi: ['Evaluasi', `Pekan ${X.rentang(ui.pekan || X.pekanEvaluasi(hariIni()))}`], atur: ['Pengaturan', `Punya ${nama(ui.aku)}`] }[ui.tab];
    const judul = ui.tab === 'hari' && ui.hari !== hariIni() ? X.namaHari(ui.hari) : j[0], sub = ui.tab === 'hari' ? `${X.namaHari(ui.hari)}, ${X.tanggal(ui.hari)}` : j[1];
    $('kepala').innerHTML = `<div class="wadah"><span class="lencana">${LOGO}</span><div class="judul"><p class="hias">${esc(sub)}</p><h1>${esc(judul)}</h1></div>${ui.tab === 'atur'
      ? `<button class="ikon" id="ke-atur" data-k="tab" data-tab="hari" aria-label="Tutup pengaturan">${IK.tutup}</button>`
      : `<button class="ikon" id="ke-atur" data-k="tab" data-tab="atur" aria-label="Pengaturan">${IK.atur}</button>`}</div>${ui.tab === 'visi' ? `<div class="wadah">${belahVisi()}</div>` : ''}`;
    $('tab').hidden = false;
    $('tab').innerHTML = `<div>${[['hari', 'Hari ini'], ['visi', 'Visi'], ['evaluasi', 'Evaluasi']].map(([t, n]) => `<button id="tab-${t}" data-k="tab" data-tab="${t}" ${ui.tab === t ? 'aria-current="page"' : ''}>${IK[t]}${n}</button>`).join('')}</div>`;
  };

  // ---------- Hari ini ----------
  let lingkarLama = null;
  const ukurLingkar = k => {
    const b = X.hitungBareng(S, k), p = b.total ? b.beres / b.total : 0, o = {};
    for (const w of ['a', 'b']) { const h = X.hitungHari(S, w, k, ui.aku); o[w] = { ...h, libur: X.lagiLibur(S, k, w), isi: h.total ? h.beres / h.total : 0, x: w === 'a' ? 90 + 54 * p : 270 - 54 * p }; }
    return { ...o, bareng: b };
  };
  const lingkar = k => {
    const u = ukurLingkar(k), l = lingkarLama?.k === k && lingkarLama.aku === ui.aku ? lingkarLama.u : u;
    lingkarLama = { k, aku: ui.aku, u };
    const satu = w => `<g class="geser" data-w="${w}" style="transform:translate(${l[w].x}px,82px)"><circle r="76" fill="var(--${w})" fill-opacity="var(--pudar)"/><g clip-path="url(#potong)"><rect class="isi" x="-76" y="76" width="152" height="152" fill="var(--${w})" fill-opacity=".86" style="transform:translateY(${-152 * l[w].isi}px)"/></g><circle r="76" fill="none" stroke="var(--${w})" stroke-width="3" ${u[w].libur ? 'stroke-dasharray="4 9" stroke-linecap="round"' : ''}/></g>`;
    const ket = w => (u[w].libur ? 'lagi libur' : u[w].total ? `${u[w].beres} dari ${u[w].total} beres` : 'belum ada habit');
    const b = u.bareng;
    const teks = u[ui.aku].libur ? 'Kamu lagi libur. Habit hari ini nggak dihitung.' : !b.total ? 'Tambah satu habit bareng, biar lingkarannya bisa ketemu.' : b.beres === b.total ? 'Habit bareng beres semua. Lingkarannya nempel.' : `${b.beres} dari ${b.total} habit bareng beres. Makin banyak, makin nempel.`;
    return `<div class="lingkar"><svg viewBox="0 0 360 206" role="img" aria-label="${esc(`${nama('a')} ${ket('a')}, ${nama('b')} ${ket('b')}`)}"><defs><clipPath id="potong"><circle r="76"/></clipPath></defs>${satu('a')}${satu('b')}
      <text x="90" y="182" text-anchor="middle">${esc(nama('a'))}</text><text class="kecil" x="90" y="200" text-anchor="middle">${ket('a')}</text><text x="270" y="182" text-anchor="middle">${esc(nama('b'))}</text><text class="kecil" x="270" y="200" text-anchor="middle">${ket('b')}</text></svg><p>${teks}</p></div>`;
  };
  const gerakLingkar = () => { const u = lingkarLama?.u; if (u) for (const g of document.querySelectorAll('.lingkar .geser')) { const w = g.dataset.w; g.style.transform = `translate(${u[w].x}px,82px)`; g.querySelector('.isi').style.transform = `translateY(${-152 * u[w].isi}px)`; } };

  const barisHabit = (h, k) => {
    const w = ui.aku, on = !!X.tglCentang(S, h, w, k), v = visiById(h.visi), bareng = h.untuk === 'bareng', on2 = bareng && !!X.tglCentang(S, h, dia(), k);
    const kecil = [h.pribadi ? `${IK.kunci} Cuma kamu yang lihat` : '', TB ? TB.ketHabit(h, k) : v ? esc(v.teks) : ''].filter(Boolean).join(' · ');
    const kotak = bareng
      ? `<span class="dua ${on && on2 ? 'nyatu' : ''}"><span class="kotakcek aku w${w}">${IK.cek}</span><span class="kotakcek w${dia()} ${on2 ? 'on' : ''}">${IK.cek}</span></span>`
      : `<span class="kotakcek aku w${w}">${IK.cek}</span>`;
    const status = bareng ? (on && on2 ? 'Beres bareng' : on2 ? `${nama(dia())} udah, tinggal kamu` : on ? `Nunggu ${nama(dia())}` : '') : '';
    return `<li><button class="habit" role="checkbox" aria-checked="${on}" id="cek-${h.id}" data-k="cek" data-id="${h.id}"><span class="emo" aria-hidden="true">${esc(h.emoji)}</span><span class="teks">${esc(h.teks)}${status || kecil ? `<small>${status ? esc(status) : ''}${status && TB && kecil ? ' · ' : ''}${status && !TB ? '' : kecil}</small>` : ''}</span>${kotak}</button><button class="ikon" id="ubah-${h.id}" data-k="ubahHabit" data-id="${h.id}" aria-label="Ubah ${esc(h.teks)}">${IK.ubah}</button></li>`;
  };
  const layarHari = () => {
    const k = ui.hari, t = hariIni(), w = ui.aku, sendiri = X.habitSendiri(S, w, k), bareng = X.habitBareng(S, k), p = X.hitungHari(S, dia(), k, w), libur = X.lagiLibur(S, k, w), pl = X.lagiLibur(S, k, dia());
    const kosong = !sendiri.length && !bareng.length;
    return `<div class="kolom"><div><section class="seksi">${lingkar(k)}
      <div class="hari" role="group" aria-label="Pilih hari">${[6, 5, 4, 3, 2, 1, 0].map(n => X.geser(t, -n)).map(d => `<button id="hari-${d}" data-k="hari" data-hari="${d}" aria-pressed="${d === k}" aria-label="${X.namaHari(d)} ${X.tanggal(d)}">${X.namaHari(d) === 'Ahad' ? 'Ahd' : X.namaHari(d).slice(0, 3)}<b>${X.tgl(d).getDate()}</b><i class="${X.hitungBareng(S, d).beres ? 'ada' : ''}"></i></button>`).join('')}</div></section></div>
      <div>${S.janji && S.janji.tgl <= t ? `<section class="seksi">${kotakBerdua()}</section>` : ''}${kosong ? `<div class="seksi"><div class="kotak tumpuk"><h2>Belum ada habit</h2><p>Mulai dari satu atau dua dulu, atau pakai paket yang udah jadi.</p><button class="tombol utama" id="kosong-tambah" data-k="habitBaru" data-untuk="aku">Tambah habit</button><button class="tombol" id="kosong-paket" data-k="tab" data-tab="atur">Lihat paket siap pakai</button></div></div>` : ''}
      <section class="seksi"><div class="baris antara"><h2>Bareng</h2><button class="tombol polos" id="tambah-bareng" data-k="habitBaru" data-untuk="bareng">Tambah</button></div>${bareng.length ? `<ul class="daftar">${bareng.map(h => barisHabit(h, k)).join('')}</ul>` : '<p class="redup">Habit bareng beres kalau dua-duanya centang.</p>'}</section>
      <section class="seksi"><div class="baris antara"><h2>Habit aku</h2><button class="tombol polos" id="tambah-aku" data-k="habitBaru" data-untuk="aku">Tambah</button></div>${sendiri.length ? `<ul class="daftar">${sendiri.map(h => barisHabit(h, k)).join('')}</ul>` : '<p class="redup">Belum ada habit punyamu sendiri.</p>'}</section>
      ${TB ? TB.hariBawah(k) : ''}
      ${S.janji && S.janji.tgl > t ? `<section class="seksi">${kotakBerdua()}</section>` : ''}
      <section class="seksi rapat"><div class="pasangan w${dia()}"><div><h3>${esc(nama(dia()))}</h3><p>${pl ? 'Lagi libur hari ini.' : p.total ? `${p.beres} dari ${p.total} beres.` : 'Belum punya habit.'}</p></div><button class="tombol" id="semangat" data-k="semangat">${pl ? 'Kirim pesan' : p.total && p.beres === p.total ? 'Kasih selamat' : 'Semangatin'} lewat WhatsApp</button>${TB ? '<button class="tombol polos" id="lihat-pasangan" data-k="habitPasangan">Lihat habitnya</button>' : ''}</div></section>
      <section class="seksi"><button class="tombol penuh" id="libur" data-k="libur" aria-pressed="${libur}">${libur ? 'Batalin libur' : 'Libur dulu hari ini'}</button><p class="redup">Buat haid, sakit, atau safar. Alasannya nggak dicatat, ${esc(nama(dia()))} cuma lihat kamu lagi libur.</p></section></div></div>`;
  };

  // ---------- Visi ----------
  const jawaban = j => `<div class="jawab">${['a', 'b'].map(w => `<div class="w${w}"><b>${esc(nama(w))}</b>${esc(j[w])}</div>`).join('')}</div>`;
  const belahVisi = () => `<div class="belah" role="group" aria-label="Pilih tampilan">${[['visi', 'Visi'], ...(TB?.bagian || []), ['linimasa', 'Linimasa']].map(([b, n]) => `<button id="lihat-${b}" data-k="bagian" data-bagian="${b}" aria-pressed="${ui.bagian === b}">${n}</button>`).join('')}</div>`;
  const barisMomen = x => `<li class="${x.jenis === 'tonggak' ? 'capai' : x.era ? 'awalan' : ''}"><button id="lm-${x.id}" data-k="${x.jenis === 'momen' ? 'ubahMomen' : 'tanggalTonggak'}" data-id="${x.id}" data-visi="${x.visi || ''}"><small>${x.tgl ? X.tanggalTahun(x.tgl) : 'Tanggalnya belum diisi'}</small><b>${esc(x.teks)}</b>${x.ket ? `<small>Tonggak dari visi ${esc(x.ket)}</small>` : ''}</button></li>`;
  const layarLinimasa = () => {
    const L = X.linimasa(S), adaEra = S.momen.some(m => m.era), t = hariIni();
    const masa = e => [!e.mulai ? '' : e.akhir ? `${X.tanggalTahun(e.mulai)} sampai ${X.tanggalTahun(e.akhir)}, ${X.lama(e.mulai, e.akhir)}` : e.mulai === t ? 'Mulai hari ini' : `Sejak ${X.tanggalTahun(e.mulai)}, udah ${X.lama(e.mulai, t)}`, e.pekan ? `${e.pekan} pekan dievaluasi bareng` : ''].filter(Boolean).join('. ');
    return `<div class="garis-waktu">
      ${adaEra ? '' : `<section class="seksi"><div class="kotak tumpuk"><h2>Cerita kalian mulai dari mana?</h2><p>Masukin tanggal nikah kalian buat mulai era pertama. Tonggak yang kalian capai masuk sendiri ke sini.</p><button class="tombol utama" id="mulai-nikah" data-k="momenBaru" data-nikah="1">Mulai dari tanggal nikah</button></div></section>`}
      <section class="seksi bening"><button class="tombol penuh" id="momen-baru" data-k="momenBaru">Tambah momen</button></section>
      ${L.era.map(e => `<section class="seksi era">${e.nama || masa(e) ? `<div>${e.nama ? `<h2>${esc(e.nama)}</h2>` : ''}${masa(e) ? `<p class="redup">${masa(e)}.</p>` : ''}</div>` : ''}<ol class="linimasa">${e.isi.map(barisMomen).join('')}</ol></section>`).join('')}
      ${L.belum.length ? `<section class="seksi era"><div><h2>Kapan ini kecapai?</h2><p class="redup">Ketuk buat isi tanggalnya.</p></div><ol class="linimasa">${L.belum.map(barisMomen).join('')}</ol></section>` : ''}</div>`;
  };
  const layarVisi = () => {
    if (ui.bagian === 'linimasa') return layarLinimasa();
    if (TB?.layar[ui.bagian]) return TB.layar[ui.bagian]();
    const q = S.tanya, penuh = S.visi.length >= ISI.MAKS.visi;
    let kotak;
    if (q) {
      const aku = q.jawab[ui.aku], d = q.jawab[dia()];
      kotak = `<div class="kotak tumpuk"><h2>${esc(q.teks)}</h2>${aku && d ? `${jawaban(q.jawab)}<p>Yang sama dari dua jawaban ini apa? Jadiin satu visi.</p><button class="tombol utama" id="gabung" data-k="gabung" ${penuh ? 'disabled' : ''}>Jadiin visi bareng</button>`
        : aku ? `<p>Jawabanmu udah masuk. Kebukanya nanti, bareng jawaban ${esc(nama(dia()))}.</p>` : `<p>${d ? `${esc(nama(dia()))} udah jawab. Jawabannya kebuka kalau kamu udah jawab juga.` : 'Jawab sendiri-sendiri dulu, nanti dibuka bareng.'}</p><button class="tombol utama" id="jawab" data-k="jawab">Jawab</button>`}
        <button class="tombol polos" id="ganti-tanya" data-k="pilihTanya">Ganti pertanyaan</button></div>`;
    } else kotak = penuh ? `<p class="redup">Udah ${ISI.MAKS.visi} visi. Beresin atau hapus satu dulu kalau mau nambah.</p>` : `<div class="kotak tumpuk"><h2>Cari visi berikutnya</h2><p>Pilih satu pertanyaan. Kalian jawab sendiri-sendiri, baru dibuka bareng.</p><button class="tombol utama" id="pilih-tanya" data-k="pilihTanya">Pilih pertanyaan</button><button class="tombol" id="visi-langsung" data-k="visiBaru">Udah tahu, langsung tulis</button></div>`;
    return `<div class="tumpuk visis">${S.visi.map(v => {
      const ok = v.tonggak.filter(t => t.ok).length, hb = S.habit.filter(h => h.visi === v.id && X.aktif(h, hariIni()) && (h.untuk !== dia() || !h.pribadi)).length;
      return `<article class="kotak visi"><div class="baris antara"><h2>${esc(v.teks)}</h2><button class="ikon" id="ubah-${v.id}" data-k="ubahVisi" data-id="${v.id}" aria-label="Ubah visi ${esc(v.teks)}">${IK.ubah}</button></div>
        ${v.tonggak.length ? `<div class="jejak" aria-hidden="true">${v.tonggak.map((_, i) => `<i class="${i < ok ? 'ok' : ''}"></i>`).join('')}</div>` : ''}
        <div class="tonggak">${v.tonggak.map(t => `<button role="checkbox" aria-checked="${t.ok}" id="tg-${t.id}" data-k="tonggak" data-visi="${v.id}" data-id="${t.id}"><span class="titik">${IK.cek}</span><span>${esc(t.teks)}</span></button>`).join('')}</div>
        ${TB ? TB.ketVisi(v) : ''}<p class="redup">${hb ? `${hb} habit nempel ke visi ini.` : 'Belum ada habit yang nempel ke visi ini.'}</p></article>`;
    }).join('')}${tamu() ? '' : kotak}</div>`;
  };

  // ---------- Waktu berdua ----------
  const jadwal = j => `${X.namaHari(j.tgl)}, ${X.tanggal(j.tgl)}, jam ${j.jam.replace(':', '.')}`;
  const kotakBerdua = (butuh = '') => {
    const j = S.janji;
    if (!j) return `<div class="kotak tumpuk"><div><h3>Waktu berdua</h3><p class="${butuh ? '' : 'redup'}">${butuh || 'Pilih satu hari, terus masukin ke kalender HP biar nggak kelewat.'}</p></div><button class="tombol ${butuh ? 'utama' : ''}" id="berdua-atur" data-k="berdua">Pilih harinya</button></div>`;
    if (j.tgl < hariIni()) return `<div class="kotak tumpuk"><div><h3>Waktu berduanya jadi?</h3><p>${esc(j.teks)}. ${jadwal(j)}.</p></div><button class="tombol utama" id="berdua-jadi" data-k="berduaJadi">Jadi, simpan ke linimasa</button><button class="tombol" id="berdua-atur" data-k="berdua">Pilih hari lain</button></div>`;
    return `<div class="kotak tumpuk"><div><h3>${j.tgl === hariIni() ? 'Hari ini waktu berdua' : 'Waktu berdua'}</h3><p>${esc(j.teks)}. ${jadwal(j)}.</p></div><div class="baris"><button class="tombol" style="flex:1" id="berdua-kalender" data-k="berduaKalender">Masukin kalender</button><button class="tombol polos" id="berdua-atur" data-k="berdua">Ubah</button></div></div>`;
  };
  const butuhBerdua = ev => {
    if (!X.terbuka(ev)) return '';
    const w = ['a', 'b'].filter(x => ev[x].bantu.includes('Waktu berdua'));
    return !w.length ? '' : w.length === 2 ? 'Kalian sama-sama lagi butuh waktu berdua. Yuk pilih harinya.' : `${w[0] === ui.aku ? 'Kamu' : esc(nama(w[0]))} lagi butuh waktu berdua. Yuk pilih harinya.`;
  };

  // ---------- Evaluasi ----------
  const batang = (h, pk) => {
    const x = X.statPekan(S, h, pk, hariIni()), w = h.untuk === 'bareng' ? '' : `w${h.untuk}`;
    return `<div class="batang ${w}"><p><span>${esc(h.teks)}</span><span>${X.statTeks(h, x)}</span></p><div class="rel" aria-hidden="true">${X.pekan(pk).map(d => `<i class="${(h.untuk === 'bareng' ? X.bersama(S, h.id, d) : X.dicentang(S, h.id, d, h.untuk)) ? 'ok' : ''}"></i>`).join('')}</div></div>`;
  };
  const rekapPekan = pk => {
    const hs = X.habitPekan(S, pk, hariIni()).filter(h => h.untuk !== dia() || !h.pribadi);
    const g = [['bareng', 'Bareng'], [ui.aku, 'Habit aku'], [dia(), `Habit ${nama(dia())}`]].map(([w, j]) => [j, hs.filter(h => h.untuk === w)]).filter(x => x[1].length);
    return g.length ? g.map(([j, l]) => `<div class="tumpuk"><h3>${esc(j)}</h3>${l.map(h => batang(h, pk)).join('')}</div>`).join('') : '<p class="redup">Belum ada habit di pekan ini.</p>';
  };
  const layarKilat = pk => {
    const e = ui.ev, hs = X.habitPekan(S, pk, hariIni()).filter(h => (h.untuk === ui.aku || h.untuk === 'bareng') && X.aktif(h, hariIni()));
    const isi = [
      `<h2>Pekan ini kerasa gimana buat kamu?</h2><div class="tumpuk">${ISI.RASA.map(r => `<button class="tombol penuh" id="rasa-${r.id}" data-k="rasa" data-nilai="${r.id}" aria-pressed="${e.rasa === r.id}">${r.nama}</button>`).join('')}</div>`,
      `<h2>Habit mana yang lanjut, dikecilin, atau diganti?</h2><div class="tumpuk">${hs.map(h => `<div class="kotak tumpuk"><h3>${esc(h.teks)}</h3><div class="pilihan" role="group" aria-label="${esc(h.teks)}">${ISI.NASIB.map(n => `<button class="tombol" id="ns-${h.id}-${n.id}" data-k="nasib" data-id="${h.id}" data-nilai="${n.id}" aria-pressed="${(e.nasib[h.id] || 'lanjut') === n.id}">${n.nama}</button>`).join('')}</div></div>`).join('') || '<p class="redup">Belum ada habit yang jalan.</p>'}</div><button class="tombol utama penuh" id="ev-lanjut" data-k="evLanjut">${Object.values(e.nasib).some(n => n !== 'lanjut') ? 'Terus' : 'Lanjut semua'}</button>`,
      `<h2>Pekan depan kamu paling butuh apa?</h2>${tombolPilih('ev-bantu', ISI.BANTU, e.bantu, true)}${isian('ev-lain', 'Atau tulis sendiri', '', 'maxlength="60"')}<button class="tombol utama penuh" id="ev-kirim" data-k="evKirim">Kirim jawabanku</button>`
    ][e.langkah];
    return `<div class="awal"><p class="redup">Pertanyaan ${e.langkah + 1} dari 3</p>${isi}<button class="tombol polos" id="ev-balik" data-k="evBalik">Balik</button></div>`;
  };
  const layarNgobrol = pk => {
    const i = ui.ev.kartu, kartu = X.kartuPekan(pk), akhir = i === kartu.length - 1;
    return `<div class="awal"><p class="redup">Kartu ${i + 1} dari ${kartu.length}. Satu HP berdua, gantian jawab.</p><div class="kartu"><small>${ISI.KARTU_JUDUL[i]}</small><p>${esc(kartu[i])}</p></div>
      <label class="isian">Catatan berdua, boleh kosong<textarea id="ng-${i}" maxlength="300">${esc(D(`ng-${i}`, ''))}</textarea></label>
      <div class="baris"><button class="tombol" id="ng-balik" data-k="ngBalik">Balik</button><button class="tombol utama" style="flex:1" id="ng-lanjut" data-k="ngLanjut">${akhir ? 'Beres' : 'Kartu berikutnya'}</button></div></div>`;
  };
  const hasil = (ev, pk) => {
    const nasib = id => ISI.NASIB.find(n => n.id === id).nama.toLowerCase();
    const ubah = Object.entries(ev[ui.aku]?.nasib || {}).concat(Object.entries(ev[dia()]?.nasib || {}).filter(([id]) => S.habit.find(h => h.id === id)?.untuk === 'bareng')).filter(([id, n], i, l) => n !== 'lanjut' && l.findIndex(x => x[0] === id) === i && S.habit.some(h => h.id === id && X.aktif(h, hariIni())));
    return `${X.terbuka(ev) ? `<div class="jawab">${['a', 'b'].map(w => `<div class="w${w}"><b>${esc(nama(w))}</b>Pekannya ${esc(ev[w].rasa)}.${ev[w].bantu.length ? ` Butuh ${esc(ev[w].bantu.join(', ').toLowerCase())}.` : ''}</div>`).join('')}</div>` : ''}
      ${ev.ngobrol?.selesai ? `<div class="kotak tumpuk"><h3>Catatan ngobrol</h3>${ev.ngobrol.catatan.some(Boolean) ? X.kartuPekan(pk).map((q, i) => (ev.ngobrol.catatan[i] ? `<p><span class="redup">${esc(q)}</span><br>${esc(ev.ngobrol.catatan[i])}</p>` : '')).join('') : '<p>Udah ngobrol, tanpa catatan.</p>'}</div>` : ''}
      ${ubah.length ? `<div class="kotak tumpuk"><h3>Habit yang mau diubah</h3>${ubah.map(([id, n]) => { const h = S.habit.find(x => x.id === id); return `<div class="baris antara"><span>${esc(h.teks)}, mau ${nasib(n)}</span><button class="tombol" id="ev-ubah-${id}" data-k="ubahHabit" data-id="${id}">Ubah</button></div>`; }).join('')}</div>` : ''}`;
  };
  const kotakSyukur = b => {
    const s = S.syukur[b] || {}, aku = s[ui.aku], d = s[dia()], n = esc(nama(dia()));
    return `<div class="kotak tumpuk"><h3>Syukur ${X.namaBulan(b).split(' ')[0]}, sebulan sekali</h3><p class="redup">${aku && d ? 'Dua-duanya udah nulis.' : aku ? `Punyamu udah masuk. Kebukanya bareng punya ${n}.` : d ? `${n} udah nulis. Kebuka kalau kamu udah nulis juga.` : `Satu pertanyaan aja: apa yang paling kamu syukuri dari ${n}?`}</p><button class="tombol" id="syukur" data-k="syukur">${aku && d ? 'Buka syukurnya' : aku ? 'Lihat punyaku' : 'Tulis syukurku'}</button></div>`;
  };
  const layarEvaluasi = () => {
    const pk = ui.pekan || X.pekanEvaluasi(hariIni()), ev = S.evaluasi[pk] || {};
    if (ui.ev?.cara === 'kilat') return layarKilat(pk);
    if (ui.ev?.cara === 'ngobrol') return layarNgobrol(pk);
    const selesai = X.beresEvaluasi(ev), aku = ev[ui.aku], d = ev[dia()], ini = pk === X.pekanEvaluasi(hariIni()), T = tamu();
    const bulan = hariIni().slice(0, 7), dicek = S.visi.length && S.visi.every(v => v.cek[bulan]);
    const cara = [['kilat', 3, 'Kilat', 'Tiga ketukan di HP masing-masing'], ['ngobrol', 15, 'Ngobrol', 'Lima kartu, satu HP berdua'], ['rekap', 1, 'Rekap aja', 'Lagi sibuk, tinggal baca']];
    const pilih = `<div class="cara">${cara.filter(c => !(c[0] === 'kilat' && aku)).map(([id, m, n, t]) => `<button id="cara-${id}" data-k="cara" data-cara="${id}" class="${id === 'kilat' ? 'unggul' : ''}"><span class="menit">${m}<small>menit</small></span><span><b>${n}</b><br><span class="redup">${t}</span></span></button>`).join('')}</div>`;
    const riwayat = X.pekanBeres(S).filter(k => k !== pk).reverse().slice(0, 8);
    return `<div class="kolom"><div>
      ${ini ? '' : '<button class="tombol penuh" style="margin-top:14px" id="pekan-ini" data-k="lihatPekan" data-pekan="">Balik ke pekan ini</button>'}
      ${T ? `<section class="seksi"><h2>Evaluasi ${esc(nama(ui.aku))}</h2><p class="redup">Kilat, ngobrol, sama syukurnya diisi dari HP ${esc(nama(ui.aku))} sendiri.</p></section>` : `<section class="seksi">${selesai ? `<h2>Pekan ini udah dievaluasi</h2>${hasil(ev, pk)}<button class="tombol utama" id="rekap-wa" data-k="rekapWa">Kirim rekap ke WhatsApp</button><button class="tombol" id="rekap-kartu" data-k="rekapKartu">Bikin kartu buat Story</button>${ini && !ev.ngobrol ? '<button class="tombol polos" id="tambah-ngobrol" data-k="cara" data-cara="ngobrol">Lanjut ngobrol 15 menit</button>' : ''}`
        : ini ? `<h2>${aku ? `Nunggu jawaban ${esc(nama(dia()))}` : 'Mau evaluasi kayak gimana?'}</h2><p>${aku ? 'Jawabanmu udah masuk. Dua-duanya kebuka bareng.' : d ? `${esc(nama(dia()))} udah isi kilat. Jawabannya kebuka kalau kamu udah isi juga.` : 'Paling pas hari Ahad, tapi boleh kapan aja.'}</p>${pilih}` : '<h2>Pekan ini kelewat</h2><p>Nggak apa-apa, lanjut pekan berikutnya.</p>'}</section>`}
      ${ini ? `<section class="seksi">${kotakBerdua(butuhBerdua(ev))}</section>` : ''}
      ${S.visi.length ? `<section class="seksi"><div class="kotak tumpuk"><h3>Cek tonggak, sebulan sekali</h3><p class="redup">${dicek ? 'Bulan ini udah dicek.' : 'Lihat visi kalian udah sampai mana, sekitar 5 menit.'}</p><button class="tombol" id="cek-tonggak" data-k="cekTonggak">${dicek ? 'Lihat lagi' : 'Cek sekarang'}</button></div></section>` : ''}
      ${T ? '' : `<section class="seksi">${kotakSyukur(bulan)}</section>`}${TB ? TB.evaluasi(pk) : ''}</div>
      <div><section class="seksi"><h2>Rekap ${esc(X.rentang(pk))}</h2><div class="kotak tumpuk" style="gap:20px">${rekapPekan(pk)}</div></section>
      <section class="seksi"><h2>${X.pekanBeres(S).length} pekan dijalanin bareng</h2>${riwayat.length ? `<ul class="daftar riwayat">${riwayat.map(k => { const e = S.evaluasi[k]; return `<li><button id="rw-${k}" data-k="lihatPekan" data-pekan="${k}"><span><b>${esc(X.rentang(k))}</b><br><span class="redup">${X.caraEvaluasi(e)}</span></span>${X.terbuka(e) ? `<span class="rasa"><span class="wa">${esc(e.a.rasa)}</span><span class="wb">${esc(e.b.rasa)}</span></span>` : ''}</button></li>`; }).join('')}</ul>` : '<p class="redup">Riwayatnya muncul di sini.</p>'}</section></div></div>`;
  };

  // ---------- Pengaturan dan awal ----------
  const pilihGaya = () => `<div class="gayapilih" role="group" aria-label="Pilih gaya">${ISI.GAYA.map(g => `<button id="gaya-${g.id}" data-k="gaya" data-gaya="${g.id}" aria-pressed="${S.orang[ui.aku].gaya === g.id}"><span class="contoh g-${g.id}"></span><span class="nm">${g.nama}<small>${g.ket}</small></span></button>`).join('')}</div>`;
  const daftarPaket = () => ISI.PAKET.map(p => `<div class="kotak tumpuk"><div><h3>${esc(p.nama)}</h3><p class="redup">${esc(p.ket)}</p></div><button class="tombol" id="paket-${p.id}" data-k="paket" data-id="${p.id}">Lihat isinya</button></div>`).join('');
  const layarAtur = () => (TB ? TB.layarAtur() : layarAturUmum());
  const layarAturUmum = () => `<div class="kolom"><div>
      <section class="seksi"><h2>Gaya</h2><p class="redup">Cuma ganti punyamu. ${esc(nama(dia()))} bisa pilih sendiri.</p>${pilihGaya()}</section>
      <section class="seksi"><h2>Pengingat</h2><p class="redup">Masuk ke kalender HP, jadi tetap bunyi walau aplikasinya nggak dibuka.</p><button class="tombol" id="ingat" data-k="ingat">Pasang pengingat</button></section></div>
    <div><section class="seksi"><h2>Paket siap pakai</h2>${daftarPaket()}</section>
      <section class="seksi"><h2>Yang kelihatan ${esc(nama(dia()))}</h2><div class="kotak tumpuk"><p>Habit biasa, habit bareng, visi, dan jawaban evaluasi yang udah kebuka.</p><p>Habit yang ditandai “cuma aku” nggak pernah kelihatan, termasuk di hitungan dan rekapnya.</p></div></section>
      <section class="seksi"><h2>Masukan</h2><p class="redup">Ada yang error, bikin bingung, atau punya ide? Tulis aja.</p><button class="tombol" id="masukan" data-k="masukan">Kirim masukan</button></section>
      ${awan ? bagianAkun() : `<section class="seksi"><h2>Data</h2><p class="redup">Versi ini masih buat dicoba. Isinya cuma kesimpen di perangkat ini, belum nyambung ke HP ${esc(nama(dia()))}.</p><button class="tombol" id="mulai-kosong" data-k="tanyaKosong">Mulai dari kosong</button><button class="tombol" id="balik-contoh" data-k="tanyaContoh">Balikin data contoh</button>${adaDepan ? '<button class="tombol" id="ke-depan" data-k="keDepan">Lihat halaman depan</button>' : ''}</section>`}
      <p class="tanda">${LOGO}<span>${esc(ISI.APP.nama)}</span></p></div></div>`;
  const bagianAkun = () => `<section class="seksi"><h2>Pasangan</h2>${info.berdua ? `<p class="redup">Udah nyambung sama ${esc(nama(dia()))}.</p>` : `<p class="redup">Kirim undangan, biar habit dan visi kalian kebuka di dua HP.</p><button class="tombol" id="undang-atur" data-k="undang">Undang ${esc(nama(dia()))}</button><button class="tombol polos" id="punya-kode" data-k="punyaKode">Aku punya kode undangan</button>`}</section>
      <section class="seksi"><h2>Akun</h2><p class="redup">Masuk pakai ${esc(akun.email)}.</p><button class="tombol" id="unduh-data" data-k="unduhData">Unduh data aku</button><button class="tombol" id="keluar" data-k="keluar">Keluar</button><button class="tombol polos" id="hapus-akun" data-k="tanyaHapus">Hapus akun dan data</button><p class="redup"><a href="privasi.html" target="_blank" rel="noopener">Kebijakan privasi</a></p></section>`;
  const layarAwal = () => `<div class="awal">${[
    `<h2>Kenalan dulu</h2>${isian('o-a', 'Nama kamu', S.orang.a.nama, 'maxlength="20"')}${isian('o-b', 'Nama pasangan', S.orang.b.nama, 'maxlength="20"')}${ui.gagalAwal ? `<p class="gagal" role="alert">${esc(ui.gagalAwal)}</p>` : ''}<button class="tombol utama" id="o-lanjut" data-k="awalLanjut">Lanjut</button><button class="tombol polos" id="o-contoh" data-k="pakaiContoh">Lihat data contoh aja</button>`,
    `<h2>Pilih gaya kamu</h2><p>Pasanganmu bisa pilih yang lain di HP-nya.</p>${pilihGaya()}<button class="tombol utama" id="o-lanjut" data-k="awalLanjut">Lanjut</button>`,
    `<h2>Mulai dari mana?</h2><p>Bisa pakai paket, bisa juga nyari visi dulu berdua.</p>${daftarPaket()}<button class="tombol utama" id="o-visi" data-k="awalVisi">Cari visi berdua dulu</button><button class="tombol polos" id="o-hari" data-k="awalHari">Isi sendiri nanti</button>`
  ][ui.awal]}</div>`;

  // ---------- Lembar ----------
  const tanggalJam = ms => { const d = new Date(ms); return `${X.namaHari(X.kunci(d))}, ${X.tanggal(X.kunci(d))}`; };
  const LEMBAR = {
    undang: l => {
      const teks = l.kode && `Yuk bikin visi kita bareng di ${ISI.APP.nama}. Buka tautan ini, terus masuk ya:\n${akun.tautan(l.kode)}`;
      return [`Undang ${nama(dia())}`, l.kode ? `<p>Kirim tautannya ke ${esc(nama(dia()))}. Berlaku sampai ${esc(tanggalJam(l.sampai))}, dan cuma bisa dipakai sekali.</p><p class="kode" aria-label="Kode undangan">${esc(l.kode.slice(0, 4))} ${esc(l.kode.slice(4))}</p>
        <label class="isian">Pesannya<textarea id="u-teks" maxlength="400">${esc(D('u-teks', teks))}</textarea></label><a class="tombol utama" id="u-wa" data-wa="u-teks" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(D('u-teks', teks))}">Kirim lewat WhatsApp</a><button class="tombol" id="u-salin" data-k="salin" data-dari="u-teks">Salin pesannya</button>`
        : l.gagal ? `${gagal()}<button class="tombol utama" id="u-ulang" data-k="undang">Coba lagi</button>` : '<p class="redup">Lagi nyiapin undangannya…</p>'];
    },
    punyaKode: l => ['Pakai kode undangan', `<p>Kalau gabung ke ruang ${esc(nama(dia()))}, isi yang udah kamu buat di sini dihapus.</p>${isian('g-kode', 'Kode 8 huruf', '', 'maxlength="12" autocapitalize="characters" placeholder="ABCD 2345"')}${gagal()}<button class="tombol utama" id="g-gabung" data-k="gabungKode" ${l.sibuk ? 'disabled' : ''}>${l.sibuk ? 'Lagi nyambungin…' : 'Gabung'}</button>`],
    hapusAkun: l => ['Hapus akun dan data?', `<p>Nama, habit, centang, dan jawabanmu dihapus permanen, nggak bisa dibalikin.${info.berdua ? ` Visi, linimasa, habit bareng, dan catatan ngobrol tetap ada di ${esc(nama(dia()))}.` : ''}</p>${akun.jenis === 'sandi' ? '<label class="isian">Kata sandi kamu<input type="password" id="x-sandi" autocomplete="current-password"></label>' : '<p class="redup">Nanti diminta masuk Google sekali lagi, buat mastiin ini kamu.</p>'}${gagal()}
      <button class="tombol utama" id="x-ya" data-k="hapusAkun" ${l.sibuk ? 'disabled' : ''}>${l.sibuk ? 'Lagi dihapus…' : 'Hapus permanen'}</button><button class="tombol polos" id="x-batal" data-k="tutup">Nggak jadi</button>`],
    habit: l => {
      const h = l.id && S.habit.find(x => x.id === l.id), untuk = D('h-untuk', h ? (h.untuk === 'bareng' ? 'bareng' : 'aku') : l.untuk), emo = D('h-emoji', h?.emoji || '🌱');
      return [h ? 'Ubah habit' : 'Habit baru', `${isian('h-teks', 'Habitnya apa?', h?.teks || '', 'maxlength="40" placeholder="Tilawah 1 halaman"')}
        ${h ? '' : `<div class="tumpuk"><h3>Dijalanin siapa?</h3>${tombolPilih('h-untuk', [{ id: 'aku', nama: 'Aku sendiri' }, { id: 'bareng', nama: 'Bareng' }], untuk)}</div>`}
        ${TB ? TB.isianHabit(h, l, untuk) : `<label class="isian">Nempel ke visi<select id="h-visi"><option value="">Belum ada</option>${S.visi.map(v => `<option value="${v.id}" ${D('h-visi', h?.visi || '') === v.id ? 'selected' : ''}>${esc(v.teks)}</option>`).join('')}</select></label>`}
        ${S.orang[ui.aku].gaya === 'senja' ? `<div class="tumpuk"><h3>Emoji</h3><div class="emopilih" role="group" aria-label="Emoji">${ISI.EMOJI.map((e, i) => `<button type="button" id="em-${i}" data-k="pilih" data-grup="h-emoji" data-nilai="${e}" aria-pressed="${emo === e}">${e}</button>`).join('')}</div></div>` : ''}
        ${untuk === 'aku' && !tamu() ? centangan('h-pribadi', `Cuma aku yang lihat, ${esc(nama(dia()))} nggak`, h?.pribadi) : ''}${gagal()}
        <button class="tombol utama" id="h-simpan" data-k="simpanHabit">Simpan</button>${h ? '<button class="tombol polos" id="h-hapus" data-k="hapusHabit">Hapus habit ini</button>' : ''}${h && TB ? TB.jejakHabit(h) : ''}`];
    },
    semangat: () => {
      const k = ui.hari, p = X.hitungHari(S, dia(), k, ui.aku), jenis = X.lagiLibur(S, k, dia()) ? 'libur' : p.total && p.beres === p.total ? 'beres' : 'kurang', teks = D('s-teks', ISI.SEMANGAT[jenis][0]);
      return [`Pesan buat ${nama(dia())}`, `<div class="tumpuk">${ISI.SEMANGAT[jenis].map((t, i) => `<button class="tombol" id="sm-${i}" data-k="isiSemangat" data-teks="${esc(t)}" aria-pressed="${teks === t}">${esc(t)}</button>`).join('')}</div><label class="isian">Atau ubah kata-katanya<textarea id="s-teks" maxlength="300">${esc(teks)}</textarea></label>
        <a class="tombol utama" id="s-wa" data-wa="s-teks" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks)}">Buka WhatsApp</a><button class="tombol" id="s-salin" data-k="salin" data-dari="s-teks">Salin pesannya</button>`];
    },
    tanya: () => ['Pilih pertanyaan', `<div class="tumpuk">${ISI.TANYA.map((t, i) => `<button class="tombol" style="justify-content:flex-start;text-align:left" id="tn-${i}" data-k="pakaiTanya" data-i="${i}" aria-pressed="${S.tanya?.teks === t}">${esc(t)}</button>`).join('')}</div>${S.tanya && (S.tanya.jawab.a || S.tanya.jawab.b) ? '<p class="redup">Kalau diganti, jawaban yang sekarang ikut hilang.</p>' : ''}`],
    jawab: () => [S.tanya.teks, `<label class="isian">Jawabanmu<textarea id="j-teks" maxlength="300">${esc(D('j-teks', ''))}</textarea></label><p class="redup">${esc(nama(dia()))} belum bisa baca sebelum dua-duanya jawab.</p>${gagal()}<button class="tombol utama" id="j-kirim" data-k="kirimJawab">Kirim jawabanku</button>`],
    visi: l => {
      const v = l.id && visiById(l.id);
      return [v ? 'Ubah visi' : 'Visi bareng', `${l.gabung ? jawaban(S.tanya.jawab) : ''}${isian('v-teks', 'Visinya, satu kalimat pendek', v?.teks || '', 'maxlength="60" placeholder="Rumah yang tenang buat cerita"')}
        <div class="tumpuk"><h3>Tonggak menuju ke sana</h3>${Array.from({ length: ISI.MAKS.tonggak }, (_, i) => `<input type="text" id="v-t${i}" aria-label="Tonggak ${i + 1}" maxlength="60" autocomplete="off" value="${esc(D(`v-t${i}`, v?.tonggak[i]?.teks || ''))}" ${i ? '' : 'placeholder="Langkah pertama yang bisa dicentang"'}>`).join('')}</div>${gagal()}
        <button class="tombol utama" id="v-simpan" data-k="simpanVisi">Simpan</button>${v ? '<button class="tombol polos" id="v-hapus" data-k="hapusVisi">Hapus visi ini</button>' : ''}`];
    },
    paket: l => {
      const p = ISI.PAKET.find(x => x.id === l.id), penuh = S.visi.length >= ISI.MAKS.visi;
      return [p.nama, `<div>${penuh ? `<p class="redup">Visi kalian udah ${ISI.MAKS.visi}, jadi yang masuk cuma habitnya.</p>` : centangan('p-visi', `Visi: ${esc(p.visi)}`, true)}${p.habit.map((h, i) => centangan(`p-${i}`, `${h.untuk === 'bareng' ? 'Bareng' : 'Habit aku'}: ${esc(h.teks)}`, true)).join('')}</div>
        <p class="redup">Sisa tempat: ${X.sisa(S, ui.aku, hariIni())} habit aku dan ${X.sisa(S, 'bareng', hariIni())} habit bareng.</p>${gagal()}<button class="tombol utama" id="p-pasang" data-k="pasangPaket">Pasang yang dicentang</button>`];
    },
    ingat: () => {
      const jam = D('i-jam', S.orang[ui.aku].jam), jenis = D('i-jenis', 'habit'), a = acara(jenis, jam);
      return ['Pasang pengingat', `<div class="tumpuk"><h3>Buat apa?</h3>${tombolPilih('i-jenis', [{ id: 'habit', nama: 'Habit, tiap hari' }, { id: 'ahad', nama: 'Evaluasi, tiap Ahad' }], jenis)}</div><label class="isian">Jam berapa?<input type="time" id="i-jam" value="${esc(jam)}"></label>
        <a class="tombol utama" id="i-google" target="_blank" rel="noopener" href="${esc(a.google)}">Tambah ke Google Kalender</a><button class="tombol" id="i-file" data-k="unduhIcs">Simpan file kalender buat iPhone</button><p class="redup">Judulnya cuma “${esc(a.judul)}”, isi habitmu nggak ikut.</p>`];
    },
    rekapWa: () => { const t = X.teksRekap(S, pekanLihat(), hariIni()); return ['Rekap buat WhatsApp', `<label class="isian">Isinya<textarea id="r-teks" style="min-height:260px">${esc(D('r-teks', t))}</textarea></label><p class="redup">Habit yang “cuma aku” nggak ikut di sini.</p><a class="tombol utama" id="r-wa" data-wa="r-teks" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(D('r-teks', t))}">Buka WhatsApp</a><button class="tombol" id="r-salin" data-k="salin" data-dari="r-teks">Salin teksnya</button>`]; },
    rekapKartu: () => ['Kartu buat Story', `<img id="k-gambar" alt="Kartu rekap pekan, dua pohon di padang rumput dan jumlah pekan yang dijalanin bareng">${centangan('k-nama', 'Pakai nama kami', false)}<p class="redup">Isi habit dan evaluasi nggak pernah masuk ke kartu.</p><button class="tombol utama" id="k-simpan" data-k="simpanKartu">Simpan gambarnya</button>`],
    cek: () => { const b = hariIni().slice(0, 7); return ['Cek tonggak bulan ini', `${S.visi.map(v => { const n = D(`c-${v.id}`, v.cek[b] || ''), ok = v.tonggak.filter(t => t.ok).length; return `<div class="kotak tumpuk"><div><h3>${esc(v.teks)}</h3><p class="redup">${v.tonggak.length ? `${ok} dari ${v.tonggak.length} tonggak kecapai` : 'Belum ada tonggak'}</p></div>${tombolPilih(`c-${v.id}`, ISI.CEK, n)}${n === 'ubah' ? '<p class="redup">Oke. Setelah disimpan, ubah visi atau habitnya di layar Visi.</p>' : ''}</div>`; }).join('')}${gagal()}<button class="tombol utama" id="c-simpan" data-k="simpanCek">Simpan</button>`]; },
    momen: l => {
      const m = l.id && S.momen.find(x => x.id === l.id), era = D('mo-era', m ? !!m.era : !!l.nikah);
      return [m ? 'Ubah momen' : l.nikah ? 'Tanggal nikah' : 'Momen baru', `${isian('mo-teks', 'Apa yang terjadi?', m?.teks || (l.nikah ? 'Nikah' : ''), 'maxlength="60" placeholder="Pindah rumah, wisuda, umroh bareng"')}
        <label class="isian">Tanggal berapa?<input type="date" id="mo-tgl" min="1950-01-01" max="${hariIni()}" value="${esc(D('mo-tgl', m?.tgl || ''))}"></label>
        ${centangan('mo-era', 'Ini awal era baru buat kita', era)}
        ${era ? `${isian('mo-nama', 'Nama eranya', m?.era || (l.nikah ? ISI.ERA[0] : ''), 'maxlength="40" placeholder="Era rumah pertama"')}<div class="pilihan" role="group" aria-label="Contoh nama era">${ISI.ERA.map((e, i) => `<button type="button" class="tombol" id="er-${i}" data-k="isiEra" data-nilai="${esc(e)}" aria-pressed="${D('mo-nama', m?.era || (l.nikah ? ISI.ERA[0] : '')) === e}">${esc(e)}</button>`).join('')}</div>` : ''}${gagal()}
        <button class="tombol utama" id="mo-simpan" data-k="simpanMomen">Simpan</button>${m ? '<button class="tombol polos" id="mo-hapus" data-k="hapusMomen">Hapus momen ini</button>' : ''}<p class="redup">Linimasa kelihatan di HP kalian berdua.</p>`];
    },
    tanggalTonggak: l => { const t = tonggakById(l.visi, l.id); return [t.teks, `<label class="isian">Kapan ini kecapai?<input type="date" id="tt-tgl" min="1950-01-01" max="${hariIni()}" value="${esc(D('tt-tgl', t.tgl || ''))}"></label>${gagal()}<button class="tombol utama" id="tt-simpan" data-k="simpanTanggal">Simpan</button>`]; },
    berdua: () => {
      const j = S.janji && S.janji.tgl >= hariIni() ? S.janji : null, lama = S.janji && ISI.BERDUA.includes(S.janji.teks) ? S.janji.teks : '';
      const hari = Array.from({ length: 8 }, (_, i) => X.geser(hariIni(), i)).map((d, i) => ({ id: d, nama: `${i ? X.namaHari(d) : 'Hari ini'} ${X.tgl(d).getDate()}` }));
      return ['Atur waktu berdua', `<div class="tumpuk"><h3>Mau ngapain?</h3>${tombolPilih('b-apa', ISI.BERDUA, D('b-apa', lama))}${isian('b-lain', 'Atau tulis sendiri', S.janji && !lama ? S.janji.teks : '', 'maxlength="40"')}</div>
        <div class="tumpuk"><h3>Hari apa?</h3>${tombolPilih('b-tgl', hari, D('b-tgl', j?.tgl || ''))}</div><label class="isian">Jam berapa?<input type="time" id="b-jam" value="${esc(D('b-jam', S.janji?.jam || '19:30'))}"></label>${gagal()}
        <button class="tombol utama" id="b-simpan" data-k="simpanBerdua">Simpan jadwalnya</button>${S.janji ? '<button class="tombol polos" id="b-hapus" data-k="hapusBerdua">Hapus jadwalnya</button>' : ''}`];
    },
    berduaKalender: () => {
      const j = S.janji, a = acaraBerdua(j);
      return ['Masukin ke kalender', `<p><b>${esc(j.teks)}</b><br>${jadwal(j)}</p><p>Biar diingetin HP. ${esc(nama(dia()))} bisa masukin juga dari HP-nya sendiri.</p>
        <a class="tombol utama" id="bk-google" target="_blank" rel="noopener" href="${esc(a.google)}">Tambah ke Google Kalender</a><button class="tombol" id="bk-file" data-k="unduhBerdua">Simpan file kalender buat iPhone</button><p class="redup">Kalau harinya diubah, acara lama di kalender dihapus sendiri ya.</p>`];
    },
    syukur: () => {
      const b = hariIni().slice(0, 7), s = S.syukur[b] || {}, aku = s[ui.aku], d = s[dia()], n = esc(nama(dia()));
      const lalu = Object.keys(S.syukur).filter(x => x < b && S.syukur[x][ui.aku]).sort().reverse();
      return [`Syukur ${X.namaBulan(b)}`, `${aku && d ? jawaban(s) : aku ? `<div class="jawab"><div class="w${ui.aku}"><b>${esc(nama(ui.aku))}</b>${esc(aku)}</div></div><p class="redup">Kebukanya nanti, bareng punya ${n}.</p>`
        : `<label class="isian">Bulan ini, apa yang paling kamu syukuri dari ${n}?<textarea id="sy-teks" maxlength="300">${esc(D('sy-teks', ''))}</textarea></label><p class="redup">${d ? `${n} udah nulis.` : `${n} belum nulis.`} Isinya kebuka kalau dua-duanya udah nulis.</p>${gagal()}<button class="tombol utama" id="sy-kirim" data-k="kirimSyukur">Kirim syukurku</button>`}
        ${lalu.length ? `<div class="tumpuk"><h3>Bulan-bulan lalu</h3>${lalu.map(x => `<div class="tumpuk"><p class="redup">${X.namaBulan(x)}</p><div class="jawab">${['a', 'b'].filter(w => w === ui.aku || S.syukur[x][w]).map(w => `<div class="w${w}"><b>${esc(nama(w))}</b>${esc(S.syukur[x][w])}</div>`).join('')}</div></div>`).join('')}</div>` : ''}`];
    },
    masukan: l => ['Kirim masukan', `<div class="tumpuk"><h3>Soal apa?</h3>${tombolPilih('ma-jenis', ISI.MASUKAN, D('ma-jenis', 'error'))}</div><label class="isian">Ceritain<textarea id="ma-teks" maxlength="1000" placeholder="Contoh: pas centang habit, layarnya balik ke atas">${esc(D('ma-teks', ''))}</textarea></label>
        ${awan ? centangan('ma-balas', `Boleh dibalas ke ${esc(akun.email)}`, false) : ''}<p class="redup">Habit, visi, dan jawabanmu nggak ikut kekirim. Yang ikut cuma versi aplikasi dan jenis HP atau browser kamu.</p>${gagal()}<button class="tombol utama" id="ma-kirim" data-k="kirimMasukan" ${l.sibuk ? 'disabled' : ''}>${l.sibuk ? 'Lagi dikirim…' : 'Kirim'}</button>`],
    yakin: l => [l.judul, `<p>${esc(l.teks)}</p><button class="tombol utama" id="y-ya" data-k="${l.ya}">${esc(l.tombol)}</button><button class="tombol polos" id="y-nggak" data-k="tutup">Nggak jadi</button>`]
  };
  const pekanLihat = () => ui.pekan || X.pekanEvaluasi(hariIni());
  const tonggakById = (visi, id) => visiById(visi)?.tonggak.find(t => t.id === id);
  const keGoogle = (judul, i, aturan) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: judul, dates: `${i.mulai}/${i.akhir}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta', ...(aturan && { recur: `RRULE:${aturan}` }) })}`;
  const acaraBerdua = j => { const judul = `Waktu berdua: ${j.teks}`, i = X.ics(judul, j.tgl, j.jam, '', 120, 60); return { ...i, google: keGoogle(judul, i) }; };
  const acara = (jenis, jam) => {
    const ahad = jenis === 'ahad', judul = ahad ? 'Evaluasi Ahad berdua' : 'Cek habit hari ini', k = ahad ? X.geser(X.senin(hariIni()), 6) : hariIni(), aturan = ahad ? 'FREQ=WEEKLY;BYDAY=SU' : 'FREQ=DAILY';
    const i = X.ics(judul, k, /^\d\d:\d\d$/.test(jam) ? jam : '20:30', aturan);
    return { judul, ...i, google: keGoogle(judul, i, aturan) };
  };

  // ---------- Kartu Story ----------
  const gambarKartu = async () => {
    const im = $('k-gambar'); if (!im) return;
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    const g = c.getContext('2d'); if (!g) return;
    const muatGambar = src => new Promise(r => { const p = new Image(); p.onload = () => r(p); p.onerror = () => r(null); p.src = src; setTimeout(() => r(null), 4000); });
    const [lukisan] = await Promise.all([muatGambar(`padang-${root.dataset.gaya}.webp`), document.fonts.load('400 200px "Comforter"').catch(() => {}), document.fonts.load('600 46px "Poppins"').catch(() => {})]);
    const st = getComputedStyle(root), V = n => st.getPropertyValue(n).trim(), F = u => `600 ${u}px "Poppins",system-ui,sans-serif`, J = u => `400 ${u}px "Comforter","Poppins",cursive`;
    const n = X.pekanBeres(S).filter(k => k <= pekanLihat()).length, hb = X.hariBareng(S, pekanLihat(), hariIni());
    g.fillStyle = V('--bg'); g.fillRect(0, 0, 1080, 1920);
    if (lukisan) { const s = 1920 / lukisan.height; g.drawImage(lukisan, (1080 - lukisan.width * s) / 2, 0, lukisan.width * s, 1920); }
    // Selubung tipis di atas, biar tulisannya kebaca.
    const selubung = g.createLinearGradient(0, 0, 0, 900); selubung.addColorStop(0, V('--bg')); selubung.addColorStop(1, V('--bg0')); g.globalAlpha = .72; g.fillStyle = selubung; g.fillRect(0, 0, 1080, 900); g.globalAlpha = 1;
    const tulis = (teks, y, lebar, tinggi) => { let baris = ''; for (const kata of teks.split(' ')) { if (baris && g.measureText(`${baris} ${kata}`).width > lebar) { g.fillText(baris, 540, y); y += tinggi; baris = kata; } else baris = baris ? `${baris} ${kata}` : kata; } g.fillText(baris, 540, y); return y; };
    g.textAlign = 'center'; g.fillStyle = V('--judul');
    g.font = J(230); g.fillText(`${n} pekan`, 540, 360, 960); g.font = J(170); g.fillText('jalan bareng', 540, 530, 960);
    g.fillStyle = V('--ink'); g.font = F(42);
    const y = tulis(hb ? `Pekan ini ${hb} hari habit bareng kami beres` : 'Pekan ini kami nyempetin evaluasi berdua', 640, 820, 60);
    if (D('k-nama', false)) g.fillText(`${nama('a')} dan ${nama('b')}`, 540, y + 84, 900);
    g.font = J(92); g.fillStyle = '#fff'; g.shadowColor = 'rgba(20,30,28,.55)'; g.shadowBlur = 18; g.fillText(ISI.APP.nama, 540, 1800); g.shadowBlur = 0;
    if ($('k-gambar')) $('k-gambar').src = c.toDataURL('image/png');
    kartu = c;
  };
  let kartu = null;
  const simpanFile = async (filename, blob) => {
    if (unduh) {
      try { await unduh.save({ filename, data: blob }); kabar('Filenya udah disimpan.'); }
      catch (e) { kabar(e?.code === 'declined' ? 'Nggak jadi disimpan.' : 'Belum bisa simpan dari sini.'); }
      return;
    }
    if (!window.claude) {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      return kabar('Filenya diunduh.');
    }
    kabar(filename.endsWith('.png') ? 'Tekan lama gambarnya buat nyimpen.' : 'Di sini file belum bisa disimpan. Pakai Google Kalender dulu.');
  };

  // ---------- Tindakan ----------
  const PESAN = { 'kode-salah': 'Kodenya nggak ketemu. Cek lagi hurufnya.', 'kode-habis': 'Kodenya udah nggak berlaku. Minta yang baru ya.', 'kode-sendiri': 'Itu kode punyamu sendiri. Kasih ke pasanganmu.', 'udah-berdua': 'Kamu udah nyambung sama pasangan.', 'permission-denied': 'Kodenya udah kepakai. Minta yang baru ya.', unavailable: 'Internetnya lagi putus. Coba lagi sebentar.' };
  const pesan = e => PESAN[e?.kode || e?.code] || 'Belum berhasil. Coba lagi sebentar.';
  const K = {
    undang: async () => { buka('undang'); const l = ui.lembar; try { Object.assign(l, await awan.undang()); } catch (e) { l.gagal = pesan(e); } if (ui.lembar === l) gambar(); },
    punyaKode: () => buka('punyaKode'),
    gabungKode: async () => {
      const l = ui.lembar, kode = $('g-kode').value; if (l.sibuk) return; l.sibuk = true; l.gagal = ''; gambar();
      try { await akun.gabung(kode, nama(ui.aku)); } catch (e) { l.gagal = pesan(e); l.sibuk = false; if (ui.lembar === l) gambar(); }
    },
    unduhData: () => simpanFile('data-era-of-us.json', new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })),
    keluar: () => akun.keluar(),
    tanyaHapus: () => buka('hapusAkun'),
    hapusAkun: async () => {
      const l = ui.lembar, sandi = $('x-sandi')?.value; if (l.sibuk) return; if (akun.jenis === 'sandi' && !sandi) { l.gagal = 'Isi kata sandinya dulu.'; return gambar(); }
      l.sibuk = true; l.gagal = ''; gambar();
      try { await akun.hapus(sandi); } catch (e) { l.gagal = ['auth/wrong-password', 'auth/invalid-credential'].includes(e?.code) ? 'Kata sandinya salah.' : e?.code === 'auth/popup-closed-by-user' ? 'Belum jadi masuk, jadi belum dihapus.' : pesan(e); l.sibuk = false; if (ui.lembar === l) gambar(); }
    },
    bagian: d => { ui.bagian = d.bagian; gambar(); scrollTo(0, 0); },
    tab: d => { ui.tab = d.tab; ui.bagian = 'visi'; ui.ev = null; ui.pekan = null; if (d.tab === 'hari') ui.hari = hariIni(); gambar(); scrollTo(0, 0); $('layar').focus({ preventScroll: true }); },
    tukar: () => { ui.aku = dia(); ui.ev = null; ui.lembar = null; ui.draf = {}; gambar(); kabar(`Sekarang kamu lihat HP ${nama(ui.aku)}.`); },
    hari: d => { ui.hari = d.hari; gambar(); },
    cek: d => { X.ubahCentang(S, d.id, ui.hari, ui.aku); ulang(); const h = S.habit.find(x => x.id === d.id); if (h.untuk === 'bareng' && ['a', 'b'].every(w => X.tglCentang(S, h, w, ui.hari))) kabar('Beres bareng!'); },
    libur: () => { X.ubahLibur(S, ui.hari, ui.aku); ulang(); },
    habitBaru: d => buka('habit', { untuk: d.untuk }),
    ubahHabit: d => buka('habit', { id: d.id }),
    simpanHabit: () => {
      const l = ui.lembar, h = l.id && S.habit.find(x => x.id === l.id), teks = $('h-teks').value, visi = $('h-visi')?.value || '', pribadi = !!$('h-pribadi')?.checked, lagi = TB?.ambilHabit() || {};
      if (h) {
        if (!teks.trim()) { l.gagal = 'Habitnya diisi dulu.'; ui.draf['h-teks'] = teks; return gambar(); }
        Object.assign(h, { teks: teks.trim(), visi, emoji: D('h-emoji', h.emoji), pribadi: h.untuk !== 'bareng' && pribadi, ...lagi });
      } else {
        const untuk = D('h-untuk', l.untuk), r = X.tambahHabit(S, { ...lagi, teks, visi, pribadi, emoji: D('h-emoji', '🌱'), untuk: untuk === 'bareng' ? 'bareng' : ui.aku }, hariIni());
        if (r.gagal) { l.gagal = r.gagal; return gambar(); }
      }
      simpan(); tutup(); kabar(h ? 'Habitnya udah diubah.' : 'Habit baru masuk.');
    },
    hapusHabit: () => { const id = ui.lembar.id; ui.lembar = null; ui.draf = {}; denganBatal('Habitnya dihapus.', () => X.hapusHabit(S, id, hariIni())); },
    semangat: () => buka('semangat'),
    isiSemangat: d => { ui.draf['s-teks'] = d.teks; gambar(); },
    salin: async d => { const t = $(d.dari); try { await navigator.clipboard.writeText(t.value); kabar('Udah disalin.'); } catch { t.focus(); t.select(); kabar('Teksnya udah diblok, tinggal salin.'); } },
    pilih: d => {
      if (d.banyak) { const l = ui.ev && d.grup === 'ev-bantu' ? ui.ev.bantu : (ui.draf[d.grup] ??= []); const i = l.indexOf(d.nilai); if (i < 0) l.push(d.nilai); else l.splice(i, 1); }
      else ui.draf[d.grup] = d.nilai;
      if (d.grup === 'b-apa') ui.draf['b-lain'] = '';
      if (ui.lembar) ui.lembar.gagal = ''; gambar();
    },
    pilihTanya: () => buka('tanya'),
    pakaiTanya: d => { const t = ISI.TANYA[d.i]; if (S.tanya?.teks !== t) S.tanya = { id: X.idBaru('q'), teks: t, jawab: {} }; simpan(); tutup(); },
    jawab: () => buka('jawab'),
    kirimJawab: () => {
      const t = $('j-teks').value.trim(); if (!t) { ui.lembar.gagal = 'Tulis jawabanmu dulu.'; return gambar(); }
      S.tanya.jawab[ui.aku] = t; simpan(); tutup(); kabar(S.tanya.jawab[dia()] ? 'Dua jawaban udah kebuka.' : `Tinggal nunggu ${nama(dia())}.`);
    },
    gabung: () => buka('visi', { gabung: true }),
    visiBaru: () => buka('visi'),
    ubahVisi: d => buka('visi', { id: d.id }),
    simpanVisi: () => {
      const l = ui.lembar, teks = $('v-teks').value, tg = Array.from({ length: ISI.MAKS.tonggak }, (_, i) => $(`v-t${i}`).value), v = l.id && visiById(l.id);
      if (v) {
        if (!teks.trim()) { l.gagal = 'Visinya diisi dulu.'; return gambar(); }
        v.teks = teks.trim(); v.tonggak = tg.map((t, i) => (t.trim() ? { id: X.idBaru('t'), ok: false, ...v.tonggak[i], teks: t.trim() } : null)).filter(Boolean);
      } else { const r = X.tambahVisi(S, teks, tg); if (r.gagal) { l.gagal = r.gagal; return gambar(); } if (l.gabung) S.tanya = null; }
      simpan(); tutup(); kabar(v ? 'Visinya udah diubah.' : 'Visi baru masuk. Tinggal tempelin habitnya.');
    },
    hapusVisi: () => { const id = ui.lembar.id; ui.lembar = null; ui.draf = {}; denganBatal(visiById(id)?.tonggak.some(t => t.ok && t.tgl) ? 'Visinya dihapus. Tonggak yang kecapai tetap ada di linimasa.' : 'Visinya dihapus, habitnya tetap ada.', () => X.hapusVisi(S, id)); },
    tonggak: d => { const t = tonggakById(d.visi, d.id); X.ubahTonggak(t, hariIni()); ulang(); if (t.ok) kabar('Alhamdulillah, satu tonggak kecapai. Udah masuk linimasa.'); },
    momenBaru: d => buka('momen', { nikah: !!d.nikah }),
    ubahMomen: d => buka('momen', { id: d.id }),
    isiEra: d => { ui.draf['mo-nama'] = d.nilai; gambar(); },
    simpanMomen: () => {
      const l = ui.lembar, era = $('mo-era').checked, r = X.simpanMomen(S, { id: l.id, teks: $('mo-teks').value, tgl: $('mo-tgl').value, era, nama: $('mo-nama')?.value }, hariIni());
      if (r.gagal) { l.gagal = r.gagal; return gambar(); }
      simpan(); tutup(); kabar(era && !l.id ? `${r.momen.era} dimulai.` : 'Udah masuk linimasa.');
    },
    hapusMomen: () => { const id = ui.lembar.id; ui.lembar = null; ui.draf = {}; denganBatal('Momennya dihapus.', () => { S.momen = S.momen.filter(m => m.id !== id); }); },
    tanggalTonggak: d => buka('tanggalTonggak', { visi: d.visi, id: d.id }),
    simpanTanggal: () => {
      const l = ui.lembar, k = $('tt-tgl').value;
      if (!X.tanggalSah(k) || k < '1950-01-01' || k > hariIni()) { l.gagal = 'Isi tanggal yang udah lewat, atau hari ini.'; return gambar(); }
      tonggakById(l.visi, l.id).tgl = k; simpan(); tutup(); kabar('Tanggalnya udah diubah.');
    },
    berdua: () => buka('berdua'),
    simpanBerdua: () => {
      const l = ui.lembar, sendiri = $('b-lain').value.trim(), lama = S.janji, awalApa = lama && ISI.BERDUA.includes(lama.teks) ? lama.teks : '', teks = sendiri || D('b-apa', awalApa), tgl = D('b-tgl', lama && lama.tgl >= hariIni() ? lama.tgl : ''), jam = $('b-jam').value;
      if (!teks) { l.gagal = 'Pilih dulu mau ngapain.'; return gambar(); }
      if (!tgl) { l.gagal = 'Pilih harinya dulu.'; return gambar(); }
      if (!/^\d\d:\d\d$/.test(jam)) { l.gagal = 'Jamnya diisi dulu.'; return gambar(); }
      S.janji = { teks, tgl, jam }; simpan(); buka('berduaKalender'); kabar('Jadwalnya kesimpen.');
    },
    hapusBerdua: () => { ui.lembar = null; ui.draf = {}; denganBatal('Jadwalnya dihapus.', () => { S.janji = null; }); },
    berduaKalender: () => buka('berduaKalender'),
    unduhBerdua: () => simpanFile('waktu-berdua.ics', new Blob([acaraBerdua(S.janji).teks], { type: 'text/calendar' })),
    berduaJadi: () => denganBatal('Alhamdulillah. Udah masuk linimasa.', () => { const j = S.janji; X.simpanMomen(S, { teks: `Waktu berdua: ${j.teks}`, tgl: j.tgl }, hariIni()); S.janji = null; }),
    syukur: () => buka('syukur'),
    kirimSyukur: () => {
      const b = hariIni().slice(0, 7), t = $('sy-teks').value.trim(); if (!t) { ui.lembar.gagal = 'Tulis satu dulu, boleh yang kecil.'; return gambar(); }
      (S.syukur[b] ??= {})[ui.aku] = t; ui.draf = {}; ui.lembar.gagal = ''; ulang(); kabar(S.syukur[b][dia()] ? 'Dua-duanya udah kebuka.' : `Tinggal nunggu ${nama(dia())}.`);
    },
    masukan: () => buka('masukan'),
    kirimMasukan: async () => {
      const l = ui.lembar, teks = $('ma-teks').value.trim(), balas = !!$('ma-balas')?.checked; if (l.sibuk) return; l.gagal = '';
      if (!teks) { l.gagal = 'Ceritain dulu, singkat juga boleh.'; return gambar(); }
      if (!awan) { tutup(); return kabar('Ini versi contoh, jadi masukannya nggak dikirim ke mana-mana.'); }
      if (info.offline) { l.gagal = 'Lagi offline. Coba lagi kalau internetnya udah nyambung.'; return gambar(); }
      l.sibuk = true; gambar();
      try { await awan.kirimMasukan({ jenis: D('ma-jenis', 'error'), teks, versi: ISI.APP.versi, alat: navigator.userAgent.slice(0, 200), ...(balas && { balas: akun.email }) }); if (ui.lembar === l) tutup(); kabar('Makasih, masukannya udah kekirim.'); }
      catch { l.sibuk = false; l.gagal = 'Belum kekirim. Coba lagi sebentar.'; if (ui.lembar === l) gambar(); }
    },
    cara: d => {
      if (d.cara === 'kilat') ui.ev = { cara: 'kilat', langkah: 0, rasa: '', nasib: {}, bantu: [] };
      else if (d.cara === 'ngobrol') { ui.ev = { cara: 'ngobrol', kartu: 0 }; ui.draf = {}; }
      else { (S.evaluasi[pekanLihat()] ??= {}).rekap = true; simpan(); kabar('Pekan ini dicatat pakai rekap.'); }
      gambar(); scrollTo(0, 0);
    },
    rasa: d => { ui.ev.rasa = d.nilai; ui.ev.langkah = 1; gambar(); scrollTo(0, 0); },
    nasib: d => { ui.ev.nasib[d.id] = d.nilai; gambar(); },
    evLanjut: () => { ui.ev.langkah = 2; gambar(); scrollTo(0, 0); },
    evBalik: () => { if (ui.ev.langkah) ui.ev.langkah--; else ui.ev = null; gambar(); },
    evKirim: () => {
      const e = ui.ev, lain = D('ev-lain', '').trim(), nasib = Object.fromEntries(Object.entries(e.nasib).filter(([, n]) => n !== 'lanjut'));
      const ev = (S.evaluasi[pekanLihat()] ??= {}); ev[ui.aku] = { rasa: e.rasa, nasib, bantu: lain ? [...e.bantu, lain] : e.bantu };
      ui.ev = null; ui.draf = {}; ulang(); scrollTo(0, 0); kabar(X.terbuka(ev) ? 'Dua jawaban udah kebuka.' : `Tinggal nunggu ${nama(dia())}.`);
    },
    ngBalik: () => { if (ui.ev.kartu) ui.ev.kartu--; else ui.ev = null; gambar(); },
    ngLanjut: () => {
      if (ui.ev.kartu < ISI.KARTU.length - 1) { ui.ev.kartu++; gambar(); scrollTo(0, 0); return; }
      (S.evaluasi[pekanLihat()] ??= {}).ngobrol = { selesai: true, catatan: ISI.KARTU.map((_, i) => D(`ng-${i}`, '').trim()) };
      ui.ev = null; ui.draf = {}; ulang(); scrollTo(0, 0); kabar('Alhamdulillah, udah ngobrol pekan ini.');
    },
    lihatPekan: d => { ui.pekan = d.pekan || null; ui.ev = null; if (awan && ui.pekan) awan.muatPekan(ui.pekan); gambar(); scrollTo(0, 0); },
    rekapWa: () => buka('rekapWa'),
    rekapKartu: () => { kartu = null; buka('rekapKartu'); },
    simpanKartu: () => { if (kartu) kartu.toBlob(b => simpanFile('rekap-pekan.png', b), 'image/png'); },
    cekTonggak: () => buka('cek'),
    simpanCek: () => { const b = hariIni().slice(0, 7), n = S.visi.map(v => D(`c-${v.id}`, v.cek[b] || '')); if (n.some(x => !x)) { ui.lembar.gagal = 'Pilih satu buat tiap visi.'; return gambar(); } S.visi.forEach((v, i) => { v.cek[b] = n[i]; }); simpan(); if (S.syukur[b]?.[ui.aku]) tutup(); else buka('syukur'); kabar('Cek bulan ini kesimpen.'); },
    gaya: d => { S.orang[ui.aku].gaya = d.gaya; ulang(); },
    ingat: () => buka('ingat'),
    unduhIcs: () => { const jam = D('i-jam', S.orang[ui.aku].jam), a = acara(D('i-jenis', 'habit'), jam); S.orang[ui.aku].jam = jam; simpan(); simpanFile('pengingat.ics', new Blob([a.teks], { type: 'text/calendar' })); },
    paket: d => buka('paket', { id: d.id }),
    pasangPaket: () => {
      const p = ISI.PAKET.find(x => x.id === ui.lembar.id), r = X.pasangPaket(S, p, { visi: !!$('p-visi')?.checked, habit: p.habit.map((_, i) => i).filter(i => $(`p-${i}`).checked) }, ui.aku, hariIni());
      if (!r.visi && !r.masuk) { ui.lembar.gagal = r.penuh ? 'Tempat habitnya penuh. Hapus satu dulu.' : 'Centang minimal satu.'; return gambar(); }
      ui.lembar = null; ui.draf = {}; ui.tab = 'hari'; ui.hari = hariIni(); ulang(); scrollTo(0, 0);
      kabar(r.penuh ? `${r.masuk} habit masuk, ${r.penuh} nggak muat.` : 'Paketnya udah kepasang.');
    },
    keDepan: () => kePintuContoh('depan'),
    tanyaKosong: () => buka('yakin', { judul: 'Mulai dari kosong?', teks: 'Isi yang sekarang di perangkat ini dihapus, dan kamu mulai kayak pemakai baru.', ya: 'mulaiKosong', tombol: 'Mulai dari kosong' }),
    tanyaContoh: () => buka('yakin', { judul: 'Balikin data contoh?', teks: 'Isi yang sekarang di perangkat ini diganti lagi sama contoh Raka dan Nisa.', ya: 'pakaiContoh', tombol: 'Balikin contoh' }),
    mulaiKosong: () => { S = X.kosong(); Object.assign(ui, { tab: 'awal', awal: 0, aku: 'a', lembar: null, draf: {}, ev: null, pekan: null, gagalAwal: '' }); ulang(); scrollTo(0, 0); },
    pakaiContoh: () => { S = X.contoh(hariIni()); Object.assign(ui, { tab: 'hari', aku: 'a', hari: hariIni(), lembar: null, draf: {}, ev: null, pekan: null }); ulang(); scrollTo(0, 0); },
    awalLanjut: () => {
      if (!ui.awal) { const a = $('o-a').value.trim(), b = $('o-b').value.trim(); if (!a || !b) { ui.gagalAwal = 'Isi dua-duanya dulu, panggilan juga boleh.'; return gambar(); } S.orang.a.nama = a; S.orang.b.nama = b; ui.gagalAwal = ''; }
      if (ui.awal >= ui.akhirAwal) ui.tab = 'hari'; else ui.awal++;
      ulang(); scrollTo(0, 0);
    },
    awalVisi: () => { ui.tab = 'visi'; ulang(); buka('tanya'); },
    awalHari: () => { ui.tab = 'hari'; ulang(); },
    tutup, batal: () => { const f = batalkan; $('kabar').innerHTML = ''; batalkan = null; f?.(); }
  };

  // Bagian tambahan (tambahan.js) nitip layar, lembar, dan tombolnya di sini. Versi publik nggak punya file itu.
  Object.assign(LEMBAR, TB?.lembar); Object.assign(K, TB?.k);

  // ---------- Gambar ulang ----------
  const gambar = () => {
    if (!S) return;
    const f = document.activeElement?.id, sel = document.activeElement?.selectionStart, gulung = $('lembar').scrollTop;
    gambarKepala();
    $('layar').className = 'wadah';
    $('layar').innerHTML = { hari: layarHari, visi: layarVisi, evaluasi: layarEvaluasi, atur: layarAtur, awal: layarAwal, depan: layarPintuContoh }[ui.tab]();
    const l = ui.lembar;
    $('tirai').hidden = !l; $('badan').inert = !!l;
    if (l) {
      const [judul, isi] = LEMBAR[l.jenis](l);
      $('lembar').innerHTML = `<div class="atas"><h2 id="judul-lembar">${esc(judul)}</h2><button class="ikon" id="tutup" data-k="tutup" aria-label="Tutup">${IK.tutup}</button></div>${isi}`;
      $('lembar').scrollTop = gulung;
      if (l.jenis === 'rekapKartu') gambarKartu();
      TB?.sesudah?.(l);
    } else $('lembar').innerHTML = '';
    const e = f && $(f);
    if (e && e !== document.activeElement) { e.focus({ preventScroll: true }); if (sel != null && /^(text|textarea)$/.test(e.type)) try { e.setSelectionRange(sel, sel); } catch {} }
    if (ui.tab === 'hari') requestAnimationFrame(() => requestAnimationFrame(gerakLingkar));
  };

  document.addEventListener('click', ev => {
    if (ev.target.id === 'tirai' && ui.lembar) return tutup();
    const t = ev.target.closest('[data-k]');
    if (!t || t.disabled || !S) return;
    if (!ui.lembar) asalFokus = t.id;
    K[t.dataset.k](t.dataset);
  });
  document.addEventListener('input', ev => {
    const t = ev.target; if (!t.id || t.type === 'password' || !S) return;
    ui.draf[t.id] = t.type === 'checkbox' ? t.checked : t.value;
    const wa = document.querySelector(`[data-wa="${t.id}"]`); if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(t.value)}`;
    if (t.id === 'k-nama') gambarKartu();
    if (t.id === 'b-lain') ui.draf['b-apa'] = '';
    if (['mo-era', 'b-lain'].includes(t.id)) gambar();
    if (t.id === 'i-jam' && t.value) { $('i-google').href = acara(D('i-jenis', 'habit'), t.value).google; S.orang[ui.aku].jam = t.value; simpan(); }
  });
  document.addEventListener('keydown', ev => {
    if (!ui.lembar) return;
    if (ev.key === 'Escape') { ev.preventDefault(); return tutup(); }
    if (ev.key === 'Enter' && ev.target.matches?.('#lembar input[type=text]')) { ev.preventDefault(); $('lembar').querySelector('.tombol.utama')?.click(); }
  });
  let hariTerakhir = hariIni();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && hariIni() !== hariTerakhir) { hariTerakhir = hariIni(); ui.hari = hariTerakhir; gambar(); } });

  const mulai = d => {
    S = muat() || X.contoh(hariIni());
    if (d?.ui) Object.assign(ui, d.ui); else if (adaDepan) ui.tab = 'depan';
    if (!S.orang.a.nama && ui.tab !== 'depan') ui.tab = 'awal';
    gambar();
  };
  // Versi contoh: satu perangkat, isinya karangan, nggak nyentuh internet.
  const mulaiContoh = () => {
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => ({ ui }));
    if (adaDepan) document.addEventListener('click', e => { const t = e.target.closest?.('[data-m]'); if (t && S) PINTU[t.dataset.m](); });
    if (hot?.ready) hot.ready(mulai); else mulai(hot?.data);
    window.claude?.use?.('downloads').then(d => { unduh = d; }).catch(() => {});
  };
  // Versi asli: isinya datang dari awan.js, dan tiap perubahan dari HP pasangan masuk lewat terima().
  const terima = (baru, i) => {
    const awalnya = !S, gabungBaru = !awalnya && i.berdua && !info.berdua;
    S = baru; info = i;
    const l = ui.lembar, hilang = l && ((l.jenis === 'habit' && l.id && !S.habit.some(h => h.id === l.id)) || (l.jenis === 'visi' && ((l.id && !visiById(l.id)) || (l.gabung && !S.tanya))) || (l.jenis === 'jawab' && !S.tanya) || (l.jenis === 'momen' && l.id && !S.momen.some(m => m.id === l.id)) || (l.jenis === 'tanggalTonggak' && !tonggakById(l.visi, l.id)?.ok) || (l.jenis === 'berduaKalender' && !S.janji) || (['undang', 'punyaKode'].includes(l.jenis) && i.berdua));
    if (hilang) { ui.lembar = null; ui.draf = {}; }
    gambar();
    if (gabungBaru) kabar(`${nama(dia())} udah gabung.`); else if (hilang) kabar(`Barusan diubah ${nama(dia())}.`); else if (i.gagalTulis) kabar('Ubahan terakhir belum kesimpen. Coba ulangi.');
  };
  const mulaiAwan = (a, orang, awalan = {}) => { awan = a; akun = orang; S = null; info = {}; Object.assign(ui, { tab: 'hari', hari: hariIni(), lembar: null, draf: {}, ev: null, pekan: null, aku: orang.sisi }, awalan); return terima; };
  const tawarkanKode = kode => { const cek = setInterval(() => { if (!S) return; clearInterval(cek); if (info.berdua) return kabar('Kamu udah nyambung sama pasangan.'); buka('punyaKode'); ui.draf['g-kode'] = kode; gambar(); }, 100); };
  window.EoU = { TB, mulaiContoh, mulaiAwan, tawarkanKode, kePintu, layarDepan, layarEmail, pesan };
  if (root.dataset.isi === 'contoh') mulaiContoh();
}
