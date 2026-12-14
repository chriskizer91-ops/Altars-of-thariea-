// Bogmire Fen (Dec 14, 2026): a stand-in browser for node, so the page's own modules (growing, casting, the rite, the
// lessons, the places) can be run for a few hundred frames with no screen (there is no browser that draws 3D on this
// machine). Every element is a forgiving stand-in: it takes any property, any style, any child and any listener, and
// answers queries with another stand-in. Nothing is drawn; only the game's own logic runs. Used by
// tests/bogmire/headless_test.mjs.
const listeners = new Map();
export const LABELS = new Map();
const BYID = new Map();      // elements by id: made by the page (page.html's own) or given an id by its code; gone when removed      // elements by their aria-label (the rite's poles: 'Light pole 1' ...), the latest made
function makeEl(tag = 'div') {
  const kids = [], attrs = {}, own = {};
  const classes = new Set();
  const el = {
    tagName: String(tag).toUpperCase(), nodeType: 1, _id: '', get id() { return this._id; }, set id(v) { this._id = String(v); if (v) BYID.set(String(v), el); }, style: new Proxy({}, { get: (o, k) => (k in o ? o[k] : ''), set: (o, k, v) => { o[k] = v; return true; } }),
    dataset: {}, children: kids, childNodes: kids, parentNode: null, parentElement: null, isConnected: true,
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), toggle: (c, on) => { const v = on === undefined ? !classes.has(c) : !!on; if (v) classes.add(c); else classes.delete(c); return v; }, contains: c => classes.has(c) },
    get className() { return [...classes].join(' '); }, set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
    _html: '', get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); kids.length = 0; },
    _text: '', get textContent() { return this._text; }, set textContent(v) { this._text = String(v); },
    get innerText() { return this._text; }, set innerText(v) { this._text = String(v); },
    value: '', checked: false, disabled: false, width: 300, height: 150, offsetWidth: 100, offsetHeight: 40, clientWidth: 100, clientHeight: 40, scrollTop: 0, scrollHeight: 0,
    appendChild(c) { kids.push(c); if (c && typeof c === 'object') { c.parentNode = el; c.parentElement = el; } return c; },
    insertBefore(c) { return el.appendChild(c); }, prepend(c) { el.appendChild(c); }, append(...c) { c.forEach(x => el.appendChild(x)); },
    removeChild(c) { const i = kids.indexOf(c); if (i >= 0) kids.splice(i, 1); if (c && c._id && BYID.get(c._id) === c) BYID.delete(c._id); return c; }, remove() { if (el.parentNode) el.parentNode.removeChild(el); if (el._id && BYID.get(el._id) === el) BYID.delete(el._id); },
    replaceChildren(...c) { kids.length = 0; c.forEach(x => el.appendChild(x)); }, replaceWith() { }, after() { }, before() { },
    setAttribute(k, v) { attrs[k] = String(v); if (k === 'id') el.id = v; if (k === 'aria-label') LABELS.set(String(v), el); }, getAttribute(k) { return attrs[k] ?? null; }, removeAttribute(k) { delete attrs[k]; }, hasAttribute(k) { return k in attrs; },
    addEventListener(t, f) { (own[t] = own[t] || []).push(f); }, removeEventListener() { }, dispatchEvent() { return true; },
    _fire(t, e = {}) { for (const f of own[t] || []) f({ preventDefault() { }, stopPropagation() { }, target: el, ...e }); },
    querySelector(q) { const c = el._q || (el._q = new Map()); if (!c.has(q)) c.set(q, makeEl()); return c.get(q); }, querySelectorAll() { return []; }, closest() { return null; }, contains() { return false; }, matches() { return false; },
    getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 }; },
    focus() { }, blur() { }, click() { el._fire('click'); }, scrollIntoView() { }, animate() { return { finished: Promise.resolve(), cancel() { } }; },
    requestPointerLock() { }, cloneNode() { return makeEl(tag); },
    getContext() { return ctx2d(el); }, toDataURL() { return 'data:,'; },
  };
  return el;
}
function ctx2d(cv) {
  const base = { measureText: t => ({ width: String(t).length * 7 }), createRadialGradient: () => ({ addColorStop() { } }), createLinearGradient: () => ({ addColorStop() { } }), createPattern: () => ({}), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData() { } };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : (typeof k === 'string' ? (o[k] = function () { }) : undefined)), set: (o, k, v) => { o[k] = v; return true; } });
}
export function installFakeDom(pageIds = []) {
  const body = makeEl('body'), head = makeEl('head');
  const document = {
    body, head, documentElement: makeEl('html'), pointerLockElement: null, hidden: false, fonts: { ready: Promise.resolve() },
    createElement: t => makeEl(t), createElementNS: (_, t) => makeEl(t), createTextNode: t => ({ textContent: t }),
    getElementById: id => BYID.get(id) || null,
    querySelector: s => { const m = /^#([\w-]+)$/.exec(s); return m ? document.getElementById(m[1]) : /^#([\w-]+)/.test(s) ? (document.getElementById(/^#([\w-]+)/.exec(s)[1]) ? makeEl() : null) : makeEl(); }, querySelectorAll: () => [],
    addEventListener() { }, removeEventListener() { }, exitPointerLock() { },
  };
  for (const id of pageIds) { const e = makeEl(); e.id = id; body.appendChild(e); }
  const g = globalThis;
  g.window = g; g.document = document; g.innerWidth = 1280; g.innerHeight = 720; g.devicePixelRatio = 1;
  g.location = { search: '?test', hash: '', href: 'http://localhost/bogmire.html?test' };
  const store = new Map();
  g.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
  g.sessionStorage = { getItem: () => null, setItem() { }, removeItem() { } };
  g.addEventListener = (t, f) => { (listeners.get(t) || listeners.set(t, []).get(t)).push(f); }; g.removeEventListener = () => { };
  g.matchMedia = () => ({ matches: false, addEventListener() { } });
  g.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 1); g.cancelAnimationFrame = h => clearTimeout(h);
  // a picture "loads" a moment later with its real size read from a PNG's header (its pixels are left at 0: nothing is drawn)
  g.Image = class { constructor() { this.width = 1; this.height = 1; } get src() { return this._src; }
    set src(v) { this._src = v; const m = /^data:image\/png;base64,(.*)$/.exec(v || ''); if (m) { const b = Buffer.from(m[1].slice(0, 64), 'base64'); this.width = b.readUInt32BE(16); this.height = b.readUInt32BE(20); }
      setTimeout(() => this.onload && this.onload(), 1); } };
  g.HTMLCanvasElement = function () { }; g.HTMLElement = function () { };
  g.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1', getPropertyValue: () => '' });
  g.MutationObserver = class { observe() { } disconnect() { } }; g.ResizeObserver = class { observe() { } disconnect() { } };
  g.AudioContext = g.webkitAudioContext = class { constructor() { this.currentTime = 0; this.destination = {}; this.state = 'running'; }
    createOscillator() { return { frequency: { value: 0, setValueAtTime() { }, exponentialRampToValueAtTime() { }, linearRampToValueAtTime() { } }, type: '', connect() { }, start() { }, stop() { } }; }
    createGain() { return { gain: { value: 0, setValueAtTime() { }, exponentialRampToValueAtTime() { }, linearRampToValueAtTime() { } }, connect() { } }; } resume() { } };
  if (!g.navigator) Object.defineProperty(g, 'navigator', { value: { userAgent: 'node' }, configurable: true });
  if (!g.performance) g.performance = { now: () => Date.now() };
  return { document, store, fire: (t, e) => { for (const f of listeners.get(t) || []) f(e); } };
}
