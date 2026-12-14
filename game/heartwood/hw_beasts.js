// The Heartwood, step 4 (Dec 14, 2026): the wood's animals, calmed in real time, never killed. Bogmire's bog_beasts.js,
// copied (that file is not changed). The creatures session's own Heartwood animals (Eleven Altars' creatures2/heartwood:
// red deer hinds and stags, tawny owls, badgers, the old grey badger, wild boar, the Sapwights and the Elder Hart) with
// Eleven Altars' own chapter code for them, unchanged (game/src/chapter/beasts.js with the Heartwood's kinds,
// chapter/heartwood/kinds.js), placed where Eleven Altars' chapter places them (chapter/heartwood/index.js, from the
// land's places: world.sites2, hw_layout.js), held on their side of the ring of the oldest trees as there (ring.fence).
// What differs from Bogmire's:
//   - no pine martens, old grey badger, owls or boars for now (hw_beasts.json keys: the page's size)
//   - the Elder Hart in place of Old Gulp: calmed here, in the world, never fought; calming it lets the Knell wake
//     (hw_fight.js: onHart)
//   - the Knell's tolls (Eleven Altars' index.js onToll and turnBeasts): every stroke's ring of corruption gives the
//     cursed animals it passes back some of their curse and turns those near a witch on her; the Elder Hart charges at
//     every toll (hw_fight.js rings the bell and calls tolled)
// Every number: hw_beasts.json, and hw_fights.json tolls.
// Bogmire's head, as it was:
// Bogmire Fen, step 4 (Dec 14, 2026): the fen's animals, calmed in real time, never killed. Mirrormere's mere_beasts.js,
// copied (that file is not changed). Christopher (Dec 7): "the animals that are moving around the world, you're just
// healing them." The creatures session's own fen animals (Eleven Altars' creatures2/bogmire: the bittern, the fen toad,
// the eel, the marsh lantern, the water vole and Old Gulp, the fen toad) with Eleven Altars' own chapter code for them,
// unchanged (game/src/chapter/beasts.js with the fen's kinds, chapter/bogmire/kinds.js), placed where Eleven Altars'
// chapter places them (chapter/bogmire/index.js, from the land's places: world.sites2), kept out of the drowned thickets
// round the dark heart as there (Heart.blocks; only Old Gulp is inside). What differs from Mirrormere's:
//   - no Pull (the fen has no False Moon), no bogcaps (bog_beasts.json keys)
//   - Old Gulp is calmed here, in the world, never fought; calming him wakes the Lantern Choir (bog_fight.js: onGulp)
// Every number: bog_beasts.json.
import * as THREE from 'three';
import { Beasts, KINDS, CLOCK } from 'ea/chapter/beasts.js';
import { COL } from 'ea/magic.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import { BEASTS as WOOD } from 'ea/chapter/heartwood/kinds.js';
import { RING_R } from './hw_layout.js';
import B from './hw_beasts.json';
import F from './hw_fights.json';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const cap = s => s[0].toUpperCase() + s.slice(1);

// overwhelmed: they wake at the nearest camp altar they have raised (or where Noi's ship set them down), their light full
// (isle_beasts.js wakeAt, as Mirrormere's)
export function wakeAt(P, G) {
  const pl = P.player();
  const spots = [{ x: P.world.SPAWN.x, z: P.world.SPAWN.z, yaw: P.world.SPAWN.yaw, name: "the landing" }, ...G.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => ({ x: o.x + Math.sin(o.rot || 0) * 3, z: o.z + Math.cos(o.rot || 0) * 3, yaw: (o.rot || 0) + Math.PI, name: 'the camp altar' }))];
  spots.sort((a, b) => Math.hypot(a.x - pl.pos.x, a.z - pl.pos.z) - Math.hypot(b.x - pl.pos.x, b.z - pl.pos.z));
  const s = spots[0];
  for (const w of [pl, P.ally()]) { w.pos.set(s.x + (w === pl ? 0 : -1.6), 0, s.z + (w === pl ? 0 : 1.2)); w.pos.y = P.world.h(w.pos.x, w.pos.z); w.light = 100; w.faint = 0; w.vy = 0; w.ground = true; w.soar = false; w.knock = null; w.m.root.visible = true; stopMove(w.m); }
  pl.yaw = P.ally().yaw = s.yaw; for (const w of [pl, P.ally()]) { w.m.root.position.copy(w.pos); w.m.root.updateMatrixWorld(true); try { if (w.m.model && w.m.model.reset) w.m.model.reset(); } catch (_) { } }
  P.S.camYaw = s.yaw; P.S.snap = true;
  G.say(`You wake at ${s.name}, your light full.`, 3000);
  return s;
}

