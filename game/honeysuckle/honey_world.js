// The Honeysuckle Isle's land (Dec 22, 2026): Eleven Altars' RegionWorld (used unchanged) on the island as the Tidemark map
// has it (honey_data.js, made by tools/honeysuckle/cut_honeysuckle.py and tools/map/cut_map.py). Made from the Heartisle's
// heart_world.js. Coordinates: x east, z south, metres.
import { RegionWorld } from 'ea/regions/region.js';
import { FARLAND } from './honey_far.js';
import { mapWorld } from '../shared/mapland.js';
import { clearProps } from 'ea/chapter/land.js';
import { roadAt } from './honey_layout.js';

export class HoneyWorld extends mapWorld(RegionWorld) {
  // the lantern road runs over the head of a small inlet: its bank carries it there too
  detail(x, z, h, slope, sd, isSea) { const y = super.detail(x, z, h, slope, sd, isSea); if (sd >= 0) return y; const r = roadAt(x, z); return r && r.d < 16 ? Math.max(y, this.place.ground(this, x, z, y)) : y; }
  async chapterLand(progress, quality) {
    const s = this.SPAWN; clearProps(this, [{ x: s.x, z: s.z, r: 12 }]);
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far shores', 0.8);
    await this.layFar(FARLAND, quality);
    this.lookWater(); return { start: { ...s } };
  }
  // Mirrormere's glint (mere_world.js lookWater, its first half: the moon's glint as a soft glitter path)
  lookWater() {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);`;
    const w = this.water; if (!w) return; const m = w.material; if (m.fragmentShader.split(from).length !== 2) return; m.fragmentShader = m.fragmentShader.replace(from, to); m.needsUpdate = true;
  }
}
