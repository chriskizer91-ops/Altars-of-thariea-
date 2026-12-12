// Mirrormere's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut of
// the crater and lake (regions/mirrormere.js) at one third (mere_data.js, made by tools/mirrormere/cut_mirrormere.py), and
// what Eleven Altars' own Mirrormere chapter does to that land when it loads (chapter/mirrormere/index.js), at one third:
//   1. it finds its places from the land (sites.js: the middle of the lake, the landing on the shore, ...); here only
//      the landing (the start) and the drowned island are used, the rest wait for step 2
//   2. it raises the drowned island in the middle of the lake (island.js raiseIsland: a rocky shelf a hand's depth under
//      the water, knee-deep to wade on). Its dais, centre stone and broken pillars are the great altar's: not yet
//   3. past the crater's ridge, its far land: the map round Mirrormere (chapter/mirrormere/farland_data.js, Eleven
//      Altars' edges/farland.js), with the region's own ground sunk under it past the seam (chapter/edges.js adaptRegion)
// The changes for one third are marked "Altars:". Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/chapter/mirrormere/farland_data.js';
import { findSites } from 'ea/chapter/mirrormere/sites.js';
import { raiseIsland } from 'ea/chapter/mirrormere/island.js';
import { clearProps } from 'ea/chapter/land.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Eleven Altars' chapter's own seam for Mirrormere (index.js: RegionEdges seam 1.08)

export class MereWorld extends RegionWorld {
  // Altars: Eleven Altars' region kit turns a lake cell standing more than 4 m off the water level into wet fen ground
  // (a pond at another height has no water plane). At one third the map's heights are a third, so its test is made on
  // the full-size heights (4 m there is 1.33 m here), so the same ponds stay fen as in Eleven Altars' own Mirrormere.
  coarse() {
    super.coarse();
    const k = this.D.scale.k, n = this.cn, L = this.cW.lake; if (!L) return;
    for (let i = 0; i < n * n; i++) {
      if (!L[i] || this.cK[i] !== 2) continue;
      const hFull = (this.cH[i] - WL) / k + WL;
      if (Math.abs(this.cH[i] - WL) <= 4 && Math.abs(hFull - WL) > 4) { L[i] = 0; (this.cW.fen || (this.cW.fen = new Float32Array(n * n)))[i] = 1; }
    }
    this.groups = Object.keys(this.cW);
  }

  // Eleven Altars' chapter's own steps on its land, in its own order (index.js start): find the places, raise the island,
  // build the edge's far land. Then the landing is cleared of trees, as its chapter does.
  async chapterLand(progress, quality) {
    await progress('Finding the drowned island', 0.8);
    const S = this.sites2 = findSites(this, WL);
    this.island = S.island;
    this.islandBase = raiseIsland(this, U, S.island, WL);
    // the witches start where Noi's airship sets down (sites.js "landing"; Christopher, Dec 11: "Yes noi's ship"), looking
    // along the longest stretch of open water from there (toward the island a hill of the same point of land is in the
    // way). (Its "spawn", 9 m further inland, is for arriving on foot; at one third it stands on the bank's steep foot.)
    this.SPAWN = { x: S.landing.x, z: S.landing.z, yaw: this.openView(S.landing) };
    // the chapter's own clearing round the landing and the start (index.js), and its violet willows kept off the landing
    clearProps(this, [{ ...S.landing, r: 20 }, { ...S.spawn, r: 9 }]);
    clearProps(this, [{ ...S.landing, r: 62 }], ['willow']);
    // Altars (Mirrormere): the region kit's own sea sheet (the map's sea in the far south-west, outside the crater) is
    // left to the far land, which draws the same sea; the two together showed the frame's square edge
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
    this.lookWater();
    return S;
  }

  // Altars (Mirrormere, look pass, Dec 12): the first view. From the start the great altar's arch stands 155 m across
  // the water; a fir on the knoll's edge stood just left of it (on the Phone it filled the left third of the screen). The
  // trees (and Eleven Altars' pale crystal shards, one of which stood behind that fir) whose crowns reach into the middle of the start's view (about 17 degrees either side of the line to the arch,
  // within 60 m) are let go. Returns what went, for the report.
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

  // Altars (Mirrormere, look pass, Dec 12): the moon's glint on the lake. The region kit's water (region.js) gives the
  // moon one sharp, very bright reflection off ripples a metre or two across; near the camera one ripple filled a big
  // part of the screen and went white (with the laptop's glow over it). Here the glint is made of many small sparkles
  // on a finer ripple, never brighter than the moon's own light, and it fades in over the nearest 2 to 20 m, so it
  // reads as a soft glitter path toward the moon. Cost: three more small noise sums on each water pixel (no texture reads).
  lookWater() {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);   /* Altars (Mirrormere, look pass): a soft glitter path */`;
    for (const w of [this.water]) {
      if (!w) continue; const m = w.material;
      if (m.fragmentShader.split(from).length !== 2) throw new Error('Mirrormere look: the water glint line was not found once');
      m.fragmentShader = m.fragmentShader.replace(from, to); m.needsUpdate = true;
    }
  }

  // Altars (Mirrormere): which way from a spot shows the most water before the land rises above eye height (72 directions)
  openView(p) {
    const eye = this.h(p.x, p.z) + 1.6; let best = 0, bestA = 0;
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * 2 * Math.PI; let water = 0;
      for (let r = 4; r < 500; r += 4) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, h = this.h(x, z); if (h < this.wlAt(x, z)) water++; else if (h > eye + r * 0.02) break; }
      if (water > best) { best = water; bestA = a; }
    }
    return bestA;
  }

  // the far land past the crater's ridge: Eleven Altars' FarLand with Mirrormere's own map cut, at one third
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'mirrormere', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'needles', foot: 0.98 });
    this.far = new MereFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion, unchanged but for its names: past the seam the region's own ground sinks
  // under the far land, and what grows there is let go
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
}

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third. Altars: the map picture is read
// three times as far out (one third size) and the right way round (z south here), and its heights are a third, measured
// from the lake as the land's are. The sheet reaches 22 km / 3 (build.mjs lets farland.js take `rmax`).
class MereFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
