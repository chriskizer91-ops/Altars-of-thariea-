// The Gnaw of the Heartisle (slip heartisle, November 30, 2026): the Gnaw's Cold Heart (Chris's name), the first and
// greatest of them, coiled round the Heartfire's root under Hearthstone Keep and gnawing at it. It wears no stolen
// thing: it is trying to wear the world's own fire. In the manner of common/gnaw.js and common/gnaw5.js (whose small
// private helpers are copied below, as gnaw5.js copies them: the threads, their material and the moth are the same).
// It answers the same calls as every creature: root, play(move), update(dt), setLook(gnaw?), info.
// Fought like the False Moon (Chris, Nov 30): three parts. Its outer coils (blades: me.parts.coils), the spokes that tie
// the coils to its heart (spells: me.parts.spokes), and the cold heart itself (a great ritual: me.parts.heart); each
// part can be cut away on its own: me.cut('coils' | 'spokes' | 'heart').
// Moves: idle (the coils creep round the root, the heart beats slow), gnaw (it bites: the root's fire dims where it bites),
// constrict (the coils draw in; the whole root dims), attack (a coil lashes out), flinch, door (the ending: a door of
// threads opens behind it and it pulls itself through, unwinding off the root), cutloose (the threads fall back into
// the cold; the root's fire blazes up gold).
// Also: the Hearth Swan as Io's spirit (buildHearthSpirit): it carries both witches and heals them while it flies.
// (Remade Dec 22, 2026: the coils a rope of muscle, the heart a true one, its cords wound like a heart's own round a core of ice. Moves, parts and places as they were.)
import * as THREE from 'three';
import { loadBaked, makeBaked, CLOCK } from '../common/runtime.js';
import { rng, knotLines as knot, threadMesh, ember, crystalMat, shardGeometry, together } from '../common/threads.js';
import { ONE } from '../common/gnaw.js';
export const ONE11 = { ...ONE, gnaw: 3.2, constrict: 3.6, door: 6.0, attack: 1.6 };
const triCount = m => m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const env = (t, a, b, c, d) => sst(a, b, t) * (1 - sst(c, d, t));
const { sin, cos, PI, abs, max, min } = Math;

// a pale moth (as gnaw5.js): the light a Gnaw had gnawed, rising toward the moon when it is cut loose
function paleMoth(size = 0.15) {
  size *= 0.4;
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0d0').multiplyScalar(1.1), side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const wing = new THREE.CircleGeometry(size, 12, -PI / 2, PI); wing.scale(1, 0.6, 1); wing.translate(size * 0.05, 0, 0);
  const L = new THREE.Mesh(wing, m), R = new THREE.Mesh(wing, m); R.scale.x = -1; g.add(L, R);
  g.visible = false;
  return { g, set(t, from) { g.visible = t > 0 && t < 1; const k = sst(0, 1, t); g.position.set(from.x + sin(t * 9) * size * 4, from.y + k * size * 90, from.z + cos(t * 7) * size * 4); const f = sin(t * 60) * 0.9; L.rotation.y = f; R.rotation.y = -f; } };
}
function ringFx(color = '#c040ff') {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), m); r.rotation.x = -PI / 2; r.visible = false;
  return { mesh: r, mat: m, set(t, R, y = 0.02) { r.visible = t > 0 && t < 1; r.scale.setScalar(0.05 + t * R); r.position.y = y; m.opacity = (1 - t) * 0.9; } };
}
function shell(e, o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const me = { root, body, key: e.key, move: 'idle', t: 0, cursed: true, U: [], moth: paleMoth(o.moth || 0.12), ring: ringFx('#ffd890'), info: {} };
  root.add(me.moth.g, me.ring.mesh);
  me.play = m => { me.move = m; me.t = 0; if (m === 'cutloose') me.setLook(true, true); };
  me.setLook = (c, keepMove) => { me.cursed = c; for (const U of me.U) { U.uFade.value = c ? 0 : 1; U.uCut.value = 0; } if (me.look) me.look(c); if (!keepMove && !c) me.move = 'idle'; };
  me.oneShot = () => ONE11[me.move];
  me.tick = (dt) => { me.t += dt; const d = ONE11[me.move]; if (d && me.t > d) { if (me.move === 'cutloose' || me.move === 'door') { me.setLook(false); me.move = 'idle'; me.t = 0; return 'cutloose'; } me.move = 'idle'; me.t = 0; } return null; };
  return me;
}

