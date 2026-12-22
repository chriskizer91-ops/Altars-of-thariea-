// The Glass Desert's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the desert (regions/glass.js) at one third (glass_data.js, made by tools/glass/cut_glass.py), with its own place
// (glass_place.js: Eleven Altars' sand, glass, dunes and the Old Burn, at a third), and what Eleven Altars' region page
// adds round a dry place (regions/edge.js RegionEdge), at one third:
//   1. past the wall of sandstorm, its far land: the map round the Glass Desert (edges/farland_glass.js, Eleven Altars'
//      edges/farland.js), with the region's own ground sunk under it past the seam (as Mirrormere's: chapter/edges.js
//      adaptRegion)
//   2. the storm at the wall (RegionEdge.storm, its own numbers from the place: walking into the sandstorm the haze
//      closes in and takes the sand's colour; it clears again as you come back in)
// Copied from Mirrormere's mere_world.js (its far land and adaptRegion, unchanged but for the names); its water, mirror
// and lily look are left out (the desert has no water). Coordinates: x east, z south, metres.
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { U } from 'ea/world.js';
import { FARLAND } from './glass_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export class GlassWorld extends mapWorld(RegionWorld) {
  // what Eleven Altars' region page adds round the land when it loads: the far land
  async landEdge(progress, quality) {
    // the region kit's own sea sheet (the map's sea, far below the desert) is left to the far land
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    if (this.water) this.water.visible = false;      // (no still water in the desert: the kit's sheet at the water level stays hidden)
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
  }
  // the land past the frame: the Tidemark map's own (shared/mapland.js; Dec 21), with no sinking of this land's ground
  farLand(quality) { return this.layFar(FARLAND, quality); }
  // the storm at the wall (Eleven Altars' regions/edge.js RegionEdge.storm, with the place's own numbers: from 0.86 to 1.0
  // of the way out, the haze 7 times as thick, the sand's colour): called each frame after the dusk's haze is set
  storm(cam, scene) {
    const S = this.place && this.place.storm; if (!S) return 0;
    if (!this.fogC0) { this.fogC0 = U.uFogColor.value.clone(); this.stormC = new THREE.Color(...S.col).multiplyScalar(0.3);      /* (Dec 22) as dark as the night */ this.sfogC0 = scene.fog ? scene.fog.color.clone() : null; }
    const e = this.edgeD(cam.x, cam.z), t = sm(S.from, S.to, e);
    this.stormT = t;
    U.uFogDensity.value *= 1 + S.thick * t; if (scene.fog) scene.fog.density *= 1 + S.thick * t;
    // (the dusk's own colour each frame is set by look.js Mood before this; it is kept as the colour to come back to)
    this.fogC0.copy(U.uFogColor.value); if (this.sfogC0 && scene.fog) this.sfogC0.copy(scene.fog.color);
    U.uFogColor.value.lerp(this.stormC, t * S.mix); if (this.sfogC0 && scene.fog) scene.fog.color.lerp(this.stormC, t * S.mix);
    return t;
  }
}
