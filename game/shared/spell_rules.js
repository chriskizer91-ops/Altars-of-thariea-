// The thirteen spells and how they grow (Dec 21, 2026). Chris: "this should be way less spells in total and I think that
// the spells should rather get stronger as you move through the game and a couple spells get added"; "as long as IO can
// do a summon and heal and then Kore can taunt and do sealed Fates/ curtain call. Your spells are good".
//
// Every number is in game/shared/rules/spells.json; the names, what they cost to learn and their words are in
// abilities.json. This file is the rules only, with no drawing in it:
//   stepOf, bladeStep   which form of a spell (or of the Blade button) a witch has now: 1, 2, 3 ...
//   fightSpells         what is in her fight menu
//   growSpells(Core)    lays the spells over a fight core: the ten lands' (fight_core.js) and Home Isle's (fight_rules.js)
//   growView(view)      what a pretend player sees of them
//
// What a spell's hit is: Eleven Altars' own spellHit (her magic, her level, the foe's ward, weak and strong elements), at
// the same power as her plain bolt, times the form's 'x'. So a spell grows with her and with its form, in every land.

// ---------------------------------------------------------------- which form she has
const can = (R, st, who, id) => { try { return R.canUse(st, who, id); } catch (_) { return false; } };
// 0: not hers. A form is hers while its teacher is set or worn, and for good once learned; the strongest one counts
export function stepOf(R, st, who, id) {
  const S = R.D.spells.spells[id]; if (!S || S.who !== who || !can(R, st, who, id)) return 0;
  let n = 1; S.forms.forEach((f, i) => { if (f.by && can(R, st, who, f.by)) n = i + 1; }); return n;
}
export const formOf = (R, st, who, id) => { const n = stepOf(R, st, who, id); return n ? R.D.spells.spells[id].forms[n - 1] : null; };
export function bladeStep(R, st, who) { let n = 1; R.D.spells.blade[who].forEach((f, i) => { if (f.by && can(R, st, who, f.by)) n = i + 1; }); return n; }
// what a visit has given for good (spells.json gifts; altar_rules.js keeps them): how much more every spell does, and how much
// more curse a gate boss has (both 1 while nothing is held)
const held = (D, st) => Object.entries((st && st.gifts) || {}).filter(([k, v]) => v && D.spells && D.spells.gifts && D.spells.gifts[k]).map(([k]) => D.spells.gifts[k]);
export const giftSpells = (D, st) => held(D, st).reduce((a, g) => a * (g.spells || 1), 1);
export const giftBoss = (D, st) => held(D, st).reduce((a, g) => a * (g.boss || 1), 1);
export const bladeX = (R, st, who) => R.D.spells.blade[who][bladeStep(R, st, who) - 1].x;
// her spells for a fight, in the table's order; her great rituals are added by the fight itself where there is a great
// beastie; 'field': the travel spells that do something in this land's fights (Ember-in-Hand, Sandglass), if she has them
export function fightSpells(R, st, who, field = []) {
  const out = Object.keys(R.D.spells.spells).filter(id => R.D.spells.spells[id].who === who && stepOf(R, st, who, id) && !(R.D.abilities[id].kind === 'great' && id !== 'envoi'));
  for (const id of field) if (can(R, st, who, id)) out.push(id);
  return out;
}
// in words, for Gear and the menu: 'form 2 of 4: a good heal for both'
export function stepWords(R, st, who, id) { const S = R.D.spells.spells[id], n = stepOf(R, st, who, id); return S ? { step: n, of: S.forms.length, says: S.forms[Math.max(0, n - 1)].says, all: S.forms.map(f => f.says) } : null; }

// ---------------------------------------------------------------- an older save's spells, as they are now
export function moveSpells(obj, D) {
  if (!obj || typeof obj !== 'object' || obj.spells === 13) return obj;
  const were = D.spells.were, to = id => id in were ? were[id] : id, out = JSON.parse(JSON.stringify(obj));
  for (const w of Object.values(out.witches || {})) {
    if (Array.isArray(w.learned)) w.learned = [...new Set(w.learned.map(to).filter(Boolean))];
    const pr = {}; for (const [id, n] of Object.entries(w.progress || {})) { const k = to(id); if (k && !(w.learned || []).includes(k)) pr[k] = Math.max(pr[k] || 0, n); }
    if (w.progress) w.progress = pr;
  }
  out.spells = 13; return out;
}

