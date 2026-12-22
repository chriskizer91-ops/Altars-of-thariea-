// Northwood as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions use
// to say how a land looks and what grows on it (Altars of Thariea, Dec 14, 2026; Chapter V, "Midnight"). Made from
// Mirrormere's mere_place.js (Home Isle's look), with Eleven Altars' own Northwood (regions/places/northwood.js) for what
// is Northwood's own:
//   - the ground: Christopher's Coven textures, painted as on Mirrormere (its rock, its far forest floor). Left out: the
//     lake's damp dark line at the water (no lake here). Added: the charcoal clearings' black floor
//   - the wall, "Trees too thick, and ridges" (Eleven Altars' edges/places.js northwood): the ground rising into ridges
//     (its wall kit's ridge shape, at one third: 60 m high there, 20 m here), pines planted too thick to pass (its
//     `pinewall`, with Look A firs for its pines). Its dead-fall pieces (fallen trunks with their root plates up) are left
//     out: a call Christopher can overrule (about 0.45 MB more)
//   - the start: north_layout.js startSpot ("Noi lands on the ridge where the trees stop"), facing into the wood
//   - trees: Eleven Altars' own rule: "night at noon": pines everywhere, old and tall, crowded (treeK 1.3), one in twenty a
//     birch; none in the charcoal clearings. Coven's Look A firs and birches stand in for its pines and birches
//   - on the forest floor: Eleven Altars' fallen pines (its pinewood kit, baked) and more ferns, as there
//   - the places' ground kept clear (north_layout.js clearings), the ring of the oldest pines round the great altar, and the
//     sawmill's stacked logs (Eleven Altars' fallen pines)
// Altars: everything here is new for Northwood unless it says it is Mirrormere's, Home Isle's or Eleven Altars'.
import * as THREE from 'three';
import { mapTwin, mapTerrain } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, smooth, fbm } from 'ea/noise.js';
import { PLACES } from 'ea/edges/places.js';
import { clearing } from 'ea/regions/places/northwood.js';
import { pineKinds } from 'ea/kits/pinewood/index.js';
import { ruinCollide } from 'ea/kits/ruins/index.js';
import { clearings, townPlan, START } from './north_layout.js';

// Mirrormere's look numbers, unchanged (rock painted darker than Home Isle's ground; the forest floor far off darkening
// toward the pines' colour)
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };
// the charcoal clearings for the ground's paint (x, z, r): filled in once the land is built (north_world.js layout)
export const CHAR = Array.from({ length: 7 }, () => new THREE.Vector3(0, 0, 0));
const NW = PLACES.northwood, PW = NW.walls.find(L => L.piece === 'pinewall');
// the ring of the oldest pines: Eleven Altars' "so tall the arch is lost in their crowns". Look A's fir at 1.9 to 2.3 times
// (the wood's own pines are 1.15 to 1.6 times, Eleven Altars' treeScale)
export const RING = { s: [1.9, 0.4] };

