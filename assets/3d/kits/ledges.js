// bump pictures slimmed (tools/models/slim_pictures.py)
// The red sandstone ledges in the cliffs of the Stormwall and the Red Mesas (Dec 22, 2026; models: tools/models/places/ledges.py).
// Christopher's map has its red faces broken into level beds and big square blocks; the game's ground is a smooth steep sheet with the beds painted on.
// These pieces stand IN that sheet: rows of ledges along the painted beds (their tops on a bed's pale cap, their hollows on the dark cut under it),
// buttresses on the ribs, blocks fallen on the ledges, rubble at the foot. They take their colour from the ground's own shader, so the painted beds run on over them.
//   ledgeKinds(defs, Q, world)      their rows for the region builder: near and far models, how far they are drawn
//   ledgeScatter(world, K, clear)   where they stand; numbers of their own, so nothing else in the land moves. Not solid: they lie in rock too steep to walk
//   ledgeSettle(world)              once the land's places have cut and levelled the ground: those whose ground moved are taken away
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import SHELF from './ledge_shelf.baked.js';
import CAP from './ledge_cap.baked.js';
import CORNER from './ledge_corner.baked.js';
import STACK from './ledge_stack.baked.js';
import APRON from './ledge_apron.baked.js';

//               model    half width, height (metres at size 1)
const PIECES = { shelf: [SHELF, 4.7, 7], cap: [CAP, 3.7, 7], corner: [CORNER, 2.3, 9], stack: [STACK, 2.5, 4], apron: [APRON, 4.5, 5] };
const KIT = { canyonwall: [0.212, 0.095, 0.035], butte: [0.192, 0.086, 0.032] };      // the mesa kit's own pictures: a little under their middle colour, since their cracks are darker than the ledges'
const FAR = { phone: 270, laptop: 560, ultra: 720 };
const put = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('ledges: a shader changed, not found once: ' + a.slice(0, 60)); return s.replace(a, () => b); };

