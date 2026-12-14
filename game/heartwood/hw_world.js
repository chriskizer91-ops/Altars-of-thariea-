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
import { RegionEdge } from 'ea/regions/edge.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { heartSites, clearings } from './hw_layout.js';

export const PAD = { level: 3.5, ease: 7 };

export class HeartWorld extends RegionWorld {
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
    await progress('Raising the ancient trunks', 0.86);
    this.edge = new RegionEdge({ scene: this.scene, world: this, U, quality, place: this.place });
    this.edge.buildWall();
    this.stats.wall = this.edge.wallTris;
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
  // the far land past the frame: Eleven Altars' RegionEdge's own (it starts at the frame's edge, a square measure, 1 at the
  // frame less 24 m), with the Heartwood's map cut, at one third (HeartFarLand)
  async farLand(quality) {
    const H = this.HALF - 24;
    const reg = this.farReg = makeRegion({ id: 'heartwood-frame', dist: (x, z) => Math.max(Math.abs(x), Math.abs(z)) / H, center: [0, 0] });
    this.far = new HeartFarLand({ scene: this.scene, region: reg, data: this.place.farland, U, innerH: (x, z) => this.h(x, z), seam: 1.0, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.stats.world += this.far.tris;
  }
  // the wall's near and far models by distance (RegionEdge.updateWall), every few frames, as HeartEdge does
  updateWall(cam, frustum) { if (this.edge) this.edge.updateWall(cam, frustum); }
}

// Eleven Altars' far land (edges/farland.js, as RegionEdge's RegionFarLand), at one third (Mirrormere's MereFarLand, the
// same three changes): the map picture read three times as far out and the right way round (z south here), its heights a
// third from the water level, and the sheet reaching 22 km / 3 (build.mjs lets farland.js take `rmax`)
class HeartFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
void THREE;
