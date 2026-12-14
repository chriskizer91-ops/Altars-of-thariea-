// Northwood's page logic in node, with no browser (there is none here that draws 3D, Dec 14): the land is built as the page
// builds it (heights, ridges, wall), the places are set out by north_marks.js with Eleven Altars' own baked models (made as
// three.js geometry, never drawn), and the page's own growing, casting, rite and lessons (north_growth.js, north_cast.js,
// north_rite.js, north_lessons.js) are started on it exactly as north_play.js starts them, with these stand-ins:
//   - a stand-in page: every element the code makes or looks up is a quiet object that remembers what is set on it and
//     answers anything else with another such object (nothing is shown; clicks are made by calling the handlers);
//   - the witches: two plain three.js groups with the page's own fields (no Coven models: those need a page);
//   - no sound (Web Audio is absent, as in a page that has none: the code already catches that).
// So the rules of play can be walked through in node: arriving, raising a camp altar, setting the altar, taking the finds,
// weaving, the Owl's Rite answered call by call, Owl's Eye, the great altar lit, saving and loading. Movement, the camera,
// drawing and the look are not checked here (tests/northwood/*.py check those once a browser can draw).
//   import { playInNode } from './node_play.mjs';  const G = await playInNode();   (G.growth, G.cast, G.lessons, G.page, G.step(dt))
// Used by tests/northwood/play_test.mjs. Writes its bundle to /home/claude/work/northwood/node/.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { northPlugin } from './rules_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const TMP = '/home/claude/work/northwood/node', GEN = '/home/claude/work/northwood/gen';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

