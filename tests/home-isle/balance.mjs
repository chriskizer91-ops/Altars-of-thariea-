// Home Isle, step 3: the balance table for the coordinator, worked out by the rules themselves (no page). Run:
//   node tests/home-isle/balance.mjs
// Uses Eleven Altars' rules as this game builds them (growth_plugin.mjs), this game's tables (game/shared/rules) and the
// island's finds (game/home-isle/finds.json). Nothing is tuned here: it reports what the catalog and Eleven Altars'
// numbers give. Writes tests/home-isle/results-balance.json.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { growthPlugin, REPO } from '../../tools/home-isle/growth_plugin.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const out0 = path.join(WORK, 'gen', 'rules-balance.mjs');
await esbuild.build({ entryPoints: [path.join(EA, 'rules', 'index.js')], bundle: true, format: 'esm', platform: 'node', outfile: out0, plugins: [growthPlugin(EA)], logLevel: 'warning' });
const R = await import(out0 + '?' + Date.now());
const FINDS = JSON.parse(fs.readFileSync(path.join(REPO, 'game', 'home-isle', 'finds.json'), 'utf8'));
const D = R.D, NAME = { io: 'Io', kore: 'Kore' };
const out = {};

// ---------------------------------------------------------------- 1. every source of XP on the island
const PLACES = ['Moonstair', 'Windneedle', 'Sky Garden', 'Elderhollow', 'Thimble Cottage', 'Wellstair', 'Starfall Observatory', 'Veilfall', 'Lantern Mesa'];
const LITTLE = ['Moon Circle', 'Rootcradle', 'Hollow Stump', 'Glowcap', 'Thornroot', 'Borrowed Flame', 'Briar Bell', 'Glasswater', "Weaver's", 'Star Orrery', 'Alderroot'];
out.sources = [
  { what: 'Reaching a landmark the first time (Eleven Altars: findPlace)', each: D.xp.findPlace, count: PLACES.length, total: D.xp.findPlace * PLACES.length, list: PLACES.join(', ') },
  { what: 'Kindling a little altar (Eleven Altars: lightAltar)', each: D.xp.lightAltar, count: LITTLE.length, total: D.xp.lightAltar * LITTLE.length, list: LITTLE.join(', ') },
];
out.onThisPage = out.sources.reduce((s, r) => s + r.total, 0);
out.notOnThisPage = [
  { what: 'The six rites (Eleven Altars: solveRite)', each: D.xp.solveRite, count: 6, total: 6 * D.xp.solveRite, why: 'the rites are a later step' },
  { what: 'The Islet (a landmark in Eleven Altars, with its ring of stones)', each: D.xp.findPlace, count: 1, total: D.xp.findPlace, why: 'its ring of stones was not placed in step 2, so its line ("A ring of stones on the Islet") would not be true' },
  { what: 'The Hidden Library', each: 0, count: 1, total: 0, why: 'Eleven Altars gives it its own line and no XP; the Veilfall in front of it gives the XP' },
  { what: 'Calming a beast, cutting a thread, banishing an entity (calmBeast 10, cutThread 4, cutEntity 40)', each: null, count: null, total: null, why: 'creatures are step 4; Eleven Altars says its home valley holds about 800 XP in all' },
];

// ---------------------------------------------------------------- 2. levels
out.levels = [1, 2, 3, 4, 5].map(L => ({ level: L, xpToBuild: R.xpFor(L), pieces: R.altarAllows(L).pieces, candleHolders: R.altarAllows(L).candles, finer: R.altarAllows(L).fine }));

// ---------------------------------------------------------------- 3. every spell and ability of Home Isle: who, how much, taught by what
const teacher = {};
for (const [id, it] of Object.entries(D.items)) for (const a of it.teaches || []) teacher[a] = { by: it.name, kind: 'altar piece', id };
for (const [id, g] of Object.entries(D.gear)) for (const a of g.abilities || []) teacher[a] = { by: g.name, kind: 'worn (' + g.slot + ')', id };
const where = {}; for (const f of FINDS.pieces) where[f.item] = { at: f.at, level: f.level }; for (const f of FINDS.gear) where[f.gear] = { at: f.at, level: f.level };
const plan = fs.readFileSync(path.join(REPO, 'docs', 'catalog', '11-what-teaches-what.csv'), 'utf8').split('\n');
const planLevel = {}; for (const line of plan.slice(1)) { const c = line.match(/("[^"]*"|[^,]*)(,|$)/g); if (!c) continue; const lv = c[0].replace(/,$/, ''), nm = (c[1] || '').replace(/,$/, '').replace(/"/g, ''); if (nm) planLevel[nm] = lv; }
// Dec 9: the level a teacher belongs to is finds.json's (the Briar crowns moved to level 2 there; the catalog files are the
// coordinator's to change)
for (const [id, it] of Object.entries(D.items)) for (const a of it.teaches || []) if (where[id]) planLevel[D.abilities[a].name] = String(where[id].level);
out.spells = Object.entries(D.abilities).filter(([id]) => teacher[id]).map(([id, a]) => ({ id, name: a.name, kind: a.kind === 'passive' ? `passive (${a.cost} flames)` : a.kind, xp: a.learn, taughtBy: teacher[id].by, how: teacher[id].kind,
  found: (where[teacher[id].id] || {}).at || '', planLevel: planLevel[a.name] || '' })).sort((x, y) => (+x.planLevel || 9) - (+y.planLevel || 9) || x.name.localeCompare(y.name));
