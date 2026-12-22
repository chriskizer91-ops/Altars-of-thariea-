// The spells in a staged fight, drawn (Dec 21, 2026): one for every land. The rules say what happened (spell_rules.js:
// 'spell', 'great', 'cast', 'heal', ...); this plays the witch's own great move for it (her models from Coven of the Moon
// Faire have one for nearly every spell, and until now the fights never used them), sets the camera, and starts the look at
// the foe (spell_looks.js). The two summons are Coven's own models: Lunara, the moth goddess, and Envoi, the Letter Wyrm.
//   fight: a land's fight object, as they all are: p (the page's scene, world, parts, camera), heroes (h.w: a witch),
//   foes (u.pos, u.target.point(), u.target.radius), stage { c0, dir, perp }, core, camFocus, say, face
import * as THREE from 'three';
import { playMove, bridgeMats } from './coven_chars.js';
import { HUE } from './spell_looks.js';
import { looksOf } from './world_spells.js';
import { makeLunara } from './summons/lunara.js';
import { makeEnvoi } from './summons/envoi.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-6))); return t * t * (3 - 2 * t); };
// each spell's move: its name in her model, and when it strikes there (seconds into the move). Io's can be joined part way
// in ('join': never earlier than this), Kore's always run from the start; both run faster where the spell is quick
const MOVE = {
  crescentBlades: { move: 'crescent', hit: 2.38 }, thornwake: { move: 'thorn', hit: 2.9 }, stag: { move: 'guardian', hit: 13.02, join: 6.2 },
  lunarMend: { move: 'salve', hit: 5.4, join: 3.3 }, raise: { move: 'revive', hit: 6.4, join: 4.0 }, garden: { move: 'garden', hit: 7.5, join: 4.2 },
  brambleCradle: { move: 'cradle', hit: 1.9, join: 0.5 }, harvestMoon: { move: 'e_moon', hit: 2.0 }, lunara: { move: 'summon', hit: 1.6 }, envoi: { move: 'summon', hit: 1.6 },
  jestSparks: { move: 'ill_omen', hit: 1.0, side: true }, galeKnot: { move: 'gravity', hit: 1.11, side: true }, mirage: { move: 'laugh', hit: 0.8 }, mirage2: { move: 'taunt_heal', hit: 1.5 },
  sealedFate: { move: 'sealed_fate', hit: 3.0, side: true }, curtainCall: { move: 'curtain_call', hit: 5.17, side: true }, foxfireLure: { move: 'gravity', hit: 1.11, side: true }, hollowmark: { move: 'ill_omen', hit: 1.0, side: true },
};

// the small words on her menu's buttons: how strong a spell is now (one dot for each step), and what it does at that step
export const pips = s => (s.of > 1 ? ` <i style="font:600 11px system-ui,sans-serif;letter-spacing:1px;color:#f0c97a">${'●'.repeat(s.step)}${'○'.repeat(s.of - s.step)}</i>` : '');
export const menuWords = s => (s.id === 'run' ? 'slip away (one try in two)' : s.id === 'blade' ? ['a strike', 'a keener strike', 'her sharpest strike', 'her finest strike'][(s.step || 1) - 1] : s.says || s.text || '');

