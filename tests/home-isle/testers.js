// Home Isle: the virtual play testers (Dec 11, 2026). Christopher: "fight balancing is extremely important I want the game
// to be playable there should be scripts for virtual play testers".
//
// Each tester is a player with one habit, written as a small plain rule. A tester sees only what a player sees in a staged
// fight (fight_rules.js playerView): her menu, both witches' light and who is down, the foes' names and curse bars,
// "frayed" on the wraith's bar, how many times each foe has acted, and whether thorns are up. It answers with what she taps:
// { id } (a spell, 'blade' or 'run') and, when the menu asks "at which?", { foe } (the foe's place in the list).
//
// To add a tester: copy one block below, give it a new name and words, and change its rule. Nothing else needs changing.
//
// v (what she sees): v.who ('io' or 'kore'), v.kind ('snarls' or 'wraith'), v.menu [{ id, name, kind, ok }],
//   v.heroes [{ kind, light (0-100), down }], v.foes [{ i, name, bar (0-1), down, threads, frayed, acted }], v.thorns
// luck: a dice of its own (0 to 1), for the random tapper.

const has = (v, id) => v.menu.some(m => m.id === id && m.ok);
const firstSpell = v => (v.menu.find(m => m.ok && m.kind === 'spell') || { id: 'blade' }).id;      // her own bolt is first in her menu
const firstFoe = v => (v.foes.find(f => !f.down) || v.foes[0]).i;
const weakestFoe = v => v.foes.filter(f => !f.down).sort((a, b) => a.bar - b.bar)[0].i;
const lowest = v => Math.min(...v.heroes.filter(h => !h.down).map(h => h.light));
const frayed = v => v.foes.some(f => f.frayed && !f.down);
const wraith = v => v.foes.find(f => f.threads != null);

export const TESTERS = {
  cards: {
    name: 'Card-follower',
    words: 'A first-time player doing what the lesson cards say: her first spell at the first foe; against the wraith, Blade when a thread frays, Lunar Mend when a witch is under 45, Bramble Cradle when one is under 70 and no thorns are up.',
    choose(v) {
      if (v.kind === 'wraith') {
        if (lowest(v) < 45 && has(v, 'lunarMend')) return { id: 'lunarMend' };
        if (lowest(v) < 70 && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' };
        if (frayed(v)) return { id: 'blade', foe: firstFoe(v) };
      }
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
    words: 'Her first spell, and Blade on a frayed thread, but never a heal, a guard or Mirage.',
    choose(v) { return frayed(v) ? { id: 'blade', foe: firstFoe(v) } : { id: firstSpell(v), foe: firstFoe(v) }; },
  },
  careful: {
    name: 'Careful player',
    words: 'Has learned the wraith\'s rhythm (it sweeps every third turn, every second on Hard and Crazy) and the size of its blows (the numbers she has seen): heals when a witch is under 55, and also when the next blow could take a witch to the ground; before a sweep Io raises Bramble Cradle if its thorns are not up, and Kore Mirage if she is under 70 and has none; Blade on a frayed thread; otherwise her strongest spell at the weakest foe.',
    choose(v) {
      const w = wraith(v), every = w && w.sweepEvery ? w.sweepEvery : 3, sweepNext = !!w && w.acted % every === every - 1;
      const next = h => w ? (sweepNext ? v.seen[h.kind].sweep : v.seen[h.kind].hit) : 0;
      const risk = v.heroes.some(h => !h.down && h.light < 99 && h.light <= next(h) + 5);      // (a heal only helps a witch who is not full)
      if (lowest(v) < 55 || risk) { if (has(v, 'lunarMend')) return { id: 'lunarMend' }; if (has(v, 'moonwell')) return { id: 'moonwell' }; }
      if (sweepNext) { const k = v.heroes.find(h => h.kind === 'kore'), kd = v.dodge[v.heroes.indexOf(k)]; if (v.who === 'io' && !v.thorns && has(v, 'brambleCradle')) return { id: 'brambleCradle' }; if (v.who === 'kore' && !kd && k.light < 70 && has(v, 'mirage')) return { id: 'mirage' }; }      // (a guard that is already up is not raised again)
      if (frayed(v)) return { id: 'blade', foe: firstFoe(v) };
      const spells = v.menu.filter(m => m.ok && m.kind === 'spell');
      const best = spells.sort((a, b) => (b.power || 0) - (a.power || 0))[0];
      return { id: best ? best.id : 'blade', foe: weakestFoe(v) };
    },
  },
  random: {
    name: 'Random tapper',
    words: 'Taps any button that can be tapped, at any foe, by chance.',
    choose(v, luck) { const ok = v.menu.filter(m => m.ok); const live = v.foes.filter(f => !f.down); return { id: ok[Math.floor(luck() * ok.length)].id, foe: live[Math.floor(luck() * live.length)].i }; },
  },
  runner: {
    name: 'Runner',
    words: 'Taps Run every time it is there; against the wraith (no running) her first spell.',
    choose(v) { return has(v, 'run') ? { id: 'run' } : { id: firstSpell(v), foe: firstFoe(v) }; },
  },
};
