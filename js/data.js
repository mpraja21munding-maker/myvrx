(() => {
const { VRX_CONFIG } = window;

/**
 * Daftar 10 Grup di dalam Komunitas WhatsApp Vive Re Xion (VRX)
 */
window.VRX_GROUPS = [
  {
    id: "grup-utama",
    name: "Grup Utama",
    code: "UTAMA",
    category: "Pusat Komunitas",
    logo: "assets/groups/grup-utama.png",
    desc: "Ruang obrolan utama tempat seluruh member Vive Re Xion berkumpul, kenalan, berbagi informasi penting, dan akses link Discord resmi VRX.",
    special: true
  },
  {
    id: "grup-arena",
    name: "Grup Arena",
    code: "ARENA",
    category: "Bebas / Ruleless",
    logo: "assets/groups/grup-arena.png",
    desc: "Zona ruleless untuk debat panas, bercanda bebas, toxic terkendali, dan meluapkan amarah di luar grup utama."
  },
  {
    id: "grup-gamezone",
    name: "Grup Gamezone",
    code: "GAME",
    category: "Gaming & Mabar",
    logo: "assets/groups/grup-gamezone.png",
    desc: "Tempat mabar bareng, cari squad, dan diskusi segala hal seputar dunia game PC maupun mobile."
  },
  {
    id: "grup-studio",
    name: "Grup Studio",
    code: "STUDIO",
    category: "Seni & Hiburan",
    logo: "assets/groups/grup-studio.png",
    desc: "Ruang kreatif untuk berbagi meme, video, link menarik, musik, desain, dan konten seputar seni."
  },
  {
    id: "grup-knowledge",
    name: "Grup Knowledge",
    code: "KNOW",
    category: "Wawasan & Diskusi",
    logo: "assets/groups/grup-knowledge.png",
    desc: "Forum diskusi seputar politik, pelajaran sekolah/kuliah, ilmu pengetahuan, dan topik intelektual."
  },
  {
    id: "grup-mosque",
    name: "Grup Mosque",
    code: "MSQ",
    category: "Spiritual",
    logo: "assets/groups/grup-mosque.png",
    desc: "Ruang tenang untuk saling mengingatkan ibadah, berbagi doa, dan diskusi seputar keislaman."
  },
  {
    id: "grup-bahasa-bebas",
    name: "Grup Bahasa Bebas",
    code: "LANG",
    category: "Bahasa Asing",
    logo: "assets/groups/grup-bahasa-bebas.png",
    desc: "Wadah latihan berbicara menggunakan bahasa asing atau bahasa daerah selain Bahasa Indonesia."
  },
  {
    id: "grup-mcu",
    name: "Multiplayer Creative Universe",
    code: "MCU",
    category: "Minecraft Creative",
    logo: "assets/groups/grup-mcu.png",
    desc: "Grup khusus untuk mabar mode Creative Minecraft, membangun dunia bersama, dan pamer karya bangunan."
  },
  {
    id: "grup-nishchaya",
    name: "Grup Nishchaya",
    code: "NSH",
    category: "Kabinet Admin",
    logo: "assets/groups/grup-nishchaya.png",
    desc: "Ruang koordinasi khusus admin VRX di bawah Kabinet Nishchaya untuk operasional dan kebijakan komunitas.",
    special: true
  },
  {
    id: "grup-adtra",
    name: "Yayasan Aditya Saputra (ADTRA)",
    code: "ADTRA",
    category: "Lembaga Penaung",
    logo: "assets/groups/grup-adtra.png",
    desc: "Grup resmi Yayasan Aditya Saputra (ADTRA) sebagai lembaga yang menaungi keberlangsungan Vive Re Xion.",
    special: true
  }
].map(g => ({
  ...g,
  waLink: VRX_CONFIG.groupLinks[g.id] || VRX_CONFIG.socials.whatsapp
}));

/**
 * Statistik VRX dalam Angka (Total member aktif: 24)
 * Koordinat persentase dikalibrasi tepat di atas assets/indonesia-terrain-map.jpg
 */
window.VRX_STATS = {
  totalMembers: 24,
  totalGroups: VRX_GROUPS.length,
  foundedYear: 2019,
  yearsActive: 7,
  regions: [
    { name: "Jawa Tengah", count: 9, left: 34.2, top: 76.2, size: 32 },
    { name: "Jawa Timur", count: 4, left: 39.8, top: 77.8, size: 26 },
    { name: "Jawa Barat", count: 4, left: 28.8, top: 74.0, size: 26 },
    { name: "Kalimantan", count: 3, left: 43.2, top: 45.0, size: 26 },
    { name: "Banten", count: 1, left: 25.2, top: 72.0, size: 21 },
    { name: "Sumatera Selatan", count: 1, left: 20.0, top: 54.0, size: 21 },
    { name: "Lampung", count: 1, left: 22.8, top: 63.5, size: 21 },
    { name: "Sumatera", count: 1, left: 13.5, top: 40.0, size: 21 }
  ]
};

window.VRX_ORG_STRUCTURE = [
  {
    role: "Ketua Yayasan",
    detail: "ItzPutraaaaa · Yayasan Aditya Saputra (ADTRA)",
    top: true
  },
  {
    role: "Leader Grup",
    detail: "Penanggung jawab tiap sub-grup di Komunitas WA VRX"
  },
  {
    role: "Admin",
    detail: "Kabinet Nishchaya · Moderasi, event, & operasional"
  },
  {
    role: "Member",
    detail: "Seluruh anggota aktif lintas wilayah di Indonesia"
  }
];

window.DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    category: "Peringatan",
    date: "18 Nov 2026",
    title: "7 Tahun Vive Re Xion: Play Together, Grow Together",
    body: "Berawal dari server Minecraft PE KejuCraft Network pada 18 November 2019, VRX resmi menapaki usia ke-7 tahun bersama 24 member aktif di berbagai provinsi Indonesia."
  },
  {
    id: "ann-2",
    category: "Portal Member",
    date: "23 Des 2026",
    title: "Peluncuran Portal Resmi, VMC & Fitur Voting Member",
    body: "Seluruh anggota kini dapat mendaftar di Portal VRX untuk mendapatkan NIY otomatis, mengunduh VMC resmi, mencetak Sertifikat Keanggotaan, dan ikut voting komunitas."
  },
  {
    id: "ann-3",
    category: "Komunitas",
    date: "20 Des 2026",
    title: "Pembaruan Struktur Kabinet Nishchaya & Yayasan ADTRA",
    body: "Koordinasi admin kini terpusat di Grup Nishchaya di bawah naungan Yayasan Aditya Saputra (ADTRA) untuk menjaga kenyamanan di seluruh 10 grup komunitas."
  }
];

