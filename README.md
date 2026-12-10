# 🤖 Bot WhatsApp Hiburan & RPG (Baileys)

Sebuah bot WhatsApp otomatis yang dibangun menggunakan Node.js dan library Baileys, dirancang untuk menghidupkan grup chat dengan berbagai game interaktif dan sistem RPG.

## 🚀 Latar Belakang Proyek
Proyek ini awalnya dikembangkan menggunakan `whatsapp-web.js` (Puppeteer/Chromium). Namun, karena lingkungan server berjalan di Android (Termux), proses Chromium terus-menerus dimatikan oleh sistem (Error: `TargetCloseError`). 
Proyek ini kemudian dimigrasikan secara total ke **Baileys** yang berbasis WebSocket, membuat bot menjadi jauh lebih ringan, stabil, dan tidak memakan banyak RAM.

## ✨ Fitur Utama
- **Sistem RPG & Ekonomi**: Setiap aktivitas memberikan Koin dan XP. Terdapat fitur `.profil`, `.daily`, dan `.top` (Leaderboard).
- **Game Interaktif**: 
  - `.mafia`: Game Werewolf/Mafia dengan sistem DM (Direct Message).
  - `.quiz`: Kuis MTK/IPA/IPS (Easy-Expert).
  - `.tebakkata`: Game detektif mode sulit.
  - `.sambung`: Game sambung kata.
- **Hiburan Receh**: `.ship`, `.rate`, `.cek` (Khodam), `.truth`, dll.
- **Tools & Visual**: Pembuat stiker (gambar/video), `.brat` (generator gambar estetik), dan kalkulator.
- **Anti-Spam & Filter**: Bot hanya merespons di grup jika menggunakan prefix (`!` atau `.`) atau di-mention.

## 🛠️ Teknologi yang Digunakan
- **Runtime**: Node.js
- **Library WhatsApp**: @whiskeysockets/baileys
- **Media Processing**: FFmpeg (untuk stiker dan gambar)
- **Database**: JSON File System (Custom module)

## ⚙️ Cara Menjalankan
1. Clone repository ini.
2. Jalankan `npm install`.
3. Jalankan `node index.js`.
4. Masukkan nomor WhatsApp bot (format 62xxx) dan tautkan menggunakan Pairing Code.

*(Catatan: Proyek ini dibuat untuk tujuan pembelajaran dan hiburan grup. Penggunaan bot otomatis melanggar ToS WhatsApp, gunakan nomor cadangan).*
