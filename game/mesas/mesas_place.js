// The Red Mesas as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged). Eleven Altars has
// a full place of its own for the mesas (game/src/regions/places/mesas.js: its red sandstone ground, its tufts, its
// canyon walls, the sun temple's platform, its kits of canyon walls, buttes, cliff dwellings and the temple ruin). It is
// used here as it is, but for what has to change at one third (marked "Altars:"):
//   - its ground: the canyon wall at the border rises a third as high (its wall recipe says 180 m; 60 m here), as every
//     other height in the cut is a third. The sandstone beds (7 to 11 m), the slickrock domes and the temple's steps
//     keep their own size: they are the size of a person, not of the land
//   - its scattering (kits/mesa mesaScatter): the full-size models keep their size and their spacing from each other;
//     only the distances measured across the land are a third (how far in from the wall each kind keeps, how far
//     apart the cliff dwellings are)
//   - the start: Eleven Altars' own search (kits/dry drySpawn: the flattest ground near the cut's start, preferring the
//     high ground) with its reach and its distance from the wall a third
// Coordinates: x east, z south, metres.
import EAMESAS, { TEMPLE } from 'ea/regions/places/mesas.js';
import { mapTerrain } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { fbm, noise, smooth } from 'ea/noise.js';
import { scrubField } from 'ea/kits/mesa/index.js';
import { downhill, faceTo, drySpawn } from 'ea/kits/dry/index.js';

export { TEMPLE };
export const K3 = 1 / 3;                              // Altars: distances across the land, at one third
const templeSite = world => world.sites && world.sites.find(t => /temple/i.test(t.name));

// Dec 21: the ground is the Tidemark map's (shared/mapland.js); only low swells on the level tops are added. The sun
// temple's steps are not in the ground (its points are 2 to 4 m apart, so the sand came up through the paving in jags):
// the ground runs on under them, and templeTop says how high they stand (MesasWorld.h). The canyon walls Eleven Altars raised round the border are gone: the map has none
export function templeTop(world, x, z) {
  const T = templeSite(world); if (!T || Math.abs(x - T.x) > 16 || Math.abs(z - T.z) > 16) return -1e9;
  const c = Math.cos(TEMPLE.yaw), s = Math.sin(TEMPLE.yaw), lx = (x - T.x) * c - (z - T.z) * s, lz = (x - T.x) * s + (z - T.z) * c, q = Math.max(Math.abs(lx), Math.abs(lz));
  return q < 7.8 ? T.h + 1.6 : q < 9.2 ? T.h + 1.1 : q < 10.6 ? T.h + 0.55 : -1e9;
}
function ground(world, x, z, h, L, sd, w, slope) {
  const flat = 1 - smooth(0.08, 0.3, slope || 0);
  h += flat * w.mesa * (fbm(x * 0.03, z * 0.03, 3) - 0.5) * 0.9;
  return h;
}

