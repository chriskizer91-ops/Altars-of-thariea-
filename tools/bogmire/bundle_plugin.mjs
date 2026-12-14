// Bogmire Fen: the bundling rules shared by the page's build (tools/bogmire/build.mjs) and the node checks of the page's
// own modules (tests/bogmire/headless_test.mjs): where 'ea/...' and 'coven/...' are read from, the work folder's packed
// models, and the in-memory changes to copies of Eleven Altars' and Coven's files (each found exactly once, or twice where
// said, or the build stops). Moved here from build.mjs unchanged, so both bundle the same code.
//   const { altarsPlugin, bogPlugin, EA, WORK, BGEN } = await import('./bundle_plugin.mjs');
//   plugins: [...bogPlugin(EA), altarsPlugin({ covenStub })]   (covenStub: the node check's stand-in for the witches)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'bogmire');
export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
// the growing (rules_plugin.mjs: the shared files are only read), Home Isle's drip candle models (packed once by Home Isle's
// setup into the shared work folder, read only here), and the item models the fen shows (slim_items_bog.py, into the fen's
// own work folder)
const { bogPlugin } = await import(path.join(HERE, 'rules_plugin.mjs'));
export { bogPlugin };
export const BGEN = '/home/claude/work/bogmire/gen'; fs.mkdirSync(BGEN, { recursive: true });
if (!fs.existsSync(path.join(BGEN, 'items_bog.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_items_bog.py'), path.join(BGEN, 'items_bog.js')], { stdio: 'inherit' });
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('the shared work folder has no gen/' + f + ': run tools/home-isle/setup.sh first');
if (!fs.existsSync(path.join(LAND, 'bog_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_bogmire.py')], { stdio: 'inherit' });

// step 4: the fen's creatures (its animals, Old Gulp, the snarls' dead lamps and lamp-hooks, the pole-walker's pole, the
// Choir's lamps), slim copies (slim_creatures.py) in the fen's own work folder; every other creature file is left out
export const CGEN = path.join(BGEN, 'creatures');
if (!fs.existsSync(path.join(CGEN, 'bogmire', 'pole.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };

// Altars (Bogmire): the dead lamp-poles' distance from the wall (chapter/bogmire/landmarks.js), from the option it is given
const BOG_PATCHES = [['if (W.wallDist(x, z) < 120) continue;', 'if (W.wallDist(x, z) < (this.wallIn ?? 120)) continue;      /* Altars (Bogmire): the distance may be given (one third) */']];
// Altars (Mirrormere): the far land's reach (edges/farland.js makeMesh), from the options it is given
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Mirrormere): the reach may be given (one third: 22 km / 3)']];
// Altars (Mirrormere, step 3 stage B): Kore's cloth (Coven's jester_kit.js, its old cloth and Home Isle's new one,
// cloth_patches.mjs) is kept above the ground at height 0, where Coven's scenes have their floor. Under the lake (Reedbreath)
// the witches walk the bed below 0, and her cape stood straight up to height 0 like a column. In Mirrormere's copy only, the
// floor is the one the page hands in (window.__clothFloor: just under the lower witch's feet; bog_play.js), else 0.012 as
// before. Found exactly twice (the old cloth's line and the new cloth's) after the cloth patches, or the build stops.
const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars (Mirrormere, Bogmire): the floor under the water */"];
function bogCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (Mirrormere cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}

export const altarsPlugin = (opts = {}) => ({
  name: 'altars',
  setup(b) {
    if (opts.covenStub) b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: opts.covenStub }));
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
        b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));      // (step 3 stage A)
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(BGEN, 'items_bog.js') }));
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
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]chapter[\\/]bogmire[\\/]landmarks\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      for (const [from, to] of BOG_PATCHES) s = once(s, from, to, 'landmarks.js (Bogmire)');
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
    });
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), bogCloth(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8'))))), loader: 'text' } : undefined));
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    const stub = (contents) => ({ contents, loader: 'js' });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });      // (step 4: the fen's own, slim)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4: the M7 creatures are left out: the bogcaps, M7 glowcaps recoloured, are not in the fen; a call he can overrule)
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; Mirrormere's own is chapter/mirrormere/farland_data.js)
  },
});
