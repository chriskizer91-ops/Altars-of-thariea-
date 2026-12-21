// The ten epic altars as the lands' great altars (Altars of Thariea, Dec 21, 2026; Christopher: "Those altars absolutely
// have to go into the game"). epic/ holds his ten altars as they were made in the Ruin Kit repo from his reference
// pictures: baked/<key>.js the stone (a carved model of many millions of triangles baked onto a light one), altars/<key>.js
// its colours, what stands on and round it (dress), and GAME: where the altar pieces, the candles, the dark holders and the
// witches go. epicGreat() hands back the same kind of object as Eleven Altars' greatAltar (altars2/models.js), so each
// land's *_marks.js and *_growth.js use it in the old arch's place; greatSlots, greatSpots, greatHolders, greatView,
// greatStand and greatSolids turn GAME into spots in the game's own metres.
import * as THREE from 'three';
import { kitMaterials, pieceGeometry, pieceInstance, animateSpins } from 'ea/altars.js';
import { stoneGeometry, stoneMaterial, stoneTextures } from 'ea/altars2/stone.js';

const { sin, cos, min, max, hypot, atan2, abs, floor, PI } = Math, DEG = PI / 180;
const triCount = g => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0);
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NL = 8;      // the altar's own lights, at most

// ---------------------------------------------------------------- the candles' light, on the altar itself
// The lands take every extra light away for speed, so the altar's candle light is worked out in its own materials only: up
// to eight glows (its bunches of flames, and the glows its picture shows), in its own metres, as a three.js point light has it.
function glows(L, flames) {
  const c = L.candle || {}, cell = c.cell ?? 1.2, cells = new Map(), out = [];
  for (const p of flames) { const k = p.map(v => Math.round(v / cell)).join(), q = cells.get(k) || { x: 0, y: 0, z: 0, n: 0 }; q.x += p[0]; q.y += p[1]; q.z += p[2]; q.n++; cells.set(k, q); }
  for (const s of (L.lights || [])) out.push({ p: s.p, c: s.c, i: s.i ?? 1, d: s.d ?? 6, flick: s.flick ?? 0.05 });
  for (const q of [...cells.values()].sort((a, b) => b.n - a.n).slice(0, c.n ?? 4)) out.push({ p: [q.x / q.n, q.y / q.n + 0.15, q.z / q.n], c: c.color || '#ffc6e0', i: (c.k ?? 0.6) * min(4, 1.1 + q.n * 0.45), d: c.dist ?? 6, flick: 0.08 });
  return out.sort((a, b) => b.i * b.d - a.i * a.d).slice(0, NL);
}
function lightUp(m, U) {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = function (sh, r) {
    before.call(this, sh, r); Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform mat4 uEB; uniform vec4 uEL[' + NL + ']; uniform vec3 uEC[' + NL + ']; uniform float uELit, uEK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      if (uELit > 0.004) { vec3 eN = normalize(normal), eS = vec3(0.0);
        for (int i = 0; i < ${NL}; i++) { if (uEL[i].w <= 0.0) continue;
          vec3 eD = (viewMatrix * uEB * vec4(uEL[i].xyz, 1.0)).xyz + vViewPosition; float eR = length(eD) * uEK; if (eR > uEL[i].w) continue;
          float eF = 1.0 - pow(eR / uEL[i].w, 4.0); eS += uEC[i] * (max(0.0, dot(eN, normalize(eD))) * 0.88 + 0.12) * eF * eF / max(0.3, pow(eR, 1.6)); }
        outgoingLight += diffuseColor.rgb * eS * uELit * 0.3183; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key + 'Epic1';
}
// candle flames burn warm, as in his pictures (Eleven Altars' own are lilac at the edge); an altar can still turn its own
// another colour (the Frostcrown Oracle's blue: its animate)
function warmFlame(m) { m.fragmentShader = m.fragmentShader.replace(/core=vec3\([^)]*\)/, 'core=vec3(1.,0.86,0.5)').replace(/edge=vec3\([^)]*\)/, 'edge=vec3(1.,0.42,0.08)').replace('c*2.6', 'c*2.0'); }

