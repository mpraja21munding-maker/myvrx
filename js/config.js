/**
 * ==========================================================
 * KONFIGURASI UTAMA WEBSITE VIVE RE XION (VRX)
 * Cukup tempel 1 URL Google Apps Script di bawah ini!
 * ==========================================================
 */

window.VRX_CONFIG = {
  // 1) Tempel URL Web App dari Google Apps Script (Deploy -> Web app)
  //    Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbxER5hftdXc9cTLeyOP8kFxn_qb9iqUy7NMPz0YJbQZBaRYyj4_91-__CzYRlFxtk27/exec",

  // 2) Akun Khusus Ketua Yayasan Aditya Saputra (ADTRA)
  chairperson: {
    username: "ItzPutraaaaa",
    email: "denisbagus.nemangkara@gmail.com",
    niy: "0000012019",
    generation: 0,
    joinMonth: 11,
    joinYear: 2019,
    seqInMonth: 1,
    whatsapp: "083107917455",
    quote: "With great power, come great responsibility.",
    role: "Ketua Yayasan",
    title: "Ketua Yayasan Aditya Saputra (ADTRA)"
  },

  adminEmails: [
    "denisbagus.nemangkara@gmail.com"
  ],

  foundation: {
    name: "Yayasan Aditya Saputra (ADTRA)",
    cabinet: "Kabinet Nishchaya"
  },

  // 3) Link Media Sosial & Kontak Resmi
  socials: {
    instagram: "https://instagram.com/viverexion",
    instagramHandle: "@viverexion",
    discord: "#grup",
    discordNote: "Link Discord tersedia di deskripsi Grup Utama",
    whatsapp: "https://chat.whatsapp.com/L8c9t6EfIfZAaF6iEbK3Q3?s=cl&p=a&iam=2",
    gmail: "mailto:adminviverexion01@gmail.com",
    emailAddress: "adminviverexion01@gmail.com"
  },

  // 4) Link undangan WhatsApp untuk 10 grup di dalam Komunitas VRX
  groupLinks: {
    "grup-utama": "https://chat.whatsapp.com/L8c9t6EfIfZAaF6iEbK3Q3?s=cl&p=a&iam=2",
    "grup-arena": "https://chat.whatsapp.com/GANTI_LINK_GRUP_ARENA",
    "grup-gamezone": "https://chat.whatsapp.com/GANTI_LINK_GRUP_GAMEZONE",
    "grup-studio": "https://chat.whatsapp.com/GANTI_LINK_GRUP_STUDIO",
    "grup-knowledge": "https://chat.whatsapp.com/GANTI_LINK_GRUP_KNOWLEDGE",
    "grup-mosque": "https://chat.whatsapp.com/GANTI_LINK_GRUP_MOSQUE",
    "grup-bahasa-bebas": "https://chat.whatsapp.com/GANTI_LINK_GRUP_BAHASA_BEBAS",
    "grup-mcu": "https://chat.whatsapp.com/GANTI_LINK_GRUP_MCU",
    "grup-nishchaya": "https://chat.whatsapp.com/GANTI_LINK_GRUP_NISHCHAYA",
    "grup-adtra": "https://chat.whatsapp.com/GANTI_LINK_GRUP_ADTRA"
  }
};

window.isSheetsConfigured = function() {
  const url = String(window.VRX_CONFIG.appsScriptUrl || "").trim();
  return url.startsWith("https://script.google.com/");
};
