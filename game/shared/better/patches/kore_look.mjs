// Kore refined (Dec 22, 2026). Christopher: Opus 5.6 helpers look at the witches "for an improvement pass", "make it even more beautiful than it already is".
// A refine, not a redesign: her costume, colours, size, bones and moves are not touched. Changes copies of Coven's jester_kit.js and of kore_face_veil.js while
// bundling (after the cloth, glide and panel patches). Off again: ?korelook=old in the address, or window.KORE_LOOK = 'old' before she is made.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), D = [path.join(HERE, '..', 'src'), path.join(HERE, 'kore_src')].find(d => fs.existsSync(path.join(d, 'look.js'))), rd = f => fs.readFileSync(path.join(D, f), 'utf8');
const F = 'coven/jester_kit.js', T = 'coven/jester_tex.js', V = 'shared/kore_face_veil.js';
const VNEW = "(typeof window === 'undefined' || !(window.KORE_LOOK === 'old' || /[?&]korelook=old/.test(typeof location !== 'undefined' ? location.search : '')))";
export const PATCHES = [
  [T, 'window.JESTER_TEX={"face":', rd('pics.js') + 'window.JESTER_TEX={"face":'],
  [F, "  const LOD = opts.lod || {};\n", "  const LOD = opts.lod || {};\n" + rd('flags.js')],
  [F, "const vt = veilTex(1024, T.rows > 24 ? 1024 : 512, T.tex);", "const vt = veilTex(1024, T.rows > 24 ? 1024 : 512, T.tex); if (T.metric) koreMirror(vt);"],
  // ---- shapes ----
  [F, "  // ---------- skin weights by region ----------\n", rd('shapes.js') + "  // ---------- skin weights by region ----------\n"],
  [F, "    addPart('velvet', loft(rings, { capB: true, vS: 5, uS: 2 }), wf, { out: centroidOf(rings) });", "    addPart('velvet', loft(rings, KORE_NEW ? { capB: true } : { capB: true, vS: 5, uS: 2 }), wf, { out: centroidOf(rings) });"],
  [F, "    for (const [ax0, Rm, r0, phs, NP] of [[0.327,", `    if (KORE_NEW) for (const [ax0, Rm, r0, phs, NP] of [[0.327, 0.0423, 0.0239, 0.0, 9], [0.357, 0.0534, 0.0294, 1.7, 11], [0.391, 0.0607, 0.0322, 3.1, 12], [0.423, 0.0570, 0.0285, 4.4, 11], [0.4474, 0.0460, 0.0202, 5.6, 10]]) {      // Kore refined: gathered organza with a lace edge, in the same five tiers
      const O = sh.clone().addScaledVector(d, ax0 - 0.016); koreFrill(Object.assign((a, r, h) => { const c = O.clone().addScaledVector(d, h).addScaledVector(side, r * Math.cos(a)).addScaledVector(fw, r * Math.sin(a)); return [c.x, c.y, c.z]; }, { more: 1.5 }), prof(ARM_R, ax0, true) - 0.003, Rm + 1.12 * r0, r0 * 0.58, 0.046, NP, phs, 3, () => [BI['farm' + S], 1]);
    } else for (const [ax0, Rm, r0, phs, NP] of [[0.327,`],
  [F, "    for (const [yc, Rm, r0, phs] of [[1.3440,", `    if (KORE_NEW) for (const [yc, Rm, r0, phs] of [[1.3440, 0.0655, 0.0150, 0.0], [1.3670, 0.0630, 0.0143, 1.9], [1.3880, 0.0585, 0.0128, 3.7]]) koreFrill((a, r, h) => [C.x + r * 1.07 * Math.sin(a), yc + 0.010 - h, C.z + r * 0.95 * Math.cos(a)], 0.046, Rm + 1.10 * r0, r0 * 0.54, 0.030, NP, phs, 5, wf);      // Kore refined
    else for (const [yc, Rm, r0, phs] of [[1.3440,`],
  [F, "spherePart(c, 0.0048, 0.0052, 0.0048, 8, 6)", "spherePart(c, 0.0048, 0.0052, 0.0048, KORE_NEW ? 12 : 8, KORE_NEW ? 8 : 6)"],
  [F, "      addPart('bells', spherePart(c, r, r, r, 16, 12), wf, { out: c });\n", "      if (KORE_NEW) koreBell(c, r, wf, dx * 90 + dy * 40); else addPart('bells', spherePart(c, r, r, r, 16, 12), wf, { out: c });\n"],
  [F, "      addPart('bellslit', loft(tubeRings(sl,", "      if (!KORE_NEW) addPart('bellslit', loft(tubeRings(sl,"],
  [F, "  (function buildPouch() {\n", "  (function buildPouch() {\n    if (KORE_NEW) return korePouch();\n"],
  // ---- gold edging in metres on the kerchiefs and the shawl ----
  [F, "    both((q, al) => {\n      q.fillStyle = al ? '#fff' : PAL.gold; q.fillRect(0, H - tw * 0.35, W, tw * 0.35);", "    if (o.metric) koreTrim(g, ga, W, H, o.metric); else both((q, al) => {\n      q.fillStyle = al ? '#fff' : PAL.gold; q.fillRect(0, H - tw * 0.35, W, tw * 0.35);"],
  [F, "      out.tris = fi.length / 3; fine =", "      if (o.koreM) koreMetricUV(o.koreM, pos, NC, NR, FC, FR, K, fuv);      // Kore refined\n      out.tris = fi.length / 3; fine ="],
  [F, "  (function buildPanels() {\n    const tex = veilTex(512, 512, {", "  const koreMirror = (t) => { for (const x of [t.map, t.alpha]) { x.wrapS = THREE.MirroredRepeatWrapping; x.anisotropy = 8; } return t; };\n  (function buildPanels() {\n    const PM = KORE_NEW ? { w: 0.24, h: 0.40, s: 1.4, sS: 1.8 } : null, tex = (KORE_NEW ? (x) => koreMirror(veilTex(384, 640, Object.assign(x, { metric: PM, stripes: 3, bakeTiles: [1, 2] }))) : (x) => veilTex(512, 512, x))({"],
  [F, "dotScale: 1.4, bake: 'olive', bakeTiles: [2, 2] });", "dotScale: 1.4, bake: 'olive', bakeTiles: [2, 2] });      // (Kore refined: the kerchief's picture is half of it, mirrored)"],
  [F, "      const cloth = makeCloth({ pleat: { n: 5, amp: 0.004, hem: 0.004 }, cols: NC, rows: NR, mask: 1 | 2, margin: 0.020,", "      const cloth = makeCloth({ koreM: PM, pleat: { n: 5, amp: 0.004, hem: 0.004 }, cols: NC, rows: NR, mask: 1 | 2, margin: KORE_NEW ? 0.030 : 0.020,"],
  [F, "ell(0.132, 0.110, sa, 1.344, -0.010), envPt(sa, 1.28, -0.012), envPt(sa, 1.16, -0.014), envPt(sa, 1.02, -0.014), envPt(sa, 0.90, -0.014)];", "ell(0.132, 0.110, sa, 1.344, -0.010), envPt(sa, 1.28, KORE_NEW ? -0.022 : -0.012), envPt(sa, 1.16, KORE_NEW ? -0.026 : -0.014), envPt(sa, 1.02, KORE_NEW ? -0.026 : -0.014), envPt(sa, 0.90, KORE_NEW ? -0.026 : -0.014)];"],
  [F, "    for (const T of TIERS) {\n", "    if (KORE_NEW) { const T0 = TIERS[0]; T0.metric = { w: 0.95, h: 0.95, s: 1.45, sS: 2.6 }; Object.assign(T0.tex, { metric: T0.metric, stripes: 8, bakeTiles: [4, 4], dotScale: 0.9 }); }      // Kore refined: the shawl's picture is half of it, mirrored\n    for (const T of TIERS) {\n"],
  [F, " pleat: T.pleat, cols: NC, rows: NR, mask: 1 | 2 | 8 | 16,", " koreM: T.metric, pleat: T.pleat, cols: NC, rows: NR, mask: 1 | 2 | 8 | 16,"],
  // ---- materials ----
  [F, "cap: sheen(std({ map: capTex(),", "cap: sheen(std({ map: KORE_NEW ? korePic('cap', 1536, 640, '#2e252b') : capTex(), normalMap: KORE_NEW ? korePic('capN', 1536, 640, '#8080ff', false) : null,"],
  [F, "velvet: sheen(std({ map: fabricTex(256, BLK, BLK_HI, BLK_LO, 1, false, 'satin', 2, 'rgba(20,14,18,0.25)'),", "velvet: sheen(std({ normalMap: KORE_NEW ? korePic('hornN', 768, 1536, '#8080ff', false) : null, map: KORE_NEW ? korePic('horn', 768, 1536, BLK) : fabricTex(256, BLK, BLK_HI, BLK_LO, 1, false, 'satin', 2, 'rgba(20,14,18,0.25)'),"],
  [F, "    ruffle: sheen(std({ map: tLace.map,", "    ruffle: KORE_NEW ? (() => { const t = korePic('frill', 1024, 320, null); t.wrapS = THREE.RepeatWrapping; return sheen(std({ map: t, alphaTest: 0.45, color: lin('#c2b6be'), side: THREE.DoubleSide, roughness: 0.95, emissive: lin('#ffffff'), emissiveMap: t, emissiveIntensity: 0.10 }), WARM, 2.4, 0.14); })() : sheen(std({ map: tLace.map,"],
  [F, "sh.uniforms.uPlain = { value: lin((BAKED && BAKED.skinJaw) || SKIN || '#d99f91') };", "sh.uniforms.uPlain = { value: KORE_PLAIN };"],
  [F, "  const BLK = '#251d22',", "  const KORE_PLAIN = lin((BAKED && BAKED.skinJaw) || SKIN || '#d99f91');      // (Kore refined sets it right)\n  const BLK = '#251d22',"],
  [F, "  const root = new THREE.Group(); root.name = 'jester';\n", rd('look.js') + "  const root = new THREE.Group(); root.name = 'jester';\n"],
  [F, "lastFace[2] = glow;\n", "lastFace[2] = glow; KORE_U.uKLids.value = 1 - eyes;\n"],
  [F, "    if (key === 'face') { g.setAttribute('faceMix',", "    if (KORE_NEW && key === 'ruffle') g.setAttribute('kAo', new THREE.Float32BufferAttribute(KORE_AO, 1));\n    if (key === 'face') { g.setAttribute('faceMix',"],
  // the flail she swings is made of the same gold bells
  [F, "  const flail = new THREE.Group(); flail.add(flBeads, flHead);", "  koreMetal(flBeads.material, '#dc9a38', 0.34, 1.2); koreMetal(bellMat, '#dc9a38', 0.32, 1.2);\n  const flail = new THREE.Group(); flail.add(flBeads, flHead);"],
  // ---- never a direction of no length out of the cloth (one such point turns the whole picture black through the glow pass) ----
  [F, "vec3 kcN = normalize(cross(kcTu, kcTv));", "vec3 kcN = cross(kcTu, kcTv); float kcL = length(kcN); kcN = kcL > 1e-9 ? kcN / kcL : vec3(0.0, 0.0, 1.0);"],
  [F, "vec3 objectNormal = normalize(normal.x * kcTu + normal.y * kcTv + normal.z * kcN);", "vec3 objectNormal = normal.x * kcTu + normal.y * kcTv + normal.z * kcN; kcL = length(objectNormal); objectNormal = kcL > 1e-6 ? objectNormal / kcL : kcN;"],
  // ---- the face veil ----
  // its two spare sheets were never laid out until they were asked for: 87,636 points with no direction. Every sheet is laid out once when she is made
  [V, "  apply();\n  const api = {", "  finish(MAXL);      // Kore refined: no sheet is ever without its places and directions\n  apply();\n  const api = {"],
  [V, "        fnor[k3] = nx - sl * ex; fnor[k3 + 1] = ny - sl * ey; fnor[k3 + 2] = nz - sl * ez;", "        const ax = nx - sl * ex, ay = ny - sl * ey, az = nz - sl * ez, al = Math.sqrt(ax * ax + ay * ay + az * az);      // Kore refined: always one long, never nothing\n        if (al > 1e-6) { fnor[k3] = ax / al; fnor[k3 + 1] = ay / al; fnor[k3 + 2] = az / al; } else { fnor[k3] = 0; fnor[k3 + 1] = 0; fnor[k3 + 2] = 1; }"],
  [V, "  const BAKED = opts.textures !== undefined ? opts.textures : (typeof window !== 'undefined' ? window.JESTER_TEX : null);", `  const KNEW = ${VNEW}, BAKED = opts.textures !== undefined ? opts.textures : (typeof window !== 'undefined' ? window.JESTER_TEX : null);`],
  // the light on bare cloth lay on it as a milky sheet over her face; only the gold thread keeps its shine
  [V, "        .replace('#include <alphamap_fragment>', 'vec4 vm =", "        .replace('#include <lights_physical_fragment>', KNEW ? '#include <lights_physical_fragment>\\n { float kS = mix( 0.12, 1.0, gVeilGold ); material.specularColor *= kS; material.specularColorBlended *= kS; material.specularF90 *= kS; }' : '#include <lights_physical_fragment>')\n        .replace('#include <alphamap_fragment>', 'vec4 vm ="],
  // her face veil's gold, once and not twice (as her great veil's: kore_src/look.js)
  [V, "sheenC: { value: lin(SHEER.sheen) }, shotC: { value: lin(SHEER.shot.c) } };", "sheenC: { value: KNEW ? new T.Color('#f0c038') : lin(SHEER.sheen) }, shotC: { value: KNEW ? new T.Color('#f0c038') : lin(SHEER.shot.c) } };"],
  [V, "group.name = 'kore-face-veil';", "group.name = 'kore-face-veil'; group.userData.veilGold = { uShotC: U.shotC, uSheenC: U.sheenC };"],
  [V, "totalEmissiveRadiance *= mix( uVeilShade, 1.0, gVeilGold );'", "totalEmissiveRadiance *= mix( uVeilShade, 1.0, gVeilGold );' + (KNEW ? '\\n { float vL = dot( sampledDiffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ), vG = gVeilGold * uVeilK; diffuseColor.rgb = mix( diffuseColor.rgb, uVShotC * vL * 2.1, vG * 0.9 ); totalEmissiveRadiance = mix( totalEmissiveRadiance, uVShotC * vL * 0.30, vG ); }' : '')"],
  [V, "uniform vec3 uVShotC; float gVeilGold;", "uniform vec3 uVShotC; uniform float uVeilK; float gVeilGold;"],
  [V, "sh.uniforms.uVShotC = U.shotC;", "sh.uniforms.uVShotC = U.shotC; sh.uniforms.uVeilK = U.veilK = U.veilK || { value: 1 }; group.userData.veilGold.uVeilK = U.veilK;"],
];
