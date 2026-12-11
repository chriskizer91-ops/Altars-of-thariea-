// Altars of Thariea, step 3b (Dec 9, 2026). Christopher: "Go ahead and build the progression from the first camp altar
// through leaving Home Isle." The rules of the ONE altar, on top of Eleven Altars' growth rules (ea/rules, bundled with
// this game's tables). Plain logic, no 3D and no page code, so the tests can run it on its own.
//
//   - The witches have one altar of their own. At level L it holds L + 2 pieces and exactly L candles. Only this altar
//     counts: there are no older altars adding up. It is PLANNED in the Gear screen (st.plan) and SET at a raised camp
//     altar (st.altars = [the set altar], so Eleven Altars' own stats() and learning see exactly that one altar).
//   - Nothing is used up by being set: a piece on the altar is still carried, and can be taken off and put back freely.
//     XP already earned toward a half-learned spell is kept (Eleven Altars' progress, per witch, per spell).
//   - Levels: a bar per level (levels.json 'bars'). The level is theirs the moment the bar fills; its candle and its
//     extra place count from the next time the altar is set (one more single candle is added to the plan for them).
//     At 'barStop' (3 on Home Isle) the bar stops: XP still teaches, XP past the stop is not kept.
//   - The great altar: asks what levels.json 'greatAltars' says (stage A: level 3); lighting it gives its level (4), and
//     the altar grows there and then (6 places, 4 candles: a cluster of 3 and a single).
// Every number is in the data files (game/shared/rules/levels.json, altar-pieces.json, items.json).
import * as R from 'ea/rules/index.js';

const D = R.D;
const L_ = () => D.levels;
export const item = id => D.items[id];
export const count = id => (D.items[id] || {}).count || 1;
export const isCandle = id => !!(D.items[id] && D.pieces[D.items[id].kind] && D.pieces[D.items[id].kind].group === 'candles');
const bar = L => { const b = (L_().bars || {})[String(L)]; return typeof b === 'number' ? b : null; };

// ---------------------------------------------------------------- levels and bars
// XP needed to reach level L, from the start (level 1 = 0). Infinity where no bar is set (no level beyond).
export function xpFor(L) { let t = 0; for (let k = 2; k <= L; k++) { const b = bar(k); if (b == null) return Infinity; t += b; } return t; }
export function topLevel(st) {          // the highest level XP can reach now
  let top = L_().barStop ?? L_().maxLevel;
  for (const [id, lit] of Object.entries(st.great || {})) if (lit) top = Math.max(top, ((L_().greatAltars || {})[id] || {}).gives?.level || 0);
  return top;
}
export function barOf(st) {             // { level, from, to, have, k (0..1), stopped, last }
  const L = st.level, from = xpFor(L), to = L < topLevel(st) ? xpFor(L + 1) : Infinity, stopped = !Number.isFinite(to);
  return { level: L, from, to, have: st.xp, k: stopped ? 1 : Math.min(1, (st.xp - from) / Math.max(1, to - from)), stopped, toGo: stopped ? 0 : Math.max(0, to - st.xp),
    last: stopped && !Object.values(st.great || {}).some(Boolean) ? 'great' : stopped ? 'end' : null };
}
export const allows = L => ({ pieces: L + L_().piecesPlus, candles: L * (L_().candlesPerLevel ?? 1), fine: L >= L_().fineFrom });

// ---------------------------------------------------------------- the game's state
export function newGame() {
  const st = R.newGame();
  st.level = L_().startLevel ?? 1; st.altars = []; st.great = {};
  st.plan = { pieces: [], candles: [] };     // candles: [{ spot, item }]
  fillCandles(st);
  return st;
}
// the candles the game stands for you: when there are too few for the level, singles are added in the data's order
export function fillCandles(st, auto = false) {
  const need = allows(st.level).candles, pl = st.plan;
  const have = () => pl.candles.reduce((t, c) => t + count(c.item), 0);
  if (auto || !pl.candles.length) { const a = (L_().candleAuto || {})[String(st.level)]; if (a) pl.candles = a.map(([spot, item]) => ({ spot, item })); }
  for (const s of L_().candleFill || [0, 1, 2, 3, 4, 5, 6, 7]) { if (have() >= need) break; if (!pl.candles.some(c => c.spot === s)) pl.candles.push({ spot: s, item: 'candle' }); }
  while (have() > need && pl.candles.length) pl.candles.pop();
}
// the plan, as the pieces list Eleven Altars' rules take ({ kind, item, spot? })
export const piecesOf = plan => [...plan.pieces.map(id => ({ kind: D.items[id].kind, item: id })), ...plan.candles.map(c => ({ kind: D.items[c.item].kind, item: c.item, spot: c.spot }))];
export function planOf(altar) {
  if (!altar) return { pieces: [], candles: [] };
  return { pieces: altar.pieces.filter(p => !isCandle(p.item)).map(p => p.item), candles: altar.pieces.filter(p => isCandle(p.item)).map(p => ({ spot: p.spot, item: p.item })) };
}
const key = plan => JSON.stringify([[...plan.pieces].sort(), plan.candles.map(c => c.spot + ':' + c.item).sort()]);
export const setAltar = st => st.altars[0] || null;
// the plan is not what stands set (the Gear button's mark, and "Not set yet. Set it at a camp altar.")
export const planDiffers = st => key(st.plan) !== key(planOf(setAltar(st)));

