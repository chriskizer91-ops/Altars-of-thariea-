// The spells out in a land, on any foot (Dec 21, 2026): one for every land. Quick and light, since she runs as she casts:
// the same looks as in a staged fight (spell_looks.js), hurried. What a cast does is in spells.json, at the step she has
// reached: more blades, more sparks, a wider wind. Each land's <land>_cast.js still owns its travel spells, its Cast
// button and its chooser; it hands everything else to this.
import * as THREE from 'three';
import { chime } from 'ea/rites.js';
import { COL } from 'ea/magic.js';
import { playMove } from './coven_chars.js';
import { SpellLooks, HUE } from './spell_looks.js';
import { stepOf, giftSpells } from './spell_rules.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
// seconds until she can cast again, and her short gesture (the long moves are for staged fights: she would have to stand still)
const QUICK = { crescentBlades: [0.5, 'e_throw'], thornwake: [1.0, 'e_raise'], lunarMend: [1.8, 'e_raise'], brambleCradle: [1.2, 'e_raise'], harvestMoon: [2.0, 'e_raise'], jestSparks: [0.45, 'ill_omen'], galeKnot: [1.0, 'ill_omen'], mirage: [1.4, null], foxfireLure: [0.9, 'ill_omen'], hollowmark: [1.0, 'ill_omen'] };
const THORNS_S = 12, MARK_S = 8, MISS_S = 10;

// one pair of looks for a page: the staged fights and the open land draw with the same pieces
export function looksOf(P) {
  if (!P.spellLooks) { const W = P.world; P.spellLooks = new SpellLooks({ gold: () => !!(P.goldEdge && P.goldEdge()), scene: P.scene, parts: P.parts, camera: P.camera, chime, ground: (x, z) => Math.max(W.h(x, z), W.wlAt ? W.wlAt(x, z) : -1e9) }); }
  return P.spellLooks;
}

