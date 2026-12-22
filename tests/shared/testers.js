// The pretend players, one set for every land (Dec 21, 2026). Until now each land had its own copy of these seven, each
// taught a little more; now that the thirteen spells are the same everywhere (game/shared/rules/spells.json), so are they.
//
// Each is a player with one habit, written as a small plain rule. A player sees only what is on the screen (playerView):
// her menu with each spell's words and strength, both witches' light and who is down, the foes' names, curse bars and turn
// bars, what is on them (a flame, a mark), the part in front and what it takes, how often each foe has acted, whether
// thorns, a double or a moon are up. It answers with what she taps: { id } (a spell, 'blade' or 'run') and, when the menu
// asks "at which?", { foe } (its place in the list).
//
// To add one: copy a block below, give it a new name and words, and change its rule.
const has = (v, id) => v.menu.some(m => m.id === id && m.ok);
const inMenu = (v, id) => v.menu.find(m => m.id === id && m.ok);
const own = v => (v.who === 'io' ? 'crescentBlades' : 'jestSparks');
const firstSpell = v => (has(v, own(v)) ? own(v) : 'blade');      // her first spell: moon blades, or sparks
const live = v => v.foes.filter(f => !f.down);
const firstFoe = v => (live(v)[0] || v.foes[0]).i;
const weakestFoe = v => live(v).sort((a, b) => a.bar - b.bar)[0].i;
const lowest = v => Math.min(...v.heroes.filter(h => !h.down).map(h => h.light));
const hero = (v, k) => v.heroes.find(h => h.kind === k), dodge = (v, k) => v.dodge[v.heroes.indexOf(hero(v, k))];
const parted = v => live(v).find(f => f.takes);      // a great Gnaw in parts
const frayed = v => live(v).find(f => f.frayed);      // a thread frayed: "frayed" on its bar
const warden = v => live(v).find(f => f.key === 'rotwarden');      // (the Heartwood: 'blades cut it')
const dark = v => live(v).some(f => f.faded);      // (Northwood: faded into the dark: hits glance)
const down = v => v.heroes.some(h => h.down);
const raise = v => { const m = inMenu(v, 'lunarMend'); return !!m && m.step >= 3 && down(v); };      // ('a fallen witch gets up')
const great = v => v.menu.filter(m => m.ok && m.kind === 'great').sort((a, b) => (b.power || 0) - (a.power || 0))[0];
// the best of her spells now: its strength, more if it lands on several, a little more if it holds a foe back
function best(v) {
  const n = live(v).length, worth = m => (m.power || 0) * (m.all && n > 1 ? 0.7 * n : 1) * (1 + (m.hold || 0) * (v.boss ? 0.5 : 0.8));
  const s = v.menu.filter(m => m.ok && m.kind === 'spell').sort((a, b) => worth(b) - worth(a))[0]; return s ? s.id : 'blade';
}
// what the part in front takes, as the bar says it ("rim threads: Blade", "spokes: spells", "heart: a great ritual")
function forPart(v, f, pick) {
  if (f.takes === 'blade') return { id: 'blade', foe: f.i };
  if (f.takes === 'ember') return has(v, 'emberInHand') ? { id: 'emberInHand' } : { id: pick(v), foe: f.i };
  if (f.takes === 'great') { const g = great(v); return g ? { id: g.id, foe: f.i } : null; }      // (null: her great ritual is gathering)
  return { id: pick(v), foe: f.i };
}
// at what a first-time player taps: a frayed thread or a Rotwarden with Blade, a part as its bar says, else her first spell
function plain(v) {
  const fr = frayed(v) || warden(v); if (fr) return { id: 'blade', foe: fr.i };
  const f = parted(v); if (f) { const c = forPart(v, f, firstSpell); if (c) return c; }
  return { id: firstSpell(v), foe: firstFoe(v) };
}
const slowed = v => v.slowed && has(v, 'sandglass');
function careful(v, { sand = true } = {}) {
  const w = live(v).find(f => f.sweepEvery), every = w ? w.sweepEvery : 0, sweepNext = !!w && w.acted % every === every - 1;
  const next = h => sweepNext ? v.seen[h.kind].sweep : Math.max(v.seen[h.kind].hit, v.seen[h.kind].sweep * 0.5);
  const risk = v.boss && v.heroes.some(h => !h.down && h.light < 99 && h.light <= next(h) + 5);
  const low = v.heroes.some(h => !h.down && h.light < 55), mend = has(v, 'lunarMend');
  if (raise(v) || ((low || risk) && mend)) return { id: 'lunarMend' };
  if (v.boss && v.who === 'kore' && !v.ember && has(v, 'emberInHand') && lowest(v) < 90) return { id: 'emberInHand' };      // (the cold held off before it bites)
  if (sand && has(v, 'sandglass') && (v.slowed || (!v.sandglass && live(v).some(f => f.turnEvery && f.acted % f.turnEvery === f.turnEvery - 1)))) return { id: 'sandglass' };
  const guard = v.who === 'io' ? !v.thorns && has(v, 'brambleCradle') && 'brambleCradle' : !dodge(v, 'kore') && has(v, 'mirage') && 'mirage';
  if (v.boss && guard && (v.who === 'io' ? sweepNext : (sweepNext ? hero(v, 'kore').light < 70 : low || risk))) return { id: guard };
  if (dark(v)) { if (lowest(v) < 95 && mend) return { id: 'lunarMend' }; if (guard) return { id: guard }; }
  const fr = frayed(v) || warden(v); if (fr) return { id: 'blade', foe: fr.i };
  const f = parted(v), at = f || live(v).sort((a, b) => b.bar - a.bar)[0], much = v.boss && at.bar > 0.12;
  if (much && v.who === 'io' && !v.moon && !hero(v, 'kore').down && has(v, 'harvestMoon')) return { id: 'harvestMoon' };
  if (much && v.who === 'kore' && !at.marked && has(v, 'hollowmark')) return { id: 'hollowmark', foe: at.i };
  if (much && has(v, 'envoi') && !(f && f.takes !== 'great')) return { id: 'envoi', foe: at.i };
  if (much && v.who === 'kore' && !at.burning && has(v, 'foxfireLure') && !(f && f.takes !== 'spell')) return { id: 'foxfireLure', foe: at.i };
  if (f) {
    const c = forPart(v, f, best); if (c) return c;
    if (lowest(v) < 85 && mend) return { id: 'lunarMend' };      // (her great ritual gathers: make the wait count)
    if (guard) return { id: guard };
    return { id: 'blade', foe: f.i };
  }
  if (v.boss && at.threads) { const g = great(v); if (g && at.partBar == null && !at.frayed) return { id: g.id, foe: at.i }; }
  return { id: best(v), foe: weakestFoe(v) };
}