// ---------------------------------------------------------------- checking and setting
export function checkPlan(st, plan = st.plan) {
  const L = st.level, A = allows(L), problems = [];
  if (plan.pieces.length > A.pieces) problems.push(`At level ${L} the altar holds ${A.pieces} pieces; ${plan.pieces.length} are on it.`);
  const nC = plan.candles.reduce((t, c) => t + count(c.item), 0);
  if (nC !== A.candles) problems.push(`Level ${L} takes ${A.candles} candle${A.candles > 1 ? 's' : ''}; ${nC} ${nC === 1 ? 'is' : 'are'} on it.`);
  const spots = new Set(); for (const c of plan.candles) { if (spots.has(c.spot)) problems.push('Two candles stand in one spot.'); spots.add(c.spot); }
  for (const c of plan.candles) { const n = count(c.item); if (n > 1 && (L < (L_().clustersFrom ?? 1e9) || !(L_().clusterSizes || []).includes(n))) problems.push(`${D.items[c.item].name} is a cluster of ${n} candles; clusters can be set from level ${L_().clustersFrom}.`); }
  const use = {}; for (const id of plan.pieces) use[id] = (use[id] || 0) + 1;
  for (const [id, n] of Object.entries(use)) { const I = D.items[id]; if (!I) { problems.push(`Unknown piece "${id}".`); continue; }
    if (isCandle(id)) problems.push(`${I.name} stands in a candle spot, not on the table.`);
    if (!I.always && ((st.held || {})[id] || 0) < n) problems.push(`${I.name} is not carried.`);
    if (D.pieces[I.kind].fine && !A.fine) problems.push(`${I.name} is a finer piece; finer pieces come at level ${L_().fineFrom}.`); }
  return { ok: problems.length === 0, problems, gives: R.piecesGive(piecesOf(plan)) };
}
// set the plan as the witches' altar, at a camp altar (or the great altar). Like Eleven Altars' building, it is a rest.
export function setPlan(st, at) {
  const c = checkPlan(st); if (!c.ok) return { ok: false, problems: c.problems };
  const before = { io: R.stats(st, 'io'), kore: R.stats(st, 'kore') };
  st.altars = [{ level: st.level, at, pieces: piecesOf(st.plan) }];
  const now = {}; for (const k of R.WHO) { const w = st.witches[k]; now[k] = R.stats(st, k); w.light = now[k].light; w.fainted = false; }
  // a passive whose flames are no longer there goes out (never happens on Home Isle: candles only ever grow)
  for (const k of R.WHO) { const w = st.witches[k]; while (w.passives.length && w.passives.reduce((n, p) => n + D.abilities[p].cost, 0) > now[k].flames) w.passives.pop(); }
  return { ok: true, level: st.level, gives: c.gives, before, stats: now };
}

// ---------------------------------------------------------------- XP
// Give XP for a deed (xp.json name or a number). It teaches as Eleven Altars' award does (every spell on the set altar
// and on worn gear), fills the bar, and the level is theirs on the spot. Returns Eleven Altars' result plus
// { grew: [levels reached], kept: XP kept on the bar, stopped }.
export function gain(st, deed, who) {
  const before = st.xp, top = xpFor(topLevel(st));
  const r = who ? R.award(st, deed, who) : R.award(st, deed);
  if (st.xp > top) st.xp = Math.max(before, top);
  const grew = [];
  while (st.level < topLevel(st) && st.xp >= xpFor(st.level + 1)) { st.level += 1; grew.push(st.level); fillCandles(st); }
  return { ...r, grew, kept: st.xp - before, stopped: barOf(st).stopped };
}
// how far each spell of the set altar and her worn gear is: Eleven Altars' learning, with where it comes from
export function teaching(st, who) {
  const al = setAltar(st), onAltar = new Set(); if (al) for (const p of al.pieces) for (const a of (D.items[p.item] || {}).teaches || []) onAltar.add(a);
  return R.learning(st, who).map(x => ({ ...x, from: onAltar.has(x.id) ? 'altar' : 'worn' }));
}
// a piece whose every spell is learned for good by every witch who can learn it: "learned: keep it for its strength, or make room"
export function pieceLearned(st, id) {
  const t = (D.items[id] || {}).teaches || []; if (!t.length) return false;
  return t.every(a => R.WHO.every(w => D.abilities[a].learn?.[w] == null || R.isLearned(st, w, a)));
}

