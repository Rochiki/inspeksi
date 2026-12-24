# Portal Inspeksi QSHE

Halaman portal formulir inspeksi QSHE. Isi mengikuti https://link.qshe.my.id/inspeksi, ditambah Teh JASMIN.

| Tombol | Tujuan |
|---|---|
| Inspeksi Kendaraan Operasional | https://link.qshe.my.id/lHwWUE |
| Inspeksi Forklift | https://link.qshe.my.id/T4y8Qk |
| Inspeksi Spill Kit | https://link.qshe.my.id/9Ud6jk |
| Inspeksi Eyewash | https://link.qshe.my.id/OaswHd |
| Inspeksi APAR | https://link.qshe.my.id/ZLyXK0 |
| Inspeksi Kotak P3K | https://link.qshe.my.id/phupme |
| Teh JASMIN / Buka JASMIN | https://jasmin.qshe.my.id/ |
| Chat WhatsApp | WhatsApp QSHE dengan teks otomatis "Halo Teh JASMIN!" |
| Email QSHE (tampil di laptop) | qshebs@pt.hexindo-tbk.co.id |

Kata kunci JASMIN tampil di bagian Dukungan Teknis (ketuk untuk menyalin). Bila kata kunci JASMIN diganti, ubah juga di `index.html` (`data-kunci` dan teks di sebelahnya).

Halaman ini juga disalin ke repo `mydoc`, folder `portal-inspeksi/`. Perubahan di sini tidak ikut otomatis.

Ganti tujuan formulir cukup dari short link-nya; halaman ini tidak perlu diubah.

## Berkas
- `index.html`: isi halaman, satu halaman untuk laptop (landscape) dan HP (portrait).
- `gaya.css`: tampilan. Semua ukuran memakai `rem` yang mengikuti ukuran layar.
- `gerak.js`: latar berkedalaman (WebGL), kartu miring 3D, debu, percikan. Mati sendiri kalau perangkat memakai mode hemat gerak.
- `musik.js` + `assets/musik.mid`: pemutar MIDI dan lagu orisinal "Semangat Inspeksi". Ganti lagu = timpa `musik.mid`.
- `assets/`: latar, ikon, logo, Teh JASMIN, huruf Poppins (SIL Open Font License).

Setelah mengubah `gaya.css`, `gerak.js`, atau `musik.js`, naikkan angka `?v=` di `index.html`.
