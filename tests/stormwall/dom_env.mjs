// A stand-in browser for running the Stormwall's whole page in node (tests/stormwall/headless.mjs): no drawing, no real
// layout. Elements keep their children, ids, classes, style and handlers; any '#id' asked for that the page has not made
// is made on the spot (so code that fills a panel by innerHTML and then looks up its buttons runs on); canvases give a
// 2D context that takes every call. It proves the page's code runs, not that it looks right.
const noop = () => {};
const ctx2d = (c) => new Proxy({ canvas: c }, { get: (o, k) => (k in o ? o[k] : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h }) : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop: noop }) : noop), set: (o, k, v) => { o[k] = v; return true; } });
const byId = new Map(); export const ERRORS = [];
class ClassList { constructor(e) { this.e = e; this.s = new Set(); } add(...c) { c.forEach(x => this.s.add(x)); } remove(...c) { c.forEach(x => this.s.delete(x)); } toggle(c, on) { const v = on === undefined ? !this.s.has(c) : !!on; v ? this.s.add(c) : this.s.delete(c); return v; } contains(c) { return this.s.has(c); } get value() { return [...this.s].join(' '); } }
export class El {
  constructor(tag = 'div') { this.tagName = String(tag).toUpperCase(); this.children = []; this.childNodes = this.children; this.parentNode = null; this.parentElement = null; this.style = new Proxy({}, { get: (o, k) => (k === 'setProperty' ? (a, b) => { o[a] = b; } : k === 'getPropertyValue' ? a => o[a] || '' : k === 'removeProperty' ? a => { delete o[a]; } : o[k] ?? ''), set: (o, k, v) => { o[k] = v; return true; } }); this.classList = new ClassList(this); this.dataset = {}; this.attrs = {}; this.listeners = {}; this._html = ''; this.textContent = ''; this.value = ''; this.width = 300; this.height = 150; this.disabled = false; this.checked = false; }
  set id(v) { this._id = v; if (v) byId.set(v, this); } get id() { return this._id || ''; }
  set className(v) { this.classList.s = new Set(String(v).split(/\s+/).filter(Boolean)); } get className() { return this.classList.value; }
  // the markup's elements are made (flat: every tag a child of this one), with their ids, classes and data- fields
  set innerHTML(v) { this._html = String(v); this.children.length = 0;
    for (const m of this._html.matchAll(/<([a-zA-Z][\w-]*)([^>]*)>/g)) { const e = new El(m[1]), a = m[2];
      for (const q of a.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) { const k = q[1], val = q[2] ?? q[3]; if (k === 'id') e.id = val; else if (k === 'class') e.className = val; else if (k.startsWith('data-')) e.dataset[k.slice(5).replace(/-(\w)/g, (x, c) => c.toUpperCase())] = val; else e.attrs[k] = val; }
      e.parentNode = this; e.parentElement = this; this.children.push(e); } }
  get innerHTML() { return this._html; }
  get outerHTML() { return this._html; } set outerHTML(v) { }
  get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
  get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; } get firstElementChild() { return this.firstChild; }
  get nextSibling() { return null; } get offsetWidth() { return 100; } get offsetHeight() { return 30; } get clientWidth() { return 100; } get clientHeight() { return 30; } get scrollHeight() { return 30; }
  appendChild(c) { if (c && c.parentNode) c.remove(); if (c) { c.parentNode = this; c.parentElement = this; this.children.push(c); if (c._id) byId.set(c._id, c); } return c; }
  append(...cs) { for (const c of cs) if (typeof c === 'object') this.appendChild(c); } prepend(...cs) { for (const c of cs) if (typeof c === 'object') { c.parentNode = this; this.children.unshift(c); } }
  insertBefore(c) { return this.appendChild(c); } insertAdjacentHTML(w, html) { const d = new El(); d.innerHTML = html; for (const c of d.children) this.appendChild(c); } insertAdjacentElement(w, c) { return this.appendChild(c); }
  removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; return c; } remove() { if (this.parentNode) this.parentNode.removeChild(this); } replaceWith() { } replaceChildren(...cs) { this.children.length = 0; this.append(...cs); }
  cloneNode() { const e = new El(this.tagName); e._html = this._html; return e; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = v; if (k === 'class') this.className = v; } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; } toggleAttribute(k, on) { if (on ?? !(k in this.attrs)) this.attrs[k] = ''; else delete this.attrs[k]; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); } removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter(x => x !== f); }
  dispatch(t, ev = {}) { for (const f of this.listeners[t] || []) f({ type: t, target: this, preventDefault: noop, stopPropagation: noop, ...ev }); if (this['on' + t]) this['on' + t]({ type: t, target: this, preventDefault: noop, stopPropagation: noop, ...ev }); }
  click() { this.dispatch('click'); } focus() { } blur() { } scrollIntoView() { } scrollTo() { } requestPointerLock() { return Promise.resolve(); } animate() { return { finished: Promise.resolve(), cancel: noop, onfinish: null }; }
  querySelector(sel) { return query(this, sel); } querySelectorAll(sel) { return queryAll(this, sel); } closest(sel) { for (let p = this; p && p.tagName; p = p.parentNode) if (matchOne(p, sel)) return p; return null; } contains(e) { for (let p = e; p; p = p.parentNode) if (p === this) return true; return false; } matches() { return false; }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: 100, height: 30, right: 100, bottom: 30 }; }
  getContext(t) { return t === '2d' ? ctx2d(this) : null; } toDataURL() { return 'data:,'; }
  setPointerCapture() { } releasePointerCapture() { }
}
function walkAll(root, out = []) { for (const c of root.children) { out.push(c); walkAll(c, out); } return out; }
function matchOne(e, s) { s = s.trim().replace(/:[\w-]+(\([^)]*\))?/g, ''); const m = /^([a-zA-Z][\w-]*)?((?:[.#][\w-]+)*)((?:\[[^\]]+\])*)$/.exec(s); if (!m) return false;
  if (m[1] && e.tagName !== m[1].toUpperCase()) return false;
  for (const q of m[2].matchAll(/([.#])([\w-]+)/g)) { if (q[1] === '#' ? e._id !== q[2] : !e.classList.contains(q[2])) return false; }
  for (const q of m[3].matchAll(/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)) { const k = q[1]; let have; if (k.startsWith('data-')) { const dk = k.slice(5).replace(/-(\w)/g, (x, c) => c.toUpperCase()); have = e.dataset[dk]; } else have = e.attrs[k]; if (have === undefined) return false; if (q[2] !== undefined && String(have) !== q[2]) return false; }
  return true; }
function query(root, sel) {
  for (const part of String(sel).split(',')) { const last = part.trim().split(/\s+/).pop().replace(/:not\([^)]*\)/g, ''), id = /#([\w-]+)/.exec(last);
    if (id) { let e = byId.get(id[1]); if (!e) { e = new El('div'); e.id = id[1]; } return e; }
    const f = walkAll(root).find(e => matchOne(e, last)); if (f) return f; }
  return null;
}
function queryAll(root, sel) { const out = []; for (const part of String(sel).split(',')) { const last = part.trim().split(/\s+/).pop(); for (const e of walkAll(root)) if (matchOne(e, last) && !out.includes(e)) out.push(e); } return out; }
export function setup(search) {
  const body = new El('body'), head = new El('head');
  // the page's own elements (game/stormwall/page.html)
  for (const id of ['game', 'start', 'loading', 'loadMsg', 'loadBar', 'hud', 'stats', 'fps', 'tris', 'more', 'bSwap', 'bTalk', 'touch', 'joy', 'knob', 'bDash', 'bJump', 'toast', 'controlsHint']) { const e = new El('div'); e.id = id; body.appendChild(e); }
  { const c = new El('div'); c.className = 'corner'; byId.get('hud').appendChild(c); }
  for (const q of ['phone', 'laptop', 'ultra']) { const b = new El('button'); b.dataset.q = q; body.appendChild(b); }
  globalThis.window = globalThis;
  globalThis.document = { body, head, documentElement: body, createElement: t => new El(t), createElementNS: (n, t) => new El(t), createTextNode: t => { const e = new El('#text'); e.textContent = t; return e; }, getElementById: id => byId.get(id) || null,
    querySelector: s => query(body, s), querySelectorAll: s => queryAll(body, s), addEventListener: noop, removeEventListener: noop, pointerLockElement: null, exitPointerLock: noop, hidden: false, visibilityState: 'visible', fonts: { ready: Promise.resolve() } };
  globalThis.location = { search, hash: '', href: 'http://localhost/stormwall.html' + search, pathname: '/stormwall.html' };
  globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, addListener: noop });
  // an image "loads" at once with the size its PNG header gives (its pixels read as zero: the far land's heights come out flat)
  globalThis.Image = class { constructor() { this.width = 1; this.height = 1; this.complete = false; } set src(v) { this._s = v; const m = /^data:image\/png;base64,(.*)$/.exec(v || '');
      if (m) { const b = Buffer.from(m[1].slice(0, 64), 'base64'); this.width = this.naturalWidth = b.readUInt32BE(16); this.height = this.naturalHeight = b.readUInt32BE(20); }
      setTimeout(() => { this.complete = true; if (this.onload) this.onload(); for (const f of this._l || []) f(); }, 0); }
    get src() { return this._s; } addEventListener(t, f) { if (t === 'load') (this._l = this._l || []).push(f); } decode() { return Promise.resolve(); } };
  globalThis.innerWidth = 1280; globalThis.innerHeight = 800; globalThis.devicePixelRatio = 1;
  const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, clear: () => { for (const k in store) delete store[k]; } };
  globalThis.sessionStorage = { getItem: () => null, setItem: noop, removeItem: noop };
  globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop;
  const winL = {}; globalThis.addEventListener = (t, f) => { (winL[t] = winL[t] || []).push(f); }; globalThis.removeEventListener = noop;
  globalThis.__key = (code, down = true) => { for (const f of winL[down ? 'keydown' : 'keyup'] || []) f({ code, key: code, preventDefault: noop, stopPropagation: noop }); };
  globalThis.AudioContext = undefined; globalThis.speechSynthesis = undefined;
  globalThis.getComputedStyle = () => new Proxy({}, { get: () => '' });
  globalThis.ResizeObserver = class { observe() { } disconnect() { } };
  globalThis.PointerEvent = class { }; globalThis.MutationObserver = class { observe() { } disconnect() { } takeRecords() { return []; } };
  if (!globalThis.navigator) globalThis.navigator = { userAgent: 'node' };
  return { byId, body };
}
