// The Stormwall, step 4 (Dec 14, 2026, wave 2): where a staged fight stands and where its camera goes.
// Copied from Harvest Downs' harvest_stage.js (game/harvest, read only; itself Mirrormere's mere_stage.js and Home Isle's
// isle_stage.js with its Dec 11 mend: the clearest good ground near where they stood, every shot fitted to the phone screen
// by measurement, rocks in the way put out of sight for the fight and back after). What is the Stormwall's own:
//   - the foes are rows of the land's fight table (snarlStorm, anchorHusk, wrecklight), each with its own height and reach
//     to frame (storm_fights.json stage.tall / wide); snarls may stand in the shallows (stage.wade), the witches on dry ground
//   - the gate's stage is on the lighthouse's roof, 22 m over the headland: the witches stand on the roof's floor, not on
//     the ground under the tower (the world's height there is the headland's), facing the Wrecklight in the roof's
//     middle; its camera looks down more steeply (gateStage.pitch) so the parapet is never between it and the fight
// Every number: storm_fights.json stage and gateStage.
import * as THREE from 'three';
import F from './storm_fights.json';
import { trodden } from '../shared/stage_clear.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const T = F.stage;
const BIG = k => k === 'wrecklight';
const GS = F.gateStage;
// the camera's pitch: the roof's (steeper, over the parapet) or the usual
const pitchOf = (L, cast) => L.roofY != null ? (cast ? GS.pitchCast : GS.pitch) : L.big ? T.pitchMoon : cast ? T.pitchCast : T.pitchWide;
export { pitchOf };

// the things that can stand between the camera and the fight: every tree, bush and rock near the stage, and the places
export function blockersNear(world, marks, cx, cz, R) {
  const out = [], W = world, CELL = W.CELL, CN = W.CN, HALF = W.HALF ?? CELL * CN / 2;
  const i0 = Math.max(0, Math.floor((cx - R + HALF) / CELL)), i1 = Math.min(CN - 1, Math.floor((cx + R + HALF) / CELL));
  const j0 = Math.max(0, Math.floor((cz - R + HALF) / CELL)), j1 = Math.min(CN - 1, Math.floor((cz + R + HALF) / CELL));
  for (const [name, kind] of Object.entries(W.kinds || {})) {
    if (!(kind.h >= T.minTall) || !kind.geos || !kind.pos || !kind.cells) continue;
    if (!kind._ext) kind._ext = shapeOf(kind.geos[0]);
    const E = kind._ext, P = kind.pos;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const idx of kind.cells[j * CN + i] || []) {
      const x = P[idx * 4], y = P[idx * 4 + 1], z = P[idx * 4 + 2], s = P[idx * 4 + 3];
      if (Math.hypot(x - cx, z - cz) > R) continue;
      const tree = kind.h >= T.treeTall;
      out.push({ kind: name, idx, x, z, y, top: y + E.top * s, r: E.r * s * T.crownK, trunk: (kind.solid || 0.3) * s, crownY: y + (tree ? E.crown * s : 0), hideable: true });
    }
  }
  // Mirrormere: MereMarks' boxes are measured in the world (its list has no r or y)
  for (const it of (marks && marks.list) || []) {
    if ((T.openLandmarks || []).includes(it.kind) || !it.box || !Number.isFinite(it.box.min.x)) continue;
    const b = it.box, r = Math.max(1, ...[[b.min.x, b.min.z], [b.max.x, b.min.z], [b.min.x, b.max.z], [b.max.x, b.max.z]].map(([x, z]) => Math.hypot(x - it.x, z - it.z)) ) * 0.7;
    if (Math.hypot(it.x - cx, it.z - cz) < R + r) out.push({ kind: 'landmark', name: it.name, x: it.x, z: it.z, y: b.min.y, top: b.max.y, r, trunk: r, crownY: b.min.y, hideable: false });
  }
  return out;
}
function shapeOf(g) {
  const P = g.attributes.position.array; let r = 0, top = 0;
  for (let i = 0; i < P.length; i += 3) { r = Math.max(r, Math.hypot(P[i], P[i + 2])); top = Math.max(top, P[i + 1]); }
  let crown = top; for (let i = 0; i < P.length; i += 3) if (Math.hypot(P[i], P[i + 2]) > r * T.crownFrom) crown = Math.min(crown, P[i + 1]);
  return { r, top, crown: Math.max(0, crown) };
}
function blocks(o, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  for (let k = 1; k < 12; k++) {
    const t = k / 12; if (t > 0.94) break;
    const x = a.x + dx * t, y = a.y + (b.y - a.y) * t, z = a.z + dz * t;
    if (y > o.top) continue;
    if (Math.hypot(x - o.x, z - o.z) < (y >= o.crownY ? o.r : o.trunk)) return true;
  }
  return false;
}
function groundBlocks(world, a, b) {
  for (let k = 1; k < 10; k++) { const t = k / 10, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = a.y + (b.y - a.y) * t; if (world.h(x, z) > y - T.groundClear) return true; }
  return false;
}

