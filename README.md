# Run With Jerry 2.0

Aplikasi pendamping lari dan kebugaran dengan antarmuka mobile-first.

## Fitur
- Dashboard, XP, level, streak sederhana, dan lencana.
- Program lari pemula 8 minggu (3 sesi/minggu).
- Timer interval lari-jalan dengan pengingat suara dan getar (jika didukung).
- Perekaman GPS, jarak, durasi, pace, kecepatan, peta, dan riwayat.
- Ide menu Indonesia dan internasional, checklist menu, serta menu buatan sendiri.
- Pelacak air minum dengan target yang dapat diatur.
- Checklist pra-lari/aktivitas harian, statistik, jurnal, profil, ekspor/impor JSON.
- Penyimpanan lokal pada perangkat dan shell PWA dasar.

## Menjalankan sebagai web
Memerlukan Node.js 20+.

```bash
npm install
npm run build
```

Aset web akan dibuat di folder `www/`. Untuk uji lokal, sajikan folder `www` melalui server lokal. Fitur GPS browser memerlukan HTTPS atau localhost.

## Build Android
Android Studio/SDK dan Java 21 diperlukan untuk build lokal.

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Untuk build APK debug melalui GitHub Actions:
1. Buat repository GitHub baru.
2. Ekstrak isi ZIP ini ke root repository.
3. Commit dan push ke branch `main`.
4. Buka tab **Actions**, pilih **Build Run With Jerry APK**, lalu jalankan workflow.
5. Unduh artifact `run-with-jerry-debug-apk` setelah workflow selesai.

## Catatan penting
- GPS membutuhkan izin lokasi dan kondisi sinyal yang memadai. Rekaman tidak dijamin berlanjut jika Android menutup aplikasi di latar belakang; implementasi background location memerlukan layanan native foreground dan konfigurasi izin tambahan.
- Peta menggunakan tile OpenStreetMap dan Leaflet dari CDN; koneksi internet dibutuhkan untuk memuat tile peta.
- Data aplikasi tersimpan di localStorage perangkat ini. Ekspor JSON sebelum menghapus data atau berpindah perangkat.
- Nutrisi adalah ide menu umum, bukan rekomendasi medis, perhitungan kalori, atau rencana diet personal.
- Target hidrasi tidak otomatis menentukan kebutuhan cairan individu.
- XP dan lencana adalah motivasi ringan; tidak memvalidasi kondisi medis atau performa olahraga.
