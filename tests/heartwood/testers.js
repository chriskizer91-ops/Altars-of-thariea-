// The Heartwood: the virtual play testers (Dec 14, 2026), copied from Bogmire's (tests/bogmire/testers.js, read only), with
// what the Heartwood adds: a Rotwarden (blades cut it, spells only scratch it: the card-follower and the careful player Blade
// it, as its lesson card says), Rootbound Return (a fallen witch gets up: the careful player and the card-follower cast it
// when one is down), and the Knell in three parts (the bar says which part is in front and what it takes, as the False Moon).
// Bogmire's head, unchanged:
// Bogmire Fen: the virtual play testers (Dec 14, 2026), copied from Mirrormere's (tests/mirrormere/testers.js, read only), with
// Home Isle's one rule for a frayed thread put back (a pole-walker's stilts: Home Isle's thread rule; Blade a frayed stilt),
// as Home Isle's testers play its Blight Wraith. Mirrormere's head, unchanged:
// Mirrormere: the virtual play testers (Dec 14, 2026), Home Isle's seven (tests/home-isle/testers.js, read only) taught
// what Mirrormere adds: a great Gnaw fought in parts (the bar says which part is in front and what it takes: "rim threads:
// Blade", "spokes: spells", "heart: a great ritual"), great rituals in her menu (and 'gathering' after one), Silverleaf
// Salve (a bigger heal for one), Crescent Blades (five moon blades), and no Run at the gate.
//
// Each tester is a player with one habit, written as a small plain rule. A tester sees only what a player sees
// (fight_core.js playerView): her menu, both witches' light and who is down, the foes' names and curse bars, the part in
// front and what it takes, how many times each foe has acted, and whether thorns are up. It answers with what she taps:
// { id } (a spell, a great ritual, 'blade' or 'run') and, when the menu asks "at which?", { foe } (the foe's place in the list).
//
// To add a tester: copy one block below, give it a new name and words, and change its rule. Nothing else needs changing.
//
// v (what she sees): v.who ('io' or 'kore'), v.boss (a gate fight), v.menu [{ id, name, kind, ok, power }],
//   v.heroes [{ kind, light (0-100), down }], v.foes [{ i, key, name, bar (0-1), down, part, takes ('blade'|'spell'|'great'),
//   acted, sweepEvery, pullEvery }], v.thorns, v.seen (biggest blows seen), v.dodge
// luck: a dice of its own (0 to 1), for the random tapper.

const has = (v, id) => v.menu.some(m => m.id === id && m.ok);
const firstSpell = v => (v.menu.find(m => m.ok && m.kind === 'spell') || { id: 'blade' }).id;      // her own bolt is first in her menu
const live = v => v.foes.filter(f => !f.down);
const firstFoe = v => (live(v)[0] || v.foes[0]).i;
const weakestFoe = v => live(v).sort((a, b) => a.bar - b.bar)[0].i;
const lowest = v => Math.min(...v.heroes.filter(h => !h.down).map(h => h.light));
const parted = v => live(v).find(f => f.takes);      // a great Gnaw in parts
const frayed = v => live(v).find(f => f.frayed);      // (Bogmire: a pole-walker's frayed stilt, Home Isle's rule)
const great = v => v.menu.filter(m => m.ok && m.kind === 'great').sort((a, b) => (b.power || 0) - (a.power || 0))[0];
const strongest = v => v.menu.filter(m => m.ok && (m.kind === 'spell')).sort((a, b) => (b.power || 0) - (a.power || 0))[0];
const heal = v => ['silverleafSalve', 'lunarMend', 'moonwell'].find(id => has(v, id));
const downOne = v => v.heroes.some(h => h.down);      // (Heartwood: a witch is down: Rootbound Return gets her up)
const warden = v => live(v).find(f => f.key === 'rotwarden');      // (Heartwood: a Rotwarden: blades cut it)
const allHeal = v => ['lunarMend', 'moonwell'].find(id => has(v, id));
// what the part in front takes, as the bar says it ("rim threads: Blade", "spokes: spells", "heart: a great ritual")
function forPart(v, f, spellPick) {
  if (f.takes === 'blade') return { id: 'blade', foe: f.i };
  if (f.takes === 'great') { const g = great(v); return g ? { id: g.id, foe: f.i } : null; }      // (null: her great ritual is gathering)
  return { id: spellPick(v), foe: f.i };
}

