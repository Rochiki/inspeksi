/* Pemutar MIDI kecil: membaca assets/musik.mid lalu membunyikannya dengan Web Audio. Ganti lagu = ganti file .mid itu. */
(function () {
  'use strict';
  var d = document, w = window, tb = d.getElementById('musik'), eq = [].slice.call(d.querySelectorAll('.eq i')), AC = w.AudioContext || w.webkitAudioContext;
  if (!AC) { tb.hidden = true; return; }

  /* ---- baca berkas MIDI ---- */
  function baca(buf) {
    var v = new DataView(buf), p = 14, div = v.getUint16(12), n = v.getUint16(10), ev = [], tp = [[0, 500000]], ujung = 0;
    function vl() { var r = 0, b; do { b = v.getUint8(p++); r = r << 7 | b & 127; } while (b & 128); return r; }
    while (n--) {
      var len = v.getUint32(p + 4), t = 0, st = 0, on = {}, pr = {}; p += 8; var end = p + len;
      while (p < end) {
        t += vl(); var b = v.getUint8(p); if (b & 128) { st = b; p++; }
        if (st === 255) { var ty = v.getUint8(p++), l = vl(); if (ty === 81) tp.push([t, v.getUint8(p) << 16 | v.getUint16(p + 1)]); p += l; ujung = Math.max(ujung, t); continue; }
        if (st === 240 || st === 247) { p += vl(); continue; }
        var k = st >> 4, c = st & 15, a = v.getUint8(p++), x = k === 12 || k === 13 ? 0 : v.getUint8(p++);
        if (k === 12) pr[c] = a;
        else if (k === 9 && x) { var e = { t: t, c: c, n: a, v: x / 127, p: pr[c] || 0, d: 0 }; ev.push(e); (on[c + '_' + a] = on[c + '_' + a] || []).push(e); }
        else if (k === 8 || k === 9) { var q = on[c + '_' + a]; if (q && q.length) { q[0].d = t - q[0].t; q.shift(); } }
      }
      p = end;
    }
    tp.sort(function (a, b) { return a[0] - b[0]; });
    function dt(t) { var s = 0; for (var i = 0; i < tp.length && tp[i][0] <= t; i++) s += (Math.min(t, i + 1 < tp.length ? tp[i + 1][0] : t) - tp[i][0]) * tp[i][1] / 1e6 / div; return s; }
    ev.forEach(function (e) { var a = dt(e.t); e.d = Math.max(0.05, dt(e.t + e.d) - a); e.t = a; }); ev.sort(function (a, b) { return a.t - b.t; });
    return { ev: ev, len: dt(ujung) };
  }

  /* ---- bunyi ---- */
  function rakit(ctx) {
    var out = ctx.createGain(), kom = ctx.createDynamicsCompressor(), rev = ctx.createConvolver(), kr = ctx.createGain(), an = ctx.createAnalyser();
    var n = ctx.sampleRate * 1.9 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (var h = 0; h < 2; h++) { var q = ir.getChannelData(h), lp = 0; for (var i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; q[i] = lp * Math.pow(1 - i / n, 3); } }
    rev.buffer = ir; kr.gain.value = 0.55; kom.threshold.value = -16; kom.ratio.value = 3; out.connect(kom); kr.connect(rev); rev.connect(kom); kom.connect(an); an.connect(ctx.destination); an.fftSize = 64;
    var ns = ctx.createBuffer(1, ctx.sampleRate / 2 | 0, ctx.sampleRate), nd = ns.getChannelData(0); for (i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    function jalur(pan, kirim) { var g = ctx.createGain(), s; g.gain.value = 0.0001; if (ctx.createStereoPanner) { s = ctx.createStereoPanner(); s.pan.value = pan; g.connect(s); } else s = g; s.connect(out); if (kirim) { var r = ctx.createGain(); r.gain.value = kirim; s.connect(r); r.connect(kr); } return g; }
    function osc(ty, f, t, e, g, ke) { var o = ctx.createOscillator(), a = ctx.createGain(); o.type = ty; o.frequency.value = f; a.gain.value = g; o.connect(a); a.connect(ke); o.start(t); o.stop(e); return a; }
    function desis(t, l, ty, f, Q, g, ke) { var s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ns; b.type = ty; b.frequency.value = f; b.Q.value = Q; s.connect(b); b.connect(ke); ke.gain.setValueAtTime(g, t); ke.gain.exponentialRampToValueAtTime(0.0001, t + l); s.start(t, Math.random() * 0.2); s.stop(t + l + 0.02); }
    function petik(g, t, puncak, l) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(puncak, t + 0.006); g.gain.exponentialRampToValueAtTime(puncak * 0.28, t + l * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + l); }
    return { an: an, out: out, main: function (e, t) {
      var f = 440 * Math.pow(2, (e.n - 69) / 12), v = e.v, g, l, a, b;
      if (e.c === 9) {
        if (e.n < 37) { g = jalur(0, 0); a = ctx.createOscillator(); a.frequency.setValueAtTime(120, t); a.frequency.exponentialRampToValueAtTime(48, t + 0.1); a.connect(g); g.gain.setValueAtTime(v * 0.42, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); a.start(t); a.stop(t + 0.26); }
        else if (e.n > 60) desis(t, 0.06, 'highpass', 6800, 0.5, v * 0.16, jalur(0.3, 0.05));
        else desis(t, 0.09, 'bandpass', 1900, 2.4, v * 0.34, jalur(-0.15, 0.3));
      } else if (e.p >= 88) { /* pad */
        g = jalur(e.n % 2 ? -0.4 : 0.4, 0.5); b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1100; b.connect(g); l = e.d + 0.9; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.05, t + 0.7); g.gain.setValueAtTime(v * 0.05, t + Math.max(0.7, e.d)); g.gain.linearRampToValueAtTime(0.0001, t + l);
        if (e.p < 96) { osc('sawtooth', f * 1.003, t, t + l, 0.5, b); osc('sawtooth', f * 0.997, t, t + l, 0.5, b); } else petikLain();
      } else if (e.p >= 32 && e.p < 40) { g = jalur(0, 0); l = e.d + 0.25; petik(g, t, v * 0.42, l); osc('sine', f, t, t + l, 1, g); osc('triangle', f * 2, t, t + l, 0.22, g); }
      else petikLain();
      function petikLain() {
        var kal = e.p === 108 || e.p < 16; g = jalur(kal ? 0.12 : -0.28, kal ? 0.55 : 0.3); l = kal ? 1.7 : 1.25; petik(g, t, v * (e.p === 9 ? 0.1 : kal ? 0.3 : 0.17), l);
        osc(kal ? 'sine' : 'triangle', f, t, t + l, 1, g); osc('sine', f * 2, t, t + l * 0.6, kal ? 0.18 : 0.3, g);
        a = osc('sine', f * (kal ? 5.4 : 3), t, t + 0.12, 1, g); a.gain.setValueAtTime(kal ? 0.22 : 0.26, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      }
    } };
  }
  w.PEMUTAR = { baca: baca, rakit: rakit };

  /* ---- putar / berhenti ---- */
  var ctx, al, lagu, i = 0, awal = 0, jam = 0, on = true, memuat = false;
  try { on = localStorage.getItem('inspeksi.musik') !== '0'; } catch (e) {}
  function antre() { var batas = ctx.currentTime + 0.35; for (;;) { if (i >= lagu.ev.length) { i = 0; awal += lagu.len; } var e = lagu.ev[i], t = awal + e.t; if (t > batas) break; if (t > ctx.currentTime - 0.05) al.main(e, Math.max(t, ctx.currentTime)); i++; } }
  var data = new Uint8Array(32);
  function layar() { if (!jam) return; requestAnimationFrame(layar); al.an.getByteFrequencyData(data); for (var k = 0; k < 4; k++) eq[k].style.transform = 'scaleY(' + (0.18 + 0.82 * Math.min(1, data[[0, 1, 3, 6][k]] / 225)).toFixed(2) + ')'; }
  function main() {
    if (jam || memuat) return;
    if (!ctx) { ctx = new AC(); al = rakit(ctx); al.out.gain.value = 0.8; }
    ctx.resume();
    if (!lagu) { memuat = true; fetch('assets/musik.mid').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { lagu = baca(b); memuat = false; if (on) main(); }).catch(function () { memuat = false; tb.hidden = true; }); return; }
    if (!awal) awal = ctx.currentTime + 0.1;
    jam = setInterval(antre, 90); antre(); tb.setAttribute('aria-pressed', 'true'); layar();
  }
  function henti() { clearInterval(jam); jam = 0; if (ctx) ctx.suspend(); tb.setAttribute('aria-pressed', 'false'); }
  tb.addEventListener('click', function (e) { e.stopPropagation(); on = !jam; try { localStorage.setItem('inspeksi.musik', on ? '1' : '0'); } catch (x) {} if (on) main(); else henti(); });
  /* browser melarang suara sebelum ada sentuhan: musik mulai di sentuhan pertama, kecuali pernah dimatikan */
  function pertama(e) { if (e.target.closest && e.target.closest('#musik')) return lepas(); if (e.target.closest && e.target.closest('a')) return; lepas(); if (on) main(); }
  function lepas() { ['click', 'keydown'].forEach(function (n) { d.removeEventListener(n, pertama, true); }); }
  ['click', 'keydown'].forEach(function (n) { d.addEventListener(n, pertama, true); });
  d.addEventListener('visibilitychange', function () { if (!ctx) return; if (d.hidden) { if (jam) { henti(); ctx.jeda = 1; } } else if (ctx.jeda) { ctx.jeda = 0; if (on) main(); } });
})();
