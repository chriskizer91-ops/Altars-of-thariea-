// Runs one built game page (a self-contained .html) in node: jsdom for the page's document, headless WebGL2 (gl, Mesa
// llvmpipe) for the drawing, @napi-rs/canvas for pictures. No browser. await openPage(file, {query,w,h,touch}) -> {win, shot, errors}
import fs from 'fs'; import vm from 'vm'; import { JSDOM, VirtualConsole } from 'jsdom'; import * as GL from 'gl'; import { createCanvas, Image as NImage, ImageData as NImageData } from '@napi-rs/canvas';
const createGLCanvas = GL.createCanvas;
export async function openPage(file, { query = '?test&preset=laptop', w = 960, h = 540, touch = false, dpr = 1, storage = null, hash = '' } = {}) {
  let scripts = []; const held = new Map();
  // the page without its scripts; big text pieces (the whole game's packed lands) are kept aside, found by getElementById
  const strip = html => { scripts = []; let out = '', i = 0; for (;;) { const a = html.indexOf('<script', i); if (a < 0) { out += html.slice(i); break; } const e = html.indexOf('>', a), z = html.indexOf('</script>', e), at = html.slice(a + 7, e), body = html.slice(e + 1, z); out += html.slice(i, a); i = z + 9;
    const id = /id="([^"]+)"/.exec(at); if (/text\/plain/.test(at) && id) held.set(id[1], { textContent: body, remove() { }, hasAttribute: k => at.includes(k + '='), getAttribute: k => (new RegExp('(?:^|\\s)' + k + '="([^"]*)"').exec(at) || [])[1] ?? null }); else if (/json|text\/plain/.test(at)) out += html.slice(a, i); else scripts.push({ a: at, b: body }); } return out; };
  const bare = strip(fs.readFileSync(file, 'utf8'));
  const errors = [], dom = new JSDOM(bare, { url: 'https://game.test/index.html' + query + (hash ? '#' + hash : ''), pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const win = dom.window, doc = win.document, g = globalThis;
  const def = (k, v) => Object.defineProperty(g, k, { value: v, configurable: true, writable: true });
  Object.defineProperty(win, 'innerWidth', { value: w, configurable: true }); Object.defineProperty(win, 'innerHeight', { value: h, configurable: true }); Object.defineProperty(win, 'devicePixelRatio', { value: dpr, configurable: true });
  // the page's globals
  for (const k of ['document', 'location', 'history', 'localStorage', 'sessionStorage', 'HTMLElement', 'HTMLCanvasElement', 'HTMLImageElement', 'HTMLVideoElement', 'Element', 'Node', 'Event', 'CustomEvent', 'MouseEvent', 'KeyboardEvent', 'PointerEvent', 'TouchEvent', 'MutationObserver', 'DOMParser', 'getComputedStyle', 'DocumentFragment', 'SVGElement', 'XMLSerializer', 'Text']) if (win[k] !== undefined) def(k, typeof win[k] === 'function' && k === 'getComputedStyle' ? win[k].bind(win) : win[k]);
  def('window', g); def('self', g); def('top', g); def('parent', g); def('innerWidth', w); def('innerHeight', h); def('devicePixelRatio', dpr); def('screen', { width: w, height: h, orientation: { type: w > h ? 'landscape-primary' : 'portrait-primary' } });
  def('navigator', { userAgent: touch ? 'Mozilla/5.0 (Linux; Android 15; Pixel 7a)' : 'Mozilla/5.0 (Windows NT 10.0)', maxTouchPoints: touch ? 5 : 0, hardwareConcurrency: 8, language: 'en-US', vibrate() { return false; }, getGamepads() { return []; }, platform: touch ? 'Linux armv8l' : 'Win32', mediaDevices: undefined });
  const mm = q => ({ matches: /coarse/.test(q) ? touch : /hover: hover|fine/.test(q) ? !touch : /portrait/.test(q) ? h > w : /landscape/.test(q) ? w > h : /max-width:\s*(\d+)/.test(q) ? w <= +RegExp.$1 : false, media: q, addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { } });
  def('matchMedia', mm); win.matchMedia = mm; if (touch) def('ontouchstart', null);
  for (const k of ['addEventListener', 'removeEventListener', 'dispatchEvent']) def(k, win[k].bind(win));
  def('scrollTo', () => { }); def('alert', () => { }); def('confirm', () => true); def('open', () => null);
  def('ResizeObserver', class { observe() { } unobserve() { } disconnect() { } }); def('IntersectionObserver', class { observe() { } unobserve() { } disconnect() { } });
  const rafs = new Map(); let rid = 1; def('requestAnimationFrame', f => { rafs.set(rid, f); return rid++; }); def('cancelAnimationFrame', id => rafs.delete(id));
  g.__raf = () => { const q = [...rafs.values()]; rafs.clear(); for (const f of q) f(performance.now()); return q.length; };
  if (storage) for (const k in storage) win.localStorage.setItem(k, storage[k]);
  // the address: a reload is handed to whoever runs the page; writing a new page over this one (the whole game's loader)
  const L0 = win.location; def('location', new Proxy({}, { get: (t, k) => k === 'reload' ? () => page.onreload && page.onreload(String(L0.href)) : k === 'replace' || k === 'assign' ? u => page.onreload && page.onreload(String(u)) : typeof L0[k] === 'function' ? L0[k].bind(L0) : L0[k], set: (t, k, v) => { if (k === 'hash') L0.hash = v; else if (k === 'href') page.onreload && page.onreload(String(v)); return true; } }));
  const gid = doc.getElementById.bind(doc); doc.getElementById = id => held.get(id) || gid(id);
  let written = null; doc.open = () => { written = ''; return doc; }; doc.write = t => { written += t; }; doc.close = () => { if (written == null) return; const t = strip(written); written = null; const n = new win.DOMParser().parseFromString(t, 'text/html'); doc.documentElement.replaceWith(doc.adoptNode(n.documentElement)); setTimeout(run, 0); };
  // sound: silent stand-ins
  const node = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === 'state' ? 'running' : k === 'currentTime' ? performance.now() / 1000 : k === 'sampleRate' ? 48000 : k === 'getChannelData' ? () => new Float32Array(48000) : k in t ? t[k] : node(), set: (t, k, v) => { t[k] = v; return true; }, apply: () => node(), construct: () => node() });
  def('AudioContext', class { constructor() { return node(); } }); def('webkitAudioContext', g.AudioContext); def('Audio', class { play() { return Promise.resolve(); } pause() { } addEventListener() { } });
  // pictures and canvases
  const back = new WeakMap(), glc = new Set();
  const real = el => { let c = back.get(el); if (!c) { c = createCanvas(Math.max(1, el.width || 300), Math.max(1, el.height || 150)); back.set(el, c); } else if ((c.width !== el.width || c.height !== el.height) && el.width > 0 && el.height > 0) { c.width = el.width; c.height = el.height; } return c; };
  const unwrap = o => (o && o.__n) ? o.__n : (o && o.tagName === 'CANVAS') ? (o.__glc ? o.__glc : real(o)) : o;
  const P = win.HTMLCanvasElement.prototype;
  P.getContext = function (kind, attr) {
    if (kind === 'webgl2') { if (this.__gl) return this.__gl; const c = createGLCanvas(this.width || 300, this.height || 150); const gl = c.getContext('webgl2', attr); if (!gl) return null; patch(gl); this.__glc = c; this.__gl = gl; Object.defineProperty(this, 'width', { get: () => c.width, set: v => { c.width = v; }, configurable: true }); Object.defineProperty(this, 'height', { get: () => c.height, set: v => { c.height = v; }, configurable: true }); page.gl = gl; page.canvas = c; return gl; }
    if (kind !== '2d') return null;
    if (this.__2d) { real(this); return this.__2d; }
    const el = this, ctx = real(this).getContext('2d'); this.__2d = new Proxy(ctx, { get(t, k) { if (k === 'canvas') return el; real(el); const v = t[k]; if (typeof v !== 'function') return v; return (...a) => t[k](...a.map(unwrap)); }, set(t, k, v) { real(el); t[k] = v; return true; } }); return this.__2d; };
  P.toDataURL = function (...a) { return real(this).toDataURL(...a); }; P.toBlob = function (cb) { cb(new Blob([real(this).toBuffer('image/png')])); };
  class Img { constructor() { this.__n = null; this.L = {}; this.complete = false; this.naturalWidth = this.naturalHeight = this.width = this.height = 0; this.tagName = 'IMG'; this.style = {}; }
    addEventListener(k, f) { (this.L[k] ||= []).push(f); } removeEventListener() { } setAttribute(k, v) { this[k] = v; }
    set src(u) { this._src = u; const n = new NImage(); const done = ok => setTimeout(() => { if (ok) { this.__n = n; this.width = this.naturalWidth = n.width; this.height = this.naturalHeight = n.height; this.complete = true; } this['on' + (ok ? 'load' : 'error')]?.({ target: this }); for (const f of this.L[ok ? 'load' : 'error'] || []) f.call(this, { target: this }); (ok ? this.ok : this.no)?.(); }, 0);
      const go = buf => { n.onload = () => done(true); n.onerror = e => { errors.push('image: ' + e); done(false); }; n.src = buf; };
      if (u.startsWith('data:')) { const i = u.indexOf(','); go(/;base64/.test(u.slice(0, i)) ? Buffer.from(u.slice(i + 1), 'base64') : Buffer.from(decodeURIComponent(u.slice(i + 1)))); } else if (blobs.has(u)) blobs.get(u).arrayBuffer().then(b => go(Buffer.from(b))); else { errors.push('image asks for ' + u.slice(0, 80)); done(false); } }
    get src() { return this._src; } decode() { return this.complete ? Promise.resolve() : new Promise((a, b) => { this.ok = a; this.no = b; }); } }
  def('Image', Img); const ce = doc.createElement.bind(doc); doc.createElementNS = ((o) => (ns, t) => /^(img|image)$/i.test(t) ? new Img() : o(ns, t))(doc.createElementNS.bind(doc));
  const blobs = new Map(); let bn = 0; def('URL', class extends URL { static createObjectURL(b) { const u = 'blob:test/' + (++bn); blobs.set(u, b); return u; } static revokeObjectURL() { } });
  def('createImageBitmap', async (src, o = {}) => { let n; if (src instanceof Blob) { const b = Buffer.from(await src.arrayBuffer()); n = await new Promise((a, r) => { const i = new NImage(); i.onload = () => a(i); i.onerror = r; i.src = b; }); } else n = unwrap(src); const c = createCanvas(n.width, n.height), x = c.getContext('2d'); if (o.imageOrientation === 'flipY') { x.translate(0, n.height); x.scale(1, -1); } x.drawImage(n, 0, 0); return { __n: c, width: n.width, height: n.height, close() { } }; });
  def('ImageBitmap', class { }); def('OffscreenCanvas', undefined); def('ImageData', NImageData);
  const f0 = g.fetch; def('fetch', (u, o) => { u = String(u); if (u.startsWith('data:')) return f0(u, o); if (blobs.has(u)) return Promise.resolve(new Response(blobs.get(u))); errors.push('fetch asks for ' + u.slice(0, 80)); return Promise.reject(new Error('no network')); });
  function pix(o) { const n = unwrap(o); if (n && n.data && n.width) return n; const c = createCanvas(n.width, n.height), x = c.getContext('2d'); x.drawImage(n, 0, 0); const d = x.getImageData(0, 0, n.width, n.height); return { width: n.width, height: n.height, data: new Uint8Array(d.data.buffer, d.data.byteOffset, d.data.length) }; }
  function patch(gl) { for (const k of ['texImage2D', 'texSubImage2D', 'texSubImage3D', 'texImage3D']) { const f = gl[k]; gl[k] = function (...a) { const i = a.length - 1, o = a[i]; if (o && typeof o === 'object' && !ArrayBuffer.isView(o) && !(o instanceof ArrayBuffer) && !o.getContextAttributes && (o.__n || o.tagName)) a[i] = pix(o); return f.apply(gl, a); }; } }
  const page = { win: g, doc, errors, dom };
  const cE = console.error, cW = console.warn; console.error = (...a) => { errors.push('console: ' + a.map(x => x && x.stack || String(x)).join(' ').slice(0, 600)); }; page.warns = []; console.warn = (...a) => page.warns.push(a.map(String).join(' ').slice(0, 300)); page.restore = () => { console.error = cE; console.warn = cW; };
  process.on('unhandledRejection', e => { errors.push('rejected: ' + (e && e.stack || e).toString().slice(0, 600)); }); process.on('uncaughtException', e => { errors.push('thrown: ' + (e && e.stack || e).toString().slice(0, 600)); });
  function run() { const L = scripts; for (const s of L) if (!/json|text\/plain/.test(s.a)) vm.runInThisContext(s.b, { filename: 'page.js' }); doc.dispatchEvent(new win.Event('DOMContentLoaded')); win.dispatchEvent(new win.Event('load')); }
  run();
  page.ready = async (sec = 500) => { const t0 = Date.now(); while (!g.__ready && Date.now() - t0 < sec * 1000) { if (errors.some(e => /^(thrown|rejected)/.test(e))) break; await new Promise(r => setTimeout(r, 50)); } return (Date.now() - t0) / 1000; };
  page.pixels = () => { const gl = page.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, p = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return { W, H, p }; };
  page.shot = out => { const { W, H, p } = page.pixels(), c = createCanvas(W, H), x = c.getContext('2d'), d = x.createImageData(W, H); let sum = 0; for (let y = 0; y < H; y++) for (let i = 0; i < W * 4; i++) { const v = (i & 3) === 3 ? 255 : p[(H - 1 - y) * W * 4 + i]; d.data[y * W * 4 + i] = v; if ((i & 3) !== 3) sum += v; } x.putImageData(d, 0, 0); fs.writeFileSync(out, /png$/.test(out) ? c.toBuffer('image/png') : c.toBuffer('image/jpeg', 88)); return +(sum / (W * H * 3)).toFixed(1); };
  return page;
}