export class FightSpells {
  // clear: (shot) => puts whatever stands in that shot's way out of sight (the land's own: its trees are hidden, and brought back at the end)
  constructor(fight, clear) {
    this.f = fight; this.clear = clear; this.shots = null; this.summons = {}; this.looks = looksOf(fight.p);
    this.t = 0; this.going = null;
  }
  // a fight begins: the summons she could call are made now, behind the closed iris, so nothing stops when she calls
  begin() { if (this.f.c && this.f.c.spells) this.f.c.spells.clear(); this.end(); this.looks.inFight = true; const C = this.f.core; if (!C || !C.step) return; if (C.step('io', 'lunara') && C.greatsHere) this.summon('lunara'); if (C.step('io', 'envoi')) this.summon('envoi'); }
  end() { this.shots = null; this.filming = false; this.looks.clear(); this.looks.inFight = false; this.settle(); for (const s of Object.values(this.summons)) this.hide(s); }
  summon(id) {
    if (this.summons[id]) return this.summons[id];
    try { const m = id === 'lunara' ? makeLunara({ detail: 0.7 }) : makeEnvoi({ detail: 0.7 }); this.f.p.scene.add(m.root); if (m.fx && !m.fx.parent) this.f.p.scene.add(m.fx); for (const g of [m.root, m.fx]) if (g) { g.traverse(o => { if (o.isMesh || o.isPoints) { o.frustumCulled = false; o.castShadow = false; } }); bridgeMats(g); } const s = { id, m, on: false }; this.hide(s); return (this.summons[id] = s); } catch (e) { console.warn('summon ' + id + ': ' + e.message); return null; }
  }
  hide(s) { s.on = false; s.m.root.visible = false; if (s.m.fx) s.m.fx.visible = false; }
  // ---------------------------------------------------------------- where things are
  hero(k) { return this.f.heroes.find(h => h.kind === k); }
  chest(h, up = 1.3) { return h.w.pos.clone().add(V3(0, up, 0)); }
  foeAt(u) { return u.target.point().clone(); }
  // where a blow lands to be seen: on the side of it that faces the witches, not in the middle of a great beast
  faceAt(u) { const p = this.foeAt(u), S = this.f.stage, d = V3(S.c0.x - p.x, 0, S.c0.z - p.z).normalize(); return p.addScaledVector(d, (u.target.radius || 0.8) * 0.8); }
  grand(u) { return Math.max(1, Math.min(2.4, this.size(u) * 0.62)); }      // (how much larger a small thing is drawn when it lands on a great beast)
  size(u) { return Math.max(0.9, (u.target.radius || 0.8) * 1.15); }
  dist(h, u) { return Math.hypot(u.pos.x - h.w.pos.x, u.pos.z - h.w.pos.z); }
  // ---------------------------------------------------------------- her move, joined and hurried so that it strikes when the rules say it lands
  move(h, key, hitAt, foe) {
    const M = MOVE[key], w = h.w; this.settle(); if (!M) return;
    if (foe) this.f.face(w, foe.pos); if (!playMove(w.m, M.move)) return;
    const g = (this.going = { w, key, foe, t: 0, hit: M.hit, yaw: w.yaw });
    if (w.kind === 'io') { const from = Math.min(M.hit - hitAt, Math.max(M.join || 0, M.hit - hitAt * 1.7)), at = Math.max(M.join || 0, from); const own = w.m.coven && w.m.coven.model; if (at > 0 && own && own.moveT != null) try { own.moveT = at; } catch (_) { } w.m.pace = Math.max(1, (M.hit - Math.max(0, at)) / hitAt); }
    else { w.m.pace = Math.max(1, M.hit / hitAt); if (M.side && foe) { const dx = foe.pos.x - w.pos.x, dz = foe.pos.z - w.pos.z; w.yaw = Math.atan2(-dz, dx); w.m.root.rotation.y = w.yaw; g.turned = true; try { w.m.model.targetDist = Math.hypot(dx, dz); } catch (_) { } } }
  }
  settle() { const g = this.going; if (!g) return; this.going = null; if (g.w.kind === 'io' && g.w.m.fx) g.w.m.fx.position.z = 0; g.w.m.pace = 0; if (g.turned && g.foe) { g.w.yaw = g.yaw; g.w.m.root.rotation.y = g.yaw; } }
  // ---------------------------------------------------------------- the camera of a spell: she casts, seen from the front; then what it does to the foe, close; then the field again
  // (the land's own camera runs first and sets S.freeCam; while a shot runs it is set again here)
  camera(dt) {
    const f = this.f, Q = this.shots, S = f.p.S; if (!Q) return; Q.t += dt; const s = Q.list.find(x => Q.t >= x.from && Q.t < x.to), end = () => { if (this.filming) { this.filming = false; f.snapCam = true; } };
    if (Q.t >= Q.end) { this.shots = null; end(); return; } if (!s) return end();
    if (s.k == null) { s.k = this.sees(s); if (s.k && this.clear) { const p = this.place(s, 0); try { this.clear(p); } catch (_) { } } }
    if (!s.k) return end();      // (a wall or a hill is in the way whichever side it is seen from: the field is shown instead)
    const p = this.place(s, (Q.t - s.from) / (s.to - s.from)); this.filming = true; S.freeCam = { pos: p.pos.toArray(), look: p.look.toArray() };
  }
  // where a shot stands, u (0 to 1) of the way through; s.k: 1, or -1 seen from the other side; s.near: how much of its distance is clear
  place(s, u) {
    const look = s.look(), off = s.pos().sub(look), W = this.f.p.world, P = this.f.stage.perp; if (s.k < 0) off.addScaledVector(P, -2 * off.dot(P)); if (s.a) off.applyAxisAngle(V3(0, 1, 0), s.a * (s.k || 1));
    const pos = off.multiplyScalar((s.near || 1) * (1 - (s.push || 0) * u)).add(look); pos.y = Math.max(pos.y, W.h(pos.x, pos.z) + 0.35, W.wlAt ? W.wlAt(pos.x, pos.z) + 0.25 : -1e9);
    const out = { pos, look }; if (this.f.stage.room && this.f.roomClamp) this.f.roomClamp(out); return out;
  }
  sees(s) {
    const W = this.f.p.world, So = this.f.p.solids, blk = (this.f.stage.blk || []).filter(o => !o.hideable), q = V3();
    const foes = this.f.foes.filter(u => u.hp > 0).map(u => ({ c: this.foeAt(u), r: this.size(u) })), seg = V3();
    for (const a of s.foe ? [0] : [0, 0.75, 1.35]) for (const side of [1, -1]) {      // (she may be seen from further round, where the foe stands close)
      s.k = side; s.a = a; s.near = 1; const { pos, look } = this.place(s, 0); let ok = true;
      for (const u of foes) { if (pos.distanceTo(u.c) < u.r * 1.45 + 0.7) ok = false; else if (!s.foe) { seg.subVectors(pos, look); const t = Math.max(0, Math.min(1, u.c.clone().sub(look).dot(seg) / seg.lengthSq())); if (q.copy(look).addScaledVector(seg, t).distanceTo(u.c) < u.r * 1.25) ok = false; } }
      for (let i = 1; i < 14 && ok; i++) { q.lerpVectors(look, pos, i / 14); if (W.h(q.x, q.z) > q.y - 0.12) ok = false; else for (const o of blk) if (q.y < o.top && Math.hypot(q.x - o.x, q.z - o.z) < (q.y >= o.crownY ? o.r : o.trunk)) { ok = false; break; } }
      if (ok && So && So.clear) { const c = So.clear(look, pos); if (c < 0.62) ok = false; else if (c < 1) s.near = c; }
      if (ok) return side;
    }
    return 0;
  }
  // how far away a camera must stand to hold this much (half its width and half its height, metres) on this screen
  far(hw, hh) { const c = this.f.p.camera, t = Math.tan((c.fov || 50) * Math.PI / 360); return Math.max(hw / (t * Math.min(c.aspect || 1.6, 2)), hh / t); }
  // she casts: from in front of her, a little to one side; both: the two of them
  onHer(h, both) {
    const S = this.f.stage, H = this.f.heroes, out = Math.sign(S.perp.dot(h.w.pos.clone().sub(S.c0))) || 1, gap = H[0].w.pos.distanceTo(H[1].w.pos) / 2, d = both ? this.far(gap + 1.25, 1.55) : this.far(1.15, 1.35), mid = () => (both ? H[0].w.pos.clone().lerp(H[1].w.pos, 0.5) : h.w.pos.clone());
    return { look: () => mid().add(V3(0, 1.12, 0)), pos: () => mid().addScaledVector(S.dir, d * 0.95).addScaledVector(S.perp, both ? 0 : out * d * 0.32).add(V3(0, 1.25, 0)), push: 0.12 };
  }
  // she and what she has called up beside her (it stands on the side toward the middle) (the stag then steps out toward the foe: the camera keeps well back)
  onCalled(h) {
    const S = this.f.stage, out = Math.sign(S.perp.dot(h.w.pos.clone().sub(S.c0))) || 1, mid = () => h.w.pos.clone().addScaledVector(S.perp, -out * 0.7), d = this.far(3.3, 2.3);
    return { look: () => mid().add(V3(0, 1.55, 0)), pos: () => mid().addScaledVector(S.perp, -out * d * 0.5).addScaledVector(S.dir, d * 0.9).add(V3(0, 1.1, 0)), push: 0.12 };
  }
  // a summon: it stands at the witches' side of the field; seen whole, she small beneath it
  onSummon(at, tall, wide) {
    const S = this.f.stage, side = Math.sign(S.perp.dot(at.clone().sub(S.c0))) || 1, d = this.far(wide, tall * 0.6);
    return { look: () => at.clone().add(V3(0, tall * 0.5, 0)), pos: () => at.clone().addScaledVector(S.dir, d * 0.88).addScaledVector(S.perp, -side * d * 0.4).add(V3(0, tall * 0.22 + 0.4, 0)), push: 0.14 };
  }
  // over a shoulder: the summon in front, the foe beyond it
  onBoth(at, U, tall) {
    const S = this.f.stage, side = Math.sign(S.perp.dot(at.clone().sub(S.c0))) || 1, c = U.reduce((a, u) => a.add(this.foeAt(u)), V3()).multiplyScalar(1 / U.length), mid = at.clone().add(V3(0, tall * 0.5, 0)).lerp(c, 0.42), run = at.distanceTo(c), d = this.far(run * 0.62 + 1.6, tall * 0.72);
    return { look: () => mid.clone(), pos: () => mid.clone().addScaledVector(S.perp, -side * d * 0.78).addScaledVector(S.dir, -d * 0.6).add(V3(0, 0.7, 0)), push: 0.1, foe: true };
  }
  // the foe, or all of them: from the witches' side, near enough to see it land
  // (low: what happens is at its feet, so the ground is in the picture)
  onFoes(U, k = 1, low = false) {
    const S = this.f.stage, c = () => U.reduce((a, u) => a.add(this.foeAt(u)), V3()).multiplyScalar(1 / U.length), m = c(), r = Math.max(...U.map(u => Math.hypot(this.foeAt(u).x - m.x, this.foeAt(u).z - m.z) + this.size(u) * 1.25)) * k, d = this.far(Math.max(1.5, r * 1.15), Math.max(1.35, r * 1.05));
    const room = S.c0.distanceTo(m) + 5; if (d > room) return null;      // (a great beast already fills the wide shot)
    return { look: () => c().add(V3(0, low ? -0.12 * r : 0.15 * r + (k - 1) * 0.9 * r, 0)), pos: () => c().addScaledVector(S.dir, -d * 0.92).addScaledVector(S.perp, d * 0.3).add(V3(0, d * 0.24 + 0.2, 0)), push: 0.1, foe: true };
  }
  // list: [[from, to, shot], ...] seconds after the cast began
  film(list) { const L = list.filter(x => x[2]).map(([from, to, s]) => ({ from, to, ...s })); this.shots = L.length ? { t: 0, list: L, end: Math.max(...L.map(x => x.to)) } : null; }
  filmBlow(h, U, e, k = 1) { const cut = Math.max(0.15, e.hitAt - 0.62), slow = e.hitAt > 1.6; this.film([slow ? [0.02, cut, this.onHer(h)] : [0, 0, null], [cut, e.hitAt + 0.95, this.onFoes(U, k, e.id === 'foxfireLure' || e.id === 'thornwake')]]); }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    this.t += dt; this.looks.update(dt);
    const g = this.going;
    if (g) {
      g.t += dt; const busy = !!g.w.m.coven.busy; if (!busy && g.t > 0.2) this.settle();
      // Io's own thorns and her stag rise beside her (Coven's fights stand closer): carried out to where the foe stands
      else if (g.w.kind === 'io' && g.foe && g.w.m.fx && g.w.m.coven.model) { const T = g.w.m.coven.model.moveT || 0, d = Math.hypot(g.foe.pos.x - g.w.pos.x, g.foe.pos.z - g.w.pos.z); if (g.key === 'stag') g.w.m.fx.position.z = Math.max(0, d - 1.8 - this.size(g.foe) * 0.6) * sm(11.7, 13.02, T); else if (g.key === 'thornwake') g.w.m.fx.position.z = T > 2.1 ? Math.max(0, d - 1.4) : 0; }
    }
    for (const s of Object.values(this.summons)) if (s.on) this.stepSummon(s, dt);
  }
  stepSummon(s, dt) {
    s.t += dt; const m = s.m; for (const c of s.cues) if (!c.done && s.t >= c.at) { c.done = true; m.play(c.play, true); s.pace = c.pace || 1; }
    const q = s.foe ? this.foeAt(s.foe) : null; if (q && m.state) { m.state.target = { x: q.x, y: q.y - m.root.position.y, z: q.z }; m.state.reach = Math.max(2, Math.hypot(q.x - m.root.position.x, q.z - m.root.position.z)); }
    let more = dt * s.pace; while (more > 1e-5) { const d = Math.min(1 / 30, more); m.animate(0, 0, this.t, d); more -= d; }
    if (s.t >= s.len) this.hide(s);
  }
  // a summon on the stage: at the side of the field, looking at the foe. cues: [{ at, play, pace }]
  call(id, foe, at, cues, len, scale = 1) {
    const s = this.summon(id); if (!s) return null; const m = s.m; m.reset && m.reset(); m.root.position.copy(at); m.root.scale.setScalar(scale); if (m.fx) { m.fx.position.set(0, m.root.position.y, 0); }
    m.root.rotation.y = Math.atan2(foe.pos.x - at.x, foe.pos.z - at.z); m.root.visible = true; if (m.fx) m.fx.visible = true; Object.assign(s, { on: true, t: 0, foe, cues: cues.map(c => ({ ...c })), len, pace: 1 }); return s;
  }
  dur(id, act, hitI) { const A = this.summons[id].m.ACTIONS[act]; return { dur: A.dur, hit: hitI == null ? A.dur : A.dur * A.hits[hitI] }; }
  ground(p) { return V3(p.x, this.looks.o.ground(p.x, p.z), p.z); }
  // ---------------------------------------------------------------- what the rules say happened. true: drawn here, nothing more to draw
  onEv(e) {
    const f = this.f, L = this.looks, C = f.core, h = e.who ? this.hero(e.who) : null, foe = e.foe != null ? f.foes[e.foe] : null, S = f.stage, wide = len => { f.camFocus = { wide: true, t: 0, len }; };
    switch (e.what) {
      case 'spell': case 'great': {
        const U = (e.foes || [e.foe]).map(i => f.foes[i]).filter(Boolean), at = U.map(u => () => this.foeAt(u)), face = U.map(u => () => this.faceAt(u)), gr = this.grand(foe), hit = e.hitAt, hand = () => this.chest(h, 1.35), many = U.length > 1, big = this.size(foe); if (e.id !== 'lunara' && e.id !== 'envoi') this.filmBlow(h, U, e, { sealedFate: 1.5, hollowmark: 1.45, galeKnot: 1.2, foxfireLure: 1.3, crescentBlades: 1.15, thornwake: 1.25, jestSparks: 1.15 }[e.id] || 1);
        if (e.id === 'crescentBlades') { this.move(h, 'crescentBlades', hit, foe); L.blades(hand, face, { big: gr, n: e.n, launch: hit - 0.34, gap: e.gap }); f.camFocus = { w: h.w, t: 0, len: 1.9, foe, wide: many }; }
        else if (e.id === 'thornwake') {
          if (e.step >= 3) { this.move(h, 'stag', hit, foe); wide(e.len); this.film([[0.02, e.first ? 1.3 : 0.02, this.onHer(h)], [e.first ? 1.3 : 0.02, hit - 0.35, this.onCalled(h)], [hit - 0.35, hit + 1.0, this.onFoes(U, 1.35, true)]]); this.later(hit, () => { for (const u of U) L.briars(u.pos, { r: this.size(u) * 0.95, tall: 1.2 + this.size(u) * 0.9, n: 12, ring: 2, stay: 1.8 }); }); }
          else { this.move(h, 'thornwake', hit, foe); this.later(hit - 0.12, () => L.briars(foe.pos, { r: big * 0.95, tall: 1.1 + big * 0.7 + (e.step - 1) * 0.5, n: e.step > 1 ? 13 : 9, ring: e.step, stay: 1.6 })); f.camFocus = { w: h.w, t: 0, len: e.len, foe, wide: true }; }
        }
        else if (e.id === 'jestSparks') { this.move(h, 'jestSparks', hit * 0.75, foe); L.sparks(hand, face[0], { big: gr, n: e.n, launch: hit - 0.36, gap: e.gap }); f.camFocus = { w: h.w, t: 0, len: 1.7, foe }; }
        else if (e.id === 'galeKnot') { this.move(h, 'galeKnot', hit * 0.6, foe); L.galeKnot(hand, at, { step: e.step, hit, size: big * 1.15 }); wide(e.len); }
        else if (e.id === 'foxfireLure') { this.move(h, 'foxfireLure', hit * 0.5, foe); L.foxRun(() => this.chest(h, 1.2), face[0], { big: gr, hit, start: hit > 1.6 ? 1.0 : 0.3 }); wide(e.len); }
        else if (e.id === 'hollowmark') { this.move(h, 'hollowmark', hit * 0.9, foe); L.mark(e.foe, face[0], { hit, size: Math.min(2.6, big * 1.25), over: big }); wide(e.len); }
        else if (e.id === 'lunara') this.lunara(h, foe, e, big);
        else if (e.id === 'envoi') this.envoi(h, foe, U, e, big);
        else if (e.id === 'sealedFate') { if (e.step >= 2) { this.move(h, 'curtainCall', hit, foe); L.curtain(at[0], S.perp, S.dir, { hit, size: big }); f.say('Curtain Call', 2200); } else { this.move(h, 'sealedFate', hit - 0.5, foe); L.sealFalls(at[0], { hit, size: big }); f.say('Sealed Fate', 1800); } wide(e.len); }
        if (e.what === 'great' && f.emit) f.emit('fightGreat', { id: e.id });
        return true; }
      case 'blade': if (e.step > 1) this.later(0.55, () => L.slash(this.faceAt(foe), S.dir, e.who, e.step, this.grand(foe))); return false;      // (the land walks her in and out)
      case 'cast': {
        if (e.id === 'lunarMend') { const down = f.heroes.some(x => x.down) && e.step >= 3; this.move(h, down ? 'raise' : e.step >= 4 ? 'garden' : 'lunarMend', e.hitAt); }
        else if (e.id === 'mirage') this.move(h, e.step >= 2 ? 'mirage2' : 'mirage', e.hitAt, f.foes.find(u => u.hp > 0));
        else this.move(h, e.id, e.hitAt);
        if (e.id === 'harvestMoon') { const far = Math.max(16, ...f.foes.map(u => this.dist(h, u) + this.size(u) * 2)); L.harvestMoon(this.ground(S.c0.clone().addScaledVector(S.dir, far)).add(V3(0, 5.2, 0)), () => this.hero('kore').w.pos.clone(), e.len + 1); }
        wide(e.len); if (e.id === 'harvestMoon') this.film([[0.02, e.hitAt - 0.9, this.onHer(h)]]); else this.film([[0.02, e.hitAt + 0.9, this.onHer(h, e.id !== 'mirage')]]); return true; }
      case 'heal': L.mend(f.heroes.filter(x => !x.down).map(x => x.w.pos.clone()), e.step); return false;      // (the land shows the numbers)
      case 'echo': L.mend(f.heroes.filter(x => !x.down).map(x => x.w.pos.clone()), 1); f.heroes.forEach((u, i) => { if (!u.down && e.got[i] > 0) f.num(this.chest(u, 2.4), '+' + Math.round(e.got[i]), '#c8ffc0'); }); return true;
      case 'revive': for (const k of e.up) { const u = this.hero(k); u.w.m.root.visible = true; if (u.w.m.fx) u.w.m.fx.visible = true; const p = this.ground(u.w.pos); L.shaft(p, HUE.gold, 1.1, 8, 1.8, 0.8); L.halo(p, HUE.heal, 0.2, 2.2, 1.2, 1); L.burst(this.chest(u, 0.8), HUE.heal, 60, 4, 0.35, 1.2); f.num(this.chest(u, 2.4), 'up again', '#c8ffc0'); } f.say(e.up.length > 1 ? 'Both get up.' : `${e.up[0] === 'io' ? 'Io' : 'Kore'} gets up.`, 1800); return true;
      case 'cradle': L.cradle(f.heroes.map(x => () => x.w.pos), e.step); f.say(e.soft ? 'Bramble Cradle: a third of a blow comes back, and blows hurt less' : `Bramble Cradle: ${e.k >= 0.3 ? 'a third' : 'a fifth'} of a blow comes back`, 2200); return true;
      case 'thorns': L.briars(foe.pos, { r: this.size(foe) * 0.8, tall: 0.8, n: 6, stay: 0.4 }); if (!C.thorns || C.thorns.turns <= 0) L.leave('cradle'); return true;
      case 'mirage': { const K = h; L.doubles(K.w.m, S.perp, S.dir, () => (K.down ? 0 : K.dodge), () => K.w.pos.clone()); f.say(e.n > 1 ? 'Mirage: they go for her doubles, and 2 blows miss' : 'Mirage: they go for her double, and 1 blow misses', 2200); if (e.got > 0) f.num(this.chest(K, 2.4), '+' + Math.round(e.got), '#c8ffc0'); return true; }
      case 'dodged': if (e.who === 'kore' && !e.luck) { L.popDouble(h.w.pos.clone().addScaledVector(S.perp, h.dodge % 2 ? -0.95 : 0.95).addScaledVector(S.dir, 0.55)); if (h.dodge <= 0) L.leave('doubles'); } return false;
      case 'harvestMoon': L.moons(() => this.hero('kore').w.pos, () => (C.moon ? C.moon.left : 0)); f.say("Harvest Moon: Kore's next 3 blows hit harder", 2200); return true;
      case 'moonGone': L.leave('moons'); return true;
      case 'held': f.num(this.foeAt(foe).add(V3(0, 0.7, 0)), 'held', '#bfe8b0'); return true;
      case 'burning': L.burning(e.foe, () => this.foeAt(foe), this.size(foe) * 0.8); return true;
      case 'burn': L.flare(this.faceAt(foe), this.grand(foe)); if (e.left <= 0) L.leave('burn' + e.foe); return true;
      case 'marked': f.say('Hollowmark: it takes a quarter more from both', 2200); return true;
      case 'markGone': L.leave('mark' + e.foe); return true;
      case 'cut': L.leave('mark' + e.foe); L.leave('burn' + e.foe); return false;
      case 'down': if (e.who === 'kore') { L.leave('doubles'); L.leave('moons'); } return false;
      case 'secondWind': { const p = this.ground(h.w.pos); L.shaft(p, HUE.gold, 1, 8, 1.4, 0.8); f.say(`Second Wind: ${e.who === 'io' ? 'Io' : 'Kore'} gets up again`, 2000); if (f.emit) f.emit('secondWind'); return true; }
      case 'won': case 'lost': for (const k of ['cradle', 'doubles', 'moons']) L.leave(k); return false;
    }
    return false;
  }
  later(at, fn) { const q = this.looks.start(at + 0.01, t => { if (!q.did && t >= at) { q.did = true; fn(); } }); }
  // Io's great ritual: Lunara rises at the side of the field, and her moonbeams fall on the foe; the full prayer brings the moon itself down
  lunara(h, foe, e, big) {
    const f = this.f, L = this.looks, S = f.stage, full = e.step >= 2; this.move(h, 'lunara', Math.min(1.4, e.hitAt * 0.5)); f.camFocus = { wide: true, t: 0, len: e.len + 0.4 };
    const at = this.ground(S.c0.clone().addScaledVector(S.perp, (S.perp.dot(h.w.pos.clone().sub(S.c0)) > 0 ? 1 : -1) * 3.4).addScaledVector(S.dir, 1.4)), rise = e.first ? 0.5 : 0.15; f.say(full ? "Lunara's Answer: the full prayer" : "Lunara's Answer", 2200);
    L.shaft(at, HUE.silver, 2.2, 14, 1.9, 0.75); L.halo(at, HUE.moon, 0.4, 4.4, 1.5, 0.9); L.halo(at, HUE.silver, 3.8, 0.6, 1.2, 0.7);
    if (this.summon('lunara')) { const A = this.dur('lunara', 'appear'), R = this.dur('lunara', 'release', 5), up = Math.min(1.5, (e.hitAt - rise) * 0.5), blow = e.hitAt - rise - up; this.call('lunara', foe, at, [{ at: rise, play: 'appear', pace: Math.max(1, A.dur / up) }, { at: rise + up, play: 'release', pace: Math.max(0.6, R.hit / blow) }, { at: e.hitAt + 0.9, play: 'leave', pace: 1.6 }], e.hitAt + 2.6); }
    { const q = e.first ? 0.75 : 0.02, seen = e.first ? 2.6 : e.hitAt * 0.45; this.film([[0.02, q, e.first ? this.onHer(h) : null], [q, seen, this.onSummon(at, 4.3, 3.2)], [seen, e.hitAt - 0.7, this.onBoth(at, [foe], 4.4)], [e.hitAt - 0.7, e.hitAt + 1.1, this.onFoes([foe], 1.35)]]); }
    L.moonbeams(() => this.foeAt(foe), { hit: e.hitAt, n: full ? 6 : 3, gap: full ? 0.2 : 0.28, size: big, moon: full });
  }
  // Envoi: Io's letters fold into the Letter Wyrm behind her, and its fire runs over every foe
  envoi(h, foe, U, e, big) {
    const f = this.f, L = this.looks, S = f.stage, from = h.w.pos.clone(); this.move(h, 'envoi', 1.4); f.camFocus = { wide: true, t: 0, len: e.len + 0.4 }; f.say('Envoi, the Letter Wyrm', 2600);
    const at = this.ground(S.c0.clone().addScaledVector(S.perp, (S.perp.dot(h.w.pos.clone().sub(S.c0)) > 0 ? 1 : -1) * 3.0).addScaledVector(S.dir, 0.6));
    L.start(1.6, t => { for (let k = 0; k < 4; k++) { const a = Math.random() * 6.28, p = from.clone().add(V3(Math.cos(a) * 0.5, 1.1 + Math.random() * 0.8, Math.sin(a) * 0.5)), v = at.clone().add(V3(0, 2, 0)).sub(p).multiplyScalar(0.9).add(V3(Math.sin(a) * 2, 1.4, Math.cos(a) * 2)); L.emit(p, v, Math.random() < 0.7 ? [1, 0.93, 0.76] : HUE.ember, 0.2, 1.0, 0.4); } });
    if (this.summon('envoi')) { const A = this.dur('envoi', 'summon'), B = this.dur('envoi', 'envoi', 8), rise = 0.4, up = Math.min(2.4, (e.hitAt - rise) * 0.52), blow = e.hitAt - rise - up; this.call('envoi', foe, at, [{ at: rise, play: 'summon', pace: Math.max(1, A.dur / up) }, { at: rise + up, play: 'envoi', pace: Math.max(0.6, B.hit / blow) }, { at: e.hitAt + 1.2, play: 'leave', pace: 1.4 }], e.hitAt + 3); }
    this.film([[0.02, 0.9, this.onHer(h)], [0.9, 2.9, this.onSummon(at, 7.4, 5.2)], [2.9, e.hitAt - 1.0, this.onBoth(at, U, 6.4)], [e.hitAt - 1.0, e.hitAt + 1.2, this.onFoes(U, 1.6)]]);
    let k = 0; const n = 8; L.start(e.hitAt + 0.8, t => { while (k < n && t >= e.hitAt - (n - k) * 0.2) { const u = U[k % U.length], p = this.foeAt(u); k++; L.burst(p, HUE.ember, 40, 6, 0.45, 0.8); L.halo(this.ground(p), HUE.ember, 0.2, big * 1.7, 0.6, 0.8); } if (!this.lit && t >= e.hitAt) { this.lit = true; for (const u of U) { const p = this.foeAt(u); L.shaft(this.ground(p), HUE.ember, this.size(u) * 1.5, 13, 1.3, 1); L.burst(p, HUE.ember, 180, 12, 0.6, 1.5); L.burst(p, HUE.gold, 80, 8, 0.4, 1.4); L.halo(this.ground(p), HUE.gold, 0.4, this.size(u) * 4, 1, 1); } } }, () => { this.lit = false; });
  }
}
