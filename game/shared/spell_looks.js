// How the thirteen spells look (Dec 21, 2026): the pictures only, drawn at places in the world, for the staged fights
// (fight_spells.js) and for casting in the world (world_spells.js) alike, in every land. No rules here.
// Each look is a small thing of its own with a beginning and an end, stepped by update(dt); those that stay while a spell
// lasts (a flame round a foe, a mark over it, thorns round the witches, Kore's doubles, the moon's gold) are held in
// 'lasting' until told to end. Painted pictures are drawn once on small canvases and shared.
import * as THREE from 'three';
import { makeFox } from './flame_fox.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, UP = V3(0, 1, 0);
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = (a, b, x) => { const t = cl((x - a) / (b - a || 1e-6)); return t * t * (3 - 2 * t); }, rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const HUE = { moon: [0.72, 0.84, 1.0], silver: [0.9, 0.95, 1.0], leaf: [0.55, 1.0, 0.45], heal: [0.6, 1.0, 0.75], gold: [1.0, 0.78, 0.32], honey: [1.0, 0.66, 0.16], ember: [1.0, 0.5, 0.16], fox: [0.35, 0.9, 1.0], violet: [0.78, 0.42, 1.0], pink: [1.0, 0.42, 0.85], wind: [0.75, 1.0, 0.95], sand: [1.0, 0.85, 0.58], glass: [0.7, 1.0, 0.95] };
const hex = a => new THREE.Color(a[0], a[1], a[2]);

