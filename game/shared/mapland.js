// The lands on Christopher's Tidemark map (Dec 21, 2026: "the map is becoming the world that other games will be on", "I
// want that to be the source of Truth", "redoing the environment of the game so that it matches the environment of the map").
// One place for what every land takes from the map; tools/map/cut_map.py puts the map's own ground, water and kinds of
// ground into each land's data file, and this turns them into the land you walk on:
//   mapWorld(Base)     the land: the map's ground as it is (every 4.4 m, not guessed from 40 m squares), its shores and water,
//                      only small detail added (ledges in steep rock, hummocks); shallow water turquoise, as the map has it
//   mapPlace(place)    the look: the ground painted in the map's colours by its kinds of ground (sand, red banded rock, meadow,
//                      forest, fen, farm, snow), beaches along its shores, trees where the map has forest
//   MapFarLand         the land round the frame, in the same colours
// The light stays the game's own (its evening sky). x east, z south, metres; one third of the map's size.
import * as THREE from 'three';
import { FarLand } from 'ea/edges/farland.js';
import { WL, U } from 'ea/world.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { makeRegion } from 'ea/edges/region.js';
import { MOODS } from './ea_patches.mjs';
const NIGHT = (MOODS.coven.water ?? 1) * (MOODS.coven.light ?? 1);      // (Dec 22) the sea under the eclipse

