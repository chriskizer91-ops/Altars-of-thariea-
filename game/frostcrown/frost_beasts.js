// Frostcrown Peaks, step 4 (Dec 14, 2026): the peaks' animals, calmed in real time, never killed. Christopher (Dec 7): "the
// animals that are moving around the world, you're just healing them." Mirrormere's mere_beasts.js (game/mirrormere, read
// only) is the pattern, copied here with Frostcrown's own:
//   - the creatures session's own Frostcrown animals (Eleven Altars' creatures2/frostcrown: the snow hare, the snow lynx,
//     the mountain goat, the Snow Wickstoat and the Hoarmantle), moved by Eleven Altars' own chapter code, unchanged
//     (chapter/beasts.js); how each kind moves and fights is frost_kinds.js (Eleven Altars has no Frostcrown chapter)
//   - where they live: this page's own (populate below; frost_beasts.json where), a call he can overrule
//   - the Hoarmantle, the great beast, stands in the road: calmed here, in the world, never fought in a staged fight (the
//     lore: 'never hurt'); while Ember-in-Hand holds, its cold blows take half as much light
//   - Wickstoats steal small lights (a spark from a camp altar's candles or the town's well; calmed, the sparks drift home)
//   - Toll (the Hoarfrost Bell): every snarl near by is pulled out of its beast; Rimebite's frost locks their feet
//   - bolts, Blade, heals, Bramble Cradle, the other witch helping, being overwhelmed and waking at a camp altar: Mirrormere's
// Every number: frost_beasts.json.
import * as THREE from 'three';
import { Beasts, CLOCK } from 'ea/chapter/beasts.js';
import { KINDS, BEAST_TEXT } from './frost_kinds.js';
import { COL } from 'ea/magic.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import B from './frost_beasts.json';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const cap = s => s[0].toUpperCase() + s.slice(1);

// overwhelmed: they wake at the nearest camp altar they have raised (or where Noi's ship set them down), their light full
// (Mirrormere's wakeAt, as it is)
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

