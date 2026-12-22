// The Glass Desert, step 4 (Dec 14, 2026): where a staged fight stands and where its camera goes.
// Copied from Mirrormere's mere_stage.js (itself Home Isle's isle_stage.js: the clearest good ground near where they stood,
// every shot fitted to the phone screen by measurement, trees and rocks in the way put out of sight for the fight and back
// after). Neither is changed. What is the desert's own (marked "Glass:"):
//   - the foes are rows of the desert's fight table (snarlGlass, husk, hourglass), each with its own height and reach to
//     frame (glass_fights.json stage.tall / wide); the Hourglass is the big one, framed from lower and wider
//   - the gate's stage is always the same: on the Old Burn's floor, the witches out from the Hourglass toward the caravan
//     town, facing it (gateStage)
// Every number: glass_fights.json stage and gateStage.
import * as THREE from 'three';
import F from './glass_fights.json';
import { trodden } from '../shared/stage_clear.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const T = F.stage;
const BIG = k => k === 'hourglass';      // Glass: the great beastie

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
  const gy = Math.max(world.h(pos.x, pos.z), world.wlAt ? world.wlAt(pos.x, pos.z) : -1e9) + T.camAbove; if (pos.y < gy) { const lift = gy - pos.y; pos.y += lift; look.y += lift * 0.5; }      // (Mirrormere: above the water too)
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
export function layout(P, keys, c0, dir, foeAt0) {
  const W = P.world, perp = V3(dir.z, 0, -dir.x), at = (v) => { v.y = W.h(v.x, v.z); return v; }, atF = (v) => { v.y = standY(W, v); return v; };
  const heroes = [at(c0.clone().addScaledVector(perp, T.apart)), at(c0.clone().addScaledVector(perp, -T.apart))];
  const foeAt = foeAt0 ? foeAt0.clone() : atF(c0.clone().addScaledVector(dir, T.ahead));
  const n = keys.length, foes = keys.length === 1 && BIG(keys[0]) ? [foeAt] : keys.map((k, i) => atF(foeAt.clone().addScaledVector(perp, (i - (n - 1) / 2) * T.spread * (n > 2 ? 1.5 : 1) * (k === 'husk' ? 1.4 : 1))));
  const big = keys.some(BIG);
  const hp = heroes.map(h => bodyPts('witch', h)), fp = foes.map((f, i) => bodyPts(keys[i], f));
  return { c0, dir, perp, heroes, foes, foeAt, hp, fp, keys, big, fk: big ? 'hourglass' : keys[0] };
}
export function shotsFor(P, L, box, which = 'all') {
  const cam = P.camera, W = P.world, out = {};
  out.wide = fitShot(cam, W, [...L.hp.flat(), ...L.fp.flat()], L.dir, L.big ? T.pitchBig : T.pitchWide, box);
  if (which === 'wide') return out;
  out.cast = L.heroes.map((h, i) => L.foes.map((f, j) => castShot(P, L, i, j, box)));
  return out;
}
export function castShot(P, L, i, j, box) {
  const h = L.heroes[i], f = L.foes[j], side = i === 0 ? 1 : -1;
  const to = V3(f.x - h.x, 0, f.z - h.z).normalize(), a = side * (L.big ? T.castTurnBig : T.castTurn) * Math.PI / 180;
  const fwd = V3(to.x * Math.cos(a) + to.z * Math.sin(a), 0, -to.x * Math.sin(a) + to.z * Math.cos(a));
  return fitShot(P.camera, P.world, [...L.hp[i], ...L.fp[j]], fwd, L.big ? T.pitchBig : T.pitchCast, box);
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
// good ground: the witches dry, the foes on dry ground or in the shallows (Mirrormere: stage.wade), inside the crater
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

// choose the stage for snarls or a mirrorling: the clearest good ground near where they stood (isle_stage.js chooseStage)
export function chooseStage(P, keys, from, dir0, avoid = [], far = 0) {
  const W = P.world, box = T.box;
  const blk = blockersNear(W, P.marks, from.x, from.z, (far || T.search) + T.reach);
  const cands = [], a0 = Math.atan2(dir0.x, dir0.z);
  for (const r of far ? [26, 34, 44, 56] : T.rings) for (let s = 0; s < (r ? T.spokes : 1); s++) {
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
    const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk);
    const lm = w.hit.filter(o => !o.hideable).length;
    const cost = cheap + T.cost.hidden * w.hit.length + T.cost.landmark * lm + T.cost.ground * w.ground + T.cost.far * Math.max(0, shots.wide.d - T.dFar);
    if (!best || cost < best.cost) best = { cost, L, shots, hit: w.hit, lm, ground: w.ground, moved: c.moved, turn: c.turn };
  }
  if (!best && !far) { const b = chooseStage(P, keys, from, dir0, avoid, 56); if (b.good) return b; }      // (Dec 22, 2026: the new ground is steeper; none good near by: the nearest good ground a little further off)
  if (!best) { const L = layout(P, keys, V3(from.x, W.h(from.x, from.z), from.z), dir0); const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk); best = { cost: 1e9, L, shots, hit: w.hit, lm: 0, ground: w.ground, moved: 0, turn: 0 }; }
  best.tried = tried; best.good = good; best.blk = blk; best.hit = [...best.hit, ...trodden(W, best.L, best.shots, T)];
  return best;
}

