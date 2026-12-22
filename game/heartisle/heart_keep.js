// Hearthstone Keep on the Heartisle (Dec 14, 2026): Eleven Altars' own keep (game/src/heartisle/keep.js), ported to this
// game. Everything Eleven Altars places is placed here the same, FULL SIZE, from its own plan (layout.mjs): the ring
// wall and its ten towers, the gate, the great hall with the greatest altar in it, the keep tower, the hall of hats and
// veils with the First Coven's statues (hooded and veiled: never a face), a brazier on every tower, and the drowned
// causeway. What is changed for this game, each marked "Altars:":
//   - this game's z runs south (Eleven Altars': north). The whole keep is mirrored north-south: each baked piece's model
//     is mirrored in its own z (mirrorZ: positions, normals and the triangles' winding) and turned the opposite way, so
//     every stone, window and breach stands exactly where Eleven Altars has it by compass; the greatest altar's group is
//     mirrored the same way (scale z = -1). Collision and floors are worked in Eleven Altars' own frame, unchanged.
//   - the pieces' pictures are the page's smaller copies (tools/heartisle/slim_keep.py: models unchanged, pictures at
//     1024 px and less), so the land's own pieces fit its 6 MB.
//   - the road and the causeway are at a third of their length (heart_layout.js ROAD).
//   - the Rite of Ten Roots does not light the greatest altar here: the beams meet on the star (the rite), and the
//     altar is lit later, by the witches, when it has all it asks (heart_growth.js), as every great altar in this game.
//   - the room under the keep (heart_layout.js ROOM): Eleven Altars has none; built here from its own pieces (see room()).
import * as THREE from 'three';
import { CAUSE_TOP, RING, TOWERS, WALLS, GATE, HALL, STATUE_HALL, CAUSEWAY, ROAD, COAST, ROOM, keepSite } from './heart_layout.js';
import { greatestAltar2, ALTAR_FLOOR } from 'ea/heartisle/altar.js';
import { Statue } from 'ea/props/statues.js';
import { Brazier } from 'ea/props/braziers.js';
import { WL } from 'ea/world.js';
import { smooth } from 'ea/noise.js';
import { keepGeometry, keepMaterial, KEEP_NAMES } from '../../assets/3d/kits/keepstone.js';      // (Dec 22) the keep's ten pieces, built again on the same plan (tools/models/places/keep.py)
import { PavedRoad } from '../../assets/3d/kits/causeway.js';                                   // (Dec 22) the drowned causeway's paving, in the Stormwall's stones, this island's colour

const DEG = Math.PI / 180, { sin, cos, atan2, hypot, abs, max, min, PI } = Math;
export const KEEP = { world: null, altar: null, braziers: [], statues: [], rite: null, site: null, items: [], road: null };
const site = W => keepSite(W);

// Altars: the keep frame (Eleven Altars': +z north) and this world (+z south)
const W2K = (S, x, z) => [x - S.x, S.z - z];
const K2W = (S, x, z) => [S.x + x, S.z - z];

// ------------------------------------------------------------------ the old road and the drowned causeway (Eleven Altars' roadAt)
let RD = null;
function roadOf(world) {
  if (RD && RD.world === world) return RD;
  const S = site(world), P = ROAD.map(([x, z]) => [x, z]);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); }
  return (RD = { world, S, P, box: [x0 - 60, x1 + 60, z0 - 60, z1 + 60] });
}
export function roadAt(world, x, z, extra = 0) {
  const R = roadOf(world), [bx0, bx1, bz0, bz1] = R.box, [lx, lz] = W2K(R.S, x, z); if (lx < bx0 || lx > bx1 || lz < bz0 || lz > bz1) return null;
  let best = 1e9, bi = 0, bt = 0;
  for (let i = 0; i < R.P.length - 1; i++) {
    const [ax, az] = R.P[i], [cx, cz] = R.P[i + 1], vx = cx - ax, vz = cz - az, t = max(0, min(1, ((lx - ax) * vx + (lz - az) * vz) / (vx * vx + vz * vz)));
    const d = hypot(lx - ax - vx * t, lz - az - vz * t); if (d < best) { best = d; bi = i; bt = t; }
  }
  const w = CAUSEWAY.w + (bi >= COAST ? 0 : -1.5);
  if (best > w * 0.5 + 30 + extra) return null;
  const [ax, az] = R.P[bi], [cx, cz] = R.P[bi + 1], [px, pz] = K2W(R.S, ax + (cx - ax) * bt, az + (cz - az) * bt);
  return { d: best, i: bi, t: bt, x: px, z: pz, y: world.mapH(px, pz), w, drowned: bi + bt >= COAST - 0.02 };
}

