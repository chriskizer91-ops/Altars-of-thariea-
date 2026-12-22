// Io refined (Dec 22, 2026). Christopher: Opus 5.6 helpers look at the witches "for an improvement pass", "make it even more beautiful than it already is".
// A refine, not a redesign: her costume, colours, size, bones and moves are not touched. Changes copies of Coven's io_plus.js while bundling (after the
// glide and panel patches). Off again: ?iolook=old in the address, or window.IO_LOOK = 'old' before she is made.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = [path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src'), path.join(path.dirname(fileURLToPath(import.meta.url)), 'io_src')].find(d => fs.existsSync(path.join(d, 'look.js'))), rd = f => fs.readFileSync(path.join(D, f), 'utf8');
const F = 'coven/io_plus.js';
export const PATCHES = [
  [F, "  const LOD = opts.lod || {};\n", "  const LOD = opts.lod || {};\n  const IO_NEW = opts.look !== 'old' && !(typeof window !== 'undefined' && (window.IO_LOOK === 'old' || /[?&]iolook=old/.test(typeof location !== 'undefined' ? location.search : ''))), IO_NEWG = IO_NEW && !opts.lod;      // Io refined: the new look; IO_NEWG: also the new shapes (full detail only)\n"],
  // her wrist: the end of her arm now runs down to the hand's own size, so there is no step where they meet
  [F, "  ARM_X.sort((p, q) => p[0] - q[0]);\n", "  ARM_X.sort((p, q) => p[0] - q[0]);\n  if (IO_NEWG) for (const [s, a, b, c, d] of [[0.38, 0.0208, 0.0222, 0.0268, 0.0222], [0.40, 0.0180, 0.0187, 0.0285, 0.0186], [0.41, 0.0163, 0.0167, 0.0290, 0.0167], [0.42, 0.0149, 0.0153, 0.0278, 0.0151], [0.436, 0.0131, 0.0135, 0.0262, 0.0134], [0.449, 0.0115, 0.0120, 0.0250, 0.0126], [0.458, 0.0100, 0.0108, 0.0240, 0.0118]]) { const r = ARM_X.find((q) => q[0] === s); if (r) { r[1] = a; r[2] = b; r[3] = c; r[4] = d; } }      // Io refined\n"],
  // ... and the rim of the hand tucks into her arm
  [F, "      if (y > Y1 - 0.5 * h) y = Y1 - 0.5 * h;\n", "      if (y > Y1 - 0.5 * h) y = Y1 - 0.5 * h;\n      if (IO_NEWG && y > 0.010) { const k = 0.0026 * sm(0.010, 0.032, y); x -= k * cl(x / 0.010, -1, 1); z -= k * cl((z - 0.0068) / 0.014, -1, 1); }      // Io refined\n"],
  [F, "  let tressN = 0;\n", "  let tressN = 0;\n" + rd('hair.js')],
  [F, "  function tress(key, mid, o) {", "  function tress(key, mid, o) {\n    if (IO_NEWG) return tressNew(key, mid, o);\n   "],
  [F, "  // ---------- Io's body and base outfit (stage one)", rd('tex.js') + "  // ---------- Io's body and base outfit (stage one)"],
  [F, "const tHair = hairTexIo(HAIRC), tHairB = hairTexIo(HAIRC, true), tHairA = hairAlphaIo();", "const tHair = IO_NEWG ? hairTexNew(HAIRC) : hairTexIo(HAIRC), tHairB = IO_NEWG ? hairTexNew(HAIRC, true) : hairTexIo(HAIRC, true), tHairA = IO_NEWG ? hairAlphaNew() : hairAlphaIo(), IO_PLAIN = { a: lin(SKIN_C), b: lin((BAKED && BAKED.skinNeck) || '#ad7a59') };"],
  [F, "sh.uniforms.uPlain = { value: lin(SKIN_C) }; sh.uniforms.uPlain2 = { value: lin((BAKED && BAKED.skinNeck) || '#ad7a59') };", "sh.uniforms.uPlain = { value: IO_PLAIN.a }; sh.uniforms.uPlain2 = { value: IO_PLAIN.b };"],
  // the mark on her cheek stays: the profile painting, which now shows at last, would have covered it
  [F, "float fSide = texture2D( uSideA, vUvSide ).r * vFaceMix.x;", "float fSide = texture2D( uSideA, vUvSide ).r * vFaceMix.x * ' + (IO_NEW ? 'smoothstep( 0.012, 0.034, distance( vUv, vec2( 0.749, 0.546 ) ) )' : '1.0') + ';"],
  [F, "robe: (() => { const t = robeTexIo();", "robe: (() => { const t = IO_NEW ? robeTexNew() : robeTexIo();"],
  [F, "brim: (() => { const t = brimTexIo();", "brim: (() => { const t = IO_NEW ? brimTexNew() : brimTexIo();"],
  [F, "  // ---------- bind: one skinned mesh per material ----------\n", rd('look.js') + "  // ---------- bind: one skinned mesh per material ----------\n"],
  [F, "    g.setIndex(B.n > 65535 ?", "    if (IO_NEW && (key === 'tress' || key === 'tressIn')) g.setAttribute('hdir', new THREE.Float32BufferAttribute(IO_HDIR[key].length === B.n * 4 ? IO_HDIR[key] : new Float32Array(B.n * 4).map((v, i) => (i % 4 === 1 ? -1 : i % 4 === 3 ? 1 : 0)), 4));      // Io refined\n    g.setIndex(B.n > 65535 ?"],
  // her cloak: the same cut, with a column of points at every point of its hem (before, the points of the zigzag were cut flat), soft flutes that open toward
  // the hem, and a rolled edge, so the cloth has a thickness. Moss and ferns stay where they were.
  [F, "    function tier(pt, A, top, hem, NY, wf, out, o) {\n      o = o || {}; const rings", `    function tier(pt, A, top, hem, NY, wf, out, o) {
      o = o || {}; if (IO_NEWG) return tierNew(pt, A, top, hem, NY, wf, out, o); const rings`],
  [F, "    // ----- the body -----\n    const robeS", rd('robe.js') + "    // ----- the body -----\n    const robeS"],
  // under her jaw: where the underside of her jaw runs into her throat the two surfaces now turn into each other, so no line shows across her neck
  [F, "    // the foot of the neck takes the chest's surface direction where the two meet, so the light does not break along the join\n", `    if (IO_NEW) for (let i = 0; i < info.start; i++) { const x = FB.pos[i * 3], y = FB.pos[i * 3 + 1], z = FB.pos[i * 3 + 2], ny0 = FB.nor[i * 3 + 1]; if (y > 1.475 || ny0 > -0.05) continue;
      const cz = -0.0120, rx = 0.0445, rz = 0.0500, r = Math.hypot(x / rx, (z - cz) / rz), k = 0.92 * sm(0.020, 0.0, (r - 1) * 0.047) * sm(-0.05, -0.35, ny0); if (k <= 0) continue;
      let ax = x / (rx * rx), az = (z - cz) / (rz * rz); const al = Math.hypot(ax, az) || 1; ax /= al; az /= al; const nx = lerp(FB.nor[i * 3], ax, k), ny = lerp(ny0, 0, k), nz = lerp(FB.nor[i * 3 + 2], az, k), l = Math.hypot(nx, ny, nz) || 1; FB.nor[i * 3] = nx / l; FB.nor[i * 3 + 1] = ny / l; FB.nor[i * 3 + 2] = nz / l; }
    // the foot of the neck takes the chest's surface direction where the two meet, so the light does not break along the join
`],
  // after every change to her materials: a name of its own for each one's shader (in the newer three.js two materials whose change reads the same shared one
  // program, and her face was drawn with her torso's), and where her hands are, for the cloth
  [F, "  // ----- the soft chains (made in 10_geom.js, I30_body.js and I41_hair.js) -----\n", `  if (IO_NEW) {
    for (const k in MATS) { const m = MATS[k]; if (!m.userData.ioKey) { m.userData.ioKey = 'io2-' + k; m.customProgramCacheKey = () => m.userData.ioKey; } }
    const HP = []; for (const [S] of SIDES) HP.push(['hand' + S, 0.030, null], ['mid0' + S, 0.022, 'mid1' + S], ['mid2' + S, 0.017, null], ['pnk1' + S, 0.017, null]);
    const hq = V3(), hr = V3(), hm = new THREE.Matrix4(); meshes.torso.onBeforeRender = () => { hm.copy(root.matrixWorld).invert(); let lv = 1; for (const [S] of SIDES) { const e = SK['thigh' + S].matrixWorld.elements, f = hm.elements; lv = Math.min(lv, f[1] * e[4] + f[5] * e[5] + f[9] * e[6]); } IO_U.uIoHandK.value = sm(0.55, 0.80, lv); HP.forEach(([b, r, to], i) => { if (!SK[b]) return; hq.setFromMatrixPosition(SK[b].matrixWorld); if (to && SK[to]) hq.lerp(hr.setFromMatrixPosition(SK[to].matrixWorld), 0.5); hq.applyMatrix4(hm); IO_U.uIoHand.value[i].set(hq.x, hq.y, hq.z, r); }); };
  }
  // ----- the soft chains (made in 10_geom.js, I30_body.js and I41_hair.js) -----
`],
  [F, "facePainted = key; }\n", "facePainted = key; IO_U.uIoLids.value = emo && !EMO_BLINK[emo] ? 0 : 1 - eyes; }\n"],
];
