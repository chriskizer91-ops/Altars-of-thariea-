// The Glass Desert, step 4 (Dec 14, 2026): the desert's animals, calmed in real time, never killed. Christopher (Dec 7):
// "the animals that are moving around the world, you're just healing them." Mirrormere's mere_beasts.js (read only) is the
// pattern, changed only where the desert is its own:
//   - the animals are the creatures session's own Glass Desert ones (Eleven Altars' creatures2/desert: the fennec fox, the
//     oryx, the sand viper, the glass scorpion, the desert moth and Old Sounding, the sand whale), moved by Eleven Altars'
//     own chapter code, unchanged (game/src/chapter/beasts.js: they see a witch, chase and lunge; calmed, each plays its
//     whole change, its thank-you and goes back to its wild life)
//   - Eleven Altars has no chapter for the desert, so how each kind moves and where they live are glass_beasts.json's (from
//     the catalog's words for each animal): kinds handed to Beasts as its o.kinds, spots chosen here from the places
//   - no water, no Pull: the desert's own is Sandglass (glass_cast.js worldPace): while it lasts every animal moves at a
//     third (the catalog's Old Sounding: "slow it with Sandglass")
//   - Old Sounding is calmed here, in the world, and never fought in a staged fight (Christopher's brief; the catalog:
//     "never hurt ... dodge the breach, slow it with Sandglass, calm it")
// The rest is Mirrormere's (bolts and Crescent Blades and Crescent Cut calm through the rules; Blade, gentle with animals;
// heals and Bramble Cradle; a lunge hurts through the rules; overwhelmed, they wake at a camp altar; the other witch helps).
// Every number: glass_beasts.json.
import * as THREE from 'three';
import { Beasts, KINDS, CLOCK } from 'ea/chapter/beasts.js';
import { COL } from 'ea/magic.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import B from './glass_beasts.json';
const TOWN = { level: B.spots.open.townLevel }, OASIS = { level: B.spots.open.oasisLevel };      // (glass_layout.js TOWN.level, OASIS.level: copied, so this file needs nothing that draws)

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const cap = s => s[0].toUpperCase() + s.slice(1);
const rng = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// overwhelmed: they wake at the nearest camp altar they have raised (or where Noi's ship set them down), their light full
// (isle_beasts.js wakeAt, with the desert's words)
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