export class WorldSpells {
  constructor(cast) { this.c = cast; this.due = []; this.held = []; this.t = 0; this.moon = 0; this.miss = 0; this.L = looksOf(cast.p); cast.p.goldEdge = () => this.gift() > 1; }
  gift() { return giftSpells(this.c.R.D, this.c.st()); }      // (Honeysuckle's gift: every spell does more, for good)
  step(who, id) { return stepOf(this.c.R, this.c.st(), who, id) || 1; }
  form(who, id) { const F = this.c.R.D.spells.spells[id].forms; return F[Math.min(F.length, this.step(who, id)) - 1]; }
  bladeX(who) { const A = this.c.g.A; return A && A.bladeX ? A.bladeX(this.c.st(), who) : 1; }
  // ---------------------------------------------------------------- a cast. The land has checked that she may
  cast(id, w, fwd) {
    const c = this.c, P = c.p, L = this.L, F = this.form(w.kind, id), step = this.step(w.kind, id), Q = QUICK[id] || [0.8, 'e_raise'], count = (c.R.D.abilities[id] || {}).count || 1;
    w.cd.cast = Q[0]; if (Q[1]) playMove(w.m, Q[1]);
    const chest = () => w.pos.clone().add(V3(0, 1.3, 0)), aid = () => { if (c.beasts) c.beasts.castOther(id, w); };
    if (id === 'lunarMend') { L.mend(this.witches().map(x => x.pos.clone()), step); aid(); return; }
    if (id === 'brambleCradle') { aid(); this.cradleT = THORNS_S; L.cradle([P.player(), P.ally()].map(x => () => x.pos), step); return; }
    if (id === 'harvestMoon') { const k = [P.player(), P.ally()].find(x => x.kind === 'kore'), f = V3(Math.sin(k.yaw), 0, Math.cos(k.yaw)); this.moon = F.moves; this.moonX = F.x; L.harvestMoon(L.floor(w.pos.clone().addScaledVector(fwd, 18)).add(V3(0, 6, 0)), () => k.pos.clone(), 2.6); L.moons(() => k.pos, () => this.moon); void f; return; }
    if (id === 'mirage') { const side = V3(fwd.z, 0, -fwd.x); this.miss = F.miss; this.missT = MISS_S; w.dashT = 0.3; w.dashDir = fwd.clone(); w.invT = 0.5; P.parts.burst(chest(), COL.kore, 50, 6, 0.4, 0.9); L.doubles(w.m, side, fwd, () => this.miss, () => w.pos.clone()); if (F.mends) w.light = Math.min(100, w.light + F.mends * 0.6 * this.gift()); return; }
    // the rest strike: at what she aims at, else at the ground ahead
    const t = (c.lastTgt = c.target(w, fwd)), end = t ? null : this.ahead(w, fwd), at = u => (u ? () => u.point().clone() : () => end.clone());
    let foes = [t]; if (t && F.all) { const p = t.point(); foes = [t, ...c.targets().filter(u => u !== t && u.point().distanceTo(p) < 7).slice(0, 4)]; }
    let k = F.x * count * this.gift(); if (w.kind === 'kore' && this.moon > 0) { this.moon--; k *= this.moonX; if (this.moon <= 0) L.leave('moons'); }
    const land = (when, u, x, more) => { if (u) this.due.push({ at: this.t + when, u, b: { owner: w, spell: id, k: x }, more }); };
    if (id === 'crescentBlades') { L.blades(chest, foes.map(at), { n: F.n, launch: 0.2, gap: 0.06, fly: 0.28, size: 0.46 }); for (const u of foes) for (let i = 0; i < F.n; i++) land(0.48 + i * 0.06, u, k / F.n); }
    else if (id === 'jestSparks') { L.sparks(chest, at(t), { n: F.n, launch: 0.14, gap: 0.05, fly: 0.32 }); for (let i = 0; i < F.n; i++) land(0.46 + i * 0.05, t, k / F.n); }
    else if (id === 'galeKnot') { L.galeKnot(chest, foes.map(at), { step, hit: 0.6, size: 1.1 }); for (const u of foes) land(0.6, u, k, () => this.shove(u, w, 2.4)); }
    else if (id === 'thornwake') { this.later(0.3, () => { for (const u of foes) { const p = at(u)(); L.briars(p, { r: u && u.radius ? Math.max(0.8, u.radius) : 1, tall: 1.3 + step * 0.25, n: 9, ring: step > 1 ? 2 : 1, stay: 1.4 }); } }); for (const u of foes) land(0.45, u, k, () => this.hold(u, F.hold * (u.great ? 2.5 : 6))); }
    else if (id === 'foxfireLure') { L.foxRun(chest, at(t), { hit: 0.6, start: 0.1 }); land(0.6, t, k, () => { if (t.sp) { const key = 'w' + (this.n = (this.n || 0) + 1); L.burning(key, () => t.point().clone(), 0.8); for (let i = 1; i <= F.burn.turns; i++) land(i * 1.1, t, k * F.burn.share, () => { L.flare(t.point().clone()); if (i === F.burn.turns) L.leave('burn' + key); }); this.later(F.burn.turns * 1.1 + 0.2, () => L.leave('burn' + key)); } }); }
    else if (id === 'hollowmark') { const key = 'w' + (this.n = (this.n || 0) + 1); L.mark(key, at(t), { hit: 0.5, size: 1.0, over: 1 }); if (!t || !t.sp) this.later(1.2, () => L.leave('mark' + key)); land(0.5, t, k, () => { t.markT = this.t + MARK_S; t.markK = F.mark.k; this.later(MARK_S, () => L.leave('mark' + key)); t.markKey = key; }); }
  }
  witches() { const P = this.c.p; return [P.player(), P.ally()].filter(x => x && !(x.faint > 0)); }
  ahead(w, fwd) { const W = this.c.p.world, a = w.pos.clone().add(V3(0, 1.2, 0)); let q = a.clone(); for (let k = 1; k <= 18; k++) { q = a.clone().addScaledVector(fwd, k); const g = Math.max(W.h(q.x, q.z), W.wlAt(q.x, q.z)); if (q.y < g + 0.3) { q.y = g + 0.3; return q; } } return q; }
  later(s, fn) { this.due.push({ at: this.t + s, fn }); }
  // a beast set back by the wind, or held where it stands by the briars
  shove(u, w, by) { const b = this.c.beasts; if (!b || !b.C || !u.sp || u.great || !u.cursed) return; const dx = u.x - w.pos.x, dz = u.z - w.pos.z, d = Math.max(0.5, Math.hypot(dx, dz)), x = u.x + dx / d * by, z = u.z + dz / d * by; if (b.C.ok(u.S, x, z)) { u.x = x; u.z = z; } if (u.state === 'attack' || u.state === 'windup') u.state = 'chase'; u.cd = Math.max(u.cd || 0, 1.6); }
  hold(u, s) { if (!u.sp || !u.cursed) return; this.held.push({ u, x: u.x, z: u.z, till: this.t + s }); if (u.state === 'attack' || u.state === 'windup') u.state = 'chase'; u.cd = Math.max(u.cd || 0, s); }
  // a beast's blow at Kore while her doubles stand: it goes through one (the beasts ask). true: it missed
  dodge(w) { if (w.kind !== 'kore' || this.miss <= 0) return false; this.miss--; const f = V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)); this.L.popDouble(w.pos.clone().addScaledVector(V3(f.z, 0, -f.x), this.miss % 2 ? 0.95 : -0.95)); if (this.miss <= 0) this.L.leave('doubles'); return true; }
  // how much harder a hit lands on this one (Hollowmark)
  marked(u) { return u && u.markT > this.t ? u.markK : 1; }
  update(dt) {
    this.t += dt;
    for (const d of this.due.slice()) if (this.t >= d.at) { this.due.splice(this.due.indexOf(d), 1); if (d.fn) d.fn(); else if (!d.u.alive || d.u.alive()) { this.c.onHit(d.b, d.u); if (d.more) d.more(); } if (d.u && d.u.markKey && d.u.alive && !d.u.alive()) { this.L.leave('mark' + d.u.markKey); d.u.markKey = null; } }
    this.held = this.held.filter(h => h.till > this.t && h.u.cursed); for (const h of this.held) { h.u.x = h.x; h.u.z = h.z; }
    if (this.cradleT > 0 && (this.cradleT -= dt) <= 0) this.L.leave('cradle');
    if (this.miss > 0 && (this.missT -= dt) <= 0) { this.miss = 0; this.L.leave('doubles'); }
    if (!this.L.inFight) this.L.update(dt);      // (in a staged fight, fight_spells.js moves them)
  }
  // a staged fight opens: what lasts out here is put away
  clear() { this.due = []; this.held = []; this.moon = this.miss = this.cradleT = 0; this.L.clear(); }
}

