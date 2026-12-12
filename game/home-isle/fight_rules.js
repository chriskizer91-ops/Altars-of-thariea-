// Home Isle, step 4 (Dec 11, 2026): the staged fight's rules, with no drawing in them. The page (isle_fight.js) runs every
// fight through this file and only draws what it says; the virtual play testers (tests/home-isle/playtest.mjs) run the same
// file in node, so the two cannot drift apart. Christopher (Dec 11): "fight balancing is extremely important I want the
// game to be playable there should be scripts for virtual play testers".
//
// What it holds: the turn rule (Coven of the Moon Faire's wait mode: each one's bar fills while nobody acts and stops while
// anyone does; a witch whose bar fills gets her menu; witches before foes), what each choice does (Eleven Altars' rules:
// spellHit, bladeHit, heal, hurt; this game's first and full forms), the foes' turns, the Blight Wraith's threads, and the
// end. Luck comes from one seed, so a fight can be played again exactly. Every number: fights.json and the rule files.
//
// Time inside a fight is the fight's own: update(dt) moves it on. An action takes a set time (fights.json timing) and its
// effects land at set moments in it, whatever the page draws meanwhile.

// ---------------------------------------------------------------- luck from a seed (mulberry32: small, the same everywhere)
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const NAME = { io: 'Io', kore: 'Kore' };

