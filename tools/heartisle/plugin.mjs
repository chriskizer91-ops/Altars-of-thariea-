// The Heartisle's bundling plugin (build.mjs, and the node tests in tests/heartisle/ that bundle parts of the page).
// Read build.mjs's header for what it does. Reads the shared files and the older games' clones; writes nothing.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'heartisle');
export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export const HGEN = process.env.HEART_GEN || '/home/claude/work/heartisle/gen';
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
const { heartPlugin } = await import(path.join(HERE, 'rules_plugin.mjs'));
// step 4: the slim creatures (tools/heartisle/slim_creatures.py; the hare is left out of the page: heart_beasts.json)
const CGEN = '/home/claude/work/heartisle/gen/creatures', KEEP_OUT = ['harvest/hare.data.js'];
if (!fs.existsSync(path.join(CGEN, 'heartisle', 'heartroot.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); if (!m || KEEP_OUT.includes(m[1])) return null; const q = path.join(CGEN, m[1]); return fs.existsSync(q) ? q : null; };

// Mirrormere's far-land reach (edges/farland.js makeMesh), repeated here
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars: the reach may be given (one third: 22 km / 3)']];
// Mirrormere's cloth floor for Kore's cape under the water (Reedbreath), repeated here: found exactly twice after the cloth patches
const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars: the floor the page hands in */"];
function heartCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}

export const plugin = {
  name: 'altars-heartisle',
  setup(b) {
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(HGEN, 'items_heart.js') }));
    // Heartisle: the keep's pieces and the greatest altar's canopy, slimmed (slim_keep.py)
    b.onResolve({ filter: /^\.\/keep\/[a-z_]+\.baked\.js$/ }, (a) => ({ path: path.join(HGEN, 'keep', path.basename(a.path)) }));
    b.onResolve({ filter: /^\.\/altar\/baked\/canopy\.baked\.js$/ }, (a) => (a.resolveDir.split(path.sep).join('/').endsWith('/heartisle') ? { path: path.join(HGEN, 'keep', 'canopy.baked.js') } : undefined));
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
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), heartCloth(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8'))))), loader: 'text' } : undefined));      // (as text: coven_chars.js runs them as scripts; 'js' here left window.makeMoonIo unmade, the page never ready: found by the browser check, wave 2)
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    const stub = (contents) => ({ contents, loader: 'js' });
    // step 4: the Heartisle's own creatures (ponies, swans, the Hearth Swan, the Heartfire's root under the Cold Heart), slim
    // copies made by slim_creatures.py into /home/claude/work/heartisle/gen/creatures (made again if missing); every other
    // creature's data stays out of the page
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; the Heartisle's own is edges/farland_heartisle.js)
  },
};

export const plugins = () => [...heartPlugin(EA), plugin];
