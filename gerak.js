/* Portal Inspeksi QSHE: latar berkedalaman (WebGL), kartu miring 3D, debu, dan percikan. Tanpa ini pun semua tombol tetap berfungsi. */
(function () {
  'use strict';
  var d = document, w = window, $ = function (q) { return d.querySelector(q); }, all = function (q) { return [].slice.call(d.querySelectorAll(q)); };
  if (w.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var land = w.matchMedia('(min-width:640px) and (min-aspect-ratio:6/5)'), halus = w.matchMedia('(hover:hover) and (pointer:fine)').matches, R = Math.random;

  /* ---- kartu miring mengikuti kursor ---- */
  if (halus) all('.b').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.parentNode.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      var s = b.style; s.setProperty('--ry', ((x - 0.5) * 20).toFixed(2) + 'deg'); s.setProperty('--rx', ((0.5 - y) * 20).toFixed(2) + 'deg'); s.setProperty('--tz', '2.4rem'); s.setProperty('--mx', (x * 100).toFixed(0) + '%'); s.setProperty('--my', (y * 100).toFixed(0) + '%');
    });
    b.addEventListener('pointerleave', function () { ['--rx', '--ry', '--tz', '--mx', '--my'].forEach(function (p) { b.style.removeProperty(p); }); });
  });

  /* ---- arah pandang: kursor atau kemiringan HP ---- */
  var papan = $('.papan'), tx = 0, ty = 0, x = 0, y = 0, g0 = null;
  w.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  d.addEventListener('mouseleave', function () { tx = ty = 0; });
  w.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null || e.beta == null) return; if (!g0) g0 = [e.gamma, e.beta];
    g0[0] += (e.gamma - g0[0]) * 0.01; g0[1] += (e.beta - g0[1]) * 0.01;
    tx = Math.max(-1, Math.min(1, (e.gamma - g0[0]) / 16)); ty = Math.max(-1, Math.min(1, (e.beta - g0[1]) / 16));
  }, { passive: true });

  /* ---- latar WebGL: tanah dekat bergerak lebih jauh daripada bukit dan langit ---- */
  var gc = $('#gl'), gl = null, U = {}, tex = null, asp = 1, siap = false, W, H;
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 c,k,o;uniform float t;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float dl(float y){return y<.5?.06:.06+.94*pow(clamp((y-.5)/.5,0.,1.),1.25);}' +
    'void main(){vec2 u=v*k+o,q=u;float z=.5+.5*sin(t*.16);for(int i=0;i<3;i++){float e=dl(q.y);q=u+c*vec2(.03,.014)*e-(u-vec2(.5,.52))*z*.075*e;}' +
    'float j=exp(-pow((q.y-.6)/.09,2.));q.x+=j*.0011*sin(q.y*230.+t*3.);q.y+=j*.0008*sin(q.x*90.-t*2.3);' +
    'vec3 a=texture2D(s,clamp(q,.002,.998)).rgb;' +
    'float f=n(vec2(q.x*4.-t*.05,q.y*9.))*.6+n(vec2(q.x*9.-t*.08,q.y*22.+t*.02))*.4;' +
    'float sky=smoothstep(.5,.3,q.y);a=mix(a,vec3(1.,.985,.96),sky*smoothstep(.5,.85,f)*.5);' +
    'float g=smoothstep(.54,.64,q.y)*smoothstep(.98,.7,q.y);a=mix(a,vec3(.95,.82,.64),g*smoothstep(.45,.9,f)*.38);' +
    'float r=length((q-vec2(.03,.36))*vec2(1.5,1.));a+=vec3(1.,.72,.34)*(.2+.05*sin(t*.9))*exp(-r*r*7.);' +
    'gl_FragColor=vec4(a,1.);}';
  function gagal() { gl = null; siap = false; gc.classList.remove('siap'); }
  function siapGL() {
    try { gl = gc.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return;
    function sh(t, s) { var q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return gagal();
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['c', 'k', 'o', 't'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); tex = gl.createTexture(); gambarLatar();
  }
  var urut = 0;
  function gambarLatar() {
    if (!gl) return; var im = new Image(), no = ++urut;
    im.onload = function () { if (no !== urut || !gl) return; try { asp = im.width / im.height; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); }); siap = true; gc.classList.add('siap'); } catch (e) { gagal(); } };
    im.src = land.matches ? 'assets/latar-desktop.webp' : 'assets/latar-mobile.webp';
  }
  gc.addEventListener('webglcontextlost', gagal);
  if (land.addEventListener) land.addEventListener('change', gambarLatar);

  /* ---- kanvas depan: debu cahaya, kabut pasir, percikan saat disentuh ---- */
  var cv = $('#fx'), c = cv.getContext('2d'), K, P = [], S = [], B = [];
  function bola(r, g, b) { var s = d.createElement('canvas'); s.width = s.height = 64; var q = s.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32), k = 'rgba(' + [r, g, b]; f.addColorStop(0, k + ',1)'); f.addColorStop(0.4, k + ',.42)'); f.addColorStop(1, k + ',0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return s; }
  var debu = bola(255, 240, 208), bara = bola(255, 184, 74), pasir = bola(222, 186, 140);
  function ukur() { var p = Math.min(1.5, w.devicePixelRatio || 1), q = Math.min(1.25, p); W = innerWidth; H = innerHeight; K = Math.max(0.7, Math.min(W, H) / 756); cv.width = Math.round(W * p); cv.height = Math.round(H * p); c.setTransform(p, 0, 0, p, 0, 0); gc.width = Math.round(W * q); gc.height = Math.round(H * q); }
  function lahir(a) { return { x: R() * W, y: a ? R() * H : H + 10, z: 0.3 + R() * 1.7, v: 6 + R() * 16, s: R() * 6.3, b: R() < 0.3 }; }
  ukur(); w.addEventListener('resize', ukur); for (var i = 0; i < (W > 639 ? 54 : 26); i++) P.push(lahir(1));
  d.addEventListener('pointerdown', function (e) { if (!e.target.closest('a,button')) return; for (var i = 0; i < 16; i++) { var a = R() * 6.28, v = 60 + R() * 190; B.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: 0, m: 0.5 + R() * 0.5 }); } });
  function depan(t, dt) {
    c.clearRect(0, 0, W, H); var i, p, r;
    if (R() < dt * 3 && S.length < 14) S.push({ x: R() * W, y: H * (0.8 + R() * 0.16), vx: 14 + R() * 34, vy: -5 - R() * 8, l: 0 });
    for (i = S.length - 1; i >= 0; i--) { p = S[i]; p.l += dt; if (p.l > 4.6) { S.splice(i, 1); continue; } r = p.l / 4.6; p.x += p.vx * dt * K; p.y += p.vy * dt * K; c.globalAlpha = 0.2 * Math.sin(r * 3.14159); r = 26 * (1 + r * 3.4) * K; c.drawImage(pasir, p.x - r, p.y - r, r * 2, r * 2); }
    c.globalCompositeOperation = 'lighter';
    for (i = 0; i < P.length; i++) { p = P[i]; p.y -= p.v * p.z * dt * K * 0.6; p.x += (Math.sin(t * 0.5 + p.s) * 9 + 7) * p.z * dt * K; if (p.y < -12 || p.x > W + 14) P[i] = p = lahir(0); r = (p.b ? 3.2 : 4.4) * p.z * K; c.globalAlpha = (p.b ? 0.75 : 0.4) * (0.6 + 0.4 * Math.sin(t * 2.1 + p.s * 3)); c.drawImage(p.b ? bara : debu, p.x - x * p.z * 18 - r, p.y - y * p.z * 10 - r, r * 2, r * 2); }
    for (i = B.length - 1; i >= 0; i--) { p = B[i]; p.l += dt; if (p.l > p.m) { B.splice(i, 1); continue; } p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; r = 7 * (1 - p.l / p.m); c.globalAlpha = 1 - p.l / p.m; c.drawImage(bara, p.x - r, p.y - r, r * 2, r * 2); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }

  /* ---- putaran utama ---- */
  var t0 = 0, jalan = 0;
  function bingkai(ms) {
    if (d.hidden) { jalan = 0; return; } requestAnimationFrame(bingkai);
    var dt = Math.min(0.05, (ms - t0) / 1000 || 0.016), t = ms / 1000, k = 1 - Math.exp(-dt * 5); t0 = ms; x += (tx - x) * k; y += (ty - y) * k;
    if (siap && gl) {
      var a = W / H, kx = a > asp ? 1 : a / asp, ky = a > asp ? asp / a : 1, m = 0.93; kx *= m; ky *= m;
      gl.viewport(0, 0, gc.width, gc.height); gl.uniform2f(U.k, kx, ky); gl.uniform2f(U.o, (1 - kx) / 2, land.matches ? (1 - ky) / 2 : 1 - ky - 0.01);
      gl.uniform2f(U.c, x + Math.sin(t * 0.3) * 0.5, y + Math.cos(t * 0.23) * 0.4); gl.uniform1f(U.t, t % 3600); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (land.matches && halus) papan.style.transform = 'rotateY(' + (x * 4).toFixed(2) + 'deg) rotateX(' + (-y * 3).toFixed(2) + 'deg)';
    else papan.style.transform = 'rotateY(' + (x * 2.2 + Math.sin(t * 0.6) * 0.9).toFixed(2) + 'deg)';
    depan(t, dt);
  }
  function mulai() { if (!jalan && !d.hidden) { jalan = 1; t0 = performance.now(); requestAnimationFrame(bingkai); } }
  siapGL(); d.addEventListener('visibilitychange', mulai); mulai();
})();
