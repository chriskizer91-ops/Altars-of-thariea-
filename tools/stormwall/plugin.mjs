// The Stormwall's bundling plugin, shared by its page build (build.mjs) and its node checks (tests/stormwall/*.mjs).
// Copied from Mirrormere's build.mjs (its plugin, unchanged in what it does) with the Stormwall's own generated files:
// it reads at build time Eleven Altars' engine ('ea/...') and Coven's witch files ('coven/...') where their clones are,
// never writing to them, and makes the same in-memory changes to the copies (game/shared/*_patches.mjs), each found
// exactly once or the build stops. The shared files are only read.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'stormwall');
export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export const SGEN = '/home/claude/work/stormwall/gen';      // the Stormwall's own generated files
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));

// the generated files, made once (each script only reads its sources)
export function makeGen() {
  fs.mkdirSync(SGEN, { recursive: true });
  const run = (script, out, args = []) => { if (!fs.existsSync(out)) execFileSync('python3', ['-I', script, ...args, out], { stdio: 'inherit' }); };
  run(path.join(HERE, 'slim_items_storm.py'), path.join(SGEN, 'items_storm.js'));
  run(path.join(REPO, 'tools', 'home-isle', 'slim_candles.py'), path.join(WORK, 'gen', 'candles_home.js'));
  run(path.join(SHARED, 'make_tex.py'), path.join(WORK, 'gen', 'meadow_tex.js'));
  run(path.join(REPO, 'tools', 'mirrormere', 'make_tex.py'), path.join(SGEN, 'storm_tex.js'));      // Coven's cliff picture
  if (!fs.existsSync(path.join(LAND, 'storm_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_stormwall.py')], { stdio: 'inherit' });
}

// Mirrormere's: the far land's reach (edges/farland.js makeMesh), from the options it is given
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Mirrormere, Stormwall): the reach may be given (one third: 22 km / 3)']];
// Mirrormere's cloth floor (Kore's cape kept above the floor the page hands in, window.__clothFloor), as there
const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars (Mirrormere, Stormwall): the floor the page hands in */"];
function floorCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}

// step 4 (wave 2): where the slim creature files are, and the runtime's unpacking of their packed mesh
export const CGEN = path.join(SGEN, 'creatures');
export function makeCreatures() {
  if (!fs.existsSync(path.join(CGEN, 'stormwall', 'gull_flock.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
}
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(stormwall\/.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };
const UNPACK = `import { unzlibSync as unz_ } from 'three/examples/jsm/libs/fflate.module.js';
// Altars (the Stormwall): a slim file's mesh comes packed without loss in one field, zmesh (tools/stormwall/slim_creatures.py)
function unpackMesh_(data) {
  const [n, ni] = data.zcount, raw = unz_(b64(data.zmesh)); let o = 0; const take = k => { const s = raw.subarray(o, o + k); o += k; return s; };
  const p16 = (w) => { const a = new Uint16Array(n * w); for (let k = 0; k < w; k++) { const lo = take(n), hi = take(n); for (let i = 0; i < n; i++) a[i * w + k] = lo[i] | (hi[i] << 8); } return a; };
  const p8 = (w, T) => { const a = new T(n * w); for (let k = 0; k < w; k++) { const s = take(n); for (let i = 0; i < n; i++) a[i * w + k] = s[i]; } return a; };
  const P = p16(3), N = p8(3, Int8Array), UV = p16(2), JI = p8(4, Uint8Array), JW = p8(4, Uint8Array);
  const b0 = take(ni), b1 = take(ni), b2 = take(ni), b3 = take(ni), I = data.meta.index === 16 ? new Uint16Array(ni) : new Uint32Array(ni); let acc = 0;
  for (let i = 0; i < ni; i++) { const v = (b0[i] | (b1[i] << 8) | (b2[i] << 16) | (b3[i] << 24)) >>> 0; acc += (v >>> 1) ^ -(v & 1); I[i] = acc; }
  return { P, N, UV, JI, JW, IB: new Uint8Array(I.buffer) };
}
`;
export const RUNTIME_PATCH = [
  ["const CACHE = new Map();", UNPACK + "const CACHE = new Map();"],
  ["const P = new Uint16Array(b64(data.pos).buffer), N = new Int8Array(b64(data.nrm).buffer), UV = new Uint16Array(b64(data.uv).buffer), JI = b64(data.ji), JW = b64(data.jw), IB = b64(data.idx);",
   "const { P, N, UV, JI, JW, IB } = data.zmesh ? unpackMesh_(data) : { P: new Uint16Array(b64(data.pos).buffer), N: new Int8Array(b64(data.nrm).buffer), UV: new Uint16Array(b64(data.uv).buffer), JI: b64(data.ji), JW: b64(data.jw), IB: b64(data.idx) };      // Altars (the Stormwall): or unpacked"],
];

export const stormPlugin = {
  name: 'altars-stormwall',
  setup(b) {
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/storm_tex\.js$/ }, () => ({ path: path.join(SGEN, 'storm_tex.js') }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(SGEN, 'items_storm.js') }));
    const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };
    const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path);
      for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
    });
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]edges[\\/]farland\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      for (const [from, to] of FARLAND_PATCHES) s = once(s, from, to, 'farland.js');
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
    });
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), floorCloth(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8'))))), loader: 'text' } : undefined));
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    const stub = (contents) => ({ contents, loader: 'js' });
    // step 4 (Dec 14, wave 2): the Stormwall's own creature files, slim (tools/stormwall/slim_creatures.py); every other
    // land's stays out (empty), and so do the M7 creatures (Christopher's home-valley models): none of the Stormwall's is one
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));
    // the slim files' mesh is packed without loss ('zmesh'); a copy of creatures2/common/runtime.js unpacks it (RUNTIME_PATCH)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]creatures2[\\/]common[\\/]runtime\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      for (const [from, to] of RUNTIME_PATCH) s = once(s, from, to, 'creatures2/common/runtime.js');
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
    });
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // the home valley's far land (the Stormwall's is farland_stormwall.js)
  },
};
