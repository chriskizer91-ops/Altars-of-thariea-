// bump pictures slimmed (tools/models/slim_pictures.py)
// The old paved causeway (Dec 22, 2026): the Stormwall's to its lighthouse, and the Heartisle's drowned one, in one set of stones
// (made by tools/models/places/causeway.py: five whole lengths and a broken end, one picture for all; and the fallen blocks). Nothing here
// changes where anybody walks: the slabs lie on the ground's own level (1 to 4 cm over it), and nothing is solid.
//   const R = new PavedRoad({ water, tint, wide, seed })     tint: the stone's colour in this land; wide: how much wider (and longer) a stone is than the Stormwall's
//   R.run(ax, az, bx, bz, y, { from: 'broken', to: 'broken' })   a stretch from a to b whose flat stands at y; a broken end where the road was washed away
//   R.block(kind, x, y, z, [turn, lean, roll], size)         a fallen stone: 0 slab, 1 slab broken across, 2 kerb stone, 3 squared block, 4 lump of the core
//   scene.add(R.done()); R.update(cam)                       joined into a few pieces (one draw each), near and far by distance
import * as THREE from 'three';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import ROAD from './causeway_road.js';
import BLOCKS from './causeway_blocks.baked.js';
const { sin, cos, hypot, atan2, max, min, round, PI } = Math, LEN = ROAD.meta.length;
const LENGTHS = ROAD.lengths.map(l => ({ meta: ROAD.meta, near: l.near, far: l.far }));
export function roadMaterial(D, { tint = [1, 1, 1], water = -1e3, moss = 0 }) {
  const m = bakedMaterial(D).clone(); m.uniforms = { ...bakedMaterial(D).uniforms, uTint: { value: new THREE.Vector4(...tint, moss) }, uSea: { value: water } };
  const put = (a, b) => { if (m.fragmentShader.split(a).length !== 2) throw new Error('causeway: the baked material changed: ' + a); m.fragmentShader = m.fragmentShader.replace(a, () => b); };
  put('varying vec3 vN; varying vec3 vW;', 'uniform vec4 uTint; uniform float uSea; varying vec3 vN; varying vec3 vW;');
  // the land's own stone colour; slow light and dark along the road; what the sea wets is dark; a little moss where a land has it
  put('vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2));', `vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2))*uTint.rgb; { float q=vnoise(vW.xz*0.55), q2=vnoise(vW.xz*2.7+9.); c*=0.80+0.40*q; float wet=smoothstep(0.42,0.06,vW.y-uSea+(q2-0.5)*0.22); c*=1.-0.5*wet;
          float gm=uTint.w*smoothstep(0.52,0.78,vnoise(vW.xz*1.3+3.)*0.6+q2*0.4)*smoothstep(0.3,0.9,normalize(vN).y); c=mix(c,vec3(0.062,0.080,0.028)*(0.7+0.9*q2),gm); }`);
  put('gl_FragColor=vec4(fogIt(col,vW),1.);', 'col+=c*0.10; gl_FragColor=vec4(fogIt(col,vW),1.);');
  m.userData = { ...bakedMaterial(D).userData }; m.polygonOffset = true; m.polygonOffsetFactor = -1.5; m.polygonOffsetUnits = -6; return m;      // (drawn a hair nearer: the ground lies a few millimetres under the joints)
}
// the fallen stones, cut apart by their place in the file (one every three metres)
let CUT = null;
function cut() {
  if (CUT) return CUT; CUT = [0, 1].map(l => { const g = bakedGeometry(BLOCKS, l), P = g.attributes.position.array, N = g.attributes.normal.array, V = g.attributes.uv.array, I = g.index.array, out = [];
    for (let t = 0; t < I.length; t += 3) { const k = max(0, round((P[I[t] * 3] + P[I[t + 1] * 3] + P[I[t + 2] * 3]) / 9)), o = out[k] ||= { ix: new Map(), P: [], N: [], U: [], I: [] };
      for (let q = 0; q < 3; q++) { const v = I[t + q]; let n = o.ix.get(v); if (n == null) { o.ix.set(v, n = o.ix.size); o.P.push(P[v * 3] - 3 * k, P[v * 3 + 1], P[v * 3 + 2]); o.N.push(N[v * 3] / 127, N[v * 3 + 1] / 127, N[v * 3 + 2] / 127); o.U.push(V[v * 2], V[v * 2 + 1]); } o.I.push(n); } }
    return out; }); return CUT; }
