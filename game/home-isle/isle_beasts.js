// Home Isle, step 4 (Dec 10, 2026): the home valley's animals, calmed in real time, never killed. Christopher (Dec 7):
// "corrupted animals that you like, heal and help ... the animals that are moving around the world, you're just healing
// them." Eleven Altars' own creatures (game/src/creatures.js: its Rot-Stag, Thornhound, Wickstoat, Glowcap from
// Christopher's M7 models, and its Gloam Moth), with its own behaviour: they see a witch, give a spark, chase and lunge.
// The witches' spells (every bolt she can cast, the altar's lent ones too) and their blades wear the curse down; calmed,
// the beast makes its thank-you and goes back to the wild. Where they live, how many and every number: beasts.json.
//   - bolts: Eleven Altars' numbers through the rules (boltPower: her Magic, its Ward, its element)
//   - Blade: Eleven Altars' light strikes, gentle with beasts (0.3), shown only while one is near
//   - Lunar Mend gives light back to both witches; Bramble Cradle sends back thorns from a blow: both in first or full form
//   - hurt: a lunge takes light through the rules (her Guard); at none she is overwhelmed and wakes at a camp altar
//   - the other witch helps, as in Eleven Altars (about once a second: her bolt, or her blade if one is close)
import * as THREE from 'three';
import { Creatures, SPECIES } from 'ea/creatures.js';
import { loadM7 } from 'ea/m7.js';
import { SPIRES } from 'ea/world.js';
import { COL } from 'ea/magic.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import B from './beasts.json';
import { here } from './isle_layout.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const CSS = `
#bBlade{right:172px;bottom:10px;width:58px;height:58px;font-size:13px}
#bBlade.gone{display:none}
#light.gone{display:none}
`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// overwhelmed: they wake at the nearest camp altar they have raised (or the start), their light full (also after a lost
// staged fight when the animals are off)
export function wakeAt(P, G) {
  const pl = P.player();
  const spots = [{ x: P.world.SPAWN.x, z: P.world.SPAWN.z, yaw: P.world.SPAWN.yaw, name: 'the start' }, ...G.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => ({ x: o.x + Math.sin(o.rot) * 3, z: o.z + Math.cos(o.rot) * 3, yaw: o.rot + Math.PI, name: 'the camp altar' }))];
  spots.sort((a, b) => Math.hypot(a.x - pl.pos.x, a.z - pl.pos.z) - Math.hypot(b.x - pl.pos.x, b.z - pl.pos.z));
  const s = spots[0];
  for (const w of [pl, P.ally()]) { w.pos.set(s.x + (w === pl ? 0 : -1.6), 0, s.z + (w === pl ? 0 : 1.2)); w.pos.y = P.world.h(w.pos.x, w.pos.z); w.light = 100; w.faint = 0; w.vy = 0; w.ground = true; w.soar = false; w.knock = null; w.m.root.visible = true; stopMove(w.m); }
  pl.yaw = P.ally().yaw = s.yaw; for (const w of [pl, P.ally()]) { w.m.root.position.copy(w.pos); w.m.root.updateMatrixWorld(true); try { if (w.m.model && w.m.model.reset) w.m.model.reset(); } catch (_) { } }      // (her cloth starts again where she wakes) P.S.camYaw = s.yaw; P.S.snap = true;
  G.say(`You wake at ${s.name}, your light full.`, 3000);
  return s;
}
export class IsleBeasts {
  // page: the play page's things; growth, cast: IsleGrowth and IsleCast; hooks: { touch, toast, hurtFlash, fade }
  constructor(page, growth, cast, hooks = {}) {
    this.p = page; this.g = growth; this.c = cast; this.h = hooks; this.R = growth.R; this.events = []; this.calmed = 0; this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    cast.beasts = this;
  }
  async load() {
    const P = this.p;
    await loadM7();
    const C = this.C = new Creatures(P.scene, P.world, P.parts);
    // the island keeps them in (its wall), away from the sea's deep water
    C.keepIn = c => { const W = P.world, d = W.wallDist(c.x, c.z); if (d < B.fromWall) { const e = 2, gx = W.wallDist(c.x + e, c.z) - W.wallDist(c.x - e, c.z), gz = W.wallDist(c.x, c.z + e) - W.wallDist(c.x, c.z - e), l = Math.hypot(gx, gz) || 1; c.x += gx / l * 0.3; c.z += gz / l * 0.3; c.wt = null; } };
    C.auraHit = B.aura.hit; C.auraWindup = B.aura.windup;      // (the struck flash, softened: beasts.json aura)
    this.populate();
    for (const c of C.list) { let n = 0; c.root.traverse(o => { if (o.isMesh && o.geometry) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); c.tris = Math.round(n); }
    for (const w of [P.player(), P.ally()]) this.targetOf(w);
    this.ui();
    if (this.g.savedBeasts) this.restore(this.g.savedBeasts);
  }
  // ---------------------------------------------------------------- where they live (beasts.json)
  populate() {
    const P = this.p, W = P.world, R = rng(B.seed), sp = W.SPAWN, C = this.C;
    const ok = (x, z) => W.h(x, z) > W.wlAt(x, z) + 0.5 && W.wallDist(x, z) > B.fromWall;
    const near = (x, z) => { if (ok(x, z)) return [x, z]; for (let r = 3; r <= 30; r += 3) for (let a = 0; a < 6.28; a += 0.6) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (ok(px, pz)) return [px, pz]; } return null; };
    const pick = () => { let r = R(); for (const [k, v] of Object.entries(B.mix)) { if ((r -= v) < 0) return k; } return 'hound'; };
    const put = (kind, x, z, cursed, home, where) => { const at = near(x, z); if (!at) return null; const c = C.spawn(kind, at[0], at[1], cursed, home); c.n = C.list.length - 1; c.where = where; return c; };
    // Eleven Altars' offsets from its start are east and north; here north is -z
    for (const [k, dx, dn] of B.startCalm) put(k, sp.x + dx, sp.z - dn, false, null, 'start');
    for (const [k, dx, dn] of B.startCursed) put(k, sp.x + dx, sp.z - dn, true, null, 'start');
    for (const s of SPIRES) { const h = here(s.x, s.z);
      for (let k = 0; k < B.perSpire; k++) { const a = R() * 6.28, r = B.spireR[0] + R() * (B.spireR[1] - B.spireR[0]); put(k < B.spireHounds ? 'hound' : pick(), h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, true, { x: h.x, z: h.z }, s.name); } }
    let n = 0, tries = 0;
    while (n < B.scattered && tries++ < 4000) {
      const x = (R() - 0.5) * 1000, z = (R() - 0.5) * 1000;
      if (!ok(x, z) || Math.hypot(x - sp.x, z - sp.z) < B.notNearStart) continue;
      put(pick(), x, z, R() < B.scatteredCursed, null, 'wild'); n++;
    }
  }
  // the save: the ones the witches calmed (by number); they stay calmed (beasts.json calmedStay)
  save() { return this.C ? this.C.list.filter(c => c.calmedBy).map(c => c.n) : (this.g.savedBeasts || []); }
  restore(list) { for (const n of list) { const c = this.C.list[n]; if (c && c.cursed) { this.C.setFree(c, true); c.calmedBy = 'saved'; } } }
  // ---------------------------------------------------------------- what the creatures see as a witch
  targetOf(w) { if (!w.target) w.target = { pos: w.pos, witch: w, alive: () => w.faint <= 0 }; return w.target; }
  cursedNear(pos, r) { let best = null, bd = r; if (!this.C) return null; for (const c of this.C.list) if (c.cursed && c.active) { const d = Math.hypot(c.x - pos.x, c.z - pos.z); if (d < bd) { bd = d; best = c; } } return best; }
  targets() { return this.C ? this.C.list.filter(c => c.cursed && c.active) : []; }
  foeKey(c) { return c.sp; }
  // a bolt struck a cursed animal: its calming through the rules (Eleven Altars' boltPower)
  hitBy(c, b) {
    const w = b.owner, id = b.spell || (w.kind === 'io' ? 'starbolt' : 'jestSparks'), base = B.bolt[id] ?? B.bolt.other;
    let power = base; try { power = this.R.boltPower(this.g.st, w.kind, id, this.foeKey(c), base); } catch (_) { }
    this.events.push({ t: this.p.S.t, what: 'bolt', id, who: w.kind, sp: c.sp, power: +power.toFixed(1) });
    if (this.g.lessons) this.g.lessons.emit('beastHit');
    this.onFree(this.C.hit(c, power, w.target), c, w);
  }
  onFree(freed, c, w) {
    if (!freed) return;
    const G = this.g, P = this.p;
    c.calmedBy = w ? w.kind : 'thorns'; this.calmed++;
    G.say(`The ${c.S.name} is itself again. +${this.R.D.xp.calmBeast} XP`, 2600); G.deed('calmBeast', c.S.name);
    for (const ww of [P.player(), P.ally()]) if (ww.faint <= 0) ww.light = Math.min(100, ww.light + B.calmLight);
    c.thanks = { t: 0, phase: 'come', to: w || P.player() };
    this.events.push({ t: P.S.t, what: 'calmed', sp: c.sp, n: c.n, by: c.calmedBy });
    if (G.lessons) G.lessons.emit('calmed', { beast: c.S.name });
    G.save('calmed');
  }
  // ---------------------------------------------------------------- hurt (Eleven Altars' taint, through the rules)
  taint(w, dmg, c) {
    const P = this.p, G = this.g;
    if (w.invT > 0 || w.faint > 0 || this.waking > 0 || P.S.hold) { P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.free, 10, 3, 0.3, 0.4); return; }
    let pct = dmg;
    try { const s = G.st, k = w.kind, mx = this.R.stats(s, k).light; s.witches[k].light = Math.max(1, w.light) / 100 * mx; s.witches[k].fainted = false; const r = this.R.hurt(s, k, dmg); pct = r.taken / mx * 100; } catch (_) { }
    w.light -= pct; w.hurtT = 0.5; w.regenWait = 3;
    const k = V3(w.pos.x - c.x, 0, w.pos.z - c.z).normalize(); w.knock = k.multiplyScalar(9); w.vy = 4; w.ground = false;
    P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 30, 5, 0.4, 0.7); stopMove(w.m);
    this.events.push({ t: P.S.t, what: 'hurt', who: w.kind, sp: c.sp, n: c.n, light: +pct.toFixed(1) });
    if (G.lessons) G.lessons.emit('hurt');
    // Bramble Cradle: thorns send back a share of the blow as calming
    if (this.thornsT > 0 && c.cursed) { const th = dmg * this.thornsK; this.events.push({ t: P.S.t, what: 'thorns', k: this.thornsK, calm: +th.toFixed(1) }); P.parts.burst(V3(c.x, c.y + 1, c.z), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); this.onFree(this.C.hit(c, th, w.target), c, null); }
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
  // ---------------------------------------------------------------- spells that are not bolts (IsleCast calls this)
  castOther(id, w) {
    const G = this.g, A = G.A, a = this.R.D.abilities[id], form = A.formOf(G.st, w.kind, id), k = form === 'first' ? (this.R.D.levels.firstForm ?? 0.6) : 1;
    if (id === 'lunarMend' && a.forms) {
      const P = this.p, heal = a.forms.full.heal * k; let got = [], mxs = [];
      for (const ww of [P.player(), P.ally()]) { if (ww.faint > 0) continue; let mx = 100; try { mx = this.R.stats(G.st, ww.kind).light; } catch (_) { } mxs.push(mx); const add = heal / mx * 100, before = ww.light; ww.light = Math.min(100, ww.light + add); got.push(Math.round(ww.light - before)); }
      this.events.push({ t: P.S.t, what: 'mend', form, heal, got, max: mxs }); G.say(`Lunar Mend (${form === 'first' ? 'first form' : 'full form'}): +${Math.round(heal)} light to both.`, 2600);
    }
    if (id === 'brambleCradle' && a.forms) {
      this.thornsK = a.forms.full.thorns * k; this.thornsT = B.thorns.seconds;
      this.events.push({ t: this.p.S.t, what: 'cradle', form, k: this.thornsK }); G.say(`Bramble Cradle (${form === 'first' ? 'first form' : 'full form'}): a blow sends back ${Math.round(this.thornsK * 100)}% as thorns.`, 3000);
    }
  }
  // ---------------------------------------------------------------- Blade (Eleven Altars' light strikes, gentle with beasts)
  blade(w) {
    const P = this.p, S = P.S, BL = B.blade;
    if (!S.started || S.paused || S.hold || (w.cd.blade > 0) || w.faint > 0) return false;
    const tgt = this.cursedNear(w.pos, BL.reach + 2.5);
    if (tgt) { w.yaw = Math.atan2(tgt.x - w.pos.x, tgt.z - w.pos.z); w.m.root.rotation.y = w.yaw; w.m.cast = 1.3; }
    const dur = BL.dur[w.kind]; w.combo = w.comboT > 0 ? (w.combo + 1) % 3 : 0; w.comboT = dur + BL.combo; w.cd.blade = dur;
    if (w.combo === 0 || !w.m.coven.busy) playMove(w.m, w.kind === 'io' ? 'sickle' : 'gilded_rebuke');
    const f = V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)), side = V3(f.z, 0, -f.x), c1 = w.kind === 'io' ? COL.ioB : COL.kore, c2 = w.kind === 'io' ? COL.free : COL.koreB, dirS = w.combo === 1 ? -1 : 1;
    for (let i = 0; i < 26; i++) { const a = (i / 25 - 0.5) * 2 * BL.arc * dirS, r = 1.2 + BL.reach * 0.55, x = w.pos.x + (f.x * Math.cos(a) + side.x * Math.sin(a)) * r, z = w.pos.z + (f.z * Math.cos(a) + side.z * Math.sin(a)) * r;
      P.parts.emit(x, w.pos.y + 1.0 + (i / 25 - 0.5) * 0.5 * dirS, z, (x - w.pos.x) * 1.5, 0.2, (z - w.pos.z) * 1.5, i % 3 ? c1 : c2, 0.42, 0.35, 0.2); }
    for (const t of this.targets()) {
      const dx = t.x - w.pos.x, dz = t.z - w.pos.z, d = Math.hypot(dx, dz);
      if (d > BL.reach + t.radius + 0.5) continue;
      const ang = Math.abs(((Math.atan2(dx, dz) - w.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (ang > BL.arc && d > 1.2) continue;
      let amt = BL[w.kind][w.combo] * BL.beast;
      const freed = this.C.hit(t, amt, w.target); P.parts.burst(t.point(), COL.free, 16, 4, 0.35, 0.5);
      this.events.push({ t: S.t, what: 'blade', who: w.kind, sp: t.sp, power: amt });
      if (!freed) { const k = BL.push / Math.max(0.5, d), px = t.x + dx * k, pz = t.z + dz * k; if (P.world.h(px, pz) > P.world.wlAt(px, pz) - 0.5) { t.x = px; t.z = pz; } t.state = t.state === 'attack' || t.state === 'windup' ? 'chase' : t.state; t.cd = Math.max(t.cd || 0, 0.8); }
      this.onFree(freed, t, w);
    }
    if (this.g.lessons && w === P.player()) this.g.lessons.emit('blade');
    return true;
  }
  // the other witch helps (Eleven Altars' ally: about once a second, her blade if one is close, else her bolt)
  allyThink(dt) {
    const P = this.p, a = P.ally(); if (a.faint > 0 || this.noAllyHelp) return;
    a.think = (a.think || 0) - dt; if (a.think > 0) return; a.think = 0.85 + Math.random() * 0.4;
    const t = this.cursedNear(a.pos, 26); if (!t) return;
    if (Math.hypot(t.x - a.pos.x, t.z - a.pos.z) < 2.6) { this.blade(a); return; }
    const from = a.pos.clone().add(V3(0, 1.35, 0)), d = t.point().sub(from).normalize(); a.yaw = Math.atan2(d.x, d.z); a.m.cast = 1.3;
    if (a.kind === 'io') this.c.bolts.fire({ pos: from, dir: d.add(V3(0, 0.15, 0)).normalize(), speed: 34, turn: 9, color: COL.io, color2: COL.ioB, target: t, owner: a, spell: 'starbolt' });
    else for (let k = -1; k <= 1; k++) { const b = d.clone().applyAxisAngle(V3(0, 1, 0), k * 0.45).add(V3(0, 0.3, 0)).normalize(); this.c.bolts.fire({ pos: from, dir: b, speed: 26, turn: 6, color: k ? COL.koreB : COL.kore, color2: COL.kore, target: t, owner: a, radius: 0.7, spell: 'jestSparks' }); }
    this.events.push({ t: P.S.t, what: 'allyCast', who: a.kind });
  }
  // ---------------------------------------------------------------- the light bar and the Blade button
  ui() {
    if (!document.getElementById('beast-css')) { const s = document.createElement('style'); s.id = 'beast-css'; s.textContent = CSS; document.head.appendChild(s); }
    const hud = document.getElementById('hud');
    if (hud && !document.getElementById('light')) { const d = document.createElement('div'); d.id = 'light'; d.className = 'gone'; d.innerHTML = '<div id="lightFill"></div>'; hud.appendChild(d); }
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
    if (bar) { bar.classList.toggle('gone', !show); if (show) { document.getElementById('lightFill').style.width = Math.max(0, pl.light) + '%'; bar.classList.toggle('low', pl.light < 35); } }
    const b = document.getElementById('bBlade'); if (b) b.classList.toggle('gone', !close);
    if (seen && this.g.lessons) this.g.lessons.emit('beastSeen', { beast: seen.S.name });
  }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, S = P.S, C = this.C; if (!C) return;
    const pl = P.player(), al = P.ally();
    if (this.waking > 0) { this.waking -= dt; if (this.waking <= 0) this.wake(); }
    if (this.thornsT > 0) { this.thornsT -= dt; if (Math.random() < dt * 20) for (const w of [pl, al]) P.parts.emit(w.pos.x + (Math.random() - 0.5) * 1.6, w.pos.y + Math.random() * 1.8, w.pos.z + (Math.random() - 0.5) * 1.6, 0, 0.3, 0, [0.55, 1.0, 0.45], 0.25, 0.8, 1); }
    { const show = B.aura.shown || !!this.auraShow; for (const c of C.list) c.aura.visible = show; }      // (beasts.json aura: the shell is not drawn here)
    for (const w of [pl, al]) { w.cd.blade = (w.cd.blade || 0) - dt; w.comboT = (w.comboT || 0) - dt; this.targetOf(w); }
    // Dec 11 mend 2 (the coordinator's check: a cursed animal walked onto the wraith's stage, and Io came out of the fight
    // among cursed animals): while a fight is staged the world's animals are held (they do not move or lunge) and none is
    // drawn within beasts.json afterFight.clear metres of the stage; when it ends, cursed ones within that distance of the
    // witches are moved back out to it, and for afterFight.grace seconds none may chase or lunge
    const Fi = this.g.fight;
    if (Fi && Fi.open) {
      const c0 = Fi.stage && Fi.stage.c0;
      for (const c of C.list) if (c.active && (!c0 || Math.hypot(c.x - c0.x, c.z - c0.z) < B.afterFight.clear)) c.root.visible = false;
      this.inFight = true; const b = document.getElementById('bBlade'); if (b) b.classList.add('gone'); return;
    }
    if (this.inFight) {
      this.inFight = false; this.graceT = B.afterFight.grace;
      for (const c of C.list) if (c.cursed) {
        const dx = c.x - pl.pos.x, dz = c.z - pl.pos.z, d = Math.hypot(dx, dz) || 1;
        if (d < B.afterFight.clear) { c.x = pl.pos.x + dx / d * B.afterFight.clear; c.z = pl.pos.z + dz / d * B.afterFight.clear; }
        c.state = 'wander'; c.tgt = null; c.cd = Math.max(c.cd || 0, B.afterFight.grace);
      }
      this.events.push({ t: S.t, what: 'afterFight' });
    }
    if (this.graceT > 0) this.graceT -= dt;
    const quiet = S.hold || this.g.left || this.graceT > 0;
    C.update(dt, S.t, {
      camera: P.camera, player: { pos: pl.pos, speed: pl.speed || 0, light: pl.light, asTarget: pl.target }, maxCreatures: (B.awake[P.preset] ?? B.awake.phone),
      targets: () => (quiet ? [] : [pl.target, al.target].filter(t => t.alive())),
      taint: (t, dmg, c) => { if (t.witch) this.taint(t.witch, dmg, c); },
    });
    // the thank-you: it comes to the witch who calmed it, bows (a moth hops), then goes back to the wild
    const T = B.thanks;
    for (const c of C.list) if (c.thanks && c.active) {
      const th = c.thanks, to = th.to.pos, d = Math.hypot(to.x - c.x, to.z - c.z); th.t += dt;
      if (th.phase === 'come') { c.wt = { x: to.x, z: to.z }; c.t = Math.max(c.t, 0.5); if (d < T.near || th.t > T.come) { th.phase = 'bow'; th.b = 0; c.wt = null; c.speed = 0; } }
      else if (th.phase === 'bow') {
        th.b += dt; c.yaw = Math.atan2(to.x - c.x, to.z - c.z); c.root.rotation.y = c.yaw; const k = Math.sin(Math.min(1, th.b / T.bow) * Math.PI);
        if (c.m7) { const bn = c.m7.bones; for (const [n, v] of [['neck_base', 0.5], ['neck', 0.45], ['head', 0.35], ['body', 0.25]]) if (bn[n]) bn[n].rotation.x += v * k; }
        else c.y += k * 0.8;
        if (!th.told) { th.told = true; P.parts.burst(V3(c.x, c.y + 1.4, c.z), COL.free, 26, 2.5, 0.35, 1.0, -1); this.events.push({ t: S.t, what: 'thanks', sp: c.sp, n: c.n }); if (this.g.lessons) this.g.lessons.emit('thanks'); }
        if (th.b > T.bow) { th.phase = 'done'; c.t = 0; c.wt = { x: c.home.x, z: c.home.z }; }
      }
    }
    // only what the camera can see is drawn (Eleven Altars drew every awake one)
    this.pm.multiplyMatrices(P.camera.projectionMatrix, P.camera.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm);
    // Phone: nearest first, only while the whole frame stays under the cap (beasts.json drawCap): the frame without the
    // animals is the last frame's triangles less what the animals drew in it
    const cap = this.capOff ? 0 : (B.drawCap || {})[P.preset] || 0, last = P.renderer.info.render.triangles || 0, scene = Math.max(0, last - (this.animalTris || 0));
    let drawn = 0, tris = 0, held = 0;
    for (const c of C.list.filter(c => c.active).sort((a, b) => a.d - b.d)) {
      this.sph.center.set(c.x, c.y + 1, c.z); this.sph.radius = 3; let v = this.frustum.intersectsSphere(this.sph);
      if (v && cap && last && scene + tris + c.tris > cap) { v = false; held++; }
      c.root.visible = v; if (v) { drawn++; tris += c.tris; }
    }
    this.drawn = drawn; this.animalTris = tris; this.held = held;
    if (!quiet) this.allyThink(dt);
    if (S.frame % 3 === 0) this.paintUI();
  }
  summary() { const C = this.C; return C ? { total: C.list.length, cursed: C.list.filter(c => c.cursed).length, calmed: C.list.filter(c => c.calmedBy).length, awake: C.activeCount, drawn: this.drawn, held: this.held, animalTris: this.animalTris, list: C.list.map(c => ({ n: c.n, sp: c.sp, x: Math.round(c.x), z: Math.round(c.z), cursed: c.cursed, where: c.where })) } : null; }
}
export { SPECIES };
