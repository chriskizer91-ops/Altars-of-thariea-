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
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/edges/farland_glass.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Mirrormere's seam (Eleven Altars' chapter edges: 1.08)

export class GlassWorld extends RegionWorld {
  // what Eleven Altars' region page adds round the land when it loads: the far land
  async landEdge(progress, quality) {
    // the region kit's own sea sheet (the map's sea, far below the desert) is left to the far land
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    if (this.water) this.water.visible = false;      // (no still water in the desert: the kit's sheet at the water level stays hidden)
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
  }
  // the far land past the sandstorm: Eleven Altars' FarLand with the Glass Desert's own map cut, at one third
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'glass', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'sand', foot: 0.995 });
    this.far = new GlassFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion (as Mirrormere's): past the seam the region's own ground sinks under the far
  // land, and what grows there is let go
  adaptRegion() {
    const W = this, reg = this.edgeRegion, far = this.far, N = W.N, st = W.STEP, H0 = W.HALF, HM = W.HM;
    const hTex = U.uH.value, h16 = hTex && hTex.image.data instanceof Uint16Array ? hTex.image.data : null;
    let changed = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -H0 + i * st, z = -H0 + j * st, d = reg.dist(x, z); if (d <= SEAM) continue;
      const k = sm(SEAM, SEAM + 0.012, d), ix = j * N + i;
      HM[ix] = HM[ix] * (1 - k) + (far.heightAt(x, z) - 2.5) * k; changed++;
      if (h16) h16[ix] = THREE.DataUtils.toHalfFloat(HM[ix]);
      W.BM[ix * 4] = 0; W.BM[ix * 4 + 2] = 0;
    }
    if (hTex) hTex.needsUpdate = true; if (U.uB.value) U.uB.value.needsUpdate = true;
    for (const c of W.chunks) {
      const xs = [-H0 + c.i0 * st, -H0 + c.i1 * st], zs = [-H0 + c.j0 * st, -H0 + c.j1 * st];
      if (!xs.some(x => zs.some(z => reg.dist(x, z) > SEAM - 0.05))) continue;
      for (let l = 0; l < 4; l++) W.dropLod(c, l);
      let lo = 1e9, hi = -1e9; for (let j = c.j0; j <= c.j1; j += 2) for (let i = c.i0; i <= c.i1; i += 2) { const h = HM[j * N + i]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      c.lo = lo - 3; c.hi = hi + 1; c.box.min.y = c.lo; c.box.max.y = c.hi;
      W.buildLod(c, 2); W.buildLod(c, 3);
    }
    if (W.td) { const T = W.TILE, n = W.TN; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (reg.dist(-H0 + (i + 0.5) * T, -H0 + (j + 0.5) * T) > SEAM - 0.01) { W.td[j * n + i] = 0; W.tf[j * n + i] = 0; } }
    let gone = 0;
    for (const kind of Object.values(W.kinds || {})) {
      kind.cells = kind.cells.map(a => { const keep = []; for (const idx of a) { if (reg.dist(kind.pos[idx * 4], kind.pos[idx * 4 + 2]) > SEAM - 0.004) gone++; else keep.push(idx); } return Int32Array.from(keep); });
    }
    this.adapted = { cells: changed, props: gone };
  }
  // the storm at the wall (Eleven Altars' regions/edge.js RegionEdge.storm, with the place's own numbers: from 0.86 to 1.0
  // of the way out, the haze 7 times as thick, the sand's colour): called each frame after the dusk's haze is set
  storm(cam, scene) {
    const S = this.place && this.place.storm; if (!S) return 0;
    if (!this.fogC0) { this.fogC0 = U.uFogColor.value.clone(); this.stormC = new THREE.Color(...S.col); this.sfogC0 = scene.fog ? scene.fog.color.clone() : null; }
    const e = Math.min(this.edgeD(cam.x, cam.z), this.edgeRegion ? this.edgeRegion.dist(cam.x, cam.z) : 9), t = sm(S.from, S.to, e);
    this.stormT = t;
    U.uFogDensity.value *= 1 + S.thick * t; if (scene.fog) scene.fog.density *= 1 + S.thick * t;
    // (the dusk's own colour each frame is set by look.js Mood before this; it is kept as the colour to come back to)
    this.fogC0.copy(U.uFogColor.value); if (this.sfogC0 && scene.fog) this.sfogC0.copy(scene.fog.color);
    U.uFogColor.value.lerp(this.stormC, t * S.mix); if (this.sfogC0 && scene.fog) scene.fog.color.lerp(this.stormC, t * S.mix);
    return t;
  }
}

// Eleven Altars' far land (edges/farland.js), at one third (Mirrormere's MereFarLand, unchanged but for its name): the map
// picture is read three times as far out (one third size) and the right way round (z south here), and its heights are a
// third, measured from Eleven Altars' water level as the land's are. The sheet reaches 22 km / 3 (build.mjs lets
// farland.js take `rmax`).
class GlassFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
