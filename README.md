# Portal Inspeksi QSHE

Halaman portal formulir inspeksi QSHE. Isi mengikuti https://link.qshe.my.id/inspeksi, ditambah Teh JASMIN.

| Tombol | Tujuan |
|---|---|
| Inspeksi Kendaraan Operasional | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H7ucICFfPjNLsZpD4wkQJThUMktNVk5WTzBVWVpOQzRTOUxTWjlXMEJFSi4u&route=shorturl |
| Inspeksi Forklift | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H0Ceo0lnySFDlZv3EjF0HgZURVU5WkxHNzgwOU9RUUVOQlBFV0JaTUlVVC4u&route=shorturl |
| Inspeksi Spill Kit | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H7ucICFfPjNLsZpD4wkQJThUNlVIMFhCNzlHSks4Mk8xV1VaU1M1N0lIOC4u&route=shorturl |
| Inspeksi Eyewash | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H0Ceo0lnySFDlZv3EjF0HgZURE8wMU9RSVlCOUdHN0oxVTNKN0lLNUNLNS4u&route=shorturl |
| Inspeksi APAR | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H0Ceo0lnySFDlZv3EjF0HgZUNERGRzNUTzlYMUxPT1o2S1Y3UEpJUFYzSS4u&route=shorturl |
| Inspeksi Kotak P3K | https://forms.cloud.microsoft/pages/responsepage.aspx?id=DOLA1C3mVkuR2WXQnKH7H0Ceo0lnySFDlZv3EjF0HgZUMEZKMk1VSUVRU1RaUzFHUFVJQkQ4UjVNOS4u&route=shorturl |
| Inspeksi Fasilitas HO | `fasilitas/`, aplikasi di repo ini |
| Inspeksi 6S Warehouse | `6s/`, dashboard dan daftar 78 lokasi |
| Teh JASMIN / Buka JASMIN | https://jasmin.qshe.my.id/ |
| Chat WhatsApp | WhatsApp QSHE dengan teks otomatis "Halo Teh JASMIN!" |
| Email QSHE (tampil di laptop) | qshebs@pt.hexindo-tbk.co.id |

Portal dan halaman 6S dibuka dengan kata kunci (`kunci.js`), sama dengan kata kunci JASMIN, dan diingat 60 hari per perangkat. Kata kuncinya tidak ditulis di repo ini. Ganti kata kunci: `KUNCI_PORTAL=... python3 sandi.py`, naikkan `SIMPAN` dan `kunci.js?v=`, buat ulang data 6S, lalu salin `kunci.js` ke `mydoc/portal-inspeksi/`. `fasilitas/` tetap terbuka supaya scan stiker QR langsung jalan; mengisinya punya kata kunci sendiri.

Halaman ini juga disalin ke repo `mydoc`, folder `portal-inspeksi/`. Perubahan di sini tidak ikut otomatis.

Tombol membuka Microsoft Forms langsung. Bila formulirnya diganti, ubah tautannya di `index.html`.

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

## Inspeksi 6S Warehouse (`6s/`)
Dashboard hanya tampilan, ditambah daftar lokasi yang membuka folder form inspeksi OneDrive tiap area. Sumbernya workbook "Persentase Penaatan 6S Warehouse Dashboard".

Memperbarui angka: simpan workbook di Excel, jalankan `KUNCI_PORTAL=... python3 6s/ambil-data.py "nama file.xlsx"`, naikkan `data.js?v=` di `6s/index.html`, lalu push. Angka tidak ikut berubah sendiri saat Excel diubah. Tanggal "Tarikan data terakhir" di halaman terisi otomatis dari hari skrip dijalankan (WIB).

Kuncinya ringan (kata yang dibagikan ke banyak orang), jadi nama dan email PIC serta nama pemeriksa tidak diambil dari Excel. Uraian temuan dan tindak lanjutnya tampil di `#lokasi/KODE`, dengan nama orang dihapus.