// the map's own ground colours (Tidemark's "paints", by kind 0 to 12), and its sea, shallow and deep
export const PAINT = ['#1f6f86', '#6f8f7e', '#6f8f7e', '#2c523d', '#61813f', '#9bad49', '#e4b45d', '#667742', '#e9cc8e', '#e99a47', '#b65632', '#93887f', '#f4f5fa'];
export const SEA = { shallow: '#5cc4cc', deep: '#1b5a80' };
// (shared/ea_patches.mjs: stones and grass read these, so they take the ground's colour; uMapOn 0 = a land not on the map yet)
Object.assign(U, { uMapC: { value: null }, uMapM: { value: null }, uMapOn: { value: 0 } });
const NAMES = ['sea', 'river', 'lake', 'pine', 'leafy', 'grass', 'farm', 'fen', 'sand', 'desert', 'mesa', 'rock', 'snow'];
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const cr = (t) => { const t2 = t * t, t3 = t2 * t; return [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; };
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

export const mapWorld = (Base) => class extends Base {
  coarse() {
    super.coarse();
    const F = this.D.fine; if (!F) return;
    const u = F.u, get = (s) => { const b = bytes(s), v = new Int16Array(b.buffer), o = new Float32Array(v.length); for (let i = 0; i < o.length; i++) o[i] = v[i] * u; return o; };
    this.fn = F.n; this.fH = get(F.h);
    if (F.w) { this.fW = get(F.w); const b = bytes(F.dry); this.fDry = (k) => (b[k >> 3] >> (7 - (k & 7))) & 1; }
    // every water of the map is water here (Eleven Altars' cut made ponds off the main level wet ground)
    if (this.cW.fen && this.cW.lake) for (let i = 0; i < this.cK.length; i++) if (this.cK[i] === 2 && !this.cW.lake[i]) { this.cW.lake[i] = 1; this.cW.fen[i] = 0; }
  }
  fineAt(A, x, z, smoothly) {
    const F = this.D.fine, n = this.fn, u = Math.min(n - 1.001, Math.max(0, (x - F.x0) / F.step)), v = Math.min(n - 1.001, Math.max(0, (z - F.z0) / F.step)), i = u | 0, j = v | 0, fu = u - i, fv = v - j;
    if (!smoothly) { const k = j * n + i; return (A[k] * (1 - fu) + A[k + 1] * fu) * (1 - fv) + (A[k + n] * (1 - fu) + A[k + n + 1] * fu) * fv; }
    const wu = cr(fu), wv = cr(fv); let s = 0;
    for (let b = 0; b < 4; b++) { const jj = Math.min(n - 1, Math.max(0, j - 1 + b)) * n; let r = 0; for (let a = 0; a < 4; a++) r += A[jj + Math.min(n - 1, Math.max(0, i - 1 + a))] * wu[a]; s += r * wv[b]; }
    return s;
  }
  mapH(x, z) { return this.fH ? this.fineAt(this.fH, x, z, true) : super.mapH(x, z); }
  // (D.oneLevel: a land with no water of its own; the map's sea lies far below it, and shows where its frame reaches the coast)
  wlAt(x, z) { return this.fW ? this.fineAt(this.fW, x, z, false) : this.D.oneLevel !== undefined ? this.D.oneLevel : super.wlAt(x, z); }
  // is it under the map's water here (the map's ground against the map's water level, over the water's own cells)
  wetAt(x, z) {
    const d = this.wlAt(x, z) - this.mapH(x, z); if (d <= 0) return false; if (!this.fW) return true;
    const F = this.D.fine, n = this.fn, i = Math.min(n - 1, Math.max(0, Math.round((x - F.x0) / F.step))), j = Math.min(n - 1, Math.max(0, Math.round((z - F.z0) / F.step)));
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < n && q < n && !this.fDry(q * n + p)) return true; }
    return false;
  }
  weights(x, z, only) {
    if (!this.fH) return super.weights(x, z, only);
    if (only && only[0] === 'lake') return { ...this.W0, lake: this.wetAt(x, z) ? 1 : 0 };
    // the map bends the borders between kinds of ground by about 18 m (6 m here)
    const C = this.D.coarse, n = this.cn, o = { ...this.W0 }, wx = x + fbm(x * 0.036, z * 0.036, 3) * 9, wz = z + fbm(x * 0.036 + 40, z * 0.036 - 17, 3) * 9;
    const u = (wx - C.x0) / C.step, v = (C.z0 - wz) / C.step, i = Math.min(n - 2, Math.max(0, Math.floor(u))), j = Math.min(n - 2, Math.max(0, Math.floor(v))), fu = Math.min(1, Math.max(0, u - i)), fv = Math.min(1, Math.max(0, v - j));
    const k0 = j * n + i, wa = (1 - fu) * (1 - fv), wb = fu * (1 - fv), wc = (1 - fu) * fv, wd = fu * fv;
    for (const g of (only || this.groups)) { const W = this.cW[g]; if (W) o[g] = W[k0] * wa + W[k0 + 1] * wb + W[k0 + n] * wc + W[k0 + n + 1] * wd; }
    return o;
  }
  // the map's ground, with only what its 13 m samples cannot hold
  detail(x, z, h, slope, sd, isSea) {
    if (!this.fH) return super.detail(x, z, h, slope, sd, isSea);
    const w = this.weights(x, z), P = this.place, steep = smooth(0.45, 1.1, slope), L = this.wlAt(x, z), rock = Math.min(1, w.mesa + w.desert * 0.9 + w.rock + w.snow * 0.5);
    if (sd < 0) { const d = -sd, B = P && P.bowl ? P.bowl(this, x, z, d) : null; if (B !== null && B !== undefined) return L - B; return L - Math.min(12, 0.3 + d * 0.075 + d * d * 0.0003) + fbm(x * 0.06, z * 0.06, 2) * 0.3 * smooth(2, 12, d); }
    if (steep > 0.02) {
      const rd = 1 - Math.abs(noise(x * 0.05 + 7, z * 0.05) * 2 - 1), rd2 = 1 - Math.abs(noise(x * 0.14, z * 0.14 + 3) * 2 - 1);
      h += ((rd * rd - 0.33) * 2.6 + (rd2 * rd2 - 0.33) * 0.9) * steep;
      const s = 2.7 + noise(x * 0.01, z * 0.01), t = h / s, f = t - Math.floor(t); h += (smooth(0.3, 0.7, f) - f) * s * 0.62 * steep * (0.35 + 0.65 * rock);      // hard beds stand out as ledges
    }
    const soft = 1 - steep, forest = w.pine + w.leafy * 0.8;
    h += (fbm(x * 0.12, z * 0.12, 2) * 0.3 * forest + fbm(x * 0.06, z * 0.06, 2) * 0.35 * (1 - w.farm * 0.6) + fbm(x * 0.45, z * 0.45, 2) * 0.09) * soft;
    for (const t of this.sites) { const k = 1 - smooth(t.r, t.r + 25, Math.hypot(x - t.x, z - t.z)); if (k > 0) h = h * (1 - k) + (t.h + fbm(x * 0.1, z * 0.1, 2) * 0.15) * k; }
    if (P && P.dry) return P.ground ? P.ground(this, x, z, h, L, sd, w, slope) : h;
    // a beach where the shore is gentle; a cliff keeps its foot in the water
    const bank = L + 0.3 + sd * 0.16 + fbm(x * 0.07, z * 0.07, 2) * 0.2, k = smooth(1.5, 3 + 12 * (1 - steep) * (1 - steep), sd);
    h = h * k + Math.min(h, bank + 0.4 * sd) * (1 - k);
    if (P && P.ground) h = P.ground(this, x, z, h, L, sd, w, slope);
    return Math.max(h, L + 0.22 + Math.min(sd, 3) * 0.08);
  }
  paint(x, z, h, slope, sd, isSea, BM, BM2, o) {
    super.paint(x, z, h, slope, sd, isSea, BM, BM2, o); if (!this.fH) return;
    // the beach: no grass on the sand strip along the water
    const b = beachK(sd, slope, x, z); if (b > 0) { BM[o] *= 1 - b; BM[o + 2] *= 1 - b; BM[o + 1] *= 1 - b; }
  }
  // a picture of the map's colours over the frame (rgb), and what each spot is (r red rock, g grey rock and snow, b dry sand, a fields)
  mapTextures() {
    const N = 512, C = new Uint8Array(N * N * 4), M = new Uint8Array(N * N * 4), W = new Uint8Array(N * N), D = new Uint8Array(N * N), P = PAINT.map(lin), enc = (v) => Math.round(255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -this.HALF + (i + 0.5) / N * this.SIZE, z = -this.HALF + (j + 0.5) / N * this.SIZE, w = this.weights(x, z), k = (j * N + i) * 4; let r = 0, g = 0, b = 0, s = 0;
      for (let q = 3; q < 13; q++) { const v = w[NAMES[q]]; if (!v) continue; r += P[q][0] * v; g += P[q][1] * v; b += P[q][2] * v; s += v; }
      if (s < 0.3) W[j * N + i] = 1; if (s < 0.02) { [r, g, b] = P[8]; s = 1; }      // under water: the sand of the bed
      C[k] = enc(r / s); C[k + 1] = enc(g / s); C[k + 2] = enc(b / s); C[k + 3] = 255 * Math.min(1, (w.snow) / s);
      const red = this.place && this.place.redRock ? w.rock + w.sand : 0;      // a land whose bare rock is the same red sandstone
      M[k] = 255 * Math.min(1, (w.mesa + w.desert * 0.999 + red) / s); M[k + 1] = 255 * Math.min(1, Math.max(0, w.rock - red) / s);
      if (red && w.rock) { const q = w.rock / s; for (let e = 0; e < 3; e++) C[k + e] = C[k + e] * (1 - q) + enc(P[10][e]) * q; } M[k + 2] = 255 * Math.min(1, (w.desert + w.sand) / s); M[k + 3] = 255 * Math.min(1, w.farm / s);
    }
    // spread the land's own kind a little way under the water
    for (let pass = 0; pass < 34; pass++) { const M0 = M.slice(), C0 = C.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const q = j * N + i; if (!W[q]) continue; let n = 0, a = [0, 0, 0, 0], c = [0, 0, 0]; for (const o of [-1, 1, -N, N]) if (!W[q + o]) { for (let e = 0; e < 4; e++) a[e] += M0[(q + o) * 4 + e]; for (let e = 0; e < 3; e++) c[e] += C0[(q + o) * 4 + e]; n++; }
      if (n) { for (let e = 0; e < 4; e++) M[q * 4 + e] = a[e] / n; for (let e = 0; e < 3; e++) C[q * 4 + e] = c[e] / n; D[q] = 1; } } for (let q = 0; q < W.length; q++) if (D[q]) { W[q] = 0; D[q] = 0; } }
    const T = (d, cs) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; if (cs) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
    return [T(C, true), T(M, false)];
  }
  // the land round the frame (Eleven Altars' region edge does this too), at one third: its square seam 24 m (8 m here)
  // inside the frame, no sinking of this land's own ground, so the map's shape runs on unbroken
  async layFar(FARLAND, quality) {
    const k = this.D.scale.k, H = this.HALF - 24 * k, reg = this.farReg = makeRegion({ id: 'map-frame', dist: (x, z) => Math.max(Math.abs(x), Math.abs(z)) / H, center: [0, 0] });
    this.far = new MapFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: 1.0, quality, k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * k });
    await this.far.build(); this.stats.world += this.far.tris;
    // the storm standing at a dry land's edge (Eleven Altars' stormCurtain), as dark as the night and thin enough for the sky
    const fx = this.stormFx && this.stormFx.mesh.material.uniforms; if (fx) { fx.uCol.value.multiplyScalar(0.34); fx.uA.value *= 0.62;
      // (its billows do not meet where the ring closes: it thins out to nothing there, so no straight edge stands in the sky)
      const m = this.stormFx.mesh, uv = m.geometry.attributes.uv, per = uv.getX(uv.count - 1); m.material.fragmentShader = m.material.fragmentShader.replace('float near=', `a*=smoothstep(0.,160.,vUv.x)*smoothstep(0.,160.,${per.toFixed(1)}-vUv.x); float near=`); m.material.needsUpdate = true; }
  }
  // the ground anywhere, the far land's past the frame
  groundAt(x, z) { if (this.far && this.farReg.dist(x, z) > 1.0) return this.far.ground(x, z); return Math.max(this.h(x, z), this.wlAt(x, z) - 0.9); }
  terrainMaterial() { const m = super.terrainMaterial(); if (this.fH) {
    m.fragmentShader = m.fragmentShader.replace('*vec3(0.5,0.5,0.7)*wet*0.6', `*vec3(0.5,0.5,0.7)*wet*${(0.6 * NIGHT).toFixed(3)}`);      // (the wet sand's sheen, by night)
    const [c, k] = this.mapTextures(); U.uMapC.value = c; U.uMapM.value = k; U.uMapOn.value = 1; m.uniforms.uMapC = U.uMapC; m.uniforms.uMapM = U.uMapM; } return m; }
  makeWater() {
    super.makeWater(); if (!this.fH) return;
    if (this.D.oneLevel !== undefined && this.water) { const L = this.D.oneLevel, w = this.water; w.position.y = L; if (w.material.uniforms.uLevel) w.material.uniforms.uLevel.value = L; if (this.sea) { this.scene.remove(this.sea); this.sea = null; } }
    const col = (h) => new THREE.Color(h).multiplyScalar(0.5 * NIGHT);
    for (const m of [this.water, this.sea]) { if (!m || !m.material) continue; const M = m.material, s0 = M.fragmentShader;
      const pw = (this.place && this.place.water) || {}, SW = pw.map || SEA; M.uniforms.uShal = { value: col(SW.shallow) }; M.uniforms.uDeepC = { value: col(SW.deep) }; 
      if (pw.keep) continue;
      // the map's water: turquoise over the shallows, blue where it is deep, the evening sky only at a glancing look
      M.fragmentShader = s0.replace('void main(){', 'uniform vec3 uShal, uDeepC; void main(){').replace('vec3 deep=vec3(0.01,0.04,0.06), sky=uFogColor*1.4;', 'vec3 deep=mix(uShal,uDeepC,0.75*smoothstep(1.,13.,d)), sky=uFogColor*1.5;').replace('vec3 col=mix(deep,sky,0.25+0.75*fr);', 'vec3 col=mix(deep,sky,0.06+0.7*fr);')
        .replace('vec3 col=mix(uDeep,sky,uSkyK+(1.-uSkyK)*fr*uFres);', 'vec3 col=mix(mix(uShal,uDeepC,0.75*smoothstep(1.,13.,d)),sky,0.06+0.7*fr);').replace('col=mix(col,uDeep*0.6,uMurk*(1.-fr)*vnoise(p*0.02+3.)) ;', '')
        // the map's thin line of foam where the waves come in
        .replace('col+=(1.-shore)*vec3(0.3,0.35,0.5)*0.15;', `float fm=0.5+0.5*sin(uTime*0.9-d*9.+vnoise(p*0.12)*6.); col=mix(col,vec3(${(0.62 * NIGHT).toFixed(3)},${(0.66 * NIGHT).toFixed(3)},${(0.72 * NIGHT).toFixed(3)}),(1.-smoothstep(0.1,0.55,d))*(0.35+0.5*fm)*(0.4+0.6*vnoise(p*1.3+uTime*0.2)));`);
      // toward the frame's edge the sea turns to the far land's own (makeMesh below), so no line shows where one ends
      M.uniforms.uHalfF = { value: this.HALF };
      M.fragmentShader = M.fragmentShader.replace('vec3(1.,0.95,1.2)*6.;', 'vec3(1.,0.95,1.2)*1.1;');      // the moonlight's path on the water, soft under the eclipse (it was blown white)
      const end = 'gl_FragColor=vec4(fogIt(col,vW)'; if (M.fragmentShader.includes(end)) M.fragmentShader = M.fragmentShader.replace('void main(){', 'uniform float uHalfF; void main(){').replace(end, 'float fe=smoothstep(uHalfF-120.,uHalfF-8.,max(abs(vW.x),abs(vW.z))); col=mix(col,mix(uDeepC*0.5,uFogColor*1.45,0.06+0.7*fr),fe*smoothstep(0.3,2.,d)); ' + end);
      M.needsUpdate = true; }
  }
};
// how much of the ground is beach, sd metres in from the water: the map's sand runs about 20 m up a gentle shore (7 m here)
export function beachK(sd, slope, x, z) { return sd < 0 ? 1 : (1 - smooth(4 + 4 * noise(x * 0.04, z * 0.04), 9 + 5 * noise(x * 0.04, z * 0.04), sd)) * (1 - smooth(0.35, 0.7, slope)); }