export const TESTERS = {
  cards: {
    name: 'Card-follower',
    words: 'A first-time player doing what the lesson cards say: her first spell at the first foe; against a great beastie what the bar says its part takes (Blade, a spell or her great ritual, and her first spell while it gathers), and Blade when a thread frays; at a gate Lunar Mend when a witch is near half (under 60) or down, Bramble Cradle when one is under 70 and no thorns are up.',
    choose(v) {
      if (v.boss) {
        if ((lowest(v) < 60 && has(v, 'lunarMend')) || raise(v)) return { id: 'lunarMend' };
        if (slowed(v)) return { id: 'sandglass' };
        if (lowest(v) < 70 && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' };
      }
      return plain(v);
    },
  },
  masher: { name: 'Blade masher', words: 'Blade on every turn, at the first foe.', choose(v) { return { id: 'blade', foe: firstFoe(v) }; } },
  oneSpell: { name: 'One-spell player', words: 'Always her first spell (Io: Crescent Blades, Kore: Jest Sparks), at the first foe; never anything else.', choose(v) { return { id: firstSpell(v), foe: firstFoe(v) }; } },
  careless: { name: 'Never heals, never guards', words: 'Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.', choose(v) { return slowed(v) ? { id: 'sandglass' } : plain(v); } },
  careful: {
    name: 'Careful player',
    words: "Has learned each foe's rhythm and the size of its blows: Lunar Mend when a witch is under 55, down, or could fall to the next blow; before a sweep Bramble Cradle, and Mirage to draw the blows when a witch is low; against a great beastie what its part takes, with her strongest spell; keeps a mark, a flame and a moon going once she has them, and sends Envoi where it counts; Blade when a thread frays; in a pack the weakest foe first.",
    choose(v) { return careful(v); },
  },
  random: { name: 'Random tapper', words: 'Taps any button that can be tapped, at any foe, by chance.', choose(v, luck) { const ok = v.menu.filter(m => m.ok), l = live(v); return { id: ok[Math.floor(luck() * ok.length)].id, foe: l[Math.floor(luck() * l.length)].i }; } },
  runner: { name: 'Runner', words: 'Taps Run every time it is there; at the gate (no running) her first spell.', choose(v) { return has(v, 'run') ? { id: 'run' } : { id: firstSpell(v), foe: firstFoe(v) }; } },
};
// (the Glass Desert's own: to measure what Sandglass is worth)
export const NO_SAND = { name: 'Careful, but never Sandglass', words: 'The careful player in every way but one: she never casts Sandglass (to measure what it is worth).', choose(v) { return careful(v, { sand: false }); } };