// ---------------------------------------------------------------- the ground under what stands round it
// what lies past the levelled ring follows the land: each point moves up or down by as much as the ground there does
function drapeGeo(g, dy) {
  if (!g) return; const p = g.attributes.position, b = g.attributes.base, c = g.attributes.ctr;
  for (let i = 0; i < p.count; i++) { const at = b || c, k = dy((at || p).getX(i), (at || p).getZ(i)); if (k) { p.setY(i, p.getY(i) + k); if (b) b.setY(i, b.getY(i) + k); if (c) c.setY(i, c.getY(i) + k); } }
  g.computeBoundingSphere(); g.computeBoundingBox();
}
function pool(R, dy, colour) {      // the warm light the lit altar throws on the ground round it: a soft disc that brightens what lies under it
  const g = new THREE.CircleGeometry(R, 48, 0, PI * 2), rings = 12, seg = 48, P = [], C = [], I = [], col = new THREE.Color(colour);
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) { const q = r / rings * R, a = s / seg * PI * 2, x = sin(a) * q, z = cos(a) * q, k = Math.pow(1 - r / rings, 1.7); P.push(x, dy(x, z) + 0.03, z); C.push(col.r * k, col.g * k, col.b * k); }
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) { const a = r * (seg + 1) + s, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g.setIndex(I); return g;
}

