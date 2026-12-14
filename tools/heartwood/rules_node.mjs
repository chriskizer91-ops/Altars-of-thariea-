// The Heartwood, step 3 (Dec 14, 2026): the growing's rules in node, with no page, bundled exactly as the Heartwood's page
// bundles them (rules_plugin.mjs: the shared tables + Mirrormere's + Bogmire's + the Heartwood's; Home Isle's growth
// patches; the barOf change). Made from Bogmire's rules_node.mjs. Used by tools/heartwood/arrive.mjs and
// tests/heartwood/rules_test.mjs. Writes only into the Heartwood's work folder.
//   const { A, R, GL, SP } = await rulesInNode();
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { hwPlugin, LAYERS } from './rules_plugin.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

export const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
export const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
export const TMP = '/home/claude/work/heartwood/gen';
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
// opts.bogOnly: Mirrormere's and Bogmire's tables only, for replaying Bogmire; opts.spells: a spells file to bundle too
export async function rulesInNode(name = 'hw-rules', opts = {}) {
  fs.mkdirSync(TMP, { recursive: true });
  const entry = path.join(TMP, name + '-entry.js'), out = path.join(TMP, name + '.mjs');
  const lines = [`export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`, `export * as GL from 'ea/gear/logic.js';`];
  const sp = opts.spells === undefined ? path.join(REPO, 'game', 'heartwood', 'hw_spells.js') : opts.spells;
  if (sp && fs.existsSync(sp)) lines.push(`export * as SP from '${sp}';`);
  fs.writeFileSync(entry, lines.join('\n') + '\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...hwPlugin(EA, opts.bogOnly ? { layers: LAYERS.slice(0, 2) } : {})], logLevel: 'warning' });
  return await import(out + '?' + Date.now());
}