// which tree the map has at a spot (w: the ground's kinds there): firs in its pine woods, oaks and birches in its leafy woods and
// alone on its meadows; and whether one stands there at all (its meadows and fields are nearly open)
// (Dec 22) The map's two other trees stand among them. Its rule (Tidemark's plant()): every tree of its pine woods is a teal pine; of its
// leafy woods 49 in 100 are oak, 26 beech and 25 honeysuckle in blossom; of its meadows' and fields' lone trees 18 in 100 are honeysuckle;
// none in the fen, on rock or sand; no tree at all where the ground is steeper than 0.69.
// MAP_PINE: the share of this game's firs that are the map's teal pine (1 = the map to the letter; half, so that the dark firs
// Christopher chose keep standing among them)
export const MAP_PINE = 0.5;
// name: the tree that would stand here ('c_oak', 'c_fir1' ...); u: a random number 0 to 1. One tree for one tree: none is added
export function mapTwin(name, w, u, W, x, z) {
  if (/^c_fir\d?$/.test(name)) return u < MAP_PINE ? name.replace('c_fir', 'c_firteal') : name;
  if (!/^c_(oak|birch)\d?$/.test(name)) return name;
  const open = w.grass * 0.6 + w.farm * 0.5, k = (0.25 * w.leafy + 0.18 * open) / (w.leafy + open + w.fen * 0.4 + 1e-3) * (w.pine > w.leafy + open ? 0.3 : 1);
  return u < k && !(W && (W.slopeAt(x, z) > 0.6 || w.rock + w.mesa + w.sand > 0.4)) ? name.replace(/oak|birch/, 'blossom') : name;
}
// (v: the draw that picks the first or the second skeleton; what is left of it picks the map's tree, so every other draw, and with
// them the place of every tree and stone, stays as it was)
export function mapSpecies(w, R, W, x, z) { const p = w.pine, l = w.leafy + w.grass * 0.6 + w.farm * 0.5 + w.fen * 0.4, v = R(), s = v < 0.5 ? '0' : '1'; return mapTwin((R() * (p + l + 1e-4) < p ? (R() < 0.93 ? 'c_fir' : 'c_birch') : R() < 0.62 ? 'c_oak' : 'c_birch') + s, w, (v * 2) % 1, W, x, z); }
export function mapTree(w, R) { return R() < Math.min(1, w.pine + w.leafy + 0.14 * w.grass + 0.06 * w.farm + 0.25 * w.fen + 0.05 * (w.rock + w.sand)); }

