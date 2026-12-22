// The Heartwood: the virtual play testers' runner (Dec 14, 2026), Bogmire's (tests/bogmire/playtest.mjs, read only) for the
// wood. Plays every fight of the Heartwood with no drawing, in node, through the very rules file the page uses (game/heartwood/
// fight_core.js, Mirrormere's with the Heartwood's three passives and Rootbound Return, with the land's table hw_fights.json,
// the wood's rules bundle and its spell list), so each tester plays hundreds of fights in seconds, each with its own luck.
//
//   node tests/heartwood/playtest.mjs              the balance report: docs/balance/heartwood.md and heartwood.json
//   node tests/heartwood/playtest.mjs --n 50       fewer fights per cell (default 200)
//   node tests/heartwood/playtest.mjs --check      the balance test: exits with 1 if any fight is outside its targets
//   node tests/heartwood/playtest.mjs --summary    one line for each fight, kit and tester
//   node tests/heartwood/playtest.mjs --replay f   plays one fight described in file f (for the page test)
//
// The fights: the random ones (one, two or three snarls; a Rotwarden; a Rotwarden with a snarl) and the gate at each of its
// four settings (the Knell, in three parts). The kits: kits() below. The targets: docs/balance/heartwood-targets.json.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { hwPlugin } from '../../tools/heartwood/rules_plugin.mjs';
import { REPO } from '../../tools/home-isle/growth_plugin.mjs';
import { TESTERS } from './testers.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/heartwood/gen'; fs.mkdirSync(TMP, { recursive: true });
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const N = +arg('--n', 200), CHECK = process.argv.includes('--check'), REPLAY = arg('--replay', null);

