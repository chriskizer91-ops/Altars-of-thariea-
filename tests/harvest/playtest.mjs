// Harvest Downs: the virtual play testers' runner (Dec 14, 2026), Mirrormere's (tests/mirrormere/playtest.mjs, read
// only) for Harvest Downs. Plays every Harvest Downs fight with no drawing, in node, through the very rules file the page
// uses (game/harvest/fight_core.js with the land's table harvest_fights.json, Harvest Downs' rules bundle and its spell
// list), so each tester plays hundreds of fights in seconds, each with its own luck (a seed).
//
//   node tests/harvest/playtest.mjs              the balance report: docs/balance/harvest.md and harvest.json
//   node tests/harvest/playtest.mjs --n 50       fewer fights per cell (default 200)
//   node tests/harvest/playtest.mjs --check      the balance test: exits with 1 if any fight is outside its targets
//   node tests/harvest/playtest.mjs --summary    one line for each fight, kit and tester
//   node tests/harvest/playtest.mjs --replay f   plays one fight described in file f ({ st, foes, boss, setting, seed,
//                                                light, tester or choices }) and prints its events (for the page test)
//
// The fights: the random ones (one, two or three snarls), a scarecrow husk met in a field, and the Gleaner at each of its
// four settings (one fight). The kits (what a player really has when she meets them): kits() below. The targets:
// docs/balance/harvest-targets.json.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { harvestPlugin } from '../../tools/harvest/rules_plugin.mjs';
import { REPO } from '../../tools/home-isle/growth_plugin.mjs';
import { TESTERS } from './testers.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/harvest/gen'; fs.mkdirSync(TMP, { recursive: true });
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const N = +arg('--n', 200), CHECK = process.argv.includes('--check'), REPLAY = arg('--replay', null);

