// The Gnaw's threads (remade Dec 22, 2026): living silk and sinew, near-black violet, with light travelling inside the
// strand, knotted round whatever they stole. In place of Eleven Altars' creatures2/common/threads.js; same exports, same
// arguments, same uniforms.
// - threadMaterial(): one material for every thread. uFade pulls them back; uCut lets them fall; uFlash whitens; uHot is
//   how bright they burn; uFreeCol turns the light gold; uCore (o.core) is the knot's own light, which lights the inner
//   side of the strands round it, so a knot is dark between and bright only at its heart
// - tubes(): every line becomes a cord (a tube), thinner fibres wound round it that lift off and trail to nothing, and
//   fine hairs (flat ribbons that turn to the eye in the vertex shader: 2 triangles a step, against a tube's 12)
// - knotLines(), threadMesh(), threadLeg(), gripLines(), ember(), lighter(): what gnaw.js, gnaw5.js, gnaw8.js and the
//   Heartisle's gnaw.js build with
// - skinThreads(): threads that hug a beast's skin and move with its bones (the corruption in it)
// - makeSnarl(): the small Gnaw, a knot with a socket for one stolen thing
// - wraithFigure(): the Blight Wraith's and the rime wraith's body
import * as THREE from 'three';
import { CLOCK } from './runtime.js';
import { THREAD_TILE } from './threadtile.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { sin, cos, PI, abs, max, min, floor, round, sqrt, pow } = Math;
const sst = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let TILE = null;
function tileTex() { // the twisted-fibre tile baked from a fine yarn model (tools/threadbake.mjs)
  if (TILE) return TILE;
  const im = new Image(); const c = document.createElement('canvas'); c.width = THREAD_TILE.w; c.height = THREAD_TILE.h;
  const x0 = c.getContext('2d'); x0.fillStyle = 'rgb(128,128,255)'; x0.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4;
  im.onload = () => { c.getContext('2d').drawImage(im, 0, 0); t.needsUpdate = true; }; im.src = THREAD_TILE.nrm;
  TILE = t; return t;
}
// aT: seed, length (negative: a closed loop), repeats of the twist, radius. aK: side (-1..1), heat, half width of a ribbon (0: a tube), kind (0 cord, 1 fibre, 2 hairs)
const VERT_HEAD = `uniform float uTime, uCut, uWob, uPulse; uniform vec4 uCore; attribute vec4 aT; attribute vec4 aK; attribute vec3 aTan;
varying vec2 vTU; varying vec4 vGn; varying vec4 vSd; varying vec3 vTg; varying vec3 vCo;
float gnBeat(){ return pow(0.5 + 0.5 * sin(uTime * uPulse), 8.0) + 0.45 * pow(0.5 + 0.5 * sin(uTime * uPulse - 0.9), 8.0); }
`;
const FRAG_HEAD = `uniform float uTime, uFade, uHot, uFlash, uFreeCol, uPulse, uIce; uniform vec4 uCore; uniform vec3 uCoreCol;
varying vec2 vTU; varying vec4 vGn; varying vec4 vSd; varying vec3 vTg; varying vec3 vCo;
float gnH(float x){ return fract(sin(x * 127.1) * 43758.5453); }
float gnN(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(gnH(i), gnH(i + 1.0), f); }
float gnBeat(){ return pow(0.5 + 0.5 * sin(uTime * uPulse), 8.0) + 0.45 * pow(0.5 + 0.5 * sin(uTime * uPulse - 0.9), 8.0); }
`;
// o: { hot (brightness), wobble, core: [x, y, z, reach] (the light in the knot, in the mesh's own space), coreCol, coreHot, pulse (beats: radians a second), ice (0..1: rimed) }
export function threadMaterial(o = {}) {
  const U = { uTime: CLOCK, uFade: { value: 0 }, uCut: { value: 0 }, uHot: { value: o.hot ?? 1 }, uFlash: { value: 0 }, uWob: { value: o.wobble ?? 1 }, uFreeCol: { value: 0 },
    uCore: { value: new THREE.Vector4(...(o.core || [0, 0, 0, 0])) }, uCoreCol: { value: new THREE.Color(o.coreCol || '#ff4fd0').multiplyScalar(o.coreHot ?? 1) }, uPulse: { value: o.pulse ?? 2.4 }, uIce: { value: o.ice ?? 0 } };
  const m = new THREE.MeshStandardMaterial({ color: '#12051c', roughness: 0.42, metalness: 0.05, normalMap: tileTex() });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = VERT_HEAD + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float gLen = abs(aT.y), gW = aT.y < 0.0 ? sin(uv.x * 3.14159) : uv.x;
        vTU = uv; vGn = vec4(aT.x, gLen, aK.y, aK.w); vSd = vec4(aK.x, aT.w, aT.z, 1.0);
        float wob = uWob * 0.012 * gLen * gW;
        transformed.x += sin(uTime * 1.7 + aT.x * 7.0 + uv.x * 9.0) * wob;
        transformed.z += cos(uTime * 1.3 + aT.x * 5.0 + uv.x * 8.0) * wob;
        if (uCore.w > 0.0) transformed += (transformed - uCore.xyz) * 0.05 * gnBeat() / (1.0 + dot(transformed - uCore.xyz, transformed - uCore.xyz) / (uCore.w * uCore.w * 4.0));
        transformed.x += sin(uv.x * 11.0 + aT.x * 40.0) * uCut * 0.1 * min(gLen, 3.0) * gW; // cut, it goes slack
        transformed.y -= uCut * uCut * (2.5 + aT.x) * uv.x * (0.6 + gLen);`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec3 gT = aTan;
          #ifdef USE_SKINNING
            gT = (skinMatrix * vec4(gT, 0.0)).xyz;
          #endif
          mat3 gM = mat3(modelViewMatrix); vTg = normalize(gM * gT);
          vCo = (modelViewMatrix * vec4(uCore.xyz, 1.0)).xyz - mvPosition.xyz;
          float gSc = length(gM[0]); vCo /= gSc;
          if (aK.z > 0.0) { // a ribbon turns to the eye; never thinner than most of a pixel, only fainter
            float gD = determinant(gM) < 0.0 ? -1.0 : 1.0; vec3 gS = cross(vTg, -mvPosition.xyz); gS /= max(length(gS), 1e-5);
            float gPx = -mvPosition.z / (projectionMatrix[1][1] * 420.0), gHw = aK.z * gSc, gH2 = aK.w > 1.5 ? gHw : max(gHw, gPx * 0.55);
            vSd.w = min(1.0, gHw / max(gH2, 1e-6)); vSd.x = aK.x * gD; mvPosition.xyz += gS * vSd.x * gH2; gl_Position = projectionMatrix * mvPosition; }
        }`);
    s.fragmentShader = FRAG_HEAD + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vTU.x > 1.0 - uFade * 1.02) discard;
        float gL = vTU.x * vGn.y / max(vSd.y, 1e-5), gHair = 0.0; // along it, in its own radii
        if (vGn.w > 1.5) { // the hairs: drawn by leaving everything else out
          float fw = fwidth(gL), d = abs(vSd.x) * 3.0, side = vSd.x < 0.0 ? 57.0 : 11.0; bool keep = false;
          if (fw < 0.4) for (int i = 0; i < 2; i++) { float q = float(i), x = gL + (q < 0.5 ? 1.0 : -0.7) * (d - 0.8) * 1.3 + 0.35 * sin(d * 2.1 + gL * 0.21 + q * 2.0);
            float cl = floor(x * 0.5 + q * 0.37), h = gnH(cl + side + vGn.x * 91.0 + q * 13.0), Lh = 0.9 + 2.1 * h * h, c = 0.5 + 0.5 * (gnH(cl * 1.7 + side) - 0.5);
            float ds = abs(fract(x * 0.5 + q * 0.37) - c) * 2.0; if (d < Lh && ds < max(0.09 * (1.0 - d / Lh), fw * 0.45 * (1.0 - d / Lh))) { keep = true; gHair = 1.0 - d / Lh; } }
          if (!keep) discard; }`)
      .replace('#include <normal_fragment_maps>', `
        vec3 gV = normalize(vViewPosition), gTn = normalize(vTg), gN = normal; float gTh = vTU.y, gG = 1.0, gFib = 0.5;
        if (vGn.w > 0.5) { float ss = clamp(vSd.x, -0.98, 0.98); vec3 S = normalize(cross(gTn, gV)), W = cross(S, gTn); gN = normalize(S * ss + W * sqrt(1.0 - ss * ss)); normal = gN; gG = 0.6 + 0.4 * gnN(gL * 0.31 + vGn.x * 33.0); }
        else { float v = -vTU.x * vSd.z; vec3 tn = texture2D(normalMap, vec2(gTh, v)).xyz * 2.0 - 1.0; vec3 B = cross(gTn, gN);
          float ply = cos(18.8496 * (gTh - 2.0 * v)); gG = pow(max(0.0, 0.5 + 0.5 * ply), 0.7);
          gFib = 0.5 + 0.5 * tn.x; normal = normalize(gN * max(tn.z, 0.2) + (B * tn.x - gTn * tn.y) * 1.25); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.38, 0.50), uIce * 0.5 * smoothstep(0.35, 0.9, gG) * smoothstep(-0.2, 0.7, gN.y)) * (0.25 + 0.95 * gG);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float ndv = max(0.0, dot(gN, gV)), inner = pow(ndv, 1.4), heat = vGn.z, s0 = vGn.x * 37.0;
          float lam = max(0.45, 24.0 * vSd.y), f = vTU.x * vGn.y / lam;         // the light: two slow uneven swells running along inside
          float a = gnN(f * 1.3 - uTime * 0.55 + s0), b = gnN(f * 3.1 - uTime * 1.15 + s0 * 1.7), pl = smoothstep(0.50, 0.95, a * 0.68 + b * 0.32); pl *= pl;
          vec3 deep = vec3(0.16, 0.012, 0.42), hotc = mix(vec3(0.52, 0.035, 0.95), vec3(1.0, 0.075, 0.55), smoothstep(0.25, 0.8, b)); hotc = mix(hotc, vec3(1.0, 0.50, 0.86), pl * pl * heat);
          deep = mix(deep, vec3(0.9, 0.55, 0.16), uFreeCol); hotc = mix(hotc, vec3(1.0, 0.80, 0.42), uFreeCol);
          hotc = mix(hotc, vec3(0.42, 0.52, 1.0), uIce * mix(0.75, 0.45, pl));
          float gap = 1.0 - gG, seen = vGn.w > 0.5 ? 0.55 : mix(0.20 + 1.1 * gap * gap, 0.32 + 0.80 * gap, pl);       // dim: only seen between the plies. Bright: right through them
          vec3 e = deep * (0.065 + 0.45 * heat) * (0.35 + 0.65 * gap) * inner + hotc * pl * (0.22 + 2.3 * heat) * seen * inner;
          if (vGn.w > 1.5) e = hotc * (0.03 + 0.5 * pl * heat) * gHair;
          if (uCore.w > 0.0) { float d = length(vCo), at = 1.0 / (1.0 + d * d / (uCore.w * uCore.w)); at *= at; float w = 0.5 + 0.5 * dot(normal, vCo / max(d, 1e-4)); // the knot's own light on the side that faces it
            e += uCoreCol * at * (vGn.w > 0.5 ? 0.3 : 1.0) * (w * w * w * 1.7 + 0.10 * pow(1.0 - ndv, 2.0)) * (0.45 + 0.55 * gG) * (0.75 + 0.6 * gnBeat()) * mix(vec3(1.0), vec3(1.0, 0.8, 0.5), uFreeCol); }
          e *= uHot * vSd.w;
          // wet silk: a long streak along the strand from the moon, and a cold edge
          vec3 L = normalize((viewMatrix * vec4(0.42, 0.80, 0.38, 0.0)).xyz), H = normalize(L + gV); float th = dot(normalize(gTn + (normal - gN) * 0.35), H);
          float st = pow(max(0.0, 1.0 - th * th), 26.0) * smoothstep(-0.25, 0.5, dot(gN, L));
          e += (vec3(0.30, 0.27, 0.46) * st * (0.10 + 0.90 * gG * gG) * 0.42 + vec3(0.065, 0.025, 0.16) * pow(1.0 - ndv, 2.6)) * vSd.w;
          float tip = 1.0 - uFade * 1.02; e += vec3(1.0, 0.55, 0.95) * smoothstep(tip - 0.03, tip, vTU.x) * step(0.001, uFade) * 1.8;
          totalEmissiveRadiance += e + vec3(1.0, 0.86, 1.0) * uFlash * (0.25 + 0.75 * inner); }`);
  };
  m.customProgramCacheKey = () => 'gnawThread2';
  m.userData.U = U;
  return { mat: m, U };
}

// ---------------------------------------------------------------- lines into threads
export function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
// lines: [{ pts: Vector3[], r0, r1, seed, closed, seg (steps along), taper: false (one thickness), w: per point [[ji(4)], [jw(4)]],
//   heat: number, [from, to] or t => 0..1 (how brightly the light in it burns), hold (its end is tied to something: it does not trail to nothing),
//   fib: fibres wound round it (2), fuzz: false (no hairs), rad: sides of the cord, girth: t => thickness (times r0..r1), core: false (fibres only) }]
export function tubes(lines, radial = 6) {
  const pos = [], nrm = [], tan = [], uv = [], aT = [], aK = [], idx = [], jiA = [], jwA = []; const skinned = lines.some(L => L.w);
  const cp = V3(), cn = V3(), cb = V3(), ct = V3();
  lines.forEach((L, li) => {
    const n0 = max(6, L.seg || L.pts.length * 3), curve = new THREE.CatmullRomCurve3(L.pts, !!L.closed, 'centripetal'); curve.arcLengthDivisions = max(60, min(400, n0 * 2));
    const len = curve.getLength(), F = curve.computeFrenetFrames(n0, !!L.closed), Ps = []; for (let i = 0; i <= n0; i++) Ps.push(curve.getPointAt(i / n0));
    const seed = L.seed ?? li * 0.137, rr = rng(1 + floor(abs(seed) * 9973) + li * 7), rm = L.girth ? max(...[0.1, 0.3, 0.5, 0.7, 0.9].map(t => (L.r0 + (L.r1 - L.r0) * t) * L.girth(t))) : max(L.r0, L.r1), tile = max(1, round(len / (2 * PI * rm * 2.2))), sl = L.closed ? -len : len;
    const heatOf = typeof L.heat === 'function' ? L.heat : Array.isArray(L.heat) ? t => L.heat[0] + (L.heat[1] - L.heat[0]) * t : L.heat != null ? () => L.heat : L.closed ? () => 0.3 : t => 0.5 - 0.4 * t;
    const k1 = 1 + floor(rr() * 3), k2 = 4 + floor(rr() * 4), p1 = rr() * 6.28, p2 = rr() * 6.28, even = L.closed || L.taper === false;
    // its thickness: uneven, like sinew; an open one swells where it is rooted and thins to nothing at its loose end
    const rad = t => { let r = (L.r0 + (L.r1 - L.r0) * t) * (L.girth ? L.girth(t) : 1) * (1 + 0.13 * sin(t * 2 * PI * k1 + p1) + 0.08 * sin(t * 2 * PI * k2 + p2)); if (!even) r *= (0.8 + 0.35 * (1 - t) ** 3) * (L.hold ? 1 : sqrt(max(0, 1 - pow(t, 5)))); return r; };
    const at = t => { const x = min(0.99999, max(0, t)) * n0, i = floor(x), f = x - i; cp.lerpVectors(Ps[i], Ps[i + 1], f); cn.lerpVectors(F.normals[i], F.normals[i + 1], f).normalize(); ct.lerpVectors(F.tangents[i], F.tangents[i + 1], f).normalize(); cb.crossVectors(ct, cn); };
    const put = (p, n, tg, u, v, r, side, heat, hw, kind, t) => { pos.push(p.x, p.y, p.z); nrm.push(n.x, n.y, n.z); tan.push(tg.x, tg.y, tg.z); uv.push(u, v); aT.push(seed, sl, tile, r); aK.push(side, heat, hw, kind);
      if (skinned) { if (L.w) { const w = L.w[min(L.w.length - 1, round(t * (L.w.length - 1)))]; jiA.push(...w[0]); jwA.push(...w[1]); } else { jiA.push(0, 0, 0, 0); jwA.push(1, 0, 0, 0); } } };
    // the cord
    const R = L.rad || radial, nc = max(5, round(n0 * 0.6)), P = V3(), N = V3();
    if (L.core !== false) { const base = pos.length / 3;
      for (let i = 0; i <= nc; i++) { const t = i / nc; at(t); const r = rad(t), h = heatOf(t);
        for (let j = 0; j <= R; j++) { const a = j / R * PI * 2, c = cos(a), s = sin(a); N.set(cn.x * c + cb.x * s, cn.y * c + cb.y * s, cn.z * c + cb.z * s); P.copy(cp).addScaledVector(N, r); put(P, N, ct, t, j / R, rm, 0, h, 0, 0, t); } }
      for (let i = 0; i < nc; i++) for (let j = 0; j < R; j++) { const a = base + i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } } // (the old ones were wound inside out: only the far inner wall was ever drawn)
    // a ribbon along a path: f(t, out, e) writes the point and gives its half width
    const ribbon = (steps, t0, t1, f, kind, heatK = 1) => { const base = pos.length / 3, q = [], w = [], tg = V3(), f0 = V3();
      for (let i = 0; i <= steps; i++) { const e = i / steps, p = V3(); w.push(max(1e-6, f(t0 + (t1 - t0) * e, p, e))); q.push(p); }
      for (let i = 0; i <= steps; i++) { const t = t0 + (t1 - t0) * i / steps, h = heatOf(t) * heatK; tg.subVectors(q[min(steps, i + 1)], q[max(0, i - 1)]); if (tg.lengthSq() < 1e-14) tg.copy(i ? f0 : ct); tg.normalize(); f0.copy(tg);
        put(q[i], tg, tg, t, 0.25, rm, -1, h, w[i], kind, t); put(q[i], tg, tg, t, 0.25, rm, 1, h, w[i], kind, t); }
      for (let i = 0; i < steps; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
    // the fibres wound round it: they bind it, lift off it, and past its end splay and trail away
    const nf = L.fib ?? 2, turns = max(1, min(n0 / 9, len / (rm * 15)));
    for (let k = 0; k < nf; k++) { const ph = k / nf * 6.28 + p1, dir = k % 2 ? -1 : 1, am = 1.02 + 0.5 * rr(), tk = dir * round(turns * (0.7 + 0.6 * rr())) || dir, sp = (L.closed || L.hold) ? 0 : 3 + 4 * rr(), fr = (0.16 + 0.16 * rr()), wv = 1 + floor(rr() * 3);
      ribbon(max(6, round(n0 * 0.95)), 0, 1, (t, out) => { at(t); const r = rad(t), a = ph + t * 2 * PI * tk, lift = r * (am + 0.7 * max(0, sin(t * 2 * PI * wv + p2 + k)) ** 3) + sp * rm * pow(t, 5) * 0.55; out.copy(cp).addScaledVector(cn, cos(a) * lift).addScaledVector(cb, sin(a) * lift); return rm * fr * (even ? 1 : (1 - pow(t, 3) * 0.9)); }, 1, 0.8); }
    // a few wisps that leave it altogether
    const nw = L.closed || !L.hold ? floor(n0 / 26 + rr()) : 0;
    for (let k = 0; k < nw; k++) { const t0 = 0.08 + 0.8 * rr(), span = min(0.98 - t0, (7 + 9 * rr()) * rm / len), a = rr() * 6.28, up = (3 + 4 * rr()) * rm; if (span < 0.004) continue;
      ribbon(6, t0, t0 + span, (t, out) => { at(t); const e = (t - t0) / span, r = rad(t); out.copy(cp).addScaledVector(cn, cos(a + e * 1.4) * (r * 0.7 + up * e * e)).addScaledVector(cb, sin(a + e * 1.4) * (r * 0.7 + up * e * e)); out.y += up * 0.35 * e * e; return rm * 0.16 * (1 - e * 0.92); }, 1, 0.5); }
    if (L.fuzz !== false) ribbon(max(5, round(n0 * 0.5)), 0, 1, (t, out) => { at(t); out.copy(cp); return max(rad(t), rm * 0.25) * 3; }, 2, 1);
  });
  const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
  A('position', pos, 3); A('normal', nrm, 3); A('aTan', tan, 3); A('uv', uv, 2); A('aT', aT, 4); A('aK', aK, 4);
  if (skinned) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(jiA), 4)); A('skinWeight', jwA, 4); }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------- what the Gnaw is built of
// a knot round a centre: a few thick cords tied through each other, thinner loops over them, dark outside and burning only near the middle
export function knotLines(R, n, r, seed, squash = [1, 1, 1], q = 3, o = {}) {
  const rr = rng(seed), lines = [], sq = V3(...squash), H = o.heat ?? 1, big = max(2, round(n * 0.34));
  const basis = () => { const a = V3(rr() - 0.5, rr() - 0.5, rr() - 0.5).normalize(), b = V3().crossVectors(a, V3(rr() - 0.5, rr() - 0.5, rr() - 0.5)).normalize(); return [a, b, V3().crossVectors(a, b)]; };
  const heatAlong = pts => { const h = pts.map(p => 0.06 + 0.9 * H * (1 - sst(0.30, 0.78, p.clone().divide(sq).length() / R))); return t => { const x = t * h.length, i = floor(x) % h.length, j = (i + 1) % h.length; return h[i] + (h[j] - h[i]) * (x - floor(x)); }; };
  for (let k = 0; k < n; k++) {
    const [a, b, c] = basis(), pts = []; const thick = k < big;
    if (thick) { const Q = 3 + (k % 2) * 2, m = 30, out = R * (0.62 + 0.18 * rr()), dip = R * (0.26 + 0.12 * rr()), ph = rr() * 6.28; // a true knot (two rounds, three or five times through its own middle)
      for (let i = 0; i < m; i++) { const t = i / m * PI * 2, w = out + dip * cos(Q * t); pts.push(V3().addScaledVector(a, cos(2 * t + ph) * w).addScaledVector(b, sin(2 * t + ph) * w).addScaledVector(c, sin(Q * t) * dip * 1.5).multiply(sq)); }
    } else { const rad = R * (0.55 + 0.5 * rr()), qq = q + floor(rr() * 3); for (let i = 0; i < 24; i++) { const t = i / 24 * PI * 2, w = 1 + 0.16 * sin(t * qq + k); pts.push(V3().addScaledVector(a, cos(t) * rad * w).addScaledVector(b, sin(t) * rad * w).addScaledVector(c, sin(t * qq) * R * 0.14).multiply(sq)); } }
    const rk = thick ? r * 1.75 : r * (0.45 + 0.5 * rr() * rr());
    lines.push({ pts, r0: rk, r1: rk, seed: rr(), closed: true, seg: round((thick ? 104 : 46) * (o.fine ?? 1)), taper: false, heat: heatAlong(pts), fib: thick ? 2 : 1, rad: thick ? 6 : 5 });
  }
  return lines;
}
export function threadMesh(lines, o = {}) { const { mat, U } = threadMaterial(o); const m = new THREE.Mesh(tubes(lines, o.radial || 6), mat); m.frustumCulled = false; return { mesh: m, U }; }
// a leg of threads on a pivot: a tendon from the hip up over its knee and down, thinner ones twisted round it that part above the
// ground into the claws it stands on
export function legLines(hip, foot, r, seed, o = {}) { // (about the hip)
  const strands = o.strands ?? 2, fine = o.fine ?? 1;
  const d = foot.clone().sub(hip), mid = hip.clone().lerp(foot, 0.45).add(V3(d.x * 0.25, abs(d.y) * 0.35, d.z * 0.25)).sub(hip), out = V3(d.x, 0, d.z); if (out.lengthSq() < 1e-8) out.set(1, 0, 0); out.normalize(); const sd = V3(-out.z, 0, out.x);
  const pts = [V3(0, 0, 0), mid.clone().multiplyScalar(0.55).add(V3(0, abs(d.y) * 0.05, 0)), mid, d.clone().multiplyScalar(0.8).add(V3(0, abs(d.y) * 0.08, 0)), d], c0 = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const lines = [{ pts, r0: r, r1: r * 0.42, seed, seg: round(30 * fine), heat: t => 0.55 * (1 - sst(0, 0.55, t)) + 0.03, fib: 2 }];
  const L = c0.getLength();
  for (let k = 0; k < strands; k++) { const q = [], ph = k / strands * 6.28 + seed * 5, tw = 1.1 + 0.25 * (k % 3), part = 0.62 + 0.06 * (k % 3), aw = (k - (strands - 1) / 2) / max(1, strands - 1) * 2; // -1..1: where its claw is set
    for (let i = 0; i <= 11; i++) { const t = i / 11, p = c0.getPointAt(t), T = c0.getTangentAt(min(0.999, t)), A = V3().crossVectors(T, sd).normalize(), B = V3().crossVectors(T, A), a = ph + t * tw * 6.28, w = r * (1.25 + 0.9 * sin(PI * min(1, t / part)) * 0.6), e = sst(part, 1, t);
      p.addScaledVector(A, cos(a) * w * (1 - e)).addScaledVector(B, sin(a) * w * (1 - e)); p.addScaledVector(sd, aw * L * 0.10 * e * e).addScaledVector(out, (1 - abs(aw)) * L * 0.03 * e); q.push(p); }
    lines.push({ pts: q, r0: r * 0.46, r1: r * 0.22, seed: seed + k * 0.3, seg: round(24 * fine), heat: t => 0.35 * (1 - sst(0, 0.5, t)) + 0.02, fib: 1, rad: 5, fuzz: k % 2 === 0 }); }
  return lines;
}
export function threadLeg(hip, foot, r, seed, o = {}) { const piv = new THREE.Group(); piv.position.copy(hip); const T = threadMesh(legLines(hip, foot, r, seed, o), o); piv.add(T.mesh); return { piv, U: T.U }; }
// cords pulled tight round a stolen thing: they follow its own outline (its widest in each direction and height, bridged where it is hollow)
//   geo: its shape; o: { scale, at: [x, y, z] (where its own origin stands), y0, y1 (0..1 of its height), turns, n, r, seed, axis: 'y', loose: 0..1 }
export function gripLines(geo, o = {}) {
  const P = geo.attributes.position, S = o.scale || 1, at = o.at || [0, 0, 0], NA = 24, NY = 20, n = P.count, rr = rng(o.seed || 9), r = o.r || 0.01;
  let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); lo = min(lo, y); hi = max(hi, y); x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); }
  const cx = o.cx ?? (x0 + x1) / 2, cz = o.cz ?? (z0 + z1) / 2, G = new Float32Array(NA * (NY + 1));
  for (let i = 0; i < n; i++) { const x = P.getX(i) - cx, z = P.getZ(i) - cz, a = floor((Math.atan2(z, x) / (2 * PI) + 1) * NA) % NA, h = round((P.getY(i) - lo) / (hi - lo) * NY), k = h * NA + a; G[k] = max(G[k], Math.hypot(x, z)); }
  const rad = (a, h) => { const u = ((a / (2 * PI)) % 1 + 1) % 1 * NA, v = min(NY, max(0, h * NY)); let m = 0, w = 0, s = 0; for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) { const hh = min(NY, max(0, round(v) + j)), g = G[hh * NA + ((floor(u) + i) % NA + NA) % NA] * cos(i * 2 * PI / NA); m = max(m, g); } for (let j = -1; j <= 1; j++) { const hh = min(NY, max(0, round(v) + j)); w += 1; s += G[hh * NA + floor(u) % NA]; } return max(m, s / w); };
  const lines = [], y0 = o.y0 ?? 0.1, y1 = o.y1 ?? 0.8, N = o.n || 3, turns = o.turns || 2;
  for (let k = 0; k < N; k++) { const pts = [], ph = k / N * 2 * PI + rr(), dir = k % 2 ? -1 : 1, m = max(10, round(turns * 14)), slope = rr() * 0.12;
    for (let i = 0; i <= m; i++) { const t = i / m, a = ph + dir * t * turns * 2 * PI, h = y0 + (y1 - y0) * t + slope * sin(a), R = min(o.most || 1e9, rad(a, h) * S) + r * (0.7 + (k % 2) * 0.9) + (o.loose || 0) * S * (hi - lo) * 0.06 * max(0, sin(a * 1.3 + k)); pts.push(V3(cos(a) * R + cx * S + at[0], (lo + (hi - lo) * h) * S + at[1], sin(a) * R + cz * S + at[2])); }
    const rk = r * (k === 0 ? 1.25 : 0.55 + 0.45 * rr()); lines.push({ pts, r0: rk, r1: rk * 0.7, seed: 0.2 + k * 0.23, seg: round(turns * 22), heat: t => 0.10 + 0.5 * max(0, sin(t * 6.28 * 1.5 + k * 2)) ** 4, hold: true, taper: false, fib: 1, rad: 5 }); }
  return lines;
}
// the light in the knot: not a ball but an ember, white-hot in the middle, falling away to violet and to nothing at its edge
export function ember(r, o = {}) {
  const u = { uTime: CLOCK, uA: { value: new THREE.Color(o.hot || '#ffd0f2').multiplyScalar(o.k ?? 1.9) }, uB: { value: new THREE.Color(o.col || '#c020e0') } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = normalize(position); vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uTime; uniform vec3 uA, uB; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float d = max(0.0, dot(normalize(vN), normalize(vV))), w = sin(vP.x * 7.0 + uTime * 1.3) * sin(vP.y * 9.0 - uTime * 1.7) * sin(vP.z * 8.0 + uTime);
        float e = d * d * (0.85 + 0.35 * w); vec3 c = uB * e * 0.7 + uA * pow(e, 5.0); gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r * 1.9, 16, 12), m); mesh.frustumCulled = false; mesh.renderOrder = 2; return mesh;
}
// a lighter copy of a shape: edges folded away one by one, the flattest first, onto points it already has (so its colours still fit it).
// keep: the share of its triangles that stay. Used where many copies of one stolen thing are drawn (the Lantern Choir's lamps, the Gleaner's scarecrows).
export function lighter(geo, keep = 0.4) {
  const P = geo.attributes.position, n = P.count, I0 = geo.index.array, key = new Map(), pid = new Uint32Array(n), G = geo.groups.length ? geo.groups : [{ start: 0, count: I0.length, materialIndex: 0 }];
  for (let i = 0; i < n; i++) { const k = P.getX(i).toFixed(5) + ',' + P.getY(i).toFixed(5) + ',' + P.getZ(i).toFixed(5); let p = key.get(k); if (p === undefined) key.set(k, p = i); pid[i] = p; }
  let T = []; for (const g of G) for (let i = g.start; i < g.start + g.count; i += 3) T.push([I0[i], I0[i + 1], I0[i + 2], g.materialIndex]);
  T = T.filter(t => pid[t[0]] !== pid[t[1]] && pid[t[1]] !== pid[t[2]] && pid[t[0]] !== pid[t[2]]);
  const goal = T.length * keep, Q = new Float64Array(n * 10), X = i => P.getX(i), Y = i => P.getY(i), Z = i => P.getZ(i);
  const nor = (a, b, c) => { const ux = X(b) - X(a), uy = Y(b) - Y(a), uz = Z(b) - Z(a), vx = X(c) - X(a), vy = Y(c) - Y(a), vz = Z(c) - Z(a); return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  for (const t of T) { const m = nor(t[0], t[1], t[2]), l = Math.hypot(...m) || 1e-12, a = m[0] / l, b = m[1] / l, c = m[2] / l, d = -(a * X(t[0]) + b * Y(t[0]) + c * Z(t[0])), q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) Q[pid[t[k]] * 10 + j] += q[j] * l; }
  const cost = (p, v) => { const x = X(v), y = Y(v), z = Z(v), o = p * 10; return Q[o] * x * x + 2 * Q[o + 1] * x * y + 2 * Q[o + 2] * x * z + 2 * Q[o + 3] * x + Q[o + 4] * y * y + 2 * Q[o + 5] * y * z + 2 * Q[o + 6] * y + Q[o + 7] * z * z + 2 * Q[o + 8] * z + Q[o + 9]; };
  for (let pass = 0; pass < 24 && T.length > goal; pass++) {
    const at = new Map(), L = []; T.forEach((t, k) => { for (let j = 0; j < 3; j++) { const p = pid[t[j]]; let a = at.get(p); if (!a) at.set(p, a = []); a.push(k); } });
    for (const t of T) for (let j = 0; j < 3; j++) { const a = pid[t[j]], b = pid[t[(j + 1) % 3]], ok = a < b; if (ok) { const d2 = (X(a) - X(b)) ** 2 + (Y(a) - Y(b)) ** 2 + (Z(a) - Z(b)) ** 2, c1 = cost(a, b), c2 = cost(b, a); L.push(c1 < c2 ? [a, b, c1 + d2 * 1e-7] : [b, a, c2 + d2 * 1e-7]); } } // (an edge is met once from each side: taken from one)
    L.sort((a, b) => a[2] - b[2]); const used = new Set(), move = new Map(); let gone = 0; const want = T.length - goal;
    for (const [a, b] of L.slice(0, max(50, floor(L.length * 0.4)))) { if (gone >= want) break; if (used.has(a) || used.has(b)) continue;
      const map = new Map(); let ok = true; for (const k of at.get(a)) { const t = T[k], ia = t.findIndex((v, j) => j < 3 && pid[v] === a), ib = t.findIndex((v, j) => j < 3 && pid[v] === b); if (ib >= 0) map.set(t[ia], t[ib]); }
      for (const k of at.get(a)) { const t = T[k], ia = t.findIndex((v, j) => j < 3 && pid[v] === a); if (!map.has(t[ia])) { ok = false; break; } if (t.some((v, j) => j < 3 && pid[v] === b)) continue; const o = nor(t[0], t[1], t[2]), u = [t[0], t[1], t[2]]; u[ia] = map.get(t[ia]); const w = nor(...u), dd = o[0] * w[0] + o[1] * w[1] + o[2] * w[2]; if (dd <= 0.25 * Math.hypot(...o) * Math.hypot(...w)) { ok = false; break; } }
      if (!ok) continue; for (const k of at.get(a)) for (let j = 0; j < 3; j++) used.add(pid[T[k][j]]); used.add(b); for (const [x, y] of map) move.set(x, y); for (let j = 0; j < 10; j++) Q[b * 10 + j] += Q[a * 10 + j]; gone += 2; }
    if (!move.size) break; for (const t of T) for (let j = 0; j < 3; j++) if (move.has(t[j])) t[j] = move.get(t[j]);
    T = T.filter(t => pid[t[0]] !== pid[t[1]] && pid[t[1]] !== pid[t[2]] && pid[t[0]] !== pid[t[2]]);
  }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); const ix = []; let s0 = 0; for (const mi of [...new Set(G.map(q => q.materialIndex))]) { for (const t of T) if (t[3] === mi) ix.push(t[0], t[1], t[2]); g.addGroup(s0, ix.length - s0, mi); s0 = ix.length; }
  g.setIndex(ix); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; return g;
}

// ---------------------------------------------------------------- threads that crawl over a skinned model's surface from a focus point (the snarl's seat inside it)
export function skinThreads(inst, o = {}) {
  const g = inst.mesh.geometry, P = g.attributes.position, Nm = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = P.count;
  g.computeBoundingBox(); const bb = g.boundingBox, size = bb.getSize(V3()), H = Math.max(size.x, size.y, size.z);
  // spatial hash of the vertices
  const cell = H / 40, hash = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  for (let i = 0; i < n; i++) { const k = key(P.getX(i), P.getY(i), P.getZ(i)); let a = hash.get(k); if (!a) hash.set(k, a = []); a.push(i); }
  const near = (p) => { let best = -1, bd = 1e9; const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell);
    for (let r = 1; r <= 3 && best < 0; r++) for (let dz = -r; dz <= r; dz++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const a = hash.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!a) continue; for (const i of a) { const d = (P.getX(i) - p.x) ** 2 + (P.getY(i) - p.y) ** 2 + (P.getZ(i) - p.z) ** 2; if (d < bd) { bd = d; best = i; } } }
    return best; };
  const R = rng(o.seed || 3);
  // focus: given, or the middle of the body a little forward and up
  const F = o.focus ? V3(...o.focus) : V3((bb.min.x + bb.max.x) / 2, bb.min.y + size.y * 0.62, bb.min.z + size.z * 0.62);
  const f0 = near(F), fp = V3(P.getX(f0), P.getY(f0), P.getZ(f0));
  const wOf = i => [[SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)], [SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)]];
  const r0 = H * (o.r || 0.0042), lines = [], step = H * 0.03, len = o.len || 26;
  for (let k = 0; k < (o.count || 7); k++) {
    const pts = [], ws = []; let p = fp.clone(), dir = V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), vi = f0;
    for (let s = 0; s < len * (0.6 + R() * 0.7); s++) {
      const nn = V3(Nm.getX(vi), Nm.getY(vi), Nm.getZ(vi)).normalize();
      dir.addScaledVector(nn, -dir.dot(nn)).add(V3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(0.55)).normalize();
      p.addScaledVector(dir, step); vi = near(p); if (vi < 0) break;
      const q = V3(P.getX(vi), P.getY(vi), P.getZ(vi)), qn = V3(Nm.getX(vi), Nm.getY(vi), Nm.getZ(vi)).normalize();
      p.copy(q); pts.push(q.clone().addScaledVector(qn, H * 0.0062 + r0 * (0.35 + 0.55 * sin(s * 1.9 + k)))); ws.push(wOf(vi)); // it dives under the skin and out again
    }
    if (pts.length > 3) { const thick = k % 3 === 0 ? 2.0 : 1.15; lines.push({ pts, r0: r0 * thick, r1: r0 * thick * 0.4, seed: R(), w: ws, seg: pts.length * 3, heat: t => 0.85 * (1 - sst(0.1, 0.8, t)) + 0.12, fib: 1 }); }
  }
  // the knot where the snarl sits
  const fn = V3(Nm.getX(f0), Nm.getY(f0), Nm.getZ(f0)).normalize();
  for (let k = 0; k < 4; k++) {
    const pts = [], ws = [], a = V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), b = V3().crossVectors(a, V3(R(), R(), R())).normalize(), c = V3().crossVectors(a, b), rr = H * (0.014 + 0.012 * R());
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, w = rr * (1 + 0.3 * cos(3 * t)); pts.push(fp.clone().addScaledVector(a, Math.cos(t) * w).addScaledVector(b, Math.sin(t) * w).addScaledVector(c, sin(3 * t) * rr * 0.35).addScaledVector(fn, rr * 0.4)); ws.push(wOf(f0)); }
    lines.push({ pts, r0: r0 * (k ? 1.0 : 1.8), r1: r0 * (k ? 1.0 : 1.8), seed: R(), w: ws, closed: true, seg: 30, taper: false, heat: 0.8, fib: 1 });
  }
  const geo = tubes(lines, 5);
  const { mat, U } = threadMaterial({ hot: 1.15, wobble: 0.15 });
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.bind(inst.mesh.skeleton, inst.mesh.bindMatrix); mesh.frustumCulled = false;
  const tmpV = V3();
  return {
    mesh, U, update() {},
    focusWorld: () => { tmpV.copy(fp); inst.mesh.applyBoneTransform(f0, tmpV.set(P.getX(f0), P.getY(f0), P.getZ(f0))); inst.mesh.localToWorld(tmpV); return inst.root.parent ? inst.root.parent.worldToLocal(tmpV) : tmpV; },
  };
}

// the snarl: a knot of threads round a socket, with thread legs. o: { size, seed, thing (Object3D in the socket) }
export function makeSnarl(o = {}) {
  const S = o.size || 0.3, seed = o.seed || 7, R = rng(seed), lines = knotLines(S * 0.56, 12, S * 0.026, seed + 3, [1, 0.88, 1]), legs = [];
  const add = (L, at) => { for (const l of L) { for (const p of l.pts) p.add(at); lines.push(l); } };
  for (let k = 0; k < 6; k++) { // thread legs
    const a = k / 6 * Math.PI * 2 + 0.3, hip = V3(Math.cos(a) * S * 0.3, -S * 0.02, Math.sin(a) * S * 0.3), foot = V3(Math.cos(a) * S * 1.25, -S * 0.62, Math.sin(a) * S * 1.25);
    add(legLines(hip, foot, S * 0.034, R(), { strands: 2, fine: 0.8 }), hip); legs.push(a);
  }
  for (let k = 0; k < 6; k++) { // loose ends, reaching up
    const a = R() * 6.28, pts = [V3(Math.cos(a) * S * 0.3, S * 0.2, Math.sin(a) * S * 0.3), V3(Math.cos(a) * S * 0.5, S * 0.6, Math.sin(a) * S * 0.5), V3(Math.cos(a + 0.6) * S * 0.45, S * (0.9 + R() * 0.4), Math.sin(a + 0.6) * S * 0.45)];
    lines.push({ pts, r0: S * 0.018, r1: S * 0.005, seed: R(), seg: 18, heat: [0.4, 0.03], fib: 1, rad: 5 });
  }
  const { mat, U } = threadMaterial({ hot: 1.3, wobble: 1, core: [0, 0, 0, S * 0.26], coreHot: 1.0 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mesh = new THREE.Mesh(tubes(lines, 6), mat); mesh.frustumCulled = false; body.add(mesh);
  // a little cold light in the middle
  const core = ember(S * 0.16); body.add(core);
  if (o.thing) { body.add(o.thing); }
  body.position.y = S * 0.62;
  let t = 0;
  return {
    root, body, U, mat, legs,
    update(dt, alive = 1, move = 'idle') {
      t += dt; body.rotation.y += dt * 0.6; body.position.y = S * 0.62 + Math.sin(t * 3) * S * 0.05;
      body.scale.setScalar(Math.max(0.001, alive)); U.uFade.value = 1 - alive;
      core.scale.setScalar(0.85 + 0.25 * Math.sin(t * 6));
      void move;
    },
  };
}

// ---------------------------------------------------------------- the wraiths, and the crystal they wear
const NOISE3 = `float wH(vec3 p){ p = fract(p * 0.3183 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(wH(i), wH(i + vec3(1,0,0)), f.x), mix(wH(i + vec3(0,1,0)), wH(i + vec3(1,1,0)), f.x), f.y), mix(mix(wH(i + vec3(0,0,1)), wH(i + vec3(1,0,1)), f.x), mix(wH(i + vec3(0,1,1)), wH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
// a lit material that can be struck white (uHit) and dissolve (uFade) with the rest of the figure. frag: more light (uses vRest, vOV, vUv2, wN; adds to totalEmissiveRadiance)
function dress(m, U, key, o = {}) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, o.uni || {});
    s.vertexShader = `uniform float uTime; varying vec3 vRest; varying vec3 vOV; varying vec2 vUv2; ${o.vhead || ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvRest = position; vUv2 = uv; ${o.vert || ''} vOV = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz - transformed;`);
    s.fragmentShader = `uniform float uTime, uHit, uFade; varying vec3 vRest; varying vec3 vOV; varying vec2 vUv2; ${o.fhead || ''}\n` + NOISE3 + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${o.cut || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.frag || ''}\n totalEmissiveRadiance += vec3(1.0, 0.92, 1.0) * uHit * 0.8;
        if (uFade > 0.0) { float dd = wN(vRest * 4.0); if (dd < uFade) discard; totalEmissiveRadiance += ${o.gone || 'vec3(1.0, 0.80, 0.45)'} * smoothstep(uFade + 0.08, uFade, dd) * 2.4; }`); };
  m.customProgramCacheKey = () => 'gnawDress' + key; return m;
}
// crystal with light deep inside it: three steps into the stone, each a little darker. o: { ice (clear blue ice, else near-black violet), k (light), size (of its grain), pulse }
export function crystalMat(U, o = {}) {
  const ice = !!o.ice, m = new THREE.MeshStandardMaterial({ color: ice ? '#8cabd2' : '#150b20', roughness: ice ? 0.16 : 0.22, metalness: ice ? 0 : 0.25, flatShading: o.flat !== false, transparent: !!o.clear, opacity: o.clear || 1 });
  const g = (1 / (o.size || 0.2)).toFixed(3), p = (o.pulse ?? 1.6).toFixed(2);
  return dress(m, U, 'crystal' + (ice ? 'ice' : '') + g + p + (o.k ?? 1) + (o.key || ''), { ...o.extra, frag: `{ vec3 vo = normalize(vOV), q = vRest * ${g}; float ndv = max(0.0, dot(normal, normalize(vViewPosition))), acc = 0.0, w = 1.0; for (int i = 0; i < 3; i++) { q -= vo * 0.42; acc += pow(wN(q * 1.4 + vec3(0.0, -uTime * 0.05, 0.0)), 8.0) * w; w *= 0.75; }
      float bt = 0.75 + 0.5 * pow(0.5 + 0.5 * sin(uTime * ${p}), 8.0), fr = pow(1.0 - ndv, 3.0), frost = smoothstep(0.55, 0.8, wN(vRest * ${g} * 5.0)) * ${ice ? '0.55' : '0.03'};
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.84, 0.95), frost);
      totalEmissiveRadiance += (${ice ? 'mix(vec3(0.10, 0.20, 0.75), vec3(0.62, 0.80, 1.0), min(1.0, acc * 1.6))' : 'mix(vec3(0.26, 0.02, 0.80), vec3(1.0, 0.10, 0.62), min(1.0, acc * 1.6))'} * acc * 2.2 * bt * (0.35 + 0.65 * ndv) + ${ice ? 'vec3(0.30, 0.42, 0.75) * 0.22' : 'vec3(0.24, 0.08, 0.50) * 0.35'} * fr) * ${(o.k ?? 1).toFixed(2)}; }` });
}
// a rough shard: six-sided, uneven, broken off at its foot, pointed at its head (length 1 along y, about 0.12 across), 30 triangles
export function shardGeometry(seed = 1, wide = 0.12) {
  const R = rng(seed), rings = [[-0.42, 0.55], [-0.18, 1], [0.12, 0.92], [0.34, 0.6]], P = [], I = [], off = [R() - 0.5, R() - 0.5];
  rings.forEach(([y, k], j) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + 0.2 * (R() - 0.5), r = wide * k * (0.75 + 0.5 * R()); P.push(cos(a) * r + off[0] * wide * 0.5 * j * 0.3, y + (R() - 0.5) * 0.10, sin(a) * r + off[1] * wide * 0.5 * j * 0.3); } });
  const lo = P.length / 3; P.push(0, -0.5, 0, off[0] * wide * 0.8, 0.5, off[1] * wide * 0.8);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const a = j * 6 + i, b = j * 6 + (i + 1) % 6; I.push(a, a + 6, b, b, a + 6, b + 6); } for (let i = 0; i < 6; i++) { I.push(lo, i, (i + 1) % 6); I.push(lo + 1, 18 + (i + 1) % 6, 18 + i); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// one mesh of many placed copies: [[geometry, Matrix4, extra attribute values?], ...]
export function together(list, extra = 0) {
  const P = [], N = [], U2 = [], X = [], I = [], v = V3(), n = V3(), nm = new THREE.Matrix3();
  for (const [g, m, x] of list) { const b = P.length / 3, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); if (!(n.lengthSq() > 0.5)) n.set(0, 1, 0); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U2.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (extra) X.push(...x); } for (const i of g.index.array) I.push(b + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); if (extra) g.setAttribute('aX', new THREE.Float32BufferAttribute(X, extra)); g.setIndex(I); return g;
}
const M4 = (p, e, s) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(e), typeof s === 'number' ? V3(s, s, s) : s);

// the wraith: a tall thing with no legs, a shroud of threads hung on nothing, open at the breast where its light is caged behind ribs, a mask with
// seven eyes, a crown of shards, a broken halo, two long arms of twisted cords with claws, and threads trailing out over the ground from under it.
// About its own feet, before its 1.2 scale. o: { rime: true for the one made of frost, time: a uniform }. The joints (body, head, arms' sh, el, hand, halo) turn as the old one's.
export function wraithFigure(o = {}) {
  const rime = !!o.rime, body = new THREE.Group(), meshes = [], uni = { uTime: o.time || CLOCK, uHit: { value: 0 }, uFade: { value: 0 }, uCurse: { value: 1 } }, gone = rime ? 'vec3(0.8, 0.95, 1.0)' : undefined;
  const add = (g, m, p = body) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; p.add(q); meshes.push(q); return q; };
  const HEART = [0, 3.42, 0.12], ice = rime ? 0.85 : 0;
  // its threads: one material for those round the light, one for the rest; both let go together
  const A = threadMaterial({ hot: 1.15, wobble: 0.5, core: [...HEART, 0.42], coreHot: 1.1, coreCol: rime ? '#7a86ff' : '#ff3fc8', pulse: 1.7, ice }), Bm = threadMaterial({ hot: 1.1, wobble: 0.35, ice }); Bm.U.uFade = A.U.uFade; Bm.U.uCut = A.U.uCut; Bm.U.uFlash = A.U.uFlash;
  // the shroud: rings from the shoulders down to a torn hem
  const PR = [[4.42, 0.24, 0.24, 0], [4.28, 0.62, 0.34, 0], [4.05, 0.92, 0.42, -0.02], [3.6, 0.84, 0.50, -0.02], [3.0, 0.62, 0.46, 0], [2.35, 0.40, 0.34, 0.02], [1.8, 0.47, 0.40, 0.0], [1.1, 0.68, 0.60, -0.03], [0.4, 0.92, 0.84, -0.06], [-0.3, 1.12, 1.04, -0.08]];
  const prof = y => { let i = 0; while (i < PR.length - 2 && y < PR[i + 1][0]) i++; const [a, b] = [PR[i], PR[i + 1]], f = min(1, max(0, (a[0] - y) / (a[0] - b[0]))), k = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * k); };
  const lean = y => V3(0.10 * sin(y * 1.5 + 0.4) * (1 - y / 5), y, 0), NA = 38, NY = 24, P = [], UV = [], I = [];
  const skin = (a, y, out = 0) => { const [w, d, z] = prof(y), down = sst(4.0, 0.0, y), fold = 1 + (0.03 + 0.13 * down) * sin(a * 9 + 2.2 * sin(y * 1.3) + 0.8 * sin(a * 2)) + 0.05 * down * sin(a * 17 + y * 3); const front = max(0, sin(a)), hollow = front ** 4 * Math.exp(-((y - 3.42) ** 2) / 0.32) * 0.62; const c = lean(y); return V3(c.x + cos(a) * (w * fold + out), y, z + sin(a) * (d * fold * (1 - hollow) + out)); };
  for (let i = 0; i <= NY; i++) for (let j = 0; j <= NA; j++) { const y = 4.42 - 4.72 * i / NY, a = j / NA * 2 * PI + PI, p = skin(a, y); P.push(p.x, p.y, p.z); UV.push(j / NA, i / NY); }
  for (let i = 0; i < NY; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); sg.setIndex(I); sg.computeVertexNormals();
  const cloth = dress(new THREE.MeshStandardMaterial({ color: rime ? '#6f8296' : '#100718', roughness: rime ? 0.7 : 0.48, side: THREE.DoubleSide }), uni, 'shroud' + (rime ? 'rime' : ''), { gone,
    vert: 'float lw = smoothstep(4.0, -0.3, position.y); transformed.x += sin(uTime * 1.1 + position.y * 2.0) * 0.09 * lw; transformed.z += cos(uTime * 0.9 + position.y * 1.7 + position.x) * 0.08 * lw;',
    cut: 'float wA = vUv2.x * 6.28318, wS = wN(vec3(cos(wA) * 9.0, sin(wA) * 9.0, vRest.y * 0.35)), wF = wN(vec3(cos(wA) * 34.0, sin(wA) * 34.0, vRest.y * 0.9)); if (vUv2.y > 0.62 + 0.42 * wS + 0.10 * wF) discard; if (vUv2.y > 0.30 && wF * 0.6 + wS * 0.4 > 1.02 - 0.42 * vUv2.y) discard;',
    frag: `{ float ndv = abs(dot(normal, normalize(vViewPosition))), gp = smoothstep(0.42, 0.18, wF) * smoothstep(0.25, 0.6, wS); vec3 dh = vRest - vec3(${HEART.map(x => x.toFixed(2)).join(', ')}); float near = 1.0 / (1.0 + dot(dh, dh) * 3.2);
        diffuseColor.rgb *= 0.35 + 1.1 * wF; ${rime ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.82, 0.92), smoothstep(0.45, 0.75, wN(vRest * 7.0)) * 0.7);' : ''}
        float run = smoothstep(0.55, 0.95, wN(vec3(wS * 9.0, vRest.y * 0.8 + uTime * 0.7, 3.0)));
        vec3 lc = ${rime ? 'mix(vec3(0.28, 0.20, 0.95), vec3(0.75, 0.55, 1.0), near)' : 'mix(vec3(0.34, 0.03, 0.85), vec3(1.0, 0.09, 0.60), near)'};
        totalEmissiveRadiance += lc * gp * (0.05 + 0.75 * near * near + 0.55 * run * run) + lc * pow(near, 5.0) * 0.30 + ${rime ? 'vec3(0.22, 0.26, 0.42)' : 'vec3(0.10, 0.035, 0.20)'} * pow(1.0 - ndv, 2.5); }` });
  add(sg, cloth);
  // the light in its breast, and the ribs that cage it
  const heart = ember(0.20, { col: rime ? '#5a4cff' : '#c818c8', hot: rime ? '#dfe4ff' : '#ffc8f0', k: 1.3 }); heart.position.set(HEART[0], HEART[1], HEART[2] + 0.12); body.add(heart); meshes.push(heart);
  const dark = crystalMat(uni, { ice: rime, k: rime ? 0.75 : 0.42, size: 0.42 }), ribG = [];
  const horn = (pts, r0, r1, seg, rad) => { const c = new THREE.CatmullRomCurve3(pts), F = c.computeFrenetFrames(seg, false), q = [], ix = [], uv = []; for (let i = 0; i <= seg; i++) { const t = i / seg, p = c.getPoint(t), r = (r0 + (r1 - r0) * t) * (1 + 0.18 * sin(i * 2.7 + r0 * 90)); for (let j = 0; j < rad; j++) { const a = j / rad * 2 * PI; const v = p.clone().addScaledVector(F.normals[i], cos(a) * r).addScaledVector(F.binormals[i], sin(a) * r); q.push(v.x, v.y, v.z); uv.push(t, j / rad); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad; ix.push(a, b, a + rad, b, b + rad, a + rad); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const one = new THREE.Matrix4();
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const y = 2.72 + k * 0.25, w = 0.60 + sin((k + 1) / 7 * PI) * 0.24; ribG.push([horn([V3(s * 0.08, y + 0.16, -0.46), V3(s * w, y + 0.10, -0.24), V3(s * w * 1.08, y - 0.06, 0.26), V3(s * w * 0.62, y - 0.20, 0.60), V3(s * (0.10 + 0.03 * (k % 2)), y - 0.24 - 0.05 * (k % 3), 0.68)], 0.062, 0.018, 10, 5), one]); }
  add(together(ribG), dark);
  // cords over the shroud: from the neck and the shoulders down its folds, out past the hem and over the ground
  const L = [], rr = rng(rime ? 17 : 11);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI + 0.2, r = 2.5 + (k % 3) - 0.1, dn = rime ? -0.3 : -0.6, pts = [skin(a * 1.0, 4.2, 0.03), skin(a + 0.25, 3.5, 0.05), skin(a + 0.05, 2.5, 0.05), skin(a - 0.15, 1.5, 0.05), skin(a, 0.7, 0.08), V3(cos(a) * r * 0.42, 0.12, sin(a) * r * 0.42), V3(cos(a + 0.12) * r * 0.72, -0.12, sin(a + 0.12) * r * 0.72), V3(cos(a) * r, dn, sin(a) * r)]; L.push({ pts, r0: 0.05, r1: 0.085, seed: k * 0.17, seg: 42, heat: t => 0.55 * (1 - sst(0.05, 0.3, t)) + 0.24 * sst(0.45, 0.6, t) * (1 - sst(0.75, 1, t)) + 0.05, fib: 1, rad: 5 }); }
  for (let k = 0; k < 13; k++) { const a = rr() * 6.28, y0 = 4.3 - rr() * 1.2, y1 = 0.6 - rr() * 0.9, pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, y = y0 + (y1 - y0) * t; pts.push(skin(a + 0.35 * sin(t * 4 + k) * t, max(-0.3, y), 0.03 + 0.10 * t * t)); } const e = pts[6]; pts.push(V3(e.x * 1.25, y1 - 0.35, e.z * 1.25)); L.push({ pts, r0: 0.032, r1: 0.014, seed: rr(), seg: 22, heat: [0.45, 0.04], fib: 1, rad: 4 }); }
  const roots = add(tubes(L, 6), A.mat);
  // the head: a long mask, hollow at the eyes and the cheeks, set in a hood of hanging threads
  const head = new THREE.Group(); head.position.set(0, 4.75, 0.15); body.add(head);
  const EYES = [[0, 0.12, 0.62, 0.075], [-0.2, 0.02, 0.55, 0.055], [0.2, 0.02, 0.55, 0.055], [-0.32, 0.2, 0.38, 0.04], [0.32, 0.2, 0.38, 0.04], [-0.12, -0.15, 0.58, 0.034], [0.14, -0.14, 0.58, 0.034]];
  const mask = new THREE.SphereGeometry(0.55, 28, 22), mp = mask.attributes.position, v = V3(), ao = []; for (let i = 0; i < mp.count; i++) { v.fromBufferAttribute(mp, i); const f = max(0, v.z / 0.55); v.z *= 1.30; v.x *= 0.80 - 0.28 * sst(0.0, -0.55, v.y); if (v.y < 0) { v.y *= 1.55; v.z -= 0.10 * v.y * f; } v.z += 0.10 * f * Math.exp(-(v.x * v.x) / 0.006) * sst(0.35, -0.1, v.y) * sst(-0.6, -0.2, v.y); v.z += 0.07 * f * Math.exp(-((v.y - 0.24) ** 2) / 0.006); // the nose's ridge, the brow
    let k = 0; for (const [x, y, , r] of EYES) k = max(k, f * Math.exp(-((v.x - x * 0.86) ** 2 + (v.y - y) ** 2) / (r * r * 2.6))); k = max(k, 0.55 * f * Math.exp(-((abs(v.x) - 0.24) ** 2 + (v.y + 0.34) ** 2) / 0.012)); k = max(k, 0.7 * f * Math.exp(-(v.x * v.x) / 0.02 - (v.y + 0.56) ** 2 / 0.0025)); v.z -= 0.17 * k; v.x -= 0.03 * k * Math.sign(v.x); ao.push(min(1, k * 1.15), 0); mp.setXYZ(i, v.x, v.y, v.z); }
  mask.setAttribute('uv', new THREE.Float32BufferAttribute(ao, 2)); mask.computeVertexNormals();
  add(mask, dress(new THREE.MeshStandardMaterial({ color: rime ? '#b4c8d8' : '#a394a8', roughness: rime ? 0.3 : 0.42 }), uni, 'mask' + (rime ? 'rime' : ''), { gone, frag: `{ float n = wN(vRest * 5.0), n2 = wN(vRest * 16.0), k = vUv2.x, cr = smoothstep(0.035, 0.0, abs(n - 0.5)) * smoothstep(0.45, 0.6, wN(vRest * 2.3 + 4.0)); float back = smoothstep(0.15, -0.15, vRest.z);
      diffuseColor.rgb *= (0.45 + 0.75 * n2 * n + 0.25 * smoothstep(-0.7, 0.4, vRest.y)) * (1.0 - 0.93 * k) * (1.0 - 0.8 * cr) * (1.0 - 0.9 * back);
      totalEmissiveRadiance += ${rime ? 'vec3(0.45, 0.35, 1.0)' : 'vec3(0.95, 0.08, 0.62)'} * (cr * 0.30 * smoothstep(0.35, 0.8, wN(vRest * 3.0 + vec3(0.0, uTime * 0.4, 0.0))) + k * k * 0.10); }` }), head);
  const eyeG = []; for (const [x, y, z, r] of EYES) { const g = new THREE.SphereGeometry(r * 0.66, 8, 6); let bz = 0, bd = 9; for (let i = 0; i < mp.count; i++) { if (mp.getZ(i) < 0) continue; const d = (mp.getX(i) - x * 0.86) ** 2 + (mp.getY(i) - y) ** 2; if (d < bd) { bd = d; bz = mp.getZ(i); } } eyeG.push([g, new THREE.Matrix4().makeTranslation(x * 0.86, y, bz + r * 0.25)]); }
  const eyes = add(together(eyeG), new THREE.MeshBasicMaterial({ color: new THREE.Color(rime ? '#c8b0ff' : '#ff7ae4').multiplyScalar(2.4) }), head);
  const hair = []; for (let k = 0; k < 13; k++) { const a = PI + (k / 12) * PI + 0.0, s = cos(a), top = V3(s * 0.40, 0.34 + 0.16 * abs(sin(a)), -0.02 + 0.42 * sin(a)); hair.push({ pts: [V3(s * 0.10, 0.52, 0.26), top, V3(s * 0.52, -0.15, 0.10 + 0.34 * sin(a)), V3(s * 0.62, -0.75 - 0.2 * (k % 3), 0.10 + 0.46 * sin(a)), V3(s * 0.70, -1.35 - 0.35 * (k % 4), 0.06 + 0.60 * sin(a))], r0: 0.085, r1: 0.03, seed: 0.05 + k * 0.21, seg: 12, heat: 0, fib: 1, rad: 5 }); }
  add(tubes(hair, 5), Bm.mat, head);
  // the crown: shards
  const crown = new THREE.Group(); head.add(crown); const crownMat = rime ? crystalMat({ ...uni, uFade: { value: 0 } }, // (its crown is what is left of it: it does not dissolve)
    { ice: true, k: 0.9, size: 0.2, clear: 0.86, key: 'crown' }) : dark;
  for (let k = 0; k < 11; k++) { const a = -1.2 + k / 10 * 2.4, len = 0.8 + sin(k / 10 * PI) * 1.3, sh = add(shardGeometry(40 + k, 0.10 / (len * 0.95) * (0.8 + 0.25 * (k % 3))), crownMat, crown); sh.scale.setScalar(len * 0.95); sh.position.set(sin(a) * 0.45, 0.35 + cos(a) * 0.4 + len * 0.3, -0.15); sh.rotation.z = -a * 0.8; sh.rotation.x = -0.3; sh.userData.rest = { p: sh.position.clone(), r: sh.rotation.clone() }; }
  // the broken halo behind its head
  const halo = new THREE.Group(); halo.position.set(0, 4.9, -0.6); body.add(halo);
  { const l = []; for (let k = 0; k < 18; k++) { if (k % 6 === 5) continue; const a = k / 18 * PI * 2, big = k % 6 === 2 ? 1.35 : 1; l.push([shardGeometry(70 + k, 0.16), M4(V3(cos(a) * 1.5, sin(a) * 1.5, 0), new THREE.Euler(0, 0.3 * (k % 2), a + 0.08), V3(0.55 * big, 0.56 * big, 0.4))]); } add(together(l), dark, halo); }
  // the arms: cords twisted round nothing, a knot at the elbow, claws
  const arms = [], twist = (p, r, n, rk, seed, h0, h1) => { const c = new THREE.CatmullRomCurve3(p), out = [], F = c.computeFrenetFrames(10, false); for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = k / n * 2 * PI + t * 4.2 + seed, w = r * (0.55 + 0.75 * sin(PI * min(1, t * 1.05)) ** 0.8) * (1 - 0.35 * t); q.push(c.getPoint(t).addScaledVector(F.normals[i], cos(a) * w).addScaledVector(F.binormals[i], sin(a) * w)); } out.push({ pts: q, r0: rk, r1: rk * 0.75, seed: seed + k * 0.23, seg: 16, heat: [h0, h1], fib: 1, rad: 5, hold: true, fuzz: k === 0 }); } return out; };
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.95, 4.0, 0.05); body.add(sh);
    const up = [V3(-s * 0.18, 0.10, -0.02), V3(s * 0.18, -0.16, 0.08), V3(s * 0.5, -0.6, 0.2), V3(s * 0.7, -1.4, 0.3)], L1 = twist(up, 0.115, 4, 0.062, 0.2, 0.4, 0.08); for (const l of knotLines(0.24, 4, 0.034, 31 + s, [1, 1, 1], 3, { heat: 0.3, fine: 0.36 })) L1.push(l);
    for (let k = 0; k < 4; k++) { const t = 0.35 + 0.2 * k, p0 = up[1].clone().lerp(up[3], t); L1.push({ pts: [p0, p0.clone().add(V3(s * 0.08, -0.35, -0.05)), p0.clone().add(V3(s * 0.05, -0.8 - 0.25 * (k % 2), -0.12))], r0: 0.026, r1: 0.008, seed: k * 0.31, seg: 10, heat: 0.08, fib: 1, rad: 4 }); } // tatters hanging off it
    add(tubes(L1, 5), Bm.mat, sh);
    const el = new THREE.Group(); el.position.set(s * 0.7, -1.4, 0.3); sh.add(el); const L2 = twist([V3(0, 0, 0), V3(s * 0.1, -0.7, 0.4), V3(0, -1.3, 0.8)], 0.075, 4, 0.042, 0.5, 0.08, 0.5); for (const l of knotLines(0.15, 3, 0.024, 61 + s, [1, 1, 1], 3, { heat: 0.4, fine: 0.34 })) L2.push(l); add(tubes(L2, 5), Bm.mat, el);
    const hand = new THREE.Group(); hand.position.set(0, -1.3, 0.8); el.add(hand);
    const cl = []; for (let f = 0; f < 5; f++) { const q = (f - 2) * s, sp = f === 0 || f === 4 ? 1 : 0; cl.push([horn([V3(q * 0.03, 0.06, -0.04), V3(q * 0.075, -0.22, 0.10 + 0.03 * sp), V3(q * 0.115, -0.50, 0.12), V3(q * 0.12, -0.86 + 0.10 * sp, -0.06)], 0.046, 0.006, 8, 5), one]); } add(together(cl), dark, hand);
    arms.push({ sh, el, hand, s });
  }
  // shards of dark crystal turning slowly close round it, never farther out than its own arms reach, and gone before they could cross the eye of someone near
  const sl = []; for (let k = 0; k < 8; k++) sl.push([shardGeometry(90 + k, 0.17), M4(V3(), new THREE.Euler(k, k * 2, 0), 0.42 + 0.16 * (k % 3)), [k / 8 * 6.283, 1.55 + 0.22 * (k % 3), 2.9 + 1.5 * ((k * 0.37) % 1)]]);
  const ringM = crystalMat(uni, { ice: rime, k: rime ? 0.8 : 0.6, size: 0.3, key: 'orbit', extra: { vhead: 'attribute vec3 aX;', vert: `{ float a = aX.x + uTime * 0.5, t = uTime * 0.6 + aX.x, c = cos(t), s = sin(t); transformed.xz = mat2(c, -s, s, c) * transformed.xz; vec3 o = vec3(cos(a) * aX.y, aX.z + 0.28 * sin(a * 2.0 + aX.x), sin(a) * aX.y); float far = -(modelViewMatrix * vec4(o, 1.0)).z / length(modelViewMatrix[0].xyz); transformed = transformed * smoothstep(3.5, 6.5, far) + o; }` } });
  const shards = add(together(sl, 3), ringM);
  const tris = () => meshes.reduce((s, m) => s + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);
  return { body, head, arms, halo, crown, eyes, heart, shards, roots, M: { uniforms: uni }, tMat: { uniforms: A.U }, threads: [A.U, Bm.U], meshes, tris: tris() };
}