// ---------------------------------------------------------------- the ground's colours
// T: the land's Coven pictures (grass, forest, rock, dirt, cliff): their brushwork is kept, their colours are the map's
// o.uniforms, o.decl, o.glsl (after the map's colour: it may change c), o.lit: a land's own things on the ground (the
// Glass Desert's glass, Frostcrown's crevasses); o.shingle false: its b2.g channel is not shingle; o.beach: how much of the map's pale sand its shores have
export function mapTerrain(T, o = {}) {
  return {
    uniforms: { ...(o.uniforms || {}), uTGrass: { value: T.grass }, uTForest: { value: T.forest }, uTRock: { value: T.rock }, uTDirt: { value: T.dirt }, uTCliff: { value: T.cliff || T.rock }, uMapK: { value: o.gain ?? 0.62 }, uShoreT: { value: null } },
    decl: (o.decl || '') + `uniform sampler2D uTGrass, uTForest, uTRock, uTDirt, uTCliff; uniform float uMapK; float mFace; float mFar; vec3 mN;
      // a picture's brushwork with its own colour taken out (1 = its average)
      vec3 brush(sampler2D t, vec2 u, float keep){ vec3 a=texture2D(t,u).rgb, m=textureLod(t,vec2(0.5),12.).rgb; vec3 r=a/max(m,vec3(0.004)); float l=dot(a,vec3(0.3,0.5,0.2))/max(0.004,dot(m,vec3(0.3,0.5,0.2))); return mix(vec3(l),r,keep); }
      vec3 brushSide(sampler2D t, vec3 w, vec2 an, float s, float keep){ return brush(t,vec2(w.z,w.y)/s,keep)*an.x+brush(t,vec2(w.x,w.y)/s,keep)*an.y; }`,
    glsl: `{ vec2 q=vW.xz; float dc=distance(vW,uCam); vec2 muv=q/uSize+0.5; vec4 mc=texture2D(uMapC,muv), mm=texture2D(uMapM,muv);
      vec2 an=abs(n.xz); an=an*an; an=an*an; an/=an.x+an.y+1e-5; mFar=smoothstep(18.,70.,dc);
      mN=n; if(n.y<0.94){ vec2 e=vec2(5.,0.); mN=normalize(vec3(texture2D(uH,hmUV(q-e.xy)).r-texture2D(uH,hmUV(q+e.xy)).r,10.,texture2D(uH,hmUV(q-e.yx)).r-texture2D(uH,hmUV(q+e.yx)).r)); }
      float st=mix(smoothstep(0.88,0.62,n.y),smoothstep(0.84,0.6,mN.y),mFar); mFace=st;
      float big=vnoise(q*0.021)*0.6+vnoise(q*0.083+7.)*0.4;                                   // the map's slow light and dark
      vec3 cg=mc.rgb*mix(brush(uTGrass,q/4.,0.5)*0.65+brush(uTGrass,q/17.+0.37,0.5)*0.35,brush(uTForest,q/3.4,0.6),smoothstep(0.25,0.85,b.g)*(1.-0.7*mFar));
      cg*=mix(vec3(1.),vec3(1.22,1.03,0.8),smoothstep(0.45,0.8,vnoise(q*0.03+3.))*0.7);
      cg=mix(cg,cg*vec3(0.42,0.4,0.42),smoothstep(0.3,0.9,b.g)*(1.-mFar)*0.4);                // dark litter under the trees
      // farmland: the map's plots of honey and green, each with its own furrows
      if(mm.a>0.01){ vec2 t=floor(q/42.667), p2=mod(q,42.667)-21.333; float an2=mod(t.x*31.+t.y*17.+t.x*t.y*3.,23.)*0.13659, al=dot(p2,vec2(-sin(an2),cos(an2)));
        vec3 plot=mix(vec3(0.33,0.32,0.076),vec3(0.89,0.54,0.085),0.5+0.47*sin(an2*3.)); vec3 fc=mix(cg,plot*brush(uTGrass,q/3.,0.3),0.63); fc*=1.+0.5*(0.25-abs(fract(al/0.8+0.5)-0.5))*(1.-smoothstep(14.,50.,dc));
        fc=mix(fc,vec3(0.079,0.106,0.026),smoothstep(20.2,21.1,max(abs(p2.x),abs(p2.y)))*0.75); cg=mix(cg,fc,mm.a); }
      vec3 sd=mc.rgb*mix(vec3(1.),brush(uTDirt,q/4.,0.25),0.45)*(0.88+0.3*big);                 // sand and dust
      cg=mix(cg,sd,clamp(mm.b*1.3,0.,1.));
      float mt=clamp(mm.r-mm.b,0.,1.); cg=mix(cg,vec3(0.66,0.285,0.115)*(0.8+0.4*big)*mix(vec3(1.),brush(uTDirt,q/5.,0.2),0.5),mt*0.8);      // the level tops of the red rock: pale orange stone and dust
      cg=mix(cg,mc.rgb*(0.64+0.22*vnoise(q*0.4)),mc.a);                                         // snow
      // the beach (b2.r is wet near the water): the map's pale sand
      float beach=texture2D(uB2,uv).r*smoothstep(0.75,0.93,mN.y); beach=max(${o.shingle === false ? '0.' : 'b2.g'},smoothstep(0.35,0.9,beach))*(1.-smoothstep(wl+2.2,wl+4.,vW.y)); 
      cg=mix(cg,vec3(0.81,0.60,0.27)*(0.85+0.35*big)*mix(vec3(1.),brush(uTDirt,q/3.,0.2),0.35),beach*(1.-0.6*mm.a)*${(o.beach ?? 1).toFixed(2)});
      // rock: red sandstone in level beds where the map has mesa and desert, cool granite elsewhere (Tidemark's own beds: 24 m thick there, 8 m here)
      float rk=max(st,b.a*0.85*(1.-mm.b)); float red=clamp(mm.r,0.,1.);
      if(rk>0.004){ vec3 br=mix(brush(uTRock,q/5.,0.25),brushSide(uTCliff,vW,an,8.,0.2)*0.6+brushSide(uTCliff,vW+vec3(2.),an,21.,0.2)*0.4,max(smoothstep(0.,0.5,st),0.));
        br=mix(vec3(1.),br,0.95); float lev=(vW.y-3.)*3.+1.6*(vnoise(q*0.9)-0.5)+7.*(vnoise(q*0.06)-0.5);
        float blk=vnoise(vec2(dot(vW.xz,vec2(0.8,0.6))*0.16,floor(lev/6.)*7.3)), blk2=vnoise(vec2(dot(vW.xz,vec2(-0.6,0.8))*0.16,floor(lev/6.+0.5)*5.1)); lev+=(blk-0.5)*5.*(1.-mFar*0.6); float bed0=lev+4.4*sin(lev*0.083)+1.84*sin(lev*0.153), mac=0.5+0.5*sin(bed0*0.046+1.24*sin(bed0*0.019)), bed=fract(bed0/24.);
        float aa=clamp(dc/260.,0.02,0.5); float cut=(1.-smoothstep(0.015,0.095+aa*0.3,abs(bed-0.145)))*clamp(0.55+0.39*sin(lev*0.147)+0.28*sin(lev*0.0324),0.,1.);
        float cap=smoothstep(0.6,0.71,bed)*(1.-smoothstep(0.85,0.99,bed))*clamp(0.68+0.52*cos(lev*0.093),0.,1.), seam=(1.-smoothstep(0.014,0.05+aa*0.2,abs(bed-0.53)))*clamp(0.57+0.53*sin(lev*0.064),0.,1.);
        vec3 sr=mix(vec3(0.343,0.072,0.036),vec3(0.73,0.259,0.082),mac); sr=mix(sr,vec3(0.83,0.401,0.168),clamp(cap*0.74+seam*0.62,0.,1.)); sr=mix(sr,vec3(0.206,0.045,0.024),cut*0.9);
        sr*=0.99+0.19*(0.5+0.5*cos(bed0*1.164))*(1.-mFar)-0.3*smoothstep(0.5,0.85,vnoise(vec2(vW.z*0.1,vW.y*0.015))*an.x+vnoise(vec2(vW.x*0.1,vW.y*0.015)+4.4)*an.y);
        sr=mix(vec3(0.69,0.264,0.109),sr,0.45+0.55*smoothstep(0.03,0.32,1.-n.y));
        float jx=vnoise(vec2(vW.z*0.55,lev*0.035))*an.x+vnoise(vec2(vW.x*0.55,lev*0.035))*an.y; sr*=0.62+0.5*mix(blk,blk2,0.5)+0.3*jx;             // blocks and upright joints
        sr*=1.-0.55*(1.-smoothstep(0.02,0.1,abs(jx-0.5)))*(1.-mFar)*step(0.4,blk); sr*=vec3(0.86,0.9,0.92);
        vec3 gr=mix(vec3(0.16,0.162,0.166),vec3(0.39,0.322,0.25),0.12+0.75*vnoise(vec2(lev*0.05,3.)+q*0.013));      // cool grey stone, turning brown in bands and patches
        gr*=0.72+0.4*vnoise(vec2(vW.z*0.12,vW.y*0.02)*an.x+vec2(vW.x*0.12,vW.y*0.02)*an.y)+0.16*(big-0.5);
        vec3 rc=mix(gr,sr,red)*br; float flat1=smoothstep(0.75,0.95,n.y); rc=mix(rc,mix(rc,cg,0.45),flat1*(1.-mc.a));
        rc=mix(rc,mc.rgb,mc.a*smoothstep(0.55,0.8,mN.y)*0.9);
        float damp=1.-smoothstep(wl+0.2,wl+1.6+1.2*vnoise(vec2(vW.z*0.21,vW.x*0.21)),vW.y); rc*=mix(vec3(1.),vec3(0.42,0.4,0.4),damp);
        cg=mix(cg,rc,rk); }
      cg*=0.8+0.4*big;
      cg=mix(cg,cg*vec3(0.5,0.47,0.42),1.-smoothstep(wl+0.05,wl+0.55,vW.y));                    // wet sand at the water's edge and under it
      c=cg*uMapK; ${o.glsl || ''} }`,
    lit: `if(mFar>0.001){ vec3 nl=normalize(mix(n,mN,mFar*0.8)); vec3 c2=c*(hemi(nl)*2.2+MOON*max(dot(nl,uMoonDir),0.)*1.6); col=mix(col,c2,mFar); }` + (o.lit || ''),
  };
}

