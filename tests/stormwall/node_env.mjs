// Browser stand-ins for building the Stormwall's land in node (no drawing): enough of document, window, Image and
// storage for the land's code to run its sums. Textures load nothing here.
const noop = () => {};
// a 2D drawing context that takes every call and draws nothing (its pixels read as zero)
const ctx2d = (c) => new Proxy({ canvas: c }, { get: (o, k) => (k in o ? o[k] : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h }) : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop: noop }) : noop), set: (o, k, v) => { o[k] = v; return true; } });
const el = () => ({ style: {}, getContext(t) { return t === '2d' ? ctx2d(this) : null; }, addEventListener: noop, appendChild: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop }, width: 0, height: 0 });
globalThis.window = globalThis;
globalThis.document = { createElement: el, createElementNS: el, querySelector: () => null, querySelectorAll: () => [], body: el(), addEventListener: noop, hidden: false };
globalThis.location = { search: process.env.STORM_QS || '', hash: '', href: 'http://localhost/stormwall.html' };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.Image = class { set src(v) { this._s = v; } get src() { return this._s; } addEventListener() {} };
globalThis.innerWidth = 1280; globalThis.innerHeight = 800; globalThis.devicePixelRatio = 1;
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.requestAnimationFrame = noop; globalThis.addEventListener = noop;
