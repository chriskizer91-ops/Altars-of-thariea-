// Home Isle: the virtual play testers' runner (Dec 11, 2026). Plays the staged fights with no drawing, in node, through the
// very rules file the page uses (game/home-isle/fight_rules.js, with the game's own rule files and spell list), so each
// tester can play hundreds of fights in seconds, each with its own luck (a seed).
//
//   node tests/home-isle/playtest.mjs              the balance report: docs/balance/home-isle.md and home-isle.json
//   node tests/home-isle/playtest.mjs --n 50       fewer fights per cell (default 200)
//   node tests/home-isle/playtest.mjs --check      the balance test: exits with 1 if any fight is outside its targets
//   node tests/home-isle/playtest.mjs --replay f   plays one fight described in file f (st, kind, nFoes, seed, tester or
//                                                  choices) and prints its events: the page test compares them with the page
//
// The testers: tests/home-isle/testers.js. The targets: docs/balance/home-isle-targets.json. The kits are made by the
// pace model (tests/home-isle/pace_policy.js) from the island's real places (tests/home-isle/results-pace-step4.json,
// written by pace4.py): see kits() below.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO } from '../../tools/home-isle/growth_plugin.mjs';
import { TESTERS } from './testers.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const require = createRequire(import.meta.url);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const N = +arg('--n', 200), CHECK = process.argv.includes('--check'), REPLAY = arg('--replay', null);

// ---------------------------------------------------------------- the game's own rules, bundled as the page bundles them
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const G = path.join(REPO, 'game');
fs.mkdirSync(path.join(WORK, 'gen'), { recursive: true });
fs.writeFileSync(path.join(WORK, 'gen', 'playtest-entry.js'), [
  `export * as A from '${path.join(G, 'shared', 'altar_rules.js')}';`, `export * as R from 'ea/rules/index.js';`,
  `export { FightCore, playerView, seeded } from '${path.join(G, 'home-isle', 'fight_rules.js')}';`,
  `export { fightList as spellList } from '${path.join(G, 'home-isle', 'spell_list.js')}';`, `export { bossSetting, BOSSES } from '${path.join(G, 'shared', 'boss_rules.js')}';`].join('\n'));
const out0 = path.join(WORK, 'gen', 'playtest-rules.mjs');
await esbuild.build({ entryPoints: [path.join(WORK, 'gen', 'playtest-entry.js')], bundle: true, format: 'esm', platform: 'node', outfile: out0, plugins: [eaPath, growthPlugin(EA)], logLevel: 'warning', loader: { '.json': 'json' } });
const { A, R, FightCore, playerView, seeded, spellList, bossSetting, BOSSES } = await import(out0 + '?' + Date.now());
const F = JSON.parse(fs.readFileSync(path.join(G, 'home-isle', 'fights.json'), 'utf8'));
// (for tuning only: PLAYTEST_BOSS='{"hard":{"hit":44}}' tries other numbers for the wraith's settings without changing the file)
if (process.env.PLAYTEST_BOSS) for (const [k, v] of Object.entries(JSON.parse(process.env.PLAYTEST_BOSS))) Object.assign(BOSSES.gateBosses.wraith[k], v);
const ONLY = arg('--fights', null), ONLYT = arg('--testers', null);
const D = R.D, clone = o => JSON.parse(JSON.stringify(o));
const FIGHTS = { snarl1: { kind: 'snarls', nFoes: 1, words: 'one snarl' }, snarl2: { kind: 'snarls', nFoes: 2, words: 'two snarls' }, snarl3: { kind: 'snarls', nFoes: 3, words: 'three snarls' } };
for (const b of BOSSES.settings) FIGHTS['wraith-' + b] = { kind: 'wraith', nFoes: 1, boss: b, words: `the Blight Wraith on ${BOSSES.names[b]}` };      // (Dec 11: a gate boss, at each of its four settings)

