// Builds Frostcrown Peaks (Chapter VIII, "Crown of Frost"): one self-contained page, build/frostcrown.html (opens offline,
// nothing fetched).
//   sh tools/home-isle/setup.sh                 (once: gets the shared work folder ready; Home Isle's)
//   node tools/frostcrown/build.mjs             (from the repo's top folder, or anywhere)
// Copied from the Stormwall's build (tools/stormwall/build.mjs, not changed); its bundling plugin is plugin.mjs (shared
// with the node run of the whole page, tests/frostcrown/headless.mjs): it reads Eleven Altars' engine and Coven's witch
// files where their clones are, never writing to them, and makes the same in-memory changes as Mirrormere's and the
// Stormwall's builds (game/shared/*_patches.mjs; the far land's reach, tools/frostcrown/patches.mjs; Kore's cloth floor),
// each found exactly once or the build stops. The growing's tables are
// the shared ones with every earlier land's own laid over them, then Frostcrown's (rules_plugin.mjs); nothing shared is
// changed. Step 4 (the animals, the Rime Orrery, the fights) is not in this wave: no creature models are bundled.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { REPO, LAND, WORK, EA, FGEN, makeGen, frostPlugin } from './plugin.mjs';
import { frostRulesPlugin, LAYERS_USED } from './rules_plugin.mjs';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const OUT = process.env.FROST_OUT || path.join(REPO, 'build', 'frostcrown.html');      // (FROST_OUT builds a test copy elsewhere)
makeGen();
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const r = await esbuild.build({
  stdin: { contents: "import { boot } from './frost_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...frostRulesPlugin(EA), frostPlugin]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
// what is in the page, biggest first (to keep it under about 26 MB, the land's own pieces about 6 MB)
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, MB = 1048576;
const rows = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput);
fs.writeFileSync(path.join(FGEN, 'bundle-parts.txt'), rows.map(([k, v]) => (v.bytesInOutput / MB).toFixed(3) + ' MB  ' + k).join('\n') + '\n');
// the land's own pieces: Frostcrown's files, the Eleven Altars files only Frostcrown uses (its frost kit's bakes, its wall's ice
// blocks, its far land, the orrery's rings) and its two gear models in the slimmed item file (the rest of that file is the
// altar pieces every land carries; the ruins kit is the Stormwall's, Northwood's and the Glass's too)
const OWN = /game[\\/]frostcrown[\\/]|kits[\\/](frost[\\/]|bake[\\/](crevasse|icewall|snowdrift)\.baked)|edges[\\/](bake[\\/]iceblock\.baked|farland_frostcrown)|props[\\/]baked[\\/]orrery_rings/;
const itemsText = fs.readFileSync(path.join(FGEN, 'items_frost.js'), 'utf8');
const marks = [...itemsText.matchAll(/["']([0-9]{2}-[a-z0-9-]+)["']\s*:/g)].map(m => [m.index, m[1]]);
const gearBytes = marks.reduce((t, [p, k], i) => t + (/frost-scythe|hoarfrost-bell/.test(k) ? (i + 1 < marks.length ? marks[i + 1][0] : itemsText.length) - p : 0), 0);
const ownRows = rows.filter(([k]) => OWN.test(k)), own = ownRows.reduce((a, [, v]) => a + v.bytesInOutput, 0) + gearBytes;
fs.writeFileSync(path.join(FGEN, 'bundle-own.txt'), ownRows.map(([k, v]) => (v.bytesInOutput / MB).toFixed(3) + ' MB  ' + k).join('\n') + `\n${(gearBytes / MB).toFixed(3)} MB  the Frost Scythe and the Hoarfrost Bell (in items_frost.js)\n`);
console.log('tables laid over the shared ones:', JSON.stringify(LAYERS_USED));
console.log('land\'s own pieces', (own / MB).toFixed(2), 'MB');
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