// region: the land's name in Eleven Altars' tables. B: the baked stone. D: its altars/<key>.js. lit: { value } 0..1. mats: the
// land's own materials, kept for the pieces and candles the witches set on it. o.ground(x, z): how much higher or lower the
// land is there than the altar's foot, in the game's metres, in the altar's own turned axes. o.omit: parts left out here.
export function epicGreat({ region, B, D, lit = { value: 0 }, mats, ground = null, omit = [], flat = null }) {
  const L = D.LOOK, GAME = D.GAME, s = GAME.scale, own = kitMaterials(lit), meta = B.meta.META || {};
  const grp = new THREE.Group(); grp.name = 'great altar · ' + L.name;
  const body = new THREE.Group(); body.scale.setScalar(s); grp.add(body);
  const only = omit.length ? { has: n => !omit.includes(n) } : null;
  const stone = new THREE.Mesh(stoneGeometry(B, 'main'), stoneMaterial(B, L.pals || L.pal, { lit, glowGain: L.glowGain ?? 0.9, self: L.self ?? 0.22, wet: L.wet ?? 0 }));
  stone.castShadow = stone.receiveShadow = true; body.add(stone);
  const G = pieceGeometry(A => D.dress(A, meta, B), L.seed || 7, {}, only);
  const r0 = flat ?? GAME.flat ?? 4.7 / s, dy = ground ? (x, z) => { const r = hypot(x, z); return r <= r0 ? 0 : ground(x * s, z * s) / s * smooth(r0, r0 + 0.8, r); } : () => 0;
  if (ground) for (const k of ['solid', 'thin', 'flames', 'smoke', 'galaxy', 'painted']) drapeGeo(G[k], dy);
  // plain stone drums under it, where a land needs its foot to reach further down (GAME.skirt: [r, from, to])
  for (const [r, y0, y1] of GAME.skirt || []) { const g = new THREE.CylinderGeometry(r, r + 0.06, y1 - y0, 40), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: GAME.skirtC || '#4a4654', roughness: 0.9 })); m.position.y = (y0 + y1) / 2; m.receiveShadow = true; body.add(m); }
  // its lights
  const list = glows(L, G.lights), U = { uEB: { value: body.matrixWorld }, uEK: { value: 1 / s }, uELit: lit,
    uEL: { value: Array.from({ length: NL }, (_, i) => (list[i] ? new THREE.Vector4(...list[i].p, list[i].d) : new THREE.Vector4(0, 0, 0, 0))) },
    uEC: { value: Array.from({ length: NL }, (_, i) => (list[i] ? new THREE.Color(list[i].c).multiplyScalar(list[i].i) : new THREE.Color(0, 0, 0))) } };
  const base = list.map((l, i) => U.uEC.value[i].clone());
  for (const m of [stone.material, own.solid, own.thin]) lightUp(m, U);
  warmFlame(own.flame);
  const inst = pieceInstance(G, own); body.add(inst.grp);
  let glow = null; const pc = GAME.pool || { c: (L.candle || {}).color || '#ffb060', r: 6, k: 1.6 };
  if (pc.k) { glow = new THREE.Mesh(pool(pc.r, dy, pc.c), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    glow.renderOrder = -1; body.add(glow); }
  const tris = triCount(stone.geometry) + G.tris, sU = stone.material.userData.U, gain = L.glowGain ?? 0.9;
  let pulse = 0, pulseLen = 1;
  const api = {
    kind: 'great', region, epic: true, name: L.name, look: L, game: GAME, scale: s, grp, body, lit, mats: mats || own, own, stone, props: { G, inst, grp: inst.grp }, meta, tris, lights: list,
    top: { y: GAME.top.y * s, r: GAME.top.r * s }, floor: { y: GAME.floor.y * s, r: GAME.floor.r * s }, surfaces: [stone, ...inst.surfaces], ready: stoneTextures(B).ready,
    rest() { pulse = pulseLen = 3; }, milestone() { pulse = pulseLen = 7; },
    update(dt, t) {
      pulse = max(0, pulse - dt); const k = pulse > 0 ? sin((1 - pulse / pulseLen) * PI) : 0, v = lit.value;
      sU.uGlowGain.value = gain * (1 + k * (pulseLen > 5 ? 3 : 1.6));
      own.skull.userData.glow.value = 0.3 + v * 2.2; own.painted.emissiveIntensity = 0.16 + 0.5 * v;
      for (let i = 0; i < list.length; i++) U.uEC.value[i].copy(base[i]).multiplyScalar(1 + list[i].flick * (sin(t * 9 + i * 2) + 0.6 * sin(t * 17 + i)) + k * 0.8);
      if (glow) { glow.material.color.setScalar(v * pc.k * (0.95 + 0.05 * sin(t * 8)) + k * 1.2); glow.visible = v > 0.01 || k > 0; }
      animateSpins(inst.spins, dt, v); if (D.animate) D.animate(api, dt, t);
    },
  };
  return api;
}

// ---------------------------------------------------------------- GAME, in the game's metres (the altar's own turned axes)
// n altar pieces on its working rows: the front row first, a hand apart, then the rows behind
const rowPts = r => (r.r != null ? { len: abs(r.to - r.from) * DEG * r.r, at: u => { const a = (r.from + (r.to - r.from) * u) * DEG; return [sin(a) * r.r, r.y, cos(a) * r.r]; } }
  : { len: hypot(r.x1 - r.x0, r.z1 - r.z0), at: u => [r.x0 + (r.x1 - r.x0) * u, r.y0 != null ? r.y0 + (r.y1 - r.y0) * u : r.y, r.z0 + (r.z1 - r.z0) * u] });
