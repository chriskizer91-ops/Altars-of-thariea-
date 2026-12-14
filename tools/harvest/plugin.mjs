// Harvest Downs: how its page is bundled (build.mjs) and how its node tests bundle the same files (tests/harvest/*.mjs).
// Copied from tools/mirrormere/build.mjs's plugin (Mirrormere's build is not changed). As there, it reads at build time the
// files of Christopher's two older games where their clones are, never writing to them: Eleven Altars' engine ('ea/...')
// and Coven's witch files ('coven/...', in the shared work folder, read only). The same changes are made to the copies
// while bundling (game/shared/ea_patches.mjs, glide_patches.mjs, cloth_patches.mjs, panel_patches.mjs: only read), each
// found exactly once or the build stops; and the far land may be told how far out to reach (as Mirrormere's).
// And Mirrormere's cloth floor (CLOTH_FLOOR): with Reedbreath the witches sink under the river, so Kore's cloth is kept
// above the floor the page hands in (window.__clothFloor), as in Mirrormere's copy.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'harvest');
export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export const HGEN = '/home/claude/work/harvest/gen';
export const CGEN = path.join(HGEN, 'creatures');      // slim creature models (tools/harvest/slim_creatures.py)
const slimOf = (p) => { const m = p.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/); const q = m && path.join(CGEN, m[1]); return q && fs.existsSync(q) ? q : null; };
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { patchCoven } = await import(path.join(SHARED, 'glide_patches.mjs'));
const { patchCloth } = await import(path.join(SHARED, 'cloth_patches.mjs'));
const { patchPanel } = await import(path.join(SHARED, 'panel_patches.mjs'));
export const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Harvest Downs, as Mirrormere): the reach may be given (one third: 22 km / 3)']];
// Altars (Mirrormere, step 3 stage B; copied): Kore's cloth is kept above the floor the page hands in (window.__clothFloor:
// just under the lower witch's feet; harvest_play.js), else 0.012 as before. Found exactly twice or the build stops.
export const CLOTH_FLOOR = ['if (y < 0.012) { y = 0.012; hit = true; }', "{ const FLOOR_ = typeof window !== 'undefined' && window.__clothFloor != null ? window.__clothFloor : 0.012; if (y < FLOOR_) { y = FLOOR_; hit = true; } }      /* Altars (Harvest Downs, as Mirrormere): the floor under the water */"];
function riverCloth(file, text) {
  if (file !== 'jester_kit.js') return text;
  const n = text.split(CLOTH_FLOOR[0]).length - 1; if (n !== 2) throw new Error('jester_kit.js (cloth floor): expected twice, found ' + n);
  return text.split(CLOTH_FLOOR[0]).join(CLOTH_FLOOR[1]);
}
const once = (s, from, to, f) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(f + ': expected once, found ' + n + ': ' + from.slice(0, 60)); return s.replace(from, () => to); };

// o.stubTextures: for node (no Image): the meadow pictures are not read
export function altarsPlugin(o = {}) {
  return {
    name: 'altars-harvest',
    setup(b) {
      b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
      b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
      b.onResolve({ filter: /^\.\/meadow_tex\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'meadow_tex.js') }));
      b.onResolve({ filter: /^\.\/candles_home\.js$/ }, () => ({ path: path.join(WORK, 'gen', 'candles_home.js') }));
      b.onResolve({ filter: /^\.\/items_home\.js$/ }, () => ({ path: path.join(HGEN, 'items_harvest.js') }));
      const byFile = {}; for (const [f, a, c] of PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](world|landmarks|creatures|entity)\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); const f = path.basename(a.path);
        for (const [from, to] of byFile[f] || []) s = once(s, from, to, f);
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]edges[\\/]farland\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8'); for (const [from, to] of FARLAND_PATCHES) s = once(s, from, to, 'farland.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /[\\/]coven[\\/][^\\/]+\.js$/ }, (a) => (a.path.startsWith(path.join(WORK, 'coven')) ? { contents: patchPanel(path.basename(a.path), patchCoven(path.basename(a.path), riverCloth(path.basename(a.path), patchCloth(path.basename(a.path), fs.readFileSync(a.path, 'utf8'))))), loader: 'text' } : undefined));
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]kore_face_veil\.js$/ }, (a) => ({ contents: patchPanel('kore_face_veil.js', fs.readFileSync(a.path, 'utf8')), loader: 'text' }));
      const stub = (contents) => ({ contents, loader: 'js' });
      // Step 4 (Dec 14): the page is kept under about 26 MB. Harvest Downs' animals and Gnaw come from slim copies of the
      // creatures session's models (tools/harvest/slim_creatures.py: only their pictures packed smaller); any other creature
      // model is left out. The four biggest farm-kit pictures come from slim copies too (tools/harvest/slim_kits.py: the
      // colour picture keeps its size, the rest are halved). The M7 creatures (the home valley's) are not on Harvest Downs.
      // Northwood's place file is pulled in only for one small rule (dryStops, copied unchanged below), so its far land and
      // pine kit stay out.
      b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const q = slimOf(a.path); return q ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });
      // Harvest Downs plants only Coven's oaks and birches (harvest_place.js species): the fir and the thorn are left out of
      // this page's copy of game/shared/trees.js (read only; changed in memory here, each line found exactly once).
      b.onLoad({ filter: /[\\/]game[\\/]shared[\\/]trees\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8');
        s = once(s, "import FIR from './trees/fir.json';", 'const FIR = null;      /* Altars (Harvest Downs): no firs here */', 'trees.js');
        s = once(s, "import THORN from './trees/thorn.json';", 'const THORN = null;      /* Altars (Harvest Downs): no thorns here */', 'trees.js');
        s = once(s, "const KINDS = { oak: [OAK, 14, 0.7], fir: [FIR, 15, 0.55], birch: [BIRCH, 14, 0.55], thorn: [THORN, 8, 0.0] };", 'const KINDS = { oak: [OAK, 14, 0.7], birch: [BIRCH, 14, 0.55] };', 'trees.js');
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]kits[\\/]bake[\\/](barn|ruinhouse|windmill|hedgerow)\.baked\.js$/ }, (a) => {
        const q = path.join(HGEN, 'kits', path.basename(a.path)); return fs.existsSync(q) ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : undefined;
      });
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]regions[\\/]places[\\/]northwood\.js$/ }, (a) => {
        const s = fs.readFileSync(a.path, 'utf8'), i = s.indexOf('export function dryStops('); if (i < 0) throw new Error('northwood.js: dryStops not found');
        let d = 0, j = s.indexOf('{', i); for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) break; }
        return stub('// Altars (Harvest Downs): only dryStops, copied unchanged from regions/places/northwood.js\n' + s.slice(i, j + 1) + '\n');
      });
      b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));      // (the home valley's far land; Harvest Downs' own is edges/farland_harvest.js)
      if (o.stubTextures) b.onLoad({ filter: /[\\/]gen[\\/]meadow_tex\.js$/ }, () => stub("export default { grass: '', forest: '', rock: '', dirt: '' };"));
    },
  };
}
