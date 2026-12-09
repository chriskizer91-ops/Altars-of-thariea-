// Home Isle's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged), told how to join two of
// Christopher's own pieces of land:
//   1. the island, from his map of Aethermoor (Coven's map pictures, cut by tools/home-isle/cut_home_isle.py), at one third
//   2. the Moonwood valley, worked out from Eleven Altars' own valley code (world.js heightFn: its ten-sided rim, the lake,
//      the gorge and falls, the mesas, the hills, the levelled spots for its landmarks and altars), at one third
// and the little that joins them (Altars: marked below; Claude's, a proposal):
//   - outside the rim's crest the rim's outer slope comes down as Eleven Altars' own map edit has it (tools/mapedit/
//     patch_island.py: the crest's height falling away over 400 m, ragged at its foot), and the island's own ground takes
//     over wherever it is higher (patch_island.py's "the higher of the two"); where the map's ground is higher than the
//     crest right behind it, it rises from the crest over 40 m instead of in one step
//   - the valley keeps its own heights and its own lake level (3 m); the sea lies at 2 m
//   - what grows: inside the rim, Eleven Altars' valley's own rule (its forest pattern, rock on the high rim, pines up
//     there, willows by its lake, glowcaps in its glades: isle_place.js); outside, the map's kinds of ground
// Coordinates: x east, z south, metres, the valley's middle at (0, 0). Eleven Altars' valley has +z north, so a point
// here is (3x, -3z) in its own metres.
import { RegionWorld } from 'ea/regions/region.js';
import { eaHeightFn, edgeD as eaEdge, WL as EA_WL } from 'ea/world.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { LEVEL, HOLES, DRY } from './isle_layout.js';         // Altars (step 2): the ground under the landmarks