export class FrostBeasts {
  // page: the play page's things; growth, cast: FrostGrowth and FrostCast; hooks: { hurtFlash, fade }
  constructor(page, growth, cast, hooks = {}) {
    this.p = page; this.g = growth; this.c = cast; this.h = hooks; this.R = growth.R; this.events = []; this.calmed = 0;
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    if (cast) cast.beasts = this;
  }
  async load() {
    const P = this.p;
    const C = this.C = new Beasts({ scene: P.scene, world: P.world, parts: P.parts, WL: -1e4, wlAt: () => -1e4, preset: P.preset, kinds: KINDS });      // (no water on the peaks: Frostmere is frozen)
    // the crevasse pieces are no ground for an animal to stand on (a beast standing over a crack would float): keep 7 m off
    const KC = P.world.kinds && P.world.kinds.crevasse, CR = KC ? KC.items.map(it => [it[0], it[2]]) : [];
    C.keepOut = (x, z) => { for (const [cx, cz] of CR) if ((x - cx) * (x - cx) + (z - cz) * (z - cz) < 49) return true; return false; };
    await C.load(B.keys);
    this.populate();
    for (const w of [P.player(), P.ally()]) this.targetOf(w);
    this.ui();
    if (this.g.savedBeasts) this.restore(this.g.savedBeasts);
    this.loaded = true;
  }
  // ---------------------------------------------------------------- where they live (frost_beasts.json where: a call)
  populate() {
    const P = this.p, W = P.world, L = W.P || {}, C = this.C, phone = P.preset === 'phone', WH = B.where;
    let a = WH.seed >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const places = [L.town, L.observatory, L.well, L.shore, L.cave, L.cairn, L.landing].filter(Boolean), H = W.HALF || 600;
    const clear = (x, z, sp) => C.ok(C.K[sp], x, z) && places.every(q => Math.hypot(x - q.x, z - q.z) > (q.r || 6) + 6) && W.wallDist(x, z) > 80;
    const near = (o, r0, r1, sp) => { if (!o) return null; for (let k = 0; k < 40; k++) { const an = rnd() * 6.283, r = r0 + rnd() * (r1 - r0), x = o.x + Math.cos(an) * r, z = o.z + Math.sin(an) * r; if (clear(x, z, sp)) return { x, z }; } return null; };
    const open = sp => { for (let k = 0; k < 60; k++) { const x = (rnd() * 2 - 1) * H, z = (rnd() * 2 - 1) * H; if (clear(x, z, sp)) return { x, z }; } return null; };
    const put = (sp, p, cursed, home, where) => { if (!p) return null; const c = C.spawn(sp, p.x, p.z, cursed, home); if (c) { c.n = C.list.length - 1; c.where = where; } return c; };
    for (let i = 0; i < (phone ? WH.haresPhone : WH.hares); i++) put('snowhare', open('snowhare'), i % B.cursedEvery.snowhare !== B.cursedEvery.snowhare - 1, null, 'snow');
    for (let i = 0; i < WH.lynx; i++) put('snowlynx', near(i % 2 ? L.cave : L.shore, 25, 70, 'snowlynx'), true, null, i % 2 ? 'cave' : 'shore');
    for (let h = 0; h < WH.goatHerds; h++) { const at = near(L.cairn, 30 + h * 40, 60 + h * 50, 'snowgoat'); if (!at) continue;
      for (let k = 0; k < (phone ? WH.goatsPhone : WH.goatsEach); k++) put('snowgoat', near(at, 0, 9, 'snowgoat') || at, true, { x: at.x, z: at.z }, 'ledges'); }
    const lights = this.lights();
    for (let i = 0; i < WH.stoats; i++) { const o = i < 2 ? L.town : lights[i % Math.max(1, lights.length)] || L.town; put('snowstoat', near(o, (o.r || 6) + 7, (o.r || 6) + 30, 'snowstoat'), true, null, i < 2 ? 'town' : 'camp'); }      // (just outside the town's or the camp altar's own ground)
    for (let i = 0; i < WH.calm; i++) put(['snowhare', 'snowgoat', 'snowhare', 'snowlynx'][i % 4], near(L.landing, 18, 40, 'snowhare'), false, null, 'landing');
    // the Hoarmantle: in the road, halfway along the way from the landing up to the ice town
    if (L.landing && L.town) { const m = { x: (L.landing.x + L.town.x) / 2, z: (L.landing.z + L.town.z) / 2 }; this.great = put('hoarmantle', clear(m.x, m.z, 'hoarmantle') ? m : near(m, 4, 40, 'hoarmantle'), true, null, 'road'); }
  }
  // the small lights a Wickstoat steals: the raised camp altars' candles and the town's well (frost_beasts.json sparks)
  lights() { const L = this.p.world.P || {}, out = (this.g.sites || []).filter(o => o.kind === 'lesser').map(o => ({ x: o.x, z: o.z, y: o.y, site: o, name: 'the camp altar' })); if (L.well) out.push({ x: L.well.x, z: L.well.z, y: L.well.h, name: "the town's well" }); return out; }
  // Toll (the Hoarfrost Bell's note): every snarl near by is pulled out of its beast
  toll(w) {
    if (!this.C) return 0; let n = 0;
    for (const c of this.targets()) { const d = Math.hypot(c.x - w.pos.x, c.z - w.pos.z); if (d > B.toll.r + c.radius) continue;
      const amt = c.great ? c.S.curse * B.toll.great : c.curse + 1; this.events.push({ t: this.p.S.t, what: 'toll', sp: c.sp, n: c.n, power: Math.round(amt) });
      this.onFree(this.C.hit(c, amt, w.target), c, w); n++; }
    this.g.ev('toll', { n }); return n;
  }
  // Rimebite where it lands: cursed animals near by stand frozen for a moment
  frostLock(at) {
    if (!this.C) return 0; let n = 0;
    for (const c of this.targets()) if (!c.great && Math.hypot(c.x - at.x, c.z - at.z) < B.frost.r + c.radius) { c.state = 'alert'; c.t = B.frost.hold; c.cd = Math.max(c.cd || 0, B.frost.hold); c.speed = 0; n++; this.events.push({ t: this.p.S.t, what: 'frostLock', sp: c.sp, n: c.n }); }
    return n;
  }
  // a Wickstoat at a small light takes a spark (it plays its Glint); calmed, its sparks drift home
  steal(dt) {
    const P = this.p, S = B.sparks, L = this.lights().filter(l => !l.site || l.site.raised); if (!L.length) return;      // (a camp altar's small lights once it is raised; the well's always)
    for (const c of this.C.list) {
      if (c.sp !== 'snowstoat' || !c.cursed || !c.active) continue;
      c.stealT = (c.stealT || 0) - dt; if (c.stealT > 0 || (c.sparks || 0) >= S.max || /chase|windup|attack/.test(c.state)) continue;
      const l = L.find(o => Math.hypot(o.x - c.x, o.z - c.z) < S.near); if (!l) { if (!c.wt && Math.random() < dt * 0.2) { const o = L[Math.floor(Math.random() * L.length)]; if (Math.hypot(o.x - c.x, o.z - c.z) < 60) c.wt = { x: o.x + (Math.random() - 0.5) * 6, z: o.z + (Math.random() - 0.5) * 6 }; } continue; }
      c.stealT = S.every; c.sparks = (c.sparks || 0) + 1; c.from = l;
      if (c.model) { c.move = null; this.C.play(c, 'glint'); c.flinchT = 1.2; }
      const y = (l.y ?? P.world.h(l.x, l.z)) + 1.2; for (let k = 0; k < 14; k++) P.parts.emit(l.x, y, l.z, (c.x - l.x) * 0.9, 0.6, (c.z - l.z) * 0.9, COL.free, 0.22, 1.1, 0.4);
      this.events.push({ t: P.S.t, what: 'spark', n: c.n, from: l.name, sparks: c.sparks });
      if (!this.g.told.wickstoat && Math.hypot(c.x - P.player().pos.x, c.z - P.player().pos.z) < 40) { this.g.told.wickstoat = 1; this.g.say(`A Wickstoat steals a spark from ${l.name}: one of its ice spines lights up.`, 4200); this.g.ev('wickstoat'); }
    }
  }
  // the save: the ones the witches calmed (by number); they stay calmed (mere_beasts.json stay)
  save() { return this.C ? this.C.list.filter(c => c.calmedBy).map(c => c.n) : (this.g.savedBeasts || []); }
  restore(list) { if (!B.stay) return; for (const n of list) { const c = this.C.list[n]; if (c && c.cursed) { this.C.setFree(c, true); c.calmedBy = 'saved'; } } }
  // the great altar lit: the curse over the peaks lets go (Eleven Altars' chapter: the beasts come back to themselves)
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
    if (c.sparks) { const l = c.from || c; for (let k = 0; k < 20 * c.sparks; k++) P.parts.emit(c.x, c.y + 0.6, c.z, (l.x - c.x) * 0.6, 1.2, (l.z - c.z) * 0.6, COL.free, 0.25, 1.6, 0.3); this.events.push({ t: P.S.t, what: 'sparksHome', n: c.n, sparks: c.sparks }); c.sparks = 0; }
    if (c.great) {
      const times = (B.great && B.great.xpTimes) || 1; for (let i = 0; i < times; i++) G.deed('calmBeast', c.S.name);
      G.say(`${c.S.freedLine || 'The Hoarmantle is itself again.'} +${this.R.D.xp.calmBeast * times} XP`, 4200); G.ev('hoarmantleCalmed');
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
    if (c.great && this.c && this.c.ember > 0) { dmg *= B.great.ember; this.events.push({ t: P.S.t, what: 'warmed', who: w.kind }); }      // (Ember-in-Hand holds the Hoarmantle's cold off)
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
    // the Hoarmantle in the road: the creatures session's own words for it (frost_kinds.js BEAST_TEXT), once
    const q = this.great; if (q && q.cursed && !this.g.told.hoarNear && Math.hypot(q.x - pl.pos.x, q.z - pl.pos.z) < 60) { this.g.told.hoarNear = 1; this.g.say(BEAST_TEXT.hoarmantle, 5600); this.g.ev('hoarmantleNear'); }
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
    if (!this.inFight) this.steal(dt);
    const quiet = S.hold || this.g.left || this.graceT > 0;
    if (!this.g.fight) CLOCK.value += dt;      // (the creatures' clock: moved on once a frame by frost_fight.js when there is one)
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
  summary() { const C = this.C; return C ? { total: C.list.length, cursed: C.list.filter(c => c.cursed).length, calmed: C.list.filter(c => c.calmedBy).length, awake: C.activeCount, built: C.made, drawn: this.drawn, held: this.held, animalTris: this.animalTris, great: this.great ? { cursed: this.great.cursed, curse: Math.round(this.great.curse), x: Math.round(this.great.x), z: Math.round(this.great.z) } : null, sparks: C.list.filter(c => c.sparks).map(c => ({ n: c.n, sparks: c.sparks })), list: C.list.map(c => ({ n: c.n, sp: c.sp, x: Math.round(c.x), z: Math.round(c.z), cursed: c.cursed, where: c.where })) } : null; }
}
export { KINDS, cap };