out.alwaysKnown = { io: D.witches.io.knows.map(a => D.abilities[a].name), kore: D.witches.kore.knows.map(a => D.abilities[a].name) };

// ---------------------------------------------------------------- 4. flames: what the altars can give, against what the passives cost
const passives = Object.entries(D.abilities).filter(([, a]) => a.kind === 'passive');
const lvOf = id => { const a = D.abilities[id]; if (a.innate) return 0; const p = planLevel[a.name]; return p === 'from the start' ? 0 : +p || 99; };
out.flames = [0, 1, 2, 3].map(L => {
  const holders = [...Array(L)].reduce((s, _, i) => s + R.altarAllows(i + 1).candles, 0), most = D.witches.io.flames + holders * D.pieces.candle.gives.flames;
  const cost = w => passives.filter(([id, a]) => lvOf(id) <= L && (a.innate ? D.witches[w].knows.includes(id) : a.learn && a.learn[w] != null)).reduce((s, [, a]) => s + a.cost, 0);
  return { level: L, startFlames: D.witches.io.flames, candleHoldersSoFar: holders, mostFlames: most, passivesSoFarIo: cost('io'), passivesSoFarKore: cost('kore'),
    list: passives.filter(([id]) => lvOf(id) <= L).map(([id, a]) => `${a.name} ${a.cost}`).join(', ') };
});

