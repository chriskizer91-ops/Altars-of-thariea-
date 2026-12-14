// The Glass Desert, step 4 (Dec 14, 2026): copied from Mirrormere's fight_core.js (game/mirrormere/, read only), unchanged
// except where marked "Altars (Glass Desert):". What the desert adds, all of it driven by its table (glass_fights.json):
//   - the Turn: a foe row with 'turnEvery' does not strike every that-many of its turns but turns itself over, and for
//     'turnFor' seconds the witches' bars fill at 'turnSlow' (Eleven Altars' lore: "when it Turns over, everything slows and
//     the witches must use Sandglass to keep pace"; the hourglass husk: "for a moment everything near it runs slow")
//   - Sandglass in a fight (the table's 'inFight'): a travel spell the desert lets into her menu. Cast, it ends a Turn's
//     slow at once and for its seconds (more with Starwise switched on) the foes' bars fill at its pace; then it gathers
//     for 'every' of her turns (her menu line says 'gathering')
//   - Heat-Shimmer (the shared tables: a passive, 'firstMiss'): switched on, the first blow at her in each fight misses
// Mirrormere's own header follows.
//
// Mirrormere, step 4 (Dec 14, 2026): a staged fight's rules, with no drawing in them, made to be copied by every land.
// Home Isle's fight_rules.js (game/home-isle, read only) is the start: the same turn rule (Coven of the Moon Faire's wait
// mode: each one's bar fills while nobody acts and stops while anyone does; a witch whose bar fills gets her menu; witches
// before foes), the same choices (Eleven Altars' rules: spellHit, bladeHit, heal, hurt; this game's first and full forms),
// the same events, the same luck from one seed. What changes: NOTHING about a land's foes is written here. Every foe is a
// row in the land's fight table (Mirrormere: mere_fights.json 'foes'), and its row says which of four rules it follows:
//   plain    a curse bar; spells and Blade wear it down (a snarl, a mirrorling)
//   threads  Home Isle's Blight Wraith rule: spells unweave the thread in front, a Blade snaps a frayed one
//   parts    a great Gnaw fought in parts, one after another (Eleven Altars' False Moon: blades for its rim, spells for
//            its spokes, a great ritual for its heart); each part takes a share of each kind of hit ('bite')
// and its blows: 'hit' on one witch, 'sweep' on both every 'sweepEvery' of its turns, 'bites' blows in one turn, 'pullEvery'
// (the land's pull: both witches' bars set back), 'fits' (its bar fills at a different speed each turn), 'rage' (faster as
// its curse wears down), 'retort' (strikes back at once when a thread or part goes), 'mend'. A gate boss's four settings
// lay their numbers over the rows (the table's 'gate.settings'). To use this for another land: copy this file unchanged,
// write the land's own table with the same shape, and draw what the events say.
//
// Time inside a fight is the fight's own: update(dt) moves it on. An action takes a set time (the table's 'timing') and its
// effects land at set moments in it, whatever the page draws meanwhile; so the page and the virtual play testers
// (tests/mirrormere/playtest.mjs) cannot drift apart.

// ---------------------------------------------------------------- luck from a seed (mulberry32: small, the same everywhere)
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const NAME = { io: 'Io', kore: 'Kore' };
const clone = o => JSON.parse(JSON.stringify(o));

// a foe's row with a setting's numbers laid over it (F.gate.settings[setting][key]); null setting: the row as it is
export function foeSpec(F, key, setting = null) {
  const row = F.foes[key]; if (!row) throw new Error('no foe ' + key + ' in the fight table');
  const over = setting && F.gate && F.gate.settings && F.gate.settings[setting] ? F.gate.settings[setting][key] : null;
  const out = { key, ...clone(row), ...(over ? clone(over) : {}) };
  if (over && over.parts && row.parts) out.parts = row.parts.map((p, i) => ({ ...p, ...(over.parts[i] || {}) }));      // (a setting may change a part's share)
  return out;
}
// a gate's fights in order, at a setting: [{ foes: [key], boss: true, setting }]
export function gateFights(F, setting) { return F.gate.order.map(k => ({ foes: [k], boss: true, setting, words: F.foes[k].name })); }

