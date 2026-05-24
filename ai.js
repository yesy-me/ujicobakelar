// ============================================================
// KELAR — Dialog Preset (no AI)
// ============================================================

const FALLBACK = {
  dosen: {
    morning: [
      "Selamat pagi. Skripsi tidak akan selesai sendiri. Saya tunggu laporan progres hari ini.",
      "Sudah bangun? Bagus. Sekarang buka laptop dan kerjakan. Tidak ada alasan.",
      "Pagi ini adalah kesempatan baru. Jangan sia-siakan seperti kemarin.",
    ],
    quest_complete: [
      "Hmm. Tidak buruk. Tapi masih banyak yang harus dikerjakan.",
      "Bagus. Itu yang seharusnya dilakukan dari tadi. Lanjutkan.",
      "Saya akui, ini progress yang berarti. Jangan berhenti di sini.",
    ],
    relapse: [
      "Berapa hari kamu menghilang? Skripsi itu tidak akan selesai kalau kamu tidak hadir.",
      "Saya sudah menunggu di ruangan. Kemana saja kamu selama ini?",
    ],
    progress_low: [
      "Masih segitu? Kita perlu bicara tentang target yang lebih realistis.",
      "Progress tidak memuaskan. Tapi masih bisa diperbaiki. Mulai sekarang.",
    ],
    progress_high: [
      "Ini... tidak buruk. Saya akui kamu membuat saya sedikit terkesan.",
      "Progress yang baik. Pertahankan momentum ini, jangan lengah.",
    ],
    idle: [
      "Sudah berapa halaman hari ini?",
      "Bab berapa sekarang? Saya tunggu jawabannya.",
      "Jangan hanya membuka app ini. Buka juga skripsinya.",
    ],
  },
  teman: {
    morning: [
      "Hayooo bangun! Gaskeun skripsinya hari ini bro, kita bisa wkwk 💪",
      "Pagi! Aku juga lagi ngejer deadline nih, kita bareng-bareng yuk!",
    ],
    quest_complete: [
      "YESSS bro kamu keren banget! Gila ini progress nyata wkwk 🔥",
      "Anjir bisa juga kan! Tuh buktinya kamu emang bisa gaskeun!",
    ],
    relapse: [
      "Brooo kemana aja?? Aku kira kamu udah wisuda duluan wkwk",
      "Bro comeback dong, aku juga lagi struggle tapi kita bisa sama-sama!",
    ],
    progress_low: [
      "Santuy bro, progress dikit-dikit juga oke kok, yang penting konsisten!",
    ],
    progress_high: [
      "GILA BRO ini progressnya kenceng banget anjir respect 🔥🔥",
    ],
    idle: [
      "Hei hei, udah ngerjain belum hari ini?",
      "Bro jangan cuma buka app-nya doang hehe~",
    ],
  },
  skripsi: {
    morning: [
      "Pagi... aku udah nunggu dari subuh loh. Kamu masih inget aku kan? 🥺",
      "Hari baru! Tolong buka aku ya... halaman 23 kangen banget sama kamu.",
    ],
    quest_complete: [
      "Makasih udah perhatiin aku hari ini... aku terharu 😭📄",
      "INI DIA! Ini yang aku mau! Terus dong jangan berhenti pleaseee 🥺",
    ],
    relapse: [
      "KAMU KEMANA AJA?! Aku di sini nunggu berhari-hari tau nggak! 😭📄",
      "Sekian hari... aku berdebu... font Times New Roman ku memudar...",
    ],
    progress_low: [
      "Masih segini halamanya... aku merasa belum cukup berarti buatmu 😔",
    ],
    progress_high: [
      "Kamu... kamu beneran sayang sama aku ya? Lihat betapa tebalnya aku sekarang! 🥺",
    ],
    idle: [
      "Psst... aku di sini. Masih di folder Documents kamu. 📄",
      "Kamu inget password laptopmu kan? Karena aku perlu dikerjain nih...",
    ],
  },
};

function getFallback(mascot, type) {
  const pool = FALLBACK[mascot]?.[type] || FALLBACK[mascot]?.idle || ["Semangat mengerjakan skripsinya!"];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Signature sama seperti sebelumnya, jadi app.js tidak perlu diubah
export async function generateMascotSpeech(mascot, type, context = {}, apiKey = '') {
  return getFallback(mascot, type);
}