export function northPlace(data, Q) {
  const k = data.scale.k;
  const fir = (R) => { const v = R(); return OLD_TREES ? 'pine' : mapTwin('c_fir' + (v < 0.5 ? '0' : '1'), {}, (v * 2) % 1); };      // (Dec 22: half of them the map's teal pine)
  return {
    // (Dec 21) the ground is the Tidemark map's, in its colours (shared/mapland.js), with the clearings' charcoal: black at the
    // middle, the forest floor coming back toward the edge. The ridges Eleven Altars raised round the border are gone: the map
    // has none
    terrain: mapTerrain(mapPictures(), { uniforms: { uChar: { value: CHAR } }, decl: 'uniform vec3 uChar[7]; ',
      glsl: `for(int i=0;i<7;i++){ float cd=distance(vW.xz,uChar[i].xy), cr=uChar[i].z; if(cr>0.){ float ck=1.-smoothstep(cr*0.35,cr*0.95,cd+(vnoise(q*0.3+float(i))-0.5)*3.); c=mix(c,mix(vec3(0.026,0.024,0.023),c*0.45,smoothstep(0.35,0.7,vnoise(q*0.9))*0.6),ck*0.9); } }` }),
    ground(W, x, z, h) { return h; },
    // the start: the ridge where the trees stop (north_layout.js), facing into the wood (toward its middle: from the ridge
    // the pines hide every view alike, so the way in is the way the witches face)
    spawn(W) { const p = W.startOf(); return { x: p.x, z: p.z, yaw: Math.atan2(W.middle.x - p.x, W.middle.z - p.z) }; },
    // night at noon (Eleven Altars' own numbers)
    treeK: 1.3,
    treeScale(sp, R) { return /fir|pine/.test(sp) ? 1.15 + R() * 0.45 : 1 + R() * 0.2; },
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return R() < 0.95 ? 'pine' : 'birch';
      const lf = w.leafy + w.grass * 0.6;      // (Dec 21: oaks and birches where the map has its leafy patches)
      const n = R() < lf ? (R() < 0.55 ? 'c_oak' : 'c_birch') : R() < 0.95 ? 'c_fir' : 'c_birch', v = R();
      return mapTwin(n + (v < 0.5 ? '0' : '1'), w, (v * 2) % 1, W, x, z);      // (Dec 22: the map's blossom trees and teal pines among them)
    },
    tree(W, x, z) { return !clearing(W, x, z) && Math.hypot(x - W.SPAWN.x, z - W.SPAWN.z) > START.open; },
    grassK: () => 0.55,
    kinds: (Q2) => [...covenTreeKinds(Q2), ...pineKinds(Q2)],
    scatter(W, K, R, { add, clear }) {
      const H0 = W.HALF, deep = W.deep, T0 = performance.now(), grow = { wall: 0, fallen: 0, fern: 0, ring: 0, logs: 0, cleared: 0, thinned: 0 };
      // the wall: Eleven Altars' pinewall (kits/pinewood pineScatter), unchanged but for Look A firs
      if (PW) { const w0 = (1 - PW.to) * deep - 22, w1 = (1 - PW.from) * deep, S = PW.every;
        for (let z = -H0; z < H0; z += S) for (let x = -H0; x < H0; x += S) {
          const px = x + R() * S, pz = z + R() * S, wd = W.wallDist(px, pz); if (wd > w1 || wd < w0 || W.weights(px, pz, ['pine']).pine < 0.5) continue;
          const kk = smooth(w1, w1 - 25, wd); if (R() < 0.85 * kk) { add(fir(R), px, pz, 0.9 + R() * 0.6); grow.wall++; }
          else if (R() < 0.3) add('rock', px, pz, 0.8 + R() * 1.4);
        } }
      // fallen pines across the forest floor, more near the ridges, none in the clearings (pineScatter, unchanged)
      if (K.fallenpine) for (let z = -H0; z < H0; z += 22) for (let x = -H0; x < H0; x += 22) {
        const px = x + R() * 22, pz = z + R() * 22, wd = W.wallDist(px, pz); if (wd < 15 || clear(px, pz, 14) || clearing(W, px, pz)) continue;
        if (W.slopeAt(px, pz) > 0.5 || R() > 0.32 + 0.3 * smooth(300, 60, wd)) continue;
        K.fallenpine.items.push([px, W.h(px, pz), pz, R() * 6.283, 0.85 + R() * 0.35]); grow.fallen++;
      }
      // more ferns where the canopy breaks (pineScatter, unchanged)
      for (let z = -H0; z < H0; z += 4) for (let x = -H0; x < H0; x += 4) {
        const px = x + R() * 4, pz = z + R() * 4; if (W.wallDist(px, pz) < 20 || clear(px, pz, 10)) continue;
        if (R() < 0.08 * smooth(0.5, 0.7, noise(px * 0.02 + 3, pz * 0.02))) { add('fern', px, pz, 0.8 + R() * 0.7); grow.fern++; }
      }
      // Mirrormere's: no rock or bush stuck out of a steep face, nor hanging over a ledge
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      // Mirrormere's: where the wind holds her (about 40 m inside the ridge line) the firs are let go from 34 to 50 m
      // inside it, so the camera behind her stands in the open
      for (const n of Object.keys(K)) { if (!/^c_fir|^pine$/.test(n)) continue;
        K[n].items = K[n].items.filter(t => { const wd = W.wallDist(t[0], t[2]); if (wd > 34 && wd < 50) { grow.thinned++; return false; } return true; }); }
      // the places (north_layout.js): their ground kept clear of everything that grows
      const P = W.layout(), C = clearings(P);
      for (const n of Object.keys(K)) { const before = K[n].items.length; K[n].items = K[n].items.filter(t => !C.some(c => Math.hypot(t[0] - c.x, t[2] - c.z) < c.r)); grow.cleared += before - K[n].items.length; }
      // the ring of the oldest pines round the great altar, with its one gap toward the way in (the Vigil shows through it)
      const G = P.ring;
      for (let i = 0; i < G.n; i++) {
        const a = G.gap + (i + 0.5) / G.n * 2 * Math.PI * 0.9 + 0.05 * 2 * Math.PI;          // a tenth of the circle left open at the gap
        const x = G.x + Math.sin(a) * G.r * (0.95 + 0.1 * R()), z = G.z + Math.cos(a) * G.r * (0.95 + 0.1 * R());
        add(OLD_TREES ? 'pine' : 'c_fir' + (i % 2), x, z, RING.s[0] + R() * RING.s[1]); grow.ring++;
      }
      // the sawmill's stacked logs (Eleven Altars' fallen pines, laid level)
      if (K.fallenpine) for (const L of townPlan(P).logs) { K.fallenpine.items.push([L.x, W.h(L.x, L.z) + 0.2, L.z, L.rot, L.s]); grow.logs++; }
      W.lookGrown = grow; grow.ms = Math.round(performance.now() - T0);
    },
    scatterLabel: 'the deep pines',
    // the ruins' walls are solid (Eleven Altars' ruinCollide, from its house plan); north_marks.js sets world.ruins
    collide(W, p, r) { ruinCollide(W, p, r); },
    // the place's name for the panel's line: Eleven Altars' own names for the wood, and its lore's names for the places
    where(W, p) {
      const P = W.P, near = (q, r) => q && Math.hypot(p.x - q.x, p.z - q.z) < r;
      if (P) {
        if (near(P.great, P.ring.r + 4)) return 'Eldergrove';
        if (near(P.sawmill, 12)) return 'The sawmill';
        if (near(P.town, 40)) return 'The logging town';
        if (near(P.lodge, 18)) return 'The hunting lodge';
        if (near(P.falls, 22)) return 'The frozen waterfall';
        if (near(P.start, 30)) return 'The ridge where the trees stop';
      }
      const wd = W.wallDist(p.x, p.z);
      return wd < 70 ? 'Where the pines grow too thick' : clearing(W, p.x, p.z) ? 'A charcoal clearing' : 'Under the pines';
    },
  };
}
void fbm;
