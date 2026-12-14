// The Heartisle in node: the land built exactly as the page builds it (heart_play.js boot), with no screen. Shared by
// land_test.mjs and play_test.mjs. A page with no screen: just enough of a browser for the land's code to make its shapes
// (no WebGL, nothing drawn); the far land's PNG height pictures are read with a small PNG reader so its heights are real.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { REPO, LAND, WORK, HGEN, plugins } from '../../tools/heartisle/plugin.mjs';

const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const entry = path.join(HGEN, 'land-entry.js'), out = path.join(HGEN, 'land-test.mjs');
export { REPO, LAND, HGEN };
fs.writeFileSync(entry, `
export * as THREE from 'three';
export { HeartWorld } from '${LAND}/heart_world.js';
export { heartPlace } from '${LAND}/heart_place.js';
export { default as DATA } from '${LAND}/heart_data.js';
export { HeartMarks } from '${LAND}/heart_marks.js';
export { Solids } from 'ea/solids.js';
export { addUniforms } from '${REPO}/game/shared/look.js';
export { U, WL } from 'ea/world.js';
export { placeSpots, campSpots, ROAD, ROOM, FIGHTS, ENDING, CAMP } from '${LAND}/heart_layout.js';
export { roadAt, KEEP, keepFloor } from '${LAND}/heart_keep.js';
export { HeartGrowth } from '${LAND}/heart_growth.js';
export { HeartCast } from '${LAND}/heart_cast.js';
export { HeartLessons } from '${LAND}/heart_lessons.js';
export { Particles } from 'ea/magic.js';
`);
// a page with no screen: just enough of a browser for the land's code to make its shapes (no WebGL, nothing drawn). The
// far land's height pictures (PNG in the page) are read here with a small PNG reader (8-bit RGB or RGBA, as they are), so
// the far land's heights are the page's own.
import zlib from 'zlib';
function readPng(buf) {
  let o = 8, w = 0, h = 0, type = 0; const idat = [];
  while (o < buf.length) { const n = buf.readUInt32BE(o), t = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; if (d[8] !== 8 || (type !== 2 && type !== 6)) throw new Error('png: only 8-bit RGB/RGBA'); }
    else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; o += 12 + n; }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp, out = new Uint8ClampedArray(w * h * 4), cur = new Uint8Array(st), prev = new Uint8Array(st);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], line = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1));
    for (let i = 0; i < st; i++) { const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0, x = line[i];
      cur[i] = (x + (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : (() => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; })())) & 255; }
    for (let i = 0; i < w; i++) { out[(y * w + i) * 4] = cur[i * bpp]; out[(y * w + i) * 4 + 1] = cur[i * bpp + 1]; out[(y * w + i) * 4 + 2] = cur[i * bpp + 2]; out[(y * w + i) * 4 + 3] = bpp === 4 ? cur[i * bpp + 3] : 255; }
    prev.set(cur); }
  return { w, h, data: out };
}
const mkCtx = (cv) => new Proxy({}, { get: (t, k) => (k === 'drawImage' ? (im) => { cv._img = im; } : k === 'getImageData' ? (x, y, w, h) => ({ data: cv._img && cv._img._px && cv._img.width === w ? cv._img._px : new Uint8ClampedArray((w || 1) * (h || 1) * 4) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : typeof k === 'string' && /^(create|get)/.test(k) ? () => mkCtx(cv) : () => { }), set: () => true });
// an element: real fields where code reads them (style, classList, dataset, children, text), everything else a no-op
export const made = [];
function el(tag = 'div') {
  const cls = new Set(), kids = [], e = { tagName: String(tag).toUpperCase(), style: {}, dataset: {}, children: kids, childNodes: kids, width: 4, height: 4, offsetWidth: 100, offsetHeight: 30, offsetParent: {}, value: '', textContent: '', _html: '', id: '', disabled: false,
    classList: { add: (...a) => a.forEach(c => cls.add(c)), remove: (...a) => a.forEach(c => cls.delete(c)), contains: c => cls.has(c), toggle: (c, on) => { const v = on ?? !cls.has(c); v ? cls.add(c) : cls.delete(c); return v; } },
    appendChild(c) { kids.push(c); c.parentNode = e; return c; }, append(...c) { c.forEach(x => typeof x === 'object' && e.appendChild(x)); }, prepend(c) { kids.unshift(c); }, insertBefore(c) { kids.push(c); return c; }, removeChild(c) { const i = kids.indexOf(c); if (i >= 0) kids.splice(i, 1); return c; }, remove() { if (e.parentNode) e.parentNode.removeChild(e); e.removed = true; }, replaceChildren() { kids.length = 0; },
    addEventListener() { }, removeEventListener() { }, setAttribute(k, v) { e['@' + k] = v; if (k === 'id') e.id = v; }, getAttribute(k) { return e['@' + k] ?? null; }, removeAttribute() { }, focus() { }, blur() { }, click() { if (e.onclick) e.onclick({}); }, closest: () => null, contains: () => false, scrollIntoView() { }, animate: () => ({ finished: Promise.resolve(), cancel() { } }),
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 100, height: 30, right: 100, bottom: 30 }), querySelector: () => el(), querySelectorAll: () => [], getContext: () => mkCtx(e), cloneNode: () => el(tag) };
  Object.defineProperty(e, 'innerHTML', { get: () => e._html, set: v => { e._html = String(v); kids.length = 0; } });
  Object.defineProperty(e, 'className', { get: () => [...cls].join(' '), set: v => { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => cls.add(c)); } });
  made.push(e); return e;
}
const body = el('body');
globalThis.window = globalThis; globalThis.document = { createElement: el, createElementNS: (ns, t) => el(t), getElementById: id => made.find(e => e.id === id && !e.removed) || null, body, documentElement: el('html'), head: el('head'), querySelector: () => null, querySelectorAll: () => [], addEventListener() { }, removeEventListener() { }, createTextNode: t => ({ textContent: t }), fonts: { ready: Promise.resolve() } };
globalThis.location = { search: '' }; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.localStorage = { getItem: () => null, setItem() { } };
globalThis.Image = class { set src(v) { this._s = v; if (/^data:image\/png;base64,/.test(v)) { const p = readPng(Buffer.from(v.slice(22), 'base64')); this.width = p.w; this.height = p.h; this._px = p.data; } else { this.width = this.height = 4; } setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } addEventListener(n, f) { if (n === 'load') setTimeout(f, 0); } removeEventListener() { } };
globalThis.requestAnimationFrame = f => setTimeout(f, 0); globalThis.addEventListener = () => { }; globalThis.removeEventListener = () => { }; globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' }); globalThis.matchMedia = () => ({ matches: false, addEventListener() { } });
if (!globalThis.navigator) globalThis.navigator = { userAgent: 'node' };

export async function buildLand(preset = 'laptop') {
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: plugins(), logLevel: 'error', define: { 'import.meta.url': '"file:///x"' } });
const M = await import(out + '?' + Date.now());
const { THREE, DATA } = M;
const PLAY = fs.readFileSync(path.join(LAND, 'heart_play.js'), 'utf8');
const PRESETS = eval('(' + PLAY.slice(PLAY.indexOf('const PRESETS = {') + 16, PLAY.indexOf('\n};', PLAY.indexOf('const PRESETS = {')) + 2) + ')');
const Q = PRESETS[preset];


  const scene = new THREE.Scene();
  M.addUniforms(M.U, DATA.corrupt);
  const t0 = Date.now();
  const world = new M.HeartWorld(scene, Q, DATA, M.heartPlace(DATA, Q)); world.curse = () => 0;
  await world.build(() => { });
  await world.chapterLand(() => { }, preset);
  const solids = new M.Solids();
  const marks = new M.HeartMarks(scene, world, solids, Q, preset); await marks.build(() => { });
  solids.build();
  return { M, THREE, DATA, Q, PRESETS, scene, world, solids, marks, seconds: (Date.now() - t0) / 1000 };
}