export function greatSlots(model, n, gap = 0.27) {
  const s = model.scale, rows = model.game.pieces.map(r => { const q = rowPts(r); return { ...q, w: q.len * s, cap: floor(q.len * s / gap + 0.001) + 1 }; });
  const room = rows.reduce((t, r) => t + r.cap, 0), out = []; let left = n;
  rows.forEach((r, i) => { if (left <= 0) return; let k = min(left, r.cap); if (n > room) k = i === rows.length - 1 ? left : min(left, Math.ceil(n * r.cap / room)); left -= k;
    const step = k > 1 ? min(r.w / (k - 1), 0.36) / r.w : 0;
    for (let j = 0; j < k; j++) { const p = r.at(0.5 + (j - (k - 1) / 2) * step); out.push({ x: p[0] * s, y: p[1] * s + 0.004, z: p[2] * s }); } });
  return out;
}
// the eight candle spots round it, each nearest the way it lies at a camp altar (deg: that ring's degrees)
export function greatSpots(model, deg) {
  const s = model.scale, C = model.game.candles;
  if (!Array.isArray(C)) return deg.map(d => ({ x: sin(d * DEG) * C.r * s, z: cos(d * DEG) * C.r * s, y: C.y * s }));
  const left = C.map(p => ({ x: p[0] * s, y: p[1] * s, z: p[2] * s, a: atan2(p[0], p[2]) / DEG })), off = (a, b) => abs(((a - b) % 360 + 540) % 360 - 180);
  return deg.map(d => { let b = 0; left.forEach((q, i) => { if (off(q.a, d) < off(left[b].a, d)) b = i; }); return left.splice(b, 1)[0]; });
}
// n dark candle holders along its arcs, shared out by their length
export function greatHolders(model, n) {
  const s = model.scale, H = model.game.holders, len = H.map(h => abs(h.to - h.from) * h.r), all = len.reduce((a, b) => a + b, 0), out = [];
  const ks = len.map(l => floor(n * l / all)); let rest = n - ks.reduce((a, b) => a + b, 0);
  len.map((l, i) => [n * l / all - floor(n * l / all), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, rest).forEach(([, i]) => ks[i]++);
  H.forEach((h, i) => { for (let j = 0; j < ks[i]; j++) { const a = (ks[i] > 1 ? h.from + (h.to - h.from) * j / (ks[i] - 1) : (h.from + h.to) / 2) * DEG; out.push({ x: sin(a) * h.r * s, y: h.y * s, z: cos(a) * h.r * s, a }); } });
  return out;
}
export function greatView(model, tall) { const v = model.game.view, s = model.scale, k = p => p.map(q => q * s); return { pos: k(tall ? v.tallPos : v.pos), target: k(tall ? v.tallTarget : v.target) }; }
export function greatStand(model, i) { const p = model.game.stand[i]; return { x: p[0] * model.scale, z: p[1] * model.scale }; }
// its solid shapes, handed to the land's Solids (drums and boxes, as GAME.solids lists them); x, y, z, rot: where it stands
export function greatSolids(solids, model, x, y, z, rot) {
  const s = model.scale, M = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z).scale(new THREE.Vector3(s, s, s));
  for (const q of model.game.solids) { let g;
    if (q.cone) { const [cx, cz, rt, rb, y0, y1] = q.cone; g = new THREE.CylinderGeometry(rt, rb, y1 - y0, 40); g.translate(cx, (y0 + y1) / 2, cz); }      // a slope she can walk up
    else if (q.cyl) { const [cx, cz, r, y0, y1] = q.cyl; g = new THREE.CylinderGeometry(r, r, y1 - y0, max(8, min(28, Math.round(r * 12)))); g.translate(cx, (y0 + y1) / 2, cz); }
    else { const [bx, bz, w, d, y0, y1, a = 0] = q.box; g = new THREE.BoxGeometry(w, y1 - y0, d); g.rotateY(a * DEG); g.translate(bx, (y0 + y1) / 2, bz); }
    solids.add(g.applyMatrix4(M)); }
}
// the ground under what stands round it, for epicGreat's `ground`: how far the land there is above or below its foot
export const groundUnder = (W, x, y, z, rot) => { const c = cos(rot), sn = sin(rot); return (lx, lz) => { const wx = x + lx * c + lz * sn, wz = z - lx * sn + lz * c, wl = W.wlAt ? W.wlAt(wx, wz) : -1e9; return max(W.h(wx, wz), wl > -900 ? wl : -1e9) - y; }; };
