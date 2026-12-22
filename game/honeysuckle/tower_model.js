// tower_model.js (Dec 22, 2026): opens Christopher's Honeysuckle Tower (tower/ext.js the outside, tower/int.js the eight
// rooms, tower/woods.js the woods round it; packed by tools/honeysuckle/pack_tower.mjs) and makes its materials.
//   const M = await openModel(PACK, { maxCol, maxNrm, orm })     pictures no larger than the setting can carry
//   M.geometry(part)      one part's shape                        M.material(part, opts)   its material (shared where alike)
//   M.mesh(part, opts)    the two together, drawn in its copies where it has them
import * as THREE from 'three';
import { U } from 'ea/world.js';

const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
async function inflate(a) { return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); }
// the packer's sorting undone: each number of a point in its own row, low bytes first, kept as differences where they pack better
function rows(B, [off, len], k, size, delta) {
  const n = len / size / k, T = size === 4 ? Uint32Array : size === 2 ? Uint16Array : Uint8Array, A = new T(n * k); let o = off;
  for (let c = 0; c < k; c++) { let p = 0; for (let i = 0; i < n; i++) { let d = B[o + i]; if (size > 1) d |= B[o + n + i] << 8; if (size > 2) d = (d | (B[o + 2 * n + i] << 16) | (B[o + 3 * n + i] << 24)) >>> 0;
    if (delta) { d = d & 1 ? -((d + 1) / 2) : d / 2; p = A[i * k + c] = p + d; p = A[i * k + c]; } else A[i * k + c] = d; } o += n * size; }
  return A;
}
async function picture(url, srgb, max, repeat) {
  let bmp = await createImageBitmap(await (await fetch(url)).blob());
  if (bmp.width > max) { const c = document.createElement('canvas'), k = max / bmp.width; c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height); if (bmp.close) bmp.close(); bmp = c; }
  const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export async function openModel(PACK, o = {}) {
  const B = await inflate(b64(PACK.bin)); PACK.bin = null;
  const by = Object.fromEntries(PACK.parts.map(p => [p.name + '|' + (p.lod || 0), p])), tile = new Set(PACK.parts.filter(p => p.uvs).map(p => p.atlas));
  const T = {}, jobs = [];
  for (const [a, M] of Object.entries(PACK.maps)) { T[a] = {}; for (const [k, url] of Object.entries(M)) { if (k === 'orm' && o.orm === false) continue; const max = k === 'col' ? (a === 'crown' || a === 'body' ? o.maxCol || 4096 : Math.min(o.maxCol || 4096, o.maxCol2 || 4096)) : o.maxNrm || 4096;
    jobs.push(picture(url, k === 'col' || k === 'glow', max, tile.has(a)).then(t => { T[a][k] = t; })); } }
  await Promise.all(jobs); PACK.maps = null;
  const G = new Map(), MATS = new Map();
  const self = { meta: PACK.meta, parts: PACK.parts, maps: T, tris: 0,
    part(name, lod = 0) { return by[name + '|' + lod] || null; },
    // the part whose shape this one uses (a repeated thing on another floor)
    shape(p) { return p.ref ? by[p.ref + '|' + (p.lod || 0)] || by[p.ref + '|0'] : p; },
    geometry(p) {
      const key = p; if (G.has(key)) return G.get(key);
      const s = self.shape(p), b = s.b, own = p.b.col || b.col;
      let g; if (s !== p) { const g0 = self.geometry(s); if (!p.b.col) { G.set(key, g0); return g0; } g = new THREE.BufferGeometry(); for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); }
      else {
        g = new THREE.BufferGeometry(); const P = rows(B, b.pos, 3, 2, true), q = s.q, pos = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) for (let c = 0; c < 3; c++) pos[i + c] = q[c] + q[3 + c] * P[i + c] / 65535;
        const V = rows(B, b.uv, 2, 2, true), uvk = (s.uvs || 1) / 65535, uv = new Float32Array(V.length); for (let i = 0; i < V.length; i++) uv[i] = V[i] * uvk;
        const N = rows(B, b.nor, 4, 1, true), nv = N.length / 4, nor = new Int8Array(nv * 3); for (let i = 0; i < nv; i++) { nor[i * 3] = N[i * 4]; nor[i * 3 + 1] = N[i * 4 + 1]; nor[i * 3 + 2] = N[i * 4 + 2]; if (!nor[i * 3] && !nor[i * 3 + 1] && !nor[i * 3 + 2]) nor[i * 3 + 1] = 127; }
        const I = rows(B, b.idx, 1, b.idx[2], true); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
      }
      if (own) { const C = rows(B, own, 4, 1, true), n = C.length / 4, c3 = new Uint8Array(n * 3), sw = new Uint8Array(n); let any = 0; for (let i = 0; i < n; i++) { c3[i * 3] = C[i * 4]; c3[i * 3 + 1] = C[i * 4 + 1]; c3[i * 3 + 2] = C[i * 4 + 2]; sw[i] = C[i * 4 + 3]; }
        g.setAttribute('color', new THREE.BufferAttribute(c3, 3, true)); if (PACK.name === 'woods') g.setAttribute('sway', new THREE.BufferAttribute(sw, 1, true)); void any; }
      g.computeBoundingSphere(); g.computeBoundingBox(); G.set(key, g); return g;
    },
    // opts: { gain (colour), glow, lift (a little light of its own), env, envK, sway, bloom: { value }, name, key }
    material(p, opts = {}) {
      const s = self.shape(p), t = T[p.atlas || s.atlas], vc = !!(p.b.col || s.b.col), side = p.side || s.side, cut = p.cut || s.cut, key = [p.atlas || s.atlas, vc, side, cut, opts.key || ''].join('|');
      if (MATS.has(key)) return MATS.get(key);
      const m = new THREE.MeshStandardMaterial({ map: t.col || null, normalMap: t.nrm || null, roughnessMap: t.orm || null, metalnessMap: t.orm || null, roughness: t.orm ? 1 : 0.75, metalness: t.orm ? opts.metal ?? 0.85 : 0, vertexColors: vc, side: side === 2 ? THREE.DoubleSide : THREE.FrontSide, alphaTest: cut || 0 });
      m.normalScale.set(1, -1); if (opts.gain) m.color.setScalar(opts.gain); if (t.glow) { m.emissiveMap = t.glow; m.emissive.set(0xffffff); m.emissiveIntensity = opts.glow ?? 1.4; }
      if (opts.env) { m.envMap = opts.env; m.envMapIntensity = opts.envK ?? 0.6; }
      const lift = opts.lift || 0, leafy = side === 2 && !!opts.sway;
      m.onBeforeCompile = sh => {
        sh.uniforms.uLift = m.userData.lift; sh.uniforms.uGoldK = opts.gold || { value: 0 };
        if (opts.sway || opts.bloom || opts.gild) { sh.uniforms.uTime = U.uTime; sh.uniforms.uWave = opts.bloom || opts.gild || { value: 1e4 };
          sh.vertexShader = 'uniform float uTime, uWave;\n' + (opts.sway ? 'attribute float sway;\n' : '') + 'varying float vOpen;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            vOpen=0.;
            ${opts.bloom ? `{ float y0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y; float k=smoothstep(0.,7.,uWave-y0); float pop=k*(1.+0.35*sin(k*3.1416)); transformed*=mix(0.34,1.85,pop); vOpen=k; }` : ''}${opts.gild ? `{ float y0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y; vOpen=smoothstep(0.,7.,uWave-y0); }` : ''}
            ${opts.sway ? `{ vec3 wp=(modelMatrix*${'\n#ifdef USE_INSTANCING\n'}instanceMatrix*${'\n#endif\n'}vec4(0.,0.,0.,1.)).xyz; float w=uTime*1.1+wp.x*0.13+wp.z*0.17; float a=sway*sway; transformed.x+=a*(sin(w+position.y*0.21)*0.34+sin(w*2.3+position.x*0.5)*0.12); transformed.z+=a*cos(w*0.83+position.y*0.17)*0.28; transformed.y+=a*sin(w*1.7+position.x*0.7)*0.07; }` : ''}`);
          sh.fragmentShader = 'varying float vOpen;\n' + sh.fragmentShader; }
        // leaves and flowers face out from the crown whichever side is seen, so their light rolls over it
        if (leafy) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
        sh.fragmentShader = 'uniform float uLift, uGoldK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance+=diffuseColor.rgb*uLift;${opts.bloom ? '\n          totalEmissiveRadiance+=(diffuseColor.rgb*vec3(0.62,0.40,0.12)+vec3(0.10,0.048,0.004))*vOpen*uGoldK;' : ''}${opts.gild ? '\n          totalEmissiveRadiance+=(diffuseColor.g*vec3(1.1,0.55,0.03)+vec3(0.05,0.024,0.))*vOpen*uGoldK;' : ''}`);
      };
      m.userData.lift = { value: lift }; m.customProgramCacheKey = () => 'honeytower' + key + (opts.sway ? 's' : '') + (opts.bloom ? 'b' : '') + (leafy ? 'l' : '');
      MATS.set(key, m); return m;
    },
    copies(p) { return p.b.inst ? { n: p.n, inst: new Float32Array(rows(B, p.b.inst, 16, 4, false).buffer), icol: p.b.icol ? new Float32Array(rows(B, p.b.icol, 3, 4, false).buffer) : null } : null; },
    // want: a list of which copies (their numbers); all if not given
    mesh(p, opts = {}, want = null) {
      const g = self.geometry(p), m = opts.material || self.material(p, opts), C = self.copies(p); let o3;
      if (C) { const L = want || Array.from({ length: C.n }, (_, i) => i); o3 = new THREE.InstancedMesh(g, m, L.length); const M4 = o3.instanceMatrix.array; L.forEach((i, j) => M4.set(C.inst.subarray(i * 16, i * 16 + 16), j * 16));
        if (C.icol) { const c = new Float32Array(L.length * 3); L.forEach((i, j) => c.set(C.icol.subarray(i * 3, i * 3 + 3), j * 3)); o3.instanceColor = new THREE.InstancedBufferAttribute(c, 3); } o3.computeBoundingSphere(); }
      else o3 = new THREE.Mesh(g, m);
      o3.name = p.name; o3.userData.tris = g.index.count / 3 * (C ? o3.count : 1); return o3;
    },
    done() { /* the shapes that are never asked for again could be let go here */ },
  };
  return self;
}
