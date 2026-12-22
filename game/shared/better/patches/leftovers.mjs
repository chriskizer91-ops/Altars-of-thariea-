// The last weak landmarks in real models (Dec 22, 2026; tools/models/places/leftovers.py makes them). Every place keeps its spot, its size and
// what is solid in it: the older games' simple shapes are still built where they are needed for that, and only what is seen is changed.
const BOG = 'chapter/bogmire/landmarks.js', MERE = 'chapter/mirrormere/island.js', HWL = 'chapter/heartwood/landmarks.js', HWM = 'chapter/heartwood/mats.js', ISLE = 'src/landmarks.js';
export const PATCHES = [
  // ---- Bogmire Fen: the lamp-poles, the stilts and fallen walkways, the ferry, the eel weirs, the bell buoy, the peat cutters' huts
  [BOG, "import { windowGlow } from '../../kits/ruins/glow.js';\n", `import { windowGlow } from '../../kits/ruins/glow.js';
import HUTS from 'better-kits/boghuts.baked.js'; import BUOY from 'better-kits/bogbuoy.baked.js'; import BELL from 'better-kits/bogbell.baked.js'; import WEIR from 'better-kits/bogweir.baked.js'; import RAFT from 'better-kits/bograft.baked.js';
import POST from 'better-kits/bogpost.baked.js'; import WALK from 'better-kits/bogwalk.baked.js'; import LINK from 'better-kits/bogchain.baked.js'; import LAMP from 'better-kits/boglamp.baked.js';
const put = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// takes the simple shapes out of a place (all but \`keep\`) and stands the made pieces there: [piece, matrix or matrices]; each has its far model
function dress(lm, grp, list, keep) {
  for (const c of [...grp.children]) if (c.isMesh && c !== keep) grp.remove(c);
  const part = lm.parts.find(p => p.grp === grp); part.lod = [];
  for (const [D, M] of list) {
    const two = [0, 1].map(l => { const g = bakedGeometry(D, l), m = Array.isArray(M) ? new THREE.InstancedMesh(g, bakedMaterial(D, {}), M.length) : new THREE.Mesh(g, bakedMaterial(D, {}));
      if (Array.isArray(M)) { M.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); } else { m.matrix.copy(M); m.matrix.decompose(m.position, m.quaternion, m.scale); } m.visible = l === 0; grp.add(m); return m; });
    part.lod.push(two); (lm.lods ||= []).push({ farObj: two[1] });
  }
  grp.updateMatrixWorld(true);
}
`],
  // the lamp-poles: one made pole, stood at every spot at its own height, its arm toward the dark heart as before; the flame stands in its fire basket
  [BOG, "      g.translate(0, ht / 2, 0); g.rotateZ(tilt);", "      (this.lampAt ||= []).push(put(p.x, y, p.z, 0, a, 0, 1, ht / 3.92, 1));\n      g.translate(0, ht / 2, 0); g.rotateZ(tilt);"],
  [BOG, "fy = y + ht - 0.42,", "fy = y + ht - 0.74,"],
  [BOG, "    const pm = new THREE.Mesh(mergeGeometries(poleG), bogOakM); this.scene.add(pm); this.tris += pm.geometry.attributes.position.count / 3;\n",
    "    if (this.lampAt) { const lm = this.lampMesh = new THREE.InstancedMesh(bakedGeometry(LAMP, 0), bakedMaterial(LAMP, {}), this.lampAt.length); this.lampAt.forEach((m, i) => lm.setMatrixAt(i, m)); lm.computeBoundingSphere(); this.tris += LAMP.near.tris * this.lampAt.length; }\n"],
  [BOG, "this.grp = new THREE.Group(); for (const p of this.parts)", "this.grp = new THREE.Group(); if (this.lampMesh) this.grp.add(this.lampMesh); for (const p of this.parts)"],
  // the stilt town's stilts and walkways
  [BOG, "        cyl(grp, bogOakM, 0.12, 0.16, top - bed, x, (top + bed) / 2, z, 5, (R() - 0.5) * 0.25, (R() - 0.5) * 0.25); }",
    "        (this.stilts ||= []).push(put(x, bed - 0.4, z, (R() - 0.5) * 0.25, k * 2.4, (R() - 0.5) * 0.25, 0.8 + (k % 5) * 0.08, (top - bed + 0.4) / 4, 0.8 + (k % 5) * 0.08)); }"],
  [BOG, "box(grp, greyWoodM, 0.8, 0.08, 5 + R() * 4, Math.cos(a) * r, L + 0.02, Math.sin(a) * r, R() * 3, (R() - 0.5) * 0.1, (R() - 0.5) * 0.1); }\n",
    "{ const len = 5 + R() * 4, ry = R() * 3; (this.walks ||= []).push(put(Math.cos(a) * r, L + 0.05, Math.sin(a) * r, (R() - 0.5) * 0.1, ry, (R() - 0.5) * 0.1, 1, 1, len / 6)); } }\n"],
  [BOG, "    this.houseList = houses;\n", "    this.houseList = houses;\n    dress(this, this.parts[this.parts.length - 1].grp, [[POST, this.stilts], [WALK, this.walks]]);\n"],
  // the ferry: two posts, a chain of real links wound round them, the sunk raft
  [BOG, "      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 5, false), rustM); grp.add(tube);\n", "      this.chainPts = pts;\n"],
  [BOG, "    this.ferryRaft = {", `    { const g = this.parts[this.parts.length - 1].grp, C = this.chainPts, wind = (q, s) => { const o = [], d = C[s > 0 ? 1 : C.length - 2].clone().sub(q), a0 = Math.atan2(d.z, d.x) + s * Math.PI / 2; for (let i = 0; i <= 14; i++) { const a = a0 + s * (14 - i) / 14 * 11; o.push(V3(q.x + Math.cos(a) * 0.21, q.y - 0.10 - (14 - i) * 0.026, q.z + Math.sin(a) * 0.21)); } return s > 0 ? o : o.reverse(); };
      const cv = new THREE.CatmullRomCurve3([...wind(C[0], 1), ...C.slice(1, -1), ...wind(C[C.length - 1], -1)]), len = cv.getLength(), n = Math.round(len / 0.305), links = [], up = V3(0, 1, 0);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = cv.getPointAt(u), t = cv.getTangentAt(u), s = V3().crossVectors(up, t).normalize(), b = V3().crossVectors(t, s), w = (i % 2) * Math.PI / 2 + 0.5 + 0.25 * Math.sin(i * 1.7); const y = s.clone().multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)), z = V3().crossVectors(t, y); links.push(new THREE.Matrix4().makeBasis(t, y, z).setPosition(p)); }
      const rx = (A.x - F.x) * 0.72, rz = (A.z - F.z) * 0.72;
      dress(this, g, [[POST, [put(A.x - F.x, ya - 1.3, A.z - F.z, 0, 0.4, 0, 1.25, 0.95, 1.25), put(B.x - F.x, yb - 1.3, B.z - F.z, 0, 2.6, 0, 1.25, 0.95, 1.25)]], [LINK, links], [RAFT, put(rx, L - 0.32, rz, 0.18, F.yaw, 0.05)]]); }
    this.ferryRaft = {`],
  [BOG, "    }, { r: 18, name: 'The eel weirs', say: 'The eel weirs: stakes and wattle across the channel, the traps still set. Something long and pale is caught on a stake.' });\n",
    "    }, { r: 18, name: 'The eel weirs', say: 'The eel weirs: stakes and wattle across the channel, the traps still set. Something long and pale is caught on a stake.' });\n    dress(this, this.parts[this.parts.length - 1].grp, [[WEIR, put(0, L, 0, 0, Wr.yaw - Math.PI / 2, 0, (Wr.w + 2) / 11, 1, 1)]]);\n"],
  [BOG, "    grp.position.y = L - 0.25; this.buoyGrp = grp;", "    dress(this, grp, [[BUOY, put(0, 0, 0)]], this.bell); this.bell.geometry = bakedGeometry(BELL, 0); this.bell.material = bakedMaterial(BELL, {});\n    grp.position.y = L - 0.25; this.buoyGrp = grp;"],
  // (the huts' roofs met in a valley, not a ridge: both slopes turned over; what is solid with them)
  [BOG, "0, 2.05, -0.85, 0, 0.55); box(h, turfM, 4.0, 0.3, 2.3, 0, 2.05, 0.85, 0, -0.55); };", "0, 2.05, -0.85, 0, -0.55); box(h, turfM, 4.0, 0.3, 2.3, 0, 2.05, 0.85, 0, 0.55); };"],
  [BOG, "    this.solid(grp);\n  }\n  // the mire", "    this.solid(grp); dress(this, grp, [[HUTS, put(0, 0, 0)]]);\n  }\n  // the mire"],
  [BOG, "    for (const p of this.parts) p.grp.visible = Math.hypot(cam.x - p.x, cam.z - p.z) < p.r + 520;\n",
    "    for (const p of this.parts) { const d = Math.hypot(cam.x - p.x, cam.z - p.z), far = d > p.r + (this.quality === 'phone' ? 45 : 80); p.grp.visible = d < p.r + 520; if (p.lod && far !== p.isFar) { p.isFar = far; for (const [a, b] of p.lod) { a.visible = !far; b.visible = far; } } }\n"],
  // ---- Mirrormere: the broken pillars of the drowned island's ring
  [MERE, "import { fbm, noise } from '../../noise.js';\n", "import { fbm, noise } from '../../noise.js';\nimport { bakedGeometry, bakedMaterial } from '../../edges/bake/baked.js';\nimport PILLAR from 'better-kits/merepillar.baked.js'; import CAPITAL from 'better-kits/merecapital.baked.js';\n"],
  [MERE, "const m = new THREE.Mesh(g, mat); grp.add(m); solids.add(g); tris += g.index.count / 3;", "solids.add(g); { const m = new THREE.Mesh(bakedGeometry(PILLAR, 0), bakedMaterial(PILLAR, {})); m.position.set(x, I.base - 0.2 + ht - 4.4, z); m.rotation.set(0.05 * Math.sin(k * 2.7), k * 2.1, 0.05 * Math.cos(k * 1.9)); m.userData.pillar = { x, z }; grp.add(m); tris += PILLAR.near.tris; }"],
  [MERE, "const cap = new THREE.BoxGeometry(1.3, 0.35, 0.6); cap.rotateY(a + 0.4); cap.rotateZ(0.5); cap.translate(x + 0.6, I.base + 0.1, z + 0.4); grp.add(new THREE.Mesh(cap, mat)); tris += 12;", "const cap = new THREE.Mesh(bakedGeometry(CAPITAL, 0), bakedMaterial(CAPITAL, {})); cap.position.set(x + 0.95, I.base + 0.32, z + 0.7); cap.rotation.set(0.5, a + 0.4, 0.6); grp.add(cap); tris += CAPITAL.near.tris;"],
  // ---- the Heartwood: its bark and stone read as bark and stone (the night pictures they are painted from are purple and near black), moss on what faces up;
  //      the fallen belfry and the town gate as real masonry (what is solid stays the same blocks)
  [HWM, "        vec3 c=pow(t,vec3(2.2))*uTint*uGain;\n", "        vec3 c0=pow(t,vec3(2.2)); float l0=dot(c0,vec3(.3,.4,.3)); vec3 c=mix(c0,vec3(l0)*uWarm,.88)*uTint*uGain;\n        { float up=smoothstep(.25,.85,N.y+(h-.4)*1.2)*uMossy; c=mix(c,vec3(.30,.42,.13)*(.10+1.5*l0*uGain),up*.75); }\n"],
  [HWM, "uniform sampler2D uMap; uniform vec3 uTint;", "uniform sampler2D uMap; uniform vec3 uWarm; uniform float uMossy; uniform vec3 uTint;"],
  [HWM, "uMap: { value: photo(key) },", "uMap: { value: photo(key) }, uWarm: { value: new THREE.Vector3(...(key === 'bark' ? [3.1, 2.5, 2.0] : key === 'stone' ? [1.30, 1.22, 1.08] : [0.95, 1.25, 0.60])) }, uMossy: { value: key === 'moss' ? 0 : key === 'bark' ? 0.8 : 0.5 },"],
  [HWL, "import TRUNK from '../../edges/bake/trunk.baked.js';\n", "import TRUNK from '../../edges/bake/trunk.baked.js';\nTRUNK.meta.walls = 1;      // (no white edge light down the great trunks and over their leaves)\nimport BELFRY from 'better-kits/belfry.baked.js'; import GATE from 'better-kits/hwgate.baked.js';\n// a made piece at x, y, z, turned by ry: near and far models\nfunction piece(D, x, y, z, ry, d = 90) { const L = new THREE.LOD(); L.addLevel(new THREE.Mesh(bakedGeometry(D, 0), bakedMaterial(D, {})), 0); L.addLevel(new THREE.Mesh(bakedGeometry(D, 1), bakedMaterial(D, {})), d); L.position.set(x, y, z); L.rotation.y = ry; L.updateMatrixWorld(true); return L; }\n"],
  [HWL, "g.rotateY(R() * 0.8); g.rotateZ((R() - 0.5) * 0.4); g.translate(-d * 0.98 + (R() - 0.5), 0.45, (R() - 0.5) * 1.6);", "R(); R(); R(); R(); g.rotateZ([-0.1, 0.15, -0.05, -0.18, 0.1, -0.12][k]); g.rotateY([0.5, 0.2, 0.7, 0.1, 0.6, 0.35][k]); g.translate(-d * 0.98, 0.45, -[0.5, -0.4, 0.3, -0.6, 0.45, -0.1][k]);"],
  [HWL, "g.rotateY(th); g.translate(T.x, y - 0.2, T.z); return g; }));\n    grp.add(new THREE.Mesh(m, this.stone)); this.solid(m);", "g.rotateY(th); g.translate(T.x, y - 0.2, T.z); return g; }));\n    this.solid(m); grp.add(piece(BELFRY, T.x, y - 0.2, T.z, th));"],
  [HWL, "g.rotateY(Gt.yaw); g.translate(Gt.x, y - 0.1, Gt.z); return g; }));\n    grp.add(new THREE.Mesh(m, this.stone)); this.solid(m);", "g.rotateY(Gt.yaw); g.translate(Gt.x, y - 0.1, Gt.z); return g; }));\n    this.solid(m); grp.add(piece(GATE, Gt.x, y - 0.1, Gt.z, Gt.yaw));"],
  // ---- Home Isle: the garden's pavilion and benches and the beacon's post are made pieces now, stood by isle_marks.js at the spots given to o.put; its
  //      trees are Christopher's own birches and oaks (isle_marks.js too). What is solid, the lights and the star globe stay
  [ISLE, "for (const [kind, tx, tz, ts, ry] of o.trees || []) { const t = o.treeGeo[kind].clone();", "for (const [kind, tx, tz, ts, ry] of o.trees || []) { if (o.put) { o.put(kind, tx, top(tx, tz) - 0.15, tz, ry, ts); K.cyl(0.35 * ts, 0.3 * ts, 4 * ts, [tx, top(tx, tz), tz], 8); continue; } const t = o.treeGeo[kind].clone();"],
  [ISLE, "if (o.garden) gardenMore(A, K, top, Rn);", "if (o.garden) gardenMore(A, K, top, Rn, o.put);"],
  [ISLE, "function gardenMore(A, K, top, Rn) {\n", "function gardenMore(A, K, top, Rn, put) {\n  const Q = put ? { add() { } } : A;      // (what the made pieces stand in for)\n"],
  [ISLE, "  A.add(polySlab(3.5, 0.45, 12, 3, 0.01), stoneCol(['#8a84a8', '#d8d0f0'], 0.15, 3), 0, [px, py + 0.08, pz]);", "  if (put) put('pavilion', px, py, pz, 0, 1);\n  Q.add(polySlab(3.5, 0.45, 12, 3, 0.01), stoneCol(['#8a84a8', '#d8d0f0'], 0.15, 3), 0, [px, py + 0.08, pz]);"],
  [ISLE, "    A.add(lathe([[0.24, 0], [0.24, 0.12], [0.17, 0.25],", "    Q.add(lathe([[0.24, 0], [0.24, 0.12], [0.17, 0.25],"],
  [ISLE, "for (let i = 0; i < 3; i++) A.add(new THREE.TorusGeometry(0.15, 0.012, 4, 18)", "for (let i = 0; i < 3; i++) Q.add(new THREE.TorusGeometry(0.15, 0.012, 4, 18)"],
  [ISLE, "  A.add(new THREE.TorusGeometry(3.05, 0.13, 8, 72)", "  Q.add(new THREE.TorusGeometry(3.05, 0.13, 8, 72)"],
  [ISLE, " A.add(tube(pts, 0.055, 26, 5), GOLD, 0.3); }", " Q.add(tube(pts, 0.055, 26, 5), GOLD, 0.3); }"],
  [ISLE, "  A.add(block(1.6, 0.42, 0.5, {", "  Q.add(block(1.6, 0.42, 0.5, {"],
  [ISLE, "y = top(x, z); A.add(block(1.7, 0.12, 0.5, {", "y = top(x, z); if (put) put('bench', x, y, z, -a + PI / 2, 1); Q.add(block(1.7, 0.12, 0.5, {"],
  [ISLE, "for (const sd of [-0.6, 0.6]) A.add(block(0.16, 0.45, 0.42, {", "for (const sd of [-0.6, 0.6]) Q.add(block(0.16, 0.45, 0.42, {"],
  [ISLE, "function beacon(A, K) {\n", "function beacon(A, K, o = {}) {\n  const Q = o.put ? { add() { } } : A; if (o.put) o.put('beacon', 0, 0, 0, 0, 1);\n"],
  [ISLE, "  A.add(tube([V3(0, -0.3, 0), V3(0.05, 3, 0.02), V3(0, 6, 0)]", "  Q.add(tube([V3(0, -0.3, 0), V3(0.05, 3, 0.02), V3(0, 6, 0)]"],
  [ISLE, "const a = k / 4 * TAU; A.add(wire([V3(0, 5.6, 0),", "const a = k / 4 * TAU; Q.add(wire([V3(0, 5.6, 0),"],
  [ISLE, "  A.add(polySlab(1.1, 0.4, 6, 2, 0.03),", "  Q.add(polySlab(1.1, 0.4, 6, 2, 0.03),"],
  // the soft edge light of pieces marked `walls` (patches/ruins.mjs) looked at a leaf's far side as an edge: whole crowns of the great trunks stood white
  ['src/edges/bake/baked.js', '        #if VIEW == 1\n', '        #ifdef WALLS\n        if(dot(n,uCam-vW)<0.) n=-n;\n        #endif\n        #if VIEW == 1\n'],
  // the glow round the Rootway trees' feet and the chapel's straylight were hard flat rings: now soft, dappled, and lying on the ground
  [HWL, "const glowM = (c, k = 1.6) =>", "const softGlow = (g, ax, az, y, W, r0, r1, seed) => { const P = g.attributes.position, C = new Float32Array(P.count * 4); g.rotateX(-Math.PI / 2); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), u = Math.min(1, Math.max(0, (r - r0) / (r1 - r0))), a = (1 - u) * (1 - u) * Math.min(1, u * 8 + (r0 ? 0 : 1)) * (0.75 + 0.75 * fbm(x * 0.9 + seed, z * 0.9, 3)); C[i * 4] = C[i * 4 + 1] = C[i * 4 + 2] = 1; C[i * 4 + 3] = Math.max(0, a); if (W) P.setY(i, W.h(ax + x, az + z) - y + 0.14); } g.setAttribute('color', new THREE.BufferAttribute(C, 4)); return g; };\nconst glowM = (c, k = 1.6) =>"],
  [HWL, "const disc = new THREE.Mesh(new THREE.RingGeometry(t.r + 0.6, t.r + 2.2, 40), glowM('#7affa8', 1.0)); disc.rotation.x = -Math.PI / 2; disc.position.set(t.x, y + 0.35, t.z); disc.material.opacity = 0;", "const disc = new THREE.Mesh(softGlow(new THREE.RingGeometry(t.r * 0.8, t.r + 4.6, 72, 16), t.x, t.z, y, W, t.r * 0.8, t.r + 4.6, t.x), glowM('#7affa8', 1.0)); disc.position.set(t.x, y, t.z); disc.material.vertexColors = true; disc.material.opacity = 0;"],
  [HWL, "const pool = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), glowM('#ffc070', 1.2)); pool.rotation.x = -Math.PI / 2;", "const pool = new THREE.Mesh(softGlow(new THREE.RingGeometry(0.01, 2.6, 40, 10), 0, 0, 0, null, 0, 2.6, 5), glowM('#ffc070', 1.2)); pool.material.vertexColors = true;"],
];