window.DEFAULT_EVENTS = [
  {
    id: "evt-1",
    day: "27",
    month: "Des",
    title: "Mabar Creative Minecraft — MCU Showcase",
    location: "Grup Multiplayer Creative Universe",
    desc: "Sesi kumpul dan tur bangunan terbaru bersama seluruh builder VRX."
  },
  {
    id: "evt-2",
    day: "02",
    month: "Jan",
    title: "Malam Diskusi & Wawasan Awal Tahun",
    location: "Grup Knowledge",
    desc: "Ngobrol santai seputar rencana 2027, ilmu pengetahuan, dan isu terkini."
  },
  {
    id: "evt-3",
    day: "10",
    month: "Jan",
    title: "Turnamen Santai Gamezone VRX",
    location: "Grup Gamezone",
    desc: "Kompetisi fun match lintas member untuk membuka awal tahun baru."
  }
];

window.DEFAULT_VOTINGS = [
  {
    id: "vote-1",
    category: "Mabar / Event",
    question: "Game apa yang paling seru untuk Turnamen Santai VRX bulan depan?",
    options: ["Minecraft (MCU)", "Mobile Legends", "Valorant / PC", "Among Us / Game Santai"],
    votes: { "0": 5, "1": 4, "2": 2, "3": 3 },
    voters: {},
    isOpen: true,
    createdBy: "ItzPutraaaaa",
    createdAt: 1766480000000
  }
];

window.calculateGeneration = function(year, month) {
  const y = Number(year);
  const m = Number(month);
  if (y < 2019 || (y === 2019 && m <= 6)) return 0;
  const halfYearIndex = (y - 2019) * 2 + (m >= 7 ? 0 : -1);
  return Math.max(0, halfYearIndex);
};

window.formatNIY = function(generation, seqInMonth, year) {
  const g = String(Math.max(0, Number(generation))).padStart(3, "0");
  const s = String(Math.max(1, Number(seqInMonth))).padStart(3, "0");
  const y = String(year).padStart(4, "0");
  return `${g}${s}${y}`;
};

window.getGenerationLabel = function(gen) {
  const g = Number(gen);
  const year = 2019 + Math.ceil(g / 2);
  const semester = g === 0 ? "Jul–Des" : (g % 2 === 1 ? "Jan–Jun" : "Jul–Des");
  return `Gen ${g} (${semester} ${year})`;
};

window.ROLES = ["Member", "Admin", "Leader", "Ketua Yayasan"];
})();
