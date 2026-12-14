// Bundles a Frostcrown module (or test entry) for node, with the page's own changes to Eleven Altars' files (the same
// resolving and patches as build.mjs), so the land can be built and measured without a browser.
//   import { bundleForNode } from './node_bundle.mjs';  const file = await bundleForNode(entryCode, outName);
// The page-only pieces are stood in for by node_stubs.mjs (a canvas that draws nothing, an Image that never loads).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
const SHARED = path.join(REPO, 'game', 'shared'), LAND = path.join(REPO, 'game', 'frostcrown');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export const GEN = '/home/claude/work/frostcrown/gen';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { PATCHES } = await import(path.join(SHARED, 'ea_patches.mjs'));
const { FARLAND_PATCHES } = await import(path.join(HERE, 'patches.mjs'));

export async function bundleForNode(contents, name, extraPlugins = []) {
  const plugin = {
    name: 'frost-node',
    setup(b) {
      b.onResolve({ filter: /^ea\// }, (a) => ({ path: path.join(EA, a.path.slice(3)) }));
      b.onResolve({ filter: /^coven\// }, (a) => ({ path: path.join(WORK, 'coven', a.path.slice(6)) }));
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
      const stub = (c) => ({ contents: c, loader: 'js' });
      b.onLoad({ filter: /[\\/]creatures2[\\/].*\.data\.js$/ }, (a) => { const m = a.path.split(path.sep).join('/').match(/creatures2\/(.*\.data\.js)$/), q = m && path.join(GEN, 'creatures', m[1]); return q && fs.existsSync(q) ? { contents: fs.readFileSync(q, 'utf8'), loader: 'js' } : stub('export default null;'); });      // (step 4: the peaks' own animals and Gnaw, slim, as the page has them)
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/]m7data\.js$/ }, () => stub('export default {};'));      // (step 4: the M7 creatures, the home valley's models, are not on the peaks: none of its animals is one; Mirrormere's)
      b.onLoad({ filter: /[\\/]src[\\/]edges[\\/]farland_data\.js$/ }, () => stub('export const FARLAND = null;'));
    },
  };
  const r = await esbuild.build({
    stdin: { contents, resolveDir: LAND, loader: 'js' },
    nodePaths: [path.join(WORK, 'node_modules')], bundle: true, format: 'esm', platform: 'node', write: false, target: 'es2022', logLevel: 'error',
    plugins: [...extraPlugins, plugin],
  });
  fs.mkdirSync(GEN, { recursive: true });
  const out = path.join(GEN, name);
  fs.writeFileSync(out, r.outputFiles[0].text);
  return out;
}
