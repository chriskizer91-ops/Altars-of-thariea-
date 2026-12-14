// Bogmire Fen, step 3 (Dec 14, 2026): the state Io and Kore arrive in from Mirrormere, worked out (not guessed).
//   node tools/bogmire/arrive.mjs        writes game/bogmire/bog_arrive.json
//
// Mirrormere's own arrival (game/mirrormere/mere_arrive.json: Home Isle's shortest way, replayed) played on through
// everything Mirrormere's steps 1 to 3 hold, with no page, in Mirrormere's own data (game/mirrormere/mere_finds.json,
// mere_levels.json, mere_tables.json, read only) and the same rules its page uses (bundled here as Mirrormere's page
// bundles them: tools/bogmire/rules_node.mjs with Mirrormere's tables alone, so its bar stops at level 5 as there):
//   - every camp altar raised (7, lightAltar each; the Pearls wait on the first) and every place found (8, findPlace
//     each: the seven above the water first, the drowned village after Reedbreath), every gear and altar piece taken
//   - at level 5 the altar set at the first camp altar with Mirrormere's own test plan for level 5 (mere_finds.json
//     testPlan: the arriving six and the Pearls), the candles as the game stands them (candleAuto 5)
//   - the Rite of the Still Mere (solveRite; Reedbreath to both for good), then the great altar lit (level 6, its
//     candles as the game stands them for level 6), then out by the eased rim
// Not counted: Mirrormere's creatures and the False Moon (its step 4); they would add XP that teaches but no level (the
// bar stops at level 5 until the great altar is lit, and XP past the stop is not kept). What they wear is what they
// arrived on Mirrormere wearing (the new gear rides in the bag: what a player swaps is the player's).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rulesInNode } from './rules_node.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export async function mirrormereDone() {
  const { A, R } = await rulesInNode('bog-arrive', { mereOnly: true });
  const MD = path.join(REPO, 'game', 'mirrormere'), ARR = read(path.join(MD, 'mere_arrive.json')), FI = read(path.join(MD, 'mere_finds.json'));
  const st = A.load(JSON.parse(JSON.stringify(ARR.save))).st, log = [];
  const deed = (n, why) => { const r = A.gain(st, n); log.push({ what: n, why, xp: st.xp, level: st.level, kept: r.kept }); return r; };
  const camps = Array.from({ length: 7 }, (_, i) => 'mirrormere-camp-' + (i + 1));
  const above = FI.places.list.filter(p => !p.under), under = FI.places.list.filter(p => p.under);
  // the camp altars and the places above the water, one of each in turn (a camp altar's piece is given as it rises)
  for (let i = 0; i < Math.max(camps.length, above.length); i++) {
    if (camps[i]) { for (const f of FI.pieces.filter(f => f.at === camps[i])) st.held[f.item] = (st.held[f.item] || 0) + 1; deed('lightAltar', camps[i]); }
    if (above[i]) deed('findPlace', above[i].name);
  }
  // the gear and the pieces lying out in the lake's places (the two under the water are taken after Reedbreath, below)
  for (const f of FI.gear) R.addGear(st, f.gear);
  for (const f of FI.pieces.filter(f => !f.at.startsWith('mirrormere-camp') && !f.under)) st.held[f.item] = (st.held[f.item] || 0) + 1;
  // level 5: the altar set at the first camp altar with Mirrormere's own test plan
  const plan = FI.testPlan['5'];
  st.plan.pieces = plan.pieces.slice(0, A.allows(st.level).pieces);
  const set5 = A.setPlan(st, plan.at); if (!set5.ok) throw new Error('level 5 plan: ' + set5.problems.join('; '));
  log.push({ what: 'set', at: plan.at, level: st.level });
  // the Rite of the Still Mere (as mere_rite.js solve): the rite done, Reedbreath to both, the rite's XP
  st.rites = [...new Set([...(st.rites || []), 'stillmere'])];
  for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes('reedbreath')) st.witches[w].learned.push('reedbreath');
  deed('solveRite', 'the Rite of the Still Mere');
  // under the water with Reedbreath: the drowned village, and the two pieces lying under
  for (const p of under) deed('findPlace', p.name);
  for (const f of FI.pieces.filter(f => f.under)) st.held[f.item] = (st.held[f.item] || 0) + 1;
  // the great altar on the drowned island: level 6
  const lit = A.lightGreat(st, 'mirrormere', { rites: st.rites, wraith: true });
  if (!lit.ok) throw new Error('great altar: ' + (lit.problems || []).join('; '));
  log.push({ what: 'great lit', level: st.level, xp: st.xp });
  return { st, log, A, R };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { st, log, A, R } = await mirrormereDone();
  const D = R.D, al = A.setAltar(st), nm = id => (D.items[id] || D.gear[id] || D.abilities[id] || {}).name || id;
  const summary = {
    level: st.level, xp: st.xp, greatLit: st.great, rites: st.rites,
    altarSet: al ? { at: al.at, level: al.level, pieces: al.pieces.filter(p => !A.isCandle(p.item)).map(p => nm(p.item)), candles: al.pieces.filter(p => A.isCandle(p.item)).map(p => `${nm(p.item)} (${A.count(p.item)}) at spot ${p.spot}`) } : null,
    carried: Object.entries(st.held).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    gearCarried: Object.entries(st.bag || {}).filter(([, n]) => n > 0).map(([id, n]) => nm(id) + (n > 1 ? ' x' + n : '')),
    worn: { io: Object.values(st.witches.io.worn).filter(Boolean).map(nm), kore: Object.values(st.witches.kore.worn).filter(Boolean).map(nm) },
    hersForGood: { io: st.witches.io.learned.map(nm), kore: st.witches.kore.learned.map(nm) },
    flames: { io: R.stats(st, 'io').flames, kore: R.stats(st, 'kore').flames },
    light: { io: R.stats(st, 'io').light, kore: R.stats(st, 'kore').light },
    steps: log.length,
  };
  const file = {
    _about: "Bogmire Fen, step 3 (Dec 14, 2026): the state Io and Kore arrive in, with nothing saved and nothing carried by Noi's ship. Made by tools/bogmire/arrive.mjs: Mirrormere's own arrival (mere_arrive.json) played on through everything Mirrormere's steps 1 to 3 hold (7 camp altars, 8 places, its 3 gear and 4 pieces, the Rite of the Still Mere, the altar set at level 5 with Mirrormere's own test plan, its great altar lit for level 6), with no page and Mirrormere's own rules (its bar stops at level 5 until its great altar is lit). Mirrormere's creatures and the False Moon (its step 4) are not counted. They wear what they arrived on Mirrormere wearing. 'save' is that game in the shape every land saves it (game/shared/altar_rules.js save()); the page loads it with load(). 'log' is every step and the XP after it. Do not edit by hand: run the tool again.",
    summary, log,
    save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'bogmire', 'bog_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify(summary, null, 1));
}