// a shot fitted by measurement (isle_stage.js fitShot, unchanged)
const SCR = new THREE.PerspectiveCamera();
export function fitShot(cam, world, pts, fwd, pitchDeg, box) {
  SCR.fov = cam.fov; SCR.aspect = cam.aspect; SCR.near = 0.1; SCR.far = 2000; SCR.updateProjectionMatrix();
  const p = pitchDeg * Math.PI / 180, view = V3(fwd.x * Math.cos(p), -Math.sin(p), fwd.z * Math.cos(p)).normalize();
  const c = pts.reduce((a, q) => a.add(q), V3()).multiplyScalar(1 / pts.length);
  const bw = box.x[1] - box.x[0], bh = box.y[1] - box.y[0], bc = [(box.x[0] + box.x[1]) / 2, (box.y[0] + box.y[1]) / 2];
  const look = c.clone(), pos = V3();
  const place = (d) => { pos.copy(look).addScaledVector(view, -d); SCR.position.copy(pos); SCR.lookAt(look); SCR.updateMatrixWorld(); SCR.matrixWorldInverse.copy(SCR.matrixWorld).invert(); };
  const ext = () => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false; for (const q of pts) { const v = q.clone().project(SCR); if (v.z > 1 || v.z < -1) behind = true; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1, behind }; };
  let d = T.dMin;
  for (let pass = 0; pass < 3; pass++) {
    let lo = T.dMin, hi = T.dMax;
    for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2; place(m); const e = ext(); if (!e.behind && e.x1 - e.x0 <= bw && e.y1 - e.y0 <= bh) hi = m; else lo = m; }
    d = hi; place(d);
    const e = ext(), sx = (e.x0 + e.x1) / 2 - bc[0], sy = (e.y0 + e.y1) / 2 - bc[1];
    const right = V3().setFromMatrixColumn(SCR.matrixWorld, 0), up = V3().setFromMatrixColumn(SCR.matrixWorld, 1);
    const half = Math.tan(SCR.fov * Math.PI / 360) * d;
    look.addScaledVector(right, sx * half * SCR.aspect).addScaledVector(up, sy * half);
  }
  place(d);
  for (let k = 0; k < 24; k++) {
    const e = ext(); if (!e.behind && e.x0 >= box.x[0] && e.x1 <= box.x[1] && e.y0 >= box.y[0] && e.y1 <= box.y[1]) break;
    d *= 1.05; place(d);
    const f = ext(), right = V3().setFromMatrixColumn(SCR.matrixWorld, 0), up = V3().setFromMatrixColumn(SCR.matrixWorld, 1), half = Math.tan(SCR.fov * Math.PI / 360) * d;
    look.addScaledVector(right, ((f.x0 + f.x1) / 2 - bc[0]) * half * SCR.aspect).addScaledVector(up, ((f.y0 + f.y1) / 2 - bc[1]) * half); place(d);
  }
  const gy = Math.max(world.h(pos.x, pos.z), world.wlAt ? world.wlAt(pos.x, pos.z) : -1e9) + T.camAbove;      // (on the roof the camera is far above this) if (pos.y < gy) { const lift = gy - pos.y; pos.y += lift; look.y += lift * 0.5; }      // (Mirrormere: above the water too)
  return { pos: pos.clone(), look: look.clone(), d };
}

