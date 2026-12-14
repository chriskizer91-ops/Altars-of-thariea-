// Northwood's land in node, with no page and no drawing (no 3D browser here, Dec 14): Eleven Altars' RegionWorld is
// built from north_data.js and north_place.js exactly as the page builds it (the same heights, the ridges, the wall
// distances), but nothing is drawn: no sky, ground mesh, grass or plants (those need a page). Then the places are found
// on it as on the page (north_world.js layout: north_layout.js's rules), and the camp altars' spots, so the tests can read
// every spot and the height under it. Made from Bogmire's tools/bogmire/node_land.mjs (copied, not shared).
//   import { landInNode } from './node_land.mjs';  const L = await landInNode();   (L.W: the world; L.P: the places)
// Used by tests/northwood/land_test.mjs. Writes its bundle to /home/claude/work/northwood/node/.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const TMP = '/home/claude/work/northwood/node', GEN = '/home/claude/work/northwood/gen';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

// a stand-in browser, only what the modules read when they load
function standIns() {
  globalThis.window = globalThis;
  globalThis.location = globalThis.location || { search: '', hash: '' };
  const store = new Map();
  globalThis.localStorage = globalThis.localStorage || { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.sessionStorage = globalThis.sessionStorage || { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  globalThis.performance = globalThis.performance || { now: () => Date.now() };
}

export async function bundle(entryText, name) {
  fs.mkdirSync(TMP, { recursive: true });
  const { PATCHES } = await import(path.join(REPO, 'game', 'shared', 'ea_patches.mjs'));
  const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
  const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n); return s.replace(from, () => to); };
  const plugin = { name: 'altars-node', setup(b) {
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/north_tex\.js$/ }, () => ({ path: path.join(GEN, 'north_tex.js') }));
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, a => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path); for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) }; });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => ({ contents: 'export const FARLAND = null;', loader: 'js' }));
    // the baked models are not read in node (nothing is drawn): stood in by nothing, so the bundle stays small
    b.onLoad({ filter: /\.baked\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));
  } };
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, entryText);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [plugin], logLevel: 'error', loader: { '.json': 'json' } });
  standIns();
  return import(out + '?' + Date.now());
}

// the land, built as the page builds it but without drawing anything
export async function landInNode() {
  const G = path.join(REPO, 'game', 'northwood');
  const M = await bundle([
    `export { NorthWorld } from '${G}/north_world.js';`, `export { northPlace } from '${G}/north_place.js';`, `export { default as DATA } from '${G}/north_data.js';`,
    `export * as LAYOUT from '${G}/north_layout.js';`, `export { U, WL } from 'ea/world.js';`, `export * as THREE from 'three';`].join('\n'), 'land');
  const { NorthWorld, northPlace, DATA, U, THREE, LAYOUT } = M;
  THREE.TextureLoader.prototype.load = function () { return new THREE.Texture(); };      // no pictures in node
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {} };
  const W = new NorthWorld(new THREE.Scene(), Q, DATA, northPlace(DATA, Q));
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 };
  const T0 = Date.now(); await W.build(async () => { });
  const tBuild = Date.now() - T0;
  const P = W.layout();
  const camps = LAYOUT.campSpots(W, P);
  return { W, P, camps, M, U, THREE, LAYOUT, tBuild, ms: Date.now() - T0 };
}