// the first time she casts it, and the first time at each new strength: what it is and what it does, in one short line
export function firstWords(cast, w, id, step) {
  const A = cast.R.D.abilities[id], S = cast.R.D.spells.spells[id];
  if (!S) return `${NAME[w.kind]} casts ${A.name} (${cast.from(w.kind, id)}). ${A.text || ''}`;
  const F = S.forms[Math.max(1, step || 1) - 1]; return step > 1 ? `${A.name} is stronger now: ${F.says}.` : `${NAME[w.kind]} casts ${A.name}: ${F.says}.`;
}

// a mend or a Bramble Cradle on the witches in the open land (each land's beasts: castOther)
export function castAid(beasts, id, w) {
  const G = beasts.g, R = beasts.R, P = beasts.p, S = R.D.spells.spells[id]; if (!S) return; const step = stepOf(R, G.st, w.kind, id) || 1, more = giftSpells(R.D, G.st), F0 = S.forms[step - 1], F = more > 1 ? { ...F0, ...(F0.heal ? { heal: F0.heal * more } : {}), ...(F0.back ? { back: F0.back * more } : {}) } : F0, ev = o => beasts.events.push({ t: P.S.t, ...o });
  if (F.heal) {
    const got = [], to = [P.player(), P.ally()]; for (const x of to) { if (x.faint > 0) { if (!F.raise) continue; x.faint = 0; x.light = F.raise; x.m.root.visible = true; } let mx = 100; try { mx = R.stats(G.st, x.kind).light; } catch (_) { } const was = x.light; x.light = Math.min(100, x.light + F.heal / mx * 100); got.push(Math.round(x.light - was)); }
    ev({ what: 'mend', id, form: step, heal: F.heal, got, to: to.map(x => x.kind) });
  }
  if (F.back) { beasts.thornsK = F.back; beasts.thornsSoft = F.soft || 1; beasts.thornsT = THORNS_S; ev({ what: 'cradle', form: step, k: F.back }); }
}
