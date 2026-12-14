// The Stormwall, step 4 (Dec 14, 2026): the whole page run in node with no drawing (as headless.mjs: the page's own code,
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
const F = M.fight(), B = M.beasts();
const checks = [];
const ok = (name, pass, info = '') => { checks.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? ' : ' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) : '')); };
const step = n => { for (let i = 0; i < n; i++) { try { frame(1 / 30); } catch (e) { if (errors.length < 20) errors.push('frame: ' + (e && e.stack || e)); } } };
const tick = ms => new Promise(r => setTimeout(r, ms));
G.fast = true; F.fast = true;
step(10);
// 1. the animals
const bs = B.summary(), kinds = {}; for (const c of bs.list) kinds[c.sp] = (kinds[c.sp] || 0) + 1;
ok('animals: every kind on the land, Horncliff once and cursed', kinds.gull >= 6 && kinds.puffin >= 1 && kinds.seaeagle >= 1 && kinds.seal >= 1 && kinds.crab >= 1 && kinds.cliffgoat >= 1 && kinds.horncliff === 1 && bs.horncliff && bs.horncliff.cursed, { kinds, horncliff: bs.horncliff });
M.park(bs.horncliff.x - 14, bs.horncliff.z - 6, 0); step(60);
ok('animals: near Horncliff he is built (his real model)', B.summary().built > 0 && B.C.list.some(c => c.sp === 'horncliff' && c.model), B.summary().built);
for (const c of B.C.list) if (c.cursed && !c.great) B.C.setFree(c, true);
// a fight played to the end by a careful player's choice (as fights_page.py taps): a heal under 55 (both: the heal for both),
// Blade at a frayed leg or the tower's threads, the great ritual at the light (while it gathers: a heal under 85, else Blade), else her strongest spell
const CH = () => { const C = F.core, h = C && C.menuFor; if (!h) return null; const ch = C.choices(cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const up = F.heroes.filter(x => !x.down), low = Math.min(...up.map(x => x.light)), D = G.R.D, has = id => ch.some(c => c.id === id);
  const heal = ['silverleafSalve', 'lunarMend', 'moonwell'].find(has), both = ['lunarMend', 'moonwell'].find(has);
  if (low < 55 && heal) return up.filter(x => x.light < 75).length > 1 && both ? both : heal;
  if (live[0] && live[0].frayed) return 'blade'; if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; if (low < 85 && heal) return heal; return 'blade'; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; };
async function play(limit = 20000) {
  let n = 0, taps = 0;
  while (F.open && n++ < limit) {
    const C = F.core;
    if (F.ready && C && C.menuFor && !C.act && !C.over) { const id = CH(); if (F.core.needsFoe(id) && F.foes.filter(u => u.hp > 0).length > 1) F.doIt(C.menuFor, id, F.foes.find(u => u.hp > 0)); else F.pick(id); taps++; }
    step(1); if (!F.ready || (C && C.over)) await tick(1);
  }
  for (let i = 0; i < 300 && F.open; i++) { step(1); await tick(2); }
  return taps;
}
// 2. snarls
{ const g = B.C.list.find(c => c.sp === 'cliffgoat'); M.park(g.x + 12, g.z + 12, 0); for (const w of [player, ally]) w.light = 100; const at = player.pos.clone();
  await F.start('snarls', { pack: 2, seed: 5 });
  ok('snarls: two snarls staged with their real models', F.open && F.foes.length === 2 && F.foes.every(u => u.model && u.obj.parent), F.summary().foes);
  const taps = await play(); const s = F.summary();
  ok('snarls: played to the end, she is back where she stood', !s.open && ['won', 'fled', 'lost'].includes(s.result) && (s.result === 'lost' || player.pos.distanceTo(at) < 0.5), { result: s.result, taps }); }
// 3. an anchor husk on the cliff road
{ const p = G.L.road.pts, a = p[p.length >> 1]; M.park(a.x, a.z, 0); for (const w of [player, ally]) w.light = 100;
  await F.start('husk', { keys: ['anchorHusk'], seed: 7 });
  ok('husk: staged on the cliff road with its real model, its four legs of thread found', F.open && F.foes[0].key === 'anchorHusk' && F.foes[0].legs.length === 4 && F.foes[0].threadsLeft === 4, F.summary().foes);
  const taps = await play(); const s = F.summary(), th = F.events.filter(e => e.what === 'thread').map(e => e.left);
  ok('husk: played to the end (its legs snapped in turn when won)', !s.open && (s.result !== 'won' || JSON.stringify(th.slice(-4)) === '[3,2,1,0]'), { result: s.result, taps, th }); }
// 4. the Wrecklight
{ if (G.st.level < 14) G.quickLevel();
  const g0 = G.greatState();
  ok('Wrecklight: at level 14 the great altar asks for it', G.st.level === 14 && g0.missing.some(x => x.what === 'wrecklight'), { level: G.st.level, missing: g0.missing });
  const R = marks.roof; M.park(R.x + 4, R.z, -Math.PI / 2); player.pos.y = R.y + 0.05; player.ground = true; ally.pos.set(R.x + 4.5, R.y + 0.05, R.z + 1.2); for (const w of [player, ally]) w.light = 100;
  for (let i = 0; i < 120 && !F.picking; i++) step(1);
  const card = document.getElementById('bossPick');
  ok('Wrecklight: on the roof it rises (its real model, the lens hidden) and "How hard?" shows', F.picking && F.wl.up && marks.lensHidden && card && /Wrecklight/.test(card.innerHTML), F.summary().wrecklight);
  globalThis.__key('2');      // (the picker's own keys: 2 is Medium; the stand-in's click does not reach the card's onclick)
  for (let i = 0; i < 100 && !(F.open && F.ready); i++) { step(1); await tick(5); }
  const s0 = F.summary();
  ok('Wrecklight: Medium, the fight on the roof\'s floor', s0.open && s0.gate && s0.gate.setting === 'medium' && s0.foes[0].key === 'wrecklight' && s0.heroes.every(h => Math.abs(h.y - R.y) < 0.1), s0);
  // the parapet (the tower piece's top, 2.4 m over the roof's floor, 6.9 m out: storm_layout.js SIZE.tower) is never between a shot and a witch's feet or a foe's middle
  { const st = F.stage, L = st.L, shots = [st.shots.wide, ...st.shots.cast.flat()], top = R.y + 2.4, RR = 6.9, bad = [];
    for (const sh of shots) for (const q of [...L.hp.map(h => h[0]), ...L.fp.map(f => f[2])]) for (let k = 1; k < 60; k++) { const t = k / 60, x = sh.pos.x + (q.x - sh.pos.x) * t, z = sh.pos.z + (q.z - sh.pos.z) * t, y = sh.pos.y + (q.y - sh.pos.y) * t;
      const r = Math.hypot(x - R.x, z - R.z); if (r > RR - 1.2 && r < RR + 0.3 && y < top) { bad.push({ cam: sh.pos.toArray().map(v => +v.toFixed(1)), r: +r.toFixed(1), y: +(y - R.y).toFixed(2) }); break; } }
    ok('Wrecklight: every shot of the roof fight looks over the parapet (none of its lines to a witch\'s feet or the Wrecklight passes under the parapet\'s top)', !bad.length, { bad: bad.slice(0, 4), wide: st.shots.wide.pos.toArray().map(v => +(v).toFixed(1)), roof: [R.x, R.y, R.z], d: +st.shots.wide.d.toFixed(1) }); }
  const taps = await play(40000); const s = F.summary();
  ok('Wrecklight: played to the end (won: beaten on Medium)', !s.open && (s.result !== 'won' || (G.wrecklightBeaten && G.bosses.wrecklight === 'medium')), { result: s.result, taps, parts: F.events.filter(e => e.what === 'part').map(e => e.next) });
  if (s.result === 'won') { step(150); const g1 = G.greatState(), w = F.summary().wrecklight;
    ok('Wrecklight won: the great altar no longer asks for it; it is gone and the lens is back', !g1.missing.some(x => x.what === 'wrecklight') && !w.up && !w.lensHidden, { missing: g1.missing, w, t: F.wl.t, paused: S.paused, open: F.open, picking: F.picking, hold: S.hold, building: !!G.ui.building }); }
}
ok('no errors', errors.length === 0, errors.slice(0, 5).join(' | '));
const out = { when: new Date().toISOString(), pass: checks.filter(c => c.pass).length, of: checks.length, checks, errors };
fs.writeFileSync(path.join(HERE, 'results-fights-node.json'), JSON.stringify(out, null, 1));
console.log(`${out.pass} of ${out.of} pass`);
process.exit(out.pass === out.of ? 0 : 1);