// ---------------------------------------------------------------- the spells in a fight
export function growSpells(Core) {
  return class FightCore extends Core {
    constructor(o) {
      super(o);
      this.S = this.D.spells; this.gift = giftSpells(this.D, this.st); this.casts = {};            // (how often each has been cast in this fight: the first time is shown longer)
      this.moon = null;                                   // Harvest Moon: { left, x } of Kore's blows
      this.envoiUsed = false;
      for (const h of this.heroes) { h.greatWait = h.greatWait || 0; h.draws = 0; }
      if (this.greatsHere == null) this.greatsHere = this.kind === 'wraith';      // (Home Isle: against the Blight Wraith)
    }
    fi(u) { return this.foes.indexOf(u); }
    ruleOf(u) { return u.rules || u.key; }
    step(who, id) { return stepOf(this.R, this.st, who, id); }
    // Mirage: while a double stands, a blow at one witch goes for her
    pick(live) { const k = live.find(h => h.draws > 0 && h.dodge > 0); return k || super.pick(live); }
    greats(who) { return this.greatsHere ? ['lunara', 'sealedFate'].filter(id => this.step(who, id)) : []; }
    // ---------------------------------------------------------------- her menu
    choices(spellIds, who = this.menuFor && this.menuFor.kind) {
      const out = super.choices(spellIds, who);
      for (const c of out) {
        const S = this.S.spells[c.id]; if (!S || !who) continue;
        const n = this.step(who, c.id), f = S.forms[Math.max(0, n - 1)]; c.step = n; c.of = S.forms.length; c.says = f.says; c.all = !!f.all; c.hold = f.hold || 0; c.power = this.powerOf(c.id, who);
        if (c.id === 'harvestMoon' && this.moon) { c.ok = false; c.why = 'the moon still pours'; }
        if (c.id === 'envoi') { c.kind = 'great'; c.ok = !this.envoiUsed; c.why = this.envoiUsed ? 'the letters are sent: once a fight' : null; }
      }
      const b = out.find(c => c.id === 'blade'); if (b && who) { b.step = bladeStep(this.R, this.st, who); b.of = this.S.blade[who].length; }
      return out;
    }
    powerOf(id, who) { const a = this.D.abilities[id], S = this.S.spells[id], f = S ? S.forms[Math.max(0, this.step(who || S.who, id) - 1)] : null; return a ? Math.round((a.power || 0) * (a.count || 1) * (f && f.x ? f.x : 1) * this.gift) : 0; }
    needsFoe(id) { const a = this.D.abilities[id]; return id === 'blade' || !!(a && (a.kind === 'spell' || a.kind === 'great')); }
    // how long it is on screen and when it lands ([length, moment]): longer the first time in a fight
    showOf(id, form) { const w = (form && form.show) || this.S.spells[id].show, first = !this.casts[id]; this.casts[id] = (this.casts[id] || 0) + 1; const [len, at] = first ? w.first : w.again; return { len, at, first, gap: (this.S.spells[id].show || {}).gap || 0.1 }; }
    hitOf(who, id, foeKey) { try { return this.R.spellHit(this.st, who, id, foeKey, { rng: this.rng }); } catch (_) { return null; } }
    // ---------------------------------------------------------------- her blows
    bolt(h, id, foe, how) {
      const S = this.S.spells[id], a = this.D.abilities[id]; if (!S) return this.other(h, id);
      const great = a.kind === 'great', n0 = this.step(h.kind, id) || 1, f = S.forms[n0 - 1], n = f.n || 1, W = this.showOf(id, f);
      if (id === 'envoi') this.envoiUsed = true; else if (great) h.greatWait = this.F.greatEvery ?? 2;
      const at = f.all ? this.live() : [foe], share = f.all && !great && at.length > 1 ? this.S.split : 1, fx = [], dmgs = [];
      const hold = (f.hold || 0) * (this.boss || this.kind === 'wraith' ? this.S.bossHold : 1);
      for (const u of at) {
        const r = this.hitOf(h.kind, id, this.ruleOf(u)), total = (r && r.ok ? r.damage : this.F.base.spell * (a.count || 1)) * (f.x || 1) * this.gift * share; dmgs.push(Math.round(total));
        for (let k = 0; k < n; k++) fx.push({ at: W.at + k * W.gap, fn: () => { if (u.hp > 0) this.hurtFoe(u, total / n, h, great ? 'great' : 'spell', id); } });
        fx.push({ at: W.at + (n - 1) * W.gap + 0.04, fn: () => {
          if (u.hp <= 0) return;
          if (hold > 0) { const was = u.gauge; u.gauge = Math.max(0, u.gauge - hold); this.ev('held', { foe: this.fi(u), id, by: +(was - u.gauge).toFixed(2) }); }
          if (f.burn) { u.burn = { left: f.burn.turns, dmg: total * f.burn.share, by: h }; this.ev('burning', { foe: this.fi(u), turns: f.burn.turns }); }
          if (f.mark) { u.mark = { left: f.mark.turns, k: f.mark.k }; this.ev('marked', { foe: this.fi(u), turns: f.mark.turns, k: f.mark.k }); }
        } });
      }
      this.ev(great ? 'great' : 'spell', { who: h.kind, id, at: foe.name, foe: this.fi(foe), foes: at.map(u => this.fi(u)), dmg: dmgs[Math.max(0, at.indexOf(foe))], n, step: n0, len: W.len, hitAt: W.at, gap: W.gap, first: W.first });
      this.act = { t: 0, len: W.len + Math.max(0, n - 3) * W.gap, fx, what: great ? 'great' : 'bolt', who: h, foe, foes: at, id, step: n0, blow: true };
      return true;
    }
    blade(h, foe) {
      const T = this.F.timing, step = bladeStep(this.R, this.st, h.kind), x = this.S.blade[h.kind][step - 1].x;
      let r = null; try { r = this.R.bladeHit(this.st, h.kind, this.ruleOf(foe), { rng: this.rng }); } catch (_) { }
      const dmg = r && r.ok ? (r.hit ? r.damage * x : 0) : this.F.base.blade[h.kind] * x;
      this.ev('blade', { who: h.kind, at: foe.name, foe: this.fi(foe), dmg: Math.round(dmg), id: 'blade', step });
      this.act = { t: 0, len: T.blade, what: 'blade', who: h, foe, step, blow: true, fx: [{ at: T.bladeHit, fn: () => { if (dmg > 0) this.hurtFoe(foe, dmg, h, 'blade', 'blade'); else this.ev('miss', { who: h.kind, foe: this.fi(foe) }); } }] };
      return true;
    }
    // ---------------------------------------------------------------- her helps
    other(h, id) {
      const S = this.S.spells[id]; if (!S) return super.other(h, id);
      const step = this.step(h.kind, id) || 1, f = S.forms[step - 1], W = this.showOf(id, f), fx = [];
      const add = (at, fn) => fx.push({ at, fn });
      if (id === 'lunarMend') add(W.at, () => this.mendBoth(h, f, step, W, fx));
      else if (id === 'brambleCradle') add(W.at, () => { this.thorns = { k: f.back * this.gift, soft: f.soft || 1, turns: S.turns ?? this.F.thornsTurns, step }; this.ev('cradle', { who: h.kind, step, k: f.back, soft: f.soft || null }); });
      else if (id === 'mirage') add(W.at, () => {
        h.dodge = f.miss; h.draws = 1; let got = 0; if (f.mends) { const was = h.light; h.light = Math.min(100, h.light + f.mends * this.gift); got = +(h.light - was).toFixed(1); }
        this.ev('mirage', { who: h.kind, step, n: f.miss, got });
      });
      else if (id === 'harvestMoon') add(W.at, () => { this.moon = { left: f.moves, x: f.x }; this.ev('harvestMoon', { who: h.kind, moves: f.moves, x: f.x }); });
      this.ev('cast', { who: h.kind, id, step, len: W.len, hitAt: W.at, first: W.first });
      const echo = id === 'lunarMend' && this.echoOf(h.kind) > 0 ? 0.7 : 0;
      this.act = { t: 0, len: Math.max(W.len, W.at + echo + 0.2), what: 'other', who: h, id, step, fx };
      return true;
    }
    echoOf(who) { try { const e = this.R.passiveEffect(this.st, who, 'healEcho'); return e.length ? Math.max(...e) / 100 : 0; } catch (_) { return 0; } }
    // a heal for both; from its third form a fallen witch gets up; Green Hands makes it more; Echo sends half again, a moment later
    mendBoth(h, f, step, W, fx) {
      let up = 0; try { up = this.R.stats(this.st, h.kind).healing || 0; } catch (_) { }
      const amt = f.heal * this.gift * (1 + up / 100), fallen = f.raise ? this.heroes.filter(u => u.down) : [];
      const give = k => this.heroes.map(u => { if (u.down || fallen.includes(u)) return 0; let mx = 100; try { mx = this.R.stats(this.st, u.kind).light; } catch (_) { } const was = u.light; u.light = Math.min(100, u.light + amt * k / mx * 100); return +(u.light - was).toFixed(1); });
      const got = give(1);
      for (const u of fallen) { u.down = false; u.light = Math.max(u.light, f.raise); u.gauge = 0; }
      this.ev('heal', { who: h.kind, id: 'lunarMend', step, amount: Math.round(amt), got });
      if (fallen.length) this.ev('revive', { who: h.kind, id: 'lunarMend', step, up: fallen.map(u => u.kind), light: f.raise });
      const k = this.echoOf(h.kind); if (k > 0) fx.push({ at: W.at + 0.6, fn: () => this.ev('echo', { who: h.kind, id: 'lunarMend', got: give(k), k }) });
    }
    // ---------------------------------------------------------------- what is on the foes and the witches
    hurtFoe(u, dmg, by, how = 'spell', id = null) {
      let k = 1;
      if (u.mark && u.mark.left > 0 && by) k *= u.mark.k;
      if (this.moon && this.act && this.act.blow && by && by.kind === 'kore' && this.act.who === by && how !== 'thorns') k *= this.moon.x;
      return super.hurtFoe(u, dmg * k, by, how, id);
    }
    hurtWitch(h, dmg, from, sweep = false) { const T = this.thorns; return super.hurtWitch(h, T && T.turns > 0 && T.soft < 1 ? dmg * T.soft : dmg, from, sweep); }
    foeAct(u) {
      if (u.burn && u.burn.left > 0) {      // Foxfire Lure: the flame bites at the start of the foe's turn
        u.burn.left--; this.ev('burn', { foe: this.fi(u), left: u.burn.left });
        this.hurtFoe(u, u.burn.dmg, u.burn.by, 'spell', 'foxfireLure'); if (u.burn.left <= 0) u.burn = null;
        if (u.hp <= 0) return this.check();
      }
      super.foeAct(u);
      if (u.mark && --u.mark.left <= 0) { u.mark = null; this.ev('markGone', { foe: this.fi(u) }); }
    }
    update(dt) {
      const had = this.act; super.update(dt);
      if (this.moon && had && !this.act && had.blow && had.who.kind === 'kore' && --this.moon.left <= 0) { this.moon = null; this.ev('moonGone'); }
    }
  };
}

// ---------------------------------------------------------------- what a player sees of it (for the pretend players)
export const growView = view => (core, spellIds) => {
  const v = view(core, spellIds);
  v.moon = core.moon ? core.moon.left : 0; v.envoiUsed = !!core.envoiUsed;
  v.foes.forEach((f, i) => { const u = core.foes[i]; f.burning = u.burn ? u.burn.left : 0; f.marked = u.mark ? u.mark.left : 0; f.gauge = u.gauge; });      // (a foe's turn bar is on the screen)
  return v;
};
