  // ---------- Kore refined: how her skin, cloth and metal take the light (the same shader pieces as Io's: h/io/src/look.js). Colours are hers ----------
  if (KORE_NEW) (function koreLook() {
    const once = (c) => new THREE.Color(c), tint = lin('#d8ccc6');      // once: in the newer three.js a colour is already linear when it is made (the kit's lin() turns it a second time: too dark, too orange)
    const dress = (m, o) => { if (!m || m.userData.koreDressed) return; m.userData.koreDressed = true; const first = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
      m.onBeforeCompile = function (sh, r) { if (first) first.call(this, sh, r); Object.assign(sh.uniforms, KORE_U, o.u || {}); for (const [a, b] of o.vs || []) sh.vertexShader = sh.vertexShader.replace(a, () => b); for (const [a, b] of o.fs || []) sh.fragmentShader = sh.fragmentShader.replace(a, () => b); }; m.needsUpdate = true; };
    const H0 = '#include <lights_physical_pars_fragment>', END = '#include <lights_fragment_end>', LPF = '#include <lights_physical_fragment>';
    const ENV = `
vec3 ioEnv(vec3 Rv, float ro) { vec3 w = normalize((vec4(Rv, 0.0) * viewMatrix).xyz); vec3 sk = vec3(0.35), gr = vec3(0.12), su = vec3(0.0); float sp = 0.0;
#if NUM_HEMI_LIGHTS > 0
 sk = hemisphereLights[0].skyColor; gr = hemisphereLights[0].groundColor;
#endif
#if NUM_DIR_LIGHTS > 0
 su = directionalLights[0].color; sp = max(dot(Rv, directionalLights[0].direction), 0.0);
#endif
 float b = 0.10 + 0.55 * ro; vec3 c = mix(gr * 0.35, sk * 0.75, smoothstep(-b, b, w.y)); c += sk * 1.1 * exp(-w.y * w.y / (0.012 + 0.25 * ro)); c += (sk + su) * 0.5 * smoothstep(0.62 - ro * 0.4, 0.80, w.y) * smoothstep(-0.9, 0.7, w.x);
 c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.35); return (c + su * 1.2 * pow(sp, mix(90.0, 6.0, ro))) * 0.3183; }`;
    const shine = (k) => [END, 'radiance += ioEnv(reflect(-geometryViewDir, geometryNormal), material.roughness) * ' + k.toFixed(2) + ';\n' + END];
    const each = (body) => `
#if NUM_DIR_LIGHTS > 0
 for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 lD = directionalLights[i].direction, lC = directionalLights[i].color; ${body} }
#endif
#if NUM_POINT_LIGHTS > 0
 for (int i = 0; i < NUM_POINT_LIGHTS; i++) { vec3 lV = pointLights[i].position - geometryPosition; float lL = length(lV); vec3 lD = lV / lL, lC = pointLights[i].color * getDistanceAttenuation(lL, pointLights[i].distance, pointLights[i].decay); ${body} }
#endif
`;
    // ---- skin: light goes a little way round the edge, red furthest; a thin soft shine; the paintings' own light and dark as pores ----
    const SKIN = [END, END + each('float nl = dot(geometryNormal, lD); vec3 wr = max(vec3(0.0), (vec3(nl) + vec3(0.30, 0.10, 0.05)) / vec3(1.30, 1.10, 1.05)) - max(0.0, nl); reflectedLight.directDiffuse += lC * wr * diffuseColor.rgb * 0.3183 * min(ioOil * 1.5, 1.0); vec3 hV = normalize(lD + geometryViewDir); float nh = max(dot(geometryNormal, hV), 0.0), fr = 0.04 + 0.96 * pow(1.0 - max(dot(hV, geometryViewDir), 0.0), 5.0); reflectedLight.directSpecular += lC * max(nl, 0.0) * fr * (0.55 * pow(nh, 22.0) + 0.45 * pow(nh, 70.0)) * ioOil;')];
    MATS.hand.roughness = 0.82; MATS.hand.bumpMap = MATS.hand.map; MATS.hand.bumpScale = 0.8; dress(MATS.hand, { fs: [[H0, H0 + '\nfloat ioOil = 0.80;'], SKIN] });
    if (MATS.face.map) {
      const E = (BAKED && BAKED.faceEyes) || [[0.3481, 0.302], [0.6519, 0.302]], e2 = (e) => 'vec2(' + e[0].toFixed(4) + ', ' + (1 - e[1]).toFixed(4) + ')';
      MATS.face.roughness = 0.82; MATS.face.bumpMap = faceT; MATS.face.bumpScale = 0.7;
      dress(MATS.face, { fs: [[H0, H0 + '\nuniform float uKLids; float ioOil = 1.2; float ioEye = 0.0; vec3 ioEyeN = vec3(0.0);' + ENV],
        [LPF, LPF + '\n { vec2 a = (vMapUv - ' + e2(E[0]) + ') / vec2(0.056, 0.029), b = (vMapUv - ' + e2(E[1]) + ') / vec2(0.056, 0.029); vec2 e = dot(a, a) < dot(b, b) ? a : b; ioEye = smoothstep(1.0, 0.55, dot(e, e)) * uKLids * (1.0 - clamp(vFaceMix.x + vFaceMix.y, 0.0, 1.0)); vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), normal)), Y = cross(normal, X); ioEyeN = normalize(normal + X * e.x * 0.75 + Y * e.y * 0.55); ioOil *= (1.0 - ioEye) * (1.0 - 0.75 * clamp(vFaceMix.y, 0.0, 1.0)); }'],
        SKIN, [END, END + each('float ioH = pow(max(dot(ioEyeN, normalize(lD + geometryViewDir)), 0.0), 420.0); reflectedLight.directSpecular += lC * ioH * 0.85 * ioEye;') + ' reflectedLight.indirectSpecular += ioEnv(reflect(-geometryViewDir, ioEyeN), 0.05) * ioEye * (0.012 + 0.25 * pow(1.0 - max(dot(ioEyeN, geometryViewDir), 0.0), 4.0));']] });
      KORE_PLAIN.copy(once((BAKED && BAKED.skinJaw) || SKIN || '#d99f91')).multiplyScalar(0.62);      // her neck and under her jaw: the painted skin's own colour (it was turned too dark)
    }
    // ---- her bodice: cloth in relief from the painting's own light and dark; the open neckline is skin, in the same colour and light as her face and hands ----
    MATS.torso.bumpMap = MATS.torso.map; MATS.torso.bumpScale = 1.5; MATS.torso.emissive.set(0xffffff); MATS.torso.emissiveIntensity = 0.44;
    dress(MATS.torso, { fs: [[H0, H0 + '\nfloat ioOil = 0.8;'],
      ['#include <map_fragment>', '#include <map_fragment>\n vec3 kT = sampledDiffuseColor.rgb; float kSk = smoothstep(0.30, 0.46, kT.r) * smoothstep(0.28, 0.42, kT.b / max(kT.r, 1e-3)) * smoothstep(0.98, 1.10, kT.g / max(kT.b, 1e-3)) * step(0.70, vMapUv.y) * step(vMapUv.x, 0.5) * step(kT.g, kT.r); vec3 kSkin = kT * vec3(0.92, 0.80, 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, kSkin * vec3(' + [tint.r, tint.g, tint.b].map((v) => v.toFixed(4)).join(', ') + '), kSk);'],
      ['#include <emissivemap_fragment>', 'totalEmissiveRadiance *= kSkin * kSk;'], [LPF, LPF + '\n ioOil *= kSk;'], SKIN] });
    // ---- metal, patent leather, jewels: their own colours again, with something to reflect ----
    const metal = (key, c, ro, k) => { const m = MATS[key]; if (!m) return; if (c) m.color.copy(once(c)); if (ro != null) m.roughness = ro; dress(m, { fs: [[H0, H0 + ENV], shine(k)] }); };
    koreMetal = (m, c, ro, k) => { m.color.copy(once(c)); m.roughness = ro; dress(m, { fs: [[H0, H0 + ENV], shine(k)] }); m.customProgramCacheKey = () => 'kore2-m' + k; };      // for the gold things among her spells (the flail)
    metal('gold', '#dc9c3c', 0.34, 1.3); metal('bells', '#dc9a38', 0.34, 1.2); metal('eyelet', '#c0bab4', 0.32, 1.5); metal('aglet', '#242024', 0.35, 1.2); metal('boot', null, 0.27, 0.62); metal('nail', '#2e0d30', null, 1.3);
    metal('gem', '#2fae9f', null, 1.0); MATS.gem.emissive.copy(once('#1c8a86')); MATS.gem.emissiveIntensity = 0.12; metal('pearl', '#686470', null, 0.9); metal('leather', '#241a1c', 0.46, 0.55); MATS.leather.side = THREE.DoubleSide;
    { const t = MATS.boot.normalMap.clone(); t.needsUpdate = true; t.repeat.set(2, 2); MATS.leather.normalMap = t; MATS.leather.normalScale = new THREE.Vector2(0.35, 0.35); }
    MATS.stitch.color.copy(once('#c08a3a')); MATS.lace.color.copy(once('#2b272d')); MATS.cord && MATS.cord.color.copy(once('#3a3038'));
    // ---- the pompoms: each tuft dark at its root and a little lighter at its tip ----
    MATS.fur.color.copy(once('#191318')); dress(MATS.fur, { vs: [['#include <common>', '#include <common>\nvarying float vKF;'], ['#include <begin_vertex>', '#include <begin_vertex>\n vKF = uv.y;']], fs: [['#include <common>', '#include <common>\nvarying float vKF;'], ['#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 0.25 + 1.0 * vKF * vKF;']] });
    // ---- the frills: deep between their folds ----
    dress(MATS.ruffle, { vs: [['#include <common>', '#include <common>\nattribute float kAo; varying float vKA;'], ['#include <begin_vertex>', '#include <begin_vertex>\n vKA = kAo;']], fs: [['#include <common>', '#include <common>\nvarying float vKA;'], ['#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vKA;'], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vKA;']] });
    // ---- cloth: the weave in her sleeves, leggings and black cloth; relief in the leggings' flocking ----
    const wv = (m, a, b, k) => { m.normalMap = koreWeave(a, b); m.normalScale = new THREE.Vector2(k, k); };
    wv(MATS.cloth, 9, 10, 0.6); wv(MATS.wine, 9, 10, 0.4); MATS.leggings.bumpMap = MATS.leggings.map; MATS.leggings.bumpScale = -1.2;
    MATS.cap.normalScale = new THREE.Vector2(0.75, 0.75); MATS.velvet.normalScale = new THREE.Vector2(0.95, 0.95);
    // ---- the sheets: weave by the metre, and gold thread that catches light like thread ----
    const GOLD = [['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n vec3 gT = sampledDiffuseColor.rgb; float ioGold = smoothstep(0.24, 0.46, gT.g / max(gT.r, 0.01)) * smoothstep(0.10, 0.30, gT.r) * smoothstep(0.75, 0.45, gT.b / max(gT.g, 0.01)); roughnessFactor = mix(roughnessFactor, 0.62, ioGold);'], ['#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, 0.28, ioGold);'], [H0, H0 + ENV], [END, 'radiance += ioEnv(reflect(-geometryViewDir, geometryNormal), 0.50) * 0.6 * ioGold;\n' + END]];
    // the sheer veil is wine red shot with gold: its gold (the kit's own #f0b450, rim #f0b464) was turned twice and showed orange. Christopher, Dec 23: "changed to Gold. Absolutely!"
    // (measured on screen in the dusk, over wine cloth: f0c038 at 0.9 shows as the kit's gold, hue 33 against 37; f0b450 at 0.72 showed 21, a peach)
    const VEIL_GOLD = { uShotC: { value: once('#f0c038') }, uSheenC: { value: once('#f0c038') }, uVeilK: { value: 1 }, uShotK: { value: 0.9 } };
    // its painted gold (hem, embroidery) stood under the cloth's red glow: the threads keep their own gold
    const VEIL_THREAD = [['#include <common>', '#include <common>\nuniform float uVeilK;'], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float vG = smoothstep(0.10, 0.30, gT.g / max(gT.r, 0.01)) * smoothstep(0.06, 0.22, gT.r) * smoothstep(0.85, 0.50, gT.b / max(gT.g, 0.01)) * uVeilK, vL = dot(gT, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, uShotC * vL * 2.1, vG * 0.9); totalEmissiveRadiance = mix(totalEmissiveRadiance, uShotC * vL * 0.30, vG); }']];
    let ci = 0;
    for (const c of cloths) { const o = c.o, r = o.rows - 1; let w = 0, h = 0; for (let k = 1; k < o.cols; k++) { const p = o.rest(k - 1, r), q = o.rest(k, r); w += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } const mc = o.cols >> 1; for (let k = 1; k <= r; k++) { const p = o.rest(mc, k - 1), q = o.rest(mc, k); h += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
      const u0 = o.koreM ? [2, h / o.koreM.h] : o.uv ? [Math.abs(o.uv(o.cols - 1, 0)[0] - o.uv(0, 0)[0]) * (o.wrap ? o.cols / (o.cols - 1) : 1), 1] : [1, 1], nm = koreWeave(Math.max(1, Math.round(w / u0[0] / 0.036)), Math.max(1, Math.round(h / u0[1] / 0.036)));
      const kind = c.meshes[0] && c.meshes[0].material.transparent ? 'sheer' : o.koreM ? 'solid' : 'cut'; ci++;
      for (const me of c.meshes) { const m = me.material; m.normalMap = nm; const k = kind === 'sheer' ? 0.15 : kind === 'solid' ? 0.30 : 0.55; m.normalScale = new THREE.Vector2(k, k); if (kind === 'sheer') m.userData.veilGold = VEIL_GOLD; if (kind !== 'cut') dress(m, kind === 'sheer' ? { fs: GOLD.concat(VEIL_THREAD), u: VEIL_GOLD } : { fs: GOLD }); m.userData.koreKind = 'kore2c-' + kind; } }
    // ---- a name of its own for each material's shader (in the newer three.js two materials whose change reads the same shared one program: her face was drawn with her hands') ----
    for (const k in MATS) { const key = 'kore2-' + k; MATS[k].customProgramCacheKey = () => key; }
    for (const c of cloths) for (const me of c.meshes) { const key = me.material.userData.koreKind; me.material.customProgramCacheKey = () => key; }
  })();
