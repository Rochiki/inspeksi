/* Dashboard 6S, hanya tampilan. Semua angka dihitung dari data.js (hasil ambil-data.py) dengan rumus yang sama seperti Excel. */
(function () {
  'use strict';
  var D = window.DATA6S, $ = function (i) { return document.getElementById(i); }, T = D.target;
  var ST = { ex: ['Excellent', '#1f7a4a', '#4fd58a', '≥90%'], go: ['Good', '#2166ad', '#5fb4ff', '80–<90%'], fa: ['Fair', '#a86200', '#ffb938', '70–<80%'], ne: ['Need Improvement', '#b3261e', '#ff6a5e', '<70%'], be: ['Belum submit', '#66757c', '#f2f5f6', ''] };
  var PJ = { Jan: 'Januari', Feb: 'Februari', Mar: 'Maret', Apr: 'April', Mei: 'Mei', Jun: 'Juni', Jul: 'Juli', Agu: 'Agustus', Sep: 'September', Okt: 'Oktober', Nov: 'November', Des: 'Desember' };
  var lengkap = function (b) { return PJ[b.slice(0, 3)] + ' 20' + b.slice(-2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pr = function (v) { return (v * 100).toFixed(1).replace('.', ',') + '%'; };
  var pn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(1).replace('.', ','); };
  var rata = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
  var kelas = function (v) { return v == null ? 'be' : v >= T ? 'ex' : v >= .8 ? 'go' : v >= .7 ? 'fa' : 'ne'; };
  var isi = function (i) { return D.area.filter(function (a) { return a.s[i] != null; }); };
  var skor = function (i) { return isi(i).map(function (a) { return a.s[i]; }); };
  var B = D.bulan.length - 1, N = D.area.length;
  var tanda = function (k) { return '<span class="st" style="color:' + ST[k][1] + '">' + ST[k][0] + '</span>'; };
  var taut = function (a) { return '<a href="#lokasi/' + esc(a.k) + '">' + esc(a.n) + '</a>'; };
  function kartu(a) {
    var v = a.s[B], k = kelas(v);
    return '<div class="lk"><i class="tt" style="background:' + ST[k][1] + '"></i><a class="nm" href="#lokasi/' + esc(a.k) + '"><b>' + esc(a.n) + '</b><small>WHS ' + esc(a.k) + ' · ' + (v == null ? 'Belum submit ' + D.bulan[B] : D.bulan[B] + ': ' + pr(v)) + (a.t ? ' · <em>' + a.t + ' temuan</em>' : '') + '</small></a><a class="bk" href="' + esc(a.u) + '" target="_blank" rel="noopener noreferrer" aria-label="Isi form ' + esc(a.n) + '">Isi form</a></div>';
  }
  function rinci(a) {
    var n = D.bulan.length - 1, v = a.s[n], k = kelas(v), ada = a.s.filter(function (x) { return x != null; }), kosong = D.bulan.filter(function (_, i) { return a.s[i] == null; }).map(lengkap);
    var hari = function (d) { return Math.round((new Date(D.per) - new Date(d)) / 864e5); };
    $('h-rinci').innerHTML = '<a class="kembali" href="#lokasi">‹ Semua lokasi</a><h1>' + esc(a.n) + '</h1><p class="ket">WHS ' + esc(a.k) + '</p><p class="ket">' + tarikan + '</p>'
      + '<div class="kpi tiga"><div><span>Skor ' + D.bulan[n] + '</span><b>' + (v == null ? '–' : pr(v)) + '</b><small>' + tanda(k) + '</small></div><div><span>Rata-rata FY</span><b>' + (ada.length ? pr(rata(ada)) : '–') + '</b><small>' + ada.length + ' dari ' + D.bulan.length + ' bulan submit</small></div><div' + (a.t ? ' class="aw"' : '') + '><span>Temuan open</span><b>' + a.t + '</b><small>' + (a.t ? 'perlu ditutup' : 'tidak ada') + '</small></div></div>'
      + '<a class="tb" href="' + esc(a.u) + '" target="_blank" rel="noopener noreferrer">Buka folder form inspeksi</a>'
      + kotak('Pending', (kosong.length ? '<p class="pd"><b>Inspeksi belum submit</b>' + kosong.join(', ') + '</p>' : '') + a.f.map(function (f) { var h = f[3] ? hari(f[3]) : 0; return '<article class="pd"><b>' + esc(f[0]) + '</b><p>' + (f[1] ? esc(f[1]) : 'Uraian temuan kosong di Excel.') + '</p>' + (f[2] ? '<p class="tl"><strong>Tindak lanjut:</strong> ' + esc(f[2]) + '</p>' : '') + (f[3] ? '<small' + (h > 0 ? ' class="turun"' : '') + '>Due date ' + tanggal(f[3]) + (h > 0 ? ', lewat ' + h + ' hari' : '') + '</small>' : '') + '</article>'; }).join('') || '<p class="ket">Tidak ada. Semua bulan sudah submit dan tidak ada temuan open.</p>', '')
      + kotak('Hasil inspeksi per bulan', tabel(['Bulan', '>Skor', '>Selisih', '>Status'], D.bulan.map(function (b, i) { var x = a.s[i], y = i ? a.s[i - 1] : null, d = x != null && y != null ? x - y : null; return [lengkap(b), x == null ? '–' : pr(x), d == null ? '–' : '<span class="' + (d > .0004 ? 'naik' : d < -.0004 ? 'turun' : '') + '">' + pn(d) + '</span>', tanda(kelas(x))]; }).reverse(), ''), '');
  }
  function kotak(l, h, c) { return '<section class="k ' + c + '"><h2>' + l + '</h2>' + h + '</section>'; }
  function tabel(j, b, kosong) { return b.length ? '<table><thead><tr>' + j.map(function (x) { return '<th' + (x[0] === '>' ? ' class="ka">' + x.slice(1) : '>' + x) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.map(function (r) { return '<tr>' + r.map(function (x, i) { return '<td' + (j[i][0] === '>' ? ' class="ka"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p class="ket">' + kosong + '</p>'; }

  function grSkor() {
    var n = D.bulan.length, X = function (i) { return n < 2 ? 200 : 40 + i * 320 / (n - 1); }, Y = function (v) { return 150 - (v - .85) / .15 * 115; };
    var t = D.bulan.map(function (_, i) { return isi(i).length ? rata(skor(i)) : null; }), p = t.map(function (v, i) { return v == null ? null : X(i) + ',' + Y(Math.max(v, .85)); }).filter(Boolean);
    return '<svg class="gr" viewBox="0 0 400 190" role="img" aria-label="Skor nasional per bulan"><line x1="20" x2="380" y1="' + Y(T) + '" y2="' + Y(T) + '" stroke="#c2500a" stroke-dasharray="5 4"/><text x="380" y="' + (Y(T) + 16) + '" text-anchor="end" fill="#c2500a">Target 90%</text><polyline points="' + p.join(' ') + '" fill="none" stroke="#17606e" stroke-width="3"/>' + t.map(function (v, i) { return (v == null ? '' : '<circle cx="' + X(i) + '" cy="' + Y(Math.max(v, .85)) + '" r="' + (i === B ? 6 : 4) + '" fill="' + (i === B ? '#c2500a' : '#17606e') + '"/><text x="' + X(i) + '" y="' + (Y(Math.max(v, .85)) - 12) + '" text-anchor="middle" fill="#1b2a30">' + pr(v) + '</text>') + '<text x="' + X(i) + '" y="180" text-anchor="middle" fill="#53656c">' + D.bulan[i] + '</text>'; }).join('') + '</svg><p class="ket">Sumbu dimulai dari 85% supaya perubahannya terlihat.</p>';
  }
  function grSubmit() {
    var n = D.bulan.length, w = 360 / n;
    return '<svg class="gr" viewBox="0 0 400 190" role="img" aria-label="Jumlah area submit per bulan">' + D.bulan.map(function (b, i) { var j = isi(i).length, h = j / N * 130, x = 20 + i * w + w * .16; return '<rect x="' + x + '" y="' + (158 - h) + '" width="' + w * .68 + '" height="' + h + '" rx="3" fill="' + (i === B ? '#c2500a' : '#17606e') + '"/><text x="' + (x + w * .34) + '" y="' + (150 - h) + '" text-anchor="middle" fill="#1b2a30">' + j + '</text><text x="' + (x + w * .34) + '" y="180" text-anchor="middle" fill="#53656c">' + b + '</text>'; }).join('') + '</svg><p class="ket">Dari ' + N + ' area terdaftar.</p>';
  }

  function gambar() {
    var ada = isi(B), s = skor(B), lalu = B > 0 ? ada.filter(function (a) { return a.s[B - 1] != null; }) : [], kum = [];
    for (var i = 0; i <= B; i++) kum = kum.concat(skor(i));
    var baik = s.filter(function (v) { return v >= T; }).length, seratus = s.filter(function (v) { return v >= .9999; }).length;
    var tetap = D.area.filter(function (a) { return a.s.slice(0, B + 1).every(function (v) { return v != null && v >= .9999; }); }).length;
    var beda = lalu.map(function (a) { return { a: a, d: a.s[B] - a.s[B - 1] }; }), dr = beda.length ? rata(beda.map(function (x) { return x.d; })) : null;
    var kini = B === D.bulan.length - 1, open = D.item.reduce(function (x, y) { return x + y[2]; }, 0);
    var hit = {}; Object.keys(ST).forEach(function (k) { hit[k] = 0; }); D.area.forEach(function (a) { hit[kelas(a.s[B])]++; });
    var h = '<div class="kpi">' + [
      ['Skor nasional', s.length ? pr(rata(s)) : '–', dr == null ? 'Target 90%' : pn(dr) + ' poin dari ' + D.bulan[B - 1] + ', target 90%'],
      ['Kumulatif FY', pr(rata(kum)), kum.length + ' inspeksi sejak ' + D.bulan[0]],
      ['Area submit', ada.length + ' / ' + N, Math.round(ada.length / N * 100) + '% area, ' + (N - ada.length) + ' belum'],
      ['Mencapai target', baik, seratus + ' area skor 100%, ' + tetap + ' selalu 100%'],
      ['Di bawah target', s.length - baik, 'dari area yang submit', 1],
      ['Temuan open', open, D.lewat + ' lewat due date, terlama ' + D.tua + ' hari', 1]
    ].map(function (x) { return '<div' + (x[3] ? ' class="aw"' : '') + '><span>' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div>';

    h += kotak('Peta status area, ' + lengkap(D.bulan[B]), '<div class="peta" id="peta"><img src="gambar/peta.webp" width="1600" height="613" alt=""><svg viewBox="0 0 1600 613" role="img" aria-label="Sebaran status area; daftar lengkap ada di Lokasi inspeksi">' + D.area.slice().sort(function (a, b) { return (a.s[B] == null ? 2 : a.s[B]) < (b.s[B] == null ? 2 : b.s[B]) ? 1 : -1; }).map(function (a) { var q = xy(a); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + rp + '" fill="' + ST[kelas(a.s[B])][2] + '" stroke="#0b2b33" stroke-width="' + rp / 5 + '"/>'; }).join('') + '</svg></div><div class="leg">' + Object.keys(ST).map(function (k) { return '<span><i style="background:' + ST[k][2] + ';box-shadow:0 0 0 1px #0b2b33"></i>' + ST[k][0] + ' ' + ST[k][3] + ' <b>(' + hit[k] + ')</b></span>'; }).join('') + '</div><p class="ket" style="margin-top:8px">Ketuk titik di peta untuk melihat hasil dan pending tiap lokasi.</p><div class="pilih" id="pilih"></div>', '');
    h += kotak('Skor nasional per bulan', grSkor(), 's6') + kotak('Area submit per bulan', grSubmit(), 's6');
    var rendah = ada.slice().sort(function (a, b) { return a.s[B] - b.s[B] || a.n.localeCompare(b.n); }).slice(0, 10);
    h += kotak('10 area skor terendah', tabel(['Area', '>Skor', '>Selisih', '>Temuan', '>Status'], rendah.map(function (a) { var d = B && a.s[B - 1] != null ? a.s[B] - a.s[B - 1] : null; return [taut(a), pr(a.s[B]), d == null ? '–' : '<span class="' + (d > .0004 ? 'naik' : d < -.0004 ? 'turun' : '') + '">' + pn(d) + '</span>', a.t, tanda(kelas(a.s[B]))]; }), 'Belum ada data.'), 's6');
    var absen = D.area.map(function (a) { var j = 0; for (var i = B; i >= 0 && a.s[i] == null; i--) j++; return { a: a, j: j }; }).filter(function (x) { return x.j >= 2; }).sort(function (x, y) { return y.j - x.j; });
    h += kotak('Tidak submit 2 bulan berturut-turut atau lebih', tabel(['Area', '>Terakhir submit', '>Absen'], absen.map(function (x) { return [taut(x.a), x.j > B ? 'Belum pernah' : D.bulan[B - x.j], x.j + ' bulan']; }), 'Tidak ada.'), 's6');
    var g = function (t, k) { return beda.filter(function (x) { return x.d * t > .0004; }).sort(function (x, y) { return (y.d - x.d) * t; }).slice(0, 5).map(function (x) { return [taut(x.a), pr(x.a.s[B]), '<span class="' + k + '">' + pn(x.d) + '</span>']; }); };
    h += kotak('5 peningkatan terbesar', tabel(['Area', '>Skor', '>Poin'], g(1, 'naik'), 'Tidak ada peningkatan.'), 's6') + kotak('5 penurunan terbesar', tabel(['Area', '>Skor', '>Poin'], g(-1, 'turun'), 'Tidak ada penurunan.'), 's6');
    var P = ['Sort (Ringkas)', 'Set in Order (Rapi)', 'Shine (Resik)', 'Standardize (Rawat)', 'Safety (K3)'], pil = P.map(function (p) { return [p, D.item.reduce(function (x, y) { return x + (y[1] === p ? y[2] : 0); }, 0)]; });
    var bar = function (d) { var m = Math.max.apply(0, d.map(function (x) { return x[1]; })); return '<div class="bar">' + d.map(function (x) { return '<span>' + esc(x[0]) + '</span><i style="width:' + x[1] / m * 100 + '%"></i><b>' + x[1] + '</b>'; }).join('') + '</div>'; };
    var tgl = tanggal(D.per);
    h += kotak('Temuan open per pilar 6S', bar(pil) + '<p class="ket" style="margin-top:10px">Sustain (Rajin) dinilai dari disiplin submit: ' + ada.length + ' dari ' + N + ' area.' + (kini ? '' : ' Temuan selalu posisi ' + tgl + ', tidak mengikuti periode.') + (D.lain.length ? ' ' + D.lain.length + ' temuan berasal dari area di luar daftar (' + esc(D.lain.join(', ')) + ').' : '') + '</p>', 's6') + kotak('Temuan open per item', bar(D.item.map(function (x) { return [x[0], x[2]]; })), 's6');
    $('papan').innerHTML = h; $('peta').addEventListener('click', ketuk);
  }
  var rp = 11, xy = function (a) { return [(a.x - 94.5) / 47 * 1600, (6.5 - a.y) / 18 * 613]; };
  function ketuk(e) {
    var r = $('peta').getBoundingClientRect(), k = 1600 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, R = Math.max(26, 20 * k);
    var d = D.area.map(function (a) { var q = xy(a); return { a: a, j: Math.hypot(q[0] - x, q[1] - y) }; }).filter(function (o) { return o.j < R; }).sort(function (p, q) { return p.j - q.j; });
    $('pilih').innerHTML = d.map(function (o) { return kartu(o.a); }).join('') || '<p class="ket">Tidak ada lokasi di titik itu.</p>'; $('pilih').scrollTop = 0; $('pilih').scrollIntoView({ block: 'nearest' });
  }
  function tanggal(t) { return new Date(t + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); }

  var tarikan = 'Tarikan data terakhir: ' + tanggal(D.tarik || D.per) + (D.tarik && D.tarik !== D.per ? ' (posisi Excel ' + tanggal(D.per) + ')' : '');
  var saring = 'semua';
  function daftar() {
    var q = $('cari').value.trim().toLowerCase().split(/\s+/), i = D.bulan.length - 1; B = i; $('bulan').value = i;
    var a = D.area.filter(function (a) { var t = (a.k + ' ' + a.n).toLowerCase(); return q.every(function (w) { return t.indexOf(w) >= 0; }) && (saring === 'semua' || (saring === 'temuan' ? a.t > 0 : a.s[i] == null)); });
    $('jml').textContent = a.length ? a.length + ' lokasi' : 'Tidak ada lokasi yang cocok. Coba kata lain atau pilih Semua.';
    $('daftar').innerHTML = a.map(function (x) { return '<li>' + kartu(x) + '</li>'; }).join('');
  }
  var bl = isi(D.bulan.length - 1).length;
  $('saring').innerHTML = [['semua', 'Semua (' + N + ')'], ['belum', 'Belum submit (' + (N - bl) + ')'], ['temuan', 'Ada temuan (' + D.area.filter(function (a) { return a.t; }).length + ')']].map(function (x) { return '<button type="button" data-s="' + x[0] + '" aria-pressed="' + (x[0] === saring) + '">' + x[1] + '</button>'; }).join('');
  $('saring').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; saring = b.dataset.s; [].forEach.call(this.children, function (c) { c.setAttribute('aria-pressed', c === b); }); daftar(); });
  $('cari').addEventListener('input', daftar);
  $('bulan').innerHTML = D.bulan.map(function (b, i) { return '<option value="' + i + '">' + lengkap(b) + '</option>'; }).join(''); $('bulan').value = B;
  $('bulan').addEventListener('change', function () { B = +this.value; gambar(); });
  $('per').textContent = $('per-lokasi').textContent = tarikan;
  function ke(awal) {
    var m = /^#lokasi\/(.+)$/.exec(location.hash), r = m && D.area.filter(function (a) { return a.k === decodeURIComponent(m[1]); })[0], l = location.hash.indexOf('#lokasi') === 0; $('h-rinci').hidden = !r; $('h-lokasi').hidden = !l || !!r; $('h-dashboard').hidden = l;
    document.title = (r ? r.n + ' · ' : '') + 'Inspeksi 6S Warehouse';
    [].forEach.call(document.querySelectorAll('nav a'), function (a) { if ((a.hash === '#lokasi') === l) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (r) rinci(r); else if (l) daftar(); else { rp = innerWidth < 700 ? 20 : 11; gambar(); } if (awal !== true) scrollTo(0, 0);
  }
  addEventListener('hashchange', ke); ke(true);
})();
