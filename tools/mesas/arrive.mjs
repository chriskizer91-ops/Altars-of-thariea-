// The Red Mesas, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing is carried (the page opened on its
// own, not from the Glass-ward journey), written from the level plan as the brief allows ("a baked arrival save ... it can
// be written by hand from the level plan: the right level, the gear and spells of the lands before").
//   node tools/mesas/arrive.mjs        writes game/mesas/mesas_arrive.json
//
// It starts from the state a player leaves Home Isle in (game/mirrormere/mere_arrive.json, Home Isle's own pace model,
// read only) and adds what Mirrormere gives (its four altar pieces, its four pieces of gear, every spell its pieces and
// gear teach, Reedbreath from the Rite of the Still Mere, its great altar lit). The lands between Mirrormere and the Red
// Mesas (Bogmire Fen to Frostcrown) are not built into this page yet: their great altars are marked lit (so the journey
// reads as finished), but their pieces, gear and spells cannot be carried (this page's tables do not know them; the
// shared load() would drop them). Level 16 (given by Frostcrown's great altar), the bar at its start, the altar set at
// level 16 with the candles the game stands for you (mesas_levels.json candleAuto) and every carried piece that fits.
// Rules: the page's own (tools/mesas/rules_plugin.mjs). Nothing else is changed.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { mesasPlugin } from './rules_plugin.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/mesas/gen'; fs.mkdirSync(TMP, { recursive: true });
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const entry = path.join(TMP, 'arrive-entry.js'), out = path.join(TMP, 'arrive-rules.mjs');
fs.writeFileSync(entry, `export * as A from '${path.join(REPO, 'game', 'shared', 'altar_rules.js')}';\nexport * as R from 'ea/rules/index.js';\n`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, plugins: [eaPath, ...mesasPlugin(EA)], logLevel: 'warning' });
const { A, R } = await import(out + '?' + Date.now());
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const MERE = read(path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json')), MT = read(path.join(REPO, 'game', 'mirrormere', 'mere_tables.json'));
export const BETWEEN = ['bogmire', 'heartwood', 'northwood', 'harvest', 'stormwall', 'frostcrown'];

export function arriving() {
  const D = R.D, st = A.load(JSON.parse(JSON.stringify(MERE.save))).st;
  for (const id of Object.keys(MT.items)) st.held[id] = Math.max(1, st.held[id] || 0);
  // the Heron-Bill Knife and the Pearl-Shell Bangle are woven into the Tide Crescent (Mirrormere's recipe): not carried as well
  for (const id of Object.keys(MT.gear)) if (!Object.values(MT.recipes || {}).some(r => r.a === id || r.b === id)) R.addGear(st, id);
  // every spell Mirrormere's pieces and gear teach, hers for good where she can learn it; Reedbreath from its rite
  const taught = new Set([...Object.values(MT.items).flatMap(i => i.teaches || []), ...Object.values(MT.gear).flatMap(g => g.abilities || [])]);
  for (const w of R.WHO) { const W = st.witches[w];
    for (const a of taught) if (D.abilities[a] && D.abilities[a].learn && D.abilities[a].learn[w] != null && !W.learned.includes(a)) { W.learned.push(a); delete W.progress[a]; }
    if (!W.learned.includes('reedbreath')) W.learned.push('reedbreath'); }
  if (!st.rites.includes('stillmere')) st.rites.push('stillmere');
  st.great = { ...st.great, mirrormere: true }; for (const g of BETWEEN) st.great[g] = true;
  // what Io wears: the best Mirrormere gave her (the Tide Crescent, the Reed Necklace); Kore keeps the Briar Sickle
  R.equip(st, 'io', 'tideCrescent'); R.equip(st, 'io', 'reedNecklace');
  st.level = 16; st.xp = A.xpFor(16);
  // the altar at level 16: every carried piece that fits (18 places), finer and teaching pieces first; the candles the game stands
  const held = Object.keys(st.held).filter(id => st.held[id] > 0 && !A.isCandle(id));
  const rank = id => (D.pieces[D.items[id].kind].fine ? 2 : 0) + ((D.items[id].teaches || []).length ? 1 : 0);
  st.plan.pieces = held.sort((a, b) => rank(b) - rank(a)).slice(0, A.allows(16).pieces);
  st.plan.candles = []; A.fillCandles(st, true);
  const set = A.setPlan(st, 'frostcrown');
  if (!set.ok) throw new Error('the arriving altar does not check: ' + set.problems.join(' '));
  return st;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const st = arriving(), D = R.D, nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id, al = A.setAltar(st);
  const summary = {
    level: st.level, xp: st.xp, greatLit: st.great, rites: st.rites,
    altarSet: { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) },
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id]) => nm(id)),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
    light: { io: R.stats(st, 'io').light, kore: R.stats(st, 'kore').light },
  };
  const file = {
    _about: "The Red Mesas, step 3 (Dec 14, 2026): the state Io and Kore arrive in when nothing is carried. Made by tools/mesas/arrive.mjs from Mirrormere's arriving state (Home Isle's shortest way) plus everything Mirrormere gives; the lands between (Bogmire Fen to Frostcrown) are marked done but carry nothing yet (not built into this page). Level 16, the bar at its start. 'save' is in the shape game/shared/altar_rules.js save() writes; the page loads it with load(). Do not edit by hand: run the tool again.",
    summary, save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'mesas', 'mesas_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify(summary, null, 1));
}
