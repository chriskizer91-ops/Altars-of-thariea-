// Builds the Heartwood: one self-contained page, build/heartwood.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                    (once: gets the work folder ready; the same work folder as Home Isle's)
//   python3 -I tools/heartwood/cut_heartwood.py    (only if the cut changes: writes game/heartwood/hw_data.js)
//   python3 -I tools/heartwood/slim_items_hw.py    (only if the item models change: the work folder's gen/items_hw.js)
//   node tools/heartwood/build.mjs                 (from the repo's top folder, or anywhere)
//
// Bogmire's build (tools/bogmire/build.mjs, not changed) copied for the Heartwood. As there, it reads at build time the files
// of Christopher's two older games where their clones are, never writing to them: Eleven Altars' engine ('ea/...') and
// Coven's witch files ('coven/...'). The changes made to the copies while bundling are in plugin.mjs (the shared ones,
// game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs; Mirrormere's far-land reach and
// Kore's cloth floor under the water) and rules_plugin.mjs (the rules: the shared tables, then Mirrormere's, Bogmire's and
// the Heartwood's own laid over them in memory; the growing's words; the bar's stop at the Heartwood's great altar), each
// found exactly once (the cloth floor: twice) or the build stops.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const P = await import(path.join(HERE, 'plugin.mjs'));
const { hwPlugin } = await import(path.join(HERE, 'rules_plugin.mjs'));
const OUT = process.env.HW_OUT || path.join(P.REPO, 'build', 'heartwood.html');      // HW_OUT builds a test copy elsewhere
P.makeGenerated();

const r = await P.esbuild.build({
  stdin: { contents: "import { boot } from './hw_play.js'; boot();", resolveDir: P.LAND, loader: 'js' },
  nodePaths: [path.join(P.WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...hwPlugin(P.EA), P.altarsPlugin()]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(P.LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).filter(([, v]) => v.bytesInOutput > 50000);
fs.writeFileSync(path.join(P.GEN, 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
// the Heartwood's own pieces, apart from what other lands carry too (the ruins kit and the ruin wall are Bogmire's, Glass's
// and Northwood's as well): its land and far land, its places (the chapter's own code, the trunks and briar of the ring
// and the wall, the cut trunk), its growing and its item models (with Home Isle's four pieces every land carries)
const OWN = /game[\\/]heartwood|items_hw|chapter[\\/]heartwood|heartwood\.js$|farland_heartwood|thicket_briar|trunk\.baked|trunk_rings/;
const own = Object.entries(ins).filter(([k]) => OWN.test(k)).reduce((s, [, v]) => s + v.bytesInOutput, 0);
fs.writeFileSync(path.join(P.GEN, 'bundle-own.txt'), (own / 1e6).toFixed(2) + ' MB\n');
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB; the Heartwood\'s own pieces', (own / 1e6).toFixed(2), 'MB');
