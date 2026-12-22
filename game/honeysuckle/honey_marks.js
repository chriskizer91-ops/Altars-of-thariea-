// The Honeysuckle Isle's places (Dec 22, 2026): Christopher's Honeysuckle Tower, outside and in, the woods round it and the
// lantern road; what is solid and what can be stood on; her four notes; the gold bloom; the moment on the roof (honey_vision.js).
//
// His tower is 272 m tall in his own page, with eight chambers made for a person twice a witch's size; here it is as large
// as makes the chambers right for Io and Kore: 133 m from the roots to the outer star. Its foot has no way up in his model
// (his chambers begin 32 m up), so the gate opens by a short fade into the First flame, the lowest chamber; from there the
// stairs are walked, seven flights, to the open landing with her seat.
import * as THREE from 'three';
import { openModel } from './tower_model.js';
import { TOWER, toWorld, toTower, woods, roadY } from './honey_layout.js';
import { NOTES } from './honey_words.js';
import { Vision } from './honey_vision.js';

const { atan2, cos, sin, hypot, PI, min, max, floor, abs } = Math, TAU = PI * 2;
// how large its pictures are and how near its fullest shapes are drawn, for each setting
const SETS = {
  phone: { ext: { maxCol: 2048, maxCol2: 1024, maxNrm: 1024, orm: false }, int: { maxCol: 1280, maxNrm: 768, orm: false }, woods: { maxCol: 1024, maxNrm: 512, orm: false }, far: [16, 75], tower: [0, 170], in: [1, 1], k: 0.55 },
  laptop: { ext: { maxCol: 4096, maxNrm: 2048 }, int: { maxCol: 2560, maxNrm: 1536 }, woods: { maxCol: 2048, maxNrm: 1024 }, far: [46, 130], tower: [85, 330], in: [0, 1], k: 1 },
  ultra: { ext: { maxCol: 4096, maxNrm: 3072 }, int: { maxCol: 2560, maxNrm: 2048 }, woods: { maxCol: 2048, maxNrm: 1024 }, far: [85, 210], tower: [160, 520], in: [0, 0], k: 1.6 },
};
const BANDS = 7;      // the leaves and blooms are drawn by height, so those near are full and those high above light

