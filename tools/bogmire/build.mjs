// Builds Bogmire Fen: one self-contained page, build/bogmire.html (opens offline, nothing fetched).
//   sh tools/home-isle/setup.sh                    (once: gets the work folder ready; the same work folder as Home Isle's)
//   python3 -I tools/bogmire/cut_bogmire.py        (only if the cut changes: writes game/bogmire/bog_data.js)
//   python3 -I tools/bogmire/slim_items_bog.py     (only if the item models change: the work folder's gen/items_bog.js)
//   node tools/bogmire/build.mjs                   (from the repo's top folder, or anywhere)
//
// Mirrormere's build (tools/mirrormere/build.mjs, not changed) copied for the fen. As there, it reads at build time the files
// of Christopher's two older games where their clones are, never writing to them: Eleven Altars' engine ('ea/...') and
// Coven's witch files ('coven/...'). The same changes are made to the copies while bundling (game/shared/ea_patches.mjs,
// glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs; Mirrormere's far-land reach and Kore's cloth floor under the
// water, copied below), each found exactly once (the cloth floor: twice) or the build stops.
// Altars (Bogmire): one more change, to a copy of Eleven Altars' chapter/bogmire/landmarks.js only (BOG_PATCHES): its dead
// lamp-poles keep 120 m in from the wall at full size; the distance may be given (bog_marks.js gives it at a third, 40 m).
// The growing: the shared rules with Mirrormere's and then the fen's own tables laid over them in memory (rules_plugin.mjs).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { better } from '../shared/better_models.mjs';      // the remade models (Dec 22, 2026)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const LAND = path.join(REPO, 'game', 'bogmire');
const OUT = process.env.BOG_OUT || path.join(REPO, 'build', 'bogmire.html');      // BOG_OUT builds a test copy elsewhere
const { altarsPlugin, bogPlugin, EA, WORK, BGEN } = await import(path.join(HERE, 'bundle_plugin.mjs'));      // (the bundling rules: bundle_plugin.mjs)
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');

const r = await esbuild.build({
  stdin: { contents: "import { boot } from './bog_play.js'; boot();", resolveDir: LAND, loader: 'js' },
  nodePaths: [path.join(WORK, 'node_modules')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  plugins: better([...bogPlugin(EA), altarsPlugin()]), metafile: true, logLevel: 'warning',
});
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync(path.join(LAND, 'page.html'), 'utf8').split('/*BUNDLE*/').join(js);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT + '.new', html); fs.renameSync(OUT + '.new', OUT);
const ins = Object.entries(r.metafile.outputs)[0][1].inputs, big = Object.entries(ins).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 16);
fs.writeFileSync(path.join(BGEN, 'bundle-parts.txt'), big.map(([k, v]) => (v.bytesInOutput / 1048576).toFixed(2) + ' MB  ' + k).join('\n') + '\n');
console.log('built', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
