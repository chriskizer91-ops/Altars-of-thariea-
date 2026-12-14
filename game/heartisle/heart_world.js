// The Heartisle's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own
// cut of the island (regions/heartisle.js) at one third (heart_data.js, made by tools/heartisle/cut_heartisle.py). Made
// from Mirrormere's mere_world.js; what Mirrormere's own lake needed (the Mirror, the lilies, the fen, the drowned
// island) is left out. Here:
//   1. the island's water is the sea round it (region.js: data.island), the Hearthsea
//   2. past the frame, Eleven Altars' far land for the Heartisle (edges/farland_heartisle.js, its 'spray' style): the
//      Hearthsea and the coasts round it, at one third, with the region's own ground sunk under it past the seam
//      (Eleven Altars' chapter/edges.js adaptRegion, as Mirrormere has it)
//   3. Mirrormere's moon glint on the water (many small sparkles, never brighter than the moon; mere_world.js)
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/edges/farland_heartisle.js';
import { clearProps } from 'ea/chapter/land.js';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Eleven Altars' chapters' seam (as Mirrormere's)

export class HeartWorld extends RegionWorld {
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
  // the far land past the sea's race: Eleven Altars' FarLand with the Heartisle's own map cut, at one third
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'heartisle', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'spray', foot: 0.99 });
    this.far = new HeartFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion (as mere_world.js has it): past the seam the region's ground sinks under
  // the far land, and what grows there is let go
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
      if (/^keep_/.test(kind.name)) continue;      // (the drowned causeway's far lengths stay: they lie on the sea)
      kind.cells = kind.cells.map(a => { const keep = []; for (const idx of a) { if (reg.dist(kind.pos[idx * 4], kind.pos[idx * 4 + 2]) > SEAM - 0.004) gone++; else keep.push(idx); } return Int32Array.from(keep); });
    }
    this.adapted = { cells: changed, props: gone };
  }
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

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third (mere_world.js MereFarLand)
class HeartFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