export class FightCore {
  // o: { R, A, F, st, kind: 'snarls' | 'wraith', nFoes, seed, heroes?, foes?, now?, on? }
  //   heroes / foes: objects to fill in (the page passes its own, with what it draws attached); light is 0 to 100 (%)
  //   now(): the clock written on each event (the page's; the fight's own by default); on(ev): told of every event
  constructor(o) {
    const { R, A, F } = o; this.R = R; this.A = A; this.F = F; this.D = R.D; this.st = o.st; this.kind = o.kind;
    this.seed = (o.seed ?? Math.floor(Math.random() * 4294967296)) >>> 0; this.rng = seeded(this.seed);
    this.boss = o.boss || null;      // (a gate boss's setting: bossSetting() in boss_rules.js; its numbers replace fights.json's)
    this.t = 0; this.now = o.now || (() => this.t); this.on = o.on || null; this.events = o.events || [];
    this.act = null; this.menuFor = null; this.thorns = null; this.over = null; this.result = null; this.log = [];
    this.seen = { io: { hit: 0, sweep: 0 }, kore: { hit: 0, sweep: 0 } };      // (the biggest blows she has seen land on each witch, in % of her light: the numbers pop up over her)
    const H = o.heroes || [{ kind: 'io', light: 100 }, { kind: 'kore', light: 100 }];
    this.heroes = H.map(h => Object.assign(h, { side: 'hero', gauge: 0.5 + this.rng() * 0.3, down: h.light <= 0, dodge: 0 }));
    const fs = this.D.foes;
    if (this.kind === 'wraith') {
      const f = fs.wraith, u = (o.foes && o.foes[0]) || {};
      this.foes = [Object.assign(u, { side: 'foe', key: 'wraith', name: f.name, hp: f.curse, max: f.curse, threads: f.threads, threadsLeft: f.threads, frayed: false, gauge: 0.2, turns: 0 })];
    } else {
      const n = o.nFoes || 1, f = fs.snarl;
      this.foes = [];
      for (let i = 0; i < n; i++) { const u = (o.foes && o.foes[i]) || {}; this.foes.push(Object.assign(u, { side: 'foe', key: 'snarl', name: n > 1 ? `${f.name} ${i + 1}` : f.name, hp: f.curse, max: f.curse, gauge: this.rng() * 0.4, turns: 0 })); }
    }
  }
  ev(what, d = {}) { const e = { t: this.now(), ct: +this.t.toFixed(4), what, ...d }; this.events.push(e); if (this.on) this.on(e); return e; }
  live() { return this.foes.filter(u => u.hp > 0); }
  // ---------------------------------------------------------------- the clock
  update(dt) {
    this.t += dt;
    if (this.over) { this.over.t -= dt; if (this.over.t <= 0 && !this.over.done) { this.over.done = true; this.result = this.over.result; this.ev('over', { result: this.over.result }); } return; }
    if (this.act) {
      const a = this.act; a.t += dt;
      for (const fx of a.fx) if (!fx.done && a.t >= fx.at) { fx.done = true; fx.fn(); }
      if (a.t >= a.len) { this.act = null; if (a.end) a.end(); this.check(); }
      return;
    }
    if (this.menuFor) return;                     // wait mode: the bars stop while she chooses
    const G = this.F.gauge, W = this.F.wraith, Bo = this.boss;
    for (const u of [...this.heroes, ...this.foes]) if (!this.downU(u)) u.gauge = Math.min(1, u.gauge + dt / (((u.key === 'wraith' && Bo ? Bo.gauge : G[u.side === 'hero' ? u.kind : u.key]) || 3.5) * (u.key === 'wraith' ? 1 - W.rage * (1 - u.hp / u.max) : 1)));      // (the wraith: faster as its curse wears down)
    const h = this.heroes.find(u => !u.down && u.gauge >= 1);
    if (h) return this.openMenu(h);
    const f = this.foes.find(u => u.hp > 0 && u.gauge >= 1);
    if (f) { f.gauge = 0; this.foeAct(f); }
  }
  downU(u) { return u.side === 'hero' ? u.down : u.hp <= 0; }
  check() {
    if (this.over) return;
    if (this.foes.every(u => u.hp <= 0)) { this.over = { result: 'won', t: this.kind === 'wraith' ? 3.6 : 2.0 }; this.ev('won'); }
    else if (this.heroes.every(u => u.down)) { this.over = { result: 'lost', t: 1.6 }; this.ev('lost'); }
  }
  // ---------------------------------------------------------------- her turn
  openMenu(h) { this.menuFor = h; this.ev('menu', { who: h.kind }); }
  // what her menu shows: spells (the list given, from spell_list.js), then Blade, then Run (not against the wraith)
  choices(spellIds) {
    const D = this.D, out = spellIds.map(id => { const a = D.abilities[id]; return { id, name: a.name, kind: a.kind, ok: a.kind !== 'field', power: (a.power || 0) * (a.count || 1) }; });      // (power: what its card in Gear says)
    out.push({ id: 'blade', name: 'Blade', kind: 'blade', ok: true });
    if (this.kind !== 'wraith') out.push({ id: 'run', name: 'Run', kind: 'run', ok: true });
    return out;
  }
  needsFoe(id) { const a = this.D.abilities[id]; return id === 'blade' || (a && a.kind === 'spell'); }
  // she chooses: id (a spell, 'blade' or 'run') at foe (one of this.foes; the first live one if not given)
  choose(id, foe) {
    const h = this.menuFor; if (!h || this.act || this.over) return false;
    if (!this.needsFoe(id)) foe = null;      // (a heal, a guard, Run: at no one)
    else if (!foe || foe.hp <= 0) foe = this.live()[0];
    this.menuFor = null; h.gauge = 0;
    this.log.push({ t: +this.t.toFixed(3), who: h.kind, id, foe: foe ? this.foes.indexOf(foe) : null });
    this.ev('act', { who: h.kind, id, at: foe ? foe.name : null, foe: foe ? this.foes.indexOf(foe) : null });
    if (id === 'run') return this.run(h);
    if (id === 'blade') return this.blade(h, foe);
    const a = this.D.abilities[id];
    if (a.kind === 'spell') return this.bolt(h, id, foe);
    return this.other(h, id);
  }
  bolt(h, id, foe) {
    const T = this.F.timing, a = this.D.abilities[id];
    let r = null; try { r = this.R.spellHit(this.st, h.kind, id, foe.key, { rng: this.rng }); } catch (_) { }
    const total = r && r.ok ? r.damage : this.F.base.spell * (a.count || 1), n = id === 'jestSparks' ? 3 : 1;
    this.ev('spell', { who: h.kind, id, at: foe.name, foe: this.foes.indexOf(foe), dmg: Math.round(total), n });
    const fx = [];
    for (let k = 0; k < n; k++) fx.push({ at: T.boltFire + T.boltFly + k * T.boltGap, fn: () => { if (foe.hp > 0) this.hurtFoe(foe, total / n, h, 'spell', id); } });
    this.act = { t: 0, len: T.bolt, fx, what: 'bolt', who: h, foe, id };
    return true;
  }
  blade(h, foe) {
    const T = this.F.timing;
    let r = null; try { r = this.R.bladeHit(this.st, h.kind, foe.key, { rng: this.rng }); } catch (_) { }
    const dmg = r && r.ok ? (r.hit ? r.damage : 0) : this.F.base.blade[h.kind];
    this.ev('blade', { who: h.kind, at: foe.name, foe: this.foes.indexOf(foe), dmg: Math.round(dmg) });
    this.act = { t: 0, len: T.blade, what: 'blade', who: h, foe, fx: [{ at: T.bladeHit, fn: () => { if (dmg > 0) this.hurtFoe(foe, dmg, h, 'blade', 'blade'); else this.ev('miss', { who: h.kind, foe: this.foes.indexOf(foe) }); } }] };
    return true;
  }
  other(h, id) {
    const T = this.F.timing, D = this.D, a = D.abilities[id], st = this.st, form = this.A.formOf(st, h.kind, id), k = form === 'first' ? (D.levels.firstForm ?? 0.6) : 1;
    let amt = 0;
    if (a.kind === 'heal') { if (id === 'lunarMend' && a.forms) amt = a.forms.full.heal * k; else { try { const r = this.R.heal(st, h.kind, id, { rng: this.rng }); amt = r.ok ? r.amount : 0; } catch (_) { amt = 60; } } }
    if (!Number.isFinite(amt)) amt = 0;      // (Dec 11: a heal the rules refused gave no number, and the light became NaN)
    this.act = { t: 0, len: T.other, what: 'other', who: h, id, fx: [{ at: T.otherAt, fn: () => {
      if (a.kind === 'heal') {
        const got = [];
        for (const u of this.heroes) { if (u.down) { got.push(0); continue; } let mx = 100; try { mx = this.R.stats(st, u.kind).light; } catch (_) { } const before = u.light; u.light = Math.min(100, u.light + amt / mx * 100); got.push(u.light - before); }
        this.ev('heal', { who: h.kind, id, form, amount: Math.round(amt), got: got.map(x => +x.toFixed(1)) });
      } else if (id === 'brambleCradle' && a.forms) { this.thorns = { k: a.forms.full.thorns * k, turns: this.F.thornsTurns, form }; this.ev('cradle', { who: h.kind, form, k: this.thorns.k }); }
      else if (id === 'mirage') { h.dodge = this.F.mirageTurns; this.ev('mirage', { who: h.kind }); }
      else this.ev('nothing', { who: h.kind, id });
    } }] };
    return true;
  }
  run(h) {
    const ok = this.rng() < this.F.run;
    this.ev('run', { who: h.kind, ok });
    this.act = { t: 0, len: this.F.timing.run, what: 'run', who: h, fx: [], end: () => { if (ok) { this.over = { result: 'fled', t: 0.8 }; this.ev('fled'); } else this.ev('noWayOut'); } };
    return true;
  }
  // ---------------------------------------------------------------- the foes' curse
  hurtFoe(u, dmg, by, how = 'spell', id = null) {
    if (u.hp <= 0) return;
    if (u.key === 'wraith') return this.hurtWraith(u, dmg, how, id, by);
    const was = u.hp; u.hp = Math.max(0, u.hp - dmg);
    this.ev('hit', { foe: this.foes.indexOf(u), dmg: +(was - u.hp).toFixed(1), how, id, by: by && by.kind });
    if (u.hp <= 0) this.cut(u);
  }
  // the Blight Wraith's threads (Eleven Altars' lore, docs/lore/5-encounters.md: "cut with blades ... unwoven with spells"):
  // spells (and thorns) unweave the thread in front, its share of the curse, down to nothing; then it frays and a Blade cut
  // snaps it. A Blade on a thread still whole only glances (fights.json wraith.bladeWhole), and no hit goes past a frayed
  // thread until it is cut.
  hurtWraith(u, dmg, how, id, by) {
    const each = u.max / u.threads, left = u.threadsLeft ?? u.threads, floor = (left - 1) * each, fi = this.foes.indexOf(u);
    if (how === 'blade' && u.frayed) {
      u.frayed = false; u.threadsLeft = left - 1; const was = u.hp; u.hp = floor;
      this.ev('thread', { foe: fi, left: u.threadsLeft, dmg: +(was - u.hp).toFixed(1), id, by: by && by.kind });
      if (u.hp <= 0) this.cut(u);
      else if (this.boss && this.boss.retort) { u.gauge = 1; this.ev('retort', { foe: fi }); }      // (Hard, Crazy: it strikes back at once)
      return;
    }
    const amt = how === 'blade' ? dmg * this.F.wraith.bladeWhole : dmg, was = u.hp, hold = Math.max(floor, left === 1 ? 1 : 0);      // (the last thread holds on to 1 curse till a Blade cuts it)
    u.hp = Math.max(hold, u.hp - amt);
    this.ev('unweave', { foe: fi, how, id, dmg: +(was - u.hp).toFixed(1), by: by && by.kind, glance: how === 'blade' });
    if (u.hp <= hold + 0.01 && !u.frayed) { u.frayed = true; this.ev('frayed', { foe: fi, left }); }
  }
  cut(u) { this.ev('cut', { who: u.name, foe: this.foes.indexOf(u), key: u.key, xp: u.key === 'wraith' ? this.D.xp.cutEntity : this.D.xp.cutSnarl }); }
  // ---------------------------------------------------------------- the foes' turn
  foeAct(u) {
    const live = this.heroes.filter(h => !h.down); if (!live.length) return;
    const T = this.F.timing; u.turns = (u.turns || 0) + 1;
    if (u.key === 'wraith') {
      const W = { ...this.F.wraith, ...(this.boss || {}) }, sweep = u.turns % W.sweepEvery === 0, targets = sweep ? live : [live[Math.floor(this.rng() * live.length)]];
      if (u.frayed && W.mend > 0) {      // (Crazy: a frayed thread left uncut mends a little, and is whole again)
        const each = u.max / u.threads, left = u.threadsLeft ?? u.threads, top = left * each, was = u.hp;
        u.hp = Math.min(top, u.hp + W.mend); u.frayed = false; this.ev('mend', { foe: this.foes.indexOf(u), dmg: +(u.hp - was).toFixed(1) });
      }
      this.ev('wraithAct', { sweep, foe: this.foes.indexOf(u), targets: targets.map(h => h.kind) });
      this.act = { t: 0, len: T.wraith, what: 'wraith', foe: u, sweep, targets, fx: [{ at: T.wraithHit, fn: () => { for (const h of targets) this.hurtWitch(h, sweep ? W.sweep : W.hit, u, sweep); } }] };
      return;
    }
    const h = live[Math.floor(this.rng() * live.length)];
    this.ev('lunge', { foe: this.foes.indexOf(u), target: h.kind });
    this.act = { t: 0, len: this.F.snarl.lunge + 0.5, what: 'lunge', foe: u, target: h, fx: [{ at: this.F.snarl.lunge * 0.5, fn: () => this.hurtWitch(h, this.F.snarl.hit, u) }] };
  }
  hurtWitch(h, dmg, from, sweep = false) {
    const st = this.st;
    if (h.down) return;
    if (h.dodge > 0) { h.dodge--; this.ev('dodged', { who: h.kind }); return; }
    let pct = dmg; try { const mx = this.R.stats(st, h.kind).light; st.witches[h.kind].light = Math.max(1, h.light) / 100 * mx; st.witches[h.kind].fainted = false; pct = this.R.hurt(st, h.kind, dmg).taken / mx * 100; } catch (_) { }
    h.light = Math.max(0, h.light - pct); const sn = this.seen[h.kind]; if (sn) sn[sweep ? 'sweep' : 'hit'] = Math.max(sn[sweep ? 'sweep' : 'hit'], pct);
    this.ev('hurt', { who: h.kind, pct: +pct.toFixed(1), by: from.name, foe: this.foes.indexOf(from) });
    if (this.thorns && this.thorns.turns > 0 && from.hp > 0) { this.thorns.turns--; const th = dmg * this.thorns.k; this.ev('thorns', { k: this.thorns.k, dmg: +th.toFixed(1), foe: this.foes.indexOf(from) }); this.hurtFoe(from, th, null, 'thorns', 'brambleCradle'); }
    if (h.light <= 0) { h.down = true; this.ev('down', { who: h.kind }); }
  }
}

// ---------------------------------------------------------------- what a player sees (for the virtual play testers)
// Only what is on the screen: her menu, the bars (light and turn), the foes' names and curse bars, "frayed" on the wraith's
// bar, and how many times each foe has acted (she has watched every blow).
export function playerView(core, spellIds) {
  const h = core.menuFor;
  return {
    who: h ? h.kind : null, kind: core.kind,
    menu: h ? core.choices(spellIds) : [],
    heroes: core.heroes.map(u => ({ kind: u.kind, light: Math.round(u.light), down: u.down })),
    foes: core.foes.map((u, i) => ({ i, name: u.name, bar: u.hp / u.max, down: u.hp <= 0, threads: u.key === 'wraith' ? (u.threadsLeft ?? u.threads) : null, frayed: !!u.frayed, acted: u.turns || 0, sweepEvery: u.key === 'wraith' ? ((core.boss && core.boss.sweepEvery) || core.F.wraith.sweepEvery) : null })),      // (sweepEvery: she has watched its sweeps)
    thorns: !!(core.thorns && core.thorns.turns > 0),
    seen: JSON.parse(JSON.stringify(core.seen)), dodge: core.heroes.map(u => u.dodge || 0),
  };
}
