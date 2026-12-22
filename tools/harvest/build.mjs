// Builds Harvest Downs (Chapter VI, "The Reaping"), steps 1 to 3: one self-contained page, build/harvest.html (opens
// offline, nothing fetched).
//   sh tools/home-isle/setup.sh                      (once: gets the shared work folder ready; read only here)
//   python3 -I tools/harvest/cut_harvest.py          (only if the cut changes: writes game/harvest/harvest_data.js)
//   node tools/harvest/arrive.mjs                    (only if the arrival changes: writes game/harvest/harvest_arrive.json)
//   node tools/harvest/build.mjs                     (from the repo's top folder, or anywhere)
//
// Copied from tools/northwood/build.mjs and tools/mirrormere/build.mjs (neither is changed; read their headers). As
// there, it reads at build time the files of Christopher's two older games where their clones are, never writing to them,
// and makes the same changes to the copies while bundling (game/shared/ea_patches.mjs, glide_patches.mjs,
// cloth_patches.mjs, panel_patches.mjs: each found exactly once or the build stops), and Mirrormere's own two (the far
// land's reach; Kore's cloth floor): tools/harvest/plugin.mjs. Harvest Downs' own: the land's files (game/harvest), its
// rules plugin (tools/harvest/rules_plugin.mjs: the tables of every land before it and its own laid over the shared ones
// in memory, and two small changes to the shared rules and Gear screen in memory, each found exactly once), its item
// models in its own work folder (/home/claude/work/harvest/gen).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { altarsPlugin, REPO, LAND, WORK, EA, HGEN, CGEN } from './plugin.mjs';
import { harvestPlugin, USED } from './rules_plugin.mjs';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.HARVEST_OUT || path.join(REPO, 'build', 'harvest.html');      // HARVEST_OUT builds a test copy elsewhere
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
fs.mkdirSync(HGEN, { recursive: true });
const ITEMS = path.join(HGEN, 'items_harvest.js');
if (!fs.existsSync(ITEMS)) execFileSync('python3', ['-I', path.join(HERE, 'slim_items_harvest.py'), ITEMS], { stdio: 'inherit' });
for (const f of ['candles_home.js', 'meadow_tex.js']) if (!fs.existsSync(path.join(WORK, 'gen', f))) throw new Error('the shared work folder lacks gen/' + f + ': run sh tools/home-isle/setup.sh');
if (!['barn', 'ruinhouse', 'windmill', 'hedgerow'].every(k => fs.existsSync(path.join(HGEN, 'kits', k + '.baked.js')))) execFileSync('python3', ['-I', path.join(HERE, 'slim_kits.py'), path.join(HGEN, 'kits')], { stdio: 'inherit' });      // step 4: the farm kit's four biggest pictures, slim
if (!fs.existsSync(path.join(CGEN, 'harvest', 'chalkmare.data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'slim_creatures.py'), CGEN], { stdio: 'inherit' });      // step 4: the land's animals and Gnaw, slim
if (!fs.existsSync(path.join(LAND, 'harvest_data.js'))) execFileSync('python3', ['-I', path.join(HERE, 'cut_harvest.py')], { stdio: 'inherit' });

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './harvest_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...harvestPlugin(EA), altarsPlugin()]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 20);
fs.writeFileSync(path.join(HGEN, 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
const own = Object.entries(ins).filter(([k]) => /game[\\/]harvest[\\/]|work[\\/]harvest[\\/]/.test(k)).reduce((a, [, v]) => a + v.bytesInOutput, 0);
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB (Harvest Downs\' own files', (own / 1e6).toFixed(1), 'MB); the lands between read:', [...USED].join(', ') || 'none');