// the ground's own red at any height: the piece of shared/mapland.js mapTerrain that works out `sr` (the beds), taken from the land's ground material as it is
function groundRed(world) {
  const s = world.tmat.fragmentShader, a = s.indexOf('float lev='), b = s.indexOf('vec3 gr=', a); if (a < 0 || b < 0) throw new Error('ledges: the ground\'s red beds are not where they were (shared/mapland.js, "float lev=" to "vec3 gr=")');
  return s.slice(a, b);
}
// ref: the middle colour of the piece's own picture; what is darker or paler than it there makes the ground's red darker or paler
function ledgeMaterial(base, world, dist, ref = [0.400, 0.158, 0.062], dust = 0) {
  const m = base.clone(); m.uniforms = { ...base.uniforms, uMapK: world.tmat.uniforms.uMapK, uWLT: world.uWLT }; m.defines = { ...base.defines }; m.userData = base.userData;
  // far off a piece sinks back into the face before it is let go, so none pops in
  if (dist) m.vertexShader = put(m.vertexShader, 'vec4 w=m*vec4(position,1.);', `vec4 w=m*vec4(position,1.); { vec3 o=m[3].xyz, e=o-uCam; float k=smoothstep(${(dist * 0.8).toFixed(1)},${(dist * 0.98).toFixed(1)},sqrt(e.x*e.x+e.y*e.y*0.3+e.z*e.z)); w.xyz=mix(w.xyz,o-m[2].xyz*1.5,k); }`);
  m.fragmentShader = put(put(m.fragmentShader, 'vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2));', 'vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2)); c=bedRed(c,N);'), 'void main(){', `uniform float uMapK; uniform sampler2D uWLT;
      vec3 bedRed(vec3 own, vec3 n){ vec2 q=vW.xz; float dc=distance(vW,uCam), mFar=smoothstep(18.,70.,dc); vec2 an=abs(n.xz); an=an*an; an=an*an; an/=an.x+an.y+1e-5; float big=vnoise(q*0.021)*0.6+vnoise(q*0.083+7.)*0.4;
        ${groundRed(world)}
        vec3 rel=own/vec3(${ref.map(v => v.toFixed(3))}); sr*=clamp(rel,0.,2.2);
        float wl=texture2D(uWLT,q/uSize+0.5).r, damp=1.-smoothstep(wl+0.2,wl+1.6+1.2*vnoise(vec2(vW.z*0.21,vW.x*0.21)),vW.y); sr*=mix(vec3(1.),vec3(0.42,0.4,0.4),damp);
        ${dust ? `sr=mix(sr,texture2D(uMapC,q/uSize+0.5).rgb*clamp(dot(rel,vec3(0.4)),0.,1.6),${dust.toFixed(2)}*smoothstep(0.55,0.9,n.y));` : ''}
        return sr*(0.8+0.4*big)*uMapK; }
      void main(){`);
  // they are not solid, so none may swallow a witch or stand between her and the eye: close round both, and along the look at the one played, the rock thins away
  // (behind it lies the same rock, painted on the ground)
  if (dist) m.fragmentShader = put(m.fragmentShader, 'void main(){', `void main(){ { vec3 pe=uPlayer+vec3(0.,1.,0.)-uCam, al=uAlly; float t=clamp(dot(vW-uCam,pe)/max(dot(pe,pe),0.01),0.,1.); al.y+=clamp(vW.y-al.y,0.,1.7);
        float k=min(distance(vW,uCam+pe*t),distance(vW,al)); if(dot(pe,pe)<400.) k=min(k,distance(vW,uPlayer+vec3(0.,clamp(vW.y-uPlayer.y,0.,1.7),0.))); else k=distance(vW,al);
        if(k<1.35&&smoothstep(0.7,1.35,k)<=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))) discard; }`);
  return m;
}
export function ledgeKinds(defs, Q, world) {
  // the canyon walls and buttes of the mesa kit take the ground's red too (they stood out as dark brown blocks)
  for (const d of defs) if (KIT[d.name]) { const was = d.material; let m = null; d.material = () => (m = m || ledgeMaterial(was(0), world, 0, KIT[d.name])); }
  const phone = Q.treeD[0] < 40, far = phone ? FAR.phone : Q.treeD[0] > 70 ? FAR.ultra : FAR.laptop, near = phone ? 30 : Q.treeD[0] > 70 ? 85 : 55;
  for (const [n, [D, , h]] of Object.entries(PIECES)) { const small = n === 'stack' || n === 'apron', end = far * (small ? 0.6 : 1); let m = null;
    defs.push({ name: 'ledge_' + n, lods: [0, 1].map(l => ({ build: () => bakedGeometry(D, l) })), dist: [near * (small ? 0.7 : 1), end], h, sink: 0, cap: phone ? [70, 1400] : [220, 5000], material: () => (m = m || ledgeMaterial(bakedMaterial(D), world, end, undefined, n === 'apron' ? 0.55 : 0)) }); }
}

