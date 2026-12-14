// The Red Mesas' land in node, with no page and no drawing (no 3D browser here, Dec 14): Eleven Altars' RegionWorld is
// built from mesas_data.js and mesas_place.js exactly as the page builds it (the same heights, wall distances, sites),
// but nothing is drawn: no sky, ground mesh, grass, far land or wall pieces. The place's own scattering is run on empty
// lists (so the cliff dwellings and the sun temple's columns are found as on the page), then the layout
// (mesas_layout.js) finds every spot, as the page does. Made the way tools/bogmire/node_land.mjs does it (read only).
//   import { landInNode } from './node_land.mjs';  const L = await landInNode();   (L.W: the world; L.P: the spots)
// Used by tests/mesas/land_test.mjs and tools/mesas/places_map.py's numbers. Writes its bundle to /home/claude/work/mesas/node/.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const TMP = '/home/claude/work/mesas/node';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

function standIns() {
  globalThis.window = globalThis;
  globalThis.location = globalThis.location || { search: '', hash: '' };
  const store = new Map();
  globalThis.localStorage = globalThis.localStorage || { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.sessionStorage = globalThis.sessionStorage || { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  // (Eleven Altars' ground photo is made into a texture when its place loads: a stand-in canvas and image)
  globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => ({ drawImage() { }, getImageData: () => ({ data: new Uint8ClampedArray(4) }), putImageData() { }, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), fillRect() { } }), width: 0, height: 0, style: {} }) };
  globalThis.Image = globalThis.Image || class { set src(v) { this._s = v; } get src() { return this._s; } };
}

export async function bundle(entryText, name, opts = {}) {
  fs.mkdirSync(TMP, { recursive: true });
  const { PATCHES } = await import(path.join(REPO, 'game', 'shared', 'ea_patches.mjs'));
  const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
  const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n); return s.replace(from, () => to); };
  const plugin = { name: 'altars-node', setup(b) {
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, a => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path); for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) }; });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => ({ contents: 'export const FARLAND = null;', loader: 'js' }));
    // (no drawing: the baked models' data is not needed in node)
    if (!opts.keepBaked) b.onLoad({ filter: /\.baked\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));      // (kept for the places' test: tests/mesas/marks_test.mjs)
  } };
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, entryText);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [...(opts.plugins || []), plugin], logLevel: 'error', loader: { '.json': 'json' } });
  standIns();
  return import(out + '?' + Date.now());
}

export async function landInNode(opts = {}) {
  const G = path.join(REPO, 'game', 'mesas');
  const M = await bundle([
    `export { MesasWorld } from '${G}/mesas_world.js';`, `export { mesasPlace, mesasScatter } from '${G}/mesas_place.js';`, `export { default as DATA } from '${G}/mesas_data.js';`,
    `export { U, WL } from 'ea/world.js';`, `export * as LAYOUT from '${G}/mesas_layout.js';`, `export * as THREE from 'three';`, `export { rng } from 'ea/noise.js';`, ...(opts.extra || [])].join('\n'), opts.name || 'land', opts);
  const { MesasWorld, mesasPlace, DATA, U, THREE, LAYOUT, rng } = M;
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {} };
  const W = new MesasWorld(new THREE.Scene(), Q, DATA, mesasPlace());
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 };
  W.place.grassLook = null;
  const T0 = Date.now(); await W.build(async () => { });
  // the place's scattering, on empty lists, with the region kit's own clearing rule (region.js makeKinds)
  const K = {}; for (const k of ['canyonwall', 'butte', 'cliffdwelling', 'suntemple', 'scrub']) K[k] = { items: [] };
  const SP = W.SPAWN, clear = (x, z, r) => Math.hypot(x - SP.x, z - SP.z) < r || W.sites.some(t => Math.hypot(x - t.x, z - t.z) < t.r + r * 0.25);
  W.place.scatter(W, K, rng(4321), { add() { }, clear });
  W.scattered = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, v.items.length]));
  W.landing = { x: SP.x, z: SP.z };
  const T = W.sites.find(t => /temple/i.test(t.name)); if (T) W.SPAWN.yaw = Math.atan2(T.x - SP.x, T.z - SP.z);
  const P = LAYOUT.placeSpots(W);
  return { W, P, K, M, U, THREE, LAYOUT, ms: Date.now() - T0 };
}
