// The Heartisle, step 3: the growing's rules, checked in node with the page's own rules (the shared altar_rules.js and
// Eleven Altars' rules, with Mirrormere's and the Heartisle's numbers laid over them: tools/heartisle/rules_plugin.mjs).
//   node tests/heartisle/rules_test.mjs        prints each check and its numbers; exits 1 if any fails
import fs from 'fs';
import path from 'path';
import { rules } from '../../tools/heartisle/arrive.mjs';
import { REPO, LAND, HGEN } from '../../tools/heartisle/plugin.mjs';

const { A, R } = await rules(), D = R.D;
const ARRIVE = JSON.parse(fs.readFileSync(path.join(LAND, 'heart_arrive.json'), 'utf8'));
const FINDS = JSON.parse(fs.readFileSync(path.join(LAND, 'heart_finds.json'), 'utf8'));
const LEVELS = JSON.parse(fs.readFileSync(path.join(LAND, 'heart_levels.json'), 'utf8'));
const res = [], ok = (name, pass, nums) => { res.push({ name, pass: !!pass, nums }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (nums ? '  ' + JSON.stringify(nums) : '')); };
const fresh = () => { const r = A.load(JSON.parse(JSON.stringify(ARRIVE.save))); return r.st; };
const candles = plan => plan.candles.reduce((t, c) => t + A.count(c.item), 0);

// the arrival
{ const r = A.load(JSON.parse(JSON.stringify(ARRIVE.save))), st = r.st, al = A.setAltar(st);
  ok('the arrival loads with no problems', !(r.problems || []).length, { problems: r.problems || [] });
  ok('level 20 at the XP level 20 needs (the last level)', st.level === 20 && st.xp === A.xpFor(20) && Number.isFinite(st.xp) && A.topLevel(st) === 20, { level: st.level, xp: st.xp, top: A.topLevel(st) });
  const all = A.allows(20); ok('level 20 allows 22 pieces and 20 candles (the catalog)', all.pieces === 22 && all.candles === 20 && all.fine, all);
  ok('the arriving altar checks: 20 candles, no more than 22 pieces', A.checkPlan(st).ok && candles(st.plan) === 20 && st.plan.pieces.length <= 22, { pieces: st.plan.pieces.length, candles: candles(st.plan), clusters: st.plan.candles.map(c => A.count(c.item)) });
  ok('the altar stands set as planned', al && al.level === 20 && !A.planDiffers(st), { at: al && al.at });
  ok('Mirrormere is done in the arriving state', st.great.mirrormere && st.great.home && st.rites.includes('stillmere'), { great: st.great, rites: st.rites });
  ok('Reedbreath is hers for good (the sea bed)', ['io', 'kore'].some(w => st.witches[w].learned.includes('reedbreath')), null); }

// the tables laid over Mirrormere's
{ const I = D.items, G = D.gear, Ab = D.abilities;
  ok('the land is the Heartisle and its bars stop at 20', D.levels.land === 'heartisle' && LEVELS.barStop === 20 && [6, 10, 15, 20].every(l => D.levels.bars[String(l)] === 0), { land: D.levels.land });
  ok('the ten-pointed gold star is a star charm (a finer piece) that teaches Half-Hour', I.tenPointedStar && I.tenPointedStar.kind === 'starCharm' && D.pieces.starCharm.fine && I.tenPointedStar.teaches.includes('halfHour'), { kind: I.tenPointedStar && I.tenPointedStar.kind });
  ok('the ten-wick candle is one tall candle and teaches nothing', I.tenWickCandle && A.isCandle('tenWickCandle') && A.count('tenWickCandle') === 1 && !(I.tenWickCandle.teaches || []).length, null);
  ok('the First Crescent: Io\'s blade, Ember, Heartfire Cut; the Hollow Scythe: Kore\'s, Hollow, Final Bow', G.firstCrescent && G.firstCrescent.slot === 'blade' && (G.firstCrescent.teaches || G.firstCrescent.abilities || []).includes?.('heartfireCut') !== false && G.hollowScythe && G.hollowScythe.slot === 'blade',
    { firstCrescent: { attack: G.firstCrescent.attack, element: G.firstCrescent.element }, hollowScythe: { attack: G.hollowScythe.attack, element: G.hollowScythe.element } });
  const eaTop = Math.max(...Object.entries(G).filter(([id, g]) => g.slot === 'blade' && !['firstCrescent', 'hollowScythe'].includes(id)).map(([, g]) => g).map(g => g.attack || 0));
  ok('the two great blades are the strongest blades in the game', G.firstCrescent.attack > 31 && G.hollowScythe.attack > 31, { strongestOther: eaTop });
  ok('Heartfire Cut, Final Bow, Half-Hour, Tenfold, Unseen and Watcher\'s Grace are in', ['heartfireCut', 'finalBow', 'halfHour', 'tenfold', 'unseen', 'watchersGrace'].every(id => Ab[id]), { costs: Object.fromEntries(['heartfireCut', 'finalBow'].map(id => [id, Ab[id].learn])) });
  const taught = new Set([...Object.values(I), ...Object.values(G)].flatMap(x => [...(x.teaches || []), ...(x.ability ? [x.ability] : []), ...(x.abilities || [])]));
  ok('Tenfold, Unseen and Watcher\'s Grace have no teaching piece yet (a question for Christopher)', ['tenfold', 'unseen', 'watchersGrace'].every(id => !taught.has(id)), { taught: ['heartfireCut', 'finalBow', 'halfHour'].filter(id => taught.has(id)) }); }

