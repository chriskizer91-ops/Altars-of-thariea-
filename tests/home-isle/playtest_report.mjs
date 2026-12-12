// Home Isle: writes docs/balance/home-isle.md from the virtual play testers' numbers (playtest.mjs). Plain words first.
const P = x => x == null ? '-' : Math.round(x * 100) + '%';
const R0 = x => x == null ? '-' : String(Math.round(x));
const R1 = x => x == null ? '-' : (Math.round(x * 10) / 10).toString();
const FN = { snarl1: '1 snarl', snarl2: '2 snarls', snarl3: '3 snarls', wraith: 'Blight Wraith', 'wraith-easy': 'Blight Wraith, Easy', 'wraith-medium': 'Blight Wraith, Medium', 'wraith-hard': 'Blight Wraith, Hard', 'wraith-crazy': 'Blight Wraith, Crazy' };
const SPELL = { starbolt: 'Starbolt', jestSparks: 'Jest Sparks', blade: 'Blade (glance or strike)', 'blade (a thread cut)': 'Blade (a thread cut)', brambleCradle: 'Bramble Cradle thorns', emberleaf: 'Emberleaf', tidewhisper: 'Tidewhisper', rootsnare: 'Rootsnare', galeKnot: 'Gale Knot' };

export function report(o, changes, TG) {
  const L = [], c = (f, k, t) => o.cells.find(x => x.fight === f && x.kit === k && x.tester === t);
  const kits = Object.keys(o.kits), testers = Object.keys(o.testers), fights = Object.keys(o.fights);
  const met = o.verdicts.filter(v => v.met).length, miss = o.verdicts.filter(v => !v.met);
  L.push('# Home Isle: the fights, as the virtual play testers found them', '');
  L.push('To make this report again (about 10 seconds): `node tests/home-isle/playtest.mjs`. The same, as a test that fails when a fight leaves its targets: `node tests/home-isle/playtest.mjs --check`.', '');
  L.push(`Made ${o.made.slice(0, 16).replace('T', ' ')} UTC. ${o.cells.length} kinds of fight (${fights.length} fights x ${kits.length} kits x ${testers.length} testers), ${o.n} fights each, each with its own luck, played in ${(o.ms / 1000).toFixed(0)} s through the same rules file the page uses (\`game/home-isle/fight_rules.js\`). **Targets: ${met} of ${o.verdicts.length} met.**`, '');
  // ---------------------------------------------------------------- plain words
  L.push('## In plain words', '');
  const easy = [], hard = [], luck = [];
  for (const f of fights) for (const k of kits) {
    const ca = c(f, k, 'cards'), cf = c(f, k, 'careful'), mm = c(f, k, 'masher'), rnd = c(f, k, 'random');
    if (!f.startsWith('wraith') && ca && mm && mm.won / mm.n > 0.99 && (mm.worstWon ?? 0) < 15) easy.push(`${FN[f]} at ${k}: even the Blade masher always wins and is at worst ${R0(mm.worstWon)}% down`);
    if (f.startsWith('wraith') && mm && mm.won / mm.n > 0.5 && (k === 'L3' || k === 'L3best')) easy.push(`the wraith at ${k}: the Blade masher wins ${P(mm.won / mm.n)}`);
    if (cf && cf.won / cf.n < 0.5 && !(f.startsWith('wraith') && (k === 'L1' || k === 'L2' || f.endsWith('crazy')))) hard.push(`${FN[f]} at ${k}: even the careful player wins only ${P(cf.won / cf.n)}`);
    if (f.startsWith('wraith') && !f.endsWith('crazy') && (k === 'L1' || k === 'L2') && cf && cf.won / cf.n < 0.5) hard.push(`the wraith at ${k} (before the shortest way reaches it): the careful player wins only ${P(cf.won / cf.n)}`);
    if (ca && ca.won > 0 && ca.won < ca.n && ca.won / ca.n > 0.15 && ca.won / ca.n < 0.85) luck.push(`${FN[f]} at ${k}: the card-follower, playing the same way every time, wins ${P(ca.won / ca.n)}: luck decides`);
  }
  // pointless: a spell on her menu that no sensible tester ever wants, or that does almost none of the work
  const work = {}, n = {};
  for (const x of o.cells) if (['careful', 'cards', 'random'].includes(x.tester)) for (const [id, s] of Object.entries(x.work)) { work[id] = (work[id] || 0) + s; n[id] = (n[id] || 0) + 1; }
  const menus = new Set(); for (const k of kits) for (const w of ['io', 'kore']) for (const m of o.kits[k].holds.menu[w]) menus.add(m);
  L.push(`- **Too easy:** ${easy.length ? easy.join('; ') + '. (One snarl is meant to be a small fight: the witches\' bars fill first, so it often acts once or not at all. Two snarls get easy at level 3 because Kore\'s Briar Sickle and the altar\'s strength arrive.)' : 'none found.'}`);
  L.push(`- **Too hard:** ${hard.length ? hard.join('; ') + '.' : 'none found.'}`);
  L.push(`- **Decided by luck:** ${luck.length ? luck.join('; ') + '.' : 'none found: a player who plays the same way gets the same outcome almost every time.'}`);
  // pointless: never the best spell she has against a foe here, and never cast by the card-follower or the careful player
  const sensible = {}; for (const x of o.cells) if (x.tester === 'cards' || x.tester === 'careful') for (const [id, k] of Object.entries(x.used || {})) sensible[id] = (sensible[id] || 0) + k;
  const weak = [];
  for (const k of kits) for (const w of ['io', 'kore']) {
    const mine = (o.spells || []).filter(r => r.kit === k && r.who === w); if (!mine.length) continue;
    const best = { snarl: Math.max(...mine.map(r => r.snarl)), wraith: Math.max(...mine.map(r => r.wraith)) };
    const top = mine.find(r => r.snarl === best.snarl);
    for (const r of mine) if (r.snarl < best.snarl && r.wraith < best.wraith) weak.push(`${w === 'io' ? 'Io' : 'Kore'}'s ${r.name} at ${k} (${r.snarl} to a snarl, ${r.wraith} to the wraith, against her ${top.name}'s ${top.snarl} and ${top.wraith})`);
  }
  const better = [];
  for (const k of kits) for (const w of ['io', 'kore']) { const mine = (o.spells || []).filter(r => r.kit === k && r.who === w), own = mine.find(r => r.id === 'starbolt' || r.id === 'jestSparks'); for (const r of mine) if (own && r !== own && r.snarl > own.snarl) better.push(`${w === 'io' ? 'Io' : 'Kore'}'s ${r.name} at ${k} (${r.snarl} to a snarl against ${own.name}'s ${own.snarl})`); }
  const menuIds = new Set((o.spells || []).map(r => r.id)), never = [...menuIds].filter(id => !sensible[id]).map(id => (o.spells.find(r => r.id === id) || {}).name);
  L.push(`- **Pointless spells:** never the best choice in a fight here, whatever the foe: ${weak.length ? weak.join('; ') : 'none'}. Never cast by the card-follower or the careful player: ${never.length ? never.join(', ') : 'none'}. Better than her own bolt: ${better.length ? better.join('; ') : 'none'}. (Damage per cast, averaged over 200 casts, with that kit: the "What each spell does" table below. No foe on Home Isle is weak or strong to an element.)`);
  if (miss.length) { L.push(`- **Targets missed (${miss.length}):**`); for (const v of miss) L.push(`  - ${v.words} ${FN[v.fight]}, ${v.kit}, ${o.testers[v.tester].name}: ${v.miss.join('; ')}.`); }
  L.push('');
  // ---------------------------------------------------------------- the measures
  L.push('## How it is measured', '');
  L.push('- **Won**: fights won out of the number played. Running away counts as not won and not lost.');
  L.push('- **Turns**: her turns (each is one menu); **taps**: buttons tapped (a turn is one tap, two when the menu asks "at which?").');
  L.push('- **Seconds**: the fight\'s own clock, from the night opening to the last blow. Her time choosing is not counted (the bars stop while she chooses): a first-time player adds about 2 s a turn.');
  L.push('- **At its worst** (the targets use this): how far down the two witches\' light was together at the lowest point of a fight they won; 0% = untouched, 100% = both gone. A heal gives light back, so it is the closest they came to losing.');
  L.push('- **Blows taken**: every blow added up, over the two lights together (can pass 100% when she heals between blows). Io\'s and Kore\'s own losses are shown too.');
  L.push('- **Fell**: fights in which a witch was overwhelmed. **Heals**/**guards**: per fight (guards: Bramble Cradle, Mirage). **XP**: what the fight gives when won (8 a snarl, 40 the wraith).', '');
  // ---------------------------------------------------------------- the kits and testers
  L.push('## The kits (what she has when she meets the fight)', '');
  for (const [k, v] of Object.entries(o.kits)) {
    const h = v.holds;
    L.push(`- **${k}**: ${v.words}${v.minute ? ` (minute ${v.minute} of the pace model)` : ''}. Level ${h.level}, ${h.xp} XP. Altar: ${h.altar.length ? h.altar.join(', ') : 'nothing set'}${h.candles ? `, ${h.candles} candle${h.candles > 1 ? 's' : ''}` : ''}. Worn: Io ${h.worn.io.join(', ') || 'nothing'}; Kore ${h.worn.kore.join(', ') || 'nothing'}. Fight menu: Io ${h.menu.io.join(', ')}; Kore ${h.menu.kore.join(', ')}. Light: Io ${h.light.io}, Kore ${h.light.kore}; Guard: Io ${h.guard.io}, Kore ${h.guard.kore}.`);
  }
  L.push('', '## The testers (tests/home-isle/testers.js)', '');
  for (const [k, v] of Object.entries(o.testers)) L.push(`- **${v.name}** (\`${k}\`): ${v.words}`);
  L.push('', `The foes: snarl ${o.numbers.snarl.curse} curse, blow ${o.numbers.snarl.hit}, bar ${o.numbers.gauge.snarl} s; Blight Wraith ${o.numbers.wraith.curse} curse in ${o.numbers.wraith.threads} threads, blow ${o.numbers.wraith.hit}, sweep ${o.numbers.wraith.sweep} every ${o.numbers.wraith.sweepEvery}rd turn, bar ${o.numbers.gauge.wraith} s (up to ${Math.round(o.numbers.wraith.rage * 100)}% faster as it weakens).`, '');
  // ---------------------------------------------------------------- targets
  L.push('## The targets (proposals: docs/balance/home-isle-targets.json)', '');
  for (const t of TG.targets) { const vs = o.verdicts.filter(v => v.id === t.id), ok = vs.filter(v => v.met).length; L.push(`- ${ok === vs.length ? 'MET' : 'MISSED'} (${ok} of ${vs.length}): ${t.words}`); }
  L.push('');
  // ---------------------------------------------------------------- changes
  L.push('## What I changed to meet the targets', '');
  if (!changes.changes.length) L.push('- Nothing yet.');
  for (const ch of changes.changes) L.push(`- \`${ch.where}\` ${ch.what}: ${ch.old} -> ${ch.new}. ${ch.why}`);
  L.push('');
  L.push('## What each spell does (one cast, average of 200, by kit)', '', '| Kit | Witch | Spell | Element | To a snarl | To the wraith |', '|---|---|---|---|---|---|');
  for (const r of o.spells || []) L.push(`| ${r.kit} | ${r.who === 'io' ? 'Io' : 'Kore'} | ${r.name} | ${r.element || '-'} | ${r.snarl} | ${r.wraith} |`);
  L.push('');
  // ---------------------------------------------------------------- tables
  for (const f of fights) {
    L.push(`## ${FN[f]}`, '');
    L.push('| Kit | Tester | Won | Lost | Fled | Turns | Taps | Seconds | At its worst (won) | Blows taken | Io lost | Kore lost | Fell | Heals | Guards | XP | Did the work |');
    L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const k of kits) for (const t of testers) {
      const x = c(f, k, t); if (!x) continue;
      const wk = Object.entries(x.work).slice(0, 3).map(([id, s]) => `${SPELL[id] || id} ${P(s)}`).join(', ');
      L.push(`| ${k} | ${o.testers[t].name} | ${x.won}/${x.n} | ${x.lost} | ${x.fled} | ${R1(x.turns)} | ${R1(x.taps)} | ${R0(x.seconds)} | ${x.worstWon == null ? '-' : R0(x.worstWon) + '%'} | ${R0(x.blows)}% | ${R0(x.lostIo)}% | ${R0(x.lostKore)}% | ${P(x.fell)} | ${R1(x.heals)} | ${R1(x.guards)} | ${R0(x.xp)} | ${wk} |`);
    }
    L.push('');
  }
  return L.join('\n') + '\n';
}
function shareOf(o, ids) { let a = 0, b = 0; for (const x of o.cells) if (x.tester === 'random') { for (const [id, s] of Object.entries(x.work)) { b += s; if (ids.includes(id)) a += s; } } return b ? Math.round(a / b * 100) + '%' : '-'; }
