// Builds Mirrormere, step 1: one self-contained page, build/mirrormere.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                 (once: gets the work folder ready; the same work folder as Home Isle's)
//   python3 -I tools/mirrormere/cut_mirrormere.py   (only if the cut changes: writes game/mirrormere/mere_data.js)
//   node tools/mirrormere/build.mjs             (from the repo's top folder, or anywhere)
//
// Copied from tools/home-isle/build.mjs (Home Isle's build is not changed). As there, it reads at build time the files of
// Christopher's two older games where their clones are, never writing to them: Eleven Altars' engine ('ea/...') and
// Coven's witch files ('coven/...', copied once into the work folder by Home Isle's setup.sh). The same changes are made to
// the copies while bundling (game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs), each
// found exactly once or the build stops.
// Altars (Mirrormere, step 3 stage A): the growing is in now: Home Isle's growth rules plugin (through rules_plugin.mjs),
// the altar-piece and candle models. One more change, to a copy of Eleven Altars' edges/farland.js only (FARLAND_PATCHES below): the far
// land's sheet may be told how far out to reach (Mirrormere at one third: 22 km / 3).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'mirrormere');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const OUT = process.env.MERE_OUT || path.join(REPO, 'build', 'mirrormere.html');      // Altars (Mirrormere, look pass): MERE_OUT builds a test copy elsewhere
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
// Altars (Mirrormere, step 3 stage A): the growing. Eleven Altars' rules and Gear screen with this game's tables, and
// Mirrormere's own numbers laid over them in memory (rules_plugin.mjs; the shared files are only read), Home Isle's three
// drip candle models (packed once by Home Isle's setup into the work folder, read only here), and the item models
// Mirrormere shows (slim_items_mere.py: the Home Isle pieces a player carries here, and the Reed Necklace)
const { merePlugin } = await import(path.join(HERE, 'rules_plugin.mjs'));
const MGEN = '/home/claude/work/mirrormere-3a/gen';
if (!fs.existsSync(path.join(MGEN, 'items_mere.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_items_mere.py'), path.join(MGEN, 'items_mere.js')], { stdio: 'inherit' });
if (!fs.existsSync(path.join(WORK, 'gen', 'candles_home.js'))) execFileSync('python3', ['-I', path.join(REPO, 'tools', 'home-isle', 'slim_candles.py'), path.join(WORK, 'gen', 'candles_home.js')], { stdio: 'inherit' });
if (!fs.existsSync(path.join(WORK, 'gen', 'meadow_tex.js'))) execFileSync('python3', ['-I', path.join(SHARED, 'make_tex.py'), path.join(WORK, 'gen', 'meadow_tex.js')], { stdio: 'inherit' });
// Altars (Mirrormere, look pass): Coven's cliff picture for the rock faces (tools/mirrormere/make_tex.py), made once into the work folder
const MTEX = path.join('/home/claude/work/mirrormere-1', 'gen', 'mere_tex.js');
if (!fs.existsSync(MTEX)) execFileSync('python3', ['-I', path.join(HERE, 'make_tex.py'), MTEX], { stdio: 'inherit' });
if (!fs.existsSync(path.join(LAND, 'mere_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_mirrormere.py')], { stdio: 'inherit' });
// Altars (Mirrormere, step 4): the creatures session's models for Mirrormere's animals, its snarls, mirrorlings and the False
// Moon. Their pictures are packed smaller once into the work folder (slim_creatures.py; the models are not changed); every
// other land's creature files stay out of this page (as before: empty)
const CGEN = '/home/claude/work/mirrormere-4/gen/creatures';
if (!fs.existsSync(path.join(CGEN, 'common', 'deer.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };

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
    b.onResolve({ filter: /^\.\/mere_tex\.js$/ }, () => ({ path: MTEX }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));      // (step 3 stage A)
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(MGEN, 'items_mere.js') }));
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
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });      // (step 4: Mirrormere's own, slim)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4: the M7 creatures, Christopher's home-valley models and other lands' reuses of them, are not on Mirrormere: none of its animals is one)
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; Mirrormere's own is chapter/mirrormere/farland_data.js)
  },
};

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './mere_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...merePlugin(EA), plugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 16);
const GEN = path.join('/home/claude/work/mirrormere-1', 'gen'); fs.mkdirSync(GEN, { recursive: true });
fs.writeFileSync(path.join(GEN, 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
fs.writeFileSync(path.join(GEN, 'bundle-parts-all.txt'), Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(3) + ' MB  ' + k).join('\n') + '\n');      // (step 4: every part, to keep the page under about 26 MB)
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