// ---------------------------------------------------------------- the stand-in page
const STORE = Symbol('store');
export function fakeEl(tag = 'div') {
  const store = { tagName: String(tag).toUpperCase(), style: {}, dataset: {}, children: [], childNodes: [], textContent: '', innerHTML: '', value: '', className: '', id: '', listeners: {} };
  const cls = new Set();
  store.classList = { add: (...a) => a.forEach(c => cls.add(c)), remove: (...a) => a.forEach(c => cls.delete(c)), toggle: (c, on) => { const v = on === undefined ? !cls.has(c) : !!on; v ? cls.add(c) : cls.delete(c); return v; }, contains: c => cls.has(c) };
  const fn = function () { return fakeEl(); };
  const P = new Proxy(fn, {
    get(t, k) {
      if (k === STORE) return store;
      if (k in store) return store[k];
      if (k === 'then' || k === Symbol.iterator || k === 'nodeType' || k === 'files') return undefined;
      if (k === Symbol.toPrimitive) return () => '';
      if (k === 'appendChild' || k === 'append' || k === 'prepend' || k === 'before' || k === 'after' || k === 'insertBefore' || k === 'replaceWith') return (c) => { store.children.push(c); return c; };
      if (k === 'removeChild' || k === 'remove') return () => { };
      if (k === 'querySelector' || k === 'closest') return () => fakeEl();
      if (k === 'querySelectorAll' || k === 'getElementsByTagName' || k === 'getElementsByClassName') return () => [];
      if (k === 'addEventListener') return (n, f) => { (store.listeners[n] = store.listeners[n] || []).push(f); };
      if (k === 'removeEventListener') return () => { };
      if (k === 'getBoundingClientRect') return () => ({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
      if (k === 'getContext') return () => fakeEl('ctx');
      if (k === 'offsetWidth' || k === 'offsetHeight' || k === 'clientWidth' || k === 'clientHeight' || k === 'scrollTop' || k === 'width' || k === 'height') return 0;
      if (k === 'toDataURL') return () => 'data:,';
      return fakeEl();
    },
    set(t, k, v) { store[k] = v; if (k === 'id' && v && globalThis.__byId) globalThis.__byId.set(String(v), P); return true; },
    apply() { return fakeEl(); },
    construct() { return fakeEl(); },
  });
  return P;
}
function standIns() {
  globalThis.window = globalThis;
  globalThis.location = { search: '?test', hash: '', href: 'file:///northwood.html' };
  const store = new Map();
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
  globalThis.sessionStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
  globalThis.matchMedia = () => ({ matches: false, addEventListener() { }, addListener() { } });
  globalThis.addEventListener = () => { }; globalThis.removeEventListener = () => { };
  globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => { };
  globalThis.Image = class { set src(v) { this._src = v; } };
  globalThis.HTMLElement = class { }; globalThis.MutationObserver = class { observe() { } disconnect() { } }; globalThis.ResizeObserver = class { observe() { } disconnect() { } }; globalThis.HTMLCanvasElement = class { };
  // the page's own elements (page.html's ids) are always there; any other id only once the code has made it
  const byId = globalThis.__byId = new Map(), body = fakeEl('body'), head = fakeEl('head'), PAGE_IDS = new Set(["bDash", "bJump", "bSwap", "bTalk", "controlsHint", "fps", "game", "hud", "joy", "knob", "loadBar", "loadMsg", "loading", "more", "start", "stats", "toast", "touch", "tris"]);
  globalThis.document = {
    body, head, documentElement: fakeEl('html'), createElement: t => fakeEl(t), createElementNS: (n, t) => fakeEl(t), createTextNode: () => fakeEl('#text'),
    getElementById: id => { if (!byId.has(id) && PAGE_IDS.has(id)) byId.set(id, fakeEl()); return byId.get(id) || null; },
    querySelector: s => { const m = /^#([A-Za-z0-9_-]+)/.exec(s); return m ? globalThis.document.getElementById(m[1]) : null; },
    querySelectorAll: () => [], addEventListener: () => { }, removeEventListener: () => { }, pointerLockElement: null, exitPointerLock: () => { }, hidden: false,
  };
  globalThis.performance = globalThis.performance || { now: () => Date.now() };
}

async function bundle(entryText, name) {
  fs.mkdirSync(TMP, { recursive: true });
  const { PATCHES } = await import(path.join(REPO, 'game', 'shared', 'ea_patches.mjs'));
  const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
  const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n); return s.replace(from, () => to); };
  const plugin = { name: 'altars-node-play', setup(b) {
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/north_tex\.js$/ }, () => ({ path: path.join(GEN, 'north_tex.js') }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(GEN, 'items_north.js') }));
    // Coven's witches need a page: the few calls the growing and casting make to them are quiet here
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const playMove = () => {}, stopMove = () => {}, moveName = () => "", setVeil = () => {}, showWitch = () => {}, talk = () => {}, GLIDE = {};', loader: 'js' }));
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, a => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path); for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) }; });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => ({ contents: 'export default null;', loader: 'js' }));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => ({ contents: 'export const FARLAND = null;', loader: 'js' }));
  } };
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, entryText);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [...northPlugin(EA), plugin], logLevel: 'error', loader: { '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"' } });
  return out;
}