export class HeartBeasts {
  // page: the play page's things; growth, cast: HeartGrowth and HeartCast; hooks: { hurtFlash, fade }
  constructor(page, growth, cast, hooks = {}) {
    this.p = page; this.g = growth; this.c = cast; this.h = hooks; this.R = growth.R; this.events = []; this.calmed = 0;
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    this.onHart = null;      // (hw_fight.js: the Knell may wake once the Elder Hart is calmed)
    this.passing = [];       // the Knell's rings of corruption on their way out (Eleven Altars' index.js)
    if (cast) cast.beasts = this;
  }
  async load() {
    const P = this.p;
    const ring = P.marks && P.marks.ring;      // (Eleven Altars' chapter: the ring of the oldest trees keeps each beast on its side)
    const C = this.C = new Beasts({ scene: P.scene, world: P.world, parts: P.parts, WL: P.world.wlAt ? P.world.wlAt(0, 0) : 0, preset: P.preset, kinds: WOOD, fence: ring ? (c, x, z) => ring.fence(c.x, c.z, x, z) : null });
    await C.load(B.keys);
    this.populate();
    for (const w of [P.player(), P.ally()]) this.targetOf(w);
    this.ui();
    if (this.g.savedBeasts) this.restore(this.g.savedBeasts);
    this.loaded = true;
  }
  // ---------------------------------------------------------------- where they live (Eleven Altars' chapter, index.js)
  populate() {
    const P = this.p, S = P.world.sites2, C = this.C, phone = P.preset === 'phone', E = B.cursedEvery;
    const put = (sp, x, z, cursed, home, where) => { const c = C.spawn(sp, x, z, cursed, home); if (c) { c.n = C.list.length - 1; c.where = where; } return c; };
    for (const h of S.herds || []) { put('deerstag', h.x, h.z, true, null, 'herd'); for (let k = 0; k < (phone ? B.herds.hindsPhone : B.herds.hinds); k++) { const a = k * 2.1 + h.x, r = 6 + k * 3; put('deerhind', h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, true, { x: h.x, z: h.z }, 'herd'); } }
    if (B.keys.includes('owl')) (S.owls || []).slice(0, phone ? B.owls.nPhone : B.owls.n).forEach((p, i) => put('owl', p.x, p.z, i % E.owl !== E.owl - 1, null, 'trees'));
    (S.badgers || []).slice(0, phone ? B.badgers.nPhone : B.badgers.n).forEach((p, i) => put('badger', p.x, p.z, i % E.badger !== E.badger - 1, null, 'trees'));
    if (B.keys.includes('boar')) for (const p of S.boars || []) for (let k = 0; k < (phone ? B.boars.eachPhone : B.boars.each); k++) put('boar', p.x + k * 3, p.z - k * 2, true, { x: p.x, z: p.z }, 'trees');
    (S.sapwights || []).slice(0, phone ? B.sapwights.nPhone : B.sapwights.n).forEach(p => put('sapwight', p.x, p.z, true, null, 'trees'));
    if (S.oldBadger && B.keys.includes('oldbadger')) this.oldBadger = put('oldbadger', S.oldBadger.x, S.oldBadger.z, true, null, 'town');      // (left out for now: hw_beasts.json keys)
    (S.calm || []).forEach((p, i) => put(['deerhind', 'badger', B.keys.includes('boar') ? 'boar' : 'deerstag', 'deerhind'][i % 4], p.x, p.z, false, null, 'landing'));
    if (S.hart) this.hart = put('elderhart', S.hart.x, S.hart.z, true, null, 'belfry');
  }
  // the save: the ones the witches calmed (by number); they stay calmed (hw_beasts.json stay)
  save() { return this.C ? this.C.list.filter(c => c.calmedBy).map(c => c.n) : (this.g.savedBeasts || []); }
  restore(list) { if (!B.stay) return; for (const n of list) { const c = this.C.list[n]; if (c && c.cursed) { this.C.setFree(c, true); c.calmedBy = 'saved'; } } }
  // the great altar lit: the curse over the wood lets go (Eleven Altars' chapter: the beasts come back to themselves)
  freeAll() { if (!this.C) return; let k = 0; for (const c of this.C.list) if (c.cursed && !c.great) { const cc = c; setTimeout(() => { if (cc.cursed) { this.C.setFree(cc, !cc.model); this.C.freedCount++; cc.calmedBy = 'altar'; } }, 800 + (k++) * 140); } }
  // ---------------------------------------------------------------- what the animals see as a witch
  targetOf(w) { if (!w.target) w.target = { pos: w.pos, witch: w, alive: () => w.faint <= 0 }; return w.target; }
  cursedNear(pos, r) { let best = null, bd = r; if (!this.C) return null; for (const c of this.C.list) if (c.cursed && c.active) { const d = Math.hypot(c.x - pos.x, c.z - pos.z); if (d < bd) { bd = d; best = c; } } return best; }
  targets() { return this.C && !this.inFight ? this.C.list.filter(c => c.cursed && c.active) : []; }
  foeKey(c) { return this.R.D.foes[c.sp] ? c.sp : 'stag'; }
  power(w, id, c) {
    const base = B.bolt[id] ?? B.bolt.other; let power = base;
    try { power = this.R.boltPower(this.g.st, w.kind, id, this.foeKey(c), base); } catch (_) { }
    return power;
  }
  // a bolt struck a cursed animal: its calming through the rules
  hitBy(c, b) {
    const w = b.owner, id = b.spell || (w.kind === 'io' ? 'starbolt' : 'jestSparks'); if (!c.cursed) return;
    let power = this.power(w, id, c);
    if (id === 'crescentBlades' && b.share) power *= b.share;      // (one spell shared by its blades, as in a staged fight)
    this.events.push({ t: this.p.S.t, what: 'bolt', id, who: w.kind, sp: c.sp, power: +power.toFixed(1) });
    this.g.ev('beastHit');
    this.onFree(this.C.hit(c, power, w.target), c, w);
  }
  // Crescent Cut's wave in the world: every cursed animal in front of her, within reach
  cutWave(w, fwd) {
    if (!this.C) return 0; let n = 0;
    for (const c of this.targets()) {
      const dx = c.x - w.pos.x, dz = c.z - w.pos.z, d = Math.hypot(dx, dz); if (d > B.cut.reach + c.radius) continue;
      const ang = Math.abs(((Math.atan2(dx, dz) - Math.atan2(fwd.x, fwd.z) + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (ang > B.cut.arc && d > 1.5) continue;
      this.hitBy(c, { owner: w, spell: 'crescentCut' }); n++;
    }
    return n;
  }
  onFree(freed, c, w) {
    if (!freed) return;
    const G = this.g, P = this.p;
    c.calmedBy = w ? w.kind : 'thorns'; this.calmed++;
    if (c.great) {      // the Elder Hart (Eleven Altars' own line, index.js SAY.hartFree)
      const times = (B.hart && B.hart.xpTimes) || 1; for (let i = 0; i < times; i++) G.deed('calmBeast', c.S.name);
      G.say(`The Elder Hart kneels to Io, the grove in its antlers full of birds again. +${this.R.D.xp.calmBeast * times} XP`, 4800); G.ev('hartCalmed');
      if (this.onHart) this.onHart(c);
    } else { G.say(`The ${c.S.name} is itself again. +${this.R.D.xp.calmBeast} XP`, 2600); G.deed('calmBeast', c.S.name); }
    for (const ww of [P.player(), P.ally()]) if (ww.faint <= 0) ww.light = Math.min(100, ww.light + B.calmLight);
    this.events.push({ t: P.S.t, what: 'calmed', sp: c.sp, n: c.n, by: c.calmedBy });
    G.ev('calmed', { beast: c.S.name });
    G.save('calmed');
  }
  // ---------------------------------------------------------------- hurt (through the rules)
  taint(w, dmg, c) {
    const P = this.p, G = this.g;
    if (w.invT > 0 || w.faint > 0 || this.waking > 0 || P.S.hold) { P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.free, 10, 3, 0.3, 0.4); return; }
    let pct = dmg;
    try { const s = G.st, k = w.kind, mx = this.R.stats(s, k).light; s.witches[k].light = Math.max(1, w.light) / 100 * mx; s.witches[k].fainted = false; const r = this.R.hurt(s, k, dmg); pct = r.taken / mx * 100; } catch (_) { }
    w.light -= pct; w.hurtT = 0.5; w.regenWait = 3;
    const k = V3(w.pos.x - c.x, 0, w.pos.z - c.z); if (k.lengthSq() < 1e-4) k.set(0, 0, 1); k.normalize(); w.knock = k.multiplyScalar(9); w.vy = 4; w.ground = false;
    P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 30, 5, 0.4, 0.7); stopMove(w.m);
    this.events.push({ t: P.S.t, what: 'hurt', who: w.kind, sp: c.sp, n: c.n, light: +pct.toFixed(1) });
    G.ev('hurt');
    if (this.thornsT > 0 && c.cursed && c.sp) { const th = dmg * this.thornsK; this.events.push({ t: P.S.t, what: 'thorns', k: this.thornsK, calm: +th.toFixed(1) }); P.parts.burst(V3(c.x, c.y + 1, c.z), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); this.onFree(this.C.hit(c, th, w.target), c, null); }
    if (w === P.player() && this.h.hurtFlash) this.h.hurtFlash();
    if (w.light <= 0) this.overwhelm(w);
  }
  overwhelm(w) {
    const P = this.p; w.light = 0;
    if (w === P.ally()) { w.faint = 5; this.g.say(`${NAME[w.kind]} is overwhelmed. She will find you again.`, 2400); return; }
    this.g.say(`${NAME[w.kind]} is overwhelmed by the curse…`, 2200);
    w.faint = 2.2; this.waking = 1.6; if (this.h.fade) this.h.fade(true);
    this.events.push({ t: P.S.t, what: 'overwhelmed' });
  }
  wake() {
    const P = this.p, G = this.g, s = wakeAt(P, G);
    if (this.C) for (const c of this.C.list) if (c.cursed) { c.state = 'wander'; c.tgt = null; }
    this.waking = 0; if (this.h.fade) this.h.fade(false);
    this.events.push({ t: P.S.t, what: 'woke', at: s.name });
  }
  // ---------------------------------------------------------------- spells that are not bolts (no caller yet, as on the fen: the world's heals and Bramble Cradle do not reach it)
  castOther(id, w) {
    const G = this.g, A = G.A, a = this.R.D.abilities[id]; if (!a) return;
    const form = A.formOf(G.st, w.kind, id), k = form === 'first' ? (this.R.D.levels.firstForm ?? 0.6) : 1, P = this.p;
    if (a.kind === 'heal' && a.forms && a.forms.full.heal) {
      const heal = a.forms.full.heal * k, one = id === 'silverleafSalve', got = [];
      const ws = [P.player(), P.ally()].filter(x => x.faint <= 0), to = one ? [ws.sort((x, y) => x.light - y.light)[0]].filter(Boolean) : ws;
      for (const ww of to) { let mx = 100; try { mx = this.R.stats(G.st, ww.kind).light; } catch (_) { } const before = ww.light; ww.light = Math.min(100, ww.light + heal / mx * 100); got.push(Math.round(ww.light - before)); }
      this.events.push({ t: P.S.t, what: 'mend', id, form, heal, got, to: to.map(x => x.kind) });
    }
    if (id === 'brambleCradle' && a.forms) {
      this.thornsK = a.forms.full.thorns * k; this.thornsT = B.thorns.seconds;
      this.events.push({ t: P.S.t, what: 'cradle', form, k: this.thornsK }); G.say(`Bramble Cradle (${form === 'first' ? 'first form' : 'full form'}): a blow sends back ${Math.round(this.thornsK * 100)}% as thorns.`, 3000);
    }
  }
  // ---------------------------------------------------------------- Blade (Eleven Altars' light strikes, gentle with animals)
  blade(w) {
    const P = this.p, S = P.S, BL = B.blade;
    if (!S.started || S.paused || S.hold || (w.cd.blade > 0) || w.faint > 0) return false;
    const tgt = this.cursedNear(w.pos, BL.reach + 2.5);
    if (tgt) { w.yaw = Math.atan2(tgt.x - w.pos.x, tgt.z - w.pos.z); w.m.root.rotation.y = w.yaw; w.m.cast = 1.3; }
    const dur = BL.dur[w.kind]; w.combo = w.comboT > 0 ? (w.combo + 1) % 3 : 0; w.comboT = dur + BL.combo; w.cd.blade = dur;
    if (w.combo === 0 || !w.m.coven || !w.m.coven.busy) playMove(w.m, w.kind === 'io' ? 'sickle' : 'gilded_rebuke');
    const f = V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)), side = V3(f.z, 0, -f.x), c1 = w.kind === 'io' ? COL.ioB : COL.kore, c2 = w.kind === 'io' ? COL.free : COL.koreB, dirS = w.combo === 1 ? -1 : 1;
    for (let i = 0; i < 26; i++) { const a = (i / 25 - 0.5) * 2 * BL.arc * dirS, r = 1.2 + BL.reach * 0.55, x = w.pos.x + (f.x * Math.cos(a) + side.x * Math.sin(a)) * r, z = w.pos.z + (f.z * Math.cos(a) + side.z * Math.sin(a)) * r;
      P.parts.emit(x, w.pos.y + 1.0 + (i / 25 - 0.5) * 0.5 * dirS, z, (x - w.pos.x) * 1.5, 0.2, (z - w.pos.z) * 1.5, i % 3 ? c1 : c2, 0.42, 0.35, 0.2); }
    for (const t of this.targets()) {
      const dx = t.x - w.pos.x, dz = t.z - w.pos.z, d = Math.hypot(dx, dz);
      if (d > BL.reach + t.radius + 0.5) continue;
      const ang = Math.abs(((Math.atan2(dx, dz) - w.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (ang > BL.arc && d > 1.2) continue;
      const amt = BL[w.kind][w.combo] * BL.beast;
      const freed = this.C.hit(t, amt, w.target); P.parts.burst(t.point(), COL.free, 16, 4, 0.35, 0.5);
      this.events.push({ t: S.t, what: 'blade', who: w.kind, sp: t.sp, power: amt });
      if (!freed && !t.great) { const k = BL.push / Math.max(0.5, d), px = t.x + dx * k, pz = t.z + dz * k; if (this.C.ok(t.S, px, pz)) { t.x = px; t.z = pz; } t.state = t.state === 'attack' || t.state === 'windup' ? 'chase' : t.state; t.cd = Math.max(t.cd || 0, 0.8); }
      this.onFree(freed, t, w);
    }
    if (w === P.player()) this.g.ev('blade');
    return true;
  }
  // the other witch helps (Eleven Altars' ally: about once a second, her blade if one is close, else her bolt)
  allyThink(dt) {
    const P = this.p, a = P.ally(); if (a.faint > 0 || this.noAllyHelp || !this.c) return;
    a.think = (a.think || 0) - dt; if (a.think > 0) return; a.think = 0.85 + Math.random() * 0.4;
    const t = this.cursedNear(a.pos, 26); if (!t) return;
    if (Math.hypot(t.x - a.pos.x, t.z - a.pos.z) < 2.6) { this.blade(a); return; }
    const from = a.pos.clone().add(V3(0, 1.35, 0)), d = t.point().sub(from).normalize(); a.yaw = Math.atan2(d.x, d.z); a.m.cast = 1.3;
    if (a.kind === 'io') this.c.bolts.fire({ pos: from, dir: d.add(V3(0, 0.15, 0)).normalize(), speed: 34, turn: 9, color: COL.io, color2: COL.ioB, target: t, owner: a, spell: 'starbolt' });
    else for (let k = -1; k <= 1; k++) { const b = d.clone().applyAxisAngle(V3(0, 1, 0), k * 0.45).add(V3(0, 0.3, 0)).normalize(); this.c.bolts.fire({ pos: from, dir: b, speed: 26, turn: 6, color: k ? COL.koreB : COL.kore, color2: COL.kore, target: t, owner: a, radius: 0.7, spell: 'jestSparks' }); }
    this.events.push({ t: P.S.t, what: 'allyCast', who: a.kind });
  }
  // ---------------------------------------------------------------- the light bar and the Blade button (page.html has their looks)
  ui() {
    const hud = document.getElementById('hud');
    if (hud && !document.getElementById('light')) { const d = document.createElement('div'); d.id = 'light'; d.className = 'gone'; d.innerHTML = '<div id="lightFill"></div>'; hud.appendChild(d); }
    if (!document.getElementById('beast-css')) { const s = document.createElement('style'); s.id = 'beast-css'; s.textContent = '#bBlade.gone{display:none}#light.gone{display:none}'; document.head.appendChild(s); }
    const pad = document.querySelector('#touch .pad');
    if (pad && !document.getElementById('bBlade')) {
      const b = document.createElement('button'); b.id = 'bBlade'; b.textContent = 'Blade'; b.className = 'gone'; pad.appendChild(b);
      b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('press'); this.blade(this.p.player()); }, { passive: false });
      b.addEventListener('touchend', e => { e.preventDefault(); b.classList.remove('press'); }); b.addEventListener('mousedown', e => { e.stopPropagation(); this.blade(this.p.player()); });
    }
    addEventListener('keydown', e => { if (e.code === 'KeyC' && this.p.S.started && !this.p.S.paused) this.blade(this.p.player()); });
  }
  paintUI() {
    const P = this.p, pl = P.player(); let near = false, close = false, seen = null;
    for (const c of this.targets()) { const d = Math.hypot(c.x - pl.pos.x, c.z - pl.pos.z); if (d < 48) near = true; if (d < B.blade.showWithin) close = true; if (d < 40 && /alert|chase|windup|attack/.test(c.state)) seen = c; }
    const bar = document.getElementById('light'), show = near || pl.light < 99.5 || this.waking > 0;
    if (bar) { bar.classList.toggle('gone', !show); if (show) { const f = document.getElementById('lightFill'); if (f) f.style.width = Math.max(0, pl.light) + '%'; bar.classList.toggle('low', pl.light < 35); } }
    const b = document.getElementById('bBlade'); if (b) b.classList.toggle('gone', !close);
    if (seen) this.g.ev('beastSeen', { beast: seen.S.name });
    // the Elder Hart: Eleven Altars' own line (chapter/heartwood/index.js SAY.hartNear), once, the first time inside the ring
    const q = this.hart, Rg = P.world.sites2.ring; if (q && q.cursed && !this.g.told.hartNear && Rg && Math.hypot(pl.pos.x - Rg.x, pl.pos.z - Rg.z) < (Rg.r || RING_R)) { this.g.told.hartNear = 1; this.g.say('The Elder Hart charges at every toll. It cannot be hurt: dodge it, hold it with Root, and calm it.', 4600); this.g.ev('hartNear'); }
  }
  // ---------------------------------------------------------------- the Knell's tolls (Eleven Altars' chapter/heartwood/index.js onToll, turnBeasts)
  // a stroke of the bell (hw_fight.js): its ring of corruption goes out; the Elder Hart charges if a witch is near
  tolled(R, at) {
    const T = F.tolls; this.passing.push({ R, prev: R.r, hit: new Set(), at: { x: at.x, z: at.z } }); this.tolls = (this.tolls || 0) + 1;
    this.events.push({ t: this.p.S.t, what: 'toll' });
    const h = this.hart; if (h && h.cursed && !this.p.S.hold) { const t = this.nearestWitch(h, T.hartWithin); if (t) { h.tgt = t; h.state = 'windup'; h.t = h.S.windup; h.lastSeen = { x: t.pos.x, z: t.pos.z }; this.events.push({ t: this.p.S.t, what: 'hartCharge' }); } }
  }
  nearestWitch(c, r) { let best = null, bd = r; for (const w of [this.p.player(), this.p.ally()]) { if (!w || w.faint > 0) continue; const d = Math.hypot(w.pos.x - c.x, w.pos.z - c.z); if (d < bd) { bd = d; best = this.targetOf(w); } } return best; }
  turnBeasts() {
    const T = F.tolls, P = this.p; let n = 0;
    for (const Q of this.passing) { const r0 = Q.prev, r1 = Q.R.r; Q.prev = r1;
      for (const c of this.C.list) { if (!c.cursed || c.great || Q.hit.has(c)) continue; const d = Math.hypot(c.x - Q.at.x, c.z - Q.at.z); if (d < r0 - 1 || d > r1 + 1) continue;
        Q.hit.add(c); c.curse = Math.min(c.S.curse, c.curse + c.S.curse * T.recurse); c.barT = 2; n++;
        if (c.active && !P.S.hold) { const t = this.nearestWitch(c, T.turnWithin); if (t) { c.state = 'alert'; c.t = 0.3; c.tgt = t; } P.parts.burst(V3(c.x, c.y + c.S.top + 0.3, c.z), COL.curseB, 14, 2.5, 0.35, 0.6); } } }
    for (let i = this.passing.length - 1; i >= 0; i--) if (this.passing[i].R.done || this.passing[i].R.r >= this.passing[i].R.max) this.passing.splice(i, 1);
    if (n) this.turned = (this.turned || 0) + n;
  }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, S = P.S, C = this.C; if (!C) return;
    const pl = P.player(), al = P.ally();
    if (this.waking > 0) { this.waking -= dt; if (this.waking <= 0) this.wake(); }
    if (this.thornsT > 0) { this.thornsT -= dt; if (Math.random() < dt * 20) for (const w of [pl, al]) P.parts.emit(w.pos.x + (Math.random() - 0.5) * 1.6, w.pos.y + Math.random() * 1.8, w.pos.z + (Math.random() - 0.5) * 1.6, 0, 0.3, 0, [0.55, 1.0, 0.45], 0.25, 0.8, 1); }
    for (const w of [pl, al]) { w.cd.blade = (w.cd.blade || 0) - dt; w.comboT = (w.comboT || 0) - dt; this.targetOf(w); }
    // while a fight is staged the animals are held and none is drawn near the stage (isle_beasts.js, Dec 11 mend 2)
    const Fi = this.g.fight;
    if (Fi && Fi.open) {
      const c0 = Fi.stage && Fi.stage.c0;
      for (const c of C.list) if (c.root && c.active && (!c0 || Math.hypot(c.x - c0.x, c.z - c0.z) < B.afterFight.clear)) c.root.visible = false;
      this.inFight = true; const b = document.getElementById('bBlade'); if (b) b.classList.add('gone'); return;
    }
    if (this.inFight) {
      this.inFight = false; this.graceT = B.afterFight.grace;
      for (const c of C.list) if (c.cursed && !c.great) {
        const dx = c.x - pl.pos.x, dz = c.z - pl.pos.z, d = Math.hypot(dx, dz) || 1;
        if (d < B.afterFight.clear) { const nx = pl.pos.x + dx / d * B.afterFight.clear, nz = pl.pos.z + dz / d * B.afterFight.clear; if (C.ok(c.S, nx, nz)) { c.x = nx; c.z = nz; } }
        c.state = 'wander'; c.tgt = null; c.cd = Math.max(c.cd || 0, B.afterFight.grace);
      }
      this.events.push({ t: S.t, what: 'afterFight' });
    }
    if (this.graceT > 0) this.graceT -= dt;
    const quiet = S.hold || this.g.left || this.graceT > 0;
    if (!this.g.fight) CLOCK.value += dt;      // (the creatures' clock: moved on once a frame by hw_fight.js when there is one)
    if (this.passing.length) this.turnBeasts();
    C.update(dt, S.t, {
      camera: P.camera, player: { pos: pl.pos, speed: pl.speed || 0, light: pl.light, asTarget: pl.target }, maxCreatures: (B.awake[P.preset] ?? B.awake.phone),
      targets: () => (quiet ? [] : [pl.target, al.target].filter(t => t.alive())),
      taint: (t, dmg, c) => { if (t.witch) this.taint(t.witch, dmg, c); },
    });
    // only what the camera can see is drawn; on a phone nearest first, only while the frame stays under the cap
    this.pm.multiplyMatrices(P.camera.projectionMatrix, P.camera.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm);
    const capT = this.capOff ? 0 : (B.drawCap || {})[P.preset] || 0, last = (P.renderer && P.renderer.info.render.triangles) || 0, scene = Math.max(0, last - (this.animalTris || 0));
    let drawn = 0, tris = 0, held = 0;
    for (const c of C.list.filter(c => c.active && c.root).sort((a, b) => a.d - b.d)) {
      if (c.tris == null && c.model) c.tris = Math.round((c.model.info && c.model.info.tris) || 0);
      this.sph.center.set(c.x, c.y + 1, c.z); this.sph.radius = c.great ? 9 : 3; let v = this.frustum.intersectsSphere(this.sph);
      if (v && capT && last && scene + tris + (c.tris || 0) > capT) { v = false; held++; }
      c.root.visible = v; if (v) { drawn++; tris += c.tris || 0; }
    }
    this.drawn = drawn; this.animalTris = tris; this.held = held;
    if (!quiet) this.allyThink(dt);
    if (S.frame % 3 === 0) this.paintUI();
  }
  summary() { const C = this.C; return C ? { total: C.list.length, cursed: C.list.filter(c => c.cursed).length, calmed: C.list.filter(c => c.calmedBy).length, awake: C.activeCount, built: C.made, drawn: this.drawn, held: this.held, animalTris: this.animalTris, hart: this.hart ? { cursed: this.hart.cursed, curse: Math.round(this.hart.curse), state: this.hart.state, x: Math.round(this.hart.x), z: Math.round(this.hart.z) } : null, tolls: this.tolls || 0, turned: this.turned || 0, list: C.list.map(c => ({ n: c.n, sp: c.sp, x: Math.round(c.x), z: Math.round(c.z), cursed: c.cursed, where: c.where })) } : null; }
}
export { KINDS, cap };