// ------------------------------------------------------------------ the plan, in the keep's own frame (Eleven Altars' plan(), unchanged)
function plan() {
  const out = [];
  WALLS.forEach(w => { const b = 36 * (w.k + 1); out.push([w.gate ? 'curtain_gate' : (w.k % 2 ? 'curtain' : 'curtain_b'), w.x, w.z, b * DEG + PI]); });
  TOWERS.forEach(t => out.push([t.broken ? 'tower_broken' : 'tower', t.x, t.z, t.faces * DEG]));
  const ap = HALL.R * cos(18 * DEG) - 1.1;
  for (let k = 0; k < 10; k++) { const b = 36 * k; out.push([k === 0 ? 'halldoor' : [3, 6, 8].includes(k) ? 'hallwall_ruin' : 'hallwall', sin(b * DEG) * ap, cos(b * DEG) * ap, b * DEG + PI]); }
  out.push(['keeptower', 0, -(HALL.R + 7.4), 0]);
  for (let i = 0; i < 5; i++) out.push(['statuehall', 0, STATUE_HALL.z0 + 6 + 12 * i, -PI / 2]);
  return out;
}
// the drowned causeway, from the shore out along the road's own points: its flat at the floor she walks (WL + CAUSE_TOP), half as wide again as the Stormwall's
function layCauseway(world, S) {
  const P = ROAD.slice(COAST), R = KEEP.road = new PavedRoad({ water: WL, tint: [1.12, 1.12, 1.08], moss: 0.55, wide: CAUSEWAY.w / 5, seed: 23, farD: 55, chunk: 34 });
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = K2W(S, ...P[i]), [bx, bz] = K2W(S, ...P[i + 1]); R.run(ax, az, bx, bz, WL + CAUSE_TOP - 0.02, i === P.length - 2 ? { to: 'broken' } : {}); }
  let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = K2W(S, ...P[i]), [bx, bz] = K2W(S, ...P[i + 1]), L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let t = 3 + rnd() * 4; t < L; t += 5 + rnd() * 9) { const sd = rnd() < 0.5 ? -1 : 1, o = sd * (CAUSEWAY.w / 2 + 0.5 + rnd() * 1.5), x = ax + ux * t + uz * o, z = az + uz * t - ux * o; R.block([2, 2, 3, 1, 0][Math.floor(rnd() * 5)], x, max(world.h(x, z), WL - 1.1) + 0.05 + rnd() * 0.14, z, [rnd() * 6.28, (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8], 1 + rnd() * 0.45); } }
  world.scene.add(R.done()); return R;
}

// ------------------------------------------------------------------ Altars: a baked model mirrored in its own z
const MIR = new Map();
function mirrorZ(g) {
  if (MIR.has(g)) return MIR.get(g);
  const m = g.clone(), p = m.attributes.position.array, n = m.attributes.normal.array;
  for (let i = 2; i < p.length; i += 3) p[i] = -p[i];
  for (let i = 2; i < n.length; i += 3) n[i] = n instanceof Int8Array ? max(-127, -n[i]) : -n[i];
  const ix = m.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  m.computeBoundingSphere(); m.computeBoundingBox(); m.userData = { ...g.userData, mirrored: true };
  MIR.set(g, m); return m;
}
const triCount = g => (g.index ? g.index.count : g.attributes.position.count) / 3;