// ------------------------------------------------------------------ the Gnaw's Cold Heart
export async function buildColdHeart(e, o = {}) {
  const me = shell(e, { ...o, moth: 0.6 });
  const RS = e.rootScale || 3.0;                                   // the Heartfire's root, at the size it stands under the keep
  const data = (await import('./heartroot.data.js')).default, B = await loadBaked(data, o.small), rootP = makeBaked(B, { glow: '#ff9a3a' });
  rootP.root.scale.setScalar(RS); me.body.add(rootP.root); rootP.U.uCurse.value = 0;
  const H = 4.6 * RS, axis = y => V3(0.15 * RS * sin(y * 0.11), y, 0.1 * RS * cos(y * 0.13));   // the root's own line, roughly
  // the coils: one great body of threads wound three times round the root, like a serpent: thin at its tail (down at the
  // root's foot, where it dives into the ground), swelling as it climbs, its head (the jaws) clamped on the root up under
  // the rock. Seven strands twisted round each other make the body, and a few loose strands hang off it.
  const R0 = 1.15 * RS, turns = 3.1, y0 = 0.35 * RS, y1 = H - 1.3 * RS;
  const spine = u => { const y = y0 + u * (y1 - y0), a = u * turns * PI * 2 + 0.4, r = R0 * (1.08 + 0.22 * sin(u * PI)) + 0.08 * RS * sin(u * 13); return { c: axis(y).add(V3(cos(a) * r, 0, sin(a) * r)), n: V3(cos(a), 0, sin(a)), a }; };
  const girth = u => RS * (0.07 + 0.27 * sst(0, 0.8, u)) * (1 - 0.45 * sst(0.93, 1, u));
  const coils = [], G = u => girth(u) / RS;
  // the body of it: one dark core, eight muscles twisted round it, each swelling and thinning along its length, and thin sinews that bind them the other way
  { const pts = []; for (let i = 0; i <= 160; i++) pts.push(spine(i / 160).c); coils.push({ pts, r0: RS, r1: RS, girth: t => G(t) * 0.70, taper: false, seed: 0.1, seg: 330, rad: 9, fib: 0, fuzz: false, heat: 0.10 }); }
  for (let j = 0; j < 8; j++) { const pts = [], ph = j / 8 * PI * 2, NN = 200;
    for (let i = 0; i <= NN; i++) { const u = i / NN, S = spine(u), b = girth(u) * (0.80 + 0.06 * sin(u * 31 + j * 2)), tw = ph + u * 40; pts.push(S.c.clone().addScaledVector(S.n, cos(tw) * b).add(V3(0, sin(tw) * b, 0))); }
    coils.push({ pts, r0: RS, r1: RS, girth: t => G(t) * (0.24 + 0.17 * sin(t * 47 + j * 2.4) ** 2), taper: false, seed: 0.13 + j * 0.13, seg: 300, rad: 5, fib: 0, fuzz: j % 2 === 0, heat: t => 0.06 + 0.30 * sst(0.55, 1, t) }); }
  for (let j = 0; j < 3; j++) { const pts = [], NN = 220; for (let i = 0; i <= NN; i++) { const u = i / NN, S = spine(u), b = girth(u) * (1.16 + 0.06 * sin(u * 60 + j)), tw = j * 2.1 - u * 62; pts.push(S.c.clone().addScaledVector(S.n, cos(tw) * b).add(V3(0, sin(tw) * b, 0))); } coils.push({ pts, r0: 0.022 * RS, r1: 0.034 * RS, taper: false, seed: 0.7 + j * 0.2, seg: 300, rad: 4, fib: 1, fuzz: false, heat: 0.34 }); }
  const rl = rng(41);
  for (let j = 0; j < 11; j++) { const u = 0.15 + 0.8 * rl(), S = spine(u), L = (0.6 + 1.2 * rl()) * RS, p0 = S.c.clone().addScaledVector(S.n, girth(u) * 0.8), pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(p0.clone().addScaledVector(S.n, 0.35 * RS * t).add(V3(0.15 * RS * sin(t * 5 + j), -L * t * t, 0.15 * RS * cos(t * 4 + j)))); }
    coils.push({ pts, r0: 0.036 * RS, r1: 0.012 * RS, seed: 0.6 + j * 0.07, seg: 26, heat: [0.3, 0.02], fib: 1, rad: 5 }); }
  const Co = threadMesh(coils, { hot: 1.05, wobble: 0.05, pulse: 1.6 }); me.body.add(Co.mesh); me.U.push(Co.U);
  // its jaws: two knots at the head of the coil, clamped on the root where it is gnawed
  const head = spine(1), jawAt = head.c.clone().addScaledVector(head.n, -0.25 * RS), jaws = new THREE.Group(); jaws.position.copy(jawAt); me.body.add(jaws);
  const jl = [...knot(0.5 * RS, 8, 0.05 * RS, 201, [1, 0.6, 1.3]), ...knot(0.32 * RS, 5, 0.04 * RS, 202, [1.4, 0.5, 0.9])];
  for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2, q = V3(0, sin(a), cos(a)), inn = head.n.clone().multiplyScalar(-1); jl.push({ pts: [q.clone().multiplyScalar(0.34 * RS).addScaledVector(inn, -0.05 * RS), q.clone().multiplyScalar(0.52 * RS).addScaledVector(inn, 0.22 * RS), q.clone().multiplyScalar(0.34 * RS).addScaledVector(inn, 0.46 * RS), q.clone().multiplyScalar(0.10 * RS).addScaledVector(inn, 0.56 * RS)], r0: 0.062 * RS, r1: 0.03 * RS, seed: 0.4 + k * 0.1, seg: 18, heat: [0.05, 0.5], fib: 1, rad: 6 }); } // its fangs: hooks sunk in the root
  const J = threadMesh(jl, { hot: 1.4, core: [0, 0, 0, 0.32 * RS], coreHot: 1.2, coreCol: '#ff5090', wobble: 0.4 }); jaws.add(J.mesh); me.U.push(J.U);
  // the heart hangs in the coils on the near side, low (where the witches can reach it), the spokes running in to it
  const hd = V3(-0.62, 0, 0.78).normalize(), heartAt = axis(H * 0.36).addScaledVector(hd, R0 * 1.75), spokes = [], rr = rng(77);
  for (let k = 0; k < 16; k++) { const S = spine(0.1 + 0.85 * (k / 15)), p = S.c.clone();
    const mid = p.clone().lerp(heartAt, 0.5).add(V3((rr() - 0.5) * RS, (rr() - 0.5) * RS * 0.6, (rr() - 0.5) * RS)); spokes.push({ pts: [p, mid, heartAt.clone()], r0: 0.045 * RS, r1: 0.03 * RS, seed: 0.3 + k * 0.11, seg: 34, hold: true, fib: 1, rad: 5, heat: t => 0.08 + 0.5 * sst(0.55, 1, t) }); }
  const Sp = threadMesh(spokes, { hot: 1.25, wobble: 0.7, pulse: 1.6 }); me.body.add(Sp.mesh); me.U.push(Sp.U);
  // the heart: cold, not burning. It is a heart: two chambers and a cleft between them, wound top to toe with cords the way a heart's own muscle
  // winds, tight and dark; between them, deep in, a core of old ice with a light in it that beats slowly, and frost on everything
  const heart = new THREE.Group(); heart.position.copy(heartAt); me.body.add(heart);
  const n1 = V3(-0.62, 0.66, 0.42).normalize(), n2 = V3(0.66, 0.62, 0.42).normalize(), nA = V3(0.22, -0.94, 0.26).normalize(), cl = V3(0.86, 0.30, -0.40).normalize();
  const hr = d => 0.50 + 0.15 * max(0, d.dot(n1)) ** 3 + 0.17 * max(0, d.dot(n2)) ** 3 + 0.24 * max(0, d.dot(nA)) ** 4 - 0.075 * Math.exp(-((d.dot(cl) - 0.12) ** 2) / 0.012) * sst(-0.9, 0.1, d.y);
  const wall = (pol, az, out) => { const d = V3(sin(pol) * cos(az), cos(pol), sin(pol) * sin(az)); return d.clone().multiplyScalar((hr(d) + out) * RS); }, hk = [], rh = rng(301);
  for (let k = 0; k < 11; k++) { const pts = [], a0 = k / 11 * PI * 2 + 0.16 * sin(k * 2.3); for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(wall(0.16 + 2.86 * t, a0 + 2.3 * t + 0.10 * sin(t * 9 + k), 0.012 * sin(t * 14 + k * 2))); } hk.push({ pts, r0: 0.086 * RS, r1: 0.086 * RS, girth: t => 0.42 + 0.72 * sin(PI * min(1, max(0, t))) ** 0.7, taper: false, seed: 0.05 + k * 0.17, seg: 38, rad: 6, fib: 1, fuzz: k % 3 === 0, heat: 0.12 }); }
  for (let k = 0; k < 9; k++) { const pts = [], a0 = k / 9 * PI * 2 + 0.3, p0 = 0.35 + 0.5 * rh(), p1 = 1.7 + 1.1 * rh(); for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(wall(p0 + (p1 - p0) * t, a0 - 3.0 * t, 0.075 + 0.012 * sin(t * 21 + k))); } hk.push({ pts, r0: 0.030 * RS, r1: 0.020 * RS, seed: 0.4 + k * 0.13, seg: 32, rad: 5, fib: 1, hold: true, heat: 0.4 }); }
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + 0.5, q = V3(cos(a), 0, sin(a)), p0 = V3(q.x * 0.14, 0.44, q.z * 0.14).multiplyScalar(RS), h = 0.26 + 0.16 * rh(); hk.push({ pts: [p0.clone().multiplyScalar(0.7), p0.clone().add(V3(q.x * 0.04, h, q.z * 0.04).multiplyScalar(RS)), p0.clone().add(V3(q.x * 0.26, h + 0.10, q.z * 0.26).multiplyScalar(RS)), p0.clone().add(V3(q.x * 0.48, h - 0.12, q.z * 0.48).multiplyScalar(RS))], r0: (0.085 - 0.008 * k) * RS, r1: 0.05 * RS, seed: 0.2 + k * 0.19, seg: 24, rad: 7, fib: 2, heat: [0.35, 0.05] }); } // its great vessels, torn off short
  const HK = threadMesh(hk, { hot: 1.25, wobble: 0.02, core: [0, 0, 0, 0.44 * RS], coreHot: 1.7, coreCol: '#6f8cff', pulse: 1.6, ice: 0.8 }); heart.add(HK.mesh); me.U.push(HK.U);
  const iceU = { uTime: CLOCK, uHit: { value: 0 }, uFade: { value: 0 } };
  const cg = new THREE.IcosahedronGeometry(0.33 * RS, 3); { const q = cg.attributes.position, v = V3(), m = 5.1 / RS; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const k = 1 + 0.10 * sin(v.x * m * 1.9 + 1) * sin(v.y * m * 1.6) + 0.07 * sin(v.z * m * 2.7 + v.x * m); q.setXYZ(i, v.x * k, v.y * k * 1.12, v.z * k); } cg.computeVertexNormals(); }
  const core = new THREE.Mesh(cg, crystalMat(iceU, { ice: true, k: 1.35, size: 0.16 * RS, pulse: 1.6, key: 'heart' })); heart.add(core);
  const coreShell = ember(0.215 * RS, { hot: '#e6f0ff', col: '#4a5cff', k: 1.5 }); heart.add(coreShell);
  // old ice grown out between the cords, in clusters
  const ice = new THREE.Group(); heart.add(ice); const ri = rng(303), il = [];
  for (let c = 0; c < 7; c++) { const d0 = V3(ri() - 0.5, ri() - 0.35, ri() - 0.5).normalize(); for (let k = 0; k < 4; k++) { const d = d0.clone().add(V3(ri() - 0.5, ri() - 0.5, ri() - 0.5).multiplyScalar(0.75)).normalize(), L = (k ? 0.22 + 0.25 * ri() : 0.55 + 0.35 * ri()) * RS, m = new THREE.Matrix4().compose(d.clone().multiplyScalar(hr(d) * RS * 0.82 + L * 0.42), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d), V3(L * 0.62, L, L * 0.62)); il.push([shardGeometry(500 + c * 7 + k, 0.13), m]); } }
  ice.add(new THREE.Mesh(together(il), crystalMat(iceU, { ice: true, k: 1.1, size: 0.12 * RS, clear: 0.9, key: 'spikes' })));
  // frost motes drifting off it, and the light: the root's warm fire against the heart's cold
  const N = 160, mg = new THREE.BufferGeometry(), mp = new Float32Array(N * 3); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const x = dc.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); }
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ color: '#b8ccff', map: new THREE.CanvasTexture(dc), size: 0.055 * RS, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); motes.frustumCulled = false; me.body.add(motes);
  const fire = new THREE.PointLight('#ff8a3a', 60, 9 * RS, 1.4); fire.position.set(0, H * 0.45, 0); me.body.add(fire);
  const cold = new THREE.PointLight('#9a8aff', 40, 6 * RS, 1.4); cold.position.copy(heartAt); me.body.add(cold);
  // the door of the ending: a ring of threads standing on edge behind the heart, dark inside, opening only for 'door'
  const door = new THREE.Group(); door.position.copy(heartAt).addScaledVector(hd, 1.9 * RS).add(V3(0, -1.0 * RS, 0)); door.rotation.y = Math.atan2(hd.x, hd.z); me.body.add(door);
  const ringLines = []; for (let s = 0; s < 6; s++) { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = 1.0 * RS + 0.08 * RS * sin(a * 7 + s); if (i < 60) pts.push(V3(cos(a) * r * 0.75, sin(a) * r + 1.0 * RS, 0.03 * RS * sin(a * 5 + s))); } ringLines.push({ pts, r0: 0.05 * RS, r1: 0.05 * RS, seed: 0.5 + s * 0.1, seg: 70, rad: 5, fib: 1, closed: true, taper: false, heat: 0.45 }); }
  for (let s = 0; s < 14; s++) { const a = s / 14 * PI * 2, e = 0.35 + 0.3 * ((s * 0.618) % 1); ringLines.push({ pts: [V3(cos(a) * 0.75, sin(a) + 1, 0), V3(cos(a + 0.2) * 0.60, sin(a + 0.2) * 0.8 + 1, 0.02), V3(cos(a + 0.5) * 0.75 * e, sin(a + 0.5) * e + 1, 0.05)].map(p => p.multiplyScalar(RS)), r0: 0.04 * RS, r1: 0.012 * RS, seed: s * 0.13, seg: 14, rad: 4, fib: 1, fuzz: false, heat: [0.6, 0.05] }); } // threads drawing in to its dark
  const DR = threadMesh(ringLines, { hot: 1.7 }); door.add(DR.mesh); me.U.push(DR.U);
  const voidM = new THREE.Mesh(new THREE.CircleGeometry(0.98 * RS, 48), new THREE.MeshBasicMaterial({ color: '#030106', transparent: true, opacity: 0.95, side: THREE.DoubleSide })); voidM.scale.set(0.75, 1, 1); voidM.position.y = 1.0 * RS; door.add(voidM);
  door.scale.setScalar(0.001); door.visible = false;
  me.parts = { coils: Co.mesh, spokes: Sp.mesh, heart, jaws };
  me.cut = name => { const p = me.parts[name]; if (p) p.visible = false; if (name === 'coils') jaws.visible = false; };
  me.info = { height: H + 0.6 * RS, tris: B.meta.tris + [Co, J, Sp, HK, DR].reduce((s, T) => s + triCount(T.mesh), 0) + triCount(core) + triCount(coreShell) + ice.children.reduce((s, m) => s + triCount(m), 0), hiTris: B.meta.hiTris, kb: Math.round(JSON.stringify(data).length / 1024),
    note: 'the Heartfire\'s root baked from ' + (B.meta.hiTris / 1e6).toFixed(1) + ' million triangles; the Cold Heart threads in code' };
  const glow = k => rootP.U.uGlow.value.set(k > 1 ? '#ffd070' : '#ff8a3a').multiplyScalar(k);   // the fire in the root's cracks: dimmed while it is gnawed, gold when it is free
  me.look = c => { for (const k of ['coils', 'spokes', 'heart', 'jaws']) me.parts[k].visible = c; motes.visible = c; cold.intensity = c ? 40 : 0; glow(c ? 1 : 2.2); fire.intensity = c ? 60 : 160; fire.color.set(c ? '#ff8a3a' : '#ffc060'); door.visible = false; };
  const base = { coils: Co.mesh.position.clone() }; void base;
  me.update = dt => {
    const ev = me.tick(dt), t = me.t, m = me.move, T = CLOCK.value;
    if (!me.cursed && m !== 'cutloose') { glow(2.1 + 0.25 * sin(T * 1.3)); return ev; }
    let squeeze = 0, bite = 0, lash = 0, recoil = 0, through = 0;
    if (m === 'gnaw') bite = env(t, 0.2, 0.6, 2.4, 3.0) * (0.6 + 0.4 * sin(t * 7));
    if (m === 'constrict') squeeze = env(t, 0.2, 1.4, 2.6, 3.4);
    if (m === 'attack') lash = env(t, 0.1, 0.45, 0.7, 1.4);
    if (m === 'flinch') recoil = env(t, 0, 0.06, 0.2, 0.6);
    if (m === 'door') through = sst(0.6, 5.4, t);
    // the coils creep round the root (the whole rope turns slowly), squeezing in; the root's fire dims where it bites
    Co.mesh.rotation.y = T * 0.05 + squeeze * 0.15; Co.mesh.scale.set(1 - 0.12 * squeeze + 0.05 * recoil, 1, 1 - 0.12 * squeeze + 0.05 * recoil);
    jaws.position.copy(jawAt).add(V3(-0.4 * RS * bite, 0.1 * RS * sin(t * 7) * bite, 0)); jaws.rotation.set(0.3 * sin(T * 0.8) + 0.4 * bite, T * 0.2, 0.2 * bite);
    Sp.mesh.position.x = lash * 0.8 * RS * sin(t * 12); Sp.U.uFlash && (Sp.U.uFlash.value = lash * 0.8);
    const beat = 0.5 + 0.5 * sin(T * 1.6) ** 8; core.scale.setScalar(0.9 + 0.18 * beat - 0.2 * recoil); coreShell.scale.setScalar(0.92 + 0.22 * beat); HK.mesh.scale.setScalar(1 + 0.035 * beat); iceU.uHit.value = 0.25 * recoil; if (m !== 'cutloose') iceU.uFade.value = 0; cold.intensity = 40 + 30 * beat;
    const dim = 1 - 0.55 * squeeze - 0.35 * bite; fire.intensity = 60 * dim * (0.92 + 0.08 * sin(T * 9)); glow(0.95 * dim + 0.05 * sin(T * 9)); ice.rotation.y = T * 0.1;
    // frost motes off the heart
    for (let i = 0; i < N; i++) { const ph = ((T * (0.07 + 0.08 * ((i * 0.7549) % 1)) + i * 0.618) % 1), a = i * i * 0.731 + T * 0.3, r = (0.5 + ph * 2.2) * RS; mp[i * 3] = heartAt.x + cos(a) * r * 0.7; mp[i * 3 + 1] = heartAt.y + (ph - 0.3) * 2.2 * RS; mp[i * 3 + 2] = heartAt.z + sin(a) * r * 0.7; }
    mg.attributes.position.needsUpdate = true;
    // the ending: the door opens, the Cold Heart unwinds off the root and pulls itself through, the door shuts
    if (m === 'door') {
      door.visible = true; door.scale.setScalar(Math.max(0.001, env(t, 0.2, 1.2, 4.8, 5.8)));
      const pull = through; heart.position.copy(heartAt).lerp(door.position.clone().add(V3(0, 1.0 * RS, 0)), pull); heart.scale.setScalar(1 - 0.85 * sst(0.6, 1, pull));
      Co.mesh.scale.y = 1 - 0.8 * pull; Co.mesh.position.y = H * 0.4 * pull; Sp.mesh.scale.setScalar(1 - pull); jaws.scale.setScalar(1 - pull);
      for (const U of [Co.U, Sp.U, J.U]) U.uFade.value = sst(0.5, 1.0, pull);
      fire.intensity = 60 + 140 * sst(0.7, 1.0, pull); glow(1 + 1.2 * sst(0.7, 1.0, pull));
    } else { heart.position.copy(heartAt); heart.scale.setScalar(1); Co.mesh.position.copy(base.coils); Sp.mesh.scale.setScalar(1); jaws.scale.setScalar(1); }
    if (m === 'cutloose') {
      for (const U of me.U) { U.uCut.value = sst(0.1, 1.6, t); U.uFade.value = sst(1.2, 2.6, t); U.uFlash.value = env(t, 0, 0.05, 0.1, 0.5) * 1.5; }
      heart.scale.setScalar(1 - sst(0.4, 1.4, t)); iceU.uFade.value = sst(0.5, 1.4, t);
      me.moth.set(sst(1.0, 3.3, t), heartAt); me.ring.set(sst(0.2, 1.6, t), 4 * RS); fire.intensity = 60 + 120 * sst(0.8, 2.4, t); glow(1 + 1.2 * sst(1.0, 2.6, t));
    }
    return ev;
  };
  me.setLook(true);
  return me;
}

