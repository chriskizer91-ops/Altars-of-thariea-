// Bogmire Fen's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut of
// the fen (regions/bogmire.js) at one third (bog_data.js, made by tools/bogmire/cut_bogmire.py), with Eleven Altars' own
// Bogmire place (regions/places/bogmire.js, through bog_place.js), and what Eleven Altars' own Bogmire chapter does to
// that land when it loads (chapter/bogmire/index.js start), at one third, in its own order:
//   1. it finds its places from the land (bog_sites.js: Eleven Altars' sites.js at one third)
//   2. it carves the moat of deep black water round the dark heart's peat island (heart.js carveMoat, used unchanged:
//      the island and its moat are the great altar's place, full size) and bares the mire's mud (heart.js bare)
//   3. it clears what grows where its places stand
//   4. its edge: the wall of deep black water and drowned thickets on foot (regions/edge.js buildWall, the wall kit's
//      pieces as Eleven Altars' own fen page lays them, copied here), and past the wall its far land (edges/farland.js
//      with the fen's own map, farland_bogmire.js), with the region's own ground sunk under it past the seam
// Made from Mirrormere's mere_world.js (its far land at one third and the soft glint on the water are Mirrormere's, kept
// the same; the Mirror itself, the lake's reflection, is Mirrormere's own and is not here: Eleven Altars' fen water is
// black, "little sky in it except at a glancing look"). The changes for one third are marked "Altars:".
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { fbm } from 'ea/noise.js';
import { FARLAND } from './bog_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)
import { shapeGround } from 'ea/chapter/mirrormere/places/ground.js';
import { carveMoat, bare, moatSpots } from 'ea/chapter/bogmire/heart.js';
import { clearProps } from 'ea/chapter/land.js';
import { findSites, HEART } from './bog_sites.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export class BogWorld extends mapWorld(RegionWorld) {
  // Eleven Altars' chapter's own steps on its land, in its own order (index.js start)
  async chapterLand(progress, quality) {
    await progress('Finding the dark heart', 0.8);
    const S = this.landSteps();
    // the chapter's own clearing (index.js): the moat, the island, the landing and the start; the places' own clearings
    // are made by bog_marks.js where it sets them
    this.cleared = clearProps(this, [...moatSpots(S), { x: S.heart.x, z: S.heart.z, r: 30 }, { ...S.landing, r: 20 }, { ...S.spawn, r: 9 }], Object.keys(this.kinds || {}));
    this.dirtyKinds = true;
    // Altars (Mirrormere's): the region kit's own sea sheet is left to the far land, which draws the same sea
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far land', 0.86);
    await this.farLand(quality);
    // (Dec 21: the ring of deep black water and drowned thickets round the border is gone: the Tidemark map has none, its fen
    // runs on past the frame; the wind at the border holds the witches, as before)
    this.lookWater();
    return S;
  }

  // the chapter's steps that change the land but draw nothing (also run in node by tools/bogmire/node_land.mjs): find the
  // places, shape the ground under the full-size ones, carve the moat, bare the mire, set the start
  landSteps() {
    const S = this.sites2 = findSites(this);
    this.heart = S.heart;
    this.shaped = shapePlaces(this, U, S);
    // the moat round the peat island (Eleven Altars' carveMoat, unchanged), and the mire's black mud (its bare)
    this.moatCells = carveMoat(this, U, S);
    if (S.mire) bare(this, U, S.mire.x, S.mire.z, S.mire.r + 2);
    // the witches start where Noi's airship sets down (sites: "landing"; Christopher, Dec 11: "Yes noi's ship"), looking
    // toward the dark heart, as Eleven Altars' chapter turns them
    this.SPAWN = { x: S.landing.x, z: S.landing.z, yaw: Math.atan2(S.heart.x - S.landing.x, S.heart.z - S.landing.z) };
    return S;
  }

  // Altars (Mirrormere's look pass, kept): the moon's glint on the water as many small sparkles, never brighter than the
  // moon's own light, fading in over the nearest 2 to 20 m (the region kit's one sharp glint went white close by). If
  // Eleven Altars' water has no such line, the water is left as it is
  lookWater() {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);   /* Altars (Mirrormere's look pass, in Bogmire): a soft glitter path */`;
    const w = this.water; if (!w || !w.material || !w.material.fragmentShader) return (this.glint = 'no water shader');
    const m = w.material; if (m.fragmentShader.split(from).length !== 2) return (this.glint = 'line not found: left as it is');
    m.fragmentShader = m.fragmentShader.replace(from, to); m.needsUpdate = true; return (this.glint = 'soft');
  }

  farLand(quality) { return this.layFar(FARLAND, quality); }      // the land past the frame: the Tidemark map's own (shared/mapland.js)
  updateWall() {}      // (the page still calls these two; there is no wall now, and nothing drags at a swimmer)
  current() { return 0; }
}

// Altars (Bogmire): the ground under the full-size places, where the one-third land is too small for them (each a
// proposal; the numbers are the places' own, from Eleven Altars):
//   - the dark heart's peat island: Eleven Altars levels its kept site 36 m round (the region kit's "sites"); at one third
//     the cut's site is 12 m round, and past that the island's ground fell into the channels. Here the island is laid
//     out to its full 36 m: low black peat, 0.55 m over the water at its rim and about 1 m in the middle (flat within
//     9 m, where the great altar stands), eased into the land from 30 m. Eleven Altars' carveMoat then cuts the moat
//     from 36 m out, as there
//   - the mire: "a wide, flat stretch of peat just above the water", 24 m round there and here: laid 0.25 m over the
//     water within 24 m, eased out to 32 m
//   - the drowned stilt town: its seven houses stand up to 24 m from its middle and its stilts up to 36 m, sunk to the
//     upper floor ("the houses slid off their rotted stilts into a pool"). The pool is deepened (never raised) to 3 m
//     under the water within 30 m, eased out to 40 m
export function shapePlaces(W, U, S) {
  const out = {}, C = S.heart, wl = C.wl;
  out.island = shapeGround(W, U, C.x, C.z, HEART.island + 2, (x, z, h) => {
    const d = Math.hypot(x - C.x, z - C.z); if (d > HEART.island) return h;
    const t = wl + 0.55 + 0.45 * (1 - sm(9, 34, d)) + fbm(x * 0.09, z * 0.09, 2) * 0.12 * sm(9, 14, d);
    return Math.max(wl + 0.45, t * (1 - sm(30, 36, d)) + Math.max(h, wl + 0.45) * sm(30, 36, d));
  });
  if (S.mire) { const M = S.mire, y = W.wlAt(M.x, M.z) + 0.25;
    out.mire = shapeGround(W, U, M.x, M.z, M.r + 9, (x, z, h) => { const d = Math.hypot(x - M.x, z - M.z); return y + (h - y) * sm(M.r, M.r + 8, d); }); }
  if (S.town) { const T = S.town, bed = W.wlAt(T.x, T.z) - 3;
    out.town = shapeGround(W, U, T.x, T.z, 41, (x, z, h) => { const d = Math.hypot(x - T.x, z - T.z); return Math.min(h, bed + (h - bed) * sm(30, 40, d) + fbm(x * 0.07, z * 0.07, 2) * 0.4); });
    out.townWet = wetCells(W, U, T.x, T.z, 41); }
  return out;
}
// still water where the ground is now under it (the region kit's water mask, as carveMoat sets it), no grass under it
function wetCells(W, U, x, z, r) {
  const N = W.N, st = W.STEP, H0 = W.HALF, HM = W.HM, BM = W.BM, B2 = W.BM2; let n = 0;
  for (let j = Math.max(0, Math.floor((z - r + H0) / st)); j <= Math.min(N - 1, Math.ceil((z + r + H0) / st)); j++) for (let i = Math.max(0, Math.floor((x - r + H0) / st)); i <= Math.min(N - 1, Math.ceil((x + r + H0) / st)); i++) {
    const px = -H0 + i * st, pz = -H0 + j * st, ix = j * N + i, o = ix * 4; if (Math.hypot(px - x, pz - z) > r || HM[ix] >= W.wlAt(px, pz) - 0.05) continue;
    if (B2[o + 2] <= 127) n++; B2[o + 2] = 255; B2[o] = 255; BM[o] = 0; BM[o + 2] = 0; }
  if (U.uB && U.uB.value) U.uB.value.needsUpdate = true; if (W.uB2 && W.uB2.value) W.uB2.value.needsUpdate = true;
  return n;
}

export { HEART };