// ------------------------------------------------------------------ the region's kinds: every piece, near and far
const SIZE = { curtain: 14, curtain_b: 14, curtain_gate: 17, tower: 27, tower_broken: 20, hallwall: 18, hallwall_ruin: 13, halldoor: 18, keeptower: 36, statuehall: 10 };
export function keepKinds(Q, grade = m => m) {
  const near = Q.treeD[0] * 3.2, far = Math.max(1500, Q.treeD[2] * 3.5);
  return Object.keys(SIZE).filter(k => KEEP_NAMES.includes(k)).map(k => {
    const mk = lod => { const g = mirrorZ(keepGeometry(k, lod)); g.userData.tris = triCount(g); return g; };
    return { name: 'keep_' + k, lods: [{ build: () => mk(0) }, { build: () => mk(1) }], dist: [near, far], material: () => keepMaterial(), sink: 0, h: SIZE[k], cap: [40, 60] }; });
}
// where each piece stands (world), the greatest altar, the statues and the braziers
export function keepScatter(world, K, o = {}) {
  const S = site(world); KEEP.world = world; KEEP.site = S;
  const y0 = S.h - 0.05;
  KEEP.items = [];
  for (const [k, x, z, rot, y] of plan()) {
    const kind = K['keep_' + k]; if (!kind) continue;
    const [wx, wz] = K2W(S, x, z), wy = y ?? y0;
    kind.items.push([wx, wy, wz, -rot, 1]); KEEP.items.push({ k, x: wx, y: wy, z: wz, rot: -rot });     // Altars: mirrored model, turned -rot
  }
  layCauseway(world, S);
  // the greatest altar in the middle of the great hall. Altars: its group mirrored north-south (each arch faces its
  // tower); 'deck' is a plain group at the dais' middle for what this game stands on it (holders, candles, pieces)
  const A = greatestAltar2(); const outer = new THREE.Group(); outer.position.set(S.x, y0, S.z); A.grp.scale.z = -1; outer.add(A.grp);
  const deck = new THREE.Group(); outer.add(deck); world.scene.add(outer); KEEP.altar = A; KEEP.altarRoot = outer; KEEP.deck = deck;
  if (o.grade) o.grade(A);
  // the statues of the First Coven in the niches of the hall of hats and veils (five bays, two niches each), facing in
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
    const st = new Statue((i + (side > 0 ? 1 : 0)) % 2 ? 'veiled' : 'hooded'); const bz = STATUE_HALL.z0 + 6 + 12 * i;
    const lz = side * (5.5 + 0.25), [wx, wz] = K2W(S, -lz, bz);
    st.root.position.set(wx, y0 + 0.5, wz); st.root.rotation.y = side < 0 ? -PI / 2 : PI / 2; st.root.scale.setScalar(1.3 + 0.05 * ((i * 7 + side) % 3));
    world.scene.add(st.root); KEEP.statues.push(st);
  }
  // a brazier on every tower: on the roof of the whole ones, on the highest stone toward the keep on the broken ones
  const bp = keepGeometry('tower_broken', 0).attributes.position;
  for (const t of TOWERS) {
    const b = new Brazier(); b.root.scale.setScalar(1.8);
    const rot = t.faces * DEG, toC = atan2(-t.x, -t.z);
    let lx = 0, ly = 22.2, lz = 0;
    if (t.broken) {
      const a = toC - rot; let best = -1, by = 16, bx = 0, bzz = 0;
      for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), r = hypot(x, z); if (r < 4.8 || r > 6.4) continue; const va = atan2(x, z), d = abs(((va - a + 3 * PI) % (2 * PI)) - PI); if (d < 0.32 && y > best) { best = y; by = y; bx = x * 0.86; bzz = z * 0.86; } }
      lx = bx; ly = by - 0.15; lz = bzz;
    }
    const kx = t.x + lx * cos(rot) + lz * sin(rot), kz = t.z - lx * sin(rot) + lz * cos(rot), [wx, wz] = K2W(S, kx, kz);
    b.root.position.set(wx, y0 + ly, wz); world.scene.add(b.root);
    // unlit, its mirror looks out toward its great altar. Altars: Eleven Altars' turn, mirrored (-)
    const out = t.faces * DEG; b.groups.mirror.rotation.y = -atan2(-cos(out), sin(out));
    KEEP.braziers.push({ b, t, at: [wx, y0 + ly, wz] });
  }
  // the Rite of Ten Roots: light each tower and turn its mirror to the star. Altars: solving it does not light the altar
  const star = [S.x, y0 + ALTAR_FLOOR.y + 0.1, S.z], lit = new Array(10).fill(false), inn = new Array(10).fill(false);
  KEEP.rite = {
    star, lit, inn, onSolved: null, done: false,
    light(k, on = true) { lit[k] = on; KEEP.braziers[k].b.light(on); this.check(); },
    aimIn(k) { inn[k] = true; KEEP.braziers[k].b.root.updateMatrixWorld(true); KEEP.braziers[k].b.aimAt(star); this.check(); },
    solved() { return lit.every(Boolean) && inn.every(Boolean); },
    check() { if (this.solved() && !this.done) { this.done = true; if (this.onSolved) this.onSolved(); } },
    all() { for (let k = 0; k < 10; k++) { lit[k] = true; KEEP.braziers[k].b.set(true); inn[k] = true; KEEP.braziers[k].b.root.updateMatrixWorld(true); KEEP.braziers[k].b.aimAt(star, 0.01); } this.check(); },
  };
  KEEP.extraTris = A.tris + KEEP.statues.reduce((s, st) => s + (st.P ? st.P.tris : 7400), 0) + KEEP.braziers.reduce((s, b) => s + (b.b.P ? b.b.P.tris : 4400), 0);
  return KEEP;
}
// each frame: the altar, the braziers' fire, near and far by distance (Eleven Altars' keepUpdate)
export function keepUpdate(world, dt, t, cam, off = false) {
  if (!KEEP.altar) return;
  const S = KEEP.site, dA = hypot(cam.x - S.x, cam.z - S.z);
  KEEP.altarRoot.visible = !off && dA < 900; if (KEEP.road) KEEP.road.update(cam, off);
  KEEP.altar.setFar(dA > 110); KEEP.altar.update(dt, t);
  for (const st of KEEP.statues) st.root.visible = !off && hypot(cam.x - st.root.position.x, cam.z - st.root.position.z) < 120;
  for (const { b } of KEEP.braziers) { const d = hypot(cam.x - b.root.position.x, cam.z - b.root.position.z); b.root.visible = !off && (d < 260 || b.lit > 0); b.update(dt); }
}

