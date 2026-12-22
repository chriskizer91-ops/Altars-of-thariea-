// Home Isle's land: Christopher's Tidemark map (Dec 21, 2026: "I want that to be the source of Truth"), at one third of its
// size, through Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) and shared/mapland.js: the wooded
// hill, its gold field, its sandy coves and the sea round it. (Until Dec 21 Eleven Altars' ten-sided Moonwood valley stood
// here, worked out from its own code; the map has none, so it is gone.) What is made for the places on it (isle_layout.js):
//   - level ground under each full-size landmark and each altar; the Wellstair's shaft dug
//   - the Hidden Library's cave dug into the north side of the hill, a terrace over it, and the Veilfall's pool and gully
// Coordinates: x east, z south, metres, the middle of the Moonwood at (0, 0).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { mapWorld } from '../shared/mapland.js';
import { FARLAND } from './isle_far.js';                      // the Tidemark map's (tools/map/cut_map.py)
import { LEVEL, HOLES, POOL } from './isle_layout.js';         // Altars (step 2): the ground under the landmarks

const { hypot, abs, cos, sin, min, max, PI } = Math;
export class IsleWorld extends mapWorld(RegionWorld) {
  // the ground made ready for the full-size landmarks (isle_layout.js); called by the place (isle_place.js) for every spot
  shaped(x, z, h) {
    for (const f of LEVEL) {
      const dx = x - f.x, dz = z - f.z; if (abs(dx) >= f.r1 || abs(dz) >= f.r1) continue; const d = hypot(dx, dz); if (d >= f.r1) continue;
      if (f.h === undefined) { if (f.mid) f.h = this.mapH(f.x, f.z); else { let s = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; s += this.mapH(f.x + cos(a) * f.r0, f.z + sin(a) * f.r0); } f.h = max(s / 12, this.seaLevel + 0.8); } }
      const k = 1 - smooth(f.r0, f.r1, d); h = h * (1 - k) + f.h * k;
    }
    // (dug 1.5 m deeper than the well's own floor, so the ground never shows through the floor's mosaic)
    { const W = HOLES.wellstair, d = hypot(x - W.x, z - W.z); if (d < W.r + 4) h -= (W.depth + 1.5) * (1 - smooth(W.r + 0.5, W.r + 3.5, d)); }
    const P = HOLES.plateau, d = hypot(x - P.x, z - P.z); if (d > 75) return h;
    { const along = (x - P.falls.x) * P.dir.x + (z - P.falls.z) * P.dir.z;                                      // the terrace over the cave
      const k = (1 - smooth(P.r0, P.r1, d + 2.5 * fbm(x * 0.05, z * 0.05 + 4, 2))) * smooth(13, 3, along + 1.5 * fbm(x * 0.09 + 3, z * 0.09, 2));
      if (k > 0) h += (P.top + 0.5 * fbm(x * 0.04, z * 0.04, 3) - h) * k; }
    { const C = HOLES.gorgeHead, ax = x - C.falls.x, az = z - C.falls.z, along = ax * C.dir.x + az * C.dir.z;   // the gully in front of the falls
      if (along > -2 && along < C.len + 8) { const side = abs(ax * C.dir.z - az * C.dir.x), t = min(1, max(0, along / C.len)), hw = C.hw0 + (C.hw1 - C.hw0) * t;
        const bed = C.floor + 0.95 * smooth(C.lip - 3, C.lip + 0.5, along) - C.fall * max(0, along - C.lip - 1.5);      // the pool's bed, its lip, and the way down
        const k = (1 - smooth(hw, hw + C.wall, side + 1.2 * fbm(x * 0.09, z * 0.09, 2))) * smooth(-2, 0.5, along) * (1 - smooth(C.len, C.len + 8, along));
        if (k > 0) h = min(h, h + (bed + 0.12 * fbm(x * 0.3, z * 0.3, 2) - h) * k); } }
    { const G = HOLES.grotto, k = 1 - smooth(G.r, G.r + 7, d + 1.2 * fbm(x * 0.12, z * 0.12, 2));      // (Eleven Altars' own digging, world.js landforms)
      if (k > 0) h = min(h, h + (G.floor + 0.25 * fbm(x * 0.4, z * 0.4, 2) + 0.06 * max(0, d - 6) - h) * k); }
    return h;
  }
  inPool(x, z, k = 1) { return ((x - POOL.x) / POOL.rx) ** 2 + ((z - POOL.z) / POOL.rz) ** 2 < k; }
  // the water's level: the Veilfall's pool, else the sea
  wlAt(x, z) { return this.pool && this.inPool(x, z, 1.1) ? POOL.wl : super.wlAt(x, z); }
  // the land past the frame, and the pool's own small sheet of water
  async chapterLand(progress, quality) {
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far shores', 0.88);
    await this.layFar(FARLAND, quality);
    const g = new THREE.CircleGeometry(1, 40); g.rotateX(-PI / 2); g.scale(POOL.rx * 1.05, 1, POOL.rz * 1.05); g.translate(POOL.x, 0, POOL.z);
    const m = this.water.material.clone(); for (const k of Object.keys(m.uniforms)) m.uniforms[k] = this.water.material.uniforms[k]; if (m.uniforms.uLevel) m.uniforms.uLevel = { value: POOL.wl };
    m.fragmentShader = m.fragmentShader.replace('if(texture2D(uB2,uv).b<0.5) discard;', '');
    this.pool = new THREE.Mesh(g, m); this.pool.position.y = POOL.wl; this.pool.renderOrder = 2; this.scene.add(this.pool);
  }
  // (a staged fight stands inside the land's border: isle_stage.js)
  edgeAt(x, z) { return this.wallDist(x, z) > 40 ? 0 : 2; }
}
