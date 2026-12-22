// The Gnaw (Dec 22, 2026): the cursed look on animals and stolen things (creatures2/common/runtime.js), and the Blight Wraith's new body (entity.js)
export const PATCHES = [
  // ---------------------------------------------------------------- the curse in a skin
  // o.stolen: a thing the Gnaw holds. It keeps its own colours; the corruption is a tar that creeps out from where the threads grip
  ['src/creatures2/common/runtime.js', "uMirror: { value: 0 }, uFade: { value: 0 } };", "uMirror: { value: 0 }, uFade: { value: 0 }, uSz: { value: Math.max(B.meta.box[3] - B.meta.box[0], B.meta.box[4] - B.meta.box[1], B.meta.box[5] - B.meta.box[2]) } };"],
  ['src/creatures2/common/runtime.js', "uBright, uMirror, uFade; uniform vec3 uGlow; varying vec3 vRest;", "uBright, uMirror, uFade, uSz; uniform vec3 uGlow; varying vec3 vRest;"],
  ['src/creatures2/common/runtime.js', `vec3 bruised = mix(vec3(L) * vec3(0.5, 0.36, 0.66), base * vec3(0.55, 0.36, 0.72), 0.3) * 0.6;
            diffuseColor.rgb = mix(base, bruised, uCurse);`, `vec3 cQ = vRest / uSz;
            cNs = c2n(cQ * 7.0 + 3.1); cFl = c2n(cQ * 15.0 - vec3(0.0, uTime * 0.22, uTime * 0.09)); cVn = smoothstep(0.03, 0.5, cMk.g);
            \${o.stolen ? \`cCr = smoothstep(0.50, 0.60, cNs * 0.80 + c2n(cQ * 26.0) * 0.20 + 0.03 * sin(uTime * 0.6 + cQ.y * 9.0));
            vec3 bruised = mix(base * vec3(0.76, 0.68, 0.84), base * 0.10 + vec3(0.010, 0.003, 0.018), cCr) * (1.0 - 0.6 * cVn);\`
            : \`vec3 bruised = mix(vec3(L) * vec3(0.46, 0.36, 0.60), base * vec3(0.70, 0.52, 0.86), 0.55) * mix(0.55, 1.15, cNs) * (1.0 - 0.75 * cVn);\`}
            diffuseColor.rgb = mix(base, bruised, uCurse);`],
  ['src/creatures2/common/runtime.js', "vec4 cMk = texture2D(uMask, vNormalMapUv);", "vec4 cMk = texture2D(uMask, vNormalMapUv); float cNs = 0.0, cFl = 0.0, cVn = 0.0, cCr = 1.0;"],
  ['src/creatures2/common/runtime.js', `float pulse = 0.65 + 0.35 * sin(uTime * 2.6 + vRest.y * 7.0 + vRest.z * 5.0);
          float crawl = smoothstep(0.35, 0.8, c2n(vRest * 6.0 + vec3(0.0, -uTime * 0.7, 0.0)));
          totalEmissiveRadiance += vec3(1.0, 0.14, 0.78) * cMk.g * uCurse * (1.1 * pulse + 0.9 * crawl);`, `float cW = smoothstep(\${o.stolen ? '0.52, 0.86' : '0.40, 0.76'}, cFl); // light running inside the veins: most of them dark, a few places hot
          totalEmissiveRadiance += mix(vec3(0.24, 0.02, 0.72), vec3(1.0, 0.09, 0.58), cW) * pow(cMk.g, 1.5) * uCurse * (\${o.stolen ? '0.30' : '0.55'} + 2.2 * cW * cW) * mix(0.35, 1.0, cCr);
          \${o.stolen ? 'totalEmissiveRadiance += vec3(0.30, 0.03, 0.75) * 4.0 * cCr * (1.0 - cCr) * uCurse * (0.10 + 0.5 * cW); totalEmissiveRadiance += diffuseColor.rgb * 0.22 * uCurse;' : ''}`],
  ['src/creatures2/common/runtime.js', "vec3(0.62, 0.2, 0.95) * 0.5, uCurse) * fr", "vec3(0.42, 0.14, 0.85) * ${o.stolen ? '0.22' : '0.42'}, uCurse) * fr"],
  ['src/creatures2/common/runtime.js', "'c2' + gr.mat + (o.clay ? 'clay' : '');", "'c2' + gr.mat + (o.clay ? 'clay' : '') + (o.stolen ? 'stolen' : '');"],
  ['src/creatures2/common/runtime.js', "mix(uGlow * 1.3, vec3(0.75, 0.12, 1.0) * 1.8, uCurse) * cMk.b;", "mix(uGlow * 1.3, mix(vec3(0.30, 0.03, 0.80), vec3(1.0, 0.16, 0.78), 0.25 + 0.75 * cW) * (0.45 + 1.1 * cW), uCurse) * cMk.b;"],
  // a stolen thing is not a black shape in the dusk: a little of its own colour shows, and its metal is dulled by the grip
  ['src/creatures2/common/runtime.js', "roughness: L.roughness, metalness: L.metalness, transparent", "roughness: L.roughness, metalness: L.metalness * (o.stolen ? 0.55 : 1), transparent"],
  // the mirrorlings: water and moonlight, not a white lamp
  ['src/creatures2/common/runtime.js', "vec3(0.4, 0.9, 1.0) * cau * 0.9; }", "vec3(0.28, 0.72, 0.95) * cau * 0.42; }"],
  ['src/creatures2/common/runtime.js', "outgoingLight += vec3(0.5, 0.95, 1.0) * fr * 1.2; }", "outgoingLight = outgoingLight * 0.62 + vec3(0.35, 0.80, 1.0) * fr * 0.75; }"],
  // ---------------------------------------------------------------- the Blight Wraith: threads.js wraithFigure in place of buildWraith's own shapes; it gives back the same joints and dials
  ['src/entity.js', "import { COL } from './magic.js';\n", "import { COL } from './magic.js';\nimport { wraithFigure } from './creatures2/common/threads.js';\n"],
  ['src/entity.js', "  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);\n  const M = corruptMat(), crystal", `  { // Altars (better models): the figure is threads.js's; its stones are its own (close round it), the eight here stand for the old ones the poses still move
    const f = wraithFigure({ time: U.uTime }), root = new THREE.Group(), light = new THREE.PointLight('#c040ff', 30, 30, 1.6); root.add(f.body, light); light.position.y = 4; root.scale.setScalar(1.2);
    return { root, body: f.body, head: f.head, arms: f.arms, halo: f.halo, stones: Array.from({ length: 8 }, () => new THREE.Object3D()), light, M: f.M, tMat: f.tMat, eyes: f.eyes };
  }
  // eslint-disable-next-line no-unreachable
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);\n  const M = corruptMat(), crystal`],
];