// ---------------------------------------------------------------- the painted pictures
const PICS = {};
function pic(name, size, draw) {
  if (PICS[name]) return PICS[name];
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (PICS[name] = t);
}
const glow = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([k, c]) => q.addColorStop(k, c)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const T = {
  dot: () => pic('dot', 64, g => glow(g, 32, 32, 32, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']])),
  // Coven's crescent for a moon blade: a disc less a disc
  crescent: () => pic('crescent', 128, g => { const m = document.createElement('canvas'); m.width = m.height = 128; const a = m.getContext('2d'); a.fillStyle = '#fff'; a.beginPath(); a.arc(64, 64, 46, 0, TAU); a.fill(); a.globalCompositeOperation = 'destination-out'; a.beginPath(); a.arc(84, 50, 40, 0, TAU); a.fill(); g.shadowColor = '#cfe0ff'; g.shadowBlur = 8; g.drawImage(m, 0, 0); }),
  spark: () => pic('spark', 64, g => { glow(g, 32, 32, 18, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 30, a = i * TAU / 8; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }),
  ring: () => pic('ring', 256, g => { g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 14; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 108, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 94, 0, TAU); g.stroke(); }),
  // a full moon with its seas
  moon: () => pic('moon', 256, g => { glow(g, 128, 128, 128, [[0, 'rgba(255,226,150,.0)'], [0.72, 'rgba(255,206,110,.42)'], [1, 'rgba(255,170,60,0)']]); g.save(); g.beginPath(); g.arc(128, 128, 88, 0, TAU); g.clip(); glow(g, 104, 96, 150, [[0, '#fff3c8'], [0.55, '#ffd580'], [1, '#e0953c']]); g.fillStyle = 'rgba(176,108,40,.32)'; for (const [x, y, r] of [[96, 100, 22], [128, 84, 15], [150, 118, 26], [112, 146, 18], [166, 160, 13], [84, 138, 9], [140, 172, 11]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, x, 0, TAU); g.fill(); } g.restore(); }),
  // Hollowmark: a jester's eye in a broken ring, with four bells
  mark: () => pic('mark', 256, g => { g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 12; g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 104, i * TAU / 4 + 0.2, (i + 1) * TAU / 4 - 0.2); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4; g.save(); g.rotate(a); g.beginPath(); g.moveTo(104, -13); g.lineTo(122, 0); g.lineTo(104, 13); g.lineTo(90, 0); g.fill(); g.restore(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(-66, 0); g.quadraticCurveTo(0, -58, 66, 0); g.quadraticCurveTo(0, 58, -66, 0); g.stroke(); g.beginPath(); g.moveTo(0, -30); g.lineTo(13, 0); g.lineTo(0, 30); g.lineTo(-13, 0); g.fill(); for (const x of [-34, 34]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x * 0.92, 74); g.stroke(); } }),
  // Foxfire: a running fox drawn in flame
  hole: () => pic('hole', 128, g => glow(g, 64, 64, 64, [[0, 'rgba(4,0,10,1)'], [0.72, 'rgba(10,0,24,1)'], [0.86, 'rgba(40,4,70,.55)'], [1, 'rgba(40,4,70,0)']])),
  streak: () => pic('streak', 128, g => { for (let i = 0; i < 26; i++) { const y = Math.random() * 128, w = 30 + Math.random() * 98, x = Math.random() * 128, q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${0.25 + Math.random() * 0.6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; for (const s of [-128, 0, 128]) g.fillRect(x - w / 2 + s, y, w, 1.5 + Math.random() * 3); } }),
  beam: () => pic('beam', 128, g => { const im = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 63.5, k = Math.pow(1 - Math.abs(u), 1.6) * (0.75 + 0.25 * Math.sin(x * 0.7)) * cl(y / 40) * 255; im.data.set([255, 255, 255, k], (y * 128 + x) * 4); } g.putImageData(im, 0, 0); }),
  fold: () => pic('fold', 256, g => { const q = g.createLinearGradient(0, 0, 256, 0); for (let i = 0; i <= 16; i++) { const k = i % 2; q.addColorStop(i / 16, k ? '#ff9cf0' : '#4a0d78'); } g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd27a'; g.fillRect(0, 236, 256, 8); for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(8 + i * 16, 248, 5, 0, TAU); g.fill(); } }),
  // a tongue of fire: deep orange outside, gold within, nearly white at its foot
  flame: () => pic('flame', 128, g => { g.translate(64, 126); for (const [w, h, c0, c1, b] of [[40, 120, 'rgba(255,84,10,.95)', 'rgba(230,30,0,0)', 9], [27, 90, 'rgba(255,168,40,1)', 'rgba(255,90,10,.1)', 6], [14, 54, 'rgba(255,246,206,1)', 'rgba(255,190,70,.1)', 5]]) { const q = g.createLinearGradient(0, 0, 0, -h); q.addColorStop(0, c0); q.addColorStop(0.45, c0); q.addColorStop(1, c1); g.fillStyle = q; g.shadowColor = c0; g.shadowBlur = b; g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(-w * 1.5, -6, -w, -h * 0.5, w * 0.16, -h * 0.97); g.bezierCurveTo(w * 0.1, -h * 0.62, w * 1.45, -h * 0.4, 0, -4); g.fill(); } }),
  petal: () => pic('petal', 128, g => { g.translate(64, 64); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); const q = g.createLinearGradient(0, 0, 0, -58); q.addColorStop(0, '#fff6cf'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(1, 'rgba(210,225,255,.85)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24, -30, 0, -60); g.quadraticCurveTo(-24, -30, 0, 0); g.fill(); g.restore(); } glow(g, 0, 0, 14, [[0, '#ffe27a'], [1, 'rgba(255,210,90,0)']]); }),
};
const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

// ---------------------------------------------------------------- one briar: a bent, tapering stem with thorns (made once, drawn many times)
let BRIAR = null;
function briarGeo() {
  if (BRIAR) return BRIAR;
  const pos = [], nor = [], col = [], push = (p, n, k) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(0.075 + 0.20 * k, 0.055 + 0.075 * k, 0.06 + 0.17 * k); };
  const curve = new THREE.CatmullRomCurve3([V3(0, -0.15, 0), V3(0.10, 0.25, 0.04), V3(-0.05, 0.58, 0.10), V3(0.16, 0.86, 0.02), V3(0.42, 1.02, -0.06)]), N = 22, S = 6, F = curve.computeFrenetFrames(N, false), rows = [];
  for (let i = 0; i <= N; i++) { const u = i / N, c = curve.getPointAt(u), r = 0.062 * Math.pow(1 - u, 0.75) + 0.004, row = []; for (let j = 0; j <= S; j++) { const a = j / S * TAU, n = F.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); row.push([c.clone().addScaledVector(n, r), n, u]); } rows.push(row); }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i, j + 1], [i + 1, j], [i + 1, j + 1]]) push(...rows[a][b]);
  for (let k = 0; k < 13; k++) { const u = 0.1 + k * 0.066, c = curve.getPointAt(u), i = Math.round(u * N), a = k * 2.4, n = F.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)), t = F.tangents[i], s = n.clone().cross(t).normalize(), w = 0.022 * (1.2 - u), tip = c.clone().addScaledVector(n, 0.15 * (1.15 - u * 0.6)).addScaledVector(t, 0.05);
    const b = [c.clone().addScaledVector(s, w), c.clone().addScaledVector(t, w * 1.6), c.clone().addScaledVector(s, -w), c.clone().addScaledVector(t, -w * 1.6)]; for (let q = 0; q < 4; q++) { const m = b[q].clone().sub(c).normalize().lerp(n, 0.4); push(b[q], m, 0.2); push(b[(q + 1) % 4], m, 0.2); push(tip, n, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return (BRIAR = g);
}
let SHARD = null; const shardGeo = () => SHARD || (SHARD = new THREE.ConeGeometry(0.05, 0.3, 3, 1).toNonIndexed());
const SHARED = new Set();

// (the spells are seen close: a spark is a spark, not a ball)
const small = s => (s > 0.12 ? 0.12 + (s - 0.12) * 0.25 : s);
export class SpellLooks {
  // o: { scene, parts (Eleven Altars' Particles), ground(x, z) → height, chime(hz, seconds, loud)? }
  constructor(o) { this.o = o; this.list = []; this.lasting = {}; }
  // ---------------------------------------------------------------- the small machinery
  start(len, step, end) { const f = { t: 0, len, step, end, objs: [] }; this.list.push(f); return f; }
  put(f, obj) { obj.frustumCulled = false; obj.traverse(q => { q.frustumCulled = false; }); this.o.scene.add(obj); f.objs.push(obj); return obj; }
  drop(f) { for (const q of f.objs) { this.o.scene.remove(q); q.traverse(m => { if (m.geometry && m.geometry !== BRIAR && m.geometry !== SHARD && !m.isSprite && !SHARED.has(m.geometry) && !m.userData.keep) m.geometry.dispose(); for (const k of m.material ? [].concat(m.material) : []) k.dispose(); if (m.isInstancedMesh) m.dispose(); }); } f.objs.length = 0; if (f.end) f.end(); f.over = true; }
  update(dt) { for (const f of this.list.slice()) { f.t += dt; f.step && f.step(f.t, dt, f); if (f.t >= f.len || f.stop) { this.list.splice(this.list.indexOf(f), 1); this.drop(f); } } }
  clear() { for (const f of this.list) this.drop(f); this.list = []; this.lasting = {}; }
  stay(key, f) { this.leave(key); f.len = 1e9; this.lasting[key] = f; return f; }
  leave(key) { const f = this.lasting[key]; if (f) { f.leaving = f.leaving || f.t; delete this.lasting[key]; } }
  // how much of a lasting look shows: it grows in over 'a' seconds and, once told to leave, fades over 'b' and ends
  shown(f, t, a = 0.4, b = 0.5) { const k = sm(0, a, t) * (f.leaving == null ? 1 : 1 - sm(0, b, t - f.leaving)); if (f.leaving != null && t - f.leaving >= b) f.stop = true; return k; }
  sprite(f, tex, color, size, o = {}) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: hex(color), ...add, ...(o.normal ? { blending: THREE.NormalBlending } : {}), depthTest: o.onTop ? false : true })); s.scale.setScalar(size); s.renderOrder = o.order || 7; if (this.gilded() && !o.normal) s.add(this.edge(s, tex, o)); return this.put(f, s); }
  // Honeysuckle's gift (Dec 22, 2026): once her tower has been visited every spell wears a gold edge: a gold twin a little
  // larger behind each blade, spark and card, a gold rim round each ring of light, and gold among the motes
  gilded() { return !!(this.o.gold && this.o.gold()); }
  edge(s, tex, o = {}) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: hex(HUE.honey), ...add, depthTest: !o.onTop })); g.scale.setScalar(1.42); g.renderOrder = (o.order || 7) - 0.5; g.frustumCulled = false;
    g.onBeforeRender = () => { g.material.rotation = s.material.rotation; g.material.opacity = 0.85 * s.material.opacity; }; return g; }
  emit(p, v, c, size, life, drag = 1) { if (this.gilded() && Math.random() < 0.3) c = HUE.honey; this.o.parts.emit(p.x, p.y, p.z, v.x, v.y, v.z, c, small(size), life, drag); }
  burst(p, c, n, sp, size = 0.4, life = 0.8) { this.o.parts.burst(p, c, n, sp, small(size), life); }
  ring(p, c, n, r, sp, size = 0.5, life = 0.9) { this.o.parts.ring(p, c, n, r, sp, small(size), life); }
  chime(...a) { if (this.o.chime) this.o.chime(...a); }
  floor(p) { return V3(p.x, this.o.ground(p.x, p.z), p.z); }
  // a flat ring of light on the ground, opening or closing
  halo(p, c, r0, r1, len, op = 0.8, tex = T.ring(), rim = true) { if (rim && this.gilded()) this.halo(p.clone().add(V3(0, 0.015, 0)), HUE.honey, r0 * 1.12, r1 * 1.12, len, op * 0.7, tex, false); const f = this.start(len, t => { const k = t / len; m.scale.setScalar(r0 + (r1 - r0) * (1 - (1 - k) * (1 - k))); m.material.opacity = op * (1 - k) * cl(t * 8); }), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, color: hex(c), ...add, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.copy(p).y += 0.06; m.renderOrder = 6; this.put(f, m); return f; }
  // a shaft of light standing on the ground
  // (a round, soft column: brightest where one looks through its middle, gone at its edges, its top and just above the ground,
  // so it never cuts a hard line across a witch or the grass; its near side is faint, so a witch inside it stays plain to see)
  shaft(p, c, r, h, len, op = 0.7) {
    const geo = new THREE.CylinderGeometry(r, r * 0.82, h, 28, 1, true); geo.translate(0, h / 2, 0);
    const mat = new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: { col: { value: hex(c) }, op: { value: 0 }, t: { value: 0 }, h: { value: h } },
      vertexShader: 'varying vec3 vN, vV; varying vec2 vU; varying float vY; void main() { vU = uv; vY = position.y; vN = normalMatrix * normal; vec4 q = modelViewMatrix * vec4(position, 1.0); vV = -q.xyz; gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform vec3 col; uniform float op, t, h; varying vec3 vN, vV; varying vec2 vU; varying float vY; void main() { vec3 n = normalize(vN), v = normalize(vV); float f = abs(dot(n.xz, normalize(v.xz + 1e-5))); float s = 0.72 + 0.16 * sin(vU.x * 88.0 + t * 1.3) + 0.12 * sin(vU.x * 151.0 - t * 2.1); float y = smoothstep(0.0, 0.7, vY) * (1.0 - smoothstep(h * 0.35, h, vY)); gl_FragColor = vec4(col * f * f * f * s * y * op * (gl_FrontFacing ? 0.10 : 0.42), 1.0); }' });
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 7; m.position.copy(p);
    const f = this.start(len, t => { const k = t / len, w = 0.6 + 0.4 * sm(0, 0.3, k); mat.uniforms.op.value = op * sm(0, 0.12, k) * (1 - sm(0.55, 1, k)); mat.uniforms.t.value = t; m.scale.set(w, 1, w); }); this.put(f, m); return f; }

  // ---------------------------------------------------------------- Crescent Blades: n moon blades rise round her, then fly one by one
  // at: [() => point], a place for each foe; every foe gets all n
  blades(from, at, { n = 3, launch = 0.8, gap = 0.13, fly = 0.34, size = 0.5, big = 1 } = {}) {
    const L = [], per = at.length; for (let i = 0; i < n * per; i++) L.push({ a: i / (n * per) * TAU, i: Math.floor(i / per), to: at[i % per], fly: 0 });
    const f = this.start(launch + (n - 1) * gap + fly + 0.1, (t, dt) => {
      const c = from();
      for (const b of L) {
        const t0 = launch + b.i * gap; b.a += dt * 3.4;
        if (t < t0) { const k = cl(t / 0.3); b.s.position.set(c.x + Math.cos(b.a) * 0.8, c.y + 0.2 + Math.sin(b.a * 2) * 0.09, c.z + Math.sin(b.a) * 0.66); b.s.scale.setScalar(size * k * (per > 1 ? 0.8 : 1)); b.s.material.rotation += dt * 10; if (Math.random() < 0.5) this.emit(b.s.position, V3(0, 0.2, 0), HUE.moon, 0.16, 0.3, 4); continue; }
        if (!b.from) { b.from = b.s.position.clone(); b.side = (b.i % 2 ? 1 : -1) * rnd(0.5, 1.3); this.chime(1046 + rnd(200), 0.4, 0.02); }
        const u = cl((t - t0) / fly); if (b.done) continue; const p = b.from.clone().lerp(b.to(), u * u * 0.4 + u * 0.6), across = b.to().sub(b.from).cross(UP).normalize(); p.addScaledVector(across, Math.sin(u * Math.PI) * b.side); p.y += Math.sin(u * Math.PI) * 0.5;
        b.s.position.copy(p); b.s.scale.setScalar(size * (1.35 + (big - 1) * 1.35 * u)); b.s.material.rotation += dt * 24; for (let k = 0; k < 2; k++) this.emit(p, V3(0, 0.25, 0), HUE.moon, 0.2, 0.32, 4);
        if (u >= 1) { b.done = true; b.s.visible = false; this.burst(p, HUE.silver, 20, 3.2, 0.3, 0.5); }
      }
    });
    for (const b of L) b.s = this.sprite(f, T.crescent(), [0.72, 0.8, 0.95], 0.001);
    return f;
  }
  // ---------------------------------------------------------------- Thornwake: briars burst out of the ground round a foe and close on it
  briars(p, { r = 1, tall = 1.6, n = 11, stay = 2.2, ring = 1 } = {}) {
    const at = this.floor(p), m = new THREE.InstancedMesh(briarGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x1a0a1c, emissiveIntensity: 0.5, side: THREE.DoubleSide }), n * ring), Q = new THREE.Quaternion(), Mx = new THREE.Matrix4(), E = new THREE.Euler(), S = V3(), P = V3();
    const B = Array.from({ length: n * ring }, (_, i) => { const o = Math.floor(i / n), a = i / n * TAU + o * 0.3 + rnd(-0.12, 0.12), d = r * (1 + o * 0.42); return { a, x: at.x + Math.cos(a) * d, z: at.z + Math.sin(a) * d, s: tall * rnd(0.8, 1.15) * (1 - o * 0.3), late: rnd(0.16) + o * 0.08, lean: rnd(0.15, 0.4) }; });
    for (const b of B) b.y = this.o.ground(b.x, b.z);
    const f = this.start(stay + 0.7, t => { B.forEach((b, i) => { const up = sm(0, 0.26, t - b.late), out = 1 - sm(stay, stay + 0.6, t), k = Math.max(0.001, up * out), sway = Math.sin(t * 5 + i) * 0.03; E.set(0, -b.a + Math.PI, b.lean * up + sway, 'YXZ'); Q.setFromEuler(E); S.set(b.s * (0.4 + 0.6 * k), b.s * k * (1 + 0.18 * Math.sin(cl(t - b.late, 0, 0.5) * 9)), b.s * (0.4 + 0.6 * k)); m.setMatrixAt(i, Mx.compose(P.set(b.x, b.y, b.z), Q, S)); }); m.instanceMatrix.needsUpdate = true; });
    this.put(f, m); this.ring(at.clone().add(V3(0, 0.2, 0)), [0.5, 0.36, 0.26], 46, r * 0.6, 4, 0.4, 0.7); for (let k = 0; k < 40; k++) { const a = rnd(TAU); this.emit(V3(at.x + Math.cos(a) * r, at.y + 0.1, at.z + Math.sin(a) * r), V3(Math.cos(a) * 1.5, rnd(2, 5), Math.sin(a) * 1.5), Math.random() < 0.4 ? HUE.violet : HUE.leaf, 0.2, 0.9, 1.5); }
    this.chime(196, 0.9, 0.05); return f;
  }
  // ---------------------------------------------------------------- Lunar Mend: a moonbeam on each witch; the garden's flowers open at their feet
  mend(at, step) {
    for (const p of at) {
      this.shaft(this.floor(p), step >= 3 ? [0.8, 0.95, 1] : HUE.heal, 0.7 + step * 0.14, 6, 1.5 + step * 0.15, 0.3 + step * 0.07); this.halo(this.floor(p), HUE.heal, 0.3, 1.2 + step * 0.3, 1.2, 0.8);
      for (let k = 0; k < 18 + step * 14; k++) { const a = rnd(TAU), r = rnd(0.2, 0.9); this.emit(V3(p.x + Math.cos(a) * r, p.y + rnd(2.2), p.z + Math.sin(a) * r), V3(0, rnd(0.5, 1.7), 0), Math.random() < 0.5 ? HUE.heal : HUE.silver, 0.17, 1.5, 0.6); }
      if (step >= 4) this.garden(p);
    }
    this.chime(523, 1.6, 0.05); if (step > 1) this.chime(784, 1.8, 0.035);
  }
  garden(p, n = 14) {
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: T.petal(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, color: 0xdfe8ff }), n), Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const B = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rnd(0.3), r = rnd(0.7, 1.5), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; return { x, z, y: this.o.ground(x, z) + rnd(0.10, 0.24), a, s: rnd(0.24, 0.42), late: rnd(0.5) }; });
    const f = this.start(3.4, t => { B.forEach((b, i) => { const k = Math.max(0.001, sm(0, 0.5, t - b.late) * (1 - sm(2.6, 3.3, t))); E.set(Math.sin(b.a) * 0.35, b.a + t * 0.2, -Math.cos(b.a) * 0.35); m.setMatrixAt(i, Mx.compose(V3(b.x, b.y, b.z), Q.setFromEuler(E), V3(b.s * k, b.s * k, b.s * k))); }); m.instanceMatrix.needsUpdate = true; if (Math.random() < 0.5) { const b = B[Math.floor(rnd(n))]; this.emit(V3(b.x, b.y + 0.1, b.z), V3(0, 0.5, 0), HUE.gold, 0.1, 1.2, 0.4); } });
    this.put(f, m); return f;
  }
  // ---------------------------------------------------------------- Bramble Cradle: thorns turning low round each witch while it lasts
  cradle(at, step) {
    this.leave('cradle'); const N = 9, m = new THREE.InstancedMesh(briarGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: step >= 3 ? 0x1c4a30 : 0x24103a, emissiveIntensity: 0.6, side: THREE.DoubleSide }), N * at.length), Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const f = this.start(1, (t) => { const k = this.shown(f, t, 0.6, 0.6); at.forEach((w, j) => { const c = w(), y = this.o.ground(c.x, c.z); for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.35, r = 0.78 + 0.03 * Math.sin(t * 2 + i); E.set(0, -a + Math.PI / 2, -1.12, 'YXZ'); const s = Math.max(0.001, (0.62 + step * 0.06) * k); m.setMatrixAt(j * N + i, Mx.compose(V3(c.x + Math.cos(a) * r, Math.max(y, c.y - 0.2) + 0.06, c.z + Math.sin(a) * r), Q.setFromEuler(E), V3(s, s, s))); } if (Math.random() < 0.12 * k) { const a = rnd(TAU); this.emit(V3(c.x + Math.cos(a) * 0.8, y + rnd(0.7), c.z + Math.sin(a) * 0.8), V3(0, 0.4, 0), step >= 3 ? HUE.glass : HUE.leaf, 0.12, 0.9, 0.5); } }); m.instanceMatrix.needsUpdate = true; });
    this.put(f, m); return this.stay('cradle', f);
  }
  // ---------------------------------------------------------------- her Blade, sharper: a crescent of light left in the air where it cut
  slash(p, going, who, step, big = 1) {
    const c = who === 'io' ? (step >= 4 ? HUE.ember : step === 3 ? HUE.silver : HUE.moon) : (step >= 4 ? HUE.gold : HUE.pink), n = Math.min(3, step - 1), S = [];
    const f = this.start(0.55 + n * 0.09, t => S.forEach((s, i) => { const u = cl((t - i * 0.09) / 0.42); s.scale.setScalar((0.6 + 1.9 * u) * big); s.material.opacity = u <= 0 ? 0 : (1 - u) * 0.95; s.material.rotation = (i % 2 ? 2.4 : -0.6) + u * 0.9; s.position.copy(p).addScaledVector(going, 0.2 * u); }));
    for (let i = 0; i < n; i++) S.push(this.sprite(f, T.crescent(), c, 0.001)); this.burst(p, c, 24 + step * 8, 5, 0.3, 0.6); return f;
  }
  // ---------------------------------------------------------------- Harvest Moon: a low gold moon rises beyond the field and pours into Kore; small moons circle her, one for each blow left
  harvestMoon(sky, kore, len = 3.2) {
    const f = this.start(len, t => { const u = sm(0, 0.9, t), out = 1 - sm(len - 0.8, len, t); m.position.copy(sky).y += -3.4 + 5.2 * u; m.material.opacity = u * out; m.scale.setScalar(7.6); if (t > 0.7 && t < len - 0.9) for (let k = 0; k < 3; k++) { const from = m.position.clone().add(V3(rnd(-2, 2), rnd(-2, 2), 0)), to = kore().add(V3(0, 1.2, 0)); this.emit(from, to.sub(from).multiplyScalar(1.25), HUE.gold, 0.28, 0.8, 0); } }), m = this.sprite(f, T.moon(), [1, 0.92, 0.7], 7, { normal: true, order: 5 });
    this.chime(262, 2.4, 0.05); this.chime(392, 2.2, 0.04); return f;
  }
  moons(kore, left) {
    this.leave('moons'); const f = this.start(1, t => { const k = this.shown(f, t), c = kore(); L.forEach((s, i) => { const a = t * 1.5 + i / L.length * TAU, on = i < left(); s.position.set(c.x + Math.cos(a) * 0.72, c.y + 1.25 + Math.sin(t * 2 + i) * 0.06, c.z + Math.sin(a) * 0.72); s.scale.setScalar(0.34 * k * (on ? 1 : 0.001)); }); if (Math.random() < 0.3 * k) this.emit(V3(c.x + rnd(-0.5, 0.5), c.y + rnd(0.2, 1.6), c.z + rnd(-0.5, 0.5)), V3(0, 0.5, 0), HUE.gold, 0.12, 0.8, 0.5); }), L = Array.from({ length: left() }, () => this.sprite(f, T.moon(), [1, 0.9, 0.62], 0.3, { normal: true }));
    return this.stay('moons', f);
  }
  // ---------------------------------------------------------------- Jest Sparks: a fan of mocking stars that jink on their way
  sparks(from, to, { n = 3, launch = 0.45, gap = 0.08, fly = 0.36, big = 1 } = {}) {
    const C = [HUE.pink, HUE.violet, HUE.gold], L = Array.from({ length: n }, (_, i) => ({ i, k: n > 1 ? i / (n - 1) - 0.5 : 0 }));
    const f = this.start(launch + n * gap + fly + 0.1, (t, dt) => { for (const b of L) { const t0 = launch + b.i * gap, u = cl((t - t0) / fly); if (b.done) continue; const a = from(), q = to(), across = q.clone().sub(a).cross(UP).normalize(); if (t < t0) { const k = sm(0, 0.35, t); b.s.position.copy(a).addScaledVector(across, b.k * 1.3 * k); b.s.position.y += 0.15 + (0.25 - b.k * b.k) * 1.6 * k; b.s.scale.setScalar(0.34 * k); b.s.material.rotation += dt * 6; continue; }
      const p = a.clone().addScaledVector(across, b.k * 1.3).lerp(q, u); p.y += 0.15 + (0.25 - b.k * b.k) * 1.6 * (1 - u); p.addScaledVector(across, Math.sin(u * TAU * 1.5 + b.i) * 0.3 * (1 - u)); b.s.position.copy(p); b.s.scale.setScalar(0.46 * (1 + (big - 1) * u)); b.s.material.rotation += dt * 14; for (let k = 0; k < 2; k++) this.emit(p, V3(rnd(-0.6, 0.6), rnd(-0.2, 0.7), rnd(-0.6, 0.6)), C[(b.i + k) % 3], 0.16, 0.4, 2);
      if (u >= 1) { b.done = true; b.s.visible = false; this.burst(p, C[b.i % 3], Math.round(22 * big), 4 * big, 0.26 * big, 0.6); this.chime(1318 + b.i * 90, 0.25, 0.015); } } });
    for (const b of L) b.s = this.sprite(f, T.spark(), C[b.i % 3], 0.001); return f;
  }
  // ---------------------------------------------------------------- Gale Knot: a knot of wind ties itself round a foe and pulls tight; Squall: over them all, with rain; Glasswind: full of glass
  galeKnot(from, at, { step = 1, hit = 1.2, size = 1.1 } = {}) {
    const mid = at.reduce((a, q) => a.add(q()), V3()).multiplyScalar(1 / at.length), wide = at.length > 1 || step > 1, R = wide ? Math.max(size * 1.35, ...at.map(q => Math.hypot(q().x - mid.x, q().z - mid.z) + size)) : size, col = step >= 3 ? HUE.sand : HUE.wind, tex = T.streak().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 1); tex.needsUpdate = true;
    const g = new THREE.Group(), mats = [], K = []; for (let i = 0; i < 3; i++) { const mat = new THREE.MeshBasicMaterial({ map: tex, color: hex(i === 1 && step < 3 ? HUE.silver : col), ...add, side: THREE.DoubleSide }), k = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62 + i * 0.12, 0.10 + i * 0.03, 110, 6, 2 + (i % 2), 3 + (i % 2)), mat); k.renderOrder = 7; g.add(k); K.push(k); mats.push(mat); }
    const shards = step >= 3 ? new THREE.InstancedMesh(shardGeo(), new THREE.MeshBasicMaterial({ color: 0xbffff0, ...add }), 70) : null, SH = Array.from({ length: 70 }, () => ({ a: rnd(TAU), y: rnd(-0.9, 1.1), r: rnd(0.5, 1.15), w: rnd(5, 9), q: rnd(9) })), Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const f = this.start(hit + 0.9, (t, dt) => {
      const go = sm(0, hit * 0.72, t), c = from().lerp(mid, go); c.y += Math.sin(go * Math.PI) * 0.8; g.position.copy(c); const tight = sm(hit - 0.22, hit, t), out = sm(hit, hit + 0.7, t), s0 = Math.min(0.42, 0.35 * R), s = (s0 + (R - s0) * go) * (1 - 0.35 * tight + 1.0 * out); g.scale.set(s, s * (wide ? 0.75 : 1), s); tex.offset.x -= dt * 3.5;
      K.forEach((k, i) => { k.rotation.y += dt * (5 + i * 2) * (i % 2 ? -1 : 1); k.rotation.x = Math.sin(t * 2 + i * 2) * 0.5 + (wide ? Math.PI / 2 : 0); mats[i].opacity = 0.75 * cl(t * 5) * (1 - out); });
      if (shards) { SH.forEach((b, i) => { b.a += dt * b.w; const rr = b.r * R * (0.4 + 0.6 * go) * (1 + out); E.set(b.a * 2 + b.q, b.a, b.q); Mx.compose(V3(c.x + Math.cos(b.a) * rr, c.y + b.y * R * 0.7, c.z + Math.sin(b.a) * rr), Q.setFromEuler(E), V3(1, 1, 1).multiplyScalar((1 - out) * cl(t * 3))); shards.setMatrixAt(i, Mx); }); shards.instanceMatrix.needsUpdate = true; }
      for (let k = 0; k < (wide ? 7 : 3); k++) { const a = rnd(TAU), r = R * rnd(0.5, 1.3), y = this.o.ground(c.x, c.z); this.emit(V3(c.x + Math.cos(a) * r, y + rnd(0.1, 1.8), c.z + Math.sin(a) * r), V3(-Math.sin(a) * 6, rnd(0.2, 1.6), Math.cos(a) * 6), Math.random() < 0.4 ? HUE.silver : col, step >= 3 ? 0.13 : 0.18, 0.5, 1.4); }
      if (step === 2) for (let k = 0; k < 8; k++) this.emit(V3(mid.x + rnd(-R, R) * 1.4, mid.y + rnd(2, 5), mid.z + rnd(-R, R) * 1.4), V3(2, -11, 1), HUE.moon, 0.09, 0.45, 0);
      if (!f.hit && t >= hit) { f.hit = true; for (const q of at) { const p = q(); this.burst(p, col, 34, 7, 0.32, 0.7); this.halo(this.floor(p), col, 0.4, size * 2.2, 0.7, 0.9); } this.chime(step >= 3 ? 1568 : 330, 0.7, 0.04); }
    }, () => tex.dispose());
    this.put(f, g); if (shards) this.put(f, shards); this.chime(220, 1.2, 0.03); return f;
  }
  // ---------------------------------------------------------------- Mirage: laughing doubles of Kore, see-through, moving as she moves, one for each blow that will miss
  // model: her coven model (meshes on a skeleton); side: a unit vector beside her; ahead: toward the foes
  doubles(w, side, ahead, left, c0) {      // w: her whole figure (coven_chars.js makeWitch): coven.root, and fx, where her cape and skirts hang
    const model = w.coven.root;
    this.leave('doubles'); const n = left(), G = [];
    const f = this.start(1, t => { const k = this.shown(f, t, 0.5, 0.35); G.forEach((d, i) => { const gone = i >= left(); d.k += ((gone ? 0 : 1) - d.k) * 0.12; const s = i % 2 ? -1 : 1, u = sm(0, 0.6, t); d.off.value.copy(side).multiplyScalar(s * (0.95 + 0.06 * Math.sin(t * 1.7 + i)) * u).addScaledVector(ahead, 0.55 * u); d.op.value = 0.78 * k * d.k * (0.85 + 0.15 * Math.sin(t * 9 + i * 2)); for (const m of d.ms) m.visible = d.op.value > 0.02; }); if (Math.random() < 0.25 * k) { const d = G[Math.floor(rnd(G.length))]; if (d.k > 0.5) this.emit(c0().add(d.off.value).add(V3(rnd(-0.4, 0.4), rnd(0.2, 1.8), rnd(-0.4, 0.4))), V3(0, 0.6, 0), HUE.pink, 0.12, 0.7, 0.5); } },
      () => { for (const d of G) for (const m of d.ms) { m.parent && m.parent.remove(m); m.material.dispose(); } });
    // what makes a double her: her clothes, cap, hair and veil, with their own cloth pictures. Left out: hands, face (behind the veil), nails, laces, eyelets
    const src = [], few = /^(hand|face|nail|lace|eyelet|stitch|aglet|pearl|gem|bellslit)$/; model.traverse(o => { if (o.isSkinnedMesh && o.visible && !o.userData.double && !few.test(o.name)) src.push(o); });
    if (w.fx) w.fx.traverse(o => { const own = [].concat(o.material)[0]; if (!o.isMesh || !o.visible || o.userData.double || !own || !own.map || own.isMeshBasicMaterial) return; for (let q = o.parent; q && q !== w.fx.parent; q = q.parent) if (!q.visible) return; if (/^face-veil/.test(o.name) ? /-out$/.test(o.name) : !own.transparent) src.push(o); });
    for (let i = 0; i < n; i++) {
      const d = { off: { value: V3() }, op: { value: 0 }, k: 1, ms: [] };
      for (const o of src) {
        const own = [].concat(o.material)[0], mat = own.clone(), tint = i % 2 ? 'vec3(0.62, 0.30, 1.0)' : 'vec3(1.0, 0.34, 0.80)';      // her own cloth, lit as she is, with a colour over it
        mat.transparent = true; mat.depthWrite = true; const first = own.onBeforeCompile;
        mat.onBeforeCompile = function (sh, r) {
          if (first) first.call(this, sh, r); sh.uniforms.uOff = d.off; sh.uniforms.uOp = d.op;
          sh.vertexShader = 'uniform vec3 uOff; varying vec3 vSee;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz += (viewMatrix * vec4(uOff, 0.0)).xyz; gl_Position = projectionMatrix * mvPosition; vSee = -mvPosition.xyz;');
          sh.fragmentShader = 'uniform float uOp; varying vec3 vSee;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'vec3 dd = normalize(cross(dFdx(vSee), dFdy(vSee))); float fr = 1.0 - abs(dot(dd, normalize(vSee))); outgoingLight = outgoingLight * mix(vec3(1.0), ' + tint + ' * 1.5, 0.6) + ' + tint + ' * (0.05 + 0.30 * fr * fr); diffuseColor.a *= uOp;\n#include <opaque_fragment>');
        };
        const key = own.customProgramCacheKey ? own.customProgramCacheKey() : ''; mat.customProgramCacheKey = () => key + 'double' + (i % 2) + (first ? first.toString().length : 0); let m;
        if (o.isSkinnedMesh) { m = new THREE.SkinnedMesh(o.geometry, mat); m.bindMode = o.bindMode; m.bind(o.skeleton, o.bindMatrix); } else m = new THREE.Mesh(o.geometry, mat);
        m.morphTargetInfluences = o.morphTargetInfluences; m.userData.double = true; m.userData.keep = true; m.frustumCulled = false; m.renderOrder = o.isSkinnedMesh ? 5 : 4; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); (o.parent || model).add(m); d.ms.push(m);
      }
      G.push(d);
    }
    this.burst(c0().add(V3(0, 1.1, 0)), HUE.pink, 40, 4, 0.3, 0.8); this.chime(988, 0.5, 0.03); this.chime(1244, 0.6, 0.03); return this.stay('doubles', f);
  }
  popDouble(c0) { this.burst(c0.clone().add(V3(0, 1.2, 0)), HUE.pink, 34, 5, 0.3, 0.7); this.burst(c0.clone().add(V3(0, 1.4, 0)), HUE.gold, 16, 4, 0.22, 0.8); }
  // ---------------------------------------------------------------- Foxfire Lure: a fox of flame runs to the foe and circles it while it burns
  foxRun(from, to, { hit = 1.1, start = 0.35, big = 1 } = {}) {
    const leap = Math.min(0.26, (hit - start) * 0.4), fox = makeFox(), f = this.start(hit + 0.12, (t, dt) => {
      const u = cl((t - start) / (hit - start)), a = this.floor(from()), aim = to(), b = this.floor(aim), way = b.clone().sub(a).normalize(), across = way.clone().cross(UP), p = a.clone().addScaledVector(way, 0.5).lerp(b, u); p.addScaledVector(across, Math.sin(u * Math.PI * 1.6) * 0.55 * (1 - u)); p.y = this.o.ground(p.x, p.z) + 0.02;
      const j = cl((t - hit + leap) / leap); p.y += Math.sin(j * Math.PI * 0.5) * Math.max(0.3, (aim.y - b.y) * 0.8);      // (the last of its run is a leap)
      const going = f.last ? p.clone().sub(f.last) : way; f.last = p.clone(); fox.userData.move(p, t < start ? way : going, sm(0, start, t) * (1 - sm(hit, hit + 0.1, t)) * (1 + (big - 1) * u), dt, t < start ? 0.35 : 1);
      if (t < start) for (let q = 0; q < 3; q++) { const w = rnd(TAU); this.emit(p.clone().add(V3(Math.cos(w) * 0.5, rnd(0.1, 1.2), Math.sin(w) * 0.5)), V3(-Math.cos(w) * 0.9, 0.2, -Math.sin(w) * 0.9), HUE.fox, 0.07, 0.5, 0.5); }
      else this.wisps(p, way, 3); if (!f.hit && t >= hit) { f.hit = true; this.blaze(aim, big); }
    });
    fox.userData.keep = true; this.put(f, fox); this.chime(587, 0.7, 0.03); return f;
  }
  // what a fire-fox leaves behind it: small sparks from its back and tail
  wisps(p, way, n) { for (let q = 0; q < n; q++) this.emit(p.clone().addScaledVector(way, -rnd(0.1, 0.8)).add(V3(rnd(-0.08, 0.08), rnd(0.35, 0.65), rnd(-0.08, 0.08))), V3(rnd(-0.3, 0.3), rnd(0.5, 1.3), rnd(-0.3, 0.3)), Math.random() < 0.7 ? HUE.ember : HUE.fox, rnd(0.05, 0.1), rnd(0.35, 0.75), 0.8); }
  blaze(p, big = 1) { this.burst(p, HUE.ember, Math.round(70 * big), 5 * big, 0.13 * big, 0.9); this.burst(p, HUE.fox, Math.round(34 * big), 4 * big, 0.1 * big, 0.8); this.halo(p.clone(), HUE.ember, 0.3, 1.5 * big, 0.5, 0.8, T.ring()); this.halo(this.floor(p), HUE.ember, 0.3, 2.0 * big, 0.6, 0.7); this.shaft(this.floor(p), HUE.ember, 0.7 * big, 2.6 * big, 0.6, 0.9); }
  // the fox runs round what it has lit, and small flames climb it, for as long as it burns
  // (r: how big it is. On a great beast the fox is bigger, runs wide of its feet, and the flames climb its outside, where they are seen)
  burning(key, to, r = 1) {
    this.leave('burn' + key); const g = cl(r * 0.5, 1, 1.9), out = r * 1.05 + 0.55, fox = makeFox(), n = Math.round(9 + 5 * (g - 1)), F = Array.from({ length: n }, (_, i) => ({ t: i / n, w: rnd(TAU), y: rnd(), s: rnd(0.8, 1.25) }));
    const f = this.start(1, (t, dt) => {
      const k = this.shown(f, t, 0.3, 0.5), c = to(), a = t * 2.4 / Math.sqrt(g), p = V3(c.x + Math.cos(a) * out, 0, c.z + Math.sin(a) * out), way = V3(-Math.sin(a), 0, Math.cos(a)); p.y = this.o.ground(p.x, p.z) + 0.02; fox.userData.move(p, way, k * 0.85 * g, dt, 0.9);
      const low = Math.max(this.o.ground(c.x, c.z), c.y - r * 1.5), top = Math.max(0.6, c.y - low + r * 0.35), see = this.o.camera ? Math.atan2(this.o.camera.position.x - c.x, this.o.camera.position.z - c.z) : 0;
      for (const q of F) { q.t += dt * 1.25; if (q.t >= 1) { q.t -= 1; q.w = see + rnd(-1.5, 1.5); q.y = rnd() * rnd(0.4, 1); q.s = rnd(0.8, 1.25); } const life = Math.sin(q.t * Math.PI), h = 0.95 * g * q.s * life * k; q.m.visible = h > 0.02; q.m.position.set(c.x + Math.sin(q.w) * r * 0.8, low + q.y * top + q.t * 0.35 * g, c.z + Math.cos(q.w) * r * 0.8); q.m.scale.set(Math.max(0.001, h * (0.62 + 0.1 * Math.sin(t * 17 + q.w * 5))), Math.max(0.001, h * (1.15 + 0.15 * Math.sin(t * 13 + q.w * 3))), 1); q.m.material.rotation = Math.sin(t * 6 + q.w * 4) * 0.16; q.m.material.opacity = 0.95 * k; }
      if (k > 0.5) { this.wisps(p, way, Math.round(g)); const w = rnd(TAU); this.emit(V3(c.x + Math.cos(w) * r * 0.8, low + rnd() * top, c.z + Math.sin(w) * r * 0.8), V3(0, rnd(1.2, 2.4) * g, 0), HUE.ember, 0.1, 0.9, 0.4); }
    });
    for (const q of F) { q.m = this.sprite(f, T.flame(), [1, 1, 1], 0.001, { normal: true, order: 8 }); q.m.center.set(0.5, 0.06); }
    fox.userData.keep = true; this.put(f, fox); return this.stay('burn' + key, f);
  }
  flare(p, big = 1) { this.blaze(p, big); }
  // ---------------------------------------------------------------- Hollowmark: a seal with a weeping eye stamps down on the foe and hangs over it
  mark(key, at, { hit = 1.0, size = 1.1, over = 1 } = {}) {
    this.leave('mark' + key); const f = this.start(1, t => { const c = at(), fall = sm(hit - 0.55, hit, t), up = sm(hit + 0.15, hit + 0.8, t), k = this.shown(f, t, 0.3, 0.5), big = size * (3.4 - 2.5 * fall); s.position.copy(c); s.position.y += (1 - fall) * 3.2 + up * (over + 0.55); s.scale.setScalar(big * (1 + 0.04 * Math.sin(t * 3)) * (1 - 0.28 * up)); s.material.rotation = (1 - fall) * 2.4 + Math.sin(t * 0.8) * 0.12 * up; s.material.opacity = k * (0.95 - 0.2 * up); if (!f.hit && t >= hit) { f.hit = true; this.burst(c, HUE.violet, 46, 6, 0.36, 0.8); this.halo(this.floor(c), HUE.violet, 0.4, size * 2.4, 0.8, 0.95, T.mark()); this.chime(147, 1.4, 0.06); this.chime(311, 1.0, 0.03); } if (t > hit && Math.random() < 0.22 * k) this.emit(V3(s.position.x + rnd(-0.25, 0.25), s.position.y - 0.2, s.position.z), V3(0, -0.9, 0), HUE.violet, 0.12, 0.9, 0.3); }), s = this.sprite(f, T.mark(), [0.86, 0.45, 1.0], 0.001, { order: 9, onTop: true });
    return this.stay('mark' + key, f);
  }
  // ---------------------------------------------------------------- Sealed Fate: where the seal lands, a black hole opens and swallows the light
  sealFalls(at, { hit = 3.6, size = 1.6, from = 0 } = {}) {
    const open = hit - 1.25, f = this.start(hit + 1.0, (t, dt) => { if (t < open - 0.1) { h.visible = r.visible = r2.visible = false; return; } const c = at(), k = sm(open, open + 0.45, t), shut = sm(hit - 0.16, hit, t), s = size * 1.9 * k * (1 - 0.94 * shut); h.visible = r.visible = r2.visible = shut < 1; for (const q of [h, r, r2]) q.position.copy(c); h.scale.setScalar(s); r.scale.setScalar(s * 1.36); r2.scale.setScalar(s * 1.75); r.material.rotation += dt * 5; r2.material.rotation -= dt * 3; r2.material.opacity = 0.5 * k;
      if (shut < 1) for (let q = 0; q < 6; q++) { const a = rnd(TAU), d = size * rnd(1.6, 3), p = V3(c.x + Math.cos(a) * d, c.y + rnd(-1, 1) * size * 0.7, c.z + Math.sin(a) * d), v = c.clone().sub(p).multiplyScalar(1.9).add(V3(-Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4)); this.emit(p, v, Math.random() < 0.5 ? HUE.violet : HUE.pink, 0.24, 0.5, 0); }
      if (!f.hit && t >= hit) { f.hit = true; this.burst(c, HUE.violet, 170, 13, 0.6, 1.3); this.burst(c, HUE.silver, 60, 8, 0.4, 0.8); this.halo(this.floor(c), HUE.pink, 0.5, size * 4, 0.9, 1); this.shaft(this.floor(c), HUE.violet, size * 1.1, 11, 0.9, 0.8); this.chime(98, 2, 0.09); } }), h = this.sprite(f, T.hole(), [1, 1, 1], 0.001, { normal: true, order: 8 }), r = this.sprite(f, T.ring(), HUE.violet, 0.001, { order: 9 }), r2 = this.sprite(f, T.mark(), HUE.pink, 0.001, { order: 9 });
    return f;
  }
  // Curtain Call: two curtains of violet light sweep shut on the foe, and the last bow falls
  curtain(at, side, ahead, { hit = 4.8, size = 1.8 } = {}) {
    const W = size * 3.0, H = size * 4.2, mk = () => { const g = new THREE.PlaneGeometry(W, H, 28, 8), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: T.fold(), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff })); m.renderOrder = 8; return m; }, A = [mk(), mk()], open = hit - 1.9;
    const f = this.start(hit + 1.3, t => { const c = this.floor(at()), k = sm(open, open + 0.6, t), close = sm(hit - 0.95, hit - 0.05, t), out = sm(hit + 0.1, hit + 1.2, t); A.forEach((m, i) => { const s = i ? -1 : 1; m.visible = t > open; m.position.copy(c).addScaledVector(ahead, -size * 0.9).addScaledVector(side, s * (W * 0.5 + W * 0.95 * (1 - close) + out * W * 0.9)); m.position.y += H / 2 - 0.1 + (1 - k) * H * 0.4; m.rotation.y = Math.atan2(-ahead.x, -ahead.z); m.material.opacity = 0.82 * k * (1 - out); const P = m.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const x = P.getX(j) / W; P.setZ(j, Math.sin(x * 46 + t * 3) * 0.16 * size * 0.6 + Math.sin(t * 5 + x * 6) * 0.05); } P.needsUpdate = true; });
      if (t > open && t < hit) for (let q = 0; q < 3; q++) this.emit(V3(c.x + rnd(-1, 1) * W, c.y + H + rnd(1), c.z + rnd(-1, 1) * 1.5), V3(0, -3.2, 0), Math.random() < 0.5 ? HUE.gold : HUE.pink, 0.16, 1.1, 0.2);
      if (!f.hit && t >= hit) { f.hit = true; const p = at(); this.burst(p, HUE.pink, 220, 14, 0.6, 1.6); this.burst(p, HUE.gold, 90, 9, 0.36, 1.4); this.halo(c, HUE.violet, 0.5, size * 5, 1.1, 1); this.shaft(c, HUE.pink, size * 1.5, 14, 1.2, 0.95); this.chime(98, 2.4, 0.09); this.chime(784, 2, 0.04); } });
    for (const m of A) this.put(f, m); return f;
  }
  // ---------------------------------------------------------------- moonbeams falling on a foe, one after another, the last the greatest (Lunara's answer)
  moonbeams(at, { hit = 4.4, n = 3, gap = 0.3, size = 1.4, moon = null } = {}) {
    const f = this.start(hit + 0.4, t => { const c = at(); while (f.k < n && t >= hit - (n - f.k) * gap) { f.k++; const p = c.clone().add(V3(rnd(-1, 1) * size, 0, rnd(-1, 1) * size)); this.shaft(this.floor(p), HUE.silver, 0.5, 13, 0.7, 0.85); this.halo(this.floor(p), HUE.moon, 0.1, 1.4, 0.5, 0.9); this.burst(this.floor(p).add(V3(0, 0.4, 0)), HUE.silver, 26, 4, 0.3, 0.6); this.chime(880 + f.k * 110, 0.6, 0.03); }
      if (moon && m) { const u = cl((t - (hit - 0.75)) / 0.75); m.visible = u > 0 && u < 1; m.position.copy(c).y += 13 * (1 - u * u); m.scale.setScalar(size * 2.6); }
      if (!f.hit && t >= hit) { f.hit = true; this.shaft(this.floor(c), HUE.silver, size * (moon ? 1.9 : 1.2), 16, 1.2, 1); this.halo(this.floor(c), HUE.silver, 0.4, size * (moon ? 5 : 3.4), 1, 1); this.burst(c, HUE.silver, moon ? 220 : 130, moon ? 13 : 9, 0.55, 1.3); this.chime(131, 2.2, 0.08); } }), m = moon ? this.sprite(f, T.moon(), [0.85, 0.93, 1.0], 1, { normal: true, order: 8 }) : null; f.k = 0; return f;
  }
}
