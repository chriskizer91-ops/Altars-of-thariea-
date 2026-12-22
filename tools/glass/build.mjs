// Builds the Glass Desert (Chapter X, "The Hourglass", levels 18 and 19): one self-contained page, build/glass.html
// (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                 (once: gets the work folder ready; the same work folder as Home Isle's)
//   python3 -I tools/glass/cut_glass.py         (only if the cut changes: writes game/glass/glass_data.js)
//   node tools/glass/build.mjs                  (from the repo's top folder, or anywhere)
//
// Copied from tools/mirrormere/build.mjs (Mirrormere's build is not changed), itself Home Isle's. As there, it reads at
// build time the files of Christopher's two older games where their clones are, never writing to them: Eleven Altars'
// engine ('ea/...') and Coven's witch files ('coven/...', in the shared work folder, read only). The same changes are made
// to the copies while bundling (game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs), each
// found exactly once or the build stops; and Mirrormere's one change to a copy of Eleven Altars' edges/farland.js (the far
// land's reach, here 22 km / 3). Mirrormere's cloth floor under the lake is left out (no water here).
// The desert's own generated files are made once into /home/claude/work/glass/gen (its item models).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'glass');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const OUT = process.env.GLASS_OUT || path.join(REPO, 'build', 'glass.html');      // GLASS_OUT builds a test copy elsewhere
const GGEN = '/home/claude/work/glass/gen';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
// the growing: Eleven Altars' rules and Gear screen with this game's tables, the earlier lands' own entries and the desert's
// own numbers laid over them in memory (rules_plugin.mjs; the shared files are only read), Home Isle's three drip candle
// models (packed once by Home Isle's setup into the work folder, read only here), and the item models the desert shows
// (slim_items_glass.py: the Home Isle pieces a player carries here, and the Astrolabe Bangle)
const { glassPlugin, EARLIER_SEEN } = await import(path.join(HERE, 'rules_plugin.mjs'));
if (!fs.existsSync(path.join(GGEN, 'items_glass.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_items_glass.py'), path.join(GGEN, 'items_glass.js')], { stdio: 'inherit' });
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('missing ' + path.join(WORK, 'gen', f) + ' (run tools/home-isle/setup.sh once)');
if (!fs.existsSync(path.join(LAND, 'glass_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_glass.py')], { stdio: 'inherit' });

// Altars (Glass Desert, step 4): the creatures session's models for the desert's animals, its snarls, hourglass husks and
// the Hourglass. Their pictures are packed smaller once into the work folder (slim_creatures.py, as Mirrormere's; the models
// are not changed); every other land's creature files stay out of this page (empty)
const CGEN = path.join(GGEN, 'creatures');
if (!fs.existsSync(path.join(CGEN, 'desert', 'greatglass.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };

// (Mirrormere's) the far land's reach (edges/farland.js makeMesh), from the options it is given
const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Mirrormere, and the Glass Desert): the reach may be given (one third: 22 km / 3)']];

const plugin = {
  name: 'altars',
  setup(b) {
    b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
    b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
    b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
    b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(GGEN, 'items_glass.js') }));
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
    b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8')))), loader: 'text' } : undefined));
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
    const stub = (contents) => ({ contents, loader: 'js' });
    b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });      // (step 4: the desert's own, slim)
    b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4, as Mirrormere's: the M7 creatures are not in the desert: none of its animals is one)
    b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]trees[\\/](oak|fir|birch|thorn|blossom|tealpine)\.json$/ }, () => ({ contents: '{}', loader: 'json' }));      // (step 4, for room: the home valley's trees; the desert has none of them, only OLD_TREES is read from trees.js)
    b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; the desert's own is edges/farland_glass.js)
  },
};

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './glass_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...glassPlugin(EA), plugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, sorted = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput);
fs.mkdirSync(GGEN, { recursive: true });
fs.writeFileSync(path.join(GGEN, 'bundle-parts.txt'), sorted.slice(0, 30).map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
// the land's own pieces (the brief: under about 6 MB): what game/glass/ and the desert's own generated files add
const own = sorted.filter(([k]) => /game[\\/]glass[\\/]|work[\\/]glass[\\/]|regions[\\/](glass|places[\\/]glass)|kits[\\/](glass|ruins|bake[\\/]ruin)|farland_glass|props[\\/](hourglasses|baked[\\/]hourglasses)/.test(k)).reduce((a, [, v]) => a + v.bytesInOutput, 0);
fs.writeFileSync(path.join(GGEN, 'build-sizes.json'), JSON.stringify({ page: fs.statSync(OUT).size, own, earlier: EARLIER_SEEN }, null, 1));
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB; the land\'s own pieces', (own / 1e6).toFixed(2), 'MB');
