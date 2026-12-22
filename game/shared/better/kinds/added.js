// The door for plants and stones a land did not have before (Dec 22, 2026): kinds ADDED to the region builder's own, for chosen lands.
// Every entry of ADD: { name, lands: /id/, kinds: (Q, world) => [rows as in regions/region.js makeKinds], sow(world, K, R, tools) }.
//   addKinds    puts the rows beside the land's own (called where better/index.js swaps the old ones)
//   sowKinds    lays them out once everything else stands. Its dice are its own, so nothing that stood before moves by a hair; tools.free(x, z, r) says
//               whether a spot is clear of all that stands, tools.put(name, x, z, size, turn, r) puts one there and remembers it
//   clearAdded  when a place, a camp or a great beast clears its ground, the added kinds give way too, a little wider (row.keep metres more; a row with
//               `keep` is always cleared, also where a land clears only kinds it names)
//   seatAdded   just before the first picture: the ground under some was reshaped by the places, so they are set on it again, or let go where it
//               is steep or wet now
// Wired in by patches/added.mjs. Exports no KINDS of its own (better/index.js).
import { DESERT } from './desert.js';
export const KINDS = {};
export const ADD = [DESERT];
export const landId = w => String((w && ((w.D && w.D.id) || w.id || (w.place && w.place.id))) || '');
const here = w => ADD.filter(a => a.lands.test(landId(w)));
export function addKinds(defs, Q, world) {
  const mine = world.addedKinds = []; for (const A of here(world)) for (const d of A.kinds(Q, world)) { defs.push(d); mine.push(d.name); }
}
const dice = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function sowKinds(world, K, clear) {
  if (!world.addedKinds || !world.addedKinds.length) return;
  // what stands already, in 6 m squares: how far each reaches (from its own shape; a tree by its trunk and its lower boughs)
  const S = 6, H = world.HALF, N = Math.ceil(2 * H / S) + 1, G = new Map(), sq = v => Math.max(0, Math.min(N - 1, Math.floor((v + H) / S)));
  const mark = (x, z, r) => { for (let j = sq(z - r); j <= sq(z + r); j++) for (let i = sq(x - r); i <= sq(x + r); i++) { const k = j * N + i, a = G.get(k); if (a) a.push(x, z, r); else G.set(k, [x, z, r]); } };
  const free = (x, z, r) => { for (let j = sq(z - r); j <= sq(z + r); j++) for (let i = sq(x - r); i <= sq(x + r); i++) { const a = G.get(j * N + i); if (a) for (let q = 0; q < a.length; q += 3) if (Math.hypot(a[q] - x, a[q + 1] - z) < a[q + 2] + r) return false; } return true; };
  for (const kd of Object.values(K)) { if (world.addedKinds.includes(kd.name) || !kd.items.length) continue; const g = kd.geos[0]; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; let r = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * 0.85; if (kd.h > 6 && kd.solid && kd.solid < 1) r = Math.min(r, 2.6); for (const t of kd.items) mark(t[0], t[2], r * t[4]); }
  const put = (name, x, z, size, turn, r) => { K[name].items.push([x, world.h(x, z), z, turn, size]); mark(x, z, r); };
  for (const A of here(world)) { let seed = 7; for (const c of A.name + landId(world)) seed = Math.imul(seed, 31) + c.charCodeAt(0); A.sow(world, K, dice(seed), { free, put, clear }); }
}
export function clearAdded(world, spots) {
  if (!world.addedKinds || !world.kinds) return; const C = world.CELL, n = world.CN, H = world.HALF, cl = v => Math.max(0, Math.min(n - 1, Math.floor((v + H) / C)));
  for (const name of world.addedKinds) { const K = world.kinds[name]; if (!K || !K.cells) continue;
    for (const s of spots) { const r = s.r + (K.keep ?? 1); for (let j = cl(s.z - r); j <= cl(s.z + r); j++) for (let i = cl(s.x - r); i <= cl(s.x + r); i++) { const c = j * n + i, a = K.cells[c], k = a.filter(q => Math.hypot(K.pos[q * 4] - s.x, K.pos[q * 4 + 2] - s.z) >= r); if (k.length !== a.length) { K.cells[c] = k; world.dirtyKinds = true; } } } }
}
export function seatAdded(world) {
  if (world.addedSeated) return; world.addedSeated = true;
  for (const name of world.addedKinds || []) { const K = world.kinds[name]; for (let c = 0; c < K.cells.length; c++) { if (!K.cells[c].length) continue; let gone = false;
    const k = K.cells[c].filter(q => { const x = K.pos[q * 4], y = K.pos[q * 4 + 1], z = K.pos[q * 4 + 2], h = world.h(x, z); if (Math.abs(h - y) < 0.02) return true; if (h < world.wlAt(x, z) + 0.4 || world.slopeAt(x, z) > 0.55) { gone = true; return false; }
      K.pos[q * 4 + 1] = h; K.mats[q * 16 + 13] += h - y; return true; }); if (gone) K.cells[c] = k; } }
}
