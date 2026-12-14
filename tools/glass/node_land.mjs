// The Glass Desert's land in node, with no page and no drawing (no 3D browser here, Dec 14): Eleven Altars' RegionWorld is
// built from glass_data.js and glass_place.js exactly as the page builds it (the same heights, wall distances, ground
// kinds), but nothing is drawn (no sky, ground mesh, grass or plants: those need a page). Then the places' spots
// (glass_layout.js) are found as on the page, so the tests can read every spot and the height under it.
//   import { landInNode } from './node_land.mjs';  const L = await landInNode();   (L.W: the world; L.P: the places' spots)
// Copied from tools/bogmire/node_land.mjs (Bogmire's helper's; read only), with the stand-in browser of
// tests/stormwall/node_env.mjs (the desert's ground photo is made into a texture when its place file loads).
// Writes its bundle to /home/claude/work/glass/node/.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const TMP = '/home/claude/work/glass/node';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

export function standIns() {
  const noop = () => { };
  const ctx2d = (c) => new Proxy({ canvas: c }, { get: (o, k) => (k in o ? o[k] : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h }) : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop: noop }) : noop), set: (o, k, v) => { o[k] = v; return true; } });
  const el = () => ({ style: {}, getContext(t) { return t === '2d' ? ctx2d(this) : null; }, addEventListener: noop, appendChild: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, width: 0, height: 0 });
  globalThis.window = globalThis;
  globalThis.document = globalThis.document || { createElement: el, createElementNS: el, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, body: el(), head: el(), addEventListener: noop, hidden: false };
  globalThis.location = globalThis.location || { search: '', hash: '', href: 'http://localhost/glass.html' };
  globalThis.matchMedia = globalThis.matchMedia || (() => ({ matches: false, addEventListener: noop }));
  globalThis.Image = globalThis.Image || class { set src(v) { this._s = v; } get src() { return this._s; } addEventListener() { } };
  globalThis.innerWidth = 1280; globalThis.innerHeight = 800; globalThis.devicePixelRatio = 1;
  const store = new Map();
  globalThis.localStorage = globalThis.localStorage || { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.sessionStorage = globalThis.sessionStorage || { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || noop; globalThis.addEventListener = globalThis.addEventListener || noop;
}

export async function bundle(entryText, name, extraPlugins = []) {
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
  } };
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, entryText);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [...extraPlugins, plugin], logLevel: 'error', loader: { '.json': 'json' } });
  standIns();
  return import(out + '?' + Date.now());
}

// the land, built as the page builds it but without drawing anything, and the places' spots
export async function landInNode() {
  const G = path.join(REPO, 'game', 'glass');
  const M = await bundle([
    `export { GlassWorld } from '${G}/glass_world.js';`, `export { glassPlace, glassAt, duneAt, burnAt, BURN, OLD_BURN } from '${G}/glass_place.js';`, `export { default as DATA } from '${G}/glass_data.js';`,
    `export * as LAYOUT from '${G}/glass_layout.js';`, `export { U, WL } from 'ea/world.js';`, `export * as THREE from 'three';`].join('\n'), 'land');
  const { GlassWorld, glassPlace, DATA, LAYOUT, U, THREE } = M;
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {} };
  const W = new GlassWorld(new THREE.Scene(), Q, DATA, glassPlace(DATA));
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 }; W.place = { ...W.place, grassLook: null };
  const T0 = Date.now(); await W.build(async () => { });
  const P = LAYOUT.placeSpots(W, DATA);
  return { W, P, M, U, THREE, LAYOUT, DATA, ms: Date.now() - T0 };
}

// the land and its places (glass_marks.js) in node: the models are made as on the page (nothing drawn), the ground
// levelled where the places level it, the camp spots chosen. solids: a stand-in that keeps each shape's box
export async function marksInNode() {
  const G = path.join(REPO, 'game', 'glass');
  const M = await bundle([
    `export { GlassWorld } from '${G}/glass_world.js';`, `export { glassPlace, glassAt, BURN } from '${G}/glass_place.js';`, `export { default as DATA } from '${G}/glass_data.js';`,
    `export { GlassMarks, ruinCollide } from '${G}/glass_marks.js';`, `export * as LAYOUT from '${G}/glass_layout.js';`, `export { U, WL } from 'ea/world.js';`, `export * as THREE from 'three';`].join('\n'), 'marks');
  const { GlassWorld, glassPlace, DATA, GlassMarks, LAYOUT, U, THREE } = M;
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {} };
  const scene = new THREE.Scene(), W = new GlassWorld(scene, Q, DATA, glassPlace(DATA));
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 }; W.place = { ...W.place, grassLook: null };
  const T0 = Date.now(); await W.build(async () => { });
  const boxes = [], solids = { add(g) { g.computeBoundingBox(); boxes.push(g.boundingBox.clone()); } };
  const marks = new GlassMarks(scene, W, solids, Q, 'laptop'); await marks.build();
  return { W, P: marks.P, marks, M, U, THREE, LAYOUT, DATA, boxes, ms: Date.now() - T0 };
}
