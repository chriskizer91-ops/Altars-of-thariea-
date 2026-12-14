// Frostcrown Peaks: writes docs/balance/frostcrown.md from the virtual play testers' numbers (playtest.mjs). Plain words first.
// (Mirrormere's playtest_report.mjs, read only, for Frostcrown's fights: the random ones and Gate 3's three in a row.)
const P = x => x == null ? '-' : Math.round(x * 100) + '%';
const R0 = x => x == null ? '-' : String(Math.round(x));
const R1 = x => x == null ? '-' : (Math.round(x * 10) / 10).toString();
const FN = { snarl1: '1 snarl', snarl2: '2 snarls', snarl3: '3 snarls', wraith: 'A rime wraith by the bridges', 'gate-easy': 'Gate 3, Easy', 'gate-medium': 'Gate 3, Medium', 'gate-hard': 'Gate 3, Hard', 'gate-crazy': 'Gate 3, Crazy' };
const SPELL = { starbolt: 'Starbolt', jestSparks: 'Jest Sparks', blade: 'Blade', brambleCradle: 'Bramble Cradle thorns', galeKnot: 'Gale Knot', undertow: 'Undertow', crescentBlades: 'Crescent Blades', crescentCut: 'Crescent Cut', lunara: "Lunara's Answer", sealedFate: 'Sealed Fate' };

