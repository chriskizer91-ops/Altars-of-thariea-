// Bogmire Fen, step 3 (Dec 14, 2026): the growing's rules in node, with no page, bundled exactly as Bogmire's page bundles
// them (rules_plugin.mjs: the shared tables + Mirrormere's + Bogmire's; Home Isle's growth patches; the barOf change).
// Used by tools/bogmire/arrive.mjs and tests/bogmire/rules_test.mjs.
//   const { A, R, GL, SP } = await rulesInNode();
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { bogPlugin, LAYERS } from './rules_plugin.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
export const TMP = '/home/claude/work/bogmire/gen';
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
// opts.mereOnly: Mirrormere's tables only (the shared ones with Mirrormere's laid over), for replaying Mirrormere
export async function rulesInNode(name = 'bog-rules', opts = {}) {
  fs.mkdirSync(TMP, { recursive: true });
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  fs.writeFileSync(entry, [`export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`,
    `export * as GL from 'ea/gear/logic.js';`, `export * as SP from '${path.join(REPO, 'game', 'bogmire', 'bog_spells.js')}';`].join('\n') + '\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...bogPlugin(EA, opts.mereOnly ? { layers: LAYERS.slice(0, 1) } : {})], logLevel: 'warning' });
  return await import(out + '?' + Date.now());
}