// ---------------------------------------------------------------- one fight
// tester: a name in TESTERS, or choices: [{ id, foe }] in order (a replay). dt: the page's frame (1/30 s).
export function playOne(st, fight, seed, tester, { choices = null, dt = 1 / 30, limit = 900 } = {}) {
  const core = new FightCore({ R, A, F, st, kind: fight.kind, nFoes: fight.nFoes, seed, boss: fight.boss ? bossSetting('wraith', fight.boss) : null });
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
  const ev = core.events, lost = { io: 0, kore: 0 }, work = {}; let cuts = 0;
  for (const e of ev) {
    if (e.what === 'hurt') lost[e.who] += e.pct;
    if ((e.what === 'hit' || e.what === 'unweave') && e.dmg) { const id = e.id || e.how; work[id] = (work[id] || 0) + e.dmg; }
    if (e.what === 'thread') cuts++;
  }
  return { result: core.result || 'timeout', turns, taps, seconds: +core.t.toFixed(1), lost, blows: (lost.io + lost.kore) / 2, worst, fell: ev.filter(e => e.what === 'down').map(e => e.who),
    xp: ev.filter(e => e.what === 'cut').reduce((a, e) => a + e.xp, 0), heals: ev.filter(e => e.what === 'heal').length, guards: ev.filter(e => e.what === 'cradle' || e.what === 'mirage').length,
    used, work, cuts, end: core.heroes.map(h => Math.round(h.light)), events: ev, log: core.log };
}

// ---------------------------------------------------------------- the kits: what a player really has when she meets a fight
// Made by the pace model's own players (pace_policy.js) on the island's real places:
//   L1  the start: a new game (level 1, her starting spells, nothing set)
//   L2  the shortest way, the moment level 2 comes (what she has found and set by then)
//   L3  the shortest way, the moment level 3 comes ("typical": what a player going straight for the great altar has)
//   L3best  the everything way, at level 3 with every place visited, every find taken and worn, just before the great altar
export function kits() {
  const P = JSON.parse(fs.readFileSync(path.join(HERE, 'results-pace-step4.json'), 'utf8')).forKits;
  const { pacePath } = require('./pace_policy.js');
  const snaps = {}, take = which => (tag, st, t) => { if (!snaps[which + tag]) snaps[which + tag] = { st: clone(st), minute: +(t / 60).toFixed(1) }; };
  pacePath(A, R, P.stops, P.start, { riteGives: P.riteGives, meet: 25, fights: P.fights, snap: take('short') });
  pacePath(A, R, P.stops, P.start, { everything: true, riteGives: P.riteGives, meet: 25, fights: P.fights, snap: take('all') });
  // the best kit: everything found; the altar set with the pieces that make the witches strongest for a fight (their light,
  // guard, magic and strength together), out of every piece she carries
  { const sb = snaps.allbeforeGreat.st, held = Object.keys(sb.held).filter(id => sb.held[id] > 0 && !A.isCandle(id)), cap = A.allows(sb.level).pieces;
    const score = st => R.WHO.reduce((t, w) => { const x = R.stats(st, w); return t + x.light + 20 * (x.guard || 0) + 4 * (x.magic || 0) + 4 * (x.strength || 0); }, 0);
    let best = null;
    const combos = (arr, k, from = 0, cur = []) => { if (cur.length === k || from >= arr.length) { if (cur.length) { const t = clone(sb); t.plan.pieces = cur.slice(); const r = A.setPlan(t, A.setAltar(t) ? A.setAltar(t).at : 'home'); if (r.ok) { const sc = score(t); if (!best || sc > best.sc) best = { sc, st: t, pieces: cur.slice() }; } } return; } for (let i = from; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur); cur.pop(); } };
    combos(held, Math.min(cap, held.length));
    if (best) snaps.allbeforeGreat = { ...snaps.allbeforeGreat, st: best.st };
  }
  const st0 = A.newGame();
  const K = { L1: { st: st0, minute: 0, words: 'a new game: level 1, her starting spells, nothing set on the altar' },
    L2: { ...snaps.shortL2, words: 'the shortest way, the moment level 2 comes' },
    L3: { ...snaps.shortL3, words: 'the shortest way, the moment level 3 comes (typical: going straight for the great altar)' },
    L3best: { ...snaps.allbeforeGreat, words: 'every place visited and every find taken and worn, at level 3, just before the great altar, with the altar set for strength in a fight (of every piece she carries, the set that gives the witches the most light, guard, magic and strength)' } };
  for (const [k, v] of Object.entries(K)) {
    const st = v.st, al = A.setAltar(st);
    v.holds = { level: st.level, xp: st.xp, altar: al ? al.pieces.filter(p => !A.isCandle(p.item)).map(p => D.items[p.item].name) : [], candles: al ? al.pieces.filter(p => A.isCandle(p.item)).reduce((n, p) => n + A.count(p.item), 0) : 0,
      worn: Object.fromEntries(R.WHO.map(w => [w, Object.values(st.witches[w].worn).filter(Boolean).map(g => D.gear[g].name)])),
      menu: Object.fromEntries(R.WHO.map(w => [w, spellList(R, A, st, w).filter(id => D.abilities[id].kind !== 'field').map(id => D.abilities[id].name)])),
      light: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).light])), guard: Object.fromEntries(R.WHO.map(w => [w, R.stats(st, w).guard])), rites: st.rites || [] };
  }
  return K;
}