// Eleven Altars' mesaScatter (kits/mesa/index.js), copied with the distances across the land at a third (WD). The
// models' own spacing (the 7, 19 and 34 m grids, 13, 30 and 22 m apart) is kept: they are full size.
const WD = { wallFoot: 140 * K3, wallHigh: 160 * K3, butte: 150 * K3, home: 220 * K3, homeApart: 260 * K3, homes: 7 };
export function mesasScatter(world, K, R, { clear }) {
  const H0 = world.HALF, put = (k, x, y, z, rot, s) => K[k].items.push([x, y, z, rot, s]);
  const walls = [], near = (L, x, z, r) => L.some(w => Math.abs(w[0] - x) < r && Math.abs(w[1] - z) < r);
  for (let z = -H0; z < H0; z += 7) for (let x = -H0; x < H0; x += 7) {
    const px = x + R() * 7, pz = z + R() * 7; if (world.wallDist(px, pz) < WD.wallFoot || clear(px, pz, 24)) continue;
    const dh = downhill(world, px, pz, 4); if (dh.s < 0.85) continue;
    let fx = px, fz = pz, k = 0; for (; k < 30; k++) { const d2 = downhill(world, fx, fz, 4); if (d2.s < 0.35) break; fx += d2.x * 3; fz += d2.z * 3; }
    if (k >= 30 || near(walls, fx, fz, 13)) continue;
    walls.push([fx, fz]); put('canyonwall', fx - dh.x * 2.5, world.h(fx, fz) - 0.4, fz - dh.z * 2.5, faceTo(dh.x, dh.z) + (R() - 0.5) * 0.25, 0.85 + R() * 0.5);
  }
  const high = [];
  for (let z = -H0; z < H0; z += 19) for (let x = -H0; x < H0; x += 19) {
    const px = x + R() * 19, pz = z + R() * 19; if (world.wallDist(px, pz) < WD.wallHigh || clear(px, pz, 24)) continue;
    const dh = downhill(world, px, pz, 5); if (dh.s < 1.1 || R() > 0.35 || near(high, px, pz, 30)) continue;
    high.push([px, pz]); put('canyonwall', px - dh.x * 4, world.h(px, pz) - 3.5, pz - dh.z * 4, faceTo(dh.x, dh.z) + (R() - 0.5) * 0.3, 0.9 + R() * 0.6);
  }
  const buttes = [];
  for (let z = -H0; z < H0; z += 34) for (let x = -H0; x < H0; x += 34) {
    const px = x + R() * 34, pz = z + R() * 34; if (world.wallDist(px, pz) < WD.butte || clear(px, pz, 40)) continue;
    const dh = downhill(world, px, pz, 5); if (dh.s > 0.25) continue;
    const grove = smooth(0.5, 0.75, noise(px * 0.004 - 11, pz * 0.004 + 6) * 0.8 + fbm(px * 0.02, pz * 0.02, 2) * 0.3 + 0.1);
    if (R() > 0.35 * grove || near(buttes, px, pz, 22)) continue;
    const s = R() < 0.6 ? 0.35 + R() * 0.4 : 0.8 + R() * 0.9;
    buttes.push([px, pz]); put('butte', px, world.h(px, pz) - 0.3 * s, pz, R() * 6.283, s);
  }
  // the cliff dwellings: in the canyon walls over the canyon floors, a handful, well apart (Altars: each also kept for
  // the places to find: where it stands, which way it faces, the floor below it)
  const homes = [], dw = [];
  for (const w of K.canyonwall.items) {
    if (homes.length >= WD.homes) break;
    const [x, y, z, rot] = w, d = world.weights(x, z, ['desert']).desert; if (d < 0.4 || world.wallDist(x, z) < WD.home || near(homes, x, z, WD.homeApart) || R() > 0.3) continue;
    homes.push([x, z]); const fx = -Math.sin(rot), fz = -Math.cos(rot), up = 6 + R() * 8, s = 0.95 + R() * 0.15;
    put('cliffdwelling', x + fx * 0.5, y + up, z + fz * 0.5, rot, s);
    dw.push({ x: x + fx * 0.5, y: y + up, z: z + fz * 0.5, rot, s, floor: { x: x - fx * 8, z: z - fz * 8 } });
  }
  world.dwellings = homes; world.dwellingsAt = dw;
  // (Dec 21) the map's cliffs run clean down into the sand, with a rock shelf here and there: only a few of the kit's canyon
  // walls stay at their feet, and the ones the dwellings sit in
  K.canyonwall.items = K.canyonwall.items.filter((w, i) => i % 6 === 0 || near(homes, w[0], w[2], 18));
  scrubField(world, K, R, clear, (x, z) => { const w = world.weights(x, z, ['desert', 'mesa']); return (w.desert * 0.9 + w.mesa * 0.55) * (1 - smooth(0.25, 0.45, world.slopeAt(x, z))); }, 1.3);
  // the sun temple, on the great altar's site, as Eleven Altars stands it, and where its columns stand (for collide)
  const t = world.sites.find(s => /temple/i.test(s.name)), yaw = TEMPLE.yaw;
  if (t) {
    put('suntemple', t.x, t.h - 0.04, t.z, yaw, 1.0);
    const c = Math.cos(yaw), s = Math.sin(yaw), cols = [];
    for (let i = 0; i < 10; i++) { if (i === 6) continue; const a = i / 10 * Math.PI * 2 + 0.31, lx = Math.cos(a) * TEMPLE.ring, lz = Math.sin(a) * TEMPLE.ring;
      cols.push({ x: t.x + lx * c + lz * s, z: t.z - lx * s + lz * c, top: t.h + 1.6 + ([0, 3, 5, 8].includes(i) ? 7.8 : 4) }); }
    world.temple = { x: t.x, z: t.z, h: t.h, top: t.h + 1.6, cols };
  }
}

export function mesasPlace() {
  return {
    ...EAMESAS,
    walls: [],
    terrain: mapTerrain(mapPictures()),      // the map's colours: red sandstone beds, orange sand
    ground,
    scatter: mesasScatter,
    // Altars: Eleven Altars' own start search, its reach and its keeping off the wall at a third
    spawn: world => drySpawn(world, { reach: 220 * K3, wall: 160 * K3, score: (x, z) => -0.004 * 3 * world.h(x, z) }),
    // Altars: where you are, in words (Eleven Altars' own, with this land's places once they are laid out)
    where(world, p) {
      for (const t of world.places || []) if (Math.hypot(p.x - t.x, p.z - t.z) < (t.r || 12)) return t.name;
      for (const t of world.sites) if (Math.hypot(p.x - t.x, p.z - t.z) < t.r + 12) return t.name;
      const w = world.weights(p.x, p.z, ['desert']);
      return world.slopeAt(p.x, p.z) > 0.6 ? 'On a canyon wall' : w.desert > 0.5 ? 'In a canyon' : 'On the mesa';
    },
  };
}
