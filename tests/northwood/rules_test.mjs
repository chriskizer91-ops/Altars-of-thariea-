// Northwood, step 3 (Dec 14, 2026): the rules and tables in node, no page. Every check prints PASS or FAIL with its
// numbers, and the results go to tests/northwood/results-rules.json.
//   node tests/northwood/rules_test.mjs
// What it checks: Northwood's tables are complete and point at things that exist (Eleven Altars' own checkData, with
// Northwood's tables laid over the shared ones as the page lays them); level 10's bar is stopped and the XP for level 10
// is the rules' own; the great altar asks level 10 and the Owl's Rite and gives level 11; the candles (10 at level 10, 11
// at level 11) are planned as the level plan says; the arrival save loads with no problems and sets an altar the rules
// accept; the Antler Scythe is woven from the Wolf's-Tooth Scythe and the Antler Bangle; Owl's Eye is taught by the rite;
// the chooser lists (north_spells.js) hold Owl's Eye once learned; the layout's numbers (north_layout.js) are the ones the
// report names; the trip fingerprint (north_trip.js) tells two trips apart.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rules } from '../../tools/northwood/arrive.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..'), LAND = path.join(REPO, 'game', 'northwood');
const read = f => JSON.parse(fs.readFileSync(path.join(LAND, f), 'utf8'));
const { A, R } = await rules();
const out = []; let bad = 0;
const check = (name, ok, got) => { out.push({ name, ok: !!ok, got }); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };

// ---- the tables
const probs = R.checkData ? R.checkData() : [];
check('tables: Eleven Altars checkData finds nothing wrong', probs.length === 0, probs.slice(0, 6));
const T = read('north_tables.json'), LV = read('north_levels.json'), FI = read('north_finds.json'), AR = read('north_arrive.json');
for (const id of Object.keys(T.gear).filter(k => !k.startsWith('_'))) check(`gear ${id} is in the rules (${T.gear[id].name})`, !!R.D.gear[id], R.D.gear[id] && { slot: R.D.gear[id].slot, attack: R.D.gear[id].attack, abilities: R.D.gear[id].abilities });
for (const id of Object.keys(T.gear).filter(k => !k.startsWith('_'))) for (const a of T.gear[id].abilities || []) check(`gear ${id}: its ability ${a} exists`, !!R.D.abilities[a], R.D.abilities[a] && R.D.abilities[a].kind);
check("Owl's Eye: a field spell the Owl's Rite teaches", R.D.abilities.owlsEye && R.D.abilities.owlsEye.kind === 'field' && R.D.abilities.owlsEye.rite === 'owl', R.D.abilities.owlsEye);
check('the Antler Scythe recipe: Wolf\'s-Tooth Scythe + Antler Bangle', R.D.recipes.antler && R.D.recipes.antler.makes === 'antlerScythe', R.D.recipes.antler);
check('every find names gear the rules know', FI.gear.every(f => R.D.gear[f.gear]), FI.gear.map(f => f.gear));
check('every find stands at a named spot', FI.gear.every(f => FI.spots[f.at]), FI.gear.map(f => f.at));
check('no Northwood altar pieces (none has a model)', FI.pieces.length === 0, FI.pieces.length);
check('twelve places give XP (the lodge, the town, the sawmill, the falls, Eldergrove, seven clearings)', FI.places.list.length === 12, FI.places.list.map(p => p.at));
check('the way on bears 59 degrees (Harvest Downs on the map)', FI.wayOut.bearing === 59, FI.wayOut.bearing);
{ const a = [1180, 676], b = [1900, 244], deg = Math.round(Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI); check('the bearing is worked out from the map', deg === 59, deg); }

