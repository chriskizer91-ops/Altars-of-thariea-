// Home Isle, step 3 (Dec 9, 2026): the changes made to copies of Eleven Altars' growth files while bundling (build.mjs),
// so its tested rules and its Gear screen work with this game's decisions. Each change must be found exactly once, or the
// build stops and says which. Each adds the word "Altars:" to the text it changes. Eleven Altars' clone is never written.
//
// Keyed by the file's path under Eleven Altars' game/src/. What each does, in plain words:
//   rules/data.js     also reads this game's named altar pieces (items.json), and checks them
//   rules/state.js    the witches' first gear comes from the data (no hats any more); the game starts at the data's level
//                     (0: level 1's altar is the first one built) and with the data's altar pieces carried ('held');
//                     a named piece standing on a built altar teaches, the same as worn gear does
//   rules/growth.js   building an altar needs the named pieces to be carried, and uses them up; (Dec 9) a level's altar
//                     needs its own candles (level L: L), set apart from the pieces; a level's altar needs a named piece of its own land on it
//   gear/logic.js     the five slots (blade, bangle, ring, charm, necklace); no fight numbers on this page (no fights yet)
//   gear/screens.js   words: learning comes from the altar too, where each spell comes from (step 3b), no blade models shown yet; two hooks for the
//                     level line and what she knows
//   workshop/pieces.js  an amber colour for the crystal cluster (Christopher, Dec 8: the altar's crystal "is the orange
//                     Amber Crystal"); the colour is Eleven Altars' own amber (gear/trinkets.js)
export const GROWTH_PATCHES = [
  // ---------------------------------------------------------------- rules/data.js
  ['rules/data.js', "import foes from './data/foes.json' with { type: 'json' };",
    "import foes from './data/foes.json' with { type: 'json' };\nimport items from './data/items.json' with { type: 'json' };   // Altars: the named altar pieces\nimport spells from './data/spells.json' with { type: 'json' };   // Altars (Dec 21): the thirteen spells and how they grow"],
  ['rules/data.js', 'levels, xp: strip(xp), recipes: strip(recipes), foes: strip(foes), tuning,',
    'levels, xp: strip(xp), recipes: strip(recipes), foes: strip(foes), tuning, items: strip(items), spells,   // Altars: items, spells'],
  ['rules/data.js', '  for (const [id, w] of Object.entries(D.witches)) for (const a of w.knows) if (!D.abilities[a]) bad.push(`witch ${id}: unknown spell "${a}"`);',
    '  for (const [id, w] of Object.entries(D.witches)) for (const a of w.knows) if (!D.abilities[a]) bad.push(`witch ${id}: unknown spell "${a}"`);\n' +
    '  // Altars: every named altar piece is a known kind and teaches known abilities; every starting piece of gear exists\n' +
    '  for (const [id, it] of Object.entries(D.items)) { if (!D.pieces[it.kind]) bad.push(`item ${id}: unknown kind "${it.kind}"`); for (const a of it.teaches || []) if (!D.abilities[a]) bad.push(`item ${id}: unknown ability "${a}"`); }\n' +
    '  for (const [id, w] of Object.entries(D.witches)) for (const [s, g] of Object.entries(w.starts || {})) { if (!D.gear[g]) bad.push(`witch ${id}: unknown starting gear "${g}"`); else if (D.gear[g].slot !== s) bad.push(`witch ${id}: ${g} is not a ${s}`); }'],
  // ---------------------------------------------------------------- rules/state.js
  ['rules/state.js', "const STARTER = { io: { blade: 'crescentKnife', hat: 'wideBrim' }, kore: { blade: 'sickle', hat: 'mourningVeil' } };",
    "const STARTER = Object.fromEntries(Object.entries(D.witches).map(([k, w]) => [k, w.starts || {}]));   // Altars: from the data (no hats)"],
  ['rules/state.js', 'const st = { v: 2, xp: 0, level: 1, altars: [], bag: {}, witches: {} };',
    "const st = { v: 2, xp: 0, level: D.levels.startLevel ?? 1, altars: [], bag: {}, held: { ...(D.levels.startHeld || {}) }, witches: {} };   // Altars: start level and carried altar pieces from the data"],
  ['rules/state.js', '  const out = new Set(); for (const g of wornGear(st, who)) for (const a of g.abilities || []) if (canLearn(who, a)) out.add(a);',
    '  const out = new Set(); for (const g of wornGear(st, who)) for (const a of g.abilities || []) if (canLearn(who, a)) out.add(a);\n' +
    '  // Altars: and every named piece standing on a built altar teaches too (the group rule: altar items teach most spells)\n' +
    '  for (const al of st.altars) for (const p of al.pieces) for (const a of ((D.items || {})[p.item] || {}).teaches || []) if (canLearn(who, a)) out.add(a);'],
  // Altars (Dec 9, follow-up 2): a candle cluster gives as much as the candles it counts as (items.json 'count')
  ['rules/state.js', '  const out = {}; for (const p of pieces) { const k = D.pieces[p.kind]; if (!k) continue; for (const s in k.gives) out[s] = (out[s] || 0) + k.gives[s]; }',
    '  const out = {}; for (const p of pieces) { const k = D.pieces[p.kind]; if (!k) continue; const n = ((D.items || {})[p.item] || {}).count || 1; for (const s in k.gives) out[s] = (out[s] || 0) + k.gives[s] * n; }   // Altars: x count'],
  // ---------------------------------------------------------------- rules/growth.js
  ['rules/growth.js', '  if (candles > allow.candles) problems.push(`This altar has ${allow.candles} candle holders; ${candles} candles were placed.`);',
    '  if (candles > allow.candles) problems.push(`This altar has ${allow.candles} candle holders; ${candles} candles were placed.`);\n' +
    '  // Altars: a named piece must be carried, and be the kind it says\n' +
    '  { const use = {}; for (const p of pieces) if (p.item) use[p.item] = (use[p.item] || 0) + 1;\n' +
    '    for (const [it, n] of Object.entries(use)) { const I = D.items[it]; if (!I) { problems.push(`Unknown piece "${it}".`); continue; }\n' +
    '      if (!I.always && ((st.held || {})[it] || 0) < (I.look ? 1 : n)) problems.push(`${I.name} is not carried.`); } }   // Altars: a candle look, once found, is not used up'],
  ['rules/growth.js', '  st.level += 1;\n  st.altars.push(',
    '  st.level += 1;\n  for (const p of pieces) if (p.item && !D.items[p.item].always && !D.items[p.item].look) { st.held[p.item] -= 1; if (st.held[p.item] <= 0) delete st.held[p.item]; }   // Altars: the pieces stay on the altar\n  st.altars.push('],
  // Altars (Dec 9 follow-up): a level's altar needs its own candles, set apart from the pieces (levels.json candlesPerLevel,
  // candlesRequired), and a
  // level's altar needs a named piece of its own land (levels.json lands, items.json land)
  ['rules/growth.js', '  return { pieces: level + D.levels.piecesPlus, candles: 1 + Math.floor(level / 2), fine: level >= D.levels.fineFrom };',
    '  return { pieces: level + D.levels.piecesPlus, candles: D.levels.candlesPerLevel != null ? level * D.levels.candlesPerLevel : 1 + Math.floor(level / 2), fine: level >= D.levels.fineFrom, land: (D.levels.lands || {})[level] || null };   // Altars: a candle for each level (Dec 9), set apart from the pieces; the level\'s land'],
  ['rules/growth.js', 'export const levelReady = st => st.level < D.levels.maxLevel && st.xp >= xpFor(st.level + 1);',
    '// Altars: the land whose named piece the next altar needs, if none is carried (null when one is, or the level has no land)\n' +
    'export function landMissing(st) { const L = st.level + 1, land = (D.levels.lands || {})[L]; if (!land) return null;\n' +
    '  return Object.entries(st.held || {}).some(([id, n]) => n > 0 && D.items[id] && !D.items[id].always && !D.items[id].look && D.items[id].land === land) ? null : land; }\n' +
    'export const levelReady = st => st.level < D.levels.maxLevel && st.xp >= xpFor(st.level + 1) && !landMissing(st);   // Altars: and a piece of its land carried'],
  ['rules/growth.js', "  return { level: L, xpNeeded: xpFor(L), xpToGo: Math.max(0, xpFor(L) - st.xp), ready: levelReady(st), altar: altarAllows(L) };",
    "  return { level: L, xpNeeded: xpFor(L), xpToGo: Math.max(0, xpFor(L) - st.xp), ready: levelReady(st), altar: altarAllows(L), needsLand: st.xp >= xpFor(L) ? landMissing(st) : null };   // Altars: needsLand"],
  ['rules/growth.js', '  if (pieces.length > allow.pieces) problems.push(`This altar holds ${allow.pieces} pieces; ${pieces.length} were placed.`);',
    '  { const nP = pieces.filter(p => !(D.pieces[p.kind] && D.pieces[p.kind].group === \'candles\')).length;   // Altars: candles are not counted among the pieces\n' +
    '    if (nP > allow.pieces) problems.push(`This altar holds ${allow.pieces} pieces; ${nP} were placed.`);\n' +
    '    { const nC = pieces.filter(p => D.pieces[p.kind] && D.pieces[p.kind].group === "candles").reduce((t, p) => t + (((D.items || {})[p.item] || {}).count || 1), 0); if (D.levels.candlesRequired && nC < allow.candles) problems.push(`Level ${L} needs ${allow.candles} candle${allow.candles > 1 ? "s" : ""} set; ${nC} set so far.`); }   // Altars: the candles are required\n' +
    '    if (allow.land && !pieces.some(p => p.item && D.items[p.item] && !D.items[p.item].always && !D.items[p.item].look && D.items[p.item].land === allow.land)) problems.push(`Level ${L}\'s altar needs an altar piece from ${allow.land} on it.`); }'],
  ['rules/growth.js', '  if (!levelReady(st)) problems.push(`Not enough XP yet: ${st.xp} of ${xpFor(L)}.`);',
    '  if (st.level >= D.levels.maxLevel || st.xp < xpFor(L)) problems.push(`Not enough XP yet: ${st.xp} of ${xpFor(L)}.`);   // Altars: the land is checked on the altar below'],
  ['rules/growth.js', "    if (k.group === 'candles') candles++;",
    "    if (k.group === 'candles') { const n = ((D.items || {})[p.item] || {}).count || 1; candles += n;   // Altars: a cluster counts as its candles\n" +
    "      if (n > 1 && (L < (D.levels.clustersFrom || 1e9) || !(D.levels.clusterSizes || []).includes(n))) problems.push(`${D.items[p.item].name} is a cluster of ${n} candles; clusters can be set from level ${D.levels.clustersFrom}.`); }"],
  ['rules/growth.js', '  if (candles > allow.candles) problems.push(`This altar has ${allow.candles} candle holders; ${candles} candles were placed.`);\n  // Altars:',
    '  if (candles > allow.candles) problems.push(`Level ${L} takes ${allow.candles} candle${allow.candles > 1 ? "s" : ""}; ${candles} were set.`);   // Altars: wording (Dec 9)\n  // Altars:'],
  // ---------------------------------------------------------------- gear/logic.js
  ['gear/logic.js', "export const SLOTS = ['blade', 'hat', 'robe', 'bangle', 'charm'];\nexport const SLOT_NAME = { blade: 'Blade', hat: 'Hat', robe: 'Robe', bangle: 'Bangle', charm: 'Charm' };",
    "export const SLOTS = ['blade', 'bangle', 'ring', 'charm', 'necklace'];   // Altars: the five slots (Dec 7)\nexport const SLOT_NAME = { blade: 'Blade', bangle: 'Bangle', ring: 'Ring', charm: 'Charm', necklace: 'Necklace' };"],
  ['gear/logic.js', 'export function fightNumbers(R, st, who) {\n',
    'export function fightNumbers(R, st, who) {\n  if (globalThis.ALTARS_NO_FIGHTS) return {};   // Altars: no fights on this page yet (step 4), so no fight numbers\n'],
  // ---------------------------------------------------------------- gear/screens.js
  ['gear/screens.js', "      h += `<div class=\"gr-stats\">",
    "      if (host.header) h += host.header(w);   // Altars: the level, its XP, and what she knows\n      h += `<div class=\"gr-stats\">"],
  ['gear/screens.js', '<div class="gr-h">Learning from what she wears</div>',
    '<div class="gr-h">Learning from her altar and what she wears</div>'],
  // Altars (step 3b): each spell says where it comes from ("from the altar", "from what she wears") until it is hers for good
  ['gear/screens.js', '<span class="n">${esc(a.name)}</span><span class="v">${a.done ? \'learned\' : `${a.have} of ${a.need} XP`}</span>',
    '<span class="n">${esc(a.name)}${host.learnNote ? host.learnNote(w, a) : \'\'}</span><span class="v">${a.done ? \'hers for good\' : `${a.have} of ${a.need} XP`}</span>'],
  ['gear/screens.js', "${p.learned ? '' : ' (while worn)'}",
    "${p.learned ? '' : ' (not hers for good yet)'}"],
  ['gear/screens.js', 'No passives yet. Gear teaches them; light them here with the flames on your altars.',
    'No passives yet. Altar pieces and gear teach them; light them here with the flames of your altar\'s candles.'],
  ['gear/screens.js', "      const mine = S.carried.filter(c => c.forHer), other = S.carried.filter(c => !c.forHer);",
    "      if (host.footer) h += host.footer(w);   // Altars: the altar pieces carried\n      const mine = S.carried.filter(c => c.forHer), other = S.carried.filter(c => !c.forHer);"],
  // (step 3b: saving is here now, so Eleven Altars' own words "Rested. Your light is back and the game is saved." stay)
  ['gear/screens.js', '<p class="gr-sub">The new blade shows in her hand at once.</p>', '<!-- Altars: no blade models here yet -->'],   // Altars: the blades' own models are not on this page yet
  ['gear/screens.js', 'swap pieces off on the Gear screen (pause menu) to lay them here.', 'swap pieces off on the Gear screen (the Gear button) to lay them here.'],
  // ---------------------------------------------------------------- workshop/pieces.js
  ['workshop/pieces.js', "const CRYSTAL = { amethyst: '#a070ff',", "const CRYSTAL = { amber: '#e08a26', amethyst: '#a070ff',"],
];
