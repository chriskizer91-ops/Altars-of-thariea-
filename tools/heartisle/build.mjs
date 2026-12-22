// Builds the Heartisle, steps 1 to 3: one self-contained page, build/heartisle.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                    (once: the shared work folder, as for every land)
//   python3 -I tools/heartisle/cut_heartisle.py     (only if the cut changes: writes game/heartisle/heart_data.js)
//   python3 -I tools/heartisle/slim_keep.py         (once: the keep's wall-kit bakes, slimmed into the work folder)
//   python3 -I tools/heartisle/slim_items_heart.py  (once: the item models the Heartisle shows)
//   node tools/heartisle/arrive.mjs                 (only if the arriving state changes: writes game/heartisle/heart_arrive.json)
//   node tools/heartisle/build.mjs                  (from the repo's top folder, or anywhere)
//
// Copied from tools/mirrormere/build.mjs (Mirrormere's build is not changed, and is never run from here). As there, it
// reads at build time the files of Christopher's two older games where their clones are, never writing to them: Eleven
// Altars' engine ('ea/...') and Coven's witch files ('coven/...', in the shared work folder). The same changes are made
// to the copies while bundling (game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs, and
// Mirrormere's far-land reach and cloth floor, repeated here), each found the number of times expected or the build stops.
// The Heartisle's own, marked "Heartisle:":
//   - the keep's wall-kit pieces (Eleven Altars' heartisle/*.baked.js, slimmed by slim_keep.py into the work folder:
//     './keep/<piece>.baked.js' in heart_keep.js, and the greatest altar's canopy in Eleven Altars' heartisle/altar.js)
//   - the rules: Mirrormere's numbers, then the Heartisle's own (rules_plugin.mjs, heart_levels.json, heart_tables.json)
//   - the item models (slim_items_heart.py), and Eleven Altars' own far land for the Heartisle (edges/farland_heartisle.js)
//   - no creature models at all (step 4)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { REPO, LAND, WORK, HGEN, plugins } from './plugin.mjs';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.HEART_OUT || path.join(REPO, 'build', 'heartisle.html');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const need = (file, args) => { if (!fs.existsSync(file)) execFileSync('python3', ['-I', ...args], { stdio: 'inherit' }); };
need(path.join(HGEN, 'items_heart.js'), [path.join(HERE, 'slim_items_heart.py'), path.join(HGEN, 'items_heart.js')]);
need(path.join(HGEN, 'keep', 'canopy.baked.js'), [path.join(HERE, 'slim_keep.py')]);
need(path.join(LAND, 'heart_data.js'), [path.join(HERE, 'cut_heartisle.py')]);
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('the shared work folder has no gen/' + f + ': run sh tools/home-isle/setup.sh and Home Isle\'s build once');

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './heart_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better(plugins()), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, all = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput);
fs.mkdirSync(HGEN, { recursive: true });
fs.writeFileSync(path.join(HGEN, 'bundle-parts.txt'), all.slice(0, 20).map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
fs.writeFileSync(path.join(HGEN, 'bundle-parts-all.txt'), all.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(3) + ' MB  ' + k).join('\n') + '\n');
// the land's own pieces: what only the Heartisle brings (its folder, its slimmed keep and items, its far land, the greatest altar)
// (the item models every land carries, the four Home Isle pieces and the Reed Necklace, are counted as shared, as on Mirrormere;
// the First Crescent and the Hollow Scythe's stand-in are the Heartisle's own)
const ITEMS = (await import(path.join(HGEN, 'items_heart.js'))).default, OWN_ITEMS = ['04-first-crescent', 'last-act'];
const itemsShared = Object.entries(ITEMS).filter(([k]) => !OWN_ITEMS.includes(k)).reduce((t, [, v]) => t + JSON.stringify(v).length, 0);
const own = all.filter(([k]) => /game\/heartisle\/|work\/heartisle\/|farland_heartisle|src\/heartisle\//.test(k.split(path.sep).join('/'))).reduce((t, [, v]) => t + v.bytesInOutput, 0) - itemsShared;
fs.writeFileSync(path.join(HGEN, 'size.json'), JSON.stringify({ page: fs.statSync(OUT).size, own, itemsShared }, null, 1));
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB; the Heartisle\'s own pieces', (own / 1e6).toFixed(2), 'MB');