export class HoneyMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset; this.set = SETS[preset] || SETS.laptop;
    this.list = []; this.off = false; this.force = null; this.t = 0; this.wave = { value: -60 }; this.gold = { value: 0 }; this.floorNow = 0; world.place.marks = this;
  }
  async build(progress) {
    const W = this.world; this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    const root = this.root = new THREE.Group(); root.position.set(TOWER.x, TOWER.y, TOWER.z); root.rotation.y = TOWER.rot; root.updateMatrixWorld(true); this.scene.add(root);
    await progress('Raising the Honeysuckle Tower', 0.84);
    const X = this.X = await openModel((await import('./tower/ext.js')).default, this.set.ext); await progress('Training the honeysuckle', 0.88);
    this.buildOutside(X); await progress('Growing the wisteria', 0.91);
    const F = this.F = await openModel((await import('./tower/woods.js')).default, this.set.woods); this.buildWoods(F);
    this.gate = this.placeGate(X.meta); this.P = { tower: { x: TOWER.x, z: TOWER.z }, gate: this.gate.out, landing: { ...W.SPAWN }, coast: { x: W.SPAWN.x, z: W.SPAWN.z } };
    this.solidOutside(X.meta.solid); this.steps = X.meta.steps;
    this.vision = new Vision(this.scene, this);
    this.lift = 65 / 2.04;
    this.list.push({ name: 'The Honeysuckle Tower', kind: 'tower', x: TOWER.x, z: TOWER.z, box: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(TOWER.x, TOWER.y + 66, TOWER.z), new THREE.Vector3(76, 133, 76)), tris: this.outTris });
  }
  // ---------------------------------------------------------------- the outside
  buildOutside(X) {
    const g = this.outside = new THREE.Group(); this.root.add(g); this.parts = []; this.outTris = 0;
    const metal = 0.5, opt = { lift: 0.26, glow: 1.5, metal, gain: 1.3 };
    const levels = {}; for (const p of X.parts) (levels[p.name] = levels[p.name] || [])[p.lod || 0] = p;
    this.levels = levels;
    for (const [name, L] of Object.entries(levels)) {
      const flower = name === 'flowers' || name.startsWith('flowers'), leaf = name.startsWith('leaves'), o = flower ? { lift: 0.32, glow: 0.7, bloom: this.wave, gold: this.gold, gain: 1.0, key: 'bloom' } : leaf ? { lift: 0.16, gain: 1.1, gild: this.wave, gold: this.gold, key: 'leaf' } : opt;
      const c = (X.meta[name] || {}).c, e = { name, L: [], y: c ? c[1] : 66, spin: name === 'dial' ? 0.03 : name === 'wheel' ? -0.02 : 0, band: null };
      if (flower || leaf) {
        for (let b = 0; b < BANDS; b++) { const f = { name: name + b, L: [], y: 0, band: b }; for (let l = 0; l < 3; l++) { const p = L[l]; if (!p) continue; const C = X.copies(p), want = []; for (let i = 0; i < C.n; i++) if (min(BANDS - 1, max(0, floor(C.inst[i * 16 + 13] / 133 * BANDS))) === b) want.push(i); f.y = (b + 0.5) * 133 / BANDS; if (!want.length) { f.L[l] = null; continue; } const m = X.mesh(p, { ...o, gold: this.gold }, want); f.L[l] = m; m.visible = false; g.add(m); } this.parts.push(f); }
        continue;
      }
      for (let l = 0; l < 3; l++) { const p = L[l]; if (!p) continue; const m = X.mesh(p, o); if (c) m.position.set(...c); m.visible = false; g.add(m); e.L[l] = m; if (l === 0) this.outTris += m.userData.tris; }
      if (/^door_/.test(name)) e.hinge = L[0].hinge;
      this.parts.push(e);
    }
  }
  lodOutside(cam) {
    const c = toTower(cam.x, cam.z), cy = cam.y - TOWER.y, [n0, n1] = this.set.tower;
    for (const e of this.parts) {
      const d = hypot(max(0, hypot(c.x, c.z) - 14), cy - e.y), dd = e.band != null ? hypot(max(0, hypot(c.x, c.z) - 12), max(0, abs(cy - e.y) - 9.5)) : max(0, hypot(c.x, c.z) - 16);
      let l = e.band != null ? (dd < 34 * this.set.k ? 0 : dd < 170 ? 1 : 2) : dd < n0 ? 0 : dd < n1 ? 1 : 2; if (this.force != null) l = this.force; void d;
      if (this.preset === 'phone' && e.band == null && l === 0) l = 1;
      for (let i = 0; i < 3; i++) if (e.L[i]) e.L[i].visible = i === l;
    }
  }
  placeGate(m) { const o = toWorld(0, m.gate.z + 1.5), i = toWorld(0, m.gate.z); return { out: { x: o.x, z: o.z, y: TOWER.y + m.gate.y }, x: i.x, z: i.z, y: TOWER.y + m.gate.y }; }
  // ---------------------------------------------------------------- the woods
  buildWoods(F) {
    const W = this.world, all = woods(W), G = this.woods = new THREE.Group(); this.scene.add(G); this.grove = []; const q = new THREE.Quaternion(), qx = new THREE.Quaternion(), M4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(1, 0, 0), S = new THREE.Vector3(), P = new THREE.Vector3();
    for (const [piece, at] of Object.entries(all)) {
      const I = F.meta.pieces[piece]; if (!I) { console.warn('no piece', piece); continue; }
      const mats = [], pos = []; for (const [x, z, rot, k, pitch] of at) { const y = W.h(x, z) - (piece === 'pavers' ? W.h(x, z) - roadY(toTower(x, z).z) + 0.07 : /lamp/.test(piece) ? 0.02 : 0.12 * k); q.setFromAxisAngle(up, rot); if (pitch) q.multiply(qx.setFromAxisAngle(ax, Math.atan(pitch))); M4.compose(P.set(x, y, z), q, S.setScalar(k)); mats.push(M4.clone()); pos.push({ x, y, z, k, r: hypot(I.r, I.h * 0.5) * k, h: I.h * k }); }
      const lods = [0, 1, 2].map(l => F.parts.filter(p => p.piece === piece && (p.lod || 0) === l)); const L = [];
      for (let l = 0; l < 3; l++) L[l] = lods[l].map(p => { const wood = /bloom|leaf/.test(p.atlas), o = { sway: /wisteria|fir|oak|snag|fern/.test(piece) ? 1 : 0, lift: wood ? 0.2 : piece.startsWith('crystal') ? 0.12 : 0.1, gain: p.atlas === 'bloom' ? 1.35 : 1.1, glow: /lamp/.test(piece) ? 2.2 : /crystal/.test(piece) ? 1.5 : 1.25, metal: 0.6, key: wood ? p.atlas : piece.replace(/_.*/, '') };
        const m = new THREE.InstancedMesh(F.geometry(p), F.material(p, o), at.length); m.count = 0; m.frustumCulled = false; m.name = p.name; G.add(m); return m; });
      const small = /fern|paver|lamp|mushroom|crystal/.test(piece), kd = small ? 0.55 : 1;
      this.grove.push({ piece, pos, mats, L, d0: this.set.far[0] * kd, d1: this.set.far[1] * kd * (small ? 1.4 : 1), end: piece === 'ferns' ? 70 * this.set.k + 20 : small ? 230 * max(0.6, this.set.k) : 1e9 });
    }
    this.sph = new THREE.Sphere(); this.solidWoods = [];
    for (const e of this.grove) { const r = { wisteria_giant: 1.2, wisteria_weeping: 1.3, wisteria_colossus: 5.2, fir: 1.4, oak: 1.3, snag: 0.9, crystals_a: 3.2, crystals_b: 1.3, crystals_c: 0.8, lamp_tall: 0.4, lamp_low: 0.42, mushroom_a: 0.35, mushroom_cluster: 0.5 }[e.piece]; if (r) for (const p of e.pos) this.solidWoods.push({ x: p.x, z: p.z, r: r * p.k, y0: p.y - 1, y1: p.y + p.h * (/crystal/.test(e.piece) ? 0.7 : 1) }); }
    this.cells = new Map(); for (const s of this.solidWoods) for (let i = floor((s.x - s.r - 1) / 8); i <= floor((s.x + s.r + 1) / 8); i++) for (let j = floor((s.z - s.r - 1) / 8); j <= floor((s.z + s.r + 1) / 8); j++) { const k = i * 4096 + j; if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(s); }
  }
  // which copies are drawn, and how fully: by how far they are, and only those the camera can see
  sortWoods(cam, frustum) {
    for (const e of this.grove) {
      const n = [0, 0, 0], last = e.L[2].length ? 2 : 1;
      for (let i = 0; i < e.pos.length; i++) { const p = e.pos[i], d = hypot(p.x - cam.x, p.z - cam.z, p.y + p.h * 0.4 - cam.y) - p.r * 0.45; if (d > e.end) continue; this.sph.center.set(p.x, p.y + p.h * 0.5, p.z); this.sph.radius = p.r; if (frustum && !frustum.intersectsSphere(this.sph)) continue;
        let l = d < e.d0 ? 0 : d < e.d1 ? 1 : 2; if (this.preset === 'phone' && l === 0 && /colossus/.test(e.piece)) l = 1; l = min(l, last); for (const m of e.L[l]) e.mats[i].toArray(m.instanceMatrix.array, n[l] * 16); n[l]++; }
      for (let l = 0; l < 3; l++) for (const m of e.L[l]) { m.count = n[l]; m.visible = n[l] > 0; m.instanceMatrix.needsUpdate = true; }
    }
  }
  // ---------------------------------------------------------------- the rooms (opened when they come near the gate)
  loadInside() { return this.opening || (this.opening = this.openInside()); }
  async openInside() {
    const I = this.I = await openModel((await import('./tower/int.js')).default, this.set.int), g = this.inside = new THREE.Group(); g.position.y = this.lift; g.visible = false; this.root.add(g);
    const env = this.envMap(), by = this.byFloor = {};
    for (const p of I.parts) { const k = p.k, l = p.lod || 0, F = by[k] || (by[k] = { 0: new Map(), 1: new Map() }); F[l].set(p.name, p); }
    this.rooms = {}; this.inOpt = { gain: I.meta.gain, glow: 1.15, lift: 0.2, metal: 0.9, env, envK: 0.55, key: 'in' };
    this.walk = I.meta.walk; const w = this.walk; this.flight = w.stairs.map(s => ({ ...s.helix, from: s.from, half: (s.width || 2) / 2 })); this.furn = Object.fromEntries(Object.entries(Array.isArray(w.solid) ? Object.fromEntries(w.solid.map((q, i) => [q.k || i + 1, q.solid || q])) : w.solid).map(([k, v]) => [+String(k).replace(/\D/g, ''), v]));
    this.buildNotes(); this.ready = true; return I;
  }
  envMap() {      // a small warm room for the brass and the bottles to shine with
    try {
      const s = new THREE.Scene(), box = (c, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
      box([0.10, 0.08, 0.15], 0, 0, 0, 20, 12, 20); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; box(i % 3 === 1 ? [2.2, 1.6, 4.2] : [6.5, 4.0, 1.5], sin(a) * 8, 1 + (i % 2) * 2.4, cos(a) * 8, 1.3, 2.2, 1.3); } box([0.5, 2.6, 2.8], 0, 5.4, 0, 2, 0.5, 2);
      const G = new THREE.PMREMGenerator(this.renderer), t = G.fromScene(s, 0.05).texture; s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
    } catch (e) { console.warn('no shine', e.message); return null; }
  }
  room(k, l) {
    const F = this.byFloor[k]; if (!F) return null; const key = k + ':' + l; if (this.rooms[key]) return this.rooms[key];
    const g = new THREE.Group(); for (const [name, p0] of F[0]) { const p = l ? F[1].get(name) || p0 : p0; if (name === 'prop_door_1') continue; g.add(this.I.mesh(p, this.inOpt)); } this.inside.add(g); g.visible = false; let t = 0; g.traverse(o => { if (o.isMesh) t += o.userData.tris; }); g.userData.tris = t; return (this.rooms[key] = g);
  }
  // k: the floor she is on (0: outside)
  showRooms(k, down = false) {
    const want = new Map(); if (k) { const [a, b] = this.set.in; want.set(k, a); if (k < 8) want.set(k + 1, b); if (k > 1) want.set(k - 1, max(b, 1)); void down; }
    const s = [...want].map(e => e.join(':')).join(' '); if (s === this.shown) return; this.shown = s;
    for (const g of Object.values(this.rooms)) g.visible = false; for (const [q, l] of want) { const g = this.room(q, l); if (g) g.visible = true; }
  }
  // ---------------------------------------------------------------- her notes
  buildNotes() {
    const at = this.walk.notes, L = Array.isArray(at) ? at : Object.values(at), geo = new THREE.PlaneGeometry(0.21, 0.28); this.notes = [];
    for (const N of NOTES) {
      const n = L.find(q => (q.room || q.k || q.floor) === N.floor), pos = n.pos || n.position || n.p, nor = new THREE.Vector3(...(n.normal || n.n)), upv = new THREE.Vector3(...(n.up || [0, 1, 0]));
      const c = document.createElement('canvas'); c.width = 384; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#efe0bd'; x.fillRect(0, 0, 384, 512); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${120 + (i * 37) % 60},${80 + (i * 53) % 50},40,.05)`; x.beginPath(); x.arc((i * 97) % 384, (i * 151) % 512, 4 + (i * 7) % 26, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(150,96,40,.55)'; x.lineWidth = 5; x.strokeRect(10, 10, 364, 492); x.fillStyle = '#4a2433'; x.textAlign = 'center'; x.font = 'italic 34px Georgia, serif'; const words = N.text.split(' '), lines = []; let l = ''; for (const w of words) { if (x.measureText(l + ' ' + w).width > 312 && l) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); lines.forEach((t, i) => x.fillText(t, 192, 236 - (lines.length - 1) * 21 + i * 43));
      x.strokeStyle = '#6f7a3a'; x.lineWidth = 4; x.beginPath(); x.moveTo(120, 452); x.quadraticCurveTo(192, 408, 264, 452); x.stroke(); for (const [a, b] of [[150, 436], [192, 428], [234, 436]]) { x.fillStyle = '#e8a52c'; x.beginPath(); x.ellipse(a, b - 12, 7, 15, (a - 192) * 0.012, 0, 7); x.fill(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5, roughness: 0.9, side: THREE.DoubleSide })), z = nor.normalize(), xx = new THREE.Vector3().crossVectors(upv, z).normalize(), y = new THREE.Vector3().crossVectors(z, xx);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, z)); m.position.set(...pos).addScaledVector(z, 0.012); this.inside.add(m);
      const w = toWorld(pos[0], pos[2]); this.notes.push({ ...N, mesh: m, x: w.x, z: w.z, y: TOWER.y + this.lift + pos[1], nx: z.x * cos(TOWER.rot) + z.z * sin(TOWER.rot), nz: -z.x * sin(TOWER.rot) + z.z * cos(TOWER.rot) });
    }
  }
  // ---------------------------------------------------------------- what is solid, and what can be stood on
  solidOutside(S) {
    this.outCells = new Map(); const put = s => { const r = s.r || hypot(s.w, s.d) / 2; for (let i = floor((s.x - r - 1) / 4); i <= floor((s.x + r + 1) / 4); i++) for (let j = floor((s.z - r - 1) / 4); j <= floor((s.z + r + 1) / 4); j++) { const k = i * 4096 + j; if (!this.outCells.has(k)) this.outCells.set(k, []); this.outCells.get(k).push(s); } }; S.forEach(put);
  }
  inRooms(p) { if (!this.ready) return false; const q = toTower(p.x, p.z), y = p.y - TOWER.y - this.lift; return hypot(q.x, q.z) < 8.4 && y > 1.4 && y < 52; }
  floorOf(p) { if (!this.inRooms(p)) return 0; return min(8, max(1, floor((p.y - TOWER.y - this.lift - 2.4 + 0.35) / 6) + 1)); }
  // the stair at an angle round the middle: its height above each flight's foot, or null where there is none
  stairT(a, f) { const a1 = f.a1 + TAU; let b = a; while (b < f.a0 - 0.35) b += TAU; if (b > a1 + 0.1) return null; return min(1, max(0, (b - f.a0) / (a1 - f.a0))); }
  floor(x, y, z) {
    const q = toTower(x, z), r = hypot(q.x, q.z);
    if (this.ready && r < 8.4 && y > TOWER.y + this.lift + 1) {
      const yi = y - TOWER.y - this.lift, a = atan2(q.x, q.z); let best = null; const take = h => { if (h <= yi + 0.56 && (best == null || h > best)) best = h; };
      for (let k = 1; k <= 8; k++) { const h = 2.4 + 6 * (k - 1); if (r > (k === 8 ? 8.1 : 7.7)) continue; if (k > 1 && r > 5.27 && r < 7.75 && this.openAt(a)) continue; take(h); }
      if (r > 5.2 && r < 7.75) for (const f of this.flight) { const t = this.stairT(a, f); if (t != null) take(f.y0 + (f.y1 - f.y0) * t); }
      return best == null ? null : best + TOWER.y + this.lift;
    }
    // outside: the steps up to the gate, the threshold, and the tops of the lower stones and roots
    const s = this.steps, yo = y - TOWER.y; let b = null; if (abs(q.x) < s.w / 2 + 0.25 && q.z < s.z0 + 0.2 && q.z > s.z1 - 2.2) b = q.z > s.z1 ? s.y1 * min(1, (s.z0 - q.z) / (s.z0 - s.z1)) : s.y1;
    const C = this.outCells && this.outCells.get(floor(q.x / 4) * 4096 + floor(q.z / 4)); if (C) for (const o of C) if (o.y1 <= yo + 0.56 && (b == null || o.y1 > b) && this.within(o, q.x, q.z, 0)) b = o.y1;
    return b == null ? null : b + TOWER.y;
  }
  openAt(a) { const d = ((a * 180 / PI) + 360) % 360, o = this.walk.floors[1].opening; return d > o.a0 && d < o.a1; }
  within(o, x, z, r) { if (o.r) return hypot(x - o.x, z - o.z) < o.r + r; const dx = x - o.x, dz = z - o.z, c = cos(o.rot || 0), s = sin(o.rot || 0); return abs(dx * c - dz * s) < o.w / 2 + r && abs(dx * s + dz * c) < o.d / 2 + r; }
  pushOut(o, q, r) {
    if (o.r) { const dx = q.x - o.x, dz = q.z - o.z, d = hypot(dx, dz), R = o.r + r; if (d < R) { const k = d > 1e-4 ? R / d : 1; q.x = o.x + dx * k; q.z = o.z + dz * k; return true; } return false; }
    const dx = q.x - o.x, dz = q.z - o.z, c = cos(o.rot || 0), s = sin(o.rot || 0); let u = dx * c - dz * s, v = dx * s + dz * c; const A = o.w / 2 + r, B = o.d / 2 + r; if (abs(u) >= A || abs(v) >= B) return false;
    if (A - abs(u) < B - abs(v)) u = u < 0 ? -A : A; else v = v < 0 ? -B : B; q.x = o.x + u * c + v * s; q.z = o.z - u * s + v * c; return true;
  }
  collide(p, r) {
    const C = this.cells && this.cells.get(floor(p.x / 8) * 4096 + floor(p.z / 8)); if (C) for (const s of C) if (p.y + 1.6 > s.y0 && p.y < s.y1 - 0.4) this.pushOut(s, p, r);
    const q = toTower(p.x, p.z), R0 = hypot(q.x, q.z); if (R0 > 70 || !this.outCells) return; const x0 = q.x, z0 = q.z;
    if (this.inRooms(p)) {
      const yi = p.y - TOWER.y - this.lift, k = this.floorOf(p), a = atan2(q.x, q.z); let d = R0; const to = R => { if (d > 1e-4) { q.x *= R / d; q.z *= R / d; } d = R; };
      if (k < 8 || yi < 44) { if (d > 7.05) to(7.05); }
      // the rails: she cannot step off a floor into the stairs' opening, nor off the stairs into the room
      if (d > 5.0 && d < 7.7) for (const f of this.flight) { const t = this.stairT(a, f); if (t == null) continue; const h = f.y0 + (f.y1 - f.y0) * t, up = yi - h;
        if (up > 0.75 && up < 6.6 && abs(yi - f.y1) < 0.5 && t < 0.93 && this.openAt(a)) { to(5.02); break; }                       // on the floor above, at the edge of the opening
        if (up > -1.75 && up < -0.62) { to(5.02); break; }                                                          // on the floor below, where the flight is too low to walk under
        if (abs(up) < 0.62 && t > 0.09 && t < 0.94 && d < 5.62) { to(5.62); break; } }                              // on the flight itself: its inner rail
      for (const o of this.furn[k] || []) if (yi + 1.6 > o.y0 && yi < o.y1 - 0.35) this.pushOut(o, q, r * 0.55);      // (slim, indoors: the way round the bed and the shelves is narrow)
    } else {
      const yo = p.y - TOWER.y, K = this.outCells.get(floor(q.x / 4) * 4096 + floor(q.z / 4)); if (K) for (let n = 0; n < 2; n++) for (const o of K) if (yo + 1.6 > o.y0 && yo < o.y1 - 0.5) this.pushOut(o, q, r);
      const s = this.steps; if (yo > 0.9 && yo < 4 && q.z < s.z0 && q.z > s.z1 - 2.2 && abs(q.x) < s.w / 2 + 0.3) { q.x = max(-s.w / 2 + r, min(s.w / 2 - r, q.x)); if (q.z < s.z1 - 0.35) q.z = s.z1 - 0.35; }
    }
    if (q.x !== x0 || q.z !== z0) { const w = toWorld(q.x, q.z); p.x = w.x; p.z = w.z; }
  }
  // the ceiling over her, indoors (so a leap does not carry her through it)
  ceiling(p) { const k = this.floorOf(p); if (!k || k >= 8) return 1e9; const q = toTower(p.x, p.z), a = atan2(q.x, q.z), r = hypot(q.x, q.z), y = TOWER.y + this.lift + 2.4 + 6 * k - 0.35; return r > 5.27 && this.openAt(a) ? y + 6 : y; }
  where(p) { const k = this.floorOf(p); if (k) return ['The First flame', 'The Conservatory', 'The Distillery', 'The Crystal index', 'The Mineral choir', 'The Dream chamber', 'The Star mirror', "The witch's seat"][k - 1]; const q = toTower(p.x, p.z); return hypot(q.x, q.z) < 34 ? 'At the Honeysuckle Tower' : null; }
  updraft() { return null; }
  // ---------------------------------------------------------------- every frame
  update(dt, cam, frustum, player) {
    this.t += dt; const k = player ? this.floorOf(player) : 0, inside = k > 0 && k < 8; this.floorNow = k; this.indoors = inside;
    if (this.inside) { this.inside.visible = k > 0; if (k) this.showRooms(k); else this.shown = null; }
    for (const e of this.parts) if (e.spin) for (const m of e.L) if (m) m.rotation.z = this.t * e.spin;
    if (inside) return;
    const sig = Math.round(cam.x / 2) + ',' + Math.round(cam.y / 2) + ',' + Math.round(cam.z / 2); if (sig !== this.sig) { this.sig = sig; this.lodOutside(cam); }
    if (!this.freezeWoods) this.sortWoods(cam, frustum);
    this.vision.update(dt, this.t);
  }
  // the bloom, from the roots to the roof: k 0 to 1
  setBloom(k) { this.wave.value = TOWER.y - 12 + k * 160; this.gold.value = min(1, k * 1.2); }
  summary() { return this.list.map(it => ({ name: it.name, kind: it.kind, x: it.x, z: it.z, tris: it.tris })); }
}
