// The Red Mesas' land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the mesas (regions/mesas.js) at one third (mesas_data.js, made by tools/mesas/cut_mesas.py), with Eleven Altars'
// own place for the mesas (mesas_place.js), and what Eleven Altars' region edge does for it (regions/edge.js), at one
// third:
//   1. the start: where Noi's ship sets down. Eleven Altars' lore (5-encounters.md): "Noi lands on a mesa top". Eleven
//      Altars' own start search (kits/dry drySpawn, prefers the high ground) finds it on the great mesa top, facing the
//      sun temple (the cut's start looks toward it)
//   2. its wall on foot: the canyon walls rising in steps (the ground, mesas_place.js) and Eleven Altars' red rock faces
//      along the border (edges/places.js 'rockface', its baked model), laid by Eleven Altars' own RegionEdge (buildWall
//      and updateWall only: its wind, airship call and haze are not used; the page has Home Isle's one wind)
//   3. past the frame, its far land: the map round the mesas (edges/farland_mesas.js, Eleven Altars' edges/farland.js),
//      starting at the frame's edge, as Eleven Altars' regions have it (regions/edge.js RegionFarLand: seam 1.0, the
//      region's own land fills the frame)
// Coordinates: x east, z south, metres. Changes for one third are marked "Altars:".
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { RegionEdge } from 'ea/regions/edge.js';

export class MesasWorld extends RegionWorld {
  async chapterLand(progress, quality) {
    // 1. the start (the place's spawn: Eleven Altars' own search, at one third); facing the sun temple
    const T = this.sites.find(t => /temple/i.test(t.name));
    if (T) this.SPAWN.yaw = Math.atan2(T.x - this.SPAWN.x, T.z - this.SPAWN.z);
    this.landing = { x: this.SPAWN.x, z: this.SPAWN.z };
    await progress('Raising the canyon walls', 0.86);
    // 2. the wall on foot: Eleven Altars' rock faces along the border
    this.edge = new RegionEdge({ scene: this.scene, world: this, U, quality, place: this.place });
    this.edge.buildWall();
    this.stats.world += 0;
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
  }
  // the wall's near and far models, by distance (Eleven Altars' own, every few frames)
  updateWall(at, frustum) { if (this.edge) this.edge.updateWall(at, frustum); }      // (at: the camera's position, as regions/play.js passes it)
  // 3. the far land past the frame: Eleven Altars' FarLand with the mesas' own map cut, at one third
  async farLand(quality) {
    const H = this.HALF - 24;
    const reg = this.farReg = makeRegion({ id: 'mesas-frame', dist: (x, z) => Math.max(Math.abs(x), Math.abs(z)) / H, center: [0, 0] });
    this.far = new MesasFarLand({ scene: this.scene, region: reg, data: this.place.farland, U, innerH: (x, z) => this.h(x, z), seam: 1.0, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.stats.world += this.far.tris;
  }
}

// Eleven Altars' far land (edges/farland.js), with regions/edge.js's RegionFarLand (lifted with the region, no rock band
// at the seam), at one third. Altars: the map picture is read three times as far out (one third size) and the right way
// round (z south here), and its heights are a third, measured from the game's water level as the land's are. The sheet
// reaches 22 km / 3 (build.mjs lets farland.js take `rmax`).
class MesasFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max((this.o.eaOff - WL) * this.o.k + WL, this.heightAt(x, z)); }
  makeMesh() {
    super.makeMesh();
    const m = this.mesh.material;
    m.fragmentShader = m.fragmentShader.replace('c = mix(rockc, c, smoothstep(1.03, 1.2, vD));', '');
    m.needsUpdate = true;
  }
}
export { THREE };