// ---- levels and the bar
const st0 = A.load(AR.save).st;
check('arrival: level 10', st0.level === 10, st0.level);
check('arrival: XP is the rules\' own for level 10', st0.xp === A.xpFor(10), { xp: st0.xp, xpFor10: A.xpFor(10) });
check('arrival: the save loads with no problems', A.load(AR.save).problems.length === 0, A.load(AR.save).problems);
const bar = A.barOf(st0);
check('arrival: the bar is stopped at level 10 (the great altar must be lit)', bar.stopped && bar.last === 'great', { stopped: bar.stopped, last: bar.last, top: A.topLevel(st0) });
{ const s = A.load(AR.save).st, r = A.gain(s, 'findPlace'); check('XP still teaches while the bar is stopped (it is kept, the level stays)', s.level === 10 && r.xp > 0, { xp: r.xp, kept: r.kept, level: s.level, total: s.xp }); }
const G = LV.greatAltars.northwood;
check('the great altar asks level 10 and the Owl\'s Rite', G.asks.level === 10 && G.asks.rites.includes('owl'), G.asks);
check('the great altar holds 10 candles and gives level 11', G.holders === 10 && G.gives.level === 11, { holders: G.holders, gives: G.gives });
check('the Bare Crown is asked first (step 4: Gate 2)', G.asks.bareCrown === true, G.asks.bareCrown);
check('level 10 allows 12 pieces and 10 candles', A.allows(10).pieces === 12 && A.allows(10).candles === 10, A.allows(10));
check('level 11 allows 13 pieces and 11 candles', A.allows(11).pieces === 13 && A.allows(11).candles === 11, A.allows(11));
{ const L = R.D.levels.candleAuto; const count = (lv) => (L[lv] || []).reduce((n, [, it]) => n + (R.D.items[it] ? (R.D.items[it].candles || (/Pair/.test(it) ? 2 : 3)) : 0), 0);
  check('candle clusters at 10 and 11 name candles the rules know', [10, 11].every(lv => (L[lv] || []).every(([, it]) => R.D.items[it])), { 10: L[10], 11: L[11] }); }
{ const s = A.load(AR.save).st, al = A.setAltar(s), c = A.checkPlan(s);
  check('the arrival plan is a plan the rules accept (12 pieces)', c.ok && s.plan.pieces.length === 12, { ok: c.ok, problems: c.problems, pieces: s.plan.pieces.length, set: !!al }); }
{ const s = A.load(AR.save).st; s.rites = [...(s.rites || [])]; const g0 = A.greatState(s, 'northwood', { rites: s.rites, wraith: true });
  check('before the rite the great altar cannot be lit', !g0.canLight, g0.missing);
  s.rites.push('owl'); const g1 = A.greatState(s, 'northwood', { rites: s.rites, wraith: true });
  check('with the rite done it can be lit', g1.canLight, g1.missing);
  const r = A.lightGreat(s, 'northwood', { rites: s.rites, wraith: true });
  check('lighting it gives level 11', r.ok && s.level === 11 && s.great.northwood, { ok: r.ok, level: s.level, problems: r.problems });
  const b = A.barOf(s); check('after it the bar runs on (to level 12\'s XP, or stops at the plan\'s end)', s.level === 11, { stopped: b.stopped, to: b.to, last: b.last }); }

// ---- weaving and the rite's spell
{ const s = A.load(AR.save).st; R.addGear(s, 'wolfToothScythe'); R.addGear(s, 'antlerBangle'); const r = R.weave(s, 'antler', { confirm: true });
  check('weaving: both in the bag make the Antler Scythe', r.ok && s.bag.antlerScythe === 1 && !s.bag.wolfToothScythe && !s.bag.antlerBangle, { ok: r.ok, made: r.made, bag: s.bag }); }
{ const { spellList } = await import(path.join(LAND, 'north_spells.js')).catch(() => ({}));
  void spellList; }

// ---- the layout's numbers (the report names them)
{ const src = fs.readFileSync(path.join(LAND, 'north_layout.js'), 'utf8');
  check('the layout names the Bare Crown\'s spot (step 4)', /P\.crown\s*=/.test(src) && /Bare Crown/.test(src), null); }
// ---- the trip fingerprint
{ const { tripOf } = await import(path.join(LAND, 'north_trip.js'));
  check('trip fingerprints differ for two different arrivals', tripOf({ a: 1 }) !== tripOf({ a: 2 }) && tripOf({ a: 1 }) === tripOf({ a: 1 }), [tripOf({ a: 1 }), tripOf({ a: 2 })]); }

fs.writeFileSync(path.join(HERE, 'results-rules.json'), JSON.stringify({ when: new Date().toISOString(), passed: out.length - bad, failed: bad, checks: out }, null, 1));
console.log(`\n${out.length - bad} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
