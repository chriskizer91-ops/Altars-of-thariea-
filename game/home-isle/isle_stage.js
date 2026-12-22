// Home Isle, step 4 (Dec 11, 2026): where a staged fight stands and where its camera goes.
// The coordinator's check (Dec 11): in a wood the fight camera could end up inside a tree, with the snarls hidden. The mend:
//   1. the stage: from the ground round the witches (up to fights.json stage.search metres away, every facing), the
//      clearest place is chosen: firm dry ground, not on a landmark, with as little as possible between the camera and
//      each witch and foe; nearer and facing as she faced are better (fights.json stage.cost)
//   2. the camera: each shot is fitted by measurement: it backs away along its view until every witch and foe it must show
//      fits inside the free part of the phone screen (between the foes' bar, the witches' bar and an open menu)
//   3. what still stands in the way: trees, bushes and rocks between a shot's camera and anyone it must show are put out
//      of sight for the length of the fight, and back after (landmarks are never hidden: a stage they would block is not chosen)
// Every number: fights.json stage.
import * as THREE from 'three';
import F from './fights.json';
import { trodden } from '../shared/stage_clear.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const T = F.stage;

// the things that can stand between the camera and the fight: every tree, mushroom cap, bush and rock near the stage
export function blockersNear(world, marks, cx, cz, R) {
  const out = [], W = world, CELL = W.CELL, CN = W.CN, HALF = CELL * CN / 2;
  const i0 = Math.max(0, Math.floor((cx - R + HALF) / CELL)), i1 = Math.min(CN - 1, Math.floor((cx + R + HALF) / CELL));
  const j0 = Math.max(0, Math.floor((cz - R + HALF) / CELL)), j1 = Math.min(CN - 1, Math.floor((cz + R + HALF) / CELL));
  for (const [name, kind] of Object.entries(W.kinds || {})) {
    if (kind.h < T.minTall) continue;                         // (ferns, little mushrooms, lilies, reeds: too low to hide anyone)
    if (!kind._ext) kind._ext = shapeOf(kind.geos[0]);
    const E = kind._ext, P = kind.pos;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const idx of kind.cells[j * CN + i]) {
      const x = P[idx * 4], y = P[idx * 4 + 1], z = P[idx * 4 + 2], s = P[idx * 4 + 3];
      if (Math.hypot(x - cx, z - cz) > R) continue;
      const tree = kind.h >= T.treeTall;
      out.push({ kind: name, idx, x, z, y, top: y + E.top * s, r: E.r * s * T.crownK, trunk: (kind.solid || 0.3) * s, crownY: y + (tree ? E.crown * s : 0), hideable: true });
    }
  }
  for (const it of marks.list) if (Math.hypot(it.x - cx, it.z - cz) < R + it.r) out.push({ kind: 'landmark', name: it.name, x: it.x, z: it.z, y: it.y, top: it.y + it.box.max.y, r: it.r, trunk: it.r, crownY: it.y, hideable: false });
  return out;
}
// a kind's shape, from its own model: how far its branches reach, how tall it is, and how high its crown starts (the lowest
// point that reaches out more than fights.json stage.crownFrom of its widest reach: a fir's branches start near the ground)
function shapeOf(g) {
  const P = g.attributes.position.array; let r = 0, top = 0;
  for (let i = 0; i < P.length; i += 3) { r = Math.max(r, Math.hypot(P[i], P[i + 2])); top = Math.max(top, P[i + 1]); }
  let crown = top; for (let i = 0; i < P.length; i += 3) if (Math.hypot(P[i], P[i + 2]) > r * T.crownFrom) crown = Math.min(crown, P[i + 1]);
  return { r, top, crown: Math.max(0, crown) };
}
// does the straight line a -> b pass through this thing? (its crown above crownY, its trunk below)
function blocks(o, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-6;
  for (let k = 1; k < 12; k++) {                                // (sampled: the last bit, at the one being looked at, is hers)
    const t = k / 12; if (t > 0.94) break;
    const x = a.x + dx * t, y = a.y + (b.y - a.y) * t, z = a.z + dz * t;
    if (y > o.top) continue;
    const d = Math.hypot(x - o.x, z - o.z);
    if (d < (y >= o.crownY ? o.r : o.trunk)) return true;
  }
  void L2; return false;
}
function groundBlocks(world, a, b) {
  for (let k = 1; k < 10; k++) { const t = k / 10, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = a.y + (b.y - a.y) * t; if (world.h(x, z) > y - T.groundClear) return true; }
  return false;
}