// ---------------------------------------------------------------- the land's own rules, bundled as its page bundles them
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const G = path.join(REPO, 'game');
const entry = path.join(TMP, 'playtest-entry.js'), out0 = path.join(TMP, 'playtest-rules.mjs');
fs.writeFileSync(entry, [
  `export * as A from '${path.join(G, 'shared', 'altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`,
  `export { FightCore, playerView, seeded, foeSpec, gateFights } from '${path.join(G, 'harvest', 'fight_core.js')}';`,
  `export { fightList as spellList } from '${path.join(G, 'harvest', 'harvest_spells.js')}';`, `export { BOSSES } from '${path.join(G, 'shared', 'boss_rules.js')}';`].join('\n'));
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out0, plugins: [eaPath, ...harvestPlugin(EA)], logLevel: 'warning', loader: { '.json': 'json' } });
const { A, R, FightCore, playerView, seeded, gateFights, spellList, BOSSES } = await import(out0 + '?' + Date.now());
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const F = read(path.join(G, 'harvest', 'harvest_fights.json'));
// (for tuning only: PLAYTEST_GATE='{"hard":{"gleaner":{"hit":44}}}' tries other numbers without changing the file)
if (process.env.PLAYTEST_GATE) for (const [s, v] of Object.entries(JSON.parse(process.env.PLAYTEST_GATE))) for (const [k, o] of Object.entries(v)) Object.assign(F.gate.settings[s][k], o);
if (process.env.PLAYTEST_FOES) for (const [k, o] of Object.entries(JSON.parse(process.env.PLAYTEST_FOES))) Object.assign(F.foes[k], o);
const ONLY = arg('--fights', null), ONLYT = arg('--testers', null), ONLYK = arg('--kits', null);
const D = R.D, clone = o => JSON.parse(JSON.stringify(o));
export const FIGHTS = {
  snarl1: { foes: ['snarlHarvest'], words: 'one snarl' }, snarl2: { foes: ['snarlHarvest', 'snarlHarvest'], words: 'two snarls' }, snarl3: { foes: ['snarlHarvest', 'snarlHarvest', 'snarlHarvest'], words: 'three snarls' },
  scarecrow: { foes: ['scarecrow'], words: 'a scarecrow husk' },
};
for (const b of BOSSES.settings) FIGHTS['gate-' + b] = { gate: b, words: `The Gleaner on ${BOSSES.names[b]}` };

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
// the boss: its fights in a row at one setting (the Gleaner: one), light carried over (a breath between: F.gate.between)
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
//   A11      arriving from Northwood (harvest_arrive.json): level 11, the altar Northwood's great altar left
//   L12      Harvest Downs' shortest way, the moment level 12 comes: the places and camp altars on the way (each place
//            20 XP, each camp altar 15, nearest first: the land has no pace model, so the XP is gained in the order the
//            places list gives, a camp altar after each place), the level-11 finds taken on the way (the Straw Star on camp
//            1, the Reaper's Scythe in the uncut field), worn; the altar set with the land's level-12 test plan (the
//            arriving altar's pieces and the Straw Star at camp 1); the Rite of the Last Sheaf not done yet
//   L12best  every place, camp altar and find of the land, the rite done, at level 12 just before the great altar, the gear
//            worn where it serves best and the altar set for strength in a fight (of every piece she carries, the set that
//            gives the witches the most light, guard, magic and strength); Jester's Luck and Second Wind set on if they fit
const ARR = read(path.join(G, 'harvest', 'harvest_arrive.json')), FINDS = read(path.join(G, 'harvest', 'harvest_finds.json'));
const score = st => R.WHO.reduce((t, w) => { const x = R.stats(st, w); return t + x.light + 20 * (x.guard || 0) + 10 * (x.ward || 0) + 4 * (x.magic || 0) + 4 * (x.strength || 0); }, 0);
function wearBest(st, id) {      // wear a piece of gear on the witch it helps more, if it helps
  const g = D.gear[id], who = g.for ? [g.for] : R.WHO; let best = null;
  for (const w of who) { const t = clone(st); try { R.equip(t, w, id); } catch (_) { continue; } const sc = score(t) + (g.abilities || []).length * 5; if (!best || sc > best.sc) best = { sc, w }; }
  const before = score(st);
  if (best && (best.sc > before || g.for || (g.abilities || []).length)) R.equip(st, best.w, id);
}
function setBest(st, at) {
  const held = Object.keys(st.held).filter(id => st.held[id] > 0 && !A.isCandle(id)), cap = A.allows(st.level).pieces;
  let best = null, tried = 0;
  // (many pieces are carried by level 12: the pieces that give most on their own first, then the best set of the cap's size among the top ones)
  const one = id => { const t = clone(st); t.plan.pieces = [id]; A.fillCandles(t, true); const r = A.setPlan(t, at); return r.ok ? score(t) : -1; };
  const top = held.map(id => [id, one(id)]).sort((a, b) => b[1] - a[1]).slice(0, Math.min(held.length, cap + 3)).map(x => x[0]);
  const combos = (arr, k, from = 0, cur = []) => { if (cur.length === k || from >= arr.length) { if (cur.length) { tried++; const t = clone(st); t.plan.pieces = cur.slice(); A.fillCandles(t, true); const r = A.setPlan(t, at); if (r.ok) { const sc = score(t); if (!best || sc > best.sc) best = { sc, st: t }; } } return; } for (let i = from; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur); cur.pop(); } };
  combos(top, Math.min(cap, top.length));
  return best ? best.st : st;
}
function testPlan(L) {      // (as harvest_growth.js testPlan: 'arrival+<piece>' is the arriving altar's pieces and that piece)
  const p = FINDS.testPlan[String(L)]; if (typeof p.pieces !== 'string') return p;
  const m = /^arrival\+(\w+)$/.exec(p.pieces), al = A.setAltar(A.load(clone(ARR.save)).st);
  return { at: p.at, pieces: [...(al ? al.pieces.filter(q => !A.isCandle(q.item)).map(q => q.item) : []), ...(m ? [m[1]] : [])] };
}
function passivesOn(st) {      // Jester's Luck and Second Wind set on where she knows them and they fit (the rules' setPassive)
  for (const w of R.WHO) for (const id of ['jestersLuck', 'secondWind']) { if (!R.available(st, w).includes(id) || st.witches[w].passives.includes(id)) continue; const t = clone(st); try { const r = R.setPassive(t, w, id, true); if (r && r.ok !== false) Object.assign(st, t); } catch (_) { } }
}
export function kits() {
  const arrive = () => A.load(clone(ARR.save)).st;
  const places = FINDS.places.list.length;
  // L12: places and camp altars, one after another, to the moment level 12 comes
  const L12 = arrive();
  R.addGear(L12, 'reapersScythe'); wearBest(L12, 'reapersScythe'); L12.held.strawStar = (L12.held.strawStar || 0) + 1;
  for (let i = 0; i < 20 && L12.level < 12; i++) { A.gain(L12, i % 2 ? 'lightAltar' : 'findPlace'); }
  { const plan = testPlan(12); L12.plan.pieces = plan.pieces.filter(id => D.items[id].always || L12.held[id] > 0).slice(0, A.allows(L12.level).pieces); A.fillCandles(L12, true); const r = A.setPlan(L12, plan.at); if (!r.ok) throw new Error('L12 kit: ' + r.problems.join(' ')); }
  // L12best: everything
  let B = arrive();
  for (let i = 0; i < places; i++) A.gain(B, 'findPlace'); for (let i = 0; i < 7; i++) A.gain(B, 'lightAltar');
  for (const g of FINDS.gear) { R.addGear(B, g.gear); wearBest(B, g.gear); } for (const p of FINDS.pieces) B.held[p.item] = (B.held[p.item] || 0) + 1;
  A.gain(B, 'solveRite'); B.rites = [...(B.rites || []), 'lastSheaf'];
  for (const w of R.WHO) if (!B.witches[w].learned.includes('thistledown')) B.witches[w].learned.push('thistledown');
  if (B.level < 12) throw new Error('L12best below level 12: ' + B.level);
  B = setBest(B, testPlan(12).at); passivesOn(B);
  const K = { A11: { st: arrive(), words: 'arriving from Northwood (harvest_arrive.json): level 11, the altar Northwood\'s great altar left' },
    L12: { st: L12, words: 'Harvest Downs\' shortest way, the moment level 12 comes: the level-11 finds (the Straw Star, the Reaper\'s Scythe worn), the altar set with the land\'s level-12 test plan (the arriving pieces and the Straw Star at camp 1)' },
    L12best: { st: B, words: 'every place, camp altar and find of Harvest Downs, the Rite of the Last Sheaf done, at level 12 just before the great altar, the gear worn where it serves best, the altar set for strength in a fight, Jester\'s Luck and Second Wind on where they fit' } };
  for (const [k, v] of Object.entries(K)) {
    const st = v.st, al = A.setAltar(st);
    v.holds = { level: st.level, xp: st.xp, altar: al ? al.pieces.filter(p => !A.isCandle(p.item)).map(p => D.items[p.item].name) : [], candles: al ? al.pieces.filter(p => A.isCandle(p.item)).reduce((n, p) => n + A.count(p.item), 0) : 0,
      worn: Object.fromEntries(R.WHO.map(w => [w, Object.values(st.witches[w].worn).filter(Boolean).map(g => D.gear[g].name)])),
      menu: Object.fromEntries(R.WHO.map(w => [w, spellList(R, A, st, w).filter(id => D.abilities[id].kind !== 'field').map(id => D.abilities[id].name)])),
      greats: Object.fromEntries(R.WHO.map(w => [w, R.available(st, w).filter(id => D.abilities[id].kind === 'great' && !D.abilities[id].witchingOnly).map(id => D.abilities[id].name)])),
      passives: Object.fromEntries(R.WHO.map(w => [w, st.witches[w].passives.map(id => D.abilities[id].name)])),
      light: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).light])), guard: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).guard])), magic: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).magic])), rites: st.rites || [] };
  }
  return K;
}
const FIGHT_KITS = { gate: ['L12', 'L12best'], random: ['A11', 'L12', 'L12best'] };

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
  for (const foe of ['snarlHarvest', 'scarecrow', 'gleaner']) { let t = 0; for (let i = 0; i < 100; i++) { const c = new FightCore({ R, A, F, st: clone(kv.st), foes: [foe], seed: hash(`${kk}${w}${id}${foe}${i}`) }); c.menuFor = c.heroes.find(h => h.kind === w); c.choose(id, c.foes[0]); for (let k = 0; k < 200 && c.act; k++) c.update(1 / 30); const hit = c.events.filter(e => e.what === 'great' || e.what === 'spell')[0]; t += hit ? hit.dmg : 0; } row[foe] = Math.round(t / 100); }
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
const TG = read(path.join(REPO, 'docs', 'balance', 'harvest-targets.json'));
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
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'harvest.json'), JSON.stringify(outj, null, 1));
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'harvest.md'), (await import('./playtest_report.mjs')).report(outj, TG));
console.log(`report: ${cells.length} cells x ${N} fights in ${(ms / 1000).toFixed(1)} s; ${verdicts.length - missed.length} of ${verdicts.length} targets met`);
}
