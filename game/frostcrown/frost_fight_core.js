// Frostcrown Peaks, step 4 (Dec 14, 2026): Frostcrown's three additions to the land-free fight rules (fight_core.js,
// Mirrormere's, copied unchanged), as a subclass so that file stays as it is. Every number: frost_fights.json.
//   Ember-in-Hand   a travel spell everywhere else; in a fight with a row that has 'ember' (the rime wraiths, the Rime
//                   Orrery: Eleven Altars' catalog words 'hold off the cold with Ember-in-Hand', 'thaw its rings with
//                   Ember-in-Hand') it is in her menu: it holds the cold off both witches for the foes' next turns (each
//                   blow does less) and, where the part in front is thawed by it (the Orrery's frozen rings), thaws it
//   Rimebite        'Frost locks a foe's feet for a moment': a hit also sets the foe's turn bar back
//   Echo            'Each heal echoes once, smaller': a witch who wears it heals again, half as much, a moment later
//   Toll            rung in the world only (frost_beasts.js): shown in her menu as not for a fight
// The page (frost_fight.js) and the virtual play testers (tests/frostcrown/playtest.mjs) both use this class.
import { FightCore, playerView as basePlayerView } from './fight_core.js';
export { seeded, foeSpec, gateFights, NAME } from './fight_core.js';

export class FrostCore extends FightCore {
  constructor(o) {
    super(o);
    this.ember = null;      // { turns, cut } while the warmth holds the cold off
    this.emberHere = this.foes.some(u => u.spec.ember);
  }
  // her menu: Ember-in-Hand usable where the foe is cold enough to care; Toll not for a fight
  choices(spellIds, who = this.menuFor && this.menuFor.kind) {
    const out = super.choices(spellIds, who), NOT = this.F.notInFights || {};
    for (const c of out) {
      if (c.id === 'emberInHand') { c.ok = this.emberHere; c.kind = 'ember'; c.why = this.emberHere ? null : 'a travel spell: nothing here is cold enough'; }
      else if (NOT[c.id]) { c.ok = false; c.why = NOT[c.id].split(':')[0]; }
    }
    return out;
  }
  choose(id, foe) {
    if (id === 'emberInHand' && !this.emberHere) return false;
    if (this.F.notInFights && this.F.notInFights[id]) return false;
    return super.choose(id, foe);
  }
  other(h, id) {
    if (id === 'emberInHand') return this.emberCast(h);
    const ok = super.other(h, id), a = this.D.abilities[id];
    // Echo: a second heal, half as much (her passive's own number), a moment after the first
    if (a && a.kind === 'heal' && this.act) {
      let k = 0; try { const e = this.R.passiveEffect(this.st, h.kind, 'healEcho'); k = e.length ? Math.max(...e) / 100 : 0; } catch (_) { }
      if (k > 0) {
        const act = this.act, first = act.fx[0], gap = this.F.timing.echoGap ?? 0.5;
        act.len = Math.max(act.len, first.at + gap + 0.2);
        act.fx.push({ at: first.at + gap, fn: () => {
          const ev = [...this.events].reverse().find(e => e.what === 'heal' && e.who === h.kind && e.id === id); if (!ev) return;
          const got = this.heroes.map((u, i) => { const g = (ev.got[i] || 0) * k; if (u.down || g <= 0) return 0; const before = u.light; u.light = Math.min(100, u.light + g); return +(u.light - before).toFixed(1); });
          this.ev('echo', { who: h.kind, id, got, k });
        } });
      }
    }
    return ok;
  }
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
  hurtFoe(u, dmg, by, how = 'spell', id = null) {
    const was = u.hp; super.hurtFoe(u, dmg, by, how, id);
    if (id === 'rimebite' && u.hp > 0 && u.hp < was) { const slip = (this.F.rimebite || {}).slip ?? 0.5, g = u.gauge; u.gauge = Math.max(0, u.gauge - slip); this.ev('rimebite', { foe: this.fi(u), from: +g.toFixed(2), to: +u.gauge.toFixed(2) }); }
  }
  foeAct(u) {
    super.foeAct(u);
    if (this.ember && this.act && this.act.foe === u) { this.ember.turns--; if (this.ember.turns < 0) { this.ember = null; this.ev('emberGone'); } }
  }
  hurtWitch(h, dmg, from, sweep = false) {
    if (this.ember && this.ember.turns >= 0 && !h.down && !(h.dodge > 0)) { this.ev('warmed', { who: h.kind, cut: this.ember.cut }); dmg *= this.ember.cut; }
    return super.hurtWitch(h, dmg, from, sweep);
  }
}

// what a player sees: the shared view, and the warmth while it holds
export function playerView(core, spellIds) { const v = basePlayerView(core, spellIds); v.ember = core.ember ? core.ember.turns + 1 : 0; return v; }
