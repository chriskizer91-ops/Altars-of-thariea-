// A stand-in page for node (no browser that draws 3D on this machine, Dec 14, 2026): just enough of a document for the Red
// Mesas' growing, casting, rite and lessons code to run its logic. Every element answers every call (doing nothing), keeps
// what is set on it, and is found again by its id. Nothing is drawn or laid out: a box is always 100 x 30 at the top left.
// Used by tests/mesas/play_test.mjs. It proves the code runs and its rules; it proves nothing about what a player sees.
const byId = new Map(), bySel = new Map(), listeners = {};
let nextId = 0;
class ClassList { constructor() { this.s = new Set(); } add(...c) { c.forEach(x => this.s.add(x)); } remove(...c) { c.forEach(x => this.s.delete(x)); } contains(c) { return this.s.has(c); } toggle(c, on) { const want = on === undefined ? !this.s.has(c) : !!on; if (want) this.s.add(c); else this.s.delete(c); return want; } }
function el(tag = 'div') {
  const t = { tagName: String(tag).toUpperCase(), n: nextId++, style: {}, dataset: {}, classList: new ClassList(), children: [], attrs: {}, _text: '', _html: '', value: '', disabled: false, parentNode: null, ev: {},
    get textContent() { return this._text; }, set textContent(v) { this._text = String(v); },
    get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); for (const m of this._html.matchAll(/id="([\w-]+)"/g)) { const c = el('button'); c.id = m[1]; this.children.push(c); } },      // (an id written into the markup is made, so it can be found and pressed)
    get id() { return this.attrs.id || ''; }, set id(v) { this.attrs.id = v; byId.set(v, P); },
    get className() { return [...this.classList.s].join(' '); }, set className(v) { this.classList.s = new Set(String(v).split(/\s+/).filter(Boolean)); },
    appendChild(c) { this.children.push(c); if (c) c.parentNode = P; return c; }, append(...c) { c.forEach(x => this.appendChild(x)); }, prepend(c) { this.children.unshift(c); },
    insertBefore(c) { this.children.unshift(c); if (c) c.parentNode = P; return c; }, removeChild(c) { this.children = this.children.filter(x => x !== c); return c; },
    remove() { if (this.attrs.id && byId.get(this.attrs.id) === P) byId.delete(this.attrs.id); },
    addEventListener(k, f) { (this.ev[k] = this.ev[k] || []).push(f); }, removeEventListener() { },
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') byId.set(v, P); }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; }, hasAttribute(k) { return k in this.attrs; },
    querySelector(s) { return query(s); }, querySelectorAll() { return []; }, closest() { return null; }, contains() { return false; }, matches() { return false; },
    getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: 100, height: 30, right: 100, bottom: 30 }; },
    focus() { }, blur() { }, click() { (this.ev.click || []).forEach(f => f({ preventDefault() { }, stopPropagation() { }, target: P })); if (typeof this.onclick === 'function') this.onclick({ preventDefault() { }, target: P }); },
    scrollIntoView() { }, before(...c) { (this.siblings = this.siblings || []).push(...c); }, after(...c) { (this.siblings = this.siblings || []).push(...c); }, replaceWith() { }, getContext: () => ctx2d(), toDataURL: () => 'data:,', offsetWidth: 100, offsetHeight: 30, clientWidth: 100, clientHeight: 30, scrollTop: 0, width: 0, height: 0,
    animate() { return { finished: Promise.resolve(), cancel() { }, onfinish: null }; }, cloneNode() { return el(tag); }, requestPointerLock() { }, setPointerCapture() { }, releasePointerCapture() { }, };
  const P = new Proxy(t, { get(o, k) { if (k in o) return o[k]; if (typeof k === 'symbol') return undefined; return undefined; }, set(o, k, v) { o[k] = v; return true; } });
  return P;
}
// a selector is answered by the element with that id when there is one, else by one stand-in kept for that selector
function query(s) { const m = /^#([\w-]+)$/.exec(String(s).trim()); if (m) return byId.get(m[1]) || null; if (!bySel.has(s)) bySel.set(s, el()); return bySel.get(s); }
function ctx2d() { return new Proxy({}, { get(t, k) { if (k in t) return t[k];
  if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, ((w ?? a) * (h ?? b) * 4) || 4)), width: w ?? a, height: h ?? b });
  if (k === 'measureText') return () => ({ width: 10 }); if (/Gradient$|^createPattern$/.test(String(k))) return () => ({ addColorStop() { } }); return () => { }; }, set(t, k, v) { t[k] = v; return true; } }); }
export function installFakeDom({ ids = [] } = {}) {
  const body = el('body'), head = el('head');
  globalThis.window = globalThis;
  globalThis.document = { body, head, documentElement: el('html'), createElement: tag => el(tag), createElementNS: (_, tag) => el(tag), createTextNode: t => ({ textContent: t }), getElementById: id => byId.get(id) || null,
    querySelector: s => query(s), querySelectorAll: () => [], addEventListener: (k, f) => { (listeners[k] = listeners[k] || []).push(f); }, removeEventListener() { }, pointerLockElement: null, exitPointerLock() { }, fonts: { ready: Promise.resolve() }, hidden: false, visibilityState: 'visible' };
  for (const id of ids) { const e = el(); e.id = id; }
  globalThis.addEventListener = (k, f) => { (listeners[k] = listeners[k] || []).push(f); }; globalThis.removeEventListener = () => { };
  globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
  globalThis.MutationObserver = class { observe() { } disconnect() { } }; globalThis.ResizeObserver = class { observe() { } disconnect() { } };
  globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => { };
  globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
  globalThis.matchMedia = () => ({ matches: false, addEventListener() { }, removeEventListener() { } });
  const store = new Map();
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
  globalThis.sessionStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } };
  globalThis.location = { search: '', hash: '', href: 'http://localhost/mesas.html', replace() { } };
  globalThis.Image = class { set src(v) { this._s = v; } get src() { return this._s; } };
  return { listeners, byId, store, fire: (k, e) => (listeners[k] || []).forEach(f => f(e)) };
}