export function report(o, TG) {
  const L = [], c = (f, k, t) => o.cells.find(x => x.fight === f && x.kit === k && x.tester === t);
  const kits = Object.keys(o.kits), testers = Object.keys(o.testers), fights = Object.keys(o.fights);
  const met = o.verdicts.filter(v => v.met).length, miss = o.verdicts.filter(v => !v.met);
  const gate = f => f.startsWith('gate');
  L.push('# Frostcrown Peaks: the fights, as the virtual play testers found them', '');
  L.push('To make this report again (about 2 minutes): `node tests/frostcrown/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/frostcrown/playtest.mjs --check`.', '');
  L.push(`Made ${o.made.slice(0, 16).replace('T', ' ')} UTC. ${o.cells.length} kinds of fight (each fight with the kits a player can have when she meets it, x ${testers.length} testers), ${o.n} fights each, each with its own luck, played in ${(o.ms / 1000).toFixed(0)} s through the same rules file the page uses (\`game/frostcrown/fight_core.js\`, Mirrormere's unchanged, with Frostcrown's additions \`game/frostcrown/frost_fight_core.js\` and the land's table \`game/frostcrown/frost_fights.json\`). **Targets: ${met} of ${o.verdicts.length} met.**`, '');
  // ---------------------------------------------------------------- plain words
  L.push('## In plain words', '');
  const easy = [], hard = [], luck = [];
  for (const f of fights) for (const k of o.fightKits[gate(f) ? 'gate' : 'random']) {
    const ca = c(f, k, 'cards'), cf = c(f, k, 'careful'), mm = c(f, k, 'masher');
    if (!gate(f) && mm && mm.won / mm.n > 0.99 && (mm.worstWon ?? 0) < 15) easy.push(`${FN[f]} at ${k}: even the Blade masher always wins and is at worst ${R0(mm.worstWon)}% down`);
    if (gate(f) && mm && mm.won / mm.n > 0.02) easy.push(`${FN[f]} at ${k}: the Blade masher wins ${P(mm.won / mm.n)}`);
    if (cf && cf.won / cf.n < 0.5 && !f.endsWith('crazy')) hard.push(`${FN[f]} at ${k}: even the careful player wins only ${P(cf.won / cf.n)}`);
    if (ca && ca.won > 0 && ca.won < ca.n && ca.won / ca.n > 0.15 && ca.won / ca.n < 0.85) luck.push(`${FN[f]} at ${k}: the card-follower, playing the same way every time, wins ${P(ca.won / ca.n)}: luck decides`);
  }
  L.push(`- **Too easy:** ${easy.length ? easy.join('; ') + '. (One snarl is meant to be a small fight: the witches\' bars fill first, so it often acts once or not at all; with the best kit they are meant to be easy.)' : 'none found.'}`);
  L.push(`- **Too hard:** ${hard.length ? hard.join('; ') + '.' : 'none found.'}`);
  L.push(`- **Decided by luck:** ${luck.length ? luck.join('; ') + '. (On Hard and Crazy that is the point: a mistake-free player wins more, a card-follower is at the mercy of when the Rime Orrery flings its icicles and Freezes.)' : 'none found: a player who plays the same way gets the same outcome almost every time.'}`);
  const sensible = {}; for (const x of o.cells) if (x.tester === 'cards' || x.tester === 'careful') for (const [id, k] of Object.entries(x.used || {})) sensible[id] = (sensible[id] || 0) + k;
  const menuIds = new Set((o.spells || []).map(r => r.id)), never = [...menuIds].filter(id => !sensible[id]).map(id => (o.spells.find(r => r.id === id) || {}).name);
  const better = [];
  for (const k of kits) for (const w of ['io', 'kore']) { const mine = (o.spells || []).filter(r => r.kit === k && r.who === w), own = mine.find(r => r.id === 'starbolt' || r.id === 'jestSparks'); for (const r of mine) if (own && r !== own && r.snarlFrost > own.snarlFrost && !['lunara', 'sealedFate'].includes(r.id)) better.push(`${w === 'io' ? 'Io' : 'Kore'}'s ${r.name} at ${k} (${r.snarlFrost} to a snarl against ${own.name}'s ${own.snarlFrost})`); }
  L.push(`- **Spells:** never cast by the card-follower or the careful player: ${never.length ? never.join(', ') : 'none'}. Better than her own bolt: ${better.length ? better.join('; ') : 'none'}. (Damage per cast, averaged over 100 casts, with that kit: the "What each spell does" table below. The great rituals are in her menu only at the gate. No foe on Frostcrown is weak or strong to an element.)`);
  // the gate's three stages
  const st = [];
  for (const f of fights.filter(gate)) for (const k of o.fightKits.gate) { const x = c(f, k, 'careful'), y = c(f, k, 'cards'); if (x && x.stages) st.push(`${FN[f]} at ${k}: the careful player gets past the first rime wraith ${x.stages[0].won}, the wraith of the crown ${x.stages[1].won}, the Rime Orrery ${x.stages[2].won} times of ${x.n}; the card-follower ${y.stages.map(s => s.won).join(', ')}`); }
  L.push(`- **Gate 3, stage by stage:** ${st.join('; ')}.`);
  if (miss.length) { L.push(`- **Targets missed (${miss.length}):**`); for (const v of miss) L.push(`  - ${v.words} ${FN[v.fight]}, ${v.kit}, ${o.testers[v.tester].name}: ${v.miss.join('; ')}.`); }
  L.push('');
  // ---------------------------------------------------------------- the measures
  L.push('## How it is measured', '');
  L.push('- **Won**: fights won out of the number played. Running away counts as not won and not lost. Gate 3 is won only if all three of its fights are; light is carried from one to the next, with a breath between (each witch gets ' + o.numbers.gate.between + '% of her light back).');
  L.push('- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").');
  L.push('- **Seconds**: the fight\'s own clock. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.');
  L.push('- **At its worst** (the targets use this): how far down the two witches\' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone.');
  L.push('- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows).');
  L.push('- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**/**greats**: per fight. **XP**: what a won fight gives.', '');
  // ---------------------------------------------------------------- the kits and testers
  L.push('## The kits (what she has when she meets the fight)', '');
  for (const [k, v] of Object.entries(o.kits)) {
    const h = v.holds;
    L.push(`- **${k}**: ${v.words}. Level ${h.level}, ${h.xp} XP. Altar: ${h.altar.length ? h.altar.join(', ') : 'nothing set'}${h.candles ? `, ${h.candles} candles` : ''}. Worn: Io ${h.worn.io.join(', ') || 'nothing'}; Kore ${h.worn.kore.join(', ') || 'nothing'}. Passives: Io ${(h.passives.io || []).join(', ') || 'none'}; Kore ${(h.passives.kore || []).join(', ') || 'none'}. Fight menu: Io ${h.menu.io.join(', ')}; Kore ${h.menu.kore.join(', ')}; great rituals (the gate only): Io ${h.greats.io.join(', ')}, Kore ${h.greats.kore.join(', ')}. Light: Io ${h.light.io}, Kore ${h.light.kore}; Guard: Io ${h.guard.io}, Kore ${h.guard.kore}; Magic: Io ${h.magic.io}, Kore ${h.magic.kore}.`);
  }
  L.push('', 'Random fights are played with A15 and F15; Gate 3 with R15 and F15 (the Rime Orrery comes down only once both witches know Ember-in-Hand).', '', '## The testers (tests/frostcrown/testers.js)', '');
  for (const [k, v] of Object.entries(o.testers)) L.push(`- **${v.name}** (\`${k}\`): ${v.words}`);
  L.push('', '## The foes (game/frostcrown/frost_fights.json)', '');
  const N = o.numbers, F = N.foes;
  const line = (k, f) => `${f.rule === 'parts' ? f.parts.map(p => `${p.name} ${p.curse} (takes ${p.how})`).join(', ') : `curse ${f.curse}`}, blow ${f.hit}${f.bites > 1 ? ` in ${f.bites} bites` : ''}${f.sweep ? `, sweep ${f.sweep} on both every ${f.sweepEvery} turns` : ''}${f.pullEvery ? `, the Freeze every ${f.pullEvery} turns` : ''}${f.threads ? `, ${f.threads} threads` : ''}, bar ${f.gauge} s${f.fits ? ` (in fits: ${f.fits[0]} to ${f.fits[1]} times as fast)` : ''}; Ward ${N.rules[k].ward}, Guard ${N.rules[k].guard}`;
  for (const [k, f] of Object.entries(F)) if (!k.startsWith('_')) L.push(`- **${f.name || N.rules[k].name}** (\`${k}\`): ${line(k, f)}.`);
  L.push('', '| Setting | Rime wraith | Rime wraith of the crown | The Rime Orrery |', '|---|---|---|---|');
  for (const s of ['easy', 'medium', 'hard', 'crazy']) { const g = N.gate.settings[s], d = (k, o2) => Object.entries(o2).map(([a, b]) => `${a} ${b}`).join(', '); L.push(`| ${s} | ${d('h', g.rimeWraith)} | ${d('o', g.rimeWraithCrown)} | ${d('m', g.rimeOrrery)} |`); }
  L.push('');
  // ---------------------------------------------------------------- targets
  L.push('## The targets (proposals: docs/balance/frostcrown-targets.json)', '');
  for (const t of TG.targets) { const vs = o.verdicts.filter(v => v.id === t.id), ok = vs.filter(v => v.met).length; L.push(`- ${ok === vs.length ? 'MET' : 'MISSED'} (${ok} of ${vs.length}): ${t.words}`); }
  L.push('');
  L.push('## What each spell does (one cast, average of 100, by kit)', '', '| Kit | Witch | Spell | Element | To a snarl | To a rime wraith | To the Rime Orrery (before its part\'s share) |', '|---|---|---|---|---|---|---|');
  for (const r of o.spells || []) L.push(`| ${r.kit} | ${r.who === 'io' ? 'Io' : 'Kore'} | ${r.name} | ${r.element || '-'} | ${r.snarlFrost} | ${r.rimeWraith} | ${r.rimeOrrery} |`);
  L.push('');
  // ---------------------------------------------------------------- tables
  for (const f of fights) {
    L.push(`## ${FN[f]}`, '');
    L.push('| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Fell | Heals | Guards | Greats | XP | Did the work |');
    L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const k of kits) for (const t of testers) {
      const x = c(f, k, t); if (!x) continue;
      const wk = Object.entries(x.work).slice(0, 3).map(([id, s]) => `${SPELL[id] || id} ${P(s)}`).join(', ');
      L.push(`| ${k} | ${o.testers[t].name} | ${x.won}/${x.n} | ${x.lost} | ${x.fled} | ${R1(x.turns)} | ${R1(x.taps)} | ${R0(x.seconds)} | ${x.worstWon == null ? '-' : R0(x.worstWon) + '%'} | ${R0(x.blows)}% | ${P(x.fell)} | ${R1(x.heals)} | ${R1(x.guards)} | ${R1(x.greats)} | ${R0(x.xp)} | ${wk} |`);
    }
    L.push('');
  }
  return L.join('\n') + '\n';
}