export class FightCore {
  // o: { R, A, F, st, foes: [key, ...] (rows in F.foes), boss (no running; a gate fight), setting (a gate boss's setting),
  //      seed, heroes?, foeObjs?, now?, on?, events?, light? ({ io, kore }: % of her light at the start; 100 if not given) }
  //   heroes / foeObjs: objects to fill in (the page passes its own, with what it draws attached)
  constructor(o) {
    const { R, A, F } = o; this.R = R; this.A = A; this.F = F; this.D = R.D; this.st = o.st;
    this.boss = !!o.boss; this.setting = o.setting || null; this.kind = this.boss ? 'boss' : 'pack';
    this.seed = (o.seed ?? Math.floor(Math.random() * 4294967296)) >>> 0; this.rng = seeded(this.seed);
    this.t = 0; this.now = o.now || (() => this.t); this.on = o.on || null; this.events = o.events || [];
    this.act = null; this.menuFor = null; this.thorns = null; this.over = null; this.result = null; this.log = [];
    this.seen = { io: { hit: 0, sweep: 0 }, kore: { hit: 0, sweep: 0 } };      // (the biggest blows she has seen land on each witch, in % of her light)
    const L = o.light || {}, H = o.heroes || [{ kind: 'io' }, { kind: 'kore' }];
    this.heroes = H.map(h => Object.assign(h, { side: 'hero', light: h.light ?? L[h.kind] ?? 100, gauge: 0.5 + this.rng() * 0.3, dodge: 0, greatWait: 0 }));
    for (const h of this.heroes) h.down = h.light <= 0;
    // Altars (Glass Desert): the Turn's slow on the witches ({ k, t }), Sandglass's slow on the foes (seconds left),
    // Heat-Shimmer (the first blow at her misses), Sandglass gathering (her turns)
    this.slowW = null; this.slowF = 0; this.sgFor = 0;
    for (const h of this.heroes) { h.sandWait = 0; if (this.firstMiss(h.kind)) { h.dodge = 1; h.shimmer = true; } }
    const keys = o.foes || ['snarl'], count = {}, seenK = {};
    for (const k of keys) count[k] = (count[k] || 0) + 1;
    this.foes = keys.map((k, i) => {
      const s = foeSpec(F, k, this.boss ? this.setting : null), u = (o.foeObjs && o.foeObjs[i]) || {}, n = (seenK[k] = (seenK[k] || 0) + 1);
      const f = this.D.foes[s.rules] || {}, name = s.name || f.name || k;
      const base = { side: 'foe', key: k, rules: s.rules, spec: s, name: count[k] > 1 ? `${name} ${n}` : name, gauge: (s.gauge0 ?? this.rng() * 0.4), turns: 0, speed: 1 };
      if (s.rule === 'parts') {
        const parts = s.parts.map(p => ({ id: p.id, name: p.name, bite: p.bite, how: p.how, hp: p.curse, max: p.curse }));
        return Object.assign(u, base, { parts, partI: 0, hp: parts.reduce((a, p) => a + p.hp, 0), max: parts.reduce((a, p) => a + p.max, 0) });
      }
      const curse = s.curse ?? f.curse ?? 100;
      if (s.rule === 'threads') return Object.assign(u, base, { hp: curse, max: curse, threads: s.threads ?? f.threads ?? 4, threadsLeft: s.threads ?? f.threads ?? 4, frayed: false });
      return Object.assign(u, base, { hp: curse, max: curse });
    });
    this.greatsHere = this.foes.some(u => u.spec.greats);
  }
  // Altars (Glass Desert): Heat-Shimmer switched on (its effect 'firstMiss', through the shared tables)
  firstMiss(who) { try { return this.R.activePassives(this.st, who).some(id => { const a = this.D.abilities[id]; return a && a.effect && a.effect.firstMiss; }); } catch (_) { return false; } }
  starwise() { return ['io', 'kore'].some(k => { try { return this.R.activePassives(this.st, k).includes('starwise'); } catch (_) { return ((this.st.witches[k] || {}).passives || []).includes('starwise'); } }); }      // (Starwise set as a passive, or worn: the Astrolabe Bangle)
  ev(what, d = {}) { const e = { t: this.now(), ct: +this.t.toFixed(4), what, ...d }; this.events.push(e); if (this.on) this.on(e); return e; }
  live() { return this.foes.filter(u => u.hp > 0); }
  fi(u) { return this.foes.indexOf(u); }
  part(u) { return u.parts ? u.parts[u.partI] : null; }
  // ---------------------------------------------------------------- the clock
  update(dt) {
    this.t += dt;
    if (this.over) { this.over.t -= dt; if (this.over.t <= 0 && !this.over.done) { this.over.done = true; this.result = this.over.result; this.ev('over', { result: this.over.result }); } return; }
    // Altars (Glass Desert): the Turn's slow and Sandglass run out in the fight's own time (not while her menu waits)
    if (!this.menuFor) {
      if (this.slowW) { this.slowW.t -= dt; if (this.slowW.t <= 0) { this.slowW = null; this.ev('turnEnd'); } }
      if (this.slowF > 0) { this.slowF -= dt; if (this.slowF <= 0) { this.slowF = 0; this.ev('sandglassEnd'); } }
    }
    if (this.act) {
      const a = this.act; a.t += dt;
      for (const fx of a.fx) if (!fx.done && a.t >= fx.at) { fx.done = true; fx.fn(); }
      if (a.t >= a.len) { this.act = null; if (a.end) a.end(); this.check(); }
      return;
    }
    if (this.menuFor) return;                     // wait mode: the bars stop while she chooses
    const G = this.F.gauge;
    const wk = this.slowW ? this.slowW.k : 1, fk = this.slowF > 0 ? ((this.F.inFight && this.F.inFight.sandglass && this.F.inFight.sandglass.pace) || 1 / 3) : 1;      // Altars (Glass Desert): the Turn, Sandglass
    for (const u of this.heroes) if (!u.down) u.gauge = Math.min(1, u.gauge + dt * wk / (G[u.kind] || 3.2));
    for (const u of this.foes) if (u.hp > 0) { const s = u.spec, rage = s.rage ? 1 - s.rage * (1 - u.hp / u.max) : 1; u.gauge = Math.min(1, u.gauge + dt * fk * u.speed / ((s.gauge || 3.6) * rage)); }
    const h = this.heroes.find(u => !u.down && u.gauge >= 1);
    if (h) return this.openMenu(h);
    const f = this.foes.find(u => u.hp > 0 && u.gauge >= 1);
    if (f) { f.gauge = 0; this.foeAct(f); }
  }
  check() {
    if (this.over) return;
    if (this.foes.every(u => u.hp <= 0)) { this.over = { result: 'won', t: this.boss ? 3.0 : 2.0 }; this.ev('won'); }
    else if (this.heroes.every(u => u.down)) { this.over = { result: 'lost', t: 1.6 }; this.ev('lost'); }
  }
  // ---------------------------------------------------------------- her turn
  openMenu(h) { this.menuFor = h; this.ev('menu', { who: h.kind }); }
  greats(who) { if (!this.greatsHere) return []; return this.R.available(this.st, who).filter(id => { const a = this.D.abilities[id]; return a && a.kind === 'great' && !a.witchingOnly; }); }
  // what her menu shows: her spells (the list given: the land's spell list), a great Gnaw's great rituals, Blade, Run (not at a gate)
  choices(spellIds, who = this.menuFor && this.menuFor.kind) {
    const D = this.D, h = this.heroes.find(x => x.kind === who);
    const IF = this.F.inFight || {};      // Altars (Glass Desert): a travel spell the land lets into a fight (Sandglass), gathering after it is cast
    const out = spellIds.map(id => { const a = D.abilities[id]; if (IF[id]) { const wt = h ? h.sandWait : 0; return { id, name: a.name, kind: 'time', ok: wt <= 0, power: 0, why: wt > 0 ? `gathering: ${wt} more turn${wt > 1 ? 's' : ''}` : null }; } return { id, name: a.name, kind: a.kind, ok: a.kind !== 'field', power: this.powerOf(id), why: a.kind === 'field' ? 'a travel spell, not for a fight' : null }; });
    for (const id of who ? this.greats(who) : []) { const a = D.abilities[id], wait = h ? h.greatWait : 0; out.push({ id, name: a.name, kind: 'great', ok: wait <= 0, power: a.power, why: wait > 0 ? `gathering: ${wait} more turn${wait > 1 ? 's' : ''}` : null }); }
    out.push({ id: 'blade', name: 'Blade', kind: 'blade', ok: true });
    if (!this.boss) out.push({ id: 'run', name: 'Run', kind: 'run', ok: true });
    return out;
  }
  powerOf(id) { const a = this.D.abilities[id]; return a ? (a.power || 0) * (a.count || 1) : 0; }      // (what its card in Gear says)
  needsFoe(id) { const a = this.D.abilities[id]; return id === 'blade' || (a && (a.kind === 'spell' || a.kind === 'great' || a.kind === 'blade')); }
  // she chooses: id (a spell, a great ritual, 'blade' or 'run') at foe (one of this.foes; the first live one if not given)
  choose(id, foe) {
    const h = this.menuFor; if (!h || this.act || this.over) return false;
    if (!this.needsFoe(id)) foe = null;
    else if (!foe || foe.hp <= 0) foe = this.live()[0];
    this.menuFor = null; h.gauge = 0; if (h.greatWait > 0) h.greatWait--; if (h.sandWait > 0) h.sandWait--;
    this.log.push({ t: +this.t.toFixed(3), who: h.kind, id, foe: foe ? this.fi(foe) : null });
    this.ev('act', { who: h.kind, id, at: foe ? foe.name : null, foe: foe ? this.fi(foe) : null });
    if (id === 'run') return this.run(h);
    if (id === 'blade') return this.blade(h, foe, null);
    const a = this.D.abilities[id];
    if (a.kind === 'great') { h.greatWait = this.F.greatEvery ?? 2; return this.bolt(h, id, foe, 'great'); }
    if (a.kind === 'spell') return this.bolt(h, id, foe, 'spell');
    if (a.kind === 'blade') return this.blade(h, foe, id);      // (a blade art cast from her menu: Crescent Cut)
    if (this.F.inFight && this.F.inFight[id]) return this.timeSpell(h, id);      // Altars (Glass Desert): Sandglass
    return this.other(h, id);
  }
  form(who, id) { const a = this.D.abilities[id]; return a && a.forms ? (this.A.formOf(this.st, who, id) === 'first' ? 'first' : 'full') : null; }
  // the rules' hit for a spell. A spell she casts in its first form (an altar piece's, before it is hers) is not hers in
  // the rules yet, so it is reckoned as hers for that one hit; its first form is fewer moon blades, or 0.6 of the hit
  hitOf(who, id, foeKey) {
    let r = null; try { r = this.R.spellHit(this.st, who, id, foeKey, { rng: this.rng }); } catch (_) { }
    if ((!r || !r.ok) && this.form(who, id) === 'first') { const L = this.st.witches[who].learned; L.push(id); try { r = this.R.spellHit(this.st, who, id, foeKey, { rng: this.rng }); } catch (_) { } L.splice(L.lastIndexOf(id), 1); }
    return r;
  }
  bolt(h, id, foe, how) {
    const T = this.F.timing, a = this.D.abilities[id], form = this.form(h.kind, id), fk = this.D.levels.firstForm ?? 0.6;
    // Crescent Blades: its power (11, mere_tables.json: 'between Undertow (10) and a great ritual') is the whole spell's,
    // shared by its moon blades; in first form 3 of the 5 fly, so 3/5 of it lands (as a first-form heal gives 0.6 of its heal)
    const full = a.forms && a.forms.full && a.forms.full.blades, blades = full ? (form === 'first' ? Math.round(full * fk) : full) : 0;
    const r = this.hitOf(h.kind, id, foe.rules);
    let total = r && r.ok ? r.damage * (full ? blades / full : form === 'first' ? fk : 1) : this.F.base.spell * (a.count || 1);
    const n = blades || a.count || 1, len = how === 'great' ? T.great : T.bolt;
    this.ev(how === 'great' ? 'great' : 'spell', { who: h.kind, id, at: foe.name, foe: this.fi(foe), dmg: Math.round(total), n, form });
    const fx = [], at0 = how === 'great' ? T.greatAt : T.boltFire + T.boltFly;
    for (let k = 0; k < n; k++) fx.push({ at: at0 + k * T.boltGap, fn: () => { if (foe.hp > 0) this.hurtFoe(foe, total / n, h, how, id); } });
    this.act = { t: 0, len: len + Math.max(0, n - 3) * T.boltGap, fx, what: how === 'great' ? 'great' : 'bolt', who: h, foe, id };
    return true;
  }
  blade(h, foe, art) {
    const T = this.F.timing;
    let r = null; try { r = this.R.bladeHit(this.st, h.kind, foe.rules, art ? { rng: this.rng, move: art } : { rng: this.rng }); } catch (_) { }
    const dmg = r && r.ok ? (r.hit ? r.damage : 0) : this.F.base.blade[h.kind];
    this.ev('blade', { who: h.kind, at: foe.name, foe: this.fi(foe), dmg: Math.round(dmg), id: art || 'blade' });
    this.act = { t: 0, len: T.blade, what: 'blade', who: h, foe, fx: [{ at: T.bladeHit, fn: () => { if (dmg > 0) this.hurtFoe(foe, dmg, h, 'blade', art || 'blade'); else this.ev('miss', { who: h.kind, foe: this.fi(foe) }); } }] };
    return true;
  }
  other(h, id) {
    const T = this.F.timing, D = this.D, a = D.abilities[id], st = this.st, form = this.A.formOf(st, h.kind, id), k = form === 'first' ? (D.levels.firstForm ?? 0.6) : 1;
    const HL = (this.F.heals || {})[id] || {};
    let amt = 0;
    if (a.kind === 'heal') { if (a.forms && a.forms.full && a.forms.full.heal) amt = a.forms.full.heal * k; else { try { const r = this.R.heal(st, h.kind, id, { rng: this.rng }); amt = r.ok ? r.amount : 0; } catch (_) { amt = 60; } } }
    if (!Number.isFinite(amt)) amt = 0;
    const len = (T.slow && T.slow[id]) || T.other;
    this.act = { t: 0, len, what: 'other', who: h, id, fx: [{ at: Math.min(len - 0.1, T.otherAt * len / T.other), fn: () => {
      if (a.kind === 'heal') {
        const live = this.heroes.filter(u => !u.down), one = HL.one ? live.sort((x, y) => x.light - y.light)[0] : null, got = [];
        for (const u of this.heroes) { if (u.down || (one && u !== one)) { got.push(0); continue; } let mx = 100; try { mx = this.R.stats(st, u.kind).light; } catch (_) { } const before = u.light; u.light = Math.min(100, u.light + amt / mx * 100); got.push(u.light - before); }
        this.ev('heal', { who: h.kind, id, form, amount: Math.round(amt), got: got.map(x => +x.toFixed(1)), one: one ? one.kind : null });
      } else if (id === 'brambleCradle' && a.forms) { this.thorns = { k: a.forms.full.thorns * k, turns: this.F.thornsTurns, form }; this.ev('cradle', { who: h.kind, form, k: this.thorns.k }); }
      else if (id === 'mirage') { h.dodge = this.F.mirageTurns; this.ev('mirage', { who: h.kind }); }
      else this.ev('nothing', { who: h.kind, id });
    } }] };
    return true;
  }
  // Altars (Glass Desert): Sandglass in a fight: the Turn's slow on the witches ends at once, and the foes run at its pace
  // for its seconds (Starwise switched on: its longer seconds, as in the world); then it gathers for 'every' of her turns
  timeSpell(h, id) {
    const T = this.F.timing, S = this.F.inFight[id], len = (T.slow && T.slow[id]) || T.other;
    h.sandWait = S.every ?? 2;
    this.act = { t: 0, len, what: 'other', who: h, id, fx: [{ at: Math.min(len - 0.1, T.otherAt * len / T.other), fn: () => {
      const secs = this.starwise() ? (S.starwise ?? S.seconds) : S.seconds, freed = !!this.slowW;
      this.slowW = null; this.slowF = Math.max(this.slowF, secs); this.sgFor = secs;
      this.ev('sandglass', { who: h.kind, id, secs, freed, pace: S.pace });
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
    if (u.spec.rule === 'threads') return this.hurtThreads(u, dmg, how, id, by);
    if (u.spec.rule === 'parts') return this.hurtParts(u, dmg, how, id, by);
    const k = u.spec.bite ? (u.spec.bite[how] ?? u.spec.bite.other ?? 1) : 1;
    const was = u.hp; u.hp = Math.max(0, u.hp - dmg * k);
    this.ev('hit', { foe: this.fi(u), dmg: +(was - u.hp).toFixed(1), how, id, by: by && by.kind, glance: k < 0.5 });
    if (u.hp <= 0) this.cut(u);
  }
  // a great Gnaw in parts: the part in front takes its share of each kind of hit; worn through, the next is bared
  hurtParts(u, dmg, how, id, by) {
    const p = this.part(u), fi = this.fi(u); if (!p) return;
    const k = p.bite[how] ?? (how === 'thorns' ? p.bite.spell : null) ?? p.bite.other ?? 0, amt = Math.min(p.hp, dmg * k), was = u.hp;
    p.hp -= amt; u.hp -= amt;
    this.ev('hit', { foe: fi, dmg: +(was - u.hp).toFixed(1), how, id, by: by && by.kind, part: p.id, glance: k < 0.5 });
    if (p.hp <= 0.001) {
      p.hp = 0; u.partI++;
      const next = this.part(u);
      if (!next) { u.hp = 0; this.cut(u); return; }
      this.ev('part', { foe: fi, gone: p.id, next: next.id, name: next.name, how: next.how });
      if (u.spec.retort) { u.gauge = 1; this.ev('retort', { foe: fi }); }
    }
  }
  // Home Isle's thread rule (its fight_rules.js hurtWraith), for a land that copies the Blight Wraith's
  hurtThreads(u, dmg, how, id, by) {
    const each = u.max / u.threads, left = u.threadsLeft, floor = (left - 1) * each, fi = this.fi(u);
    if (how === 'blade' && u.frayed) {
      u.frayed = false; u.threadsLeft = left - 1; const was = u.hp; u.hp = floor;
      this.ev('thread', { foe: fi, left: u.threadsLeft, dmg: +(was - u.hp).toFixed(1), id, by: by && by.kind });
      if (u.hp <= 0) this.cut(u); else if (u.spec.retort) { u.gauge = 1; this.ev('retort', { foe: fi }); }
      return;
    }
    const amt = how === 'blade' ? dmg * (u.spec.bladeWhole ?? 0.2) : dmg, was = u.hp, hold = Math.max(floor, left === 1 ? 1 : 0);
    u.hp = Math.max(hold, u.hp - amt);
    this.ev('unweave', { foe: fi, how, id, dmg: +(was - u.hp).toFixed(1), by: by && by.kind, glance: how === 'blade' });
    if (u.hp <= hold + 0.01 && !u.frayed) { u.frayed = true; this.ev('frayed', { foe: fi, left }); }
  }
  cut(u) { const s = u.spec, xp = (this.D.xp[s.xp || 'cutSnarl'] || 0) * (s.xpTimes || 1); this.ev('cut', { who: u.name, foe: this.fi(u), key: u.key, xp, deed: s.xp || 'cutSnarl', times: s.xpTimes || 1 }); }
  // ---------------------------------------------------------------- the foes' turn
  foeAct(u) {
    const live = this.heroes.filter(h => !h.down); if (!live.length) return;
    const s = u.spec, T = this.F.timing; u.turns++;
    if (s.fits) { const [lo, hi] = s.fits; u.speed = lo + this.rng() * (hi - lo); }      // (a mirrorling: it moves wrongly, in fits)
    if (s.mend > 0 && u.frayed) { const each = u.max / u.threads, top = u.threadsLeft * each, was = u.hp; u.hp = Math.min(top, u.hp + s.mend); u.frayed = false; this.ev('mend', { foe: this.fi(u), dmg: +(u.hp - was).toFixed(1) }); }
    if (s.mend > 0 && u.parts) { const p = this.part(u); if (p.hp < p.max) { const was = p.hp; p.hp = Math.min(p.max, p.hp + s.mend); u.hp += p.hp - was; this.ev('mend', { foe: this.fi(u), dmg: +(p.hp - was).toFixed(1), part: p.id }); } }
    if (s.turnEvery && u.turns % s.turnEvery === 0) {      // Altars (Glass Desert): the Turn: no blow; the witches run slow a while
      const k = s.turnSlow ?? 0.4, secs = s.turnFor ?? 6;
      this.ev('turn', { foe: this.fi(u), k, secs });
      this.act = { t: 0, len: T.turn || T.pull, what: 'turn', foe: u, fx: [{ at: T.turnAt || T.pullAt, fn: () => { if (this.slowF > 0) { this.ev('turnHeld', { foe: this.fi(u) }); return; } this.slowW = { k, t: secs, by: this.fi(u) }; this.ev('slowed', { foe: this.fi(u), k, secs }); } }] };      // (while Sandglass holds the witches keep pace)
      u.gauge = Math.max(u.gauge, s.turnGauge ?? 0);      // (turning over costs it little: its bar starts part full again)
      return;
    }
    if (s.pullEvery && u.turns % s.pullEvery === 0) {      // (the land's pull: no blow, both witches' bars dragged back)
      this.ev('pull', { foe: this.fi(u), to: s.pullTo ?? 0 });
      this.act = { t: 0, len: T.pull, what: 'pull', foe: u, fx: [{ at: T.pullAt, fn: () => { for (const h of live) h.gauge = Math.min(h.gauge, s.pullTo ?? 0); } }] };
      return;
    }
    const sweep = !!(s.sweep && s.sweepEvery && u.turns % s.sweepEvery === 0), targets = sweep ? live : [live[Math.floor(this.rng() * live.length)]];
    const n = sweep ? 1 : (s.bites || 1), blow = (sweep ? s.sweep : s.hit) / n, len = s.len || T.foe, at = s.at || T.foeAt;
    this.ev('foeAct', { foe: this.fi(u), move: sweep ? (s.sweepMove || 'sweep') : (s.move || 'lunge'), sweep, targets: targets.map(h => h.kind), n });
    const fx = []; for (let k = 0; k < n; k++) fx.push({ at: at + k * (T.biteGap || 0.25), fn: () => { for (const h of targets) this.hurtWitch(h, blow, u, sweep); } });
    this.act = { t: 0, len: len + (n - 1) * (T.biteGap || 0.25), what: 'foe', foe: u, sweep, targets, fx };
  }
  hurtWitch(h, dmg, from, sweep = false) {
    const st = this.st;
    if (h.down) return;
    if (h.dodge > 0) { h.dodge--; this.ev('dodged', { who: h.kind, shimmer: !!h.shimmer }); h.shimmer = false; return; }
    let pct = dmg; try { const mx = this.R.stats(st, h.kind).light; st.witches[h.kind].light = Math.max(1, h.light) / 100 * mx; st.witches[h.kind].fainted = false; pct = this.R.hurt(st, h.kind, dmg).taken / mx * 100; } catch (_) { }
    h.light = Math.max(0, h.light - pct); const sn = this.seen[h.kind]; if (sn) sn[sweep ? 'sweep' : 'hit'] = Math.max(sn[sweep ? 'sweep' : 'hit'], pct);
    this.ev('hurt', { who: h.kind, pct: +pct.toFixed(1), by: from.name, foe: this.fi(from) });
    if (this.thorns && this.thorns.turns > 0 && from.hp > 0) { this.thorns.turns--; const th = dmg * this.thorns.k; this.ev('thorns', { k: this.thorns.k, dmg: +th.toFixed(1), foe: this.fi(from) }); this.hurtFoe(from, th, null, 'thorns', 'brambleCradle'); }
    if (h.light <= 0) { h.down = true; this.ev('down', { who: h.kind }); }
  }
}

// ---------------------------------------------------------------- what a player sees (for the virtual play testers)
// Only what is on the screen: her menu, the bars (light and turn), the foes' names and curse bars, the part in front and
// what it takes (the bar's words), "frayed", how many times each foe has acted and what it did (she has watched every blow).
export function playerView(core, spellIds) {
  const h = core.menuFor;
  return {
    who: h ? h.kind : null, kind: core.kind, boss: core.boss,
    menu: h ? core.choices(spellIds) : [],
    heroes: core.heroes.map(u => ({ kind: u.kind, light: Math.round(u.light), down: u.down })),
    foes: core.foes.map((u, i) => { const p = core.part(u), s = u.spec; return { i, key: u.key, name: u.name, bar: u.hp / u.max, down: u.hp <= 0, part: p ? p.id : null, partBar: p ? p.hp / p.max : null, takes: p ? p.how : null,
      threads: s.rule === 'threads' ? u.threadsLeft : null, frayed: !!u.frayed, acted: u.turns || 0, sweepEvery: s.sweep ? s.sweepEvery : null, pullEvery: s.pullEvery || null, turnEvery: s.turnEvery || null }; }),
    slowed: !!core.slowW, sandglass: core.slowF > 0,      // Altars (Glass Desert): the witches' bars run slow (the Turn); the foes' run slow (Sandglass)
    thorns: !!(core.thorns && core.thorns.turns > 0),
    seen: JSON.parse(JSON.stringify(core.seen)), dodge: core.heroes.map(u => u.dodge || 0),
  };
}