class Pile { constructor() { this.P = []; this.N = []; this.U = []; this.I = []; this.n = 0; }
  add(P, N, U, I, M, NM, k = 1) { const v = new THREE.Vector3(); for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(M); this.P.push(v.x, v.y, v.z); v.set(N[i] * k, N[i + 1] * k, N[i + 2] * k).applyMatrix3(NM).normalize(); this.N.push(v.x || 0, v.y || 0, v.z || 0); } for (let i = 0; i < U.length; i++) this.U.push(U[i]); for (let i = 0; i < I.length; i++) this.I.push(I[i] + this.n); this.n += P.length / 3; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.N, x => round(x * 127)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(this.U), 2, true)); g.setIndex(this.n < 65536 ? new THREE.BufferAttribute(new Uint16Array(this.I), 1) : new THREE.BufferAttribute(new Uint32Array(this.I), 1)); g.computeBoundingSphere(); return g; } }
export class PavedRoad {
  constructor(o = {}) { this.o = o; this.wide = o.wide || 1; this.seed = o.seed || 1; this.chunks = new Map(); this.chunkL = o.chunk || 24; this.farD = o.farD || 42; this.runs = 0; this.grp = new THREE.Group(); this.grp.name = 'the paved causeway'; this.k = 0; this.pieces = 0; this.blocks = 0; }
  rnd() { this.seed = (this.seed * 16807 + 11) % 2147483647; return (this.seed & 0xffff) / 65536; }
  chunk(x, z) { const s = this.chunkL, key = Math.floor(x / s) + ',' + Math.floor(z / s); let c = this.chunks.get(key); if (!c) this.chunks.set(key, c = { ox: (Math.floor(x / s) + .5) * s, oz: (Math.floor(z / s) + .5) * s, road: [new Pile(), new Pile()], blocks: [new Pile(), new Pile()] }); return c; }
  run(ax, az, bx, bz, y, e = {}) {
    const D = hypot(bx - ax, bz - az), n = max(1, round(D / (LEN * this.wide))), sl = D / n / LEN, yaw = atan2(bx - ax, bz - az), E = new THREE.Euler(0, 0, 0, 'YXZ'); let last = -1;
    for (let i = 0; i < n; i++) {
      const broke = (i === 0 && e.from === 'broken') ? -1 : (i === n - 1 && e.to === 'broken') ? 1 : 0; let k = Math.floor(this.rnd() * 5); if (k === last) k = (k + 1) % 5; last = k; if (broke) k = 5;
      const back = broke ? broke < 0 : this.rnd() < .5, t = (i + (back ? 1 : 0)) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, c = this.chunk(ax + (bx - ax) * (i + .5) / n, az + (bz - az) * (i + .5) / n), M = new THREE.Matrix4().compose(new THREE.Vector3(x - c.ox, y, z - c.oz), new THREE.Quaternion().setFromEuler(E.set(0, yaw + (back ? PI : 0), 0)), new THREE.Vector3(this.wide, 1, sl)), NM = new THREE.Matrix3().getNormalMatrix(M);
      for (const l of [0, 1]) { const g = bakedGeometry(LENGTHS[k], l), a = g.attributes; c.road[l].add(a.position.array, a.normal.array, a.uv.array, g.index.array, M, NM, 1 / 127); } this.pieces++;
    } return this; }
  block(k, x, y, z, r, s = 1) { const c = this.chunk(x, z), M = new THREE.Matrix4().compose(new THREE.Vector3(x - c.ox, y, z - c.oz), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[1], r[0], r[2], 'YXZ')), new THREE.Vector3(s, s, s)), NM = new THREE.Matrix3().getNormalMatrix(M); for (const l of [0, 1]) { const b = cut()[l][k]; c.blocks[l].add(b.P, b.N, b.U, b.I, M, NM); } this.blocks++; return this; }
  done() { const mr = roadMaterial(ROAD, this.o), mb = roadMaterial(BLOCKS, this.o); this.parts = []; this.tris = [0, 0];
    for (const c of this.chunks.values()) { const p = { x: c.ox, z: c.oz, m: [[], []] }; for (const [set, mat] of [[c.road, mr], [c.blocks, mb]]) for (const l of [0, 1]) { if (!set[l].n) continue; const g = set[l].geo(), m = new THREE.Mesh(g, mat); m.position.set(c.ox, 0, c.oz); m.visible = l === 0; m.updateMatrixWorld(); m.matrixAutoUpdate = false; this.grp.add(m); p.m[l].push(m); this.tris[l] += set[l].I.length / 3; } this.parts.push(p); }
    this.chunks.clear(); return this.grp; }
  update(cam, off = false) { this.grp.visible = !off; if (off) return; for (const p of this.parts) { const far = hypot(cam.x - p.x, cam.z - p.z) > this.farD + this.chunkL * .6; if (far !== p.far) { p.far = far; for (const m of p.m[0]) m.visible = !far; for (const m of p.m[1]) m.visible = far; } } }
}
// what the sea left in a break of the road: blocks tumbled at its two sides, some standing out of the water, and slabs lying flat in the middle where she wades
export function fallen(R, { x, z, yaw, half, w, y, ground, seed = 5, n = 30 }) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ux = sin(yaw), uz = cos(yaw), put = (k, al, ac, up, r, sz) => { const px = x + ux * al + uz * ac, pz = z + uz * al - ux * ac; R.block(k, px, ground(px, pz) + up, pz, r, sz); };
  for (let i = 0; i < 7; i++) put(i % 2, (rnd() - .5) * 1.7 * half, (rnd() - .5) * 2.2, -.045, [rnd() * 6.28, (rnd() - .5) * .16, (rnd() - .5) * .16], .9 + .3 * rnd());
  for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, al = (rnd() * 2 - 1) * half * 1.05, ac = sd * (w * .26 + rnd() * w * .36), k = [2, 3, 4, 0, 1, 2, 3][Math.floor(rnd() * 7)], pile = 1 - Math.abs(Math.abs(ac) / (w * .42) - 1); put(k, al, ac, -.02 + pile * .34 * rnd(), [rnd() * 6.28, (rnd() - .5) * .8, (rnd() - .5) * .8], .75 + .4 * rnd()); }
  for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1, e = i % 3 ? (i % 4 < 2 ? 1 : -1) : 0, al = e * half * (.45 + .3 * rnd()) + (rnd() - .5) * .8, ac = sd * (w * .27 + rnd() * w * .2), px = x + ux * al + uz * ac, pz = z + uz * al - ux * ac; R.block([3, 2, 0, 4][Math.floor(rnd() * 4)], px, max(ground(px, pz) + .1, R.o.water - .13 + .16 * rnd()), pz, [rnd() * 6.28, (rnd() - .5) * .7, (rnd() - .5) * .7], .9 + .35 * rnd()); }      // some that break the water
  for (const e of [-1, 1]) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const al = e * (half + .1 + i * .2 + rnd() * .2), ac = sd * (w / 2 + .05 + (i % 3) * .34 + rnd() * .2), px = x + ux * al + uz * ac, pz = z + uz * al - ux * ac; R.block([4, 3, 4, 2][i % 4], px, ground(px, pz) + .04 + .1 * rnd(), pz, [rnd() * 6.28, (rnd() - .5) * .8, (rnd() - .5) * .8], .75 + .35 * rnd()); }      // and what lies where the pitched sides end
  return R;
}
// steps up a steep bank along the way she walks it: worn stones let into the slope, their tops at the ground's own height
export function steps(R, { x, z, yaw, from, to, rise = .28, wide = 3, ground }) {
  const ux = sin(yaw), uz = cos(yaw), h = t => ground(x + ux * t, z + uz * t); let y = h(from), i = 0;
  for (let t = from; t < to; t += .06) if (h(t) >= y + rise && h(t + .45) > h(t) + .2) { y = h(t); i++; for (let k = 0; k < wide; k++) { const o = (k - (wide - 1) / 2) * 1.06 + (i % 2 ? .12 : -.12), a = R.rnd(); R.block(2, x + ux * t + uz * o, h(t) - .19 + .02 * a, z + uz * t - ux * o, [yaw + (a - .5) * .09, (a - .5) * .05, (a - .5) * .06], 1.02 + .06 * a); } }
  return R;
}