// ------------------------------------------------------------------ solid stone, and what a witch stands on (Eleven Altars', in its own frame)
let BOX = null, DISC = null;
function solids() {
  if (BOX) return;
  BOX = []; DISC = [];
  const box = (x, z, rot, x0, x1, z0, z1, top, bot = -9) => BOX.push({ x, z, c: cos(rot), s: sin(rot), x0, x1, z0, z1, top, bot });
  for (const [k, x, z, rot] of plan()) {
    if (k === 'curtain' || k === 'curtain_b') {
      const runs = k === 'curtain' ? [[-28.5, -8.2, 10.2], [-8.2, -5, 8.9], [-5, -1.2, 6.6], [-1.2, 2.6, 5.6], [2.6, 5.4, 7.6], [5.4, 28.5, 10.2]] : [[-28.5, 28.5, 10.2]];
      for (const [a, b, top] of runs) box(x, z, rot, a, b, -1.9, 1.9, top);
    } else if (k === 'curtain_gate') {
      for (const [a, b, top] of [[-28.5, -7.6, 10.2], [7.6, 28.5, 10.2]]) box(x, z, rot, a, b, -1.9, 1.9, top);
      box(x, z, rot, -7.6, -3.0, -2.6, 2.6, 15.6); box(x, z, rot, 3.0, 7.6, -2.6, 2.6, 12.4);
    } else if (k === 'tower' || k === 'tower_broken') DISC.push({ x, z, r: 6.9, top: k === 'tower' ? 24.6 : 17 });
    else if (k === 'keeptower') DISC.push({ x, z, r: 7.4, top: 33 });
    else if (k === 'hallwall' || k === 'hallwall_ruin') { box(x, z, rot, -5.6, -1.5, -1.3, 1.3, 16); box(x, z, rot, 1.5, 5.6, -1.3, 1.3, 16); box(x, z, rot, -1.5, 1.5, -1.3, 1.3, 3.2); box(x, z, rot, 3.9, 5.6, -3.3, -1.2, 13); box(x, z, rot, -5.6, -3.9, -3.3, -1.2, 13); }
    else if (k === 'halldoor') { box(x, z, rot, -5.6, -2.5, -1.3, 1.3, 17); box(x, z, rot, 2.5, 5.6, -1.3, 1.3, 17); box(x, z, rot, -2.5, 2.5, -1.3, 1.3, 17, 6.0); box(x, z, rot, 3.9, 5.6, -3.3, -1.2, 13); box(x, z, rot, -5.6, -3.9, -3.3, -1.2, 13); }
    else if (k === 'statuehall') { box(x, z, rot, -6, 6, -6.3, -4.9, 9); box(x, z, rot, -6, 6, 4.9, 6.3, 9); }
  }
  for (let k = 0; k < 10; k++) DISC.push({ x: sin(36 * k * DEG) * 10.2, z: cos(36 * k * DEG) * 10.2, r: 0.95, top: 14.6 });
}
export function keepCollide(world, p, r) {
  const S = KEEP.site || site(world); if (!S) return; solids();
  let [lx, lz] = W2K(S, p.x, p.z); if (lx * lx + lz * lz > 130 * 130) return;
  const y = p.y - S.h;
  for (const B of BOX) {
    if (y > B.top - 0.25 || y < B.bot) continue;
    const dx = lx - B.x, dz = lz - B.z, ax = dx * B.c - dz * B.s, az = dx * B.s + dz * B.c;
    const ex = min(ax - (B.x0 - r), B.x1 + r - ax), ez = min(az - (B.z0 - r), B.z1 + r - az); if (ex <= 0 || ez <= 0) continue;
    let bx = ax, bz = az;
    if (ez < ex) bz = az - (B.z0 + B.z1) / 2 < 0 ? B.z0 - r : B.z1 + r; else bx = ax - (B.x0 + B.x1) / 2 < 0 ? B.x0 - r : B.x1 + r;
    lx = B.x + bx * B.c + bz * B.s; lz = B.z - bx * B.s + bz * B.c;
  }
  for (const D of DISC) {
    if (y > D.top - 0.25) continue;
    const dx = lx - D.x, dz = lz - D.z, d = hypot(dx, dz), rr = D.r + r; if (d >= rr || d < 1e-6) continue;
    lx += dx / d * (rr - d); lz += dz / d * (rr - d);
  }
  const [wx, wz] = K2W(S, lx, lz); p.x = wx; p.z = wz;
}
// what a witch at (x, y, z) can stand on (null: only the land): the dais and its steps, the wall walk and the tower
// roofs (coming down onto them from above), the causeway's paving
export function keepFloor(world, x, y, z) {
  const S = KEEP.site; if (!S) return null; solids();
  const [lx, lz] = W2K(S, x, z), rr = hypot(lx, lz), h = S.h; let f = null;
  if (rr < 9.1) { const top = rr < 1.75 ? 2.68 : rr < 7.3 ? ALTAR_FLOOR.y : rr < 8.16 ? 0.92 : 0.46; f = h + top; }
  if (y - h > 6) {
    for (const B of BOX) { const dx = lx - B.x, dz = lz - B.z, ax = dx * B.c - dz * B.s, az = dx * B.s + dz * B.c; if (ax > B.x0 && ax < B.x1 && az > B.z0 + 0.2 && az < B.z1 - 0.2 && y > h + B.top - 1.2) f = max(f ?? -1e9, h + B.top); }
    for (const D of DISC) if (hypot(lx - D.x, lz - D.z) < D.r - 0.6 && y > h + D.top - 1.5) f = max(f ?? -1e9, h + D.top - (D.top > 24 ? 2.4 : 0));
  }
  const rd = roadAt(world, x, z); if (rd && rd.drowned && rd.d < CAUSEWAY.w * 0.5 - 0.3 && y > WL - 1.6) f = max(f ?? -1e9, WL + CAUSE_TOP);
  return f;
}
// where you are (Eleven Altars' keepWhere)
export function keepWhere(world, p) {
  const S = site(world); if (!S) return null;
  const [x, z] = W2K(S, p.x, p.z), r = hypot(x, z);
  if (r < HALL.R - 1) return r < 10 ? 'At the greatest altar' : 'In the great hall';
  if (abs(x) < STATUE_HALL.w / 2 && z > STATUE_HALL.z0 - 2 && z < STATUE_HALL.z1 + 2) return 'In the hall of hats and veils';
  if (r < RING.R - 4) return 'Inside the ring wall';
  if (r < RING.R + 8) return p.y > S.h + RING.walkY - 1 ? 'On the ring wall' : 'At the ring wall';
  const rd = roadAt(world, p.x, p.z); if (rd && rd.d < rd.w) return rd.drowned ? 'On the drowned causeway' : 'On the old road';
  return null;
}
// the road's ground and paint, for heart_place.js (Eleven Altars' places/heartisle.js bowl, ground, paint)
export function keepPlan(o = {}) { return { plan: plan(), causeway: [] }; }
export { smooth, GATE };
