// Bundles a node entry of the Stormwall (tests/stormwall/*_entry.js) with the page's own plugin, for node checks.
import { createRequire } from 'module';
import path from 'path';
import { stormPlugin, WORK, makeGen } from '../../tools/stormwall/plugin.mjs';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
export async function bundle(entry, out, plugins = []) {
  makeGen();
  await esbuild.build({ entryPoints: [entry], outfile: out, nodePaths: [path.join(WORK, 'node_modules')], bundle: true, platform: 'node', format: 'esm', target: 'node18', logLevel: 'warning',
    loader: { '.json': 'json' }, plugins: [...plugins, stormPlugin] });
  return out;
}
