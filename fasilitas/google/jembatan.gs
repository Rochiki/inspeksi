/* ============================================================
   Inspeksi Fasilitas HO: penghubung Google (Spreadsheet, Drive, Gmail)
   Cara pakai: buka Spreadsheet > Ekstensi > Apps Script, tempel seluruh kode, pilih fungsi "siapkan", klik Run, izinkan.
   Setelah itu Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
   ============================================================ */
var ZONA = 'Asia/Jakarta';
var INDUK = 'Inspeksi Fasilitas HO';

/** Jalankan SEKALI. Mengisi spreadsheet tempat skrip ini dipasang (atau membuat baru bila tidak ada), folder foto dan rekap, dan 50 kode APAR.
    Aman dijalankan ulang: lembar yang sudah ada tidak disentuh. */
function siapkan() {
  var P = PropertiesService.getScriptProperties(); if (!P.getProperty('RAHASIA')) P.setProperty('RAHASIA', Utilities.getUuid() + Utilities.getUuid());
  var induk = ambilFolder_(P, 'INDUK', function () { return DriveApp.createFolder(INDUK); }); ambilFolder_(P, 'FOTO', function () { return induk.createFolder('Foto'); }); ambilFolder_(P, 'REKAP', function () { return induk.createFolder('Rekap'); });
  var buku = null; try { if (P.getProperty('BUKU')) buku = SpreadsheetApp.openById(P.getProperty('BUKU')); } catch (e) { buku = null; } if (!buku) { buku = SpreadsheetApp.getActiveSpreadsheet(); if (!buku) { buku = SpreadsheetApp.create(INDUK); DriveApp.getFileById(buku.getId()).moveTo(induk); } P.setProperty('BUKU', buku.getId()); }
  var isi = CEK.awal(); var db = db_();
  Object.keys(CEK.KOLOM).forEach(function (n) { var s = buku.getSheetByName(n); if (s) return; s = buku.insertSheet(n); var K = CEK.KOLOM[n]; s.getRange(1, 1, s.getMaxRows(), K.length).setNumberFormat('@'); s.getRange(1, 1, 1, K.length).setValues([K]).setFontWeight('bold').setBackground('#f1f2f4'); s.setFrozenRows(1); SpreadsheetApp.flush(); if (isi[n]) db.tambah(n, isi[n]); if (n === 'Aset' || n === 'Inspeksi') s.getRange(1, 1, s.getMaxRows(), K.length).createFilter(); });
  ['Sheet1', 'Lembar1'].forEach(function (n) { var s = buku.getSheetByName(n); if (s && s.getLastRow() === 0 && buku.getSheets().length > 1) buku.deleteSheet(s); });
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'rawatHarian') ScriptApp.deleteTrigger(t); }); ScriptApp.newTrigger('rawatHarian').timeBased().everyDays(1).atHour(2).inTimezone(ZONA).create();
  Logger.log('Selesai. Spreadsheet: ' + buku.getUrl()); Logger.log('Kata kunci input bisa diganti di lembar "Pengaturan". Kalau kosong, dipakai kata bawaan.'); return buku.getUrl();
}
function ambilFolder_(P, kunci, buat) { try { if (P.getProperty(kunci)) { var f = DriveApp.getFolderById(P.getProperty(kunci)); if (!f.isTrashed()) return f; } } catch (e) { /* folder hilang, buat lagi */ } var b = buat(); P.setProperty(kunci, b.getId()); return b; }

