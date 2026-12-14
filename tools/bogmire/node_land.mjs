// Bogmire Fen's land in node, with no page and no drawing (no 3D browser here, Dec 14): Eleven Altars' RegionWorld is
// built from bog_data.js and bog_place.js exactly as the page builds it (the same heights, water levels, shore
// distances, wall distances), but nothing is drawn: no sky, ground mesh, water sheet, grass or plants (those need a
// page). Then the fen's own steps on its land (bog_sites.js findSites, Eleven Altars' carveMoat, bog_marks.js's ground
// shaping and bog_layout.js's spots) run as on the page, so the tests can read every spot and the height under it.
//   import { landInNode } from './node_land.mjs';  const L = await landInNode();   (L.W: the world; L.S: the sites)
// Used by tests/bogmire/land_test.mjs. Writes its bundle to /home/claude/work/bogmire/node/.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const TMP = '/home/claude/work/bogmire/node';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

// a stand-in browser, only what the modules read when they load
function standIns() {
  globalThis.window = globalThis;
  globalThis.location = globalThis.location || { search: '', hash: '' };
  const store = new Map();
  globalThis.localStorage = globalThis.localStorage || { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.sessionStorage = globalThis.sessionStorage || { getItem: () => null, setItem: () => { }, removeItem: () => { } };
}

export async function bundle(entryText, name) {
  fs.mkdirSync(TMP, { recursive: true });
  const { PATCHES } = await import(path.join(REPO, 'game', 'shared', 'ea_patches.mjs'));
  const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
  const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n); return s.replace(from, () => to); };
  const plugin = { name: 'altars-node', setup(b) {
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, a => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path); for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) }; });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => ({ contents: 'export const FARLAND = null;', loader: 'js' }));
  } };
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, entryText);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [plugin], logLevel: 'error', loader: { '.json': 'json' } });
  standIns();
  return import(out + '?' + Date.now());
}

// the land, built as the page builds it but without drawing anything
export async function landInNode() {
  const G = path.join(REPO, 'game', 'bogmire');
  const M = await bundle([
    `export { BogWorld } from '${G}/bog_world.js';`, `export { bogPlace } from '${G}/bog_place.js';`, `export { default as DATA } from '${G}/bog_data.js';`,
    `export { findSites, HEART } from '${G}/bog_sites.js';`, `export { carveMoat, bare } from 'ea/chapter/bogmire/heart.js';`, `export { U, WL } from 'ea/world.js';`,
    `export * as LAYOUT from '${G}/bog_layout.js';`, `export * as THREE from 'three';`].join('\n'), 'land');
  const { BogWorld, bogPlace, DATA, U, THREE } = M;
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {} };
  const W = new BogWorld(new THREE.Scene(), Q, DATA, bogPlace(DATA, Q));
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 };
  const T0 = Date.now(); await W.build(async () => { });
  const tBuild = Date.now() - T0;
  // the fen's own steps on its land, as BogWorld.chapterLand does them (all but the drawing: far land, wall, water look)
  const S = W.landSteps();
  return { W, S, M, U, THREE, tBuild, ms: Date.now() - T0 };
}
