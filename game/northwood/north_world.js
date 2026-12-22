// Northwood's land (Altars of Thariea, Dec 14, 2026; Chapter V, "Midnight"): Eleven Altars' RegionWorld (game/src/regions/
// region.js, used unchanged) on Eleven Altars' own cut of the pine forest (regions/northwood.js) at one third
// (north_data.js, made by tools/northwood/cut_northwood.py), with Northwood's own hooks (north_place.js, from Eleven Altars'
// regions/places/northwood.js), and past the ridges its far land: the map round Northwood (Eleven Altars'
// edges/farland_northwood.js, its edges/farland.js), with the region's own ground sunk under it past the seam.
// Made from Mirrormere's mere_world.js: the same steps in the same order, without what is Mirrormere's own (its lake's
// mirror, its lilies, its drowned island and its chapter's site search). Eleven Altars has no chapter for Northwood, so
// there is no site search: the places are chosen in north_layout.js. Changes for one third are marked "Altars:".
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
//
// Water: Northwood has no lake (Eleven Altars' cut: lake 0 km2). The region kit's own rule keeps the ground no lower than
// a hand over its water level, so the one low hollow in the north-west (2.6 m under it at one third, 14 m in Eleven
// Altars) is a dry, flat-floored dell, as in Eleven Altars' own Northwood. Nothing is changed for that.
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { FARLAND } from './north_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)
import { startSpot, placeSpots } from './north_layout.js';

export class NorthWorld extends mapWorld(RegionWorld) {
  // Eleven Altars' own steps after the land is built, as Mirrormere's chapterLand: the far land past the ridges. (The start
  // and the places are set by north_marks.js, from north_layout.js.)
  async chapterLand(progress, quality) {
    // the region kit's own sea sheet (the map's sea far off) is left to the far land, which draws the same sea (Mirrormere's)
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the ridges beyond', 0.88);
    await this.farLand(quality);
  }
  // the land past the frame: the Tidemark map's own (shared/mapland.js; Dec 21), with no sinking of this land's ground
  farLand(quality) { return this.layFar(FARLAND, quality); }
  // the start (north_layout.js startSpot: the ridge where the trees stop), found once, as the region builder looks for its
  // start (after the land's heights, before anything grows)
  startOf() { return this.startInfo || (this.startInfo = startSpot(this)); }
  // the places (north_layout.js placeSpots), found once from the land's own heights; the clearings' charcoal handed to the
  // ground's paint
  layout() {
    if (this.P) return this.P;
    const P = this.P = placeSpots(this, this.startOf());
    const U2 = this.place && this.place.terrain && this.place.terrain.uniforms.uChar;
    if (U2) P.clearings.forEach((c, i) => { if (U2.value[i]) U2.value[i].set(c.x, c.z, c.r); });
    return P;
  }
}
