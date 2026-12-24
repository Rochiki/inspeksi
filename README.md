# Portal Inspeksi QSHE

Halaman portal formulir inspeksi QSHE. Isi mengikuti https://link.qshe.my.id/inspeksi, ditambah Teh JASMIN.

| Tombol | Tujuan |
|---|---|
| Inspeksi Kendaraan Operasional | https://forms.cloud.microsoft/r/ptxG83r0d2 |
| Inspeksi Forklift | https://link.qshe.my.id/T4y8Qk |
| Inspeksi Spill Kit | https://link.qshe.my.id/9Ud6jk |
| Inspeksi Eyewash | https://link.qshe.my.id/OaswHd |
| Inspeksi APAR | https://link.qshe.my.id/ZLyXK0 |
| Inspeksi Kotak P3K | https://link.qshe.my.id/phupme |
| Inspeksi Fasilitas HO | `fasilitas/`, aplikasi di repo ini |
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

## Inspeksi Fasilitas HO (`fasilitas/`)

Inspeksi APAR, hydrant, smoke dan heat detector, MCFA, tombol alarm, spill kit, TPS LB3, P3K, eyewash, lampu exit, dan jenis lain yang ditambah sendiri. Tiap titik punya stiker QR yang membuka `https://inspeksi.qshe.my.id/fasilitas/?KODE`.

- **Melihat bebas, mengisi perlu kata kunci.** Kata bawaan hanya disimpan sebagai sidik SHA-256 di `inti.js`; bisa diganti di Spreadsheet, lembar *Pengaturan*, baris "Kata kunci input". Pemeriksaannya di server.
- **Alur data:** GitHub (kode) → Cloudflare Pages (halaman) → Google Apps Script (Spreadsheet, Drive, email rekap). Tanpa sinyal, isian disimpan di IndexedDB lalu dikirim saat tersambung.
- `inti.js` berisi semua aturan (ceklis, status, closing, rekap) dan dipakai di browser maupun di Apps Script, jadi tidak ada aturan ganda. `google/jembatan.gs` menghubungkannya ke layanan Google. `contoh.js` dipakai selama `url` di `setelan.js` kosong.
- `google/kode.txt` adalah gabungan yang ditempel ke Apps Script. Setelah mengubah `jembatan.gs` atau `inti.js`, buat ulang: `(cat google/jembatan.gs; echo; cat inti.js) > google/kode.txt`.
- **Menyambungkan:** ikuti Kelola → Sambungan ke Google, lalu isi `url` di `fasilitas/setelan.js`. Kalau `inti.js` atau `jembatan.gs` berubah, salin ulang kodenya ke Apps Script dan buat New version di Manage deployments.
- Status: butir bertanda penting yang tidak sesuai, atau masa berlaku lewat, berarti *Tidak layak pakai*; butir lain berarti *Perlu perbaikan*. Jadwal cek per jenis (1 sampai 12 bulan) menentukan alat mana yang dihitung belum dicek.
- Foto dikecilkan di HP (maksimal sekitar 260 KB) dan diberi kode serta waktu. Foto yang lebih tua dari angka di lembar *Pengaturan* (bawaan 365 hari) dibuang otomatis; data inspeksi dan rekap tetap ada.
- Jangan ubah `alamat` di `setelan.js` setelah stiker ditempel.
- `lib/`: jsQR 1.4.0 (Apache-2.0), qrcode-generator 1.4.4 (MIT), ExcelJS (MIT). `font/`: Plus Jakarta Sans (SIL OFL 1.1).