// a shot fitted by measurement: the camera looks along fwd (level) tipped down by pitch, and backs away until every point
// projects inside box (screen units, -1..1), then slides so they sit in the middle of it
const SCR = new THREE.PerspectiveCamera();
export function fitShot(cam, world, pts, fwd, pitchDeg, box) {
  SCR.fov = cam.fov; SCR.aspect = cam.aspect; SCR.near = 0.1; SCR.far = 2000; SCR.updateProjectionMatrix();
  const p = pitchDeg * Math.PI / 180, view = V3(fwd.x * Math.cos(p), -Math.sin(p), fwd.z * Math.cos(p)).normalize();
  const c = pts.reduce((a, q) => a.add(q), V3()).multiplyScalar(1 / pts.length);
  const bw = box.x[1] - box.x[0], bh = box.y[1] - box.y[0], bc = [(box.x[0] + box.x[1]) / 2, (box.y[0] + box.y[1]) / 2];
  let look = c.clone(), pos = V3();
  const place = (d) => { pos.copy(look).addScaledVector(view, -d); SCR.position.copy(pos); SCR.lookAt(look); SCR.updateMatrixWorld(); SCR.matrixWorldInverse.copy(SCR.matrixWorld).invert(); };
  const ext = () => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false; for (const q of pts) { const v = q.clone().project(SCR); if (v.z > 1 || v.z < -1) behind = true; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1, behind }; };
  let d = T.dMin;
  for (let pass = 0; pass < 3; pass++) {
    let lo = T.dMin, hi = T.dMax;
    for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2; place(m); const e = ext(); if (!e.behind && e.x1 - e.x0 <= bw && e.y1 - e.y0 <= bh) hi = m; else lo = m; }
    d = hi; place(d);
    const e = ext(), sx = (e.x0 + e.x1) / 2 - bc[0], sy = (e.y0 + e.y1) / 2 - bc[1];
    const right = V3().setFromMatrixColumn(SCR.matrixWorld, 0), up = V3().setFromMatrixColumn(SCR.matrixWorld, 1);
    const half = Math.tan(SCR.fov * Math.PI / 360) * d;      // (screen units to metres, at the fitted distance)
    look.addScaledVector(right, sx * half * SCR.aspect).addScaledVector(up, sy * half);
  }
  place(d);
  // check by measurement: if anyone still falls outside the box (near and far ones shift by different amounts as the camera
  // slides), back away a little more, and centre again, until all fit
  for (let k = 0; k < 24; k++) {
    const e = ext(); if (!e.behind && e.x0 >= box.x[0] && e.x1 <= box.x[1] && e.y0 >= box.y[0] && e.y1 <= box.y[1]) break;
    d *= 1.05; place(d);
    const f = ext(), right = V3().setFromMatrixColumn(SCR.matrixWorld, 0), up = V3().setFromMatrixColumn(SCR.matrixWorld, 1), half = Math.tan(SCR.fov * Math.PI / 360) * d;
    look.addScaledVector(right, ((f.x0 + f.x1) / 2 - bc[0]) * half * SCR.aspect).addScaledVector(up, ((f.y0 + f.y1) / 2 - bc[1]) * half); place(d);
  }
  const gy = world.h(pos.x, pos.z) + T.camAbove; if (pos.y < gy) { const lift = gy - pos.y; pos.y += lift; look.y += lift * 0.5; }
  return { pos: pos.clone(), look: look.clone(), d };
}

// the points a shot must show: a witch (feet to hat), a snarl (its knot), the wraith (its feet to its crown)
export function bodyPts(kind, p, tall) {
  if (kind === 'wraith') { const r = T.wraithWide, y = p.y + tall * 0.55; return [V3(p.x, p.y + 0.6, p.z), V3(p.x, p.y + tall, p.z), V3(p.x + r, y, p.z), V3(p.x - r, y, p.z), V3(p.x, y, p.z + r), V3(p.x, y, p.z - r)]; }      // (its arms and the stones that circle it)
  if (kind === 'snarl') return [V3(p.x, p.y + 0.1, p.z), V3(p.x, p.y + F.snarl.size * 1.3 + F.snarl.lift, p.z)];
  const r = T.witchWide;      // (her hat brim and her arms as she casts)
  return [V3(p.x, p.y + 0.05, p.z), V3(p.x, p.y + T.witchTall, p.z), V3(p.x + r, p.y + 1.3, p.z), V3(p.x - r, p.y + 1.3, p.z), V3(p.x, p.y + 1.3, p.z + r), V3(p.x, p.y + 1.3, p.z - r)];
}
export const midOf = pts => pts.reduce((a, q) => a.add(q), V3()).multiplyScalar(1 / pts.length);

