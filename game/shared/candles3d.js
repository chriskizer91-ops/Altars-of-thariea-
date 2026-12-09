// Altars of Thariea, step 3b (Dec 9, 2026): Christopher's drip candle models (assets/3d/candles: one, two and three
// candles), as the page carries them (packed by tools/home-isle/slim_candles.py), shown the way their report asks:
//   - the wax: its colour picture, its surface detail (normalScale 1, -1, as three.js's own glTF loader does) and its
//     glow picture as the emissive picture, with emissive white
//   - each flame its own glowing part, flickering about its foot on the wick (scale 0.9 to 1.1), the wax's glow
//     swinging about 10% with it, and one soft additive halo per flame, about 8 times the flame's height
// No lights are added. candleGroup(id, { k }) -> a THREE.Group (its own flicker); tickCandles(t) every frame.
import * as THREE from 'three';
import PACKED from './candles_home.js';

const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const pics = {};
function picture(id, P, srgb) {
  const k = id + ':' + P + ':' + srgb; if (pics[k]) return pics[k];
  const t = new THREE.Texture(), im = new Image();
  im.onload = () => { t.image = im; t.needsUpdate = true; };
  im.src = 'data:image/jpeg;base64,' + PACKED[id].pics[P];
  t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  return (pics[k] = t);
}
let haloTex = null;
function halo() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,214,150,0.9)'); r.addColorStop(0.25, 'rgba(255,170,90,0.35)'); r.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  haloTex = new THREE.CanvasTexture(c); haloTex.colorSpace = THREE.SRGBColorSpace; return haloTex;
}
const geos = {};
function geometry(id, i) {
  const k = id + ':' + i; if (geos[k]) return geos[k];
  const P = PACKED[id].parts[i], n = P.count, q = new Uint16Array(bytes(P.pos).buffer), nr = new Int8Array(bytes(P.nrm).buffer), uq = new Uint16Array(bytes(P.uv).buffer);
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) { pos[j * 3 + c] = P.lo[c] + q[j * 3 + c] / 65535 * (P.hi[c] - P.lo[c]); nrm[j * 3 + c] = nr[j * 3 + c] / 127; }
  for (let j = 0; j < n; j++) for (let c = 0; c < 2; c++) uv[j * 2 + c] = P.tlo[c] + uq[j * 2 + c] / 65535 * (P.thi[c] - P.tlo[c]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(P.idx).buffer), 1)); g.computeBoundingSphere();
  return (geos[k] = g);
}
const live = new Set();
export let GLOW = 1;          // the page may turn the glow down in daylight (the glow is tuned for dusk)
export function setGlow(v) { GLOW = v; }
// id: 'drip-candle-1', 'drip-candles-2' or 'drip-candles-3'. o.k: size (1 = his 24.2 cm); o.lit: false = dark (unlit wicks)
export function candleGroup(id, o = {}) {
  const M = PACKED[id]; if (!M) return null;
  const grp = new THREE.Group(), flames = []; let tris = 0, wax = null;
  M.parts.forEach((P, i) => {
    const g = geometry(id, i); tris += g.index.count / 3;
    if (!P.flame) {
      wax = new THREE.MeshStandardMaterial({ map: picture(id, P.map, true), roughness: P.rough, metalness: P.metal, emissive: 0xffffff, emissiveIntensity: 1 });
      if (P.nmap != null) { wax.normalMap = picture(id, P.nmap, false); wax.normalScale.set(1, -1); }
      if (P.emap != null) wax.emissiveMap = picture(id, P.emap, true);
      const m = new THREE.Mesh(g, wax); m.position.fromArray(P.t); grp.add(m);
    } else {
      const fm = new THREE.MeshBasicMaterial({ map: picture(id, P.map, true), color: new THREE.Color(P.estr, P.estr, P.estr), toneMapped: true });
      const f = new THREE.Group(); f.position.fromArray(P.t);
      f.add(new THREE.Mesh(g, fm));
      const h = (P.height || 0.03) * 8, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 }));
      s.scale.set(h, h, 1); s.position.y = (P.height || 0.03) * 0.55; s.renderOrder = 3; f.add(s);
      flames.push({ f, s, seed: i * 1.7 + Math.random() * 6 });
      grp.add(f);
    }
  });
  grp.scale.setScalar(o.k || 1);
  grp.userData = { tris, flames, wax, lit: o.lit !== false, seen: false };
  setLit(grp, o.lit !== false);
  live.add(grp);
  return grp;
}
export function setLit(grp, on) {
  const U = grp.userData; U.lit = on;
  for (const F of U.flames) F.f.visible = on;
  if (U.wax) U.wax.emissiveIntensity = on ? GLOW : 0.04;
}
// every frame: the flames flicker (0.9 to 1.1) and the wax's glow swings about 10% with them
export function tickCandles(t) {
  for (const g of live) {
    const U = g.userData;
    if (!g.parent) { if (U.seen) live.delete(g); continue; }
    U.seen = true; if (!U.lit || !g.visible) continue;
    let sum = 0;
    for (const F of U.flames) { const v = 1 + 0.1 * Math.sin(t * 9.3 + F.seed) * Math.sin(t * 5.1 + F.seed * 2.3); F.f.scale.set(1, v, 1); F.s.material.opacity = 0.6 + 0.3 * v; sum += v; }
    if (U.wax && U.flames.length) U.wax.emissiveIntensity = GLOW * (1 + (sum / U.flames.length - 1));
  }
}
export const CANDLE_MODELS = Object.keys(PACKED);
