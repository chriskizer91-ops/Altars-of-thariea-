// The Heartisle's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own
// cut of the island (regions/heartisle.js) at one third (heart_data.js, made by tools/heartisle/cut_heartisle.py). Made
// from Mirrormere's mere_world.js; what Mirrormere's own lake needed (the Mirror, the lilies, the fen, the drowned
// island) is left out. Here:
//   0. (Dec 21) the ground is Christopher's Tidemark map: the keep stands on a green headland on the south shore of the
//      strait, its old causeway running out on a sand spit to the north (shared/mapland.js)
//   1. the water is the sea (region.js: data.island), the Hearthsea
//   2. past the frame, the map's own land and sea
//   3. Mirrormere's moon glint on the water (many small sparkles, never brighter than the moon; mere_world.js)
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { FARLAND } from './heart_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)
import { PAD } from './heart_layout.js';
import { clearProps } from 'ea/chapter/land.js';


export class HeartWorld extends mapWorld(RegionWorld) {
  constructor(...a) { super(...a); for (const t of this.sites) t.h = PAD.h; }      // the keep's level ground (heart_layout.js PAD)
  async chapterLand(progress, quality) {
    // the start: Eleven Altars' own ("Start, at the causeway's foot", its bench), where Noi's ship sets them down
    // (Christopher, Dec 11: "Yes noi's ship"). Its ground is cleared of trees round it, as Mirrormere's landing is
    const s = this.SPAWN; clearProps(this, [{ x: s.x, z: s.z, r: 14 }]);
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far shores', 0.88);
    await this.farLand(quality);
    this.lookWater();
    return { start: { ...s } };
  }
  // Mirrormere's glint (mere_world.js lookWater, its first half: the moon's glint as a soft glitter path)
  lookWater() {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);   /* Altars (Mirrormere's glitter path) */`;
    let n = 0;
    for (const w of [this.water]) { if (!w) continue; const m = w.material; if (m.fragmentShader.split(from).length !== 2) continue; m.fragmentShader = m.fragmentShader.replace(from, to); m.needsUpdate = true; n++; }
    this.glint = n;
  }
  farLand(quality) { return this.layFar(FARLAND, quality); }      // the land past the frame: the Tidemark map's own (shared/mapland.js; Dec 21)
  // Mirrormere's: the trees whose crowns stand in the middle of the first view are let go (toward the keep's gate)
  clearStartView(s, I) {
    const yaw = Math.atan2(I.x - s.x, I.z - s.z), fx = Math.sin(yaw), fz = Math.cos(yaw), gone = [];
    for (const [name, k] of Object.entries(this.kinds || {})) {
      if (!/^c_|^willow$|^cap$|^crystal$|^pine$|^oak$|^birch$/.test(name)) continue;
      k.cells = k.cells.map(a => { const keep = []; for (const idx of a) {
        const dx = k.pos[idx * 4] - s.x, dz = k.pos[idx * 4 + 2] - s.z, al = dx * fx + dz * fz, sd = Math.abs(dx * fz - dz * fx);
        if (al > -2 && al < 60 && sd < 3 + al * 0.3 + 4.8 * k.pos[idx * 4 + 3]) gone.push([name, +(dx + s.x).toFixed(1), +(dz + s.z).toFixed(1), +Math.hypot(dx, dz).toFixed(1)]); else keep.push(idx); }
        return keep.length === a.length ? a : Int32Array.from(keep); });
    }
    this.dirtyKinds = true; this.startCleared = gone; return gone;
  }
  mirrorArch() { }      // (Mirrormere's reflection of its arch: none here)
}