export class IsleWorld extends RegionWorld {
  // the valley's numbers (worked out when first asked for: the region kit's constructor already asks for heights)
  get V() {
    if (!this._V) { const V = this.D.valley; this._V = { k: 1 / V.scale, flip: V.flipZ ? -1 : 1, lift: V.lift, apo: V.apo, skirt: V.skirt, wl: V.eaWL * V.scale + V.lift, sea: this.D.yOffset }; }
    return this._V;
  }
  // ---------------------------------------------------------------- the valley, worked out from Eleven Altars' code
  vEdge(x, z) { const V = this.V; return eaEdge(x * V.k, z * V.k * V.flip); }
  vRaw(x, z) { const V = this.V; return eaHeightFn(x * V.k, z * V.k * V.flip) / V.k + V.lift; }
  // Altars (step 2): the valley's heights, with the ground made ready for the full-size landmarks (isle_layout.js):
  // levelled under each structure, the Wellstair's shaft and the Hidden Library's cave dug at full size
  vHeight(x, z) {
    let h = this.vRaw(x, z);
    for (const f of LEVEL) {
      const d = Math.hypot(x - f.x, z - f.z); if (d >= f.r1) continue;
      if (f.h === undefined && f.mid) f.h = this.vRaw(f.x, f.z);
      if (f.h === undefined) { let s = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; s += this.vRaw(f.x + Math.cos(a) * f.r0, f.z + Math.sin(a) * f.r0); } f.h = Math.max(s / 12, this.V.wl + 0.5); }
      const k = 1 - smooth(f.r0, f.r1, d); h = h * (1 - k) + f.h * k;
    }
    // (dug 1.5 m deeper than the well's own floor, so the ground never shows through the floor's mosaic)
    { const W = HOLES.wellstair, d = Math.hypot(x - W.x, z - W.z); if (d < W.r + 4) h -= (W.depth + 1.5) * (1 - smooth(W.r + 0.5, W.r + 3.5, d)); }
    { const P = HOLES.plateau, d = Math.hypot(x - P.x, z - P.z);                // the plateau widened round the cave, behind the falls
      if (d < P.r1 + 4) { const along = (x - P.falls.x) * P.dir.x + (z - P.falls.z) * P.dir.z, k = (1 - smooth(P.r0, P.r1, d + 2.5 * fbm(x * 0.05, z * 0.05 + 4, 2))) * smooth(1.5, -3, along);
        if (k > 0) h = Math.max(h, h + (P.top + 0.5 * fbm(x * 0.04, z * 0.04, 3) - h) * k); } }
    { const C = HOLES.gorgeHead, ax = x - C.falls.x, az = z - C.falls.z, along = ax * C.dir.x + az * C.dir.z;   // the gorge's head, full width at the falls
      if (along > -2 && along < C.len + 8) { const side = Math.abs(ax * C.dir.z - az * C.dir.x), t = Math.min(1, Math.max(0, along / C.len)), hw = C.hw0 + (C.hw1 - C.hw0) * t;
        const k = (1 - smooth(hw, hw + C.wall, side + 1.2 * fbm(x * 0.09, z * 0.09, 2))) * smooth(-2, 0.5, along) * (1 - smooth(C.len, C.len + 8, along));
        if (k > 0) h = Math.min(h, h + (C.floor + 0.25 * fbm(x * 0.3, z * 0.3, 2) - h) * k); } }
    { const G = HOLES.grotto, d = Math.hypot(x - G.x, z - G.z), k = 1 - smooth(G.r, G.r + 7, d + 1.2 * fbm(x * 0.12, z * 0.12, 2));      // (Eleven Altars' own digging, world.js landforms)
      if (k > 0) h = Math.min(h, h + (G.floor + 0.25 * fbm(x * 0.4, z * 0.4, 2) + 0.06 * Math.max(0, d - 6) - h) * k); }
    return h;
  }
  dry(x, z) { for (const d of DRY) if (Math.hypot(x - d.x, z - d.z) < d.r) return true; return false; }
  // the crest's height straight out from the middle at this angle (looked up in a table made once: 1440 directions)
  crestH(x, z) { const a = Math.atan2(z, x), n = this.crest.length, f = ((a / (2 * Math.PI) + 1) % 1) * n, i = Math.floor(f) % n, t = f - Math.floor(f); return this.crest[i] * (1 - t) + this.crest[(i + 1) % n] * t; }
  // Altars: the join. The valley inside the crest; beyond it, Eleven Altars' outer slope (patch_island.py) and the map
  joined(x, z, mapH) {
    const V = this.V, e = this.vEdge(x, z);
    if (e <= 1) return this.vHeight(x, z);
    const out = (e - 1) * V.apo;                                                   // metres beyond the crest
    const t = out / (V.skirt * (1 + 0.18 * fbm(x * 0.012 + 5, z * 0.012 - 3, 2) * 1.6));
    const base = V.sea - 6, cr = this.crestH(x, z);
    const skirt = t >= 1 ? -1e9 : base + (cr - base) * (1 - t) ** 1.6 + 0.8 * fbm(x * 0.05, z * 0.05, 2) * (1 - t);   // (patch_island.py's slope and its ragged noise)
    if (skirt < -1e8) return mapH;
    // Altars: the higher of the two, rounded where they meet (6 m), so the slope's foot leaves no crease; higher map
    // ground rises from the crest over 40 m instead of in one step
    const m = skirt + (mapH - skirt) * smooth(0, 40, out), d = Math.abs(m - skirt), r = Math.max(6 - d, 0) / 6;
    return Math.max(m, skirt) + r * r * 6 / 4;
  }
  // everything the valley needs, worked out once on the land's fine grid before the region kit builds (about 0.4 million
  // spots: Eleven Altars works out four times as many for its own valley when it starts)
  async prepareValley(progress) {
    const N = this.N, st = this.STEP, H0 = this.HALF, V = this.V;
    this.crest = new Float32Array(1440);
    for (let i = 0; i < 1440; i++) {
      const a = i / 1440 * 2 * Math.PI; let r = V.apo; for (let k = 0; k < 6; k++) r /= this.vEdge(Math.cos(a) * r, Math.sin(a) * r);
      this.crest[i] = this.vHeight(Math.cos(a) * r * 0.995, Math.sin(a) * r * 0.995);
    }
    const reach = 1 + (V.skirt * 1.4 + 30) / V.apo;                                   // past this, the map alone
    const JH = this.JH = new Float32Array(N * N).fill(NaN), VE = this.VE = new Float32Array(N * N).fill(9);
    for (let j = 0; j < N; j++) {
      const z = -H0 + j * st;
      for (let i = 0; i < N; i++) {
        const x = -H0 + i * st, e = this.vEdge(x, z); if (e > reach) continue;
        VE[j * N + i] = e; JH[j * N + i] = this.joined(x, z, super.mapH(x, z));
      }
      if (j % 128 === 0) await progress('Reading the Moonwood', j / N * 0.1);
    }
    this.ready = true;
  }
  async build(progress) { await this.prepareValley(progress); return super.build(progress); }
  cell(x, z) { const N = this.N, i = Math.round((x + this.HALF) / this.STEP), j = Math.round((z + this.HALF) / this.STEP); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }
  edgeAt(x, z) { if (!this.ready) return this.vEdge(x, z); const k = this.cell(x, z); return k < 0 ? 9 : this.VE[k]; }
  // the land's shape before its detail: the joined height where the valley reaches, the map's elsewhere
  mapH(x, z) {
    const m = super.mapH(x, z); if (!this.ready) return m;
    const k = this.cell(x, z); if (k < 0 || this.VE[k] > 8) return m;
    const N = this.N, gx = (x + this.HALF) / this.STEP, gz = (z + this.HALF) / this.STEP;
    if (Math.abs(gx - Math.round(gx)) < 1e-3 && Math.abs(gz - Math.round(gz)) < 1e-3) return this.JH[k];
    return this.joined(x, z, m);
  }
  // the still water: the valley's lake at Eleven Altars' own level inside the rim, the sea everywhere else
  wlAt(x, z) { return this.edgeAt(x, z) < 1 ? (this.dry(x, z) ? this.V.wl - 40 : this.V.wl) : super.wlAt(x, z); }      // Altars (step 2): no water in the Wellstair's shaft
  // what kind of ground: inside the rim, Eleven Altars' valley's own (world.js build: its forest pattern, rock on the
  // high rim, the lake where its ground is under its water); on the rim's outer slope where it stands above the map, the
  // kinds patch_island.py gives it (rock high, pines, then leafy woods); elsewhere the map's
  weights(x, z, only) {
    const e = this.edgeAt(x, z);
    if (e > 8) return super.weights(x, z, only);
    const V = this.V, o = { ...this.W0 }, X = x * V.k, Z = z * V.k * V.flip;
    const h = this.mapH(x, z);
    if (e < 1) {
      if (h < V.wl && !this.dry(x, z)) { o.lake = 1; return o; }
      const forest = smooth(-0.08, 0.3, fbm(X * 0.0045 + 50, Z * 0.0045 - 20, 3)) * (1 - smooth(0.88, 0.97, e));
      o.rock = smooth(0.85, 0.97, e) * 0.9;
      if (e > 0.8) { o.pine = Math.min(1, forest + 0.3); o.grass = 1 - o.pine; }
      else { o.leafy = forest; o.grass = 1 - forest; }
      return o;
    }
    const m = super.mapH(x, z);
    if (h > m + 1) {                                                                  // the rim's outer slope stands here
      if (h < V.sea) { o.lake = 1; return o; }
      const hh = (h - V.lift) * V.k;                                                  // in the map's own metres
      if (hh > 110) o.rock = 1; else if (hh > 30) o.pine = 1; else o.leafy = 1;
      return o;
    }
    return super.weights(x, z, only);
  }
  // the detail the map's 40 m grid can't hold: Eleven Altars' region kit's own (detail in region.js), with two changes
  // Altars: (1) inside the rim the valley's own heights are kept as they are (they are already fine: the valley's code);
  // (2) no ridge along the border and no levelling round the kept spots (the border is out at sea; the valley's code
  // already levels its landmarks' and altars' ground)
  detail(x, z, h, slope, sd, isSea) {
    if (this.edgeAt(x, z) < 1) return h;
    const w = this.weights(x, z);
    const steep = smooth(0.3, 0.95, slope);
    h += fbm(x * 0.024, z * 0.024, 3) * (0.8 + 4 * steep);
    const rd = 1 - Math.abs(noise(x * 0.031 + 7, z * 0.031) * 2 - 1), rd2 = 1 - Math.abs(noise(x * 0.09, z * 0.09 + 3) * 2 - 1);
    h += ((rd * rd - 0.33) * 6 + (rd2 * rd2 - 0.33) * 1.6) * steep * (0.55 + w.rock);
    if (steep > 0.02) { const s = 4.2 + 1.5 * noise(x * 0.01, z * 0.01), t = h / s, f = t - Math.floor(t); h += (smooth(0.3, 0.7, f) - f) * s * 0.5 * steep; }
    const forest = w.pine + w.leafy * 0.8;
    h += fbm(x * 0.12, z * 0.12, 2) * 0.42 * forest + fbm(x * 0.33, z * 0.33, 2) * 0.12 * forest;
    h += fbm(x * 0.028, z * 0.028, 2) * 0.9 * (w.grass + w.farm + w.fen * 0.5);
    h += fbm(x * 0.45, z * 0.45, 2) * 0.1;
    if (w.river > 0.2) h -= smooth(0.25, 0.75, w.river) * (1.8 + 0.8 * noise(x * 0.05, z * 0.05));
    if (isSea) return Math.min(h, this.seaLevel - 1.5);
    const L = this.wlAt(x, z);
    if (sd < 0) { const d = -sd; return L - Math.min(12, 0.35 + d * 0.085 + d * d * 0.0003) + fbm(x * 0.06, z * 0.06, 2) * 0.35 * smooth(2, 12, d); }
    const bank = L + 0.3 + sd * 0.2 + fbm(x * 0.07, z * 0.07, 2) * 0.25;
    const k = smooth(2, 5 + 30 * (1 - steep) * (1 - steep), sd);
    h = h * k + Math.min(h, bank + 0.5 * sd) * (1 - k);
    return Math.max(h, L + 0.25 + Math.min(sd, 3) * 0.08);
  }
}
export { EA_WL };
