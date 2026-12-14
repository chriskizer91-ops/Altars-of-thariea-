// (probe) The Stormwall, step 4 (Dec 14, 2026): the whole page run in node with no drawing (as headless.mjs: the page's own code,
// bundled as build.mjs bundles it, on a stand-in browser), with &creatures&fights: the real animals (their real models)
// and the real fight code with the real Wrecklight, anchor husk and snarl models. Played by the page's own hooks: the
// animals' numbers, a pack of snarls and an anchor husk played to the end, then level 14 and the roof: the Wrecklight
// rises, "How hard?", Medium, the fight on the roof played to the end with the 'careful' play tester's choices, the great
// altar before and after. It proves the code runs with the real models; it cannot show how anything looks
// (fights_page.py does, in the shared browser). Writes tests/stormwall/results-fights-node.json.
//     node tests/stormwall/fights_node.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { setup } from './dom_env.mjs';
import { stormPlugin, WORK, EA, makeGen } from '../../tools/stormwall/plugin.mjs';
import { stormRulesPlugin } from '../../tools/stormwall/rules_plugin.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const OUT = '/home/claude/work/stormwall/headless4', SHIM = path.join(OUT, 'three_shim.js');
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
makeGen(); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(SHIM, fs.readFileSync('/home/claude/work/stormwall/headless/three_shim.js'));
const shim = { name: 'three-shim', setup(b) { b.onResolve({ filter: /^three$/ }, a => (a.importer === SHIM ? undefined : { path: SHIM })); } };
const entry = path.join(OUT, 'entry.js'); fs.writeFileSync(entry, `export { boot } from '${path.join(REPO, 'game/stormwall/storm_play.js')}';\nexport { answered } from '${path.join(REPO, 'game/stormwall/storm_rite.js')}';\n`);
await esbuild.build({ entryPoints: [entry], outfile: path.join(OUT, 'page.mjs'), nodePaths: [path.join(WORK, 'node_modules')], bundle: true, platform: 'node', format: 'esm', target: 'node18', logLevel: 'error',
  plugins: [shim, ...stormRulesPlugin(EA), stormPlugin] });
setup(process.env.STORM_QS || '?preset=laptop&test&creatures&fights');
const errors = []; process.on('unhandledRejection', e => errors.push('unhandled: ' + (e && e.stack || e)));
const t0 = Date.now();
const { boot, answered } = await import(path.join(OUT, 'page.mjs') + '?' + Date.now());
console.log('imported'); boot(); console.log('booted');
for (let i = 0; i < 600 && !globalThis.__ready; i++) { await new Promise(r => setTimeout(r, 200)); if (errors.length) break; if (process.env.SHOWLOAD && i % 10 === 0) console.log('loading:', document.getElementById('loadMsg').textContent); }
if (!globalThis.__ready) { console.log('the page did not start', errors); process.exit(1); }
console.log('started in', ((Date.now() - t0) / 1000).toFixed(1), 's');
export const M = globalThis.__M();

// ---------------------------------------------------------------- the play-through
const { S, world, player, ally, growth: G, cast, marks, frame } = M;
const F = M.fight(), W = world, B = M.beasts();
F.fast = true; G.fast = true;
const step = n => { for (let i = 0; i < n; i++) frame(1 / 30); };
step(5);
for (const c of B.C.list) if (c.cursed && !c.great) B.C.setFree(c, true);
const pts = [];
const road = G.L.road.pts; for (const k of [0.2, 0.5, 0.8]) { const p = road[Math.floor(road.length * k)]; pts.push(['road ' + k, p.x, p.z]); }
for (const c of B.C.list.filter(c => c.sp === 'cliffgoat').slice(0, 3)) pts.push(['goat+12', c.x + 12, c.z + 12]);
for (const h of G.L.hamlets || []) pts.push(['hamlet+30', h.x + 30, h.z]);
const out = [];
for (const [name, x, z] of pts) {
  M.park(x, z, 0); step(1);
  await F.start(name.startsWith('road') ? 'husk' : 'snarls', name.startsWith('road') ? { keys: ['anchorHusk'] } : { pack: 2 });
  const st = F.stage, L = st.L, sh = st.shots.wide, gy = W.h(sh.pos.x, sh.pos.z);
  const hs = [...L.heroes, ...L.foes].map(q => +q.y.toFixed(1));
  const look = sh.look, pitch = Math.atan2(sh.pos.y - look.y, Math.hypot(sh.pos.x - look.x, sh.pos.z - look.z)) * 180 / Math.PI;
  // the ground's slope round the stage: the steepest rise over 4 m round its middle
  let slope = 0; for (let a = 0; a < 16; a++) { const dx = Math.sin(a / 16 * 6.283) * 4, dz = Math.cos(a / 16 * 6.283) * 4; slope = Math.max(slope, Math.abs(W.h(st.c0.x + dx, st.c0.z + dz) - W.h(st.c0.x, st.c0.z)) / 4); }
  const r = { name, at: [Math.round(x), Math.round(z)], chose: st.chose, spread: +(Math.max(...hs) - Math.min(...hs)).toFixed(1), heights: hs, camAboveGround: +(sh.pos.y - gy).toFixed(1), camAboveLook: +(sh.pos.y - look.y).toFixed(1), d: +sh.d.toFixed(1), pitch: +pitch.toFixed(0), slope4m: +slope.toFixed(2) };
  out.push(r); console.log(JSON.stringify(r));
  F.core.over = 'fled'; await F.finish('fled'); step(2);
}
fs.writeFileSync('/home/claude/work/stormwall/stage_probe.json', JSON.stringify(out, null, 1));
process.exit(0);
