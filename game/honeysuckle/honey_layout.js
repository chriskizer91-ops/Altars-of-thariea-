// The Honeysuckle Isle (Dec 22, 2026): where everything stands. Christopher: "the honeysuckle witch is like fighting the gnaw
// on a higher plane and once the witches go to her Tower that should be like a point at which they get more power"; "Yes, go
// ahead with the island near Northwood and her four notes as written".
//
// The island is the small wooded one off Aethermoor's west coast on the Tidemark map: atlas (148.0, 1152.0), in the map's own
// tens of metres (that is 1480 m east and 11520 m south on the atlas), at one third of its size here. Its ground is the
// map's; only the tower's floor of ground and the lantern road up to it are made level. x east, z south, metres.
//
// The tower stands on the island's middle ridge with its gate toward the north spit, where Noi's ship sets them down, so the
// whole of it is seen at the end of the road from the first step.
const { hypot, atan2, sin, cos, min, max } = Math;
export const TOWER = { x: -16, z: -22, y: 13.4, r: 33, out: 64 };                  // its middle, the height of its ground, how far that is level, and where it is the map's again
export const SEEN = 0.49;                                                            // which way she is seen from the roof: between two spires, 28 degrees off the back of her seat
export const LANDING = { x: -47, z: -183 };                                          // where Noi's ship sets them down
TOWER.rot = atan2(LANDING.x - TOWER.x, LANDING.z - TOWER.z);                         // the gate's side (the model's +z) looks at the landing
const S = sin(TOWER.rot), C = cos(TOWER.rot);
export const toWorld = (x, z) => ({ x: TOWER.x + x * C + z * S, z: TOWER.z - x * S + z * C });      // the tower's own metres to the island's
export const toTower = (x, z) => { const dx = x - TOWER.x, dz = z - TOWER.z; return { x: dx * C - dz * S, z: dx * S + dz * C }; };
export const ROAD = { from: 24.6, to: 169, w: 4.6, bend: 5.5 };                      // along the tower's +z, from the foot of its steps to the landing
export const roadX = z => ROAD.bend * sin((z - ROAD.from) / (ROAD.to - ROAD.from) * 6.2832) * min(1, max(0, (z - ROAD.from) / 20));
// how far from the road's middle, and how far along it
export function roadAt(x, z) { const p = toTower(x, z); if (p.z < ROAD.from - 8 || p.z > ROAD.to + 6) return null; const d = Math.abs(p.x - roadX(p.z)); return d < 60 ? { d, z: p.z } : null; }
export const roadY = (z, low = 3.7) => { const t = min(1, max(0, (z - ROAD.from - 6) / (ROAD.to - ROAD.from - 16))), k = t * t * (3 - 2 * t); return TOWER.y * (1 - k) + low * k; };