export class GlassBeasts {
  // page: the play page's things; growth, cast: GlassGrowth and GlassCast; hooks: { hurtFlash, fade }
  constructor(page, growth, cast, hooks = {}) {
    this.p = page; this.g = growth; this.c = cast; this.h = hooks; this.R = growth.R; this.events = []; this.calmed = 0;
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    if (cast) cast.beasts = this;
  }
  async load() {
    const P = this.p;
    const C = this.C = new Beasts({ scene: P.scene, world: P.world, parts: P.parts, WL: P.world.wlAt ? P.world.wlAt(0, 0) : 0, preset: P.preset, kinds: B.kinds });
    C.keepOut = (x, z) => this.keepOut(x, z);      // (none walks into a place: the town's ruins, the oasis, the Old Burn's floor)
    await C.load(B.keys);
    this.populate();
    for (const w of [P.player(), P.ally()]) this.targetOf(w);
    this.ui();
    if (this.g.savedBeasts) this.restore(this.g.savedBeasts);
    this.loaded = true;
  }
  // ---------------------------------------------------------------- where they live (glass_beasts.json spots)
  places() {
    const M = this.p.marks, P = (M && M.P) || {}, O = B.spots.open.keep, out = [];
    const add = (p, r) => { if (p && p.x != null) out.push({ x: p.x, z: p.z, r }); };
    add(P.town, TOWN.level + O.town); add(P.oasis, OASIS.level + O.oasis); add(P.burn, (P.burn && P.burn.r || 0) + O.burn); add(P.fields, (P.fields && P.fields.r || 0) + O.fields);
    add(P.buried, O.buried); add(P.landing, O.landing); add(P.table, O.camp);
    for (const o of this.g.sites || []) if (o.kind === 'lesser') add(o, O.camp);
    return out;
  }
  keepOut(x, z) { const K = this.keep || (this.keep = this.places()); for (const k of K) if (Math.hypot(x - k.x, z - k.z) < k.r) return true; return false; }
  populate() {
    const P = this.p, W = P.world, C = this.C, phone = P.preset === 'phone', S = B.spots, O = S.open, M = (P.marks && P.marks.P) || {}, R = rng(S.seed), H = W.HALF || 600;
    const taken = [];
    const free = (x, z, inside = O.inside) => W.wallDist(x, z) >= inside && !this.keepOut(x, z) && taken.every(t => Math.hypot(t.x - x, t.z - z) >= O.apart);
    const put = (sp, x, z, cursed, home, where) => { const c = C.spawn(sp, x, z, cursed, home); if (c) { c.n = C.list.length - 1; c.where = where; taken.push({ x, z }); } return c; };
    // a spot round a centre, between r0 and r1 metres (or anywhere in the land when there is no centre)
    const near = (o, r0, r1, inside) => { for (let k = 0; k < 400; k++) { let x, z; if (o) { const a = R() * Math.PI * 2, r = r0 + R() * (r1 - r0); x = o.x + Math.cos(a) * r; z = o.z + Math.sin(a) * r; } else { x = (R() * 2 - 1) * H; z = (R() * 2 - 1) * H; } if (free(x, z, inside)) return { x, z }; } return null; };
    const many = (sp, n, o, r0, r1, cursed, where) => { for (let i = 0; i < n; i++) { const q = near(o, r0, r1); if (q) put(sp, q.x, q.z, cursed, null, where); } };
    // Old Sounding first: the open dunes farthest from every place
    let best = null; for (let k = 0; k < 900; k++) { const x = (R() * 2 - 1) * H, z = (R() * 2 - 1) * H; if (W.wallDist(x, z) < S.sounding.inside || this.keepOut(x, z)) continue; const far = Math.min(...this.places().map(p => Math.hypot(p.x - x, p.z - z) - p.r)); if (!best || far > best.far) best = { x, z, far }; }
    if (best) this.great = put('sounding', best.x, best.z, true, null, 'dunes');
    many('fennec', phone ? S.fennecPhone : S.fennec, null, 0, 0, true, 'sand');
    if (M.fields && M.oasis) {      // the oryx at the edge of the glass, on the oasis's side
      const dx = M.oasis.x - M.fields.x, dz = M.oasis.z - M.fields.z, l = Math.hypot(dx, dz) || 1, r = (M.fields.r || 40) + 30, h = { x: M.fields.x + dx / l * r, z: M.fields.z + dz / l * r };
      const n = phone ? S.oryxPhone : S.oryx; for (let i = 0; i < n; i++) { const q = near(h, 0, 22); if (q) put('oryx', q.x, q.z, true, h, 'herd'); }
    } else many('oryx', phone ? S.oryxPhone : S.oryx, null, 0, 0, true, 'herd');
    many('viper', S.viper, M.town, TOWN.level + O.keep.town, TOWN.level + O.keep.town + 50, true, 'ruins');
    many('scorpion', S.scorpion, M.burn, (M.burn && M.burn.r || 20) + O.keep.burn, (M.burn && M.burn.r || 20) + O.keep.burn + 50, true, 'burn');
    for (let k = 0; k < S.moths; k++) { const f = M.fields ? near(M.fields, (M.fields.r || 40) + 6, (M.fields.r || 40) + 30) : near(null); if (!f) continue; for (let i = 0; i < (phone ? S.mothsEachPhone : S.mothsEach); i++) put('desertmoth', f.x + i * 1.5, f.z - i, true, { x: f.x, z: f.z }, 'glass'); }
    const L = M.landing; if (L) ['fennec', 'oryx'].slice(0, S.calm).forEach((sp, i) => { const q = near(L, O.keep.landing + 4, O.keep.landing + 30); if (q) put(sp, q.x, q.z, false, null, 'landing'); });
  }
  // the save: the ones the witches calmed (by number); they stay calmed (mere_beasts.json stay)
  save() { return this.C ? this.C.list.filter(c => c.calmedBy).map(c => c.n) : (this.g.savedBeasts || []); }
  restore(list) { if (!B.stay) return; for (const n of list) { const c = this.C.list[n]; if (c && c.cursed) { this.C.setFree(c, true); c.calmedBy = 'saved'; } } }
  // the great altar lit: the curse over the desert lets go (as Mirrormere's: the beasts come back to themselves)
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
    if (c.great) {
      const times = (B.sounding && B.sounding.xpTimes) || 1; for (let i = 0; i < times; i++) G.deed('calmBeast', c.S.name);
      G.say(`${c.S.freedLine || 'Old Sounding is itself again.'} +${this.R.D.xp.calmBeast * times} XP`, 4200); G.ev('soundingCalmed');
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
  // ---------------------------------------------------------------- spells that are not bolts (mere_cast.js calls this)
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
    // Old Sounding under the dunes: the catalog's own words for it (creatures2/catalog.js 'sounding'), once
    const q = this.great; if (q && q.cursed && !this.g.told.soundingNear && Math.hypot(q.x - pl.pos.x, q.z - pl.pos.z) < B.sounding.near) { this.g.told.soundingNear = 1; this.g.say('Old Sounding, the sand whale, swims under the dunes. It is never hurt: dodge the breach, slow it with Sandglass, calm it.', 4800); this.g.ev('soundingNear'); }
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
    if (!this.g.fight) CLOCK.value += dt;      // (the creatures' clock: moved on once a frame by glass_fight.js when there is one)
    const pace = this.c && this.c.worldPace ? this.c.worldPace() : 1; this.pace = pace;      // (Sandglass: every animal at a third while it lasts)
    if (pace < 1 && !this.told) { this.told = 1; this.events.push({ t: S.t, what: 'sandglassSlows' }); } if (pace >= 1) this.told = 0;
    C.update(dt * pace, S.t, {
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
  summary() { const C = this.C; return C ? { total: C.list.length, cursed: C.list.filter(c => c.cursed).length, calmed: C.list.filter(c => c.calmedBy).length, awake: C.activeCount, built: C.made, drawn: this.drawn, held: this.held, animalTris: this.animalTris, sounding: this.great ? { cursed: this.great.cursed, curse: Math.round(this.great.curse), x: Math.round(this.great.x), z: Math.round(this.great.z) } : null, pace: this.pace ?? 1, list: C.list.map(c => ({ n: c.n, sp: c.sp, x: Math.round(c.x), z: Math.round(c.z), cursed: c.cursed, where: c.where })) } : null; }
}
export { KINDS, cap };
