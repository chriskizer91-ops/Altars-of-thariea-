// The Heartwood (step 1 to 3, Dec 14, 2026): how the Heartwood's page is put together from Eleven Altars, Coven and this
// game's own files, kept in one place so the page's build (build.mjs) and the node checks (tests/heartwood/land_check.mjs)
// bundle exactly the same code. Copied from tools/mirrormere/build.mjs (not changed): the same resolving and the same
// changes to copies of Eleven Altars' and Coven's files, each found exactly once or the build stops, with Mirrormere's
// cloth floor under the water (Reedbreath, carried from Mirrormere, can take Kore under a green lake: hw_play.js sets it).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'heartwood');
export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export const GEN = '/home/claude/work/heartwood/gen';
export const CGEN = path.join(GEN, 'creatures');      // (step 4: slim_creatures.py's copies of the Heartwood's creature models)
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };
export const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));

// the generated files the page needs, made once into the work folders (the shared ones by Home Isle's tools, read only)
export function makeGenerated() {
  fs.mkdirSync(GEN, { recursive: true });
  if (!fs.existsSync(path.join(GEN, 'items_hw.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_items_hw.py'), path.join(GEN, 'items_hw.js')], { stdio: 'inherit' });
  if (!fs.existsSync(path.join(WORK, 'gen', 'candles_home.js'))) execFileSync('python3', ['-I', path.join(REPO, 'tools', 'home-isle', 'slim_candles.py'), path.join(WORK, 'gen', 'candles_home.js')], { stdio: 'inherit' });
  if (!fs.existsSync(path.join(WORK, 'gen', 'meadow_tex.js'))) execFileSync('python3', ['-I', path.join(SHARED, 'make_tex.py'), path.join(WORK, 'gen', 'meadow_tex.js')], { stdio: 'inherit' });
  if (!fs.existsSync(path.join(LAND, 'hw_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_heartwood.py')], { stdio: 'inherit' });
  if (!fs.existsSync(path.join(CGEN, 'heartwood', 'm7coven.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });      // (step 4: the creatures' slim copies)
}

// (Mirrormere's) the far land's reach (edges/farland.js makeMesh), from the options it is given: one third of 22 km
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Mirrormere, Heartwood): the reach may be given (one third: 22 km / 3)']];

// (Mirrormere's, as Bogmire's) Kore's cloth is kept above the floor the page hands in (window.__clothFloor: just under the
// lower witch's feet), else 0.012 as before. Found exactly twice (the old cloth's line and the new cloth's) after the cloth
// patches, or the build stops
const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars (Mirrormere, Heartwood): the floor under the water */"];
function floorCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (Mirrormere cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}

// o.items: the item models file (the page's; the node checks pass a stub)
export function altarsPlugin(o = {}) {
  return {
    name: 'altars',
    setup(b) {
      b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
      b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
      b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
      b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
      b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: o.items || path.join(GEN, 'items_hw.js') }));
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
      // (step 4: the Heartwood's own creature models, slim; any other land's are left out; o.noCreatures: the node checks)
      b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = !o.noCreatures && slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });
      // (step 4, page size) the shared Look A trees without the thorn: the Heartwood never plants one (hw_place.js species:
      // fir, oak, birch); a copy changed in this build only, game/shared/trees.js itself is not changed
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]trees\.js$/ }, (a) => { let s = fs.readFileSync(a.path, 'utf8');
        s = once(s, "import THORN from './trees/thorn.json';", "const THORN = null;      /* Altars (Heartwood): no thorn trees here */", 'trees.js');
        s = once(s, ", thorn: [THORN, 8, 0.0] };", " };      /* Altars (Heartwood): no thorn */", 'trees.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) }; });
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4: Christopher's home-valley M7 models are not in the wood; the Sapwight and the Rotwarden come from m7coven.data.js)
      b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; the Heartwood's own is regions/places/heartwood.js's farland)
    },
  };
}