// ---------------------------------------------------------------- a replay (for the page test)
if (REPLAY) {
  const q = JSON.parse(fs.readFileSync(REPLAY, 'utf8'));
  const r = playOne(q.st, { kind: q.kind, nFoes: q.nFoes, boss: q.setting || (q.kind === 'wraith' ? BOSSES.default : null) }, q.seed, q.tester || null, { choices: q.choices || null });
  process.stdout.write(JSON.stringify({ result: r.result, turns: r.turns, log: r.log, events: r.events.map(e => { const { t, ...x } = e; return x; }) }));
  process.exit(0);
}

const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// ---------------------------------------------------------------- what each spell does, cast once, on average (for the report)
const K = kits(), cells = [];
const spellTable = {};
for (const [kk, kv] of Object.entries(K)) for (const w of R.WHO) for (const id of spellList(R, A, kv.st, w)) {
  const a = D.abilities[id]; if (a.kind !== 'spell') continue;
  const row = spellTable[`${kk}|${w}|${id}`] = { kit: kk, who: w, id, name: a.name, element: a.element || null };
  for (const foe of ['snarl', 'wraith']) { const rng = seeded(hash(`${kk}${w}${id}${foe}`)); let t = 0; for (let i = 0; i < 200; i++) { const r = R.spellHit(clone(kv.st), w, id, foe, { rng }); t += r.ok ? r.damage : 0; } row[foe] = Math.round(t / 200); }
}
if (process.argv.includes('--kits')) { for (const [k, v] of Object.entries(K)) console.log(k, JSON.stringify(v.holds)); process.exit(0); }
if (process.argv.includes('--spells')) { console.log(JSON.stringify(Object.values(spellTable))); process.exit(0); }
// ---------------------------------------------------------------- every fight x kit x tester, N times
const t0 = Date.now();
for (const fk of Object.keys(FIGHTS).filter(f => !ONLY || f.startsWith(ONLY))) for (const kk of Object.keys(K)) for (const tk of Object.keys(TESTERS).filter(t => !ONLYT || ONLYT.split(',').includes(t))) {
  const rs = [];
  for (let i = 0; i < N; i++) rs.push(playOne(clone(K[kk].st), FIGHTS[fk], hash(`${fk}|${kk}|${tk}|${i}`), tk));
  const won = rs.filter(r => r.result === 'won'), mean = (a, f) => a.length ? a.reduce((s, r) => s + f(r), 0) / a.length : null;
  const q = (a, f, p) => { if (!a.length) return null; const v = a.map(f).sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(p * v.length))]; };
  const work = {}; for (const r of rs) for (const [id, d] of Object.entries(r.work)) work[id] = (work[id] || 0) + d;
  const used = {}; for (const r of rs) for (const [id, k] of Object.entries(r.used)) used[id] = (used[id] || 0) + k;
  const tot = Object.values(work).reduce((a, b) => a + b, 0) || 1;
  cells.push({ fight: fk, kit: kk, tester: tk, n: N, won: won.length, fled: rs.filter(r => r.result === 'fled').length, lost: rs.filter(r => r.result === 'lost').length, timeout: rs.filter(r => r.result === 'timeout').length,
    turns: mean(rs, r => r.turns), turnsMin: q(rs, r => r.turns, 0), taps: mean(rs, r => r.taps), seconds: mean(rs, r => r.seconds),
    lostIo: mean(rs, r => r.lost.io), lostKore: mean(rs, r => r.lost.kore), blows: mean(rs, r => r.blows), worst: mean(rs, r => r.worst), worstWon: mean(won, r => r.worst), worstWonP10: q(won, r => r.worst, 0.1), worstWonP90: q(won, r => r.worst, 0.9),
    fell: rs.filter(r => r.fell.length).length / N, heals: mean(rs, r => r.heals), guards: mean(rs, r => r.guards), needHeal: won.length ? won.filter(r => r.heals + r.guards > 0).length / won.length : null,
    used, xp: mean(rs, r => r.xp), turnsWonMin: q(won, r => r.turns, 0), work: Object.fromEntries(Object.entries(work).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / tot).toFixed(3)])) });
}
const ms = Date.now() - t0;

