// Home Isle, step 3 (step 3b: the one altar): the balance table for the coordinator, worked out by the rules themselves (no page). Run:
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
const require = createRequire(import.meta.url);
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
fs.writeFileSync(path.join(WORK, 'gen', 'rules-3b-balance-entry.js'), `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
const out0 = path.join(WORK, 'gen', 'rules-balance.mjs');
await esbuild.build({ entryPoints: [path.join(WORK, 'gen', 'rules-3b-balance-entry.js')], bundle: true, format: 'esm', platform: 'node', outfile: out0, plugins: [eaPath, growthPlugin(EA)], logLevel: 'warning' });
const { A, R } = await import(out0 + '?' + Date.now());
const FINDS = JSON.parse(fs.readFileSync(path.join(REPO, 'game', 'home-isle', 'finds.json'), 'utf8'));
const D = R.D, NAME = { io: 'Io', kore: 'Kore' };
const out = {};

// ---------------------------------------------------------------- 1. every source of XP on the island
const PLACES = ['Moonstair', 'Windneedle', 'Sky Garden', 'Elderhollow', 'Thimble Cottage', 'Wellstair', 'Starfall Observatory', 'Veilfall', 'Lantern Mesa'];
const LITTLE = ['Moon Circle', 'Rootcradle', 'Hollow Stump', 'Glowcap', 'Thornroot', 'Borrowed Flame', 'Briar Bell', 'Glasswater', "Weaver's", 'Star Orrery', 'Alderroot'];
out.sources = [
  { what: 'Reaching a landmark the first time (Eleven Altars: findPlace)', each: D.xp.findPlace, count: PLACES.length, total: D.xp.findPlace * PLACES.length, list: PLACES.join(', ') },
  { what: 'Kindling a shrine (Eleven Altars: lightAltar, its little altars)', each: D.xp.lightAltar, count: LITTLE.length, total: D.xp.lightAltar * LITTLE.length, list: LITTLE.join(', ') },
  { what: 'Solving a rite, on six of the shrines (Eleven Altars: solveRite; stage B)', each: D.xp.solveRite, count: 6, total: D.xp.solveRite * 6, list: 'Borrowed Flame, Briar Bell, Glasswater, Weaver\'s, Star Orrery, Alderroot' },
];
out.onThisPage = out.sources.reduce((s, r) => s + r.total, 0);
out.notOnThisPage = [
  { what: 'The Islet (a landmark in Eleven Altars, with its ring of stones)', each: D.xp.findPlace, count: 1, total: D.xp.findPlace, why: 'its ring of stones was not placed in step 2, so its line ("A ring of stones on the Islet") would not be true' },
  { what: 'The Hidden Library', each: 0, count: 1, total: 0, why: 'Eleven Altars gives it its own line and no XP; the Veilfall in front of it gives the XP' },
  { what: 'Calming a beast, cutting a thread, banishing an entity (calmBeast 10, cutThread 4, cutEntity 40)', each: null, count: null, total: null, why: 'creatures are step 4; Eleven Altars says its home valley holds about 800 XP in all' },
];

// ---------------------------------------------------------------- 2. levels (step 3b: a bar each; the one altar)
out.levels = [1, 2, 3, 4].map(L => ({ level: L, xpToReach: A.xpFor(L), bar: (D.levels.bars || {})[L] || null, pieces: A.allows(L).pieces, candles: A.allows(L).candles, flames: D.witches.io.flames + A.allows(L).candles * D.pieces.candle.gives.flames, how: L === 4 ? 'the great altar lit' : L === 1 ? 'the start' : 'its bar' }));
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

// ---------------------------------------------------------------- 4. flames: the one altar's candles, against what the passives cost
const passives = Object.entries(D.abilities).filter(([, a]) => a.kind === 'passive');
const lvOf = id => { const a = D.abilities[id]; if (a.innate) return 0; const p = planLevel[a.name]; return p === 'from the start' ? 0 : +p || 99; };
out.flames = [1, 2, 3, 4].map(L => {
  const most = D.witches.io.flames + A.allows(L).candles * D.pieces.candle.gives.flames;
  const cost = w => passives.filter(([id, a]) => lvOf(id) <= Math.min(3, L) && (a.innate ? D.witches[w].knows.includes(id) : a.learn && a.learn[w] != null)).reduce((s, [, a]) => s + a.cost, 0);
  return { level: L, flames: most, passivesSoFarIo: cost('io'), passivesSoFarKore: cost('kore'), list: passives.filter(([id]) => lvOf(id) <= Math.min(3, L)).map(([id, a]) => `${a.name} ${a.cost}`).join(', ') };
});

// ---------------------------------------------------------------- 5. a player who does everything (no distances: the order below)
// The standard player of pace_policy.js, given the places in one fixed order (pace.py gives the same player the island's
// real distances).
{ const { pacePath } = require(path.join(HERE, 'pace_policy.js'));
  const stops = [], at0 = { x: 0, z: 0, y: 0 }, add = (kind, name, extra = {}) => stops.push({ kind, name, x: 0, z: 0, y: 0, ...extra });
  const camp = id => add('camp', 'camp altar ' + id.slice(-1), { id, waiting: FINDS.pieces.filter(f => f.at === id).map(f => f.item) });
  camp('home-lesser-1'); add('shrine', 'Moon Circle'); add('landmark', 'Moonstair'); add('shrine', 'Rootcradle'); camp('home-lesser-6'); add('landmark', 'Thimble Cottage'); add('find', 'Potion bottle', { id: 'potionBottle' });
  add('find', "Rabbit's Tooth", { id: 'rabbitTooth', gear: true }); add('shrine', 'Hollow Stump'); camp('home-lesser-7'); add('landmark', 'Lantern Mesa'); add('find', 'Leather Bracers', { id: 'leatherBracers', gear: true });
  add('shrine', 'Thornroot'); add('find', 'Briar Sickle', { id: 'briarSickle', gear: true }); camp('home-lesser-5'); add('landmark', 'Starfall Observatory'); add('find', 'Brass crescents', { id: 'brassCrescents' });
  add('landmark', 'Elderhollow'); add('find', 'Silver Thimble', { id: 'silverThimble', gear: true }); add('shrine', 'Glowcap'); camp('home-lesser-4'); add('landmark', 'Wellstair'); add('find', 'Bowl of moonstones', { id: 'bowlOfMoonstones' });
  add('landmark', 'Veilfall'); add('find', 'Galaxy jar', { id: 'galaxyJar' }); camp('home-lesser-3'); add('rite', 'Borrowed Flame', { rite: 'votive' }); add('rite', 'Briar Bell', { rite: 'bell' }); camp('home-lesser-8'); add('rite', 'Glasswater', { rite: 'basin' });
  add('landmark', 'Windneedle'); add('rite', "Weaver's", { rite: 'loom' }); add('rite', 'Star Orrery', { rite: 'orrery' }); add('landmark', 'Sky Garden'); add('rite', 'Alderroot', { rite: 'graft' }); camp('home-lesser-2');
  add('great', 'the great altar'); add('exit', 'out');
  const r = pacePath(A, R, stops, at0, { secs: { speed: 1e9 }, everything: true, riteGives: FINDS.riteGives });
  out.playerA = { rows: r.rows.map(x => ({ n: x.n, name: x.name, xp: x.xp, level: x.level, did: x.did, set: x.set, altar: x.altar, candles: x.candles, flames: x.flames })), sets: r.sets, left: r.left,
    end: (() => { const L = r.rows[r.rows.length - 1]; return { level: L.level, xp: L.xp, flames: L.flames, hers: L.hers }; })() };
}
fs.writeFileSync(path.join(HERE, 'results-balance.json'), JSON.stringify(out, null, 1) + '\n');
console.log('XP on this page', out.onThisPage, '; levels', JSON.stringify(out.levels.map(l => [l.level, l.xpToReach, l.flames])));
console.log('the standard player, in one fixed order:', out.playerA.sets, 'sets; ends', JSON.stringify(out.playerA.end), 'not reached', out.playerA.left.join(', '));