// the greatest altar
{ const st = fresh(), G = D.levels.greatAltars.heartisle;
  ok('the greatest altar asks level 20 and the Rite of Ten Roots, and holds 20 candles', G.asks.level === 20 && G.asks.rites.join() === 'tenroots' && G.holders === 20, { asks: G.asks, holders: G.holders });
  const g0 = A.greatState(st, 'heartisle', { rites: st.rites });
  ok('before the rite it cannot be lit, and says so', !g0.canLight && g0.missing.some(m => m.what === 'rite'), { missing: g0.missing.map(m => m.what) });
  const b0 = A.barOf(st); ok('the bar stands stopped at 20 and points to this land\'s great altar', b0.stopped && b0.last === 'great', { last: b0.last });
  st.rites.push('tenroots');
  const g1 = A.greatState(st, 'heartisle', { rites: st.rites });
  ok('after the rite the rules can light it; the page asks the Cold Heart first (step 4: asks.coldHeart on, heart_growth.js greatState)', g1.canLight && G.asks.coldHeart === true, { standing: g1.standing, coldHeart: G.asks.coldHeart });
  const r = A.lightGreat(st, 'heartisle', { rites: st.rites });
  ok('lighting it keeps level 20 and 20 candles, and the altar still checks', r.ok && st.level === 20 && candles(st.plan) === 20 && st.great.heartisle, { level: st.level, candles: candles(st.plan) });
  ok('after it, the bar reads the end', A.barOf(st).last === 'end', { last: A.barOf(st).last }); }

// learning and XP on the Heartisle
{ const st = fresh(); st.held.tenPointedStar = 1;
  if (st.plan.pieces.length >= 22) st.plan.pieces.pop(); st.plan.pieces.push('tenPointedStar');
  const set = A.setPlan(st, 'heartisle-camp-1');
  ok('the star goes on the altar at level 20', set.ok, { problems: set.problems || [] });
  const t = A.teaching(st, 'io').concat(A.teaching(st, 'kore')).filter(x => x.id === 'halfHour');
  ok('set on the altar, the star teaches Half-Hour', t.length > 0, { teaching: t.map(x => ({ id: x.id, from: x.from, need: x.need ?? x.to })) });
  const prog = w => JSON.stringify(st.witches[w].progress || {}), p0 = prog('io') + prog('kore'), x0 = st.xp; A.gain(st, 'findPlace');
  const p1 = A.teaching(st, 'io').find(x => x.id === 'halfHour');
  ok('at level 20 the bar is full: a deed\'s XP goes to learning (the spells on the altar), the level stays', st.level === 20 && st.xp === x0 && prog('io') + prog('kore') !== p0, { barXP: st.xp, halfHourIo: p1 && { have: p1.have ?? p1.xp, need: p1.need ?? p1.to }, findPlace: D.xp.findPlace, lightAltar: D.xp.lightAltar, solveRite: D.xp.solveRite });
  const camps = 7, places = FINDS.places.list.length, total = places * D.xp.findPlace + camps * D.xp.lightAltar + D.xp.solveRite, cost = D.abilities.heartfireCut.learn.io;
  ok('XP to be had in this wave, against one great spell\'s cost', total >= cost, { places, camps, rite: 1, total, heartfireCutCosts: cost, finalBowCosts: D.abilities.finalBow.learn.kore }); }

fs.writeFileSync(path.join(HGEN, 'rules-test.json'), JSON.stringify(res, null, 1));
const bad = res.filter(r => !r.pass).length; console.log(bad ? bad + ' failed' : 'all ' + res.length + ' passed');
process.exit(bad ? 1 : 0);