// ---------------------------------------------------------------- the targets: met or missed
const TG = JSON.parse(fs.readFileSync(path.join(REPO, 'docs', 'balance', 'home-isle-targets.json'), 'utf8'));
const cell = (f, k, t) => cells.find(c => c.fight === f && c.kit === k && c.tester === t);
const verdicts = [];
for (const tg of TG.targets) {
  for (const f of tg.fights) for (const k of tg.kits) for (const t of tg.testers) {
    const c = cell(f, k, t); if (!c) continue;
    const got = {}, miss = [];
    const rate = c.won / c.n;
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
function pct(x) { return Math.round(x * 100) + '%'; }
const missed = verdicts.filter(v => !v.met);
fs.mkdirSync(path.join(REPO, 'docs', 'balance'), { recursive: true });
if (process.argv.includes('--summary')) { for (const c of cells) if (c.kit === 'L3' || c.kit === 'L3best') console.log(`${c.fight.padEnd(14)} ${c.kit.padEnd(6)} ${c.tester.padEnd(8)} won ${String(c.won).padStart(3)} worst ${c.worstWon == null ? '-' : Math.round(c.worstWon)} turns ${c.turns.toFixed(1)} fell ${Math.round(c.fell * 100)}%`); process.exit(0); }
if (CHECK) {
  for (const v of missed) console.log('MISSED', v.id, v.fight, v.kit, v.tester, v.miss.join('; '));
  console.log(`${verdicts.length - missed.length} of ${verdicts.length} targets met (${cells.length} cells x ${N} fights in ${(ms / 1000).toFixed(1)} s)`);
  process.exit(missed.length ? 1 : 0);
}
const out = { made: new Date().toISOString(), n: N, ms, kits: Object.fromEntries(Object.entries(K).map(([k, v]) => [k, { words: v.words, minute: v.minute, holds: v.holds }])), fights: FIGHTS,
  testers: Object.fromEntries(Object.entries(TESTERS).map(([k, v]) => [k, { name: v.name, words: v.words }])), numbers: { snarl: { ...D.foes.snarl, ...F.snarl }, wraith: { ...D.foes.wraith, ...F.wraith }, gauge: F.gauge, bosses: BOSSES },
  cells, verdicts, spells: Object.values(spellTable) };
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'home-isle.json'), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(REPO, 'docs', 'balance', 'home-isle.md'), (await import('./playtest_report.mjs')).report(out, JSON.parse(fs.readFileSync(path.join(REPO, 'docs', 'balance', 'home-isle-changes.json'), 'utf8')), TG));
console.log(`report: ${cells.length} cells x ${N} fights in ${(ms / 1000).toFixed(1)} s; ${verdicts.length - missed.length} of ${verdicts.length} targets met`);