// ---------------------------------------------------------------- the land's own rules, bundled as its page bundles them
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const G = path.join(REPO, 'game');
const entry = path.join(TMP, 'playtest-entry.js'), out0 = path.join(TMP, 'playtest-rules.mjs');
fs.writeFileSync(entry, [
  `export * as A from '${path.join(G, 'shared', 'altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`,
  `export { FightCore, playerView, seeded, foeSpec, gateFights } from '${path.join(G, 'heartwood', 'fight_core.js')}';`,
  `export { fightList as spellList } from '${path.join(G, 'heartwood', 'hw_spells.js')}';`, `export { BOSSES } from '${path.join(G, 'shared', 'boss_rules.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out0, plugins: [eaPath, ...hwPlugin(EA)], logLevel: 'warning', loader: { '.json': 'json' } });
const { A, R, FightCore, playerView, seeded, gateFights, spellList, BOSSES } = await import(out0 + '?' + Date.now());
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const F = read(path.join(G, 'heartwood', 'hw_fights.json'));
// (for tuning only: PLAYTEST_GATE='{"hard":{"falseMoon":{"hit":44}}}' tries other numbers without changing the file)
if (process.env.PLAYTEST_GATE) for (const [s, v] of Object.entries(JSON.parse(process.env.PLAYTEST_GATE))) for (const [k, o] of Object.entries(v)) Object.assign(F.gate.settings[s][k], o);
if (process.env.PLAYTEST_FOES) for (const [k, o] of Object.entries(JSON.parse(process.env.PLAYTEST_FOES))) Object.assign(F.foes[k], o);
const ONLY = arg('--fights', null), ONLYT = arg('--testers', null), ONLYK = arg('--kits', null);
const D = R.D, clone = o => JSON.parse(JSON.stringify(o));
export const FIGHTS = {
  snarl1: { foes: ['snarlHeart'], words: 'one snarl' }, snarl2: { foes: ['snarlHeart', 'snarlHeart'], words: 'two snarls' }, snarl3: { foes: ['snarlHeart', 'snarlHeart', 'snarlHeart'], words: 'three snarls' },
  warden: { foes: ['rotwarden'], words: 'a Rotwarden' }, wardenSnarl: { foes: ['rotwarden', 'snarlHeart'], words: 'a Rotwarden and a snarl' },
};
for (const b of BOSSES.settings) FIGHTS['gate-' + b] = { gate: b, words: `The gate on ${BOSSES.names[b]}: the Knell` };

// ---------------------------------------------------------------- one fight
// tester: a name in TESTERS, or choices: [{ id, foe }] in order (a replay). dt: the page's frame (1/30 s).
export function playOne(st, fight, seed, tester, { choices = null, dt = 1 / 30, limit = 900, light = null } = {}) {
  const core = new FightCore({ R, A, F, st, foes: fight.foes, boss: !!fight.boss, setting: fight.setting || null, seed, light });
  const luck = seeded((seed ^ 0x9E3779B9) >>> 0), T = tester ? TESTERS[tester] : null;
  let taps = 0, turns = 0, k = 0, worst = 0;
  const used = {}, sum = () => core.heroes.reduce((a, h) => a + Math.max(0, h.light), 0);
  while (!core.result && core.t < limit) {
    if (core.menuFor && !core.act && !core.over) {
      const spells = spellList(R, A, core.st, core.menuFor.kind), v = playerView(core, spells);
      let c = choices ? choices[k++] : T.choose(v, luck);
      if (!c) break;
      const ok = v.menu.find(m => m.id === c.id && m.ok); if (!ok) c = { id: 'blade', foe: c.foe };
      const foe = c.foe != null ? core.foes[c.foe] : null;
      taps += 1 + (core.needsFoe(c.id) && core.live().length > 1 ? 1 : 0); turns++; used[c.id] = (used[c.id] || 0) + 1;
      core.choose(c.id, foe && foe.hp > 0 ? foe : null);
    } else core.update(dt);
    worst = Math.max(worst, (200 - sum()) / 2);
  }
  const ev = core.events, lost = { io: 0, kore: 0 }, work = {};
  for (const e of ev) {
    if (e.what === 'hurt') lost[e.who] += e.pct;
    if ((e.what === 'hit' || e.what === 'unweave') && e.dmg) { const id = e.id || e.how; work[id] = (work[id] || 0) + e.dmg; }
  }
  return { result: core.result || 'timeout', turns, taps, seconds: +core.t.toFixed(1), lost, blows: (lost.io + lost.kore) / 2, worst, fell: ev.filter(e => e.what === 'down').map(e => e.who),
    xp: ev.filter(e => e.what === 'cut').reduce((a, e) => a + e.xp, 0), heals: ev.filter(e => e.what === 'heal').length, guards: ev.filter(e => e.what === 'cradle' || e.what === 'mirage').length, greats: ev.filter(e => e.what === 'great').length,
    used, work, end: Object.fromEntries(core.heroes.map(h => [h.kind, h.light])), events: ev, log: core.log };
}
// the gate: its fights in a row (the wood's: one, the Knell) at one setting, light carried over (a breath between: F.gate.between)
export function playGate(st, setting, seed, tester, o = {}) {
  let light = { io: 100, kore: 100 }, all = null; const stages = [];
  for (const [i, f] of gateFights(F, setting).entries()) {
    const r = playOne(st, f, (seed + i * 7919) >>> 0, tester, { ...o, light: clone(light), choices: o.choices ? o.choices[i] : null });
    stages.push(r);
    if (!all) all = { ...r, used: { ...r.used }, work: { ...r.work }, fell: [...r.fell], events: [...r.events], log: [...r.log], stagesWon: 0 };
    else { for (const k of ['turns', 'taps', 'seconds', 'blows', 'xp', 'heals', 'guards', 'greats']) all[k] += r[k]; all.lost.io += r.lost.io; all.lost.kore += r.lost.kore; all.worst = Math.max(all.worst, r.worst); all.fell.push(...r.fell);
      for (const [k, v] of Object.entries(r.used)) all.used[k] = (all.used[k] || 0) + v; for (const [k, v] of Object.entries(r.work)) all.work[k] = (all.work[k] || 0) + v; all.events.push(...r.events); all.log.push(...r.log); }
    all.result = r.result;
    if (r.result !== 'won') break;
    all.stagesWon = i + 1;
    light = Object.fromEntries(Object.entries(r.end).map(([k, v]) => [k, Math.min(100, Math.max(0, v) + F.gate.between)]));
  }
  all.stages = stages.map(s => ({ result: s.result, turns: s.turns, worst: s.worst }));
  return all;
}

// ---------------------------------------------------------------- the kits: what a player really has when she meets a fight
//   A8      arriving from Bogmire (hw_arrive.json): level 8, 820 XP
//   L9      the wood's quick way, the moment level 9 comes (a PROPOSAL: the wood has no pace model yet): the Acorns and oak
//           leaves at the first camp altar, then places and camp altars in turn (the hollow giant's Acorn Knife and the
//           green lakes' Oakleaf Ring taken and worn on the way), and the animals and snarls met on the way (a few calmed,
//           two snarl fights won) until the bar fills; the altar set with the land's level-9 plan (hw_finds.json testPlan);
//           the Rite of the Rings not done yet
//   L9best  every place, camp altar and find of the wood, the Rite of the Rings done (Rootway), at level 9 just before the
//           Knell, the gear worn where it serves best and the altar set for strength in a fight
const ARR = read(path.join(G, 'heartwood', 'hw_arrive.json')), FINDS = read(path.join(G, 'heartwood', 'hw_finds.json'));
const score = st => R.WHO.reduce((t, w) => { const x = R.stats(st, w); return t + x.light + 20 * (x.guard || 0) + 10 * (x.ward || 0) + 4 * (x.magic || 0) + 4 * (x.strength || 0); }, 0);
function wearBest(st, id) {      // wear a piece of gear on the witch it helps more, if it helps
  const g = D.gear[id], who = g.for ? [g.for] : R.WHO; let best = null;
  for (const w of who) { const t = clone(st); try { R.equip(t, w, id); } catch (_) { continue; } const sc = score(t) + (g.abilities || []).length * 5; if (!best || sc > best.sc) best = { sc, w }; }
  const before = score(st);
  if (best && (best.sc > before || g.for || (g.abilities || []).length)) R.equip(st, best.w, id);
}
function setBest(st, at) {      // (Heartwood: each ability the set teaches counts too, as wearBest counts gear's: so the best kit keeps Rootbound Return)
  const held = Object.keys(st.held).filter(id => st.held[id] > 0 && !A.isCandle(id)), cap = A.allows(st.level).pieces;
  let best = null;
  const combos = (arr, k, from = 0, cur = []) => { if (cur.length === k || from >= arr.length) { if (cur.length) { const t = clone(st); t.plan.pieces = cur.slice(); A.fillCandles(t, true); const r = A.setPlan(t, at); if (r.ok) { const sc = score(t) + 8 * R.WHO.reduce((n, w) => n + R.available(t, w).length, 0); if (!best || sc > best.sc) best = { sc, st: t }; } } return; } for (let i = from; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur); cur.pop(); if (best && cur.length === 0 && i > 14) break; } };
  combos(held, Math.min(cap, held.length));
  return best ? best.st : st;
}
export function kits() {
  const arrive = () => A.load(clone(ARR.save)).st;
  const give = (st, kind, id) => { if (kind === 'gear') { R.addGear(st, id); wearBest(st, id); } else st.held[id] = (st.held[id] || 0) + 1; };
  const plan9 = FINDS.testPlan['9'];
  // L9: the quick way
  const L9 = arrive(); const quick = { steps: [] };
  give(L9, 'item', 'acornsOakLeaves'); A.gain(L9, 'lightAltar'); quick.steps.push('camp 1 (Acorns and oak leaves)');
  const order = ['findPlace', 'calmBeast', 'lightAltar', 'calmBeast', 'findPlace', 'cutSnarl', 'lightAltar', 'calmBeast', 'findPlace', 'cutSnarl', 'lightAltar', 'findPlace', 'lightAltar', 'findPlace', 'lightAltar', 'findPlace', 'findPlace', 'findPlace'];
  let places = 0;
  for (const d of order) { if (L9.level >= 9) break; A.gain(L9, d); quick.steps.push(d);
    if (d === 'findPlace') { places++; if (places === 2) { give(L9, 'gear', 'acornKnife'); quick.steps.push('the hollow giant: Acorn Knife'); } if (places === 3) { give(L9, 'gear', 'oakleafRing'); quick.steps.push('the green lakes: Oakleaf Ring'); } } }
  if (L9.level < 9) throw new Error('L9 kit: level ' + L9.level);
  { L9.plan.pieces = plan9.pieces.filter(id => D.items[id].always || L9.held[id] > 0).slice(0, A.allows(L9.level).pieces); A.fillCandles(L9, true); const r = A.setPlan(L9, plan9.at); if (!r.ok) throw new Error('L9 kit: ' + r.problems.join(' ')); }
  // L9best: everything
  let B = arrive();
  for (const p of FINDS.places.list) A.gain(B, 'findPlace');
  for (let i = 0; i < 7; i++) A.gain(B, 'lightAltar');
  for (const g of FINDS.gear) give(B, 'gear', g.gear); for (const p of FINDS.pieces) give(B, 'item', p.item);
  A.gain(B, 'solveRite'); B.rites = [...(B.rites || []), 'rings'];
  for (const w of R.WHO) for (const id of ['rootway']) if (!B.witches[w].learned.includes(id)) B.witches[w].learned.push(id);
  if (B.level < 9) throw new Error('L9best below level 9');
  B = setBest(B, plan9.at);
  const K = { A8: { st: arrive(), words: 'arriving from Bogmire: level 8, the altar Bogmire\'s great altar left' },
    L9: { st: L9, words: 'the wood\'s quick way, the moment level 9 comes (' + quick.steps.join(', ') + '): the Acorn Knife and the Oakleaf Ring worn; the altar set with the land\'s level-9 plan' },
    L9best: { st: B, words: 'every place, camp altar and find of the wood, the Rite of the Rings done, at level 9 just before the Knell, the gear worn where it serves best and the altar set for strength in a fight' } };
  for (const [k, v] of Object.entries(K)) {
    const st = v.st, al = A.setAltar(st);
    v.holds = { level: st.level, xp: st.xp, altar: al ? al.pieces.filter(p => !A.isCandle(p.item)).map(p => D.items[p.item].name) : [], candles: al ? al.pieces.filter(p => A.isCandle(p.item)).reduce((n, p) => n + A.count(p.item), 0) : 0,
      worn: Object.fromEntries(R.WHO.map(w => [w, Object.values(st.witches[w].worn).filter(Boolean).map(g => D.gear[g].name)])),
      menu: Object.fromEntries(R.WHO.map(w => [w, spellList(R, A, st, w).filter(id => D.abilities[id].kind !== 'field').map(id => D.abilities[id].name)])),
      greats: Object.fromEntries(R.WHO.map(w => [w, R.available(st, w).filter(id => D.abilities[id].kind === 'great' && !D.abilities[id].witchingOnly).map(id => D.abilities[id].name)])),
      light: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).light])), guard: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).guard])), magic: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).magic])), rites: st.rites || [] };
  }
  return K;
}
const FIGHT_KITS = { gate: ['L9', 'L9best'], random: ['A8', 'L9', 'L9best'] };

// ---------------------------------------------------------------- a replay (for the page test)
if (REPLAY) {
  const q = read(REPLAY);
  const r = q.gate ? playGate(q.st, q.gate, q.seed, q.tester || null, { choices: q.choices || null }) : playOne(q.st, { foes: q.foes, boss: !!q.boss, setting: q.setting }, q.seed, q.tester || null, { choices: q.choices || null, light: q.light || null });
  process.stdout.write(JSON.stringify({ result: r.result, turns: r.turns, log: r.log, events: r.events.map(e => { const { t, ...x } = e; return x; }) }));
  process.exit(0);
}
if (process.argv[1] && fileURLToPath(import.meta.url) !== path.resolve(process.argv[1])) { /* imported: no run */ } else await main();

async function main() {
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const K = kits(), cells = [];
if (process.argv.includes('--kits')) { for (const [k, v] of Object.entries(K)) console.log(k, JSON.stringify(v.holds)); process.exit(0); }
// what each spell does, cast once, on average (for the report)
const spellTable = {};
for (const [kk, kv] of Object.entries(K)) for (const w of R.WHO) for (const id of [...spellList(R, A, kv.st, w), ...R.available(kv.st, w).filter(i => D.abilities[i].kind === 'great' && !D.abilities[i].witchingOnly)]) {
  const a = D.abilities[id]; if (a.kind !== 'spell' && a.kind !== 'great') continue;
  const row = spellTable[`${kk}|${w}|${id}`] = { kit: kk, who: w, id, name: a.name, element: a.element || null };
  for (const foe of ['snarlHeart', 'rotwarden', 'knell']) { let t = 0; for (let i = 0; i < 100; i++) { const c = new FightCore({ R, A, F, st: clone(kv.st), foes: [foe], seed: hash(`${kk}${w}${id}${foe}${i}`) }); c.menuFor = c.heroes.find(h => h.kind === w); c.choose(id, c.foes[0]); for (let k = 0; k < 200 && c.act; k++) c.update(1 / 30); const hit = c.events.filter(e => e.what === 'great' || e.what === 'spell')[0]; t += hit ? hit.dmg : 0; } row[foe] = Math.round(t / 100); }
}
if (process.argv.includes('--spells')) { console.log(JSON.stringify(Object.values(spellTable), null, 0)); process.exit(0); }
// ---------------------------------------------------------------- every fight x kit x tester, N times
const t0 = Date.now();
for (const fk of Object.keys(FIGHTS).filter(f => !ONLY || ONLY.split(',').some(o => f.startsWith(o)))) for (const kk of FIGHT_KITS[FIGHTS[fk].gate ? 'gate' : 'random'].filter(k => !ONLYK || ONLYK.split(',').includes(k))) for (const tk of Object.keys(TESTERS).filter(t => !ONLYT || ONLYT.split(',').includes(t))) {
  const rs = [], fg = FIGHTS[fk];
  for (let i = 0; i < N; i++) { const seed = hash(`${fk}|${kk}|${tk}|${i}`); rs.push(fg.gate ? playGate(clone(K[kk].st), fg.gate, seed, tk) : playOne(clone(K[kk].st), fg, seed, tk)); }
  const won = rs.filter(r => r.result === 'won'), mean = (a, f) => a.length ? a.reduce((s, r) => s + f(r), 0) / a.length : null;
  const q = (a, f, p) => { if (!a.length) return null; const v = a.map(f).sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(p * v.length))]; };
  const work = {}; for (const r of rs) for (const [id, d] of Object.entries(r.work)) work[id] = (work[id] || 0) + d;
  const used = {}; for (const r of rs) for (const [id, k] of Object.entries(r.used)) used[id] = (used[id] || 0) + k;
  const tot = Object.values(work).reduce((a, b) => a + b, 0) || 1;
  const c = { fight: fk, kit: kk, tester: tk, n: N, won: won.length, fled: rs.filter(r => r.result === 'fled').length, lost: rs.filter(r => r.result === 'lost').length, timeout: rs.filter(r => r.result === 'timeout').length,
    turns: mean(rs, r => r.turns), turnsMin: q(rs, r => r.turns, 0), taps: mean(rs, r => r.taps), seconds: mean(rs, r => r.seconds),
    lostIo: mean(rs, r => r.lost.io), lostKore: mean(rs, r => r.lost.kore), blows: mean(rs, r => r.blows), worst: mean(rs, r => r.worst), worstWon: mean(won, r => r.worst), worstWonP10: q(won, r => r.worst, 0.1), worstWonP90: q(won, r => r.worst, 0.9),
    fell: rs.filter(r => r.fell.length).length / N, heals: mean(rs, r => r.heals), guards: mean(rs, r => r.guards), greats: mean(rs, r => r.greats), needHeal: won.length ? won.filter(r => r.heals + r.guards > 0).length / won.length : null,
    used, xp: mean(won, r => r.xp), turnsWonMin: q(won, r => r.turns, 0), work: Object.fromEntries(Object.entries(work).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / tot).toFixed(3)])) };
  if (fg.gate) c.stages = F.gate.order.map((_, i) => i).map(i => ({ reached: rs.filter(r => r.stages.length > i).length, won: rs.filter(r => r.stages[i] && r.stages[i].result === 'won').length }));
  cells.push(c);
}
const ms = Date.now() - t0;

// ---------------------------------------------------------------- the targets: met or missed (Home Isle's kinds of target)
const TG = read(path.join(REPO, 'docs', 'balance', 'heartwood-targets.json'));
const cell = (f, k, t) => cells.find(c => c.fight === f && c.kit === k && c.tester === t);
const verdicts = [];
const pct = x => Math.round(x * 100) + '%';
for (const tg of TG.targets) {
  for (const f of tg.fights) for (const k of tg.kits) for (const t of tg.testers) {
    const c = cell(f, k, t); if (!c) continue;
    const got = {}, miss = [], rate = c.won / c.n;
    if (tg.winAtLeast != null) { got.win = rate; if (rate < tg.winAtLeast) miss.push(`wins ${pct(rate)}, wants at least ${pct(tg.winAtLeast)}`); }
    if (tg.winAtMost != null) { got.win = rate; if (rate > tg.winAtMost) miss.push(`wins ${pct(rate)}, wants at most ${pct(tg.winAtMost)}`); }
    if (tg.loseSometimes != null) { const l = c.lost / c.n; got.lose = l; if (l < tg.loseSometimes) miss.push(`loses ${pct(l)}, wants at least ${pct(tg.loseSometimes)}`); }
    if (tg.worst) { got.worst = c.worstWon; if (c.worstWon == null || c.worstWon < tg.worst[0] || c.worstWon > tg.worst[1]) miss.push(`at its worst ${c.worstWon == null ? '-' : Math.round(c.worstWon) + '%'} down when it wins, wants ${tg.worst[0]} to ${tg.worst[1]}%`); }
    if (tg.minTurns != null) { got.minTurns = c.turnsWonMin; if (c.turnsWonMin != null && c.turnsWonMin < tg.minTurns) miss.push(`won once in ${c.turnsWonMin} turns, wants at least ${tg.minTurns}`); }
    if (tg.needHealAtLeast != null) { got.needHeal = c.needHeal; if (c.needHeal == null || c.needHeal < tg.needHealAtLeast) miss.push(`healed or guarded in ${c.needHeal == null ? '-' : pct(c.needHeal)} of its wins, wants at least ${pct(tg.needHealAtLeast)}`); }
    if (tg.moreThanKit) { const o2 = cell(f, tg.moreThanKit, t), r2 = o2 ? o2.won / o2.n : 0; got.vsKit = [rate, r2]; if (!(rate >= r2 + (tg.by || 0))) miss.push(`wins ${pct(rate)} against ${pct(r2)} with ${tg.moreThanKit}: wants at least ${pct(tg.by || 0)} more`); }
    if (tg.paysMoreThan) { const o = cell(f, k, tg.paysMoreThan); got.worstVs = [c.worstWon, o && o.worstWon]; if (!(o && c.worstWon != null && o.worstWon != null && c.worstWon > o.worstWon)) miss.push(`at its worst ${Math.round(c.worstWon ?? 0)}% vs ${tg.paysMoreThan} ${Math.round(o?.worstWon ?? 0)}%: wants to pay more`); }
    verdicts.push({ id: tg.id, words: tg.words, fight: f, kit: k, tester: t, met: !miss.length, miss, got });
  }
}
const missed = verdicts.filter(v => !v.met);
if (process.argv.includes('--summary')) { for (const c of cells) console.log(`${c.fight.padEnd(12)} ${c.kit.padEnd(6)} ${c.tester.padEnd(8)} won ${String(c.won).padStart(3)} lost ${String(c.lost).padStart(3)} worst ${c.worstWon == null ? '-' : Math.round(c.worstWon)} turns ${c.turns.toFixed(1)} fell ${Math.round(c.fell * 100)}%${c.stages ? ' stages ' + c.stages.map(s => s.won).join('/') : ''}`); for (const v of missed) console.log('MISSED', v.id, v.fight, v.kit, v.tester, v.miss.join('; ')); console.log(`${verdicts.length - missed.length} of ${verdicts.length}`); process.exit(0); }
if (CHECK) {
  for (const v of missed) console.log('MISSED', v.id, v.fight, v.kit, v.tester, v.miss.join('; '));
  console.log(`${verdicts.length - missed.length} of ${verdicts.length} targets met (${cells.length} cells x ${N} fights in ${(ms / 1000).toFixed(1)} s)`);
  process.exit(missed.length ? 1 : 0);
}
fs.mkdirSync(path.join(REPO, 'docs', 'balance'), { recursive: true });
const outj = { made: new Date().toISOString(), n: N, ms, kits: Object.fromEntries(Object.entries(K).map(([k, v]) => [k, { words: v.words, holds: v.holds }])), fights: FIGHTS, fightKits: FIGHT_KITS,
  testers: Object.fromEntries(Object.entries(TESTERS).map(([k, v]) => [k, { name: v.name, words: v.words }])), numbers: { foes: F.foes, gate: F.gate, gauge: F.gauge, greatEvery: F.greatEvery, rules: Object.fromEntries(Object.keys(F.foes).map(k => [k, D.foes[F.foes[k].rules]])) },
  cells, verdicts, spells: Object.values(spellTable) };
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'heartwood.json'), JSON.stringify(outj, null, 1));
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'heartwood.md'), (await import('./playtest_report.mjs')).report(outj, TG));
console.log(`report: ${cells.length} cells x ${N} fights in ${(ms / 1000).toFixed(1)} s; ${verdicts.length - missed.length} of ${verdicts.length} targets met`);
}
