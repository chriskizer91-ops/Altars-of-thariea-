// The Red Mesas' land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the mesas (regions/mesas.js) at one third (mesas_data.js, made by tools/mesas/cut_mesas.py), with Eleven Altars'
// own place for the mesas (mesas_place.js), and what Eleven Altars' region edge does for it (regions/edge.js), at one
// third:
//   1. the start: where Noi's ship sets down. Eleven Altars' lore (5-encounters.md): "Noi lands on a mesa top". Eleven
//      Altars' own start search (kits/dry drySpawn, prefers the high ground) finds it on the great mesa top, facing the
//      sun temple (the cut's start looks toward it)
//   2. past the frame, its far land: the Tidemark map round it (Dec 21: the canyon walls Eleven Altars raised along the
//      border are gone, the map has none; the border holds the witches by the wind alone, as before)
// Coordinates: x east, z south, metres. Changes for one third are marked "Altars:".
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { FARLAND } from './mesas_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { templeTop } from './mesas_place.js';
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)

export class MesasWorld extends mapWorld(RegionWorld) {
  h(x, z) { return Math.max(super.h(x, z), templeTop(this, x, z)); }      // (the sun temple's steps, over the ground)
  async chapterLand(progress, quality) {
    // 1. the start (the place's spawn: Eleven Altars' own search, at one third); facing the sun temple
    const T = this.sites.find(t => /temple/i.test(t.name));
    if (T) this.SPAWN.yaw = Math.atan2(T.x - this.SPAWN.x, T.z - this.SPAWN.z);
    this.landing = { x: this.SPAWN.x, z: this.SPAWN.z };
    // (Dec 21: the invented canyon walls round the border are gone: the map's own mesas and valleys run on past the frame)
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
  }
  updateWall() {}      // (the page still calls it; there is no wall now)
  // 3. the far land past the frame: the map's own (shared/mapland.js)
  farLand(quality) { return this.layFar(FARLAND, quality); }
}
export { THREE };
