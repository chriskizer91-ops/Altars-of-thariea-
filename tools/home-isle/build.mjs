// Builds Home Isle: one self-contained page, build/home-isle.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                 (once: gets the work folder ready)
//   node tools/home-isle/build.mjs              (from the repo's top folder, or anywhere)
//
// It reads, at build time, files of Christopher's two older games where their clones are (never writing to them):
//   - Eleven Altars (EA below): its engine (world, region kit, movement pieces, plants, sky, water), imported as 'ea/...'
//   - Coven of the Moon Faire: the witches' files, copied once into the work folder by setup.sh, imported as 'coven/...'
// The few changes made to those files are made to the copies while bundling, never to the clones: game/shared/
// ea_patches.mjs (Eleven Altars' world.js), glide_patches.mjs, cloth_patches.mjs and panel_patches.mjs (Coven's witch
// files). Each change must be found exactly once in the file or the build stops, so a newer copy of either game that has
// moved on is caught at once. Each is marked "Altars:" in the text it adds.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'home-isle');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const OUT = process.env.HOME_OUT || path.join(REPO, 'build', 'home-isle.html');      // HOME_OUT builds a test copy elsewhere
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
const { growthPlugin } = await import(path.join(HERE, 'growth_plugin.mjs'));      // Altars (step 3): Eleven Altars' rules and Gear screen, with this game's tables
if (!fs.existsSync(path.join(WORK, 'gen', 'meadow_tex.js'))) execFileSync('python3', ['-I', path.join(SHARED, 'make_tex.py'), path.join(WORK, 'gen', 'meadow_tex.js')], { stdio: 'inherit' });
// Altars (step 3): Christopher's five Home Isle altar-piece models, packed small for the page (slim_items.py)
if (!fs.existsSync(path.join(WORK, 'gen', 'items_home.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_items.py'), path.join(WORK, 'gen', 'items_home.js')], { stdio: 'inherit' });
// Altars (step 3b): Christopher's three drip candle models (assets/3d/candles), packed small (slim_candles.py)
if (!fs.existsSync(path.join(WORK, 'gen', 'candles_home.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_candles.py'), path.join(WORK, 'gen', 'candles_home.js')], { stdio: 'inherit' });
if (!fs.existsSync(path.join(LAND, 'isle_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_home_isle.py')], { stdio: 'inherit' });

const plugin = {
  name: 'altars',
  setup(b) {
    // where 'ea/...' and 'coven/...' are, and the ground textures made by make_tex.py
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'items_home.js') }));
    // the changes to Eleven Altars' files (ea_patches.mjs), each found exactly once
    const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path);
      for (const [from, to] of byFile[f] || []) {
        const n = s.split(from).length - 1;
        if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60));
        s = s.replace(from, () => to);
      }
      return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
    });
    // Coven's witch files come in as plain text and are run by the bridge (coven_chars.js), as in the test meadow, with
    // the flying pose, the cheaper cloth and the panel's stopwatches added to their text on the way in
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8')))), loader: 'text' } : undefined));
    // Kore's face veil (the test meadow's fixed one) is this game's own file; it too comes in as plain text for the bridge
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    // what this step does not use is left out: every creature's data, Chris's M7 creatures' data, the far land
    const stub = (contents) => ({ contents, loader: 'js' });
    // (step 4: the M7 creatures' data, Christopher's four home-valley models, is carried now: no stub for m7data.js)
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, () => stub('export default null;'));
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));
  },
};

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './isle_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([growthPlugin(EA), plugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);      // put in place in one move
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 16);
fs.mkdirSync(path.join(WORK, 'gen'), { recursive: true });
fs.writeFileSync(path.join(WORK, 'gen', 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