// the points a shot must show: a witch (feet to hat, her arms), a foe (Mirrormere: its own height and reach, stage.tall/wide)
export function bodyPts(kind, p) {
  if (kind === 'witch') { const r = T.witchWide; return [V3(p.x, p.y + 0.05, p.z), V3(p.x, p.y + T.witchTall, p.z), V3(p.x + r, p.y + 1.3, p.z), V3(p.x - r, p.y + 1.3, p.z), V3(p.x, p.y + 1.3, p.z + r), V3(p.x, p.y + 1.3, p.z - r)]; }
  const tall = T.tall[kind] ?? 1.5, r = T.wide[kind] ?? 0.6, y = p.y + tall * 0.55, y0 = BIG(kind) ? p.y + 0.4 : p.y + 0.05;
  return [V3(p.x, y0, p.z), V3(p.x, p.y + tall, p.z), V3(p.x + r, y, p.z), V3(p.x - r, y, p.z), V3(p.x, y, p.z + r), V3(p.x, y, p.z - r)];
}
export const midOf = pts => pts.reduce((a, q) => a.add(q), V3()).multiplyScalar(1 / pts.length);
// where something stands: on the ground, or (Mirrormere) on the water where it is deeper
const standY = (W, v) => Math.max(W.h(v.x, v.z), W.wlAt ? W.wlAt(v.x, v.z) : -1e9);

