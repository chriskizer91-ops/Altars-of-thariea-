  // ---------- Io refined (Dec 22): how her skin, hair, cloth and metal take the light. Colours are hers; no picture of hers is changed ----------
  const IO_U = { uIoLids: { value: 1 }, uIoHandK: { value: 1 }, uIoHand: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector4(0, -9, 0, 0.01)) } };
  if (IO_NEW) (function ioLook() {
    const once = (c) => new THREE.Color(c), tint = lin('#b9b2b6');
    // text put into a material's shader: fs/vs = [[after or before which piece, text], ...]
    const dress = (key, o) => { const m = MATS[key]; if (!m || m.userData.ioDressed) return; m.userData.ioDressed = true; const first = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
      m.onBeforeCompile = function (sh, r) { if (first) first.call(this, sh, r); Object.assign(sh.uniforms, IO_U, o.u || {});
        for (const [a, b] of o.vs || []) sh.vertexShader = sh.vertexShader.replace(a, () => b); for (const [a, b] of o.fs || []) sh.fragmentShader = sh.fragmentShader.replace(a, () => b); }; m.needsUpdate = true; };
    const H0 = '#include <lights_physical_pars_fragment>', END = '#include <lights_fragment_end>';
    // a small made-up sky for shiny things: the game's own hemisphere light above and below, a brighter line at the horizon, and its moon or sun as a soft lamp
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
    const shine = (k, ro) => [END, 'radiance += ioEnv(reflect(-geometryViewDir, geometryNormal), material.roughness) * ' + k.toFixed(2) + ';\n' + END];
    const each = (body) => `
#if NUM_DIR_LIGHTS > 0
 for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 lD = directionalLights[i].direction, lC = directionalLights[i].color; ${body} }
#endif
#if NUM_POINT_LIGHTS > 0
 for (int i = 0; i < NUM_POINT_LIGHTS; i++) { vec3 lV = pointLights[i].position - geometryPosition; float lL = length(lV); vec3 lD = lV / lL, lC = pointLights[i].color * getDistanceAttenuation(lL, pointLights[i].distance, pointLights[i].decay); ${body} }
#endif
`;
    // ---- skin: light goes a little way round the edge, red furthest; a thin soft shine ----
    const SKIN = [END, END + each('float nl = dot(geometryNormal, lD); vec3 wr = max(vec3(0.0), (vec3(nl) + vec3(0.30, 0.10, 0.05)) / vec3(1.30, 1.10, 1.05)) - max(0.0, nl); reflectedLight.directDiffuse += lC * wr * diffuseColor.rgb * 0.3183; vec3 hV = normalize(lD + geometryViewDir); float nh = max(dot(geometryNormal, hV), 0.0), fr = 0.04 + 0.96 * pow(1.0 - max(dot(hV, geometryViewDir), 0.0), 5.0); reflectedLight.directSpecular += lC * max(nl, 0.0) * fr * (0.55 * pow(nh, 22.0) + 0.45 * pow(nh, 70.0)) * ioOil;')];
    const skin = (key, tex, bump, oil, more) => { const m = MATS[key]; m.roughness = 0.82; if (tex) { m.bumpMap = tex; m.bumpScale = bump; }
      dress(key, { u: more && more.u, vs: more && more.vs, fs: [...((more && more.fs) || []), [H0, H0 + '\nfloat ioOil = ' + oil.toFixed(2) + ';'], SKIN] }); };
    for (const [k, c] of [['skin', SKIN_L], ['form', SKIN_C]]) if (MATS[k]) { MATS[k].color.copy(tint).multiply(once(c)); MATS[k].emissive.copy(once(c)); }       // plain skin: the painted skin's own colour (it was turned dark orange by the newer three.js)
    IO_PLAIN.a.copy(once(SKIN_C)); IO_PLAIN.b.copy(once((BAKED && BAKED.skinNeck) || '#ad7a59'));
    MATS.skin.map = legTexNew(); MATS.skin.emissiveMap = MATS.skin.map; MATS.skin.emissiveIntensity = 0.26; skin('skin', MATS.skin.map, 0.5, 0.7); skin('form', null, 0, 0.7); skin('arm', MATS.arm.map, 0.7, 0.8);
    const wrist = { fs: [['#include <map_fragment>', '#include <map_fragment>\n float ioWr = smoothstep(0.125, 0.035, vMapUv.y); vec3 hC = diffuseColor.rgb / max(diffuse, vec3(1e-4)); float hK = 0.88 * smoothstep(0.66, 0.36, dot(hC, vec3(0.3, 0.55, 0.15)) / dot(uIoSkin, vec3(0.3, 0.55, 0.15))); hC = mix(mix(hC, uIoSkin * vec3(0.80, 0.72, 0.68), hK), uIoSkin, ioWr); diffuseColor.rgb = diffuse * hC;'], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance = emissive * hC;'], ['#include <common>', '#include <common>\nuniform vec3 uIoSkin;']], u: { uIoSkin: { value: once(SKIN_L) } } };      // the hand's picture runs out into her arm's own skin at the wrist, and the painting's dark background, which showed along the side of her hand, is skin
    skin('hand', MATS.hand.map, 0.8, 0.8, wrist); skin('handR', MATS.handR.map, 0.8, 0.8, wrist);
    // ---- face: pores and lips from the painting's own light and dark, and wet eyes: a glint that moves as she or the camera moves ----
    skin('face', faceT, 0.8, 1.3, { fs: [
      [H0, H0 + '\nuniform float uIoLids; float ioEye = 0.0; vec3 ioEyeN = vec3(0.0);\nvec2 ioE(vec2 uv, vec2 c) { return (uv - c) / vec2(0.066, 0.034); }'],
      ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n { vec2 a = ioE(vMapUv, vec2(0.3467, 0.6953)), b = ioE(vMapUv, vec2(0.6641, 0.6953)); vec2 e = dot(a, a) < dot(b, b) ? a : b; ioEye = smoothstep(1.0, 0.55, dot(e, e)) * uIoLids * (1.0 - clamp(vFaceMix.x + vFaceMix.y, 0.0, 1.0)); vec3 ux = normalize(vec3(viewMatrix * vec4(1.0, 0.0, 0.0, 0.0))); vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), normal)), Y = cross(normal, X); ioEyeN = normalize(normal + X * e.x * 0.75 + Y * e.y * 0.55); ioOil *= (1.0 - ioEye) * (1.0 - 0.75 * clamp(vFaceMix.y, 0.0, 1.0)); }'],
      [END, END + each('float ioH = pow(max(dot(ioEyeN, normalize(lD + geometryViewDir)), 0.0), 420.0); reflectedLight.directSpecular += lC * ioH * 0.32 * ioEye;') + ' reflectedLight.indirectSpecular += ioEnv(reflect(-geometryViewDir, ioEyeN), 0.05) * ioEye * (0.012 + 0.25 * pow(1.0 - max(dot(ioEyeN, geometryViewDir), 0.0), 4.0));'], [H0, H0 + ENV]] });
    // ---- her lace top: skin shines where it is skin, cloth shows its weave where it is cloth ----
    MATS.torso.bumpMap = tBody; MATS.torso.bumpScale = 1.4;
    dress('torso', { u: { uIoNet: { value: netTexNew() } }, fs: [['#include <common>', '#include <common>\nuniform sampler2D uIoNet; float ioNet = 1.0;'], ['#include <map_fragment>', '#include <map_fragment>\n { vec3 tt = texture2D(map, vMapUv).rgb; float n1 = texture2D(uIoNet, vMapUv * vec2(22.0, 17.0)).g, dk = 1.0 - smoothstep(0.02, 0.09, dot(tt, vec3(0.33))); ioNet = mix(1.0, 0.70 + 0.85 * n1, dk * 0.7); diffuseColor.rgb *= ioNet; }'], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= ioNet;'], [H0, H0 + '\nfloat ioOil = 0.8;'], ['#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n float ioSk = smoothstep(0.10, 0.30, diffuseColor.r / max(diffuse.r, 1e-3)); ioOil *= ioSk;'], SKIN] });
    // ---- hair: light runs along the strands (two shines, one pale, one in the hair's own colour, broken up strand by strand), deep parts darker ----
    const HV = [['#include <common>', '#include <common>\nattribute vec4 hdir; varying vec4 vHdir;'], ['#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n vHdir = vec4(hdir.xyz, hdir.w);\n#ifdef USE_SKINNING\n vHdir.xyz = (skinMatrix * vec4(hdir.xyz, 0.0)).xyz;\n#endif\n vHdir.xyz = normalMatrix * vHdir.xyz;']];
    const hair = (key, deep, k) => dress(key, { vs: HV, fs: [['#include <common>', '#include <common>\nvarying vec4 vHdir;'],
      ['#include <alphamap_fragment>', '{ vec4 hA = texture2D(alphaMap, vAlphaMapUv); diffuseColor.a *= vAlphaMapUv.y > 1.0005 ? hA.r : hA.g; }\n float ioDeep = ' + deep + '; diffuseColor.rgb *= ioDeep * vec3(1.06, 0.98, 0.94);'],
      ['#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;'],
      ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= ioDeep;'],
      [END, END + '\n vec3 hT = normalize(vHdir.xyz); float hS = texture2D(bumpMap, vBumpMapUv).x - 0.42; vec3 hT1 = normalize(hT + geometryNormal * (0.10 + 0.40 * hS)), hT2 = normalize(hT + geometryNormal * (-0.16 + 0.5 * hS));' + each('vec3 hV = normalize(lD + geometryViewDir); float a1 = dot(hT1, hV), a2 = dot(hT2, hV); float s1 = pow(sqrt(max(0.0, 1.0 - a1 * a1)), 110.0), s2 = pow(sqrt(max(0.0, 1.0 - a2 * a2)), 18.0), nw = clamp((dot(geometryNormal, lD) + 0.25) / 1.25, 0.0, 1.0); reflectedLight.directSpecular += lC * nw * (vec3(1.0, 0.84, 0.74) * s1 * 0.026 + diffuseColor.rgb * s2 * 0.26) * ' + k.toFixed(2) + ';')]] });
    if (IO_NEWG) { for (const k of ['tress', 'tressIn']) { MATS[k].bumpScale = 0.55; MATS[k].roughness = 0.95; }
    hair('tress', '(0.69 + 0.31 * smoothstep(0.1, 0.8, vHdir.w))', 1.0); hair('tressIn', '(0.60 + 0.36 * smoothstep(0.1, 0.8, vHdir.w))', 0.6);
    MATS.hairmass.bumpMap = tHairB; MATS.hairmass.bumpScale = 1.0; }
    // ---- cloth: her cloak's weave, gold thread that shines like thread, cloth that keeps out of the way of her own hands ----
    const GOLDF = [['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n vec3 gT = texture2D(map, vMapUv).rgb; float ioGold = smoothstep(0.24, 0.48, gT.g / max(gT.r, 0.01)) * smoothstep(0.05, 0.2, gT.r); roughnessFactor = mix(roughnessFactor, 0.42, ioGold);'], ['#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, 0.55, ioGold); diffuseColor.rgb *= 1.0 + 1.2 * ioGold;'], [H0, H0 + ENV], [END, 'radiance += ioEnv(reflect(-geometryViewDir, geometryNormal), 0.42) * 1.3 * ioGold * (1.0 - 0.85 * pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 2.0));\n' + END]];
    const HANDV = [['#include <common>', '#include <common>\nuniform vec4 uIoHand[8]; uniform float uIoHandK;'], ['#include <project_vertex>', `#ifdef USE_SKINNING
 if (capMode < 0.5) { vec2 hh = transformed.xz - uHip.xz; float hl = length(hh); vec3 ro = vec3(hh.x, 0.0, hh.y) / max(hl, 1e-4); float pu = 0.0;
  for (int i = 0; i < 8; i++) { vec3 v = transformed - uIoHand[i].xyz; float R = uIoHand[i].w + 0.007 - uCapPad * 0.55, b = dot(v, ro), d2 = dot(v, v) - b * b, q = smoothstep(2.9, 0.75, sqrt(d2) / R); if (q > 0.0 && b < 0.09) pu = max(pu, max(b + R, 0.0) * q); }
  transformed -= ro * uIoHandK * min(max(pu, 0.0), max(0.0, hl - 0.10)); }
#endif
#include <project_vertex>`]];
    const wv = weaveTexNew(true); wv.repeat.set(10, 29); MATS.robe.normalMap = wv; MATS.robe.normalScale = new THREE.Vector2(0.42, 0.42);
    dress('robe', { vs: HANDV, fs: GOLDF });
    dress('moss', { vs: HANDV }); dress('fern', { vs: HANDV });
    MATS.skirt.bumpMap = tLace; MATS.skirt.bumpScale = 1.8; const net = netTexNew(), NETF = (k, a, b) => [['#include <common>', '#include <common>\nuniform sampler2D uIoNet; float ioNet = 1.0;'], ['#include <map_fragment>', '#include <map_fragment>\n { float n1 = texture2D(uIoNet, vMapUv * vec2(' + a + ')).g, dk = 1.0 - smoothstep(0.02, 0.10, dot(texture2D(map, vMapUv).rgb, vec3(0.33))); ioNet = mix(1.0, 0.62 + 1.05 * n1, dk * ' + b + '); diffuseColor.rgb *= ioNet; }'], ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= ioNet;']];
    dress('skirt', { vs: HANDV, fs: NETF(1, '7.0, 7.0', '0.85'), u: { uIoNet: { value: net } } }); dress('tulle', { vs: HANDV });
    MATS.felt.bumpMap = MATS.felt.map; MATS.felt.bumpScale = 1.3; MATS.brim.bumpMap = MATS.brim.map; MATS.brim.bumpScale = 1.3; dress('brim', { fs: GOLDF }); MATS.hatband.bumpMap = MATS.hatband.map; MATS.hatband.bumpScale = 1.6; MATS.horn.bumpMap = MATS.horn.map; MATS.horn.bumpScale = 0.8;
    // ---- metal, patent leather, beads, lenses: their own colours again, with something to reflect ----
    const metal = (key, c, ro, k) => { const m = MATS[key]; if (!m) return; if (c) m.color.copy(once(c)); if (ro != null) m.roughness = ro; dress(key, { fs: [[H0, H0 + ENV], shine(k)] }); };
    metal('gold', '#d0a045', 0.30, 1.7); metal('silver', '#a9a6ad', 0.32, 0.9); metal('wire', '#281f17', 0.36, 0.7); metal('eyelet', '#b9914a', 0.32, 1.6); metal('aglet', '#b9914a', 0.32, 1.6);
    metal('boot', null, 0.27, 0.42); metal('bead', '#151211', 0.24, 1.0); metal('lens', null, null, 0.6); metal('nail', null, null, 1.5); metal('crystal', null, null, 2.2); metal('horn', null, null, 1.0); metal('leather', '#211712', 0.55, 0.4); metal('wood', '#46261a', 0.45, 0.6); metal('propWood', '#2a1c16', 0.45, 0.5);
    MATS.stitch.color.copy(once('#b08d4a'));
  })();
