// bundles Eleven Altars' creature code for node, with any remade model (overrides dir) in place of the old one
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const esbuild = createRequire('/home/claude/work/home-isle/work/package.json')('esbuild');
import { better } from '../shared/better_models.mjs';      // the remade code (threads and the like); BETTER=old draws the old, BETTER_ADD=<folder> a helper's own
export const EA = '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
export async function bundle(entry, out, overrides) {
  await esbuild.build({ stdin: { contents: entry, resolveDir: EA + '/creatures2', loader: 'js' }, nodePaths: ['/home/claude/work/home-isle/work/node_modules'], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', external: ['*/headless.mjs'],
    plugins: better(overrides ? [{ name: 'ov', setup(b) { b.onLoad({ filter: /creatures2\/.*\.js$/ }, a => { const rel = a.path.split('creatures2/')[1], o = path.join(overrides, rel); return fs.existsSync(o) ? { contents: fs.readFileSync(o, 'utf8'), loader: 'js', resolveDir: path.dirname(a.path) } : undefined; }); } }] : []) });
}