// Glass: the gate's stage. The Hourglass stands on the Old Burn's floor where it rose; the witches F.gateStage.ahead metres
// out from it toward the caravan town (toward: where they came from), facing it. Always the same place.
export function gateStage(P, keys, at, toward) {
  const W = P.world, G = F.gateStage, box = T.box;
  const dir0 = V3(at.x - toward.x, 0, at.z - toward.z); if (dir0.lengthSq() < 1e-4) dir0.set(0, 0, 1); dir0.normalize();      // (from the witches to it)
  const foeAt = V3(at.x, 0, at.z); foeAt.y = W.h(at.x, at.z);
  // (Dec 22, 2026) on the new ground the way to the town goes over a dune's back: the witches stood 4 m above the Hourglass and the
  // dune hid half of it from the camera. So they go round it, 15 degrees at a time, to the first side that is level and open.
  let best = null;
  for (let k = 0; k <= 12; k++) for (const sd of k && k < 12 ? [1, -1] : [1]) {
    const a = sd * k * Math.PI / 12, dir = V3(dir0.x * Math.cos(a) + dir0.z * Math.sin(a), 0, dir0.z * Math.cos(a) - dir0.x * Math.sin(a)), c0 = V3(at.x - dir.x * G.ahead, 0, at.z - dir.z * G.ahead); c0.y = W.h(c0.x, c0.z);
    const L = layout(P, keys, c0, dir, keys.some(BIG) ? foeAt : null), eye = shotsFor(P, L, box, 'wide').wide.pos, up = (q, y) => V3(q.x, q.y + y, q.z), hid = [...L.heroes.map(q => up(q, 0.8)), up(foeAt, 1.5), up(foeAt, 5)].filter(q => groundBlocks(W, eye, q)).length;
    const cost = k * 0.25 + 1.2 * Math.max(0, Math.abs(c0.y - foeAt.y) - 1) + Math.abs(L.heroes[0].y - L.heroes[1].y) + 6 * hid + (W.wallDist && Math.min(...L.heroes.map(q => W.wallDist(q.x, q.z))) < T.wall ? 100 : 0);
    if (!best || cost < best.cost) best = { cost, L, c0 };
  }
  const { L, c0 } = best;
  const blk = blockersNear(W, P.marks, c0.x, c0.z, T.search + T.reach), shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk);
  return { cost: 0, L, shots, hit: [...w.hit, ...trodden(P.world, L, shots, T)], lm: w.hit.filter(o => !o.hideable).length, ground: w.ground, moved: Math.hypot(c0.x - at.x, c0.z - at.z), turn: 0, tried: 1, good: 1, blk };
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
