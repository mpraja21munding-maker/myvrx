# Panduan Super Simpel: Google Sheets + GitHub Pages (VRX)

Tidak perlu Firebase, tidak perlu buat tabel manual, dan cuma **copy-paste 1 URL saja**!

## Langkah 1 — Buat Google Sheets & Tempel Kode (3 Menit)
1. Buka [Google Sheets](https://sheets.google.com/) → buat **Spreadsheet kosong baru** (beri nama misalnya `Database VRX`).
2. Di menu atas, klik **Ekstensi → Apps Script**. *(Kalau di HP, aktifkan "Situs Desktop" di Chrome agar menu Ekstensi terlihat.)*
3. Hapus kode `myFunction()` bawaan, lalu **salin seluruh isi file `google-apps-script/Code.gs`** dan tempel di sana.
4. Klik ikon **Simpan (💾)**.

## Langkah 2 — Jadikan URL Web App
1. Di pojok kanan atas Apps Script, klik **Deploy → New deployment**.
2. Klik ikon gir (⚙) → pilih **Web app**.
3. Atur:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Klik **Deploy** → klik **Authorize access** → pilih akun Google kamu → kalau muncul peringatan *"Google hasn't verified this app"*, klik **Advanced → Go to ... (unsafe) → Allow**.
5. **Salin URL Web App** yang berakhiran `/exec`.

## Langkah 3 — Tempel 1 URL ke `js/config.js`
Buka `js/config.js` di Acode, ganti baris ini dengan URL yang tadi disalin:
```js
appsScriptUrl: "https://script.google.com/macros/s/AKfycb.../exec",
```

## Langkah 4 — Upload ke GitHub Pages & Daftar Ketua Yayasan
1. Upload semua isi folder `vrx-website/` ke repository GitHub → aktifkan **Settings → Pages → Branch: `main` → `/ (root)`**.
2. Buka link website online → `portal.html` → **Daftar** menggunakan email **`denisbagus.nemangkara@gmail.com`** dengan password pilihanmu sendiri.
3. Sistem otomatis membuat **4 tab** (`users`, `announcements`, `events`, `votings`) di Google Sheets-mu dan mengaktifkan akun **Ketua Yayasan (`0000012019`)** dengan password yang sudah di-hash aman (SHA-256).