// ---------------------------------------------------------------- the land round the frame
export class MapFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
  makeMesh() {
    // the map's colours in place of Eleven Altars' map's
    const P = PAINT.map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; });
    for (const L of [this.near, this.far]) { const d = L.tex.image.data; for (let i = 0; i < L.K.length; i++) { const wet = L.K[i] < 3 || L.H[i] <= 0; const c = wet ? P[8] : P[L.K[i]]; d[i * 4] = c[0] * 255; d[i * 4 + 1] = c[1] * 255; d[i * 4 + 2] = c[2] * 255; d[i * 4 + 3] = wet ? 255 : 0; } L.tex.needsUpdate = true; }
    super.makeMesh();
    const m = this.mesh.material, k = this.o.k, col = (h, s) => { const c = new THREE.Color(h).multiplyScalar(s); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; }, rep = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('the far land changed: ' + a.slice(0, 50)); m.fragmentShader = m.fragmentShader.replace(a, b); };
    rep('c = mix(rockc, c, smoothstep(1.03, 1.2, vD));', '');
    rep('vec3 c = g.rgb * 0.24 * tex;', 'vec3 c = g.rgb * 0.46 * mix(1.0, 0.66, smoothstep(0.45, 0.75, min(g.r, g.b))) * tex;');
    rep('c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(0.8, 0.85, 1.25), 0.35);', '');
    // steep faces: red beds where the ground is red or orange, grey rock elsewhere
    rep('c = mix(c, vec3(0.30, 0.29, 0.36) * 0.32 * tex, smoothstep(0.75, 0.5, n.y) * (1.0 - g.a));',
      `{ float lev = (vW.y - 3.0) / ${k.toFixed(5)}, b0 = lev + 4.4 * sin(lev * 0.083) + 7.0 * (vn(vW.xz * 0.02) - 0.5), bed = fract(b0 / 24.0), blur = smoothstep(500.0, 1600.0, vDist);
        vec3 sr = mix(vec3(0.343, 0.072, 0.036), vec3(0.73, 0.259, 0.082), 0.5 + 0.5 * sin(b0 * 0.046)); sr = mix(sr, vec3(0.83, 0.401, 0.168), smoothstep(0.6, 0.71, bed) * (1.0 - smoothstep(0.85, 0.99, bed)) * 0.7 * (1.0 - blur)); sr = mix(sr, vec3(0.206, 0.045, 0.024), (1.0 - smoothstep(0.02, 0.12, abs(bed - 0.145))) * 0.8 * (1.0 - blur));
        float red = smoothstep(1.7, 3.2, g.r / max(0.01, g.b * 0.5 + g.g * 0.5)); c = mix(c, mix(vec3(0.33, 0.30, 0.28), sr * 0.72, red) * 0.46 * tex, smoothstep(0.86, 0.62, n.y) * (1.0 - g.a)); }`);
    rep('vec3 wc = mix(vec3(0.008, 0.03, 0.05), uFogColor * 1.35, 0.15 + 0.8 * fr);', `vec3 wc = mix(${col(SEA.deep, 0.5 * NIGHT)}, uFogColor * 1.45, 0.06 + 0.7 * fr);`);
    m.needsUpdate = true;
  }
}