// the stage's people and shots, for a centre c0, a facing dir and the foes' keys
export function layout(P, keys, c0, dir, foeAt0, roofY = null) {
  const W = P.world, perp = V3(dir.z, 0, -dir.x), at = (v) => { v.y = roofY != null ? roofY : W.h(v.x, v.z); return v; }, atF = (v) => { v.y = roofY != null ? roofY : standY(W, v); return v; };
  const apart = roofY != null ? GS.apart : T.apart, heroes = [at(c0.clone().addScaledVector(perp, apart)), at(c0.clone().addScaledVector(perp, -apart))];
  const foeAt = foeAt0 ? foeAt0.clone() : atF(c0.clone().addScaledVector(dir, T.ahead));
  const n = keys.length, foes = keys.length === 1 && BIG(keys[0]) ? [foeAt] : keys.map((k, i) => atF(foeAt.clone().addScaledVector(perp, (i - (n - 1) / 2) * T.spread * (n > 2 ? 1.5 : 1) * 1)));
  const big = keys.some(BIG);
  const hp = heroes.map(h => bodyPts('witch', h)), fp = foes.map((f, i) => bodyPts(keys[i], f));
  return { c0, dir, perp, heroes, foes, foeAt, hp, fp, keys, big, fk: big ? 'wrecklight' : keys[0], roofY };
}
export function shotsFor(P, L, box, which = 'all') {
  const cam = P.camera, W = P.world, out = {};
  out.wide = fitShot(cam, W, [...L.hp.flat(), ...L.fp.flat()], L.dir, pitchOf(L), box);
  if (which === 'wide') return out;
  out.cast = L.heroes.map((h, i) => L.foes.map((f, j) => castShot(P, L, i, j, box)));
  return out;
}
export function castShot(P, L, i, j, box) {
  const h = L.heroes[i], f = L.foes[j], side = i === 0 ? 1 : -1;
  const to = V3(f.x - h.x, 0, f.z - h.z).normalize(), a = side * (L.big ? T.castTurnMoon : T.castTurn) * Math.PI / 180;
  const fwd = V3(to.x * Math.cos(a) + to.z * Math.sin(a), 0, -to.x * Math.sin(a) + to.z * Math.cos(a));
  return fitShot(P.camera, P.world, [...L.hp[i], ...L.fp[j]], fwd, pitchOf(L, true), box);
}
export function inTheWay(P, L, shots, blk) {
  const hit = new Set(), W = P.world; let ground = 0;
  const lines = [], actors = [...L.hp, ...L.fp];
  for (const a of actors) lines.push([shots.wide.pos, midOf(a)], [shots.wide.pos, a[a.length - 1]]);
  if (shots.cast) shots.cast.forEach((row, i) => row.forEach((s, j) => { for (const a of [L.hp[i], L.fp[j]]) lines.push([s.pos, midOf(a)], [s.pos, a[a.length - 1]]); }));
  for (const [a, b] of lines) { if (groundBlocks(W, a, b)) ground++; for (const o of blk) if (!hit.has(o) && blocks(o, a, b)) hit.add(o); }
  for (const o of blk) { if (hit.has(o)) continue; for (const a of actors) { const q = a[0]; if (Math.hypot(q.x - o.x, q.z - o.z) < o.trunk + T.standClear) { hit.add(o); break; } } }
  return { hit: [...hit], ground };
}
// good ground: the witches dry, the foes on dry ground or in the shallows (stage.wade), well inside the land's edge
export function groundOK(P, L, blk, avoid = []) {
  const W = P.world;
  let lo = 1e9, hi = -1e9;
  for (const q of L.heroes) { if (W.h(q.x, q.z) < W.wlAt(q.x, q.z) + T.dry) return false; lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
  if (!L.big) for (const q of L.foes) { if (W.h(q.x, q.z) < W.wlAt(q.x, q.z) - T.wade) return false; lo = Math.min(lo, W.h(q.x, q.z)); hi = Math.max(hi, W.h(q.x, q.z)); }
  for (const q of [...L.heroes, ...L.foes]) if (W.wallDist && W.wallDist(q.x, q.z) < T.wall) return false;
  if (!L.big && hi - lo > T.steep) return false;
  for (const o of blk) if (!o.hideable) for (const q of [...L.heroes, ...L.foes]) if (Math.hypot(q.x - o.x, q.z - o.z) < o.r + T.landmarkClear) return false;
  for (const a of avoid) for (const q of [...L.heroes, ...L.foes]) if (Math.hypot(q.x - a.x, q.z - a.z) < T.animalClear) return false;
  return true;
}
const turnOf = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// The Stormwall: how walled in a stage is. The land is cliffs and cuttings: a stage on a ledge of the cliff road, or
// under a goat crag, put the witches against a wall of rock and the camera, looking down at its pitch, saw only the
// slope. Count the spots round each one standing (8 ways, at 3 m and 6 m) where the ground rises over them by more
// than T.wallRise there, and the spots round the stage's middle (at 10 m) that rise past the camera's own height.
const WAYS = [...Array(8)].map((_, k) => [Math.sin(k / 8 * Math.PI * 2), Math.cos(k / 8 * Math.PI * 2)]);
export function wallsOf(P, L) {
  const W = P.world, R = T.wallRise || [2.5, 4.5], D = T.wallAt || [3, 6];
  let n = 0;
  for (const q of [...L.heroes, ...L.foes]) for (const [sx, sz] of WAYS) for (let k = 0; k < D.length; k++) if (W.h(q.x + sx * D[k], q.z + sz * D[k]) - q.y > R[k]) n++;
  return n;
}
function pick(P, keys, from, dir0, avoid, rings, blk, box) {
  const W = P.world, cands = [], a0 = Math.atan2(dir0.x, dir0.z);
  for (const r of rings) for (let s = 0; s < (r ? T.spokes : 1); s++) {
    const b = s / T.spokes * Math.PI * 2, c0 = V3(from.x + Math.sin(b) * r, 0, from.z + Math.cos(b) * r); c0.y = W.h(c0.x, c0.z);
    for (let k = 0; k < T.facings; k++) { const a = a0 + k / T.facings * Math.PI * 2; cands.push({ c0, dir: V3(Math.sin(a), 0, Math.cos(a)), moved: r, turn: turnOf(a, a0) }); }
  }
  let best = null, tried = 0, good = 0;
  for (const c of cands) {
    tried++;
    const L = layout(P, keys, c.c0, c.dir);
    if (!groundOK(P, L, blk, avoid)) continue;
    good++;
    const cheap = T.cost.moved * c.moved + T.cost.turn * c.turn; if (best && cheap >= best.cost) continue;
    const walls = wallsOf(P, L), cheap2 = cheap + (T.cost.walls || 0) * walls; if (best && cheap2 >= best.cost) continue;
    const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk);
    const lm = w.hit.filter(o => !o.hideable).length;
    const cost = cheap2 + T.cost.hidden * w.hit.length + T.cost.landmark * lm + T.cost.ground * w.ground + T.cost.far * Math.max(0, shots.wide.d - T.dFar);
    if (!best || cost < best.cost) best = { cost, L, shots, hit: w.hit, lm, ground: w.ground, walls, moved: c.moved, turn: c.turn };
  }
  return { best, tried, good };
}

