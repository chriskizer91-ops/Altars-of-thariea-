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
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => stub('export default null;'));      // step 4 (creatures): not in this wave
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // the home valley's far land (the Stormwall's is farland_stormwall.js)
  },
};
