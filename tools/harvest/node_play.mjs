// Harvest Downs' page logic in node, with no browser (there is none here that draws 3D, Dec 14, 2026). Made from
// Northwood's tools/northwood/node_play.mjs (copied, not shared; read its header). The land is built as the page builds
// it (tests/harvest/land_node.mjs's way: Eleven Altars' RegionWorld with the farm kit, then harvest_world.js chapterLand,
// the far land left out), the places are set out by harvest_marks.js with Eleven Altars' own baked models (made as
// three.js geometry, never drawn), and the page's own growing, casting, rite and lessons (harvest_growth.js,
// harvest_cast.js, harvest_rite.js, harvest_lessons.js) are started on it exactly as harvest_play.js starts them, with
// stand-ins for the page (quiet objects that remember what is set on them), the witches (two plain groups with the
// page's own fields) and Coven's witch calls (quiet). So the rules of play can be walked through in node: arriving,
// raising a camp altar, setting the altar, taking the finds, the Rite of the Last Sheaf weighed weight by weight,
// Thistledown learned, the great altar lit, the way out, saving and loading. Movement, the camera, drawing and the look
// are not checked here (tests/harvest/*.py check those once a browser can draw).
//   import { playInNode } from './node_play.mjs';  const G = await playInNode();   (G.growth, G.cast, G.lessons, G.step(dt))
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import { altarsPlugin, REPO, WORK, EA, LAND } from './plugin.mjs';
import { harvestPlugin } from './rules_plugin.mjs';

const TMP = '/home/claude/work/harvest/node';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

// ---------------------------------------------------------------- the stand-in page (Northwood's, with a 2D canvas that answers)
const STORE = Symbol('store');
const ctx2d = () => new Proxy({ getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), measureText: () => ({ width: 10 }) }, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() { } })), set: () => true });
export function fakeEl(tag = 'div') {
  const store = { tagName: String(tag).toUpperCase(), style: {}, dataset: {}, children: [], childNodes: [], textContent: '', innerHTML: '', value: '', className: '', id: '', listeners: {}, width: 1, height: 1 };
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
      if (k === 'getContext') return () => ctx2d();
      if (k === 'offsetWidth' || k === 'offsetHeight' || k === 'clientWidth' || k === 'clientHeight' || k === 'scrollTop') return 0;
      if (k === 'toDataURL') return () => 'data:,';
      return fakeEl();
    },
    set(t, k, v) { store[k] = v; if (k === 'id' && v && globalThis.__byId) globalThis.__byId.set(String(v), P); return true; },
    apply() { return fakeEl(); },
    construct() { return fakeEl(); },
  });
  return P;
}
function standIns(search) {
  globalThis.self = globalThis; globalThis.window = globalThis;
  globalThis.location = { search, hash: '', href: 'file:///harvest.html' + search };
  const store = new Map();
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear(), get length() { return store.size; }, key: i => [...store.keys()][i] ?? null };
  globalThis.sessionStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
  globalThis.matchMedia = () => ({ matches: false, addEventListener() { }, addListener() { } });
  globalThis.addEventListener = () => { }; globalThis.removeEventListener = () => { };
  globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => { };
  globalThis.Image = class { set src(v) { this._src = v; } };      // (pictures never load in node: nothing waits on them)
  globalThis.HTMLElement = class { }; globalThis.MutationObserver = class { observe() { } disconnect() { } }; globalThis.ResizeObserver = class { observe() { } disconnect() { } }; globalThis.HTMLCanvasElement = class { };
  const byId = globalThis.__byId = new Map(), body = fakeEl('body'), head = fakeEl('head'), PAGE_IDS = new Set(['bDash', 'bJump', 'bSwap', 'bTalk', 'controlsHint', 'fps', 'game', 'hud', 'joy', 'knob', 'loadBar', 'loadMsg', 'loading', 'more', 'start', 'stats', 'toast', 'touch', 'tris']);
  globalThis.document = {
    body, head, documentElement: fakeEl('html'), createElement: t => fakeEl(t), createElementNS: (n, t) => fakeEl(t), createTextNode: () => fakeEl('#text'),
    getElementById: id => { if (!byId.has(id) && PAGE_IDS.has(id)) byId.set(id, fakeEl()); return byId.get(id) || null; },
    querySelector: s => { const m = /^#([A-Za-z0-9_-]+)$/.exec(s); return m ? globalThis.document.getElementById(m[1]) : null; },
    querySelectorAll: () => [], addEventListener: () => { }, removeEventListener: () => { }, pointerLockElement: null, exitPointerLock: () => { }, hidden: false,
  };
  globalThis.performance = globalThis.performance || { now: () => Date.now() };
  return store;
}

