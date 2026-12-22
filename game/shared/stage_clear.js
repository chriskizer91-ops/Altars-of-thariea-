// stage_clear.js (Dec 22, 2026): the ground of a staged fight, one for every land. The remade ferns, wheat and bushes stand 1 to 2 m high,
// lower than what the stages counted as "in the way" (minTall 1.9 m), and on the first play on the new ground they hid the small
// foes (a snarl in the wheat of Harvest Downs, a fern leaf across the whole picture on Home Isle). So the low plants in a strip from under
// the camera, past the witches, to just behind the foes are trodden down while the fight lasts: put out of sight and brought back by the
// land's own Hider, as its trees are. Pure sums on the world's own lists: tests can call it.
const LOW = /wheat|corn|fern|bush|scrub|reed|shroom|cane|sedge/;
export function trodden(W, L, shots, T) {
  const out = [], big = L.big || L.fk === 'wraith', cam = shots && shots.wide && shots.wide.pos; if (!W.kinds || !cam || L.roofY != null || !W.CELL) return out;
  const { c0, dir, perp } = L, along = (x, z) => (x - c0.x) * dir.x + (z - c0.z) * dir.z, from = Math.min(-3, along(cam.x, cam.z) - 1), to = along(L.foeAt.x, L.foeAt.z) + (big ? 4 : 2.2);
  const R = Math.max(big ? 3.6 : 3, ...L.foes.map(f => Math.abs((f.x - c0.x) * perp.x + (f.z - c0.z) * perp.z) + (big ? 3 : 1.8)));
  const CELL = W.CELL, CN = W.CN, HALF = W.HALF ?? CELL * CN / 2, mid = (from + to) / 2, mx = c0.x + dir.x * mid, mz = c0.z + dir.z * mid, RR = (to - from) / 2 + R, cl = v => Math.max(0, Math.min(CN - 1, Math.floor((v + HALF) / CELL)));
  for (const [name, k] of Object.entries(W.kinds)) {
    if (!LOW.test(name) || !(k.h < (T.treeTall || 5)) || !k.pos || !k.cells) continue;
    for (let j = cl(mz - RR); j <= cl(mz + RR); j++) for (let i = cl(mx - RR); i <= cl(mx + RR); i++) for (const idx of k.cells[j * CN + i] || []) {
      const x = k.pos[idx * 4], z = k.pos[idx * 4 + 2], u = along(x, z);
      if (u > from && u < to && Math.abs((x - c0.x) * perp.x + (z - c0.z) * perp.z) < R) out.push({ kind: name, idx, x, z, hideable: true });
    }
  }
  return out;
}
