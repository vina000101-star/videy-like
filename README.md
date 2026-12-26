# Videy Like
## Setup Firebase (project asentas-4fda5)
1. Project settings > Your apps (Web): salin `appId` dan `messagingSenderId` asli ke `firebase-config.js`.
2. Realtime Database > Rules: tempel isi `database.rules.json`.
3. Storage (perlu paket Blaze): aktifkan, cocokkan `storageBucket` dengan yang tampil di Console, tempel `storage.rules`.
   Tanpa Storage, upload tetap bisa memakai URL video.

## Jalankan lokal
`npx serve .` (jangan buka file langsung).

## Deploy
Push ke GitHub, lalu di Vercel: Add New Project > pilih repo > Framework "Other" > Deploy.

## Sebelum dibuka ke publik
- Upload dan komentar tanpa login: aktifkan Firebase Auth dan App Check, pasang budget alert.
- Cek node `reports` rutin; hapus video bermasalah dari Database dan Storage.
- Lengkapi teks kebijakan di `app.js` dengan bantuan penasihat hukum.
- Untuk skala besar: ganti Tailwind CDN dengan build, dan pakai pagination di sisi server.
