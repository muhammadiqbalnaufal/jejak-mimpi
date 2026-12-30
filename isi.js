// Semua teks dan isi siap pakai. Ganti nama aplikasi cukup di APP.nama.
const ISI = {
  APP: { nama: 'Era of Us', singkat: 'EoU', versi: 'eou-3' },
  MAKS: { sendiri: 5, bareng: 3, visi: 3, tonggak: 4, momen: 300 },

  GAYA: [
    { id: 'pagi', nama: 'Pagi', ket: 'Terang dan teduh', kepala: '#55738D' },
    { id: 'senja', nama: 'Senja', ket: 'Hangat, pakai emoji', kepala: '#9A5B4A' },
    { id: 'malam', nama: 'Malam', ket: 'Gelap dan kalem', kepala: '#22344A' }
  ],
  // Nama gaya di versi awal, biar pilihan yang udah kesimpen tetap kebaca.
  GAYA_LAMA: { modern: 'pagi', ceria: 'senja' },

  EMOJI: ['🌅', '📖', '🤲', '🏃', '💧', '🍽️', '💬', '🧹', '📝', '💰', '😴', '🌱'],

  // Pertanyaan visi: dijawab sendiri-sendiri, baru dibuka bareng.
  TANYA: [
    'Tiga tahun lagi, rumah kita mau kayak gimana?',
    'Kebiasaan ibadah apa yang paling kamu pengen kita jaga bareng?',
    'Kalau uang bukan masalah, kita pengen ngapain berdua?',
    'Apa yang kamu harap anak-anak kita ingat soal rumah ini?',
    'Apa yang bikin kamu paling tenang di rumah tangga ini?',
    'Setahun dari sekarang, apa yang bikin kita bilang alhamdulillah?'
  ],

  SEMANGAT: {
    kurang: [
      'Semangat ya, tinggal dikit lagi hari ini 💪',
      'Aku doain dari sini. Yuk beresin pelan-pelan.',
      'Capek ya hari ini? Satu aja dulu, nanti aku temenin.'
    ],
    beres: [
      'MasyaAllah, punyamu udah beres semua hari ini. Makasih ya 🤍',
      'Keren banget hari ini. Barakallahu fiik.',
      'Aku lihat punyamu udah beres. Jadi ikut semangat!'
    ],
    libur: [
      'Istirahat dulu ya, nggak usah mikirin habit hari ini.',
      'Butuh apa? Bilang aja, aku bantu.',
      'Hari ini santai aja ya, urusan rumah aku yang pegang.'
    ]
  },

  RASA: [
    { id: 'ringan', nama: 'Ringan' },
    { id: 'biasa', nama: 'Biasa' },
    { id: 'berat', nama: 'Berat' }
  ],
  NASIB: [
    { id: 'lanjut', nama: 'Lanjut' },
    { id: 'kecil', nama: 'Kecilin' },
    { id: 'ganti', nama: 'Ganti' }
  ],
  BANTU: ['Didoain', 'Didengerin', 'Dibantu kerjaan rumah', 'Waktu berdua', 'Waktu sendiri', 'Diingetin pelan-pelan'],

  // Lima kartu ngobrol. Tiap kotak punya beberapa versi, gantinya tiap pekan.
  KARTU: [
    ['Apa yang paling kita syukuri pekan ini?', 'Momen berdua apa yang paling kamu inget pekan ini?', 'Kebaikan kecil apa dari aku yang kerasa pekan ini?', 'Doa apa yang kerasa dijawab pekan ini?', 'Apa yang bikin kamu ketawa pekan ini?', 'Rezeki apa yang datang tanpa kita sangka?'],
    ['Habit mana yang jalan, mana yang kelewat? Tanpa nyalahin.', 'Habit apa yang paling enak dijalanin berdua?', 'Kapan jam yang paling susah buat jaga habit?', 'Habit mana yang kerasa cuma formalitas?', 'Kalau cuma boleh nyisain satu habit, pilih yang mana?', 'Habit apa yang diam-diam bikin rumah lebih tenang?'],
    ['Apa yang paling berat buat kamu pekan ini?', 'Kapan kamu ngerasa sendirian pekan ini?', 'Ada kata-kataku yang kurang enak didenger?', 'Apa yang lagi kamu pikirin tapi belum sempat cerita?', 'Bagian mana dari hari-harimu yang paling nguras tenaga?', 'Apa yang kamu takutin soal bulan depan?'],
    ['Pekan depan aku bisa bantu apa?', 'Tugas rumah mana yang mau kita tukar?', 'Kapan kita bisa punya waktu berdua tanpa HP?', 'Apa yang bikin kamu ngerasa ditemenin?', 'Apa yang perlu aku kurangin pekan depan?', 'Keputusan apa yang perlu kita ambil bareng pekan depan?'],
    ['Pilih satu habit bareng buat pekan depan, terus tutup pakai doa.', 'Satu hal buat visi kita pekan depan apa? Tutup pakai doa.', 'Siapa yang mau kita doain bareng pekan ini?', 'Ucapin satu terima kasih, terus tutup pakai doa.', 'Pilih satu langkah kecil ke visi kita, terus tutup pakai doa.', 'Saling minta maaf dulu, terus tutup pakai doa.']
  ],
  KARTU_JUDUL: ['Syukur', 'Habit', 'Yang berat', 'Saling bantu', 'Pekan depan'],

  // Nama era buat linimasa, tinggal ketuk atau tulis sendiri.
  ERA: ['Era pengantin baru', 'Era rumah pertama', 'Era LDR', 'Era jadi orang tua', 'Era bangun usaha'],
  // Ide buat jadwal waktu berdua.
  BERDUA: ['Makan di luar', 'Jalan pagi', 'Masak bareng', 'Ngopi di rumah', 'Kajian bareng'],
  MASUKAN: [
    { id: 'error', nama: 'Ada yang error' },
    { id: 'bingung', nama: 'Bingung pakainya' },
    { id: 'usul', nama: 'Usul fitur' },
    { id: 'lain', nama: 'Lainnya' }
  ],

  CEK: [
    { id: 'dekat', nama: 'Makin dekat' },
    { id: 'diam', nama: 'Jalan di tempat' },
    { id: 'ubah', nama: 'Perlu diubah' }
  ],

  PAKET: [
    {
      id: 'ramadan', nama: 'Target Ramadan berdua', ket: 'Ramadan 1448 H mulai sekitar 8 Februari 2027.',
      visi: 'Ramadan yang lebih khusyuk berdua', tonggak: ['Pemanasan sebelum Ramadan', 'Tarawih nggak putus sepekan', 'Khatam bareng sebelum Idulfitri'],
      habit: [
        { untuk: 'aku', teks: 'Tilawah setengah juz', emoji: '📖' },
        { untuk: 'aku', teks: 'Sedekah harian', emoji: '💰' },
        { untuk: 'bareng', teks: 'Sahur bareng', emoji: '🍽️' },
        { untuk: 'bareng', teks: 'Tarawih bareng', emoji: '🤲' }
      ]
    },
    {
      id: 'pengantin', nama: '30 hari pengantin baru', ket: 'Kebiasaan kecil buat bulan pertama serumah.',
      visi: 'Rumah yang enak buat cerita', tonggak: ['Sepekan makan bareng tanpa HP', 'Bikin aturan rumah versi kita', 'Evaluasi Ahad empat kali'],
      habit: [
        { untuk: 'aku', teks: 'Bilang makasih satu hal', emoji: '💬' },
        { untuk: 'aku', teks: 'Beresin satu kerjaan rumah', emoji: '🧹' },
        { untuk: 'bareng', teks: 'Makan bareng tanpa HP', emoji: '🍽️' },
        { untuk: 'bareng', teks: 'Ngobrol 10 menit sebelum tidur', emoji: '😴' }
      ]
    }
  ]
};
ISI.gayaSah = g => (ISI.GAYA.some(x => x.id === g) ? g : ISI.GAYA_LAMA[g] || 'pagi');
if (typeof module !== 'undefined') module.exports = ISI;