function doGet() { return jawab_({ ok: true, hasil: { nama: 'Inspeksi Fasilitas HO', siap: !!PropertiesService.getScriptProperties().getProperty('BUKU') } }); }
function doPost(e) {
  var d; try { d = JSON.parse(e.postData.contents); } catch (x) { return jawab_({ ok: false, pesan: 'Kiriman tidak terbaca' }); } if (!PropertiesService.getScriptProperties().getProperty('BUKU')) return jawab_({ ok: false, pesan: 'Fungsi "siapkan" belum dijalankan' });
  var tulis = /^(kirim|simpan|buat|closing)/.test(String(d.aksi)); var kunci = LockService.getScriptLock(); if (tulis && !kunci.tryLock(28000)) return jawab_({ ok: false, pesan: 'Server sedang sibuk, coba lagi sebentar', kode: 'server' });
  try { var r = CEK.proses(db_(), d); if (tulis) SpreadsheetApp.flush(); return jawab_(r); } finally { if (tulis) kunci.releaseLock(); }
}
function jawab_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Penghubung penyimpanan yang dipakai CEK.proses. */
function db_() {
  var P = PropertiesService.getScriptProperties(); var buku = SpreadsheetApp.openById(P.getProperty('BUKU')); var simpan = {}; var db = {};
  var rapiTanggal = function (v) { var m = /^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{4})$/.exec(v); if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); return /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : ''; };
  var aman = function (v) { v = String(v == null ? '' : v); return /^[=]/.test(v) ? ' ' + v : v; };
  db.semua = function (n) { if (simpan[n]) return simpan[n]; var s = buku.getSheetByName(n); if (!s) return []; var V = s.getDataRange().getDisplayValues(); var J = V.shift().map(function (x) { return String(x).trim().toLowerCase(); }); simpan[n] = V.map(function (b) { var o = {}; J.forEach(function (k, i) { if (k) o[k] = String(b[i]).trim(); }); if (n === 'Aset') { o.kode = o.kode.toUpperCase(); o.berlaku = rapiTanggal(o.berlaku); } return o; }).filter(function (o) { return Object.keys(o).some(function (k) { return o[k]; }); }); return simpan[n]; };
  var judul = function (s) { return s.getRange(1, 1, 1, s.getLastColumn()).getDisplayValues()[0].map(function (x) { return String(x).trim().toLowerCase(); }); };
  db.tambah = function (n, L) { if (!L.length) return; var s = buku.getSheetByName(n); var J = judul(s); s.getRange(s.getLastRow() + 1, 1, L.length, J.length).setNumberFormat('@').setValues(L.map(function (o) { return J.map(function (k) { return aman(o[k]); }); })); delete simpan[n]; };
  db.ubah = function (n, k, id, o) { var s = buku.getSheetByName(n); var J = judul(s); var c = J.indexOf(k) + 1; var A = s.getRange(2, c, Math.max(1, s.getLastRow() - 1), 1).getDisplayValues(); for (var i = 0; i < A.length; i++) if (String(A[i][0]).trim().toUpperCase() === String(id).toUpperCase()) { var R = s.getRange(i + 2, 1, 1, J.length); var lama = R.getDisplayValues()[0]; R.setNumberFormat('@').setValues([J.map(function (q, x) { return o[q] === undefined ? lama[x] : aman(o[q]); })]); break; } delete simpan[n]; };
  /* buang semua baris yang kolom k berisi v, lalu tambahkan penggantinya */
  db.ganti = function (n, k, v, L) { var s = buku.getSheetByName(n); var J = judul(s); var c = J.indexOf(k); var D = s.getDataRange().getDisplayValues(); for (var i = D.length - 1; i > 0; i--) if (String(D[i][c]).trim().toUpperCase() === v) s.deleteRow(i + 1); delete simpan[n]; db.tambah(n, L); };
  db.kini = function () { return new Date(); }; db.waktu = function () { return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm'); };
  db.tanda = function (t) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, P.getProperty('RAHASIA'))).replace(/=+$/, ''); };
  db.gagalMasuk = function (tambah) { var C = CacheService.getScriptCache(); var j = Number(C.get('salah') || 0); if (tambah) C.put('salah', String(j + 1), 900); return j; };
  db.sidik = function (t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8).map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); };
  db.catatGalat = function (e) { console.error(e && e.stack || e); };
  var sub = function (kunci, nama) { var f = DriveApp.getFolderById(P.getProperty(kunci)); var i = f.getFoldersByName(nama); return i.hasNext() ? i.next() : f.createFolder(nama); };
  db.simpanFoto = function (u, nama, periode) { return sub('FOTO', periode).createFile(Utilities.newBlob(Utilities.base64Decode(u.split(',')[1]), 'image/jpeg', nama)).getId(); };
  /* hanya berkas di dalam folder Foto yang boleh dibaca lewat aplikasi */
  db.bacaFoto = function (id) { var f; try { f = DriveApp.getFileById(id); } catch (e) { return ''; } var a = f.getParents(); var b = a.hasNext() ? a.next().getParents() : null; if (f.isTrashed() || !b || !b.hasNext() || b.next().getId() !== P.getProperty('FOTO')) return ''; return 'data:image/jpeg;base64,' + Utilities.base64Encode(f.getBlob().getBytes()); };
  db.fotoTemuan = function (r) { return r.baris.filter(function (b) { return b.masalah && b.foto; }).slice(0, 12).map(function (b) { return { kode: b.kode, src: db.bacaFoto(b.foto.split(' ')[0]) }; }).filter(function (f) { return f.src; }); };
  var setelan = function (k, d) { var x = db.semua('Pengaturan').filter(function (q) { return q.kunci === k; })[0]; return x && x.nilai ? x.nilai : d; }; db.setelan = setelan;
  db.kirimRekap = function (r, html) {
    var nama = 'Rekap Inspeksi ' + r.lokasi + ' ' + r.periode + (r.rev ? ' R' + r.rev : ''); var folder = sub('REKAP', r.periode); var o = { catatan: '' }; var lampiran = []; var pdf = Utilities.newBlob(html, 'text/html', nama + '.html').getAs('application/pdf').setName(nama + '.pdf'); o.pdf = folder.createFile(pdf).getUrl(); lampiran.push(pdf);
    try { var t = SpreadsheetApp.create(nama); var s = t.getSheets()[0]; var J = CEK.JUDUL_EXCEL; var B = CEK.barisExcel(r); s.setName('Rekap'); s.getRange(1, 1, B.length + 1, J.length).setNumberFormat('@').setValues([J].concat(B.map(function (b) { return b.map(aman); }))); s.getRange(1, 1, 1, J.length).setFontWeight('bold').setBackground('#f1f2f4'); s.setFrozenRows(1); s.autoResizeColumns(1, J.length); SpreadsheetApp.flush(); var x = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + t.getId() + '/export?format=xlsx', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob().setName(nama + '.xlsx'); o.excel = folder.createFile(x).getUrl(); lampiran.push(x); DriveApp.getFileById(t.getId()).setTrashed(true); } catch (e) { db.catatGalat(e); o.catatan = 'Excel tidak berhasil dibuat, PDF tetap ada.'; }
    if (!r.email) { o.catatan = (o.catatan + ' Email lokasi ini belum diisi, jadi rekap hanya disimpan di Drive.').trim(); return o; }
    try { MailApp.sendEmail({ to: r.email, name: setelan('Nama pengirim email', 'QSHE Department'), subject: 'Rekap inspeksi fasilitas ' + r.nama + ', ' + CEK.bacaPeriode(r.periode) + (r.rev ? ' (revisi ' + r.rev + ')' : ''), htmlBody: '<p>Bapak/Ibu,</p><p>Inspeksi fasilitas ' + r.nama + ' untuk ' + CEK.bacaPeriode(r.periode) + ' sudah ditutup. ' + r.dicek + ' dari ' + r.total + ' alat sudah dicek: ' + r.baik + ' baik, ' + r.perbaikan + ' perlu perbaikan, ' + r.tidak + ' tidak layak pakai' + (r.belum ? ', dan ' + r.belum + ' belum dicek' : '') + '.</p>' + (r.perbaikan + r.tidak ? '<p>Daftar yang perlu ditindaklanjuti ada di halaman pertama PDF terlampir.</p>' : '') + '<p>QSHE Department</p>', attachments: lampiran }); o.dikirim = r.email; } catch (e) { db.catatGalat(e); o.catatan = (o.catatan + ' Rekap tersimpan di Drive, tetapi email tidak terkirim: ' + e.message).trim(); } return o;
  };
  return db;
}

/** Berjalan otomatis tiap malam: buang foto bulan lama sesuai lembar Pengaturan. Data ceklis dan rekap tetap ada. */
function rawatHarian() {
  var P = PropertiesService.getScriptProperties(); var h = Number(db_().setelan('Hapus foto setelah (hari)', '365')); if (!(h >= 30)) return; var batas = Utilities.formatDate(new Date(Date.now() - (h + 31) * 864e5), ZONA, 'yyyy-MM'); var f = DriveApp.getFolderById(P.getProperty('FOTO')).getFolders(); while (f.hasNext()) { var x = f.next(); if (/^\d{4}-\d{2}$/.test(x.getName()) && x.getName() <= batas) x.setTrashed(true); }
}