// ---------------------------------------------------------------- 5. a player who does everything on the island, no fights
// Every deed done (345 XP); each altar built the moment it can be; the pieces the level plan wants on each, as far as the
// altar holds them; the teaching gear worn from when it is found until learned (one Silver Thimble: Io first, then Kore).
// Dec 9: each altar gets its level's candles (required); the teachers fill the piece places.
function simulate(variant) {
  const st = R.newGame(), log = [];
  const order = [['lightAltar', 'Moon Circle'], ['findPlace', 'Moonstair'], ['lightAltar', 'Rootcradle'], ['findPlace', 'Thimble Cottage'], ['lightAltar', 'Hollow Stump'],
    ['findPlace', 'Lantern Mesa'], ['lightAltar', 'Thornroot'], ['findPlace', 'Starfall Observatory'], ['findPlace', 'Elderhollow'], ['lightAltar', 'Glowcap'], ['findPlace', 'Wellstair'],
    ['findPlace', 'Veilfall'], ['lightAltar', 'Borrowed Flame'], ['lightAltar', 'Briar Bell'], ['lightAltar', 'Glasswater'], ['findPlace', 'Windneedle'], ['lightAltar', "Weaver's"],
    ['lightAltar', 'Star Orrery'], ['findPlace', 'Sky Garden'], ['lightAltar', 'Alderroot']];
  // everything the island holds, carried from the start (the best case: nothing waits on where it is found)
  for (const f of FINDS.pieces) st.held[f.item] = (st.held[f.item] || 0) + 1;
  for (const f of FINDS.gear) R.addGear(st, f.gear);
  R.equip(st, 'io', 'leatherBracers'); R.equip(st, 'kore', 'briarSickle'); R.equip(st, 'io', 'silverThimble');
  const want = { 1: ['crystalCluster', 'moonstones', 'lilacBlossom'], 2: ['briarCrowns', 'galaxyPot', 'brassCrescents', 'bowlOfMoonstones'], 3: ['potionBottle', 'splinteredShards', 'galaxyJar', 'littleCrescentKnives'] };
  let carry = [];
  const build = () => {
    // Dec 9: candles have holders of their own. Variant A fills every candle holder; variant B sets no candles at all
    const L = st.level + 1, A = R.altarAllows(L), list = [...carry, ...(want[L] || [])], pieces = [];
    for (const id of list) if (pieces.length < A.pieces) pieces.push(id);
    carry = list.filter(id => !pieces.includes(id));
    for (let i = 0; i < A.candles; i++) pieces.push('candle');   // Dec 9: every altar needs its level's candles
    const r = R.buildAltar(st, pieces.map(id => ({ kind: D.items[id].kind, item: id })));
    log.push({ at: st.xp, built: L, ok: r.ok, pieces: pieces.map(id => D.items[id].name), problems: r.problems });
  };
  while (R.levelReady(st) && st.level < 3) build();
  for (const [deed, what] of order) {
    const r = R.award(st, deed);
    for (const k of ['io', 'kore']) for (const a of r.learned[k]) log.push({ at: st.xp, learned: `${NAME[k]}: ${D.abilities[a].name}` });
    // the thimble passes to Kore once Io has Eager Hands
    if (st.witches.io.learned.includes('eagerHands') && st.witches.io.worn.charm === 'silverThimble') { R.unequip(st, 'io', 'charm'); R.equip(st, 'kore', 'silverThimble'); log.push({ at: st.xp, note: 'the Silver Thimble passes to Kore' }); }
    while (R.levelReady(st) && st.level < 3) build();
  }
  const all = {}; for (const w of ['io', 'kore']) all[w] = Object.entries(D.abilities).filter(([id, a]) => a.learn && a.learn[w] != null && teacher[id] && lvOf(id) <= 3);
  const missing = {}; for (const w of ['io', 'kore']) missing[w] = all[w].filter(([id]) => !st.witches[w].learned.includes(id)).map(([id, a]) => `${a.name} (${Math.floor(st.witches[w].progress[id] || 0)} of ${a.learn[w]} XP${(R.learning(st, w).find(x => x.id === id) ? '' : ', its teacher is not on an altar or worn')})`);
  return { variant, xp: st.xp, level: st.level, flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
    learned: { io: st.witches.io.learned.map(a => D.abilities[a].name), kore: st.witches.kore.learned.map(a => D.abilities[a].name) },
    toLearn: { io: all.io.length, kore: all.kore.length }, missing, log };
}
out.playerA = simulate('A');
// what she can light with the flames of variant A: the most passives (cheapest first), and the dearest one with what is left
{ for (const w of ['io', 'kore']) { const have = out.playerA.flames[w];
    const mine = passives.filter(([id, a]) => lvOf(id) <= 3 && (a.innate ? D.witches[w].knows.includes(id) : a.learn && a.learn[w] != null)).map(([, a]) => ({ name: a.name, cost: a.cost })).sort((x, y) => x.cost - y.cost);
    // every way to light some of them within her flames: the most passives at once, and the most flames used
    const ways = []; for (let m = 1; m < 1 << mine.length; m++) { const set = mine.filter((_, k) => m & (1 << k)), used = set.reduce((t, p) => t + p.cost, 0); if (used <= have) ways.push({ set, used }); }
    ways.sort((a, b) => b.set.length - a.set.length || b.used - a.used); const most = ways[0].set, usedM = ways[0].used;
    const full = ways.filter(x => x.used === have).sort((a, b) => a.set.length - b.set.length).slice(0, 4);
    (out.lightWith = out.lightWith || {})[w] = { flames: have, allPassives: mine.reduce((t, p) => t + p.cost, 0), mostAtOnce: { list: most.map(p => `${p.name} ${p.cost}`), used: usedM },
      everyFlameUsed: full.map(x => ({ list: x.set.map(p => `${p.name} ${p.cost}`), used: x.used })), cannotLight: mine.filter(p => p.cost > have).map(p => p.name) }; } }
// level 4 waits for its land: the same player with 400 XP
{ const st = R.newGame(); for (const L of [1, 2, 3]) { st.xp = R.xpFor(L); st.held.lilacBlossom = 1; R.buildAltar(st, [{ kind: 'herb', item: 'lilacBlossom' }, ...Array(L).fill({ kind: 'candle', item: 'candle' })]); }
  st.xp = 400; out.level4 = { level: st.level, xp: st.xp, xpNeeded: R.xpFor(4), ready: R.levelReady(st), needsLand: R.nextLevel(st).needsLand }; }
fs.writeFileSync(path.join(HERE, 'results-balance.json'), JSON.stringify(out, null, 1) + '\n');
console.log('XP on this page', out.onThisPage);
for (const p of [out.playerA]) console.log(p.variant, 'level', p.level, 'xp', p.xp, 'flames', p.flames, 'learned', p.learned.io.length, '/', p.toLearn.io, 'Io;', p.learned.kore.length, '/', p.toLearn.kore, 'Kore', 'missing', JSON.stringify(p.missing));
console.log(JSON.stringify(out.lightWith)); console.log(JSON.stringify(out.level4)); console.log(JSON.stringify(out.flames)); console.log(out.spells.map(s => `${s.planLevel} ${s.name} ${JSON.stringify(s.xp)} ${s.taughtBy} [${s.how}] @ ${s.found}`).join('\n'));
