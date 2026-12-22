// Builds Northwood (Chapter V, "Midnight"), steps 1 to 4: one self-contained page, build/northwood.html (opens offline,
// nothing fetched).
//   sh tools/home-isle/setup.sh                    (once: gets the shared work folder ready; read only here)
//   python3 -I tools/northwood/cut_northwood.py    (only if the cut changes: writes game/northwood/north_data.js)
//   node tools/northwood/arrive.mjs                (only if the arrival changes: writes game/northwood/north_arrive.json)
//   node tools/northwood/build.mjs                 (from the repo's top folder, or anywhere)
//
// Copied from tools/mirrormere/build.mjs (Mirrormere's build is not changed; read its header). As there, it reads at
// build time the files of Christopher's two older games where their clones are, never writing to them, makes the same
// changes to the copies while bundling (game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs,
// panel_patches.mjs: each found exactly once or the build stops), and Mirrormere's own two (the far land's reach,
// FARLAND_PATCHES; Kore's cloth floor, CLOTH_FLOOR). Northwood's own: the land's files (game/northwood), its rules plugin
// (tools/northwood/rules_plugin.mjs: Northwood's tables and words laid over the shared ones in memory), its generated
// pictures and models in its own work folder (/home/claude/work/northwood/gen).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'northwood');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const OUT = process.env.NORTH_OUT || path.join(REPO, 'build', 'northwood.html');      // NORTH_OUT builds a test copy elsewhere
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
// Northwood's growing: Eleven Altars' rules and Gear screen with this game's tables, and Northwood's own laid over them in
// memory (rules_plugin.mjs), Home Isle's drip candle models (from the shared work folder, read only), the item models a
// player carries in (Mirrormere's slim_items_mere.py, run into Northwood's own work folder), Coven's cliff picture for the
// rock faces (Mirrormere's make_tex.py, run into Northwood's own work folder)
const { northPlugin } = await import(path.join(HERE, 'rules_plugin.mjs'));
const NGEN = '/home/claude/work/northwood/gen'; fs.mkdirSync(NGEN, { recursive: true });
const ITEMS = path.join(NGEN, 'items_north.js'), NTEX = path.join(NGEN, 'north_tex.js');
if (!fs.existsSync(ITEMS)) execFileSync('python3', ['-I', path.join(REPO, 'tools', 'mirrormere', 'slim_items_mere.py'), ITEMS], { stdio: 'inherit' });
if (!fs.existsSync(NTEX)) execFileSync('python3', ['-I', path.join(REPO, 'tools', 'mirrormere', 'make_tex.py'), NTEX], { stdio: 'inherit' });
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('the shared work folder lacks gen/' + f + ': run sh tools/home-isle/setup.sh');
if (!fs.existsSync(path.join(LAND, 'north_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_northwood.py')], { stdio: 'inherit' });

// Altars (Northwood, step 4): the creatures session's models for Northwood's animals, its snarls and the Bare Crown. Their
// pictures are packed smaller once into Northwood's work folder (tools/northwood/slim_creatures.py, as Mirrormere's: the
// models are not changed); every other creature file stays left out. The M7 data (Christopher's home-valley creatures,
// m7data.js) is kept with only the two Northwood reuses: the pine wolf (the Thornhound, recoloured, thorns cut) and the
// pine marten (the Wickstoat).
const CGEN = path.join(NGEN, 'creatures');
if (!fs.existsSync(path.join(CGEN, 'm7data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };
// Altars (Northwood, step 4): the page size. Northwood plants only Coven's firs and birches (north_place.js), so in this
// build only the shared trees.js's oak and thorn shapes are the fir's (the same file twice is bundled once: about 1.7 MB
// less). game/shared/trees.js is not changed; its oak and thorn kinds are made but never planted here.
const TREE_SAME = /[\\/]game[\\/]shared[\\/]trees[\\/](oak|thorn)\.json$/;

// Altars (Mirrormere): the far land's reach (edges/farland.js makeMesh), from the options it is given
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Mirrormere): the reach may be given (one third: 22 km / 3)']];
// Altars (Mirrormere, step 3 stage B): Kore's cloth (Coven's jester_kit.js, its old cloth and Home Isle's new one,
// cloth_patches.mjs) is kept above the ground at height 0, where Coven's scenes have their floor. Under the lake (Reedbreath)
// the witches walk the bed below 0, and her cape stood straight up to height 0 like a column. In Mirrormere's copy only, the
// floor is the one the page hands in (window.__clothFloor: just under the lower witch's feet; mere_play.js), else 0.012 as
// before. Found exactly twice (the old cloth's line and the new cloth's) after the cloth patches, or the build stops.
const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars (Mirrormere): the floor under the water */"];
function mereCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (Mirrormere cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}

const plugin = {
  name: 'altars',
  setup(b) {
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/north_tex\.js$/ }, () => ({ path: NTEX }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));      // (step 3 stage A)
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: ITEMS }));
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
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), mereCloth(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8'))))), loader: 'text' } : undefined));
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    const stub = (contents) => ({ contents, loader: 'js' });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });      // (step 4: Northwood's own, slim)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => ({ contents: process.env.BETTER === 'old' ? fs.readFileSync(path.join(CGEN, 'm7data.js'), 'utf8') : 'export default {};', loader: 'js' }));      // (step 4: only the Thornhound and the Wickstoat, slim; Dec 22: the better models' wolf and marten are their own, so none of it)
    b.onResolve({ filter: /^\.\/trees\/(oak|thorn)\.json$/ }, (a) => (a.resolveDir.split(path.sep).join('/').endsWith('game/shared') ? { path: path.join(SHARED, 'trees', 'fir.json') } : undefined));      // (step 4: TREE_SAME)
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; Mirrormere's own is chapter/mirrormere/farland_data.js)
  },
};

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './north_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...northPlugin(EA), plugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 16);
fs.writeFileSync(path.join(NGEN, 'bundle-inputs.json'), JSON.stringify(Object.fromEntries(Object.entries(ins).map(([k, v]) => [k, v.bytesInOutput]))));
fs.writeFileSync(path.join(NGEN, 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