// the stage's people and shots, for a centre c0 and a facing dir
export function layout(P, kind, c0, dir, nFoes, foeAt0, tall) {
  const W = P.world, perp = V3(dir.z, 0, -dir.x), at = (v) => { v.y = W.h(v.x, v.z); return v; };
  const heroes = [at(c0.clone().addScaledVector(perp, T.apart)), at(c0.clone().addScaledVector(perp, -T.apart))];
  const foeAt = foeAt0 ? foeAt0.clone() : at(c0.clone().addScaledVector(dir, T.ahead));
  const foes = kind === 'wraith' ? [foeAt] : Array.from({ length: nFoes }, (_, i) => at(foeAt.clone().addScaledVector(perp, (i - (nFoes - 1) / 2) * T.spread * (nFoes > 2 ? 1.5 : 1))));
  const fk = kind === 'wraith' ? 'wraith' : 'snarl';
  const hp = heroes.map(h => bodyPts('witch', h)), fp = foes.map(f => bodyPts(fk, f, tall));
  return { c0, dir, perp, heroes, foes, foeAt, hp, fp, fk };
}
export function shotsFor(P, L, box, which = 'all') {
  const cam = P.camera, W = P.world, big = L.fk === 'wraith', out = {};
  out.wide = fitShot(cam, W, [...L.hp.flat(), ...L.fp.flat()], L.dir, big ? T.pitchWraith : T.pitchWide, box);
  if (which === 'wide') return out;
  out.cast = L.heroes.map((h, i) => L.foes.map((f, j) => castShot(P, L, i, j, box)));
  return out;
}
// as she casts: from behind her shoulder on her outer side (fights.json stage.castTurn degrees off her back), so she and
// the one she casts at are both in the picture, and she is never seen side-on
export function castShot(P, L, i, j, box) {
  const h = L.heroes[i], f = L.foes[j], side = i === 0 ? 1 : -1;
  const to = V3(f.x - h.x, 0, f.z - h.z).normalize(), a = side * (L.fk === 'wraith' ? T.castTurnWraith : T.castTurn) * Math.PI / 180;
  const fwd = V3(to.x * Math.cos(a) + to.z * Math.sin(a), 0, -to.x * Math.sin(a) + to.z * Math.cos(a));      // (turned toward her outer side)
  return fitShot(P.camera, P.world, [...L.hp[i], ...L.fp[j]], fwd, L.fk === 'wraith' ? T.pitchWraith : T.pitchCast, box);
}
// everything that stands between the shots' cameras and the ones they show
export function inTheWay(P, L, shots, blk) {
  const hit = new Set(), W = P.world; let ground = 0;
  const lines = [];
  const actors = [...L.hp, ...L.fp];
  for (const a of actors) lines.push([shots.wide.pos, midOf(a)], [shots.wide.pos, a[a.length - 1]]);
  if (shots.cast) shots.cast.forEach((row, i) => row.forEach((s, j) => { for (const a of [L.hp[i], L.fp[j]]) lines.push([s.pos, midOf(a)], [s.pos, a[a.length - 1]]); }));
  for (const [a, b] of lines) { if (groundBlocks(W, a, b)) ground++; for (const o of blk) if (!hit.has(o) && blocks(o, a, b)) hit.add(o); }
  // anything standing on the stage itself
  for (const o of blk) { if (hit.has(o)) continue; for (const a of actors) { const q = a[0]; if (Math.hypot(q.x - o.x, q.z - o.z) < o.trunk + T.standClear) { hit.add(o); break; } } }
  return { hit: [...hit], ground };
}
// is this stage on good ground? (dry, not on a landmark, not too steep, on the island)
function groundOK(P, L, blk, avoid = []) {
  const W = P.world, pts = [...L.heroes, ...L.foes];
  let lo = 1e9, hi = -1e9;
  for (const q of pts) { if (W.h(q.x, q.z) < W.wlAt(q.x, q.z) + T.dry) return false; if (W.edgeAt && W.edgeAt(q.x, q.z) > T.edge) return false; lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
  if (L.fk !== 'wraith' && hi - lo > T.steep) return false;
  for (const o of blk) if (!o.hideable) for (const q of pts) if (Math.hypot(q.x - o.x, q.z - o.z) < o.r + T.landmarkClear) return false;
  for (const a of avoid) for (const q of pts) if (Math.hypot(q.x - a.x, q.z - a.z) < T.animalClear) return false;      // (Dec 11: not on a cursed animal's ground)
  return true;
}

// choose the stage: the clearest good ground near where they stood
export function chooseStage(P, kind, from, dir0, nFoes, wraith, avoid = []) {
  const W = P.world, box = T.box, tall = wraith ? wraith.tall : 0;
  const blk = blockersNear(W, P.marks, from.x, from.z, T.search + T.reach);
  const cands = [];
  if (kind === 'wraith') {
    const foeAt = V3(wraith.x, W.h(wraith.x, wraith.z), wraith.z);
    for (const dist of T.wraithDist) for (let k = 0; k < T.facings; k++) {
      const a = Math.atan2(dir0.x, dir0.z) + k / T.facings * Math.PI * 2, dir = V3(Math.sin(a), 0, Math.cos(a));
      const c0 = foeAt.clone().addScaledVector(dir, -dist); c0.y = W.h(c0.x, c0.z);
      cands.push({ c0, dir, foeAt, moved: Math.hypot(c0.x - from.x, c0.z - from.z), turn: Math.abs(Math.atan2(Math.sin(a - Math.atan2(dir0.x, dir0.z)), Math.cos(a - Math.atan2(dir0.x, dir0.z)))) });
    }
  } else {
    for (const r of T.rings) for (let s = 0; s < (r ? T.spokes : 1); s++) {
      const b = s / T.spokes * Math.PI * 2, c0 = V3(from.x + Math.sin(b) * r, 0, from.z + Math.cos(b) * r); c0.y = W.h(c0.x, c0.z);
      for (let k = 0; k < T.facings; k++) { const a = Math.atan2(dir0.x, dir0.z) + k / T.facings * Math.PI * 2, dir = V3(Math.sin(a), 0, Math.cos(a)); cands.push({ c0, dir, moved: r, turn: Math.abs(Math.atan2(Math.sin(a - Math.atan2(dir0.x, dir0.z)), Math.cos(a - Math.atan2(dir0.x, dir0.z)))) }); }
    }
  }
  let best = null, tried = 0, good = 0;
  for (const c of cands) {
    tried++;
    const L = layout(P, kind, c.c0, c.dir, nFoes, c.foeAt, tall);
    if (!groundOK(P, L, blk, avoid)) continue;
    good++;
    const cheap = T.cost.moved * c.moved + T.cost.turn * c.turn; if (best && cheap >= best.cost) continue;
    const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk);
    const lm = w.hit.filter(o => !o.hideable).length;
    const cost = cheap + T.cost.hidden * w.hit.length + T.cost.landmark * lm + T.cost.ground * w.ground + T.cost.far * Math.max(0, shots.wide.d - T.dFar);
    if (!best || cost < best.cost) best = { cost, L, shots, hit: w.hit, lm, ground: w.ground, moved: c.moved, turn: c.turn };
  }
  if (!best && avoid.length) return chooseStage(P, kind, from, dir0, nFoes, wraith, []);      // (Dec 22, 2026: cursed animals all round: rather near one of them than 17 m off on the hillside where she stood)
  if (!best) { const L = layout(P, kind, V3(from.x, W.h(from.x, from.z), from.z), dir0, nFoes, kind === 'wraith' ? V3(wraith.x, W.h(wraith.x, wraith.z), wraith.z) : null, tall); const shots = shotsFor(P, L, box), w = inTheWay(P, L, shots, blk); best = { cost: 1e9, L, shots, hit: w.hit, lm: 0, ground: w.ground, moved: 0, turn: 0 }; }
  best.tried = tried; best.good = good; best.blk = blk; best.hit = [...best.hit, ...trodden(W, best.L, best.shots, T)];
  return best;
}

// put things out of sight for the fight, and back after (their place in the world's own list, so the world redraws them)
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
