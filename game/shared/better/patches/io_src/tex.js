  // ---------- Io refined (Dec 22): the same pictures, drawn finer ----------
  // hair: the same five colours and the same drift from dark to light, in strands half as thick and twice as many
  function hairTexNew(cols, bump) {
    const W = 2048, H = 512, c = cvs(W, H), g = c.getContext('2d'); let sd = 5519; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = bump ? '#6a6a6a' : cols[1]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      const x = r() * W, u = x / W, light = Math.pow(0.5 + 0.5 * Math.sin(u * TAU * 4 + 0.7 + 0.9 * Math.sin(u * TAU * 3)), 1.5), k = r() * 0.52 + light * 0.86, ci = k < 0.24 ? 0 : k < 0.52 ? 1 : k < 0.82 ? 2 : k < 1.08 ? 3 : 4, a = 0.34 + 0.5 * r();
      g.strokeStyle = bump ? 'rgba(' + (r() < 0.55 ? '235,235,235' : '0,0,0') + ',' + (0.30 + 0.45 * r()) + ')' : rgba(cols[ci], a); g.lineWidth = 0.6 + 1.5 * r() * r();
      const wob = 5 * (r() - 0.5); g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + wob, H * 0.33, x - wob, H * 0.66, x, H + 4); g.stroke();
    }
    const t = ctex(c, 0, 0, !bump); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // where there is hair: green = the core (solid, then a wisp at its tip), red = a sheet of strands: gaps all the way down, fewer and finer strands toward the tip
  function hairAlphaNew() {
    const W = 2048, H = 512, a = hairAlphaIo(), src = a.image, c = cvs(W, H), g = c.getContext('2d'), k = cvs(W, H), q = k.getContext('2d'); let sd = 9173; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff';
    for (let i = 0; i < 700; i++) {
      const x = r() * W, w = 2.3 + 5.0 * r() * r(), top = H * (1 - (0.42 + 0.58 * Math.pow(r(), 0.55))), l1 = 5 * (r() - 0.5), l2 = 9 * (r() - 0.5), root = H * (1.0 - (r() < 0.2 ? 0.25 * r() : 0)), y1 = lerp(root, top, 0.4), y2 = lerp(root, top, 0.75);
      for (const dx of [0, -W, W]) { if (x + dx < -20 || x + dx > W + 20) continue; q.beginPath(); q.moveTo(x + dx - w / 2, root + 2); q.bezierCurveTo(x + dx - w / 2 + l1, y1, x + dx - w * 0.4 + l2, y2, x + dx + l2, top); q.bezierCurveTo(x + dx + w * 0.4 + l2, y2, x + dx + w / 2 + l1, y1, x + dx + w / 2, root + 2); q.closePath(); q.fill(); }
    }
    g.drawImage(src, 0, 0); const A = g.getImageData(0, 0, W, H), B = q.getImageData(0, 0, W, H); for (let i = 0; i < A.data.length; i += 4) { A.data[i] = B.data[i]; A.data[i + 3] = 255; } g.putImageData(A, 0, 0);
    const i = TEXLIST.indexOf(a); if (i >= 0) TEXLIST.splice(i, 1); a.dispose();
    const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.LinearEncoding; t.anisotropy = 8; return t;
  }
  // thread work: a line sewn in slanting satin stitches of gold thread, drawn in millimetres. pt(s): the line's points; w: how wide
  const GOLDT = ['#8a5f1f', '#c4923a', '#e6b958', '#f2d382', '#b9822e'];
  function sewn(g, pts, w, r, shadow) {
    if (shadow !== false) { g.strokeStyle = 'rgba(26,2,8,0.55)'; g.lineWidth = w * 1.5; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0] + w * 0.12, p[1] + w * 0.22) : g.moveTo(p[0] + w * 0.12, p[1] + w * 0.22))); g.stroke(); }
    g.strokeStyle = '#a97a2e'; g.lineWidth = w * 0.92; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    let acc = 0; const step = 0.42; g.lineCap = 'butt';
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay); if (d < 1e-6) continue; const tx = (bx - ax) / d, ty = (by - ay) / d;
      while (acc < d) { const x = ax + tx * acc, y = ay + ty * acc, h = w / 2 * (0.94 + 0.12 * r()), sx = -ty * h + tx * h * 0.55, sy = tx * h + ty * h * 0.55; g.strokeStyle = GOLDT[Math.floor(r() * r() * 1.2 * 5) % 5]; g.lineWidth = 0.34; g.beginPath(); g.moveTo(x - sx, y - sy); g.lineTo(x + sx, y + sy); g.stroke();
        g.strokeStyle = 'rgba(255,240,190,0.55)'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(x - sx * 0.35, y - sy * 0.35); g.lineTo(x + sx * 0.35, y + sy * 0.35); g.stroke(); acc += step; } acc -= d; }
  }
  function leafSewn(g, x, y, a, l, w, r) {        // a leaf in satin stitch, a vein down its middle
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(26,2,8,0.5)'; g.beginPath(); g.ellipse(0.12 * w, 0.35 * w, l * 1.06, w * 1.12, 0, 0, TAU); g.fill();
    g.fillStyle = '#a97a2e'; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * 0.1, -w * 1.5, l, 0); g.quadraticCurveTo(-l * 0.1, w * 1.5, -l, 0); g.fill(); g.clip();
    for (const s of [-1, 1]) for (let k = -l; k < l; k += 0.36) { g.strokeStyle = GOLDT[1 + Math.floor(r() * 3)]; g.lineWidth = 0.32; g.beginPath(); g.moveTo(k, 0); g.lineTo(k + w * 0.9, s * w * 1.4); g.stroke(); }
    g.strokeStyle = 'rgba(96,58,14,0.8)'; g.lineWidth = 0.22; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore();
  }
  // her cloak: the same cloth, dots, trim, vine and leaves in the same places (robeTexIo), drawn in millimetres so round things are round, and sewn
  function robeTexNew() {
    const W = 1024, H = 2048, MX = 170, MY = 500, c = cvs(W, H), g = c.getContext('2d'); let sd = 5151; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#6e1e35'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < 512; x++) { const v = fbm(x * 0.21, 7.3) - 0.47; g.fillStyle = v > 0 ? 'rgba(255,170,160,' + Math.min(0.07, v * 0.24) + ')' : 'rgba(30,0,12,' + Math.min(0.13, -v * 0.4) + ')'; g.fillRect(x * 2, 0, 2, H); }
    for (let i = 0; i < 5200; i++) { const x = r() * W, y = r() * H, l = 30 + 160 * r(); g.fillStyle = r() < 0.5 ? 'rgba(255,150,150,0.05)' : 'rgba(20,0,8,0.09)'; g.fillRect(x, y, 1, l); }                       // single threads: down
    for (let i = 0; i < 5200; i++) { const x = r() * W, y = r() * H, l = 20 + 120 * r(); g.fillStyle = r() < 0.5 ? 'rgba(255,150,150,0.04)' : 'rgba(20,0,8,0.07)'; g.fillRect(x, y, l, 1); }                       // ... and across
    for (let i = 0; i < 7; i++) { const x = (i + 0.5) * W / 7, gr = g.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, 'rgba(30,0,10,0)'); gr.addColorStop(0.5, 'rgba(30,0,10,0.17)'); gr.addColorStop(1, 'rgba(30,0,10,0)'); g.fillStyle = gr; g.fillRect(x - 60, 0, 120, H); }
    g.save(); g.scale(W / MX, H / MY); const X = (x) => x / 512 * MX, Y = (y) => y / 512 * MY;                 // from here on: millimetres. X, Y: from the old picture's places
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { const x = X(((i + (j % 2 ? 0.5 : 0)) * 64 + 16) % 512), y = Y(j * 50 + 22), R = 1.45;      // a dot: a small round of gold thread
      g.fillStyle = 'rgba(26,2,8,0.5)'; g.beginPath(); g.arc(x + 0.25, y + 0.45, R * 1.18, 0, TAU); g.fill(); g.fillStyle = '#b9822e'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.4 * r(); g.strokeStyle = GOLDT[1 + Math.floor(r() * 3)]; g.lineWidth = 0.42; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); } g.fillStyle = '#ffe9ae'; g.beginPath(); g.arc(x - 0.3, y - 0.4, 0.42, 0, TAU); g.fill(); }
    const y0 = 512 - 56; g.fillStyle = '#541426'; g.fillRect(0, Y(y0), MX, Y(56)); g.fillStyle = 'rgba(20,0,6,0.35)'; g.fillRect(0, Y(y0) - 1.2, MX, 1.4);
    const line = (yy) => { const p = []; for (let x = -2; x <= MX + 2; x += 2) p.push([x, yy]); return p; };
    sewn(g, line(Y(y0 + 4)), 2.7, r); sewn(g, line(Y(507)), 2.7, r);
    const vine = (x) => y0 + 28 + 10 * Math.sin((x / 512) * TAU * 4), vp = []; for (let x = -4; x <= 516; x += 2) vp.push([X(x), Y(vine(x))]);
    sewn(g, vp, 1.7, r);
    for (let k = 0; k < 16; k++) { const x = (k + 0.5) * 32, up = k % 2 ? -1 : 1; leafSewn(g, X(x), Y(vine(x) + up * 8), up < 0 ? -1.15 : 1.15, 6.2, 1.9, r); }
    g.restore(); const t = ctex(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t;
  }
  // a woven surface as a normal map, 16 threads each way
  function weaveTexNew(twill) {
    const S = 256, N = 16, c = cvs(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * N, v = y / S * N, iu = Math.floor(u), iv = Math.floor(v), over = twill ? ((iu + iv) % 4) < 2 : (iu + iv) % 2, fu = u - iu - 0.5, fv = v - iv - 0.5; h[y * S + x] = over ? Math.sqrt(Math.max(0, 1 - fu * fu * 3.4)) * (1 - 0.8 * fv * fv) : 0.86 * Math.sqrt(Math.max(0, 1 - fv * fv * 3.4)) * (1 - 0.8 * fu * fu); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const gx = h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S], gy = h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x], nx = -gx * 1.6, ny = gy * 1.6, l = Math.hypot(nx, ny, 1), o = (y * S + x) * 4; d[o] = 127.5 + 127.5 * nx / l; d[o + 1] = 127.5 + 127.5 * ny / l; d[o + 2] = 127.5 + 127.5 / l; d[o + 3] = 255; }
    g.putImageData(im, 0, 0); return ctex(c, 1, 1, false);
  }
  // her hat's brim: the same felt and the same embroidery (brimTexIo), twice as fine, the gold sewn
  function brimTexNew() {
    const W = 4096, H = 512, c = cvs(W, H), g = c.getContext('2d'), t = ctex(c), NT = 10;
    const trim = () => {
      let sd = 611; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, MX = 1850, MY = 205, N = 44, y0 = MY * 0.105, amp = MY * 0.036;
      g.save(); g.scale(W / MX, H / MY); const p = []; for (let x = -4; x <= MX + 4; x += 1.5) p.push([x, y0 + amp * Math.sin((x / MX) * TAU * N)]); sewn(g, p, 1.6, r);
      for (let k = 0; k < N * 2; k++) { const x = (k + 0.5) / (N * 2) * MX, up = k % 2 ? 1 : -1; leafSewn(g, x, y0 + up * amp * 1.9, PI / 2 + up * 0.25, 2.5, 1.25, r); g.fillStyle = '#e6b958'; g.beginPath(); g.arc(x + MX / (N * 8), y0 + up * amp * 0.2, 0.8, 0, TAU); g.fill(); }
      for (let x = 0; x < MX; x += 4.05) sewn(g, [[x, MY * 0.030], [x + 2.3, MY * 0.030]], 0.75, r);
      g.restore();
    };
    g.fillStyle = (BAKED && BAKED.feltCol) || '#481324'; g.fillRect(0, 0, W, H); trim();
    onBaked('felt', (im) => { const tw = W / NT, th = tw; for (let i = 0; i < NT; i++) for (let j = 0; j * th < H; j++) { g.save(); g.translate(i % 2 ? (i + 1) * tw : i * tw, j % 2 ? (j + 1) * th : j * th); g.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); g.drawImage(im, 0, 0, tw, th); g.restore(); } trim(); t.needsUpdate = true; });
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // the ground of her lace: a fine net of six-sided holes with a small flower here and there. White = thread
  function netTexNew() {
    const S = 256, c = cvs(S, S), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.strokeStyle = '#fff'; g.lineWidth = 3.4; const nx = 8, ny = 10, w = S / nx, h = S / ny;
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * w, y = j * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y + h * 0.36); g.lineTo(x + w, y); g.moveTo(x + w / 2, y + h * 0.36); g.lineTo(x + w / 2, y + h); g.stroke(); }
    g.fillStyle = '#fff'; for (const [x, y] of [[64, 64], [192, 192]]) for (let k = 0; k < 6; k++) { g.save(); g.translate(x, y); g.rotate(k / 6 * TAU); g.beginPath(); g.ellipse(17, 0, 13, 6.5, 0, 0, TAU); g.fill(); g.restore(); }
    const t = ctex(c, 1, 1, false); t.anisotropy = 8; return t;
  }
  // her bare leg had one flat colour. The same skin with what skin has: a knee, a shin, a calf, soft uneven warmth, tiny marks. It only multiplies her skin's colour
  function legTexNew() {
    const W = 512, H = 1024, c = cvs(W, H), g = c.getContext('2d'); let sd = 3301; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, legV = (y) => (0.844 - y) / 0.544, V = (y) => H * (1 - legV(y));
    g.fillStyle = '#f4f0ee'; g.fillRect(0, 0, W, H);
    const spot = (x, y, rx, ry, col, a0) => { const a = a0 * 0.42; rx *= 1.25; ry *= 1.15; for (const dx of [-W, 0, W, -2 * W]) { g.save(); g.translate(x + W / 2 + dx, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgba(col, a)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } };
    for (let i = 0; i < 260; i++) spot(r() * W, r() * H, 20 + 60 * r(), 20 + 80 * r(), r() < 0.5 ? '#ffd9cc' : r() < 0.5 ? '#e2b9a4' : '#ffffff', 0.05 + 0.08 * r());
    const mm = H * Math.abs(legV(0.57) - legV(0.56)) / 10;      // a millimetre down the picture
    spot(W * 0.25, H / 2, W * 0.11, H, '#c99c88', 0.26); spot(W * 0.75, H / 2, W * 0.11, H, '#c99c88', 0.26);
    spot(0, V(0.575), W * 0.085, mm * 34, '#fff6f0', 0.6); for (const s of [-1, 1]) spot(s * W * 0.075 + (s < 0 ? W : 0), V(0.572), W * 0.030, mm * 34, '#c08a76', 0.42); spot(0, V(0.538), W * 0.075, mm * 13, '#bd8673', 0.42); spot(0, V(0.575), W * 0.05, mm * 20, '#f2b3a0', 0.24); spot(0, V(0.62), W * 0.08, mm * 14, '#cf9f8c', 0.22);
    spot(0, V(0.40), W * 0.03, mm * 110, '#fff4ec', 0.5); spot(W * 0.5, V(0.565), W * 0.16, mm * 9, '#b98270', 0.4); for (const s of [-1, 1]) spot(W * 0.5 + s * W * 0.07, V(0.57), W * 0.014, mm * 40, '#c08a76', 0.35);
    spot(0, V(0.80), W * 0.10, mm * 120, '#fff4ec', 0.28);
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,60,40,0.05)' : 'rgba(255,255,255,0.07)'; const q = 1 + 1.4 * r(); g.fillRect(r() * W, r() * H, q, q); }
    for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(120,66,44,0.45)'; g.beginPath(); g.arc(r() * W, r() * H, 1.0 + r(), 0, TAU); g.fill(); }
    const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t;
  }
