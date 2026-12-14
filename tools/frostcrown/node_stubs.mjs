// What a page has and node has not, stood in for so the land can be built in node (tools/frostcrown/node_bundle.mjs):
// a canvas that draws nothing, an Image that never loads, a window with no screen. Nothing here is drawn or shown.
const ctx = new Proxy({}, { get: (t, k) => (k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 1 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
const el = () => ({ width: 4, height: 4, style: {}, getContext: () => ctx, addEventListener() {}, appendChild() {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, toDataURL: () => '' });
globalThis.document = globalThis.document || { createElement: el, createElementNS: el, getElementById: () => null, body: el(), addEventListener() {}, querySelector: () => null };
globalThis.window = globalThis.window || globalThis;
globalThis.Image = globalThis.Image || class { set src(v) { this._s = v; } get src() { return this._s; } addEventListener() {} };
globalThis.self = globalThis;
globalThis.location = globalThis.location || { search: '', href: '' };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || ((f) => setTimeout(f, 0));