export const TESTERS = {
  cards: {
    name: 'Card-follower',
    words: 'A first-time player doing what the lesson cards say: her first spell at the first foe; against the Knell what the bar says its part takes (Blade for the roots of thread, her first spell for the wrap round the bell, her great ritual for the heart, and her first spell while it gathers); Lunar Mend or Silverleaf Salve when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up (gate fights only).',
    choose(v) {
      if (v.boss) {
        if (lowest(v) < 45 && heal(v)) return { id: heal(v) };
        if (lowest(v) < 70 && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' };
      }
      const fr = frayed(v); if (fr) return { id: 'blade', foe: fr.i };      // (Bogmire: Home Isle's card: Blade when a thread frays)
      if (downOne(v) && has(v, 'rootboundReturn')) return { id: 'rootboundReturn' };      // (Heartwood: the card: 'a fallen witch gets up')
      const f = parted(v); if (f) { const c = forPart(v, f, firstSpell); if (c) return c; }
      const wd = warden(v); if (wd) return { id: 'blade', foe: wd.i };      // (Heartwood: the card: 'blades cut it')
      return { id: firstSpell(v), foe: firstFoe(v) };
    },
  },
  masher: {
    name: 'Blade masher',
    words: 'Blade on every turn, at the first foe.',
    choose(v) { return { id: 'blade', foe: firstFoe(v) }; },
  },
  oneSpell: {
    name: 'One-spell player',
    words: 'Always her first spell (Io: Starbolt, Kore: Jest Sparks), at the first foe; never anything else.',
    choose(v) { return { id: firstSpell(v), foe: firstFoe(v) }; },
  },
  careless: {
    name: 'Never heals, never guards',
    words: 'Her first spell, and what the bar says a part takes, but never a heal, a guard or Mirage.',
    choose(v) { const fr = frayed(v); if (fr) return { id: 'blade', foe: fr.i }; const f = parted(v); if (f) { const c = forPart(v, f, firstSpell); if (c) return c; } return { id: firstSpell(v), foe: firstFoe(v) }; },
  },
  careful: {
    name: 'Careful player',
    words: 'Has learned each foe\'s rhythm (its sweeps, the Knell\'s tolls) and the size of its blows (the numbers she has seen): heals when a witch is under 55, or when the next blow could take one to the ground (Silverleaf Salve for one low witch, Lunar Mend when both are down a lot); before a sweep Io raises Bramble Cradle if its thorns are not up, Kore Mirage if she is under 70; against the Knell what its part takes, her strongest spell for the wrap, and while her great ritual gathers at the heart she heals, guards or waits with Blade; otherwise her strongest spell at the weakest foe.',
    choose(v) {
      const w = live(v).find(f => f.sweepEvery), every = w ? w.sweepEvery : 0, sweepNext = !!w && w.acted % every === every - 1;
      const big = live(v).length ? Math.max(...v.heroes.map(h => Math.max(v.seen[h.kind].hit, v.seen[h.kind].sweep))) : 0;
      const next = h => sweepNext ? v.seen[h.kind].sweep : Math.max(v.seen[h.kind].hit, v.seen[h.kind].sweep * 0.5);
      const risk = v.boss && v.heroes.some(h => !h.down && h.light < 99 && h.light <= next(h) + 5);
      if (downOne(v) && has(v, 'rootboundReturn')) return { id: 'rootboundReturn' };      // (Heartwood)
      const low = v.heroes.filter(h => !h.down && h.light < 55);
      if (low.length || risk) {
        const both = v.heroes.filter(h => !h.down && h.light < 75).length > 1;
        const id = both ? (allHeal(v) || heal(v)) : heal(v); if (id) return { id };
      }
      if (sweepNext && v.boss) { const k = v.heroes.find(h => h.kind === 'kore'), kd = v.dodge[v.heroes.indexOf(k)]; if (v.who === 'io' && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' }; if (v.who === 'kore' && !kd && k.light < 70 && has(v, 'mirage')) return { id: 'mirage' }; }
      const fr = frayed(v); if (fr) return { id: 'blade', foe: fr.i };      // (Bogmire: Blade a frayed stilt)
      const f = parted(v);
      if (f) {
        const c = forPart(v, f, x => (strongest(x) || { id: 'blade' }).id); if (c) return c;
        if (lowest(v) < 85 && heal(v)) return { id: heal(v) };      // (her great ritual gathers: make the wait count)
        if (v.who === 'io' && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' };
        return { id: 'blade', foe: f.i };
      }
      void big;
      const wd = warden(v); if (wd) return { id: 'blade', foe: wd.i };      // (Heartwood: a Rotwarden first, with blades)
      const s = strongest(v);
      return { id: s ? s.id : 'blade', foe: weakestFoe(v) };
    },
  },
  random: {
    name: 'Random tapper',
    words: 'Taps any button that can be tapped, at any foe, by chance.',
    choose(v, luck) { const ok = v.menu.filter(m => m.ok); const l = live(v); return { id: ok[Math.floor(luck() * ok.length)].id, foe: l[Math.floor(luck() * l.length)].i }; },
  },
  runner: {
    name: 'Runner',
    words: 'Taps Run every time it is there; at the gate (no running) her first spell.',
    choose(v) { return has(v, 'run') ? { id: 'run' } : { id: firstSpell(v), foe: firstFoe(v) }; },
  },
};
