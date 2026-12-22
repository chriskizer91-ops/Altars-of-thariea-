// The Heartwood's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the old forest and its four green lakes (regions/heartwood.js) at one third (hw_data.js, made by
// tools/heartwood/cut_heartwood.py), and what Eleven Altars' own Heartwood chapter does to that land when it loads
// (chapter/heartwood/index.js start), at one third:
//   1. it finds its places from the land (sites.js; here hw_layout.js heartSites: the same search with its "where on the
//      land" distances at a third), and clears the trees and rocks off them (the ruins stay)
//   2. its edge (chapter/heartwood/edge.js HeartEdge, the region kit's RegionEdge): the wall on foot of ancient trunks,
//      briar and the old town walls (RegionEdge buildWall, unchanged), and the far land past the frame (Eleven Altars'
//      FarLand with the Heartwood's map cut, edges/farland_heartwood.js), at one third as Mirrormere's
// Left out: RegionEdge's "Call the airship?" prompt and its wind sparks (the journey's own leaving is the great altar's way
// out, hw_growth.js; the wind at the wall is the region kit's, as on Mirrormere).
// The changes for one third are marked "Altars:". Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { U } from 'ea/world.js';
import { FARLAND } from './hw_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { heartSites, clearings } from './hw_layout.js';

export const PAD = { level: 3.5, ease: 7 };

export class HeartWorld extends mapWorld(RegionWorld) {
  // Eleven Altars' chapter's own steps on its land, in its own order (index.js start): find the places, clear them, build
  // the edge. Returns the places (S)
  async chapterLand(progress, quality) {
    await progress('Finding the fallen belfry', 0.8);
    const S = this.sites2 = heartSites(this);
    // the witches start where Noi's airship sets down (sites.js "landing"), facing back from the water, as its "spawn" does
    this.SPAWN = { x: S.landing.x, z: S.landing.z, yaw: this.openView(S.landing) };
    this.cleared = clearProps(this, clearings(S), this.growing());
    this.dirtyKinds = true;
    this.levelPads(S);
    // Altars (the Heartwood): the region kit's own sea sheet (the map's low ground past the frame) is left to the far land,
    // which draws the same (Mirrormere's call)
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    // (Dec 21: the wall of ancient trunks, briar and old town walls round the border is gone: the Tidemark map has none, its
    // woods and lakes run on past the frame; the wind at the border holds the witches, as before)
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
    return S;
  }
  // Altars (the Heartwood): a level pad under each camp altar (Mirrormere's first camp's, mere_marks.js: flat to 3.5 m from
  // its middle, eased back into the land by 7 m; Eleven Altars' shapeGround). The Heartwood's ground is rough, so the
  // camp altars' search takes ground up to 0.3 steep (hw_layout.js RULE.lesserSlope) and the pad makes it flat
  levelPads(S) {
    this.pads = [];
    for (const p of S.lesser || []) {
      const y = this.h(p.x, p.z), n = shapeGround(this, U, p.x, p.z, PAD.ease + 1, (x, z, h) => y + (h - y) * smooth(PAD.level, PAD.ease, Math.hypot(x - p.x, z - p.z)));
      p.y = y; this.pads.push({ id: p.id, y: +y.toFixed(2), cells: n });
    }
  }
  // every kind that grows or lies about (not the ruins)
  growing() { return Object.keys(this.kinds || {}).filter(n => !/^ruin|^townwall$/.test(n)); }
  // Altars: which way from a spot shows the most water before the land rises above eye height (Mirrormere's, unchanged)
  openView(p) {
    const eye = this.h(p.x, p.z) + 1.6; let best = 0, bestA = 0;
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * 2 * Math.PI; let water = 0;
      for (let r = 4; r < 500; r += 4) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, h = this.h(x, z); if (h < this.wlAt(x, z)) water++; else if (h > eye + r * 0.02) break; }
      if (water > best) { best = water; bestA = a; }
    }
    return bestA;
  }
  farLand(quality) { return this.layFar(FARLAND, quality); }      // the land past the frame: the Tidemark map's own (shared/mapland.js)
  updateWall() {}      // (the page still calls it; there is no wall now)
}
void THREE;
