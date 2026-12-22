// Builds the Stormwall (Chapter VII, "Cliffs of the Wrecklight"): one self-contained page, build/stormwall.html (opens
// offline, nothing fetched).
//   sh tools/home-isle/setup.sh                 (once: gets the shared work folder ready; Home Isle's)
//   node tools/stormwall/build.mjs              (from the repo's top folder, or anywhere)
// Copied from Mirrormere's build (tools/mirrormere/build.mjs, not changed). Its bundling plugin is plugin.mjs (shared with
// the node checks in tests/stormwall/): it reads Eleven Altars' engine and Coven's witch files where their clones are,
// never writing to them, and makes the same in-memory changes as Mirrormere's build (game/shared/*_patches.mjs; the far
// land's reach; Kore's cloth floor), each found exactly once or the build stops. The growing's tables are the shared
// ones with every earlier land's own laid over them, then the Stormwall's (rules_plugin.mjs); nothing shared is changed.
// Step 4 (the animals, the Wrecklight, the fights) is not in this wave: no creature models are bundled.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { HERE, REPO, LAND, WORK, EA, SGEN, makeGen, makeCreatures, stormPlugin } from './plugin.mjs';
import { stormRulesPlugin, LAYERS_USED } from './rules_plugin.mjs';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const OUT = process.env.STORM_OUT || path.join(REPO, 'build', 'stormwall.html');      // (STORM_OUT builds a test copy elsewhere)
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
makeGen();
makeCreatures();      // step 4: the creatures' slim, lossless files (slim_creatures.py)
const r = await esbuild.build({
  stdin: { contents: "import { boot } from './storm_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...stormRulesPlugin(EA), stormPlugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
// what is in the page, biggest first (to keep it under about 26 MB, the land's own pieces about 6 MB)
const ins = Object.entries(r.metafile.outputs)[0][1].inputs;
fs.mkdirSync(SGEN, { recursive: true });
fs.writeFileSync(path.join(SGEN, 'bundle-parts-all.txt'), Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(3) + ' MB  ' + k).join('\n') + '\n');
console.log('tables laid over the shared ones:', JSON.stringify(LAYERS_USED));
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
void HERE;
