// draws three.js without a browser: headless-gl (WebGL2, SwiftShader) + @napi-rs/canvas for pictures
import { createRequire } from 'module';
import fs from 'fs';
const req = createRequire('/home/claude/work/glkit/package.json');
const createGL = req('gl'), { createCanvas, Image: NImage, ImageData: NID } = req('@napi-rs/canvas');
export function install() {
  globalThis.document ??= { createElement: t => { if (t !== 'canvas') return { style: {}, appendChild() {} }; const c = createCanvas(1, 1); c.style = {}; return c; }, createElementNS: (n, t) => globalThis.document.createElement(t), body: { appendChild() {} }, addEventListener() {} };
  globalThis.Image ??= class extends NImage { };
  globalThis.window ??= globalThis; globalThis.self ??= globalThis; globalThis.ImageData ??= NID;
  globalThis.requestAnimationFrame ??= f => setTimeout(f, 0);
}
const NC = createCanvas(1, 1).constructor;
const isCv = o => o && typeof o === 'object' && typeof o.getContext === 'function' && !ArrayBuffer.isView(o);
const isIm = o => o instanceof NImage;
function pixels(o) { let c = o; if (isIm(o)) { c = createCanvas(o.width, o.height); c.getContext('2d').drawImage(o, 0, 0); } const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return { w: c.width, h: c.height, d: new Uint8Array(d.buffer, d.byteOffset, d.length) }; }
export function makeGL(W, H) {
  const gl = createGL(W, H, { antialias: true, preserveDrawingBuffer: true, alpha: false }, { contextType: 'webgl2', backend: 'swiftshader' });
  for (const k of ['texImage2D', 'texSubImage2D']) { const f = gl[k].bind(gl); Object.defineProperty(gl, k, { value: (...a) => {
    const l = a[a.length - 1];
    if (isCv(l) || isIm(l)) { const p = pixels(l); if (k === 'texImage2D') return f(a[0], a[1], a[2], p.w, p.h, 0, a[a.length - 3], a[a.length - 2], p.d); return f(a[0], a[1], a[2], a[3], p.w, p.h, a[a.length - 3], a[a.length - 2], p.d); }
    return f(...a); }, configurable: true }); }
  const canvas = { width: W, height: H, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
  return { gl, canvas };
}
export function grab(gl, W, H) { // -> napi canvas, right way up
  const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p);
  const cv = createCanvas(W, H), x = cv.getContext('2d'), d = x.createImageData(W, H);
  for (let y = 0; y < H; y++) d.data.set(p.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255;
  x.putImageData(d, 0, 0); return cv;
}
export { createCanvas };
export const saveJpg = (cv, f, q = 88) => fs.writeFileSync(f, cv.toBuffer('image/jpeg', q));
