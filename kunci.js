/* Gerbang kata kunci Portal Inspeksi. Kata kuncinya tidak ditulis di sini; yang ada hanya contoh sandi untuk mencocokkan.
   Dipasang di <head> tanpa defer. Sekali benar, perangkat diingat 60 hari. */
(function () {
  'use strict';
  var UJI = 'afQnrv/U40o/WBZmuXBwgvbdkrfP7tOGNXhLKj8t4h4uWPSJ5KiIED0P9TRXUu4s4+Pl+g==', SIMPAN = 'portal-kunci-1', HARI = 60, akar = document.documentElement;
  function b(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function rapi(k) { return String(k).trim().toLowerCase().replace(/\s+/g, ''); }
  function baca(sandi, kata) {
    var d = b(sandi), t = new TextEncoder();
    return crypto.subtle.importKey('raw', t.encode(rapi(kata)), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: d.slice(0, 16), iterations: 300000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(16, 28) }, k, d.slice(28)); }).then(function (x) { return JSON.parse(new TextDecoder().decode(x)); });
  }
  function ambil() { try { var s = JSON.parse(localStorage.getItem(SIMPAN)); return s && s.sampai > Date.now() ? s.kata : null; } catch (e) { return null; } }
  function lupa() { try { localStorage.removeItem(SIMPAN); } catch (e) { } }
  var kata = ambil(); if (!kata) { try { kata = sessionStorage.getItem(SIMPAN); } catch (e) { } }
  window.KUNCI = { kata: kata, baca: function (s) { return baca(s, kata); }, ulang: function () { lupa(); try { sessionStorage.removeItem(SIMPAN); } catch (e) { } location.reload(); } };
  if (kata) return;

  akar.classList.add('k-tutup');
  var g = document.createElement('style');
  g.textContent = 'html.k-tutup body{margin:0;background:#eef3f4}html.k-tutup body>*:not(#k-gerbang){display:none!important}'
    + '#k-gerbang{position:fixed;inset:0;display:grid;place-items:center;padding:20px;overflow:auto;font:500 16px/1.5 Poppins,system-ui,"Segoe UI",Arial,sans-serif;color:#1b2a30;background:#eef3f4}'
    + '#k-gerbang form{width:100%;max-width:380px;background:#fff;border:1px solid #d9e3e6;border-radius:14px;padding:24px}#k-gerbang h1{all:unset;display:block;font-size:22px;font-weight:700;line-height:1.3}#k-gerbang p{margin:6px 0 16px;font-size:15px;color:#53656c}'
    + '#k-gerbang label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}#k-gerbang input[type=password],#k-gerbang input[type=text]{box-sizing:border-box;width:100%;height:50px;padding:0 14px;border:1px solid #8fa4ab;border-radius:10px;font:inherit;background:#fff;color:inherit}'
    + '#k-gerbang .lihat{display:flex;align-items:center;gap:9px;min-height:44px;font-weight:500;margin:4px 0}#k-gerbang .lihat input{width:20px;height:20px;margin:0}#k-gerbang button{width:100%;height:50px;border:0;border-radius:10px;background:#c2500a;color:#fff;font:inherit;font-weight:600;cursor:pointer}#k-gerbang button:disabled{opacity:.6}#k-gerbang :focus-visible{outline:3px solid #f58220;outline-offset:2px}#k-gerbang .salah{margin:10px 0 0;color:#b3261e;font-weight:600;font-size:14.5px}#k-gerbang .salah:empty{display:none}';
  document.head.appendChild(g);
  addEventListener('DOMContentLoaded', function () {
    var w = document.createElement('div'); w.id = 'k-gerbang';
    w.innerHTML = '<form><h1>Portal Inspeksi QSHE</h1><p>Masukkan kata kunci untuk membuka.</p><label for="k-isi">Kata kunci</label><input id="k-isi" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required><label class="lihat"><input type="checkbox">Tampilkan kata kunci</label><button>Masuk</button><p class="salah" role="alert"></p></form>';
    document.body.appendChild(w);
    var f = w.firstChild, i = f.querySelector('#k-isi'), t = f.querySelector('button'), s = f.querySelector('.salah');
    f.querySelector('[type=checkbox]').addEventListener('change', function () { i.type = this.checked ? 'text' : 'password'; }); i.focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); s.textContent = ''; t.disabled = true; t.textContent = 'Memeriksa…'; var k = rapi(i.value);
      baca(UJI, k).then(function () {
        try { sessionStorage.setItem(SIMPAN, k); localStorage.setItem(SIMPAN, JSON.stringify({ kata: k, sampai: Date.now() + HARI * 864e5 })); } catch (x) { }
        if (sessionStorage.getItem(SIMPAN)) location.reload();
      }).catch(function () { t.disabled = false; t.textContent = 'Masuk'; s.textContent = window.crypto && crypto.subtle ? 'Kata kunci salah. Periksa ejaannya, lalu coba lagi.' : 'Browser ini terlalu lama. Buka lewat Chrome atau Edge terbaru.'; i.select(); });
    });
  });
})();