// ------------------------------------------------------------------ the Hearth Swan freed: Io's last spirit
// The freed swan, lit from within (the creatures8 session's spirit, gnaw8.js buildSpirit), and what it does when called:
// it comes down low and broad, both witches on its back, and heals them as it flies: gold-green motes fall from its wings.
export async function buildHearthSpirit(e, o = {}) {
  const { buildSpirit } = await import('../common/gnaw8.js');
  const me = await buildSpirit({ ...e, does: null }, o);
  const H = me.info.height || 6, N = 140, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const heal = new THREE.Points(g, new THREE.PointsMaterial({ color: '#c8ffb0', size: H * 0.03, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); heal.frustumCulled = false; me.root.add(heal);
  const base = me.update;
  me.update = dt => {
    const r = base(dt), T = CLOCK.value, on = me.move === 'spirit' ? env(me.t, 0.4, 1.0, 3.0, 3.6) : 0.15;
    for (let i = 0; i < N; i++) { const ph = ((T * 0.5 + i * 0.618) % 1), side = i % 2 ? 1 : -1, x = side * (0.2 + 1.8 * ((i * 0.37) % 1)) * H * 0.35; p[i * 3] = x; p[i * 3 + 1] = H * (0.55 - ph * 0.6); p[i * 3 + 2] = ((i * 0.71) % 1 - 0.5) * H * 0.4; }
    g.attributes.position.needsUpdate = true; heal.material.opacity = 0.9 * on; heal.visible = on > 0.02;
    return r;
  };
  // the seats: where the game sets Io and Kore on its back while it carries them (two points on the root, Io in front)
  const seatH = H * 0.5; me.seats = [new THREE.Object3D(), new THREE.Object3D()]; me.seats[0].position.set(0, seatH, H * 0.08); me.seats[1].position.set(0, seatH * 0.97, -H * 0.12); me.root.add(...me.seats);
  me.info.note = 'the Hearth Swan freed, lit from within; called, it carries both witches low over the ground and heals them as it flies';
  return me;
}
