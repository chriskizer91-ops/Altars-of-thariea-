// The Heartwood, step 3 (Dec 14, 2026): the state Io and Kore arrive in from Bogmire Fen, worked out (not guessed).
//   node tools/heartwood/arrive.mjs        writes game/heartwood/hw_arrive.json
//
// Made from Bogmire's tools/bogmire/arrive.mjs (read only, not changed). Bogmire's own arrival (game/bogmire/bog_arrive.json:
// Home Isle's shortest way and Mirrormere, replayed by Bogmire's tool) played on through everything Bogmire's steps 1 to 3
// hold, with no page, in Bogmire's own data (game/bogmire/bog_finds.json, bog_levels.json, bog_tables.json, read only) and
// the same rules its page uses (bundled here with Mirrormere's and Bogmire's tables alone, so its bar stops at level 7):
//   - every camp altar raised (7, lightAltar each; a camp altar's piece is given as it rises) and every place found (7,
//     findPlace each), every gear and altar piece taken (the drowned street's with Reedbreath, which they carry)
//   - at level 7 the altar set at the first camp altar with Bogmire's own test plan for level 7 (bog_finds.json testPlan)
//   - the Rite of the Rush-Lights (solveRite; Featherfoot to both for good; the rite's gift, bog_finds.json riteGives),
//     then the great altar on the dark heart lit (level 8, its candles as the game stands them for level 8)
// Not counted: Bogmire's creatures, Old Gulp and the Lantern Choir (its step 4): XP past the bar's stop is not kept.
// What they wear is what they arrived in Bogmire wearing (the new gear rides in the bag: what a player swaps is theirs).
// Run it again whenever Bogmire's data changes (Bogmire is still being built).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rulesInNode } from './rules_node.mjs';
import { REPO } from '../home-isle/growth_plugin.mjs';

const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export async function bogmireDone() {
  const { A, R } = await rulesInNode('hw-arrive', { bogOnly: true, spells: null });
  const BD = path.join(REPO, 'game', 'bogmire'), ARR = read(path.join(BD, 'bog_arrive.json')), FI = read(path.join(BD, 'bog_finds.json'));
  const st = A.load(JSON.parse(JSON.stringify(ARR.save))).st, log = [];
  const deed = (n, why) => { const r = A.gain(st, n); log.push({ what: n, why, xp: st.xp, level: st.level, kept: r.kept }); return r; };
  const camps = Array.from({ length: 7 }, (_, i) => 'bogmire-camp-' + (i + 1)), places = FI.places.list;
  for (let i = 0; i < Math.max(camps.length, places.length); i++) {
    if (camps[i]) { for (const f of FI.pieces.filter(f => f.at === camps[i])) st.held[f.item] = (st.held[f.item] || 0) + 1; deed('lightAltar', camps[i]); }
    if (places[i]) deed('findPlace', places[i].name);
  }
  for (const f of FI.gear) R.addGear(st, f.gear);
  for (const f of FI.pieces.filter(f => !f.at.startsWith('bogmire-camp'))) st.held[f.item] = (st.held[f.item] || 0) + 1;
  const plan = FI.testPlan['7'];
  if (plan && st.level >= 7) {
    st.plan.pieces = plan.pieces.filter(id => (st.held[id] || 0) > 0).slice(0, A.allows(st.level).pieces);
    const set7 = A.setPlan(st, plan.at); if (!set7.ok) throw new Error('level 7 plan: ' + set7.problems.join('; '));
    log.push({ what: 'set', at: plan.at, level: st.level });
  }
  // the Rite of the Rush-Lights (as bog_rite.js solve): the rite done, Featherfoot to both, its gift, the rite's XP
  st.rites = [...new Set([...(st.rites || []), 'rushlights'])];
  const spell = (R.D.abilities.featherfoot && 'featherfoot') || null;
  if (spell) for (const w of ['io', 'kore']) if (!st.witches[w].learned.includes(spell)) st.witches[w].learned.push(spell);
  for (const id of ((FI.riteGives || {}).rushlights || [])) if (R.D.items[id]) st.held[id] = (st.held[id] || 0) + 1;
  deed('solveRite', 'the Rite of the Rush-Lights');
  const lit = A.lightGreat(st, 'bogmire', { rites: st.rites });
  if (!lit.ok) throw new Error('great altar: ' + (lit.problems || (lit.set && lit.set.problems) || []).join('; '));
  log.push({ what: 'great lit', level: st.level, xp: st.xp });
  return { st, log, A, R };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { st, log, A, R } = await bogmireDone();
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
    _about: "The Heartwood, step 3 (Dec 14, 2026): the state Io and Kore arrive in, with nothing saved and nothing carried by Noi's ship. Made by tools/heartwood/arrive.mjs: Bogmire's own arrival (bog_arrive.json) played on through everything Bogmire's steps 1 to 3 hold (7 camp altars, 7 places, its 4 gear and 2 pieces, the altar set at level 7 with Bogmire's own test plan, the Rite of the Rush-Lights, its great altar lit for level 8), with no page and Bogmire's own rules (its bar stops at level 7 until its great altar is lit). Bogmire's creatures, Old Gulp and the Lantern Choir (its step 4) are not counted. They wear what they arrived in Bogmire wearing. 'save' is that game in the shape every land saves it (game/shared/altar_rules.js save()); the page loads it with load(). 'log' is every step and the XP after it. Do not edit by hand: run the tool again (and again whenever Bogmire's data changes).",
    from: { bogArrive: 'game/bogmire/bog_arrive.json', bogFinds: 'game/bogmire/bog_finds.json' },
    summary, log,
    save: A.save(st),
  };
  fs.writeFileSync(path.join(REPO, 'game', 'heartwood', 'hw_arrive.json'), JSON.stringify(file, null, 1) + '\n');
  console.log(JSON.stringify(summary, null, 1));
}