// ---------------------------------------------------------------- the woods: Christopher's own trees, stones and lamps
// { piece: [[x, z, turn, scale], ...] }. W: the island (its heights, its shore), so nothing stands in the sea
export function woods(W) {
  let s = 20261222; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), out = {}, big = [];
  const dry = (x, z, r = 0) => W.h(x, z) > 3.45 && [0, 1, 2, 3].every(q => W.h(x + cos(q * 1.571) * r, z + sin(q * 1.571) * r) > 3.2);
  const put = (p, x, z, k, rot = R() * 6.283) => { (out[p] = out[p] || []).push([x, z, rot, k]); };
  const free = (x, z, r) => big.every(b => hypot(b.x - x, b.z - z) > (b.r + r) * 0.62) && hypot(x - TOWER.x, z - TOWER.z) > 44 + r * 0.45;
  const tree = (p, x, z, k, r) => { put(p, x, z, k); big.push({ x, z, r: r * k }); };
  // three of the great ones, well to either side of the road's view of the tower
  for (const [x, z, k] of [[84, 2, 0.62], [-104, -4, 0.52], [28, 58, 0.46]]) tree('wisteria_colossus', x, z, k, 60);
  // an avenue of wisteria up the lantern road, wider toward the shore, so the whole tower is seen from the landing
  for (let z = 44, i = 0; z < ROAD.to - 26; z += 17, i++) for (const side of [-1, 1]) { const q = toWorld(roadX(z) + side * (17 + (z - 44) * 0.2 + R() * 3), z + side * 4), k = 0.72 + R() * 0.25; if (dry(q.x, q.z, 2)) tree((i + (side > 0 ? 1 : 0)) % 2 ? 'wisteria_weeping' : 'wisteria_giant', q.x, q.z, k, 13); }
  // the woods
  for (let n = 0; n < 2600; n++) {
    const x = -190 + R() * 420, z = -200 + R() * 330, a = R(), p = a < 0.30 ? 'wisteria_giant' : a < 0.42 ? 'wisteria_weeping' : a < 0.68 ? 'oak' : a < 0.93 ? 'fir' : 'snag', k = (p === 'fir' ? 0.32 : p === 'oak' ? 0.42 : p === 'snag' ? 0.6 : 0.62) * (0.8 + R() * 0.75), r = { wisteria_giant: 13, wisteria_weeping: 17, oak: 15, fir: 12, snag: 8 }[p];
    const rd = roadAt(x, z); if (rd && rd.d < 24 + max(0, rd.z - 44) * 0.24) continue; if (!dry(x, z, 2) || !free(x, z, r * k)) continue; tree(p, x, z, k, r); if (big.length > 128) break;
  }
  // crystals: the two great clusters either side of the gate, along the road, and here and there under the trees
  for (const [x, z, k, p] of [[-15.5, 31, 1.15, 'crystals_a'], [16, 32, 1.25, 'crystals_a'], [-20.5, 27, 1.2, 'crystals_b'], [21.5, 26, 1.35, 'crystals_b'], [-12, 37.5, 0.8, 'crystals_c'], [12.6, 38, 0.9, 'crystals_c'], [-25, 34, 0.7, 'crystals_a'], [26, 36, 0.75, 'crystals_a']]) { const q = toWorld(x, z); put(p, q.x, q.z, k); }
  for (let z = 50; z < ROAD.to; z += 9.5) for (const side of [-1, 1]) if (R() < 0.72) { const q = toWorld(roadX(z) + side * (8.4 + R() * 3.4), z + R() * 5), a = R(); if (dry(q.x, q.z)) put(a < 0.45 ? 'crystals_a' : a < 0.8 ? 'crystals_b' : 'crystals_c', q.x, q.z, 0.24 + R() * 0.34); }
  for (let n = 0; n < 90; n++) { const x = -170 + R() * 400, z = -190 + R() * 310, rd = roadAt(x, z); if ((rd && rd.d < 9) || hypot(x - TOWER.x, z - TOWER.z) < 36 || !dry(x, z)) continue; const a = R(); put(a < 0.3 ? 'crystals_a' : a < 0.42 ? 'crystals_b' : a < 0.72 ? 'mushroom_cluster' : 'mushroom_a', x, z, a < 0.42 ? 0.22 + R() * 0.4 : 0.35 + R() * 0.75); }
  for (const [x, z, k] of [[-8.6, 58, 0.75], [9.4, 76, 0.95], [-9.8, 101, 0.7], [8.8, 124, 0.8]]) { const q = toWorld(roadX(z) + x, z); put('mushroom_a', q.x, q.z, k); }
  // the road: its paving, its lamps, and the green along it
  for (let z = ROAD.from + 2; z < ROAD.to - 1; z += 4) { const q = toWorld(roadX(z), z), a = toWorld(roadX(z - 2), z - 2), b = toWorld(roadX(z + 2), z + 2); (out.pavers = out.pavers || []).push([q.x, q.z, atan2(b.x - a.x, b.z - a.z), 1, (roadY(z - 2) - roadY(z + 2)) / 4]); }
  for (let z = ROAD.from + 3.4, i = 0; z < ROAD.to - 2; z += 8, i++) for (const side of [-1, 1]) { const q = toWorld(roadX(z) + side * 5.05, z); put(i % 3 === 0 ? 'lamp_tall' : 'lamp_low', q.x, q.z, 1, TOWER.rot); }
  for (let n = 0; n < 420; n++) { const z = ROAD.from + 6 + R() * (ROAD.to - ROAD.from - 6), side = R() < 0.5 ? -1 : 1, q = toWorld(roadX(z) + side * (5.9 + R() * R() * 16), z); if (dry(q.x, q.z)) put('ferns', q.x, q.z, 0.8 + R() * 0.7); }
  for (let n = 0; n < 260; n++) { const x = -150 + R() * 370, z = -190 + R() * 300, rd = roadAt(x, z); if ((rd && rd.d < 6) || hypot(x - TOWER.x, z - TOWER.z) < 34 || !dry(x, z)) continue; put('ferns', x, z, 0.8 + R() * 0.8); }
  return out;
}
