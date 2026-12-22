// pack_tower.mjs (Dec 22, 2026): Christopher's Honeysuckle Tower, as the Honeysuckle Isle's page carries it.
//
//   node --max-old-space-size=6000 tools/honeysuckle/pack_tower.mjs [folder with ext/ int/ woods/]
//
// His own model (Thariea-system-maps, playable/Honeysuckle-Tower-Microcosm.html, 6 million triangles) was baked onto lighter
// ones by the scripts in tools/honeysuckle/bake (see its README); they leave <name>/<name>.model.js, whose shape is told in
// bake/SPEC.md. This lays all the numbers of one file in one block, each kind sorted so that it packs small (differences,
// low and high bytes apart), and squeezes it: nothing is lost but what the models already round. tower_model.js opens it.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath, pathToFileURL } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = process.argv[2] || '/home/claude/work/honeytower', OUT = path.join(HERE, '..', '..', 'game', 'honeysuckle', 'tower');
// left out: the pieces of the outside that the rooms' file repeats (the outside is always drawn when they would show)
const SKIP = { int: /^prop_(outer|spirelet)_8$/ };
const raw = b64 => Buffer.from(b64, 'base64');
const typed = (b, T) => new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
function planes(A, k, size, delta) {      // A: whole numbers (Uint16 or Uint32 or Uint8), k to a point
  const n = A.length / k, M = size === 4 ? 4294967296 : size === 2 ? 65536 : 256, out = Buffer.alloc(A.length * size); let o = 0;
  const D = new Uint32Array(n);
  for (let c = 0; c < k; c++) { let p = 0; for (let i = 0; i < n; i++) { const v = A[i * k + c]; let d = delta ? (v - p + M) % M : v; if (delta) { d = d < M / 2 ? d * 2 : (M - d) * 2 - 1; p = v; } D[i] = d; } for (let s = 0; s < size; s++) for (let i = 0; i < n; i++) out[o++] = (D[i] / 2 ** (8 * s)) & 255; }
  return out;
}
for (const name of ['ext', 'int', 'woods']) {
  const M = (await import(pathToFileURL(path.join(SRC, name, name + '.model.js')))).default, bin = []; let off = 0, tris = 0;
  const put = b => { const r = [off, b.length]; bin.push(b); off += b.length; return r; };
  const parts = M.parts.filter(p => !(SKIP[name] && SKIP[name].test(p.name))).map(p => {
    const q = {}, b = {}; for (const k in p) if (!['pos', 'uv', 'nor', 'col', 'idx', 'inst', 'icol', 'i32'].includes(k)) q[k] = p[k];
    if (p.pos) { b.pos = put(planes(typed(raw(p.pos), Uint16Array), 3, 2, true)); b.uv = put(planes(typed(raw(p.uv), Uint16Array), 2, 2, true)); b.nor = put(planes(typed(raw(p.nor), Uint8Array), 4, 1, true));
      const I = typed(raw(p.idx), p.i32 ? Uint32Array : Uint16Array); b.idx = [...put(planes(I, 1, p.i32 ? 4 : 2, true)), p.i32 ? 4 : 2]; tris += I.length / 3 * (p.n || 1); }
    if (p.col) b.col = put(planes(typed(raw(p.col), Uint8Array), 4, 1, true));
    for (const k of ['inst', 'icol']) if (p[k]) { const f = typed(raw(p[k]), Float32Array), w = k === 'inst' ? 16 : 3; for (let i = 0; i < f.length; i++) f[i] = k === 'icol' ? Math.round(f[i] * 256) / 256 : Math.round(f[i] * 16384) / 16384; b[k] = put(planes(new Uint32Array(f.buffer), w, 4, false)); }
    q.b = b; return q;
  });
  const all = Buffer.concat(bin), z = zlib.deflateSync(all, { level: 9 });
  const o = { v: 2, name, meta: M.meta, maps: M.maps, parts, bytes: all.length, bin: z.toString('base64') };
  const s = '// Made by tools/honeysuckle/pack_tower.mjs from Christopher\'s Honeysuckle Tower. Do not edit by hand.\nexport default ' + JSON.stringify(o) + ';\n';
  fs.writeFileSync(path.join(OUT, name + '.js'), s);
  console.log(name, 'parts', parts.length, 'triangles', tris, 'numbers', (all.length / 1e6).toFixed(1), '->', (z.length / 1e6).toFixed(1), 'MB; pictures', (JSON.stringify(M.maps).length / 1e6).toFixed(1), 'MB; file', (s.length / 1e6).toFixed(1), 'MB');
}