let BUILT = null;
async function bundle() {
  fs.mkdirSync(TMP, { recursive: true });
  const out = path.join(TMP, 'play.mjs');
  // Coven's witches need a page: the few calls the growing and casting make to them are quiet here
  const quiet = { name: 'harvest-node-quiet', setup(b) {
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const playMove = () => {}, stopMove = () => {}, moveName = () => "", setVeil = () => {}, showWitch = () => {}, talk = () => {}, GLIDE = {};', loader: 'js' }));
  } };
  await esbuild.build({
    stdin: { contents: [
      "export { HarvestWorld } from './harvest_world.js';", "export { harvestPlace } from './harvest_place.js';", "export { default as DATA } from './harvest_data.js';",
      "export { HarvestMarks, barnPoint } from './harvest_marks.js';", "export { HarvestGrowth, SAVE_KEY } from './harvest_growth.js';", "export { HarvestCast } from './harvest_cast.js';",
      "export { HarvestLessons, harvestLessonList } from './harvest_lessons.js';", "export * as RITE from './harvest_rite.js';", "export * as A from '../shared/altar_rules.js';",
      "export * as R from 'ea/rules/index.js';", "export { Solids } from 'ea/solids.js';", "export { Particles } from 'ea/magic.js';", "export { U } from 'ea/world.js';", "export * as THREE from 'three';",
      "export { Journey, LAND as JLAND } from '../shared/journey.js';"].join('\n'), resolveDir: LAND, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', outfile: out, write: true, nodePaths: [path.join(WORK, 'node_modules')], logLevel: 'error',
    plugins: [quiet, ...harvestPlugin(EA), altarsPlugin({ stubTextures: true })], define: { 'process.env.NODE_ENV': '"production"' },
  });
  return out;
}

// o.search: the page address's switches (default '?test'); o.keep: keep what was saved before (localStorage); o.lessons: lessons on;
// o.saves: { key: object } put in the stand-in localStorage first (another land's save, a journey)
export async function playInNode(o = {}) {
  if (!BUILT) BUILT = await bundle();
  const search = o.search || '?test';
  if (!globalThis.document || !o.keep) { standIns(search); for (const [k, v] of Object.entries(o.saves || {})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
  globalThis.location.search = search; globalThis.location.href = 'file:///harvest.html' + search;
  const M = await import(pathToFileURL(BUILT).href + '?' + Date.now() + Math.random());
  const { HarvestWorld, harvestPlace, DATA, HarvestMarks, HarvestGrowth, HarvestCast, HarvestLessons, Solids, Particles, U, THREE } = M;
  THREE.TextureLoader.prototype.load = function () { return new THREE.Texture(); };
  const warn = console.warn, err = console.error; const quietLog = []; console.warn = (...a) => quietLog.push(a.join(' ')); console.error = (...a) => quietLog.push(a.join(' '));
  const Q = { terrainSeg: 511, grassNear: 100, grassFar: 50, grassR0: 38, grassR1: 125, flowers: 20, flowerR: 70, treeD: [30, 110, 330], smallD: 40, fireflies: 10, caps: [800, 5000, 14000], detail: { leaves: 16, strands: 36, whorls: 4, needles: 4, capRings: 6, capSeg: 8, fernLeaflets: 4, bushLeaves: 20 }, bloom: false, pr: 1, fog: 0.0031, keepNear: 0.85, keepFar: 0.55, cap: 'off' };
  const scene = new THREE.Scene(), W = new HarvestWorld(scene, Q, DATA, harvestPlace(DATA, Q));
  W.farLand = async () => { W.farSkipped = true; };      // (needs the map's pictures decoded: browser only)
  try {
    await W.build(async () => { });
    await W.chapterLand(async () => { }, 'laptop');
  } finally { console.warn = warn; console.error = err; }
  const solids = new Solids(), marks = new HarvestMarks(scene, W, solids, Q, 'laptop');
  await marks.build(async () => { });
  solids.build();
  const parts = new Particles(scene, 3000);
  const S = { started: true, paused: false, t: 0, frame: 0, camYaw: W.SPAWN.yaw, camPitch: 0.22, camDist: 6.5, talk: 0, talking: false };
  const input = { x: 0, y: 0, jump: false, keys: {} };
  const witch = k => { const root = new THREE.Group(); const w = { kind: k, m: { root }, pos: new THREE.Vector3(W.SPAWN.x + (k === 'io' ? 0 : -2), 0, W.SPAWN.z + (k === 'io' ? 0 : 2)), vy: 0, yaw: W.SPAWN.yaw, speed: 0, cd: { dash: 0 }, dashT: 0, ground: true, light: 100, invT: 0, hurtT: 0, faint: 0 }; w.pos.y = W.h(w.pos.x, w.pos.z); return w; };
  let player = witch('io'), ally = witch('kore');
  const toasts = [], camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000);
  const renderer = fakeEl('renderer');
  const growth = new HarvestGrowth({ scene, world: W, solids, marks, parts, camera, renderer, U, S, input, touch: false, preset: 'laptop', toast: (m, ms) => toasts.push(m), player: () => player, ally: () => ally, pause: () => { S.paused = true; }, resume: () => { S.paused = false; } });
  growth.build();
  const cast = growth.cast = new HarvestCast(growth.p, growth);
  if (growth.savedCast) { cast.load(growth.savedCast); cast.told = { ...cast.told, ...growth.savedCastTold }; }
  const lessons = growth.lessons = new HarvestLessons(growth.p, growth, cast, { on: !!o.lessons });
  lessons.load(growth.savedLessons, !!growth.loaded);
  // one frame of the page's own order (harvest_play.js frame: growth.watch, lessons, marks, growth, cast)
  const step = (dt = 1 / 30) => { growth.watch(); lessons.update(); if (S.paused) return; S.t += dt; S.frame++; U.uTime.value = S.t; marks.update(dt, camera.position); growth.update(dt); if (!growth.ui.building) cast.update(dt); parts.update(dt); };
  const park = (x, z, who = player) => { who.pos.set(x, W.h(x, z), z); who.ground = true; camera.position.set(x, who.pos.y + 3, z + 6); const a = who === player ? ally : player; a.pos.set(x - 1.5, W.h(x - 1.5, z + 1.5), z + 1.5); };
  return { M, W, P: marks.P, marks, solids, scene, growth, cast, lessons, S, input, toasts, step, park, quietLog, swap: () => { [player, ally] = [ally, player]; }, player: () => player, ally: () => ally, fakeEl, STORE };
}
