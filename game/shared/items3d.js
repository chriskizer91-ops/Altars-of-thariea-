// Altars of Thariea (Home Isle, step 3, Dec 9, 2026): Christopher's item models (assets/3d/items-01-17), as the page
// carries them: packed by tools/home-isle/slim_items.py (every point kept, in fewer bytes; the two pictures at 512 px),
// made back into a three.js mesh here. Each model is made once and shared by every altar it stands on.
//   itemMesh(id) -> a THREE.Mesh, or null if the page does not carry that model
import * as THREE from 'three';
import PACKED from './items_home.js';

const cache = new Map();
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
function picture(b64, srgb) {
  const t = new THREE.Texture(), im = new Image();
  im.onload = () => { t.image = im; t.needsUpdate = true; };
  im.src = 'data:image/jpeg;base64,' + b64;
  t.flipY = false;                                   // glTF's pictures: their first row is the top
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  return t;
}
function make(id) {
  const P = PACKED[id]; if (!P) return null;
  const n = P.count, q = new Uint16Array(bytes(P.pos).buffer), nr = new Int8Array(bytes(P.nrm).buffer), uq = new Uint16Array(bytes(P.uv).buffer);
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { pos[i * 3 + k] = P.lo[k] + q[i * 3 + k] / 65535 * (P.hi[k] - P.lo[k]); nrm[i * 3 + k] = nr[i * 3 + k] / 127; }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) uv[i * 2 + k] = P.tlo[k] + uq[i * 2 + k] / 65535 * (P.thi[k] - P.tlo[k]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const ib = bytes(P.idx); g.setIndex(new THREE.BufferAttribute(P.big ? new Uint32Array(ib.buffer) : new Uint16Array(ib.buffer), 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.color[0], P.color[1], P.color[2]), roughness: P.rough, metalness: P.metal, side: P.double ? THREE.DoubleSide : THREE.FrontSide });
  if (P.map) m.map = picture(P.map, true);
  if (P.nmap) { m.normalMap = picture(P.nmap, false); m.normalScale.set(P.nscale, P.nscale); }
  return { g, m, tris: P.tris, name: P.name };
}
export function itemMesh(id) {
  if (!cache.has(id)) cache.set(id, make(id));
  const c = cache.get(id); if (!c) return null;
  const mesh = new THREE.Mesh(c.g, c.m); mesh.userData.tris = c.tris; mesh.name = c.name;
  return mesh;
}
export const ITEM_MODELS = Object.keys(PACKED);