// choose the stage for snarls or a husk: the clearest good ground near where they stood (isle_stage.js chooseStage).
// The Stormwall's own: walled-in ground costs (wallsOf), and where nothing near is good, open, and clear of the
// ground in the shots, the search goes on out to T.farRings (the cliff road runs on narrow ledges).
export function chooseStage(P, keys, from, dir0, avoid = []) {
  const W = P.world, box = T.box;
  let blk = blockersNear(W, P.marks, from.x, from.z, T.search + T.reach);
  let { best, tried, good } = pick(P, keys, from, dir0, avoid, T.rings, blk, box);
  const poor = b => !b || b.ground > 0 || b.lm > 0 || b.walls > (T.wallsOK ?? 2);
  if (poor(best) && T.farRings) {
    const far = Math.max(...T.farRings), blk2 = blockersNear(W, P.marks, from.x, from.z, far + T.reach);
    const r2 = pick(P, keys, from, dir0, avoid, T.farRings, blk2, box);
    tried += r2.tried; good += r2.good;
    if (r2.best && (!best || r2.best.cost < best.cost)) { best = r2.best; blk = blk2; }
  }
  if (!best) { const L = layout(P, keys, V3(from.x, W.h(from.x, from.z), from.z), dir0); const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk); best = { cost: 1e9, L, shots, hit: w.hit, lm: 0, ground: w.ground, walls: wallsOf(P, L), moved: 0, turn: 0 }; }
  best.tried = tried; best.good = good; best.blk = blk; best.hit = [...best.hit, ...trodden(W, best.L, best.shots, T)];
  return best;
}

// The Stormwall: the gate's stage, on the lighthouse's roof. The Wrecklight in the roof's middle (roof: storm_marks.js
// marks.roof, its floor's height y); the witches back metres from it toward from (where the player stood when it rose),
// apart metres each side, facing it. Always on the roof's floor.
export function gateStage(P, keys, roof, from) {
  const box = T.box;
  const out = V3(from.x - roof.x, 0, from.z - roof.z); if (out.lengthSq() < 1e-4) out.set(Math.sin(roof.yaw || 0), 0, Math.cos(roof.yaw || 0)); out.normalize();
  const c0 = V3(roof.x + out.x * GS.back, roof.y, roof.z + out.z * GS.back);
  const dir = out.clone().multiplyScalar(-1), foeAt = V3(roof.x, roof.y, roof.z);
  const L = layout(P, keys, c0, dir, foeAt, roof.y);
  const blk = blockersNear(P.world, P.marks, c0.x, c0.z, T.search + T.reach), shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk);
  return { cost: 0, L, shots, hit: [...w.hit, ...trodden(P.world, L, shots, T)], lm: w.hit.filter(o => !o.hideable).length, ground: w.ground, moved: 0, turn: 0, tried: 1, good: 1, blk, back: GS.back };
}

// put things out of sight for the fight, and back after (isle_stage.js Hider, unchanged)
export class Hider {
  constructor(world) { this.W = world; this.saved = new Map(); }
  hide(list) {
    let n = 0;
    for (const o of list) {
      if (!o.hideable) continue; const k = this.W.kinds[o.kind], key = o.kind + ':' + o.idx; if (this.saved.has(key)) continue;
      this.saved.set(key, [k, o.idx, k.mats.slice(o.idx * 16, o.idx * 16 + 16)]); k.mats.fill(0, o.idx * 16, o.idx * 16 + 16); n++;
    }
    if (n) this.W.dirtyKinds = true;
    return n;
  }
  restore() { for (const [, [k, idx, m]] of this.saved) k.mats.set(m, idx * 16); const n = this.saved.size; this.saved.clear(); if (n) this.W.dirtyKinds = true; return n; }
  get count() { return this.saved.size; }
}