let BUILT = null;
// o.search: the page address's switches (default '?test'); o.keep: keep what was saved before (localStorage)
export async function playInNode(o = {}) {
  const G = path.join(REPO, 'game', 'northwood');
  if (!BUILT) BUILT = await bundle([
    `export { NorthWorld } from '${G}/north_world.js';`, `export { northPlace } from '${G}/north_place.js';`, `export { default as DATA } from '${G}/north_data.js';`,
    `export { NorthMarks } from '${G}/north_marks.js';`, `export { NorthGrowth, SAVE_KEY } from '${G}/north_growth.js';`, `export { NorthCast, OWL } from '${G}/north_cast.js';`,
    `export { NorthLessons } from '${G}/north_lessons.js';`, `export { RITE } from '${G}/north_rite.js';`, `export * as A from '${G}/../shared/altar_rules.js';`,
    `export * as R from 'ea/rules/index.js';`, `export { northLessonList } from '${G}/north_lessons.js';`, `export { Solids } from 'ea/solids.js';`, `export { Particles } from 'ea/magic.js';`, `export { U } from 'ea/world.js';`, `export * as THREE from 'three';`].join('\n'), 'play');
  if (!globalThis.document || !o.keep) standIns();
  globalThis.location.search = o.search || '?test';
  const M = await import(BUILT + '?' + Date.now());
  const { NorthWorld, northPlace, DATA, NorthMarks, NorthGrowth, NorthCast, NorthLessons, Solids, Particles, U, THREE } = M;
  THREE.TextureLoader.prototype.load = function () { return new THREE.Texture(); };
  const Q = { terrainSeg: 511, treeD: [30, 110, 330], smallD: 40, caps: [800, 5000, 14000], detail: {}, bloom: false, fog: 0.0031 };
  const scene = new THREE.Scene(), W = new NorthWorld(scene, Q, DATA, northPlace(DATA, Q));
  for (const m of ['makeSky', 'makeTerrain', 'makeWater', 'makeFireflies', 'makeGrass', 'makeKinds', 'count']) W[m] = async function () { };
  W.chunks = []; W.kinds = {}; W.stats = { world: 0 };
  await W.build(async () => { });
  const solids = new Solids(), marks = new NorthMarks(scene, W, solids, Q, 'laptop');
  await marks.build(async () => { });
  solids.build();
  const parts = new Particles(scene, 3000);
  const S = { started: true, paused: false, t: 0, frame: 0, camYaw: W.SPAWN.yaw, camPitch: 0.22, camDist: 6.5, talk: 0, talking: false };
  const input = { x: 0, y: 0, jump: false, keys: {} };
  const witch = k => { const root = new THREE.Group(); const w = { kind: k, m: { root }, pos: new THREE.Vector3(W.SPAWN.x + (k === 'io' ? 0 : -2), 0, W.SPAWN.z + (k === 'io' ? 0 : 2)), vy: 0, yaw: W.SPAWN.yaw, speed: 0, cd: { dash: 0 }, dashT: 0, ground: true, light: 100, invT: 0, hurtT: 0, faint: 0 }; w.pos.y = W.h(w.pos.x, w.pos.z); return w; };
  let player = witch('io'), ally = witch('kore');
  const toasts = [], camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000);
  const renderer = fakeEl('renderer');
  const growth = new NorthGrowth({ scene, world: W, solids, marks, parts, camera, renderer, U, S, input, touch: false, preset: 'laptop', toast: (m, ms) => toasts.push(m), player: () => player, ally: () => ally, pause: () => { S.paused = true; }, resume: () => { S.paused = false; } });
  growth.build();
  const cast = growth.cast = new NorthCast(growth.p, growth);
  if (growth.savedCast) { cast.load(growth.savedCast); cast.told = { ...cast.told, ...growth.savedCastTold }; }
  const lessons = growth.lessons = new NorthLessons(growth.p, growth, cast, { on: !!o.lessons });
  lessons.load(growth.savedLessons, !!growth.loaded);
  // one frame of the page's own order (north_play.js frame: growth.watch, lessons, marks, growth, cast)
  const step = (dt = 1 / 30) => { growth.watch(); lessons.update(); if (S.paused) return; S.t += dt; S.frame++; U.uTime.value = S.t; marks.update(dt, camera.position); growth.update(dt); if (!growth.ui.building) cast.update(dt); parts.update(dt); };
  // stand a witch somewhere (and the other beside her), as the page's park()
  const park = (x, z, who = player) => { who.pos.set(x, W.h(x, z), z); who.ground = true; camera.position.set(x, who.pos.y + 3, z + 6); const a = who === player ? ally : player; a.pos.set(x - 1.5, W.h(x - 1.5, z + 1.5), z + 1.5); };
  return { M, W, P: marks.P, marks, solids, scene, growth, cast, lessons, S, input, toasts, step, park, swap: () => { [player, ally] = [ally, player]; }, player: () => player, ally: () => ally, fakeEl, STORE };
}
