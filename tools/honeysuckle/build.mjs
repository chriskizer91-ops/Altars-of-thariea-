// Builds the Honeysuckle Isle (Dec 22, 2026): one self-contained page, build/honeysuckle.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                            (once: the shared work folder, as for every land)
//   python3 -I tools/honeysuckle/cut_honeysuckle.py        (only if the frame changes: writes game/honeysuckle/honey_data.js; then tools/map/cut_map.py)
//   node tools/honeysuckle/pack_tower.mjs                  (only if the tower's models change: writes game/honeysuckle/tower/)
//   node tools/honeysuckle/build.mjs
// Copied from tools/northwood/build.mjs (which is not changed, and never run from here). The rules are Northwood's, the land
// before it on the journey (tools/northwood/rules_plugin.mjs): this isle has no levels, pieces or beasts of its own.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'honeysuckle');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const OUT = process.env.HONEY_OUT || path.join(REPO, 'build', 'honeysuckle.html');      // HONEY_OUT builds a test copy elsewhere
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { better } = await import(path.join(REPO, 'tools', 'shared', 'better_models.mjs'));      // Altars (better models): the last word over each file
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
// Northwood's growing: Eleven Altars' rules and Gear screen with this game's tables, and Northwood's own laid over them in
// memory (rules_plugin.mjs), Home Isle's drip candle models (from the shared work folder, read only), the item models a
// player carries in (Mirrormere's slim_items_mere.py, run into Northwood's own work folder), Coven's cliff picture for the
// rock faces (Mirrormere's make_tex.py, run into Northwood's own work folder)
const { northPlugin } = await import(path.join(HERE, '..', 'northwood', 'rules_plugin.mjs'));
const NGEN = '/home/claude/work/honeysuckle/gen'; fs.mkdirSync(NGEN, { recursive: true });
const ITEMS = path.join(NGEN, 'items_honey.js');
if (!fs.existsSync(ITEMS)) execFileSync('python3', ['-I', path.join(REPO, 'tools', 'mirrormere', 'slim_items_mere.py'), ITEMS], { stdio: 'inherit' });
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('the shared work folder lacks gen/' + f + ': run sh tools/home-isle/setup.sh');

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
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => stub('export default null;'));      // (step 4: Northwood's own, slim)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4: only the Thornhound and the Wickstoat, slim)
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; Mirrormere's own is chapter/mirrormere/farland_data.js)
  },
};

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './honey_play.js'; boot();", resolveDir: LAND, loader: 'js' },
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