// ---------------------------------------------------------------- where they stand
const fr = (v) => v - Math.floor(v), ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let a = fr(x * .1031), b = fr(y * .1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };      // (the shader's own hash12 and vnoise)
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
// which bed of the painted rock is at a spot (whole number), and how far up in it (0 to 1); one bed is 8 m
const bedAt = (x, y, z) => { const l = (y - 3) * 3 + 1.6 * (vn(x * .9, z * .9) - .5) + 7 * (vn(x * .06, z * .06) - .5); return (l + 4.4 * Math.sin(l * .083) + 1.84 * Math.sin(l * .153)) / 24; };
function numbers(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function ledgeScatter(W, K, clear) {
  const R = numbers(90210), H0 = W.HALF, red = (x, z) => { const w = W.weights(x, z); return w.mesa + w.desert + (W.place && W.place.redRock ? w.rock + w.sand : 0); };
  const down = (x, z, e) => { const gx = (W.h(x + e, z) - W.h(x - e, z)) / (2 * e), gz = (W.h(x, z + e) - W.h(x, z - e)) / (2 * e), l = Math.hypot(gx, gz) || 1e-6; return { x: -gx / l, z: -gz / l, s: l }; };
  const built = []; for (const k of ['cliffdwelling', 'suntemple', 'canyonwall']) if (K[k]) for (const t of K[k].items) built.push([t[0], t[2], k === 'canyonwall' ? 7 : k === 'suntemple' ? 30 : 15]);
  const B = 12, cells = new Map(), key = (x, z) => Math.floor(x / B) * 4096 + Math.floor(z / B);
  const near = (x, y, z, r) => { const n = Math.ceil(r * 2 / B); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const L = cells.get(key(x + i * B, z + j * B)); if (L) for (const t of L) { const dy = Math.abs(t[1] - y), rr = r + t[3]; if (dy < (t[4] + r * .55) * .62 && Math.hypot(t[0] - x, t[2] - z) < rr * .70) return true; } } return false; };
  const stand = (n, x, y, z, yaw, s, keep) => { K['ledge_' + n].items.push([x, y, z, yaw, s]); if (keep) { const k = key(x, z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([x, y, z, PIECES[n][1] * s, PIECES[n][2] * s * .5]); } };
  const G = 5; const rows = [[], [], []];
  for (let z0 = -H0 + 12; z0 < H0 - 12; z0 += G) for (let x0 = -H0 + 12; x0 < H0 - 12; x0 += G) {
    const r1 = R(), r2 = R(), r3 = R(), r4 = R(), r5 = R(), r6 = R(); let x = x0 + r1 * G, z = z0 + r2 * G;
    if (W.wallDist(x, z) < -130) continue; let h = W.h(x, z); if (h < W.wlAt(x, z) - .5) continue; let d = down(x, z, 4);
    if (d.s < .95) continue;
    // up or down the face to the bed's cap: the ledge's top lies at the pale cap's top, or on the thin pale seam half way up
    const b0 = bedAt(x, h, z), seam = r3 < .3, bed = Math.floor(b0), top = bed + (seam ? .56 : .97);
    const strong = hash(bed + 17.3, seam ? 5.1 : 2.7), run = vn(x * .021 + bed * 13.7, z * .021 - bed * 5.3) * .7 + vn(x * .07 - bed * 3.1, z * .07 + 9.) * .3;      // some beds are hard and stand out for a long way, others hardly
    const foot = 1 - ss(6, 22, h - W.wlAt(x, z)); if (run < .66 - .30 * strong + (seam ? .08 : 0) - .16 * foot) continue;
    for (let i = 0; i < 4; i++) { const dy = (top - bedAt(x, h, z)) * 8, st = Math.max(.9, d.s), m = Math.max(-5, Math.min(5, dy / st)); x -= d.x * m; z -= d.z * m; h = W.h(x, z); d = down(x, z, 4); }
    if (Math.abs(top - bedAt(x, h, z)) > .16 || d.s < 1.2 || h < W.wlAt(x, z) + .5) continue; const wide = down(x, z, 9); if (wide.s < .95) continue;
    if (red(x, z) < .7 || clear(x, z, 24) || built.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2])) continue;
    // a rib stands out from its two sides (rib over 0), a bay lies back
    const tx = -d.z, tz = d.x, rib = h - (W.h(x + tx * 7, z + tz * 7) + W.h(x - tx * 7, z - tz * 7)) / 2, big = (1.05 + r4 * r4 * 1.55 + 1.5 * Math.max(0, run - .45)) * (1 - .15 * foot) + .45 * ss(15, 70, h - W.wlAt(x, z));
    const n = rib > 1.6 && r5 < .75 ? 'corner' : rib > 5 ? null : (seam ? r5 < .85 : r5 < .55) ? 'shelf' : 'cap'; if (!n) continue;
    rows[n === 'corner' ? 0 : n === 'cap' ? 1 : 2].push([n, x, h, z, d, n === 'corner' ? big * .9 : big, r5, r6]);
  }
  for (const L of rows) { L.sort((a, b) => b[5] - a[5]);      // the big ones first; the smaller take the room left
    for (const [n, x, h, z, d, s, r5, r6] of L) { const hw = PIECES[n][1] * s; if (near(x, h, z, hw)) continue; const tx = -d.z, tz = d.x;
      // both ends must have the hill behind them
      const slack = Math.max(h - W.h(x + tx * hw * .8, z + tz * hw * .8), h - W.h(x - tx * hw * .8, z - tz * hw * .8)) / d.s; if (n !== 'corner' && slack > 1.5 * s) continue;
      const topAt = n === 'shelf' ? 1.4 : n === 'cap' ? 1.0 : 3.6, y = h - topAt * s * .5, k = topAt * s * .5 / Math.max(1, d.s), px = x + d.x * k, pz = z + d.z * k, yaw = Math.atan2(d.x, d.z) + (r6 - .5) * .22;
      stand(n, px, y, pz, yaw, s, true);
      if (n === 'shelf' && r5 < .34) { const f = .35 * s, a = (r6 - .5) * 4 * s, q = s * (.55 + .35 * r6); stand('stack', px + d.x * f + tx * a, y + .70 * s, pz + d.z * f + tz * a, yaw + (r5 - .17) * 4, q); }
    } }
  // rubble at the feet of the faces: where steep red rock runs out on gentle ground
  for (let z0 = -H0 + 12; z0 < H0 - 12; z0 += 6) for (let x0 = -H0 + 12; x0 < H0 - 12; x0 += 6) {
    const r1 = R(), r2 = R(), r3 = R(), r4 = R(); let x = x0 + r1 * 6, z = z0 + r2 * 6; if (W.wallDist(x, z) < -60) continue; let d = down(x, z, 2.5); if (d.s < 1.25 || vn(x * .035 + 51, z * .035) < .34) continue;
    const dx = d.x, dz = d.z; let k = 0; for (; k < 12; k++) { d = down(x, z, 1.5); if (d.s < .75) break; x += dx * .8; z += dz * .8; } if (k >= 12 || k < 1) continue;
    const h = W.h(x, z), L = W.wlAt(x, z); if (h < L - .8 || down(x + dx * 4, z + dz * 4, 2).s > .6 || down(x - dx * 4, z - dz * 4, 2).s < 1.1) continue;
    // (a strip of shore or a gully a witch would squeeze through stays free)
    if ([5, 9, 13].some(q => { const a = x + dx * q, b = z + dz * q; return W.h(a, b) < W.wlAt(a, b) || W.h(a, b) > h + q * .35; })) continue;
    if (red(x, z) < .6 || clear(x, z, 24) || built.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2])) continue; const s = .75 + r3 * .85; if (near(x, h, z, PIECES.apron[1] * s)) continue;
    stand('apron', x - dx * .9 * s, h - .2 * s, z - dz * .9 * s, Math.atan2(dx, dz) + (r4 - .5) * .3, s, true);
  }
  // the ground under each, to know later whether a place has cut it (ledgeSettle)
  for (const n of Object.keys(PIECES)) { const k = K['ledge_' + n], w = PIECES[n][1]; k.ground = k.items.map(([x, , z, yaw, s]) => spots(W, x, z, yaw, w * s)); }
}
const spots = (W, x, z, yaw, w) => { const tx = Math.cos(yaw) * w * .8, tz = -Math.sin(yaw) * w * .8, fx = Math.sin(yaw) * w * .6, fz = Math.cos(yaw) * w * .6; return [W.h(x, z), W.h(x + tx, z + tz), W.h(x - tx, z - tz), W.h(x + fx, z + fz), W.h(x - fx, z - fz)]; };
export function ledgeSettle(W) {
  W.ledgesLoose = false; let gone = 0;
  for (const n of Object.keys(PIECES)) { const k = W.kinds['ledge_' + n]; if (!k || !k.ground) continue; const w = PIECES[n][1];
    const moved = (i) => { const [x, , z, yaw, s] = k.items[i], a = k.ground[i], b = spots(W, x, z, yaw, w * s); return a.some((v, q) => Math.abs(v - b[q]) > .25); };
    k.cells = k.cells.map(L => { if (!L.length) return L; const keep = L.filter(i => !moved(i)); gone += L.length - keep.length; return keep.length === L.length ? L : keep; }); }
  W.ledgesGone = (W.ledgesGone || 0) + gone;
}
