// Frostcrown Peaks, step 4 (Dec 14, 2026): Frostcrown's addition to the fight rules all lands share (fight_core.js),
// as a subclass so that file stays as it is. Every number: frost_fights.json.
//   Ember-in-Hand   a travel spell everywhere else; in a fight with a row that has 'ember' (the rime wraiths, the Rime
//                   Orrery: Eleven Altars' catalog words 'hold off the cold with Ember-in-Hand', 'thaw its rings with
//                   Ember-in-Hand') it is in her menu: it holds the cold off both witches for the foes' next turns (each
//                   blow does less) and, where the part in front is thawed by it (the Orrery's frozen rings), thaws it
// (Rimebite and Toll left with the smaller spell set, Dec 21, 2026; Echo now works in every land: spell_rules.js.)
// The page (frost_fight.js) and the virtual play testers (tests/frostcrown/playtest.mjs) both use this class.
import { FightCore, playerView as basePlayerView } from './fight_core.js';
export { seeded, foeSpec, gateFights, NAME } from './fight_core.js';

export class FrostCore extends FightCore {
  constructor(o) {
    super(o);
    this.ember = null;      // { turns, cut } while the warmth holds the cold off
    this.emberHere = this.foes.some(u => u.spec.ember);
  }
  // her menu: Ember-in-Hand usable where the foe is cold enough to care
  choices(spellIds, who = this.menuFor && this.menuFor.kind) {
    const out = super.choices(spellIds, who);
    for (const c of out) {
      if (c.id === 'emberInHand') { c.ok = this.emberHere; c.kind = 'ember'; c.why = this.emberHere ? null : 'a travel spell: nothing here is cold enough'; }
    }
    return out;
  }
  choose(id, foe) {
    if (id === 'emberInHand' && !this.emberHere) return false;
    return super.choose(id, foe);
  }
  other(h, id) { return id === 'emberInHand' ? this.emberCast(h) : super.other(h, id); }
  emberCast(h) {
    const T = this.F.timing, E = this.F.ember, len = T.ember ?? T.other;
    this.act = { t: 0, len, what: 'other', who: h, id: 'emberInHand', fx: [{ at: T.emberAt ?? T.otherAt, fn: () => {
      this.ember = { turns: E.turns, cut: E.cut };
      this.ev('ember', { who: h.kind, turns: E.turns, cut: E.cut });
      const u = this.foes.find(f => f.hp > 0 && f.parts && this.part(f) && this.part(f).bite.ember);
      if (u) this.hurtFoe(u, E.thaw, h, 'ember', 'emberInHand');
    } }] };
    return true;
  }
  foeAct(u) {
    super.foeAct(u);
    if (this.ember && this.act && this.act.foe === u && !this.act.blow) { this.ember.turns--; if (this.ember.turns < 0) { this.ember = null; this.ev('emberGone'); } }
  }
  hurtWitch(h, dmg, from, sweep = false) {
    if (this.ember && this.ember.turns >= 0 && !h.down && !(h.dodge > 0)) { this.ev('warmed', { who: h.kind, cut: this.ember.cut }); dmg *= this.ember.cut; }
    return super.hurtWitch(h, dmg, from, sweep);
  }
}

// what a player sees: the shared view, and the warmth while it holds
export function playerView(core, spellIds) { const v = basePlayerView(core, spellIds); v.ember = core.ember ? core.ember.turns + 1 : 0; return v; }
