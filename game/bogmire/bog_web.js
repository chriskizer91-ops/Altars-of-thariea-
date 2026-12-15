// Bogmire Fen (wave 2, look pass): the Lantern Choir's web over the dark heart, drawn as threads.
// Eleven Altars' Heart (chapter/bogmire/heart.js, used unchanged) strings the web as 44 even spokes and five full
// rings of bright additive violet. In this page, from the landing, that read as a bright magenta wire dome: a
// debug mesh, not a web. Its lore (heart.js head; docs/lore/3-places.md 3) is "threads strung from thicket to
// thicket", "from the thicket tops to a knot high over the island". So here, in the fen's own file, the same web
// is drawn again as that: about thirty threads, each from the top of one drowned thicket of the ring, sagging up to
// one knot over the island, and short, broken cross-threads between neighbours, at uneven heights, in a dull
// violet that the fen's haze takes. Only the drawing changes: the web's shape for the witches (Heart.webH, the
// ceiling and the wall in Heart.update), its fall when the Choir is cut loose (Heart.dropWeb) and its colour's hue
// are Eleven Altars' own. A call he can overrule (the brightness: WEB.dim).
import * as THREE from 'three';
import { HEART } from './bog_sites.js';

export const WEB = { threads: 30, dim: 0.42, colour: '#b27ad6', cross: 0.55 };

export function restyleWeb(heart) {
  const C = heart.S.heart, H = r => heart.webH(r), list = heart.thick.list;
  let s = 41; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  // the thicket tops on the outer side of the ring, one per thread, in turn round the heart
  const outer = list.map(([x, y, z]) => ({ x, z, a: Math.atan2(z - C.z, x - C.x), r: Math.hypot(x - C.x, z - C.z) }))
    .filter(p => p.r > (HEART.band[0] + HEART.band[1]) / 2).sort((a, b) => a.a - b.a);
  const step = Math.max(1, Math.floor(outer.length / WEB.threads)), anchors = outer.filter((_, i) => i % step === 0);
  const knot = { x: C.x + (R() - 0.5) * 4, y: H(0) + 1.5, z: C.z + (R() - 0.5) * 4 };
  const pts = [], N = 12;
  // a thread: from the thicket top (about 4 m over the water) to the knot, sagging under the web's own height
  const thread = anchors.map(p => {
    const top = { x: p.x, y: C.wl + 3.5 + R() * 2, z: p.z }, sag = 1.2 + R() * 2.2, out = [];
    for (let i = 0; i <= N; i++) { const f = i / N, x = top.x + (knot.x - top.x) * f, z = top.z + (knot.z - top.z) * f, r = Math.hypot(x - C.x, z - C.z);
      const y = Math.min(H(Math.min(r, HEART.web)) - 0.4, top.y + (knot.y - top.y) * Math.sqrt(f)) - sag * Math.sin(Math.PI * f); out.push([x, y, z]); }
    return out;
  });
  for (const t of thread) for (let i = 0; i < N; i++) pts.push(...t[i], ...t[i + 1]);
  // cross-threads: from a point on one thread to a nearby point on the next, sagging, not on every pair
  for (let k = 0; k < thread.length; k++) { const a = thread[k], b = thread[(k + 1) % thread.length];
    for (let i = 2; i < N - 1; i++) { if (R() > WEB.cross) continue; const j = Math.max(1, Math.min(N - 1, i + Math.round((R() - 0.5) * 2))), p = a[i], q = b[j], sag = 0.5 + R() * 1.2; let prev = p;
      for (let m = 1; m <= 4; m++) { const f = m / 4, c = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f - sag * Math.sin(Math.PI * f), p[2] + (q[2] - p[2]) * f]; pts.push(...prev, ...c); prev = c; } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  heart.webLines.geometry.dispose(); heart.webLines.geometry = g;
  const m = heart.webMat; m.color = new THREE.Color(WEB.colour); m.blending = THREE.NormalBlending; m.fog = true; m.needsUpdate = true;
  return { threads: thread.length, segments: pts.length / 6 };
}

// after Heart.update (which sets the web's opacity each frame): the same pulse and fall, dimmer
// (second wave-2 helper) and fading with the camera's distance: from the landing, a few hundred metres off, the
// one-pixel threads still read as a violet tent on the skyline; close by (inside about 90 m, the thickets' outer edge is 67 m) they are as before.
export const WEB_FAR = { near: 90, far: 260, least: 0.15 };
export function dimWeb(heart, cam) {
  let k = 1; const C = heart.S.heart;
  const p = cam && (cam.position || cam);      // (marks.update is given the camera's position)
  if (p && p.x !== undefined && C) { const d = Math.hypot(p.x - C.x, p.z - C.z); k = Math.max(WEB_FAR.least, Math.min(1, 1 - (d - WEB_FAR.near) / (WEB_FAR.far - WEB_FAR.near) * (1 - WEB_FAR.least))); }
  heart.webMat.opacity *= WEB.dim * k;
}