// ---------------------------------------------------------------- first and full forms (stage B)
// 'full': learned for good, or its teacher is set or worn now; 'first': a firstForm spell she can learn, not yet; null: not hers
export function formOf(st, who, id) {
  const a = D.abilities[id]; if (!a) return null;
  if (R.isLearned(st, who, id) || R.wornAbilities(st, who).includes(id)) return 'full';
  return a.firstForm && a.learn && a.learn[who] != null ? 'first' : null;
}
// the numbers, in plain words: { first: 'heals 228', full: 'heals 380' }
export function formWords(id) {
  const a = D.abilities[id]; if (!a || !a.forms) return null; const k = L_().firstForm ?? 0.6, [key, v] = Object.entries(a.forms.full)[0];
  const n = x => a.forms.pct ? `${Math.round(x * 100)}%` : `${Math.round(x)}`;
  return { first: `${a.forms.says} ${n(v * k)}`, full: `${a.forms.says} ${n(v)}`, key, k };
}
// what she can cast in first form now (known from the start, weaker)
export const firstForms = (st, who) => Object.keys(D.abilities).filter(id => formOf(st, who, id) === 'first');

// ---------------------------------------------------------------- the great altar
export function greatState(st, id, done = {}) {
  const G = (L_().greatAltars || {})[id]; if (!G) return null;
  const A = G.asks || {}, missing = [];
  if (A.level && st.level < A.level) missing.push({ what: 'level', line: `It asks for level ${A.level}. ${G.holders - Math.min(G.holders, st.level)} holder${G.holders - st.level > 1 ? 's stand' : ' stands'} empty.` });
  { const todo = (A.rites || []).filter(r => !(done.rites || []).includes(r)), nm = r => (done.names && done.names[r]) || r;
    const said = todo.map(nm), list = said.length > 1 ? said.slice(0, -1).join(', ') + ' and ' + said[said.length - 1] : said[0];
    todo.forEach((r, k) => missing.push({ what: 'rite', id: r, line: k === todo.length - 1 ? `Still to do: ${list}.` : '' })); }
  if (A.wraith && !done.wraith) missing.push({ what: 'wraith', line: 'A Blight Wraith still stands on the island, in the south-east.' });      // (step 4: levels.json asks.wraith)
  for (const s of A.shrines || []) if (!(done.shrines || []).includes(s)) missing.push({ what: 'shrine', id: s, line: `A shrine is still to be kindled: ${s}.` });
  return { holders: G.holders, standing: Math.min(G.holders, st.level), missing, canLight: !missing.length && !(st.great || {})[id], lit: !!(st.great || {})[id], gives: G.gives };
}
export function lightGreat(st, id, done = {}) {
  const g = greatState(st, id, done); if (!g || !g.canLight) return { ok: false, problems: g ? g.missing.map(m => m.line) : ['No great altar here.'] };
  st.great = { ...(st.great || {}), [id]: true };
  const from = st.level; st.level = Math.max(st.level, g.gives.level || st.level);
  fillCandles(st, true);              // the cluster of 3 and a single, as the data's candleAuto says
  const set = setPlan(st, id);
  return { ok: set.ok, from, level: st.level, set };
}

// ---------------------------------------------------------------- saving (Eleven Altars' save/load, plus this game's own parts)
export function save(st) { return { ...R.save(st), held: { ...(st.held || {}) }, plan: JSON.parse(JSON.stringify(st.plan)), great: { ...(st.great || {}) }, rites: [...(st.rites || [])] }; }
export function load(obj) {
  const r = R.load(obj), st = r.st;
  st.held = {}; for (const [id, n] of Object.entries((obj && obj.held) || {})) if (D.items[id]) st.held[id] = n;
  st.great = { ...((obj && obj.great) || {}) };
  st.rites = ((obj && obj.rites) || []).filter(r => typeof r === 'string');      // stage B (a stage A save has none)
  st.plan = obj && obj.plan ? { pieces: (obj.plan.pieces || []).filter(id => D.items[id]), candles: (obj.plan.candles || []).filter(c => D.items[c.item]) } : planOf(st.altars[0]);
  st.altars = st.altars.slice(0, 1);
  if (!obj || obj.level == null) { st.level = L_().startLevel ?? 1; fillCandles(st); }
  return r;
}
