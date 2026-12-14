// Frostcrown's whole page, started in node with no drawing (no browser that draws 3D on this machine), for the play-through
// (headless.mjs) to use. The page's own code (game/frostcrown/frost_play.js and everything it brings in, bundled as
// build.mjs bundles it, with three's renderer swapped for one that draws nothing) runs on a stand-in browser
// (dom_env.mjs, the Stormwall's copy). Made as the Stormwall's tests/stormwall/headless.mjs starts its page.
//   import { start } from './headless_boot.mjs'; const { M, errors } = await start('?preset=laptop&test&lessons');
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { setup } from './dom_env.mjs';
import { frostPlugin, WORK, EA, REPO, makeGen } from '../../tools/frostcrown/plugin.mjs';
import { frostRulesPlugin } from '../../tools/frostcrown/rules_plugin.mjs';
const OUT = '/home/claude/work/frostcrown/headless', SHIM = path.join(OUT, 'three_shim.js');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
fs.mkdirSync(OUT, { recursive: true });
// three, with a WebGLRenderer that draws nothing (the Stormwall's shim, the same)
fs.writeFileSync(SHIM, `export * from '${path.join(WORK, 'node_modules/three/build/three.module.js')}';
const noop = () => {};
export class WebGLRenderer {
  constructor() {
    const o = { domElement: document.createElement('canvas'), info: { autoReset: true, render: { triangles: 0, calls: 0, points: 0, lines: 0 }, memory: { geometries: 0, textures: 0 }, programs: [], reset() { } },
      capabilities: { isWebGL2: true, maxTextures: 16, maxAnisotropy: 1, getMaxAnisotropy: () => 1, precision: 'highp' }, shadowMap: { enabled: false }, xr: { enabled: false, isPresenting: false, addEventListener: noop, removeEventListener: noop },
      extensions: { get: () => null, has: () => false }, properties: { get: () => ({}) }, outputColorSpace: 'srgb', toneMapping: 0, toneMappingExposure: 1, autoClear: true,
      getSize: v => v.set(1280, 800), getDrawingBufferSize: v => v.set(1280, 800), getPixelRatio: () => 1, getRenderTarget: () => null, getClearColor: c => c, getClearAlpha: () => 1, getContext: () => ({}), getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, renders: 0 };
    o.render = () => { o.renders++; };
    return new Proxy(o, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? noop : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  }
}
`);
export async function start(qs) {
  makeGen();
  const shim = { name: 'three-shim', setup(b) { b.onResolve({ filter: /^three$/ }, a => (a.importer === SHIM ? undefined : { path: SHIM })); } };
  const entry = path.join(OUT, 'entry.js'); fs.writeFileSync(entry, `export { boot } from '${path.join(REPO, 'game/frostcrown/frost_play.js')}';\n`);
  await esbuild.build({ entryPoints: [entry], outfile: path.join(OUT, 'page.mjs'), nodePaths: [path.join(WORK, 'node_modules')], bundle: true, platform: 'node', format: 'esm', target: 'node18', logLevel: 'error',
    plugins: [shim, ...frostRulesPlugin(EA), frostPlugin] });
  const env = setup(qs);
  const errors = []; process.on('unhandledRejection', e => errors.push('unhandled: ' + (e && e.stack || e)));
  const t0 = Date.now();
  const { boot } = await import(path.join(OUT, 'page.mjs') + '?' + Date.now());
  boot();
  for (let i = 0; i < 900 && !globalThis.__ready; i++) { await new Promise(r => setTimeout(r, 200)); if (errors.length) break; }
  if (!globalThis.__ready) return { M: null, errors, env, seconds: (Date.now() - t0) / 1000 };
  return { M: globalThis.__M(), errors, env, seconds: (Date.now() - t0) / 1000 };
}
