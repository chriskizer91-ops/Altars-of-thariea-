// The Glass Desert, step 3: casting in the world, and the Rite of the Glass (Altars of Thariea, Dec 14, 2026). Copied from
// Mirrormere's casting (game/mirrormere/mere_cast.js, read its header; itself Home Isle's isle_cast.js), changed only where
// the desert is its own:
//   - no water: Moonstep has nothing to bear her on here, Reedbreath is not in the chooser (glass_spells.js), nothing sinks;
//     the view under the water and the dive are left out (waterFloor, sink, camFloor answer "no water").
//   - the desert's spells (glass_spells.js LOOK):
//       Glasswind (Kore, from the Sun-glass): a bolt in Gale (Home Isle's rule) and a cone of glass sand blown ahead.
//       Brass Flare (Io, from the Sun-Bronze Knife): Io's ring in Ember colours, a burst of sunlight round her.
//       Shardstep (Io, from the Glass Knife): a short dash ahead through a spray of glass shards.
//       Sandglass (both, from the Rite of the Glass): made here, as Eleven Altars has no code for it (its lore: "for a
//       heartbeat the world slows"): a ring of gold sand falling upward round her, and for 6 seconds (9 with Starwise, the
//       catalog's "travel rites last longer") the wind, the sand, the storm and the hourglasses run at a third
//       (worldPace(), read by glass_play.js); 30 seconds to gather again. The witches themselves are not slowed.
//     Mirrormere's carried spells (Crescent Blades, Crescent Cut, Undertow, Silverleaf Salve) are drawn as there.
//   - Lantern Sight (Eleven Altars' field rite) leads to the rite's table while the rite is unanswered, and to the places
//     not yet found (as Mirrormere hands it its standing stones).
// Every position comes from the places' data (marks.P, marks.tableAt) and the land's height, never a model.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { FieldRites, TRAVEL } from 'ea/fieldspells.js';
import { chime } from 'ea/rites.js';
import { spellList, fightList, spellFrom, formNow, LOOK } from './glass_spells.js';
import { WorldSpells, firstWords } from '../shared/world_spells.js';
import { GlassRite } from './glass_rite.js';
export { LOOK };

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
// Eleven Altars' own colours (magic.js COL; fieldspells.js LEAF, WIND, MOON), as isle_cast.js
const LEAF = [0.55, 1.0, 0.45], WIND = [0.8, 1.0, 0.95], MOON = [0.7, 0.85, 1.0], SILVER = [0.85, 0.92, 1.0];
// the desert's own colours: glass sand, gold sand, sunlight, glass shards
const SAND = [1.0, 0.86, 0.6], GOLD = [1.0, 0.82, 0.35], SUN = [1.0, 0.78, 0.4], SHARD = [0.75, 0.95, 0.9];
// Sandglass (made here): seconds of slow world, with Starwise, how slow, seconds to gather again
export const SANDGLASS = { secs: 6, starwise: 9, pace: 1 / 3, cd: 30 };
const NAME = { io: 'Io', kore: 'Kore' };

// (isle_cast.js) the two controls' look
const CSS = `
#bCast{right:4px;bottom:96px;width:76px;height:76px;font:700 16px var(--serif)!important;border-color:rgba(255,226,170,.85)!important;background:radial-gradient(circle at 50% 40%,rgba(255,236,190,.25),rgba(30,10,44,.6) 64%)!important;color:#fff3df}
#bSpell{position:absolute;pointer-events:auto;right:92px;bottom:92px;min-width:64px;max-width:118px;height:44px;padding:0 10px;border-radius:22px;border:1.5px solid rgba(240,201,122,.6);background:rgba(30,10,44,.62);color:#f6ead4;font:600 13px var(--serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#spellList{position:fixed;z-index:9;right:max(12px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 196px);width:min(250px,70vw);max-height:46vh;overflow:auto;border-radius:16px;padding:6px;background:rgba(26,12,38,.95);border:1px solid rgba(240,201,122,.45)}
#spellList button{display:block;width:100%;min-height:46px;margin:3px 0;padding:4px 12px;text-align:left;border-radius:12px;border:1px solid rgba(240,201,122,.25);background:rgba(42,18,54,.8);color:#f6ead4;font:600 15px var(--serif)}
#spellList button.on{background:rgba(240,201,122,.35)}
#spellList small{display:block;font:500 11.5px system-ui,sans-serif;color:#cdbbe0}
#spellList.mouse{bottom:56px;max-height:calc(100vh - 136px)}
@media(pointer:fine){#castKeys{position:fixed;right:14px;bottom:14px;z-index:5;font:600 13px var(--serif);color:#f6ead4;background:rgba(24,16,40,.55);border:1px solid rgba(240,201,122,.45);border-radius:14px;padding:6px 12px;pointer-events:auto;cursor:pointer}}
@media(pointer:coarse){#castKeys{display:none}}
`;


export class GlassCast {
  // page: as glass_growth's (scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, toast, player(), ally());
  // growth: the GlassGrowth
  constructor(page, growth) {
    this.p = page; this.g = growth; this.R = growth.R; this.chosen = { io: null, kore: null }; this.told = {}; this.events = [];
    const P = page, M = P.marks;
    this.bolts = new Bolts(P.parts); this.spells = new WorldSpells(this);
    // the Rite of the Glass at the table of the two hourglasses (glass_rite.js)
    this.rite = new GlassRite(page, growth, this);
    // Eleven Altars' field rites, given this land: no wells; Lantern Sight leads to the rite's table while it is unanswered,
    // and to the places not yet found
    const landmarks = { wells: [], get marks() { return growth.places; }, get found() { return growth.found; } };
    const rite = this.rite;
    const altars = { get list() { return [{ x: rite.at.x, z: rite.at.z, kindled: rite.solved, name: 'table of the two hourglasses' }]; } };
    this.field = new FieldRites({ scene: P.scene, world: P.world, solids: P.solids, landmarks, parts: P.parts, altars, WL: P.world.wlAt(M.P.oasis.x, M.P.oasis.z) });
    this.field.onSay = (m, ms) => growth.say(m, ms);
    TRAVEL.veil = false; TRAVEL.breath = 0; TRAVEL.sink = 0;
    this.dive = { deep: false, sank: false, bed: false, under: false, onLake: false };      // (never set here: no water)
    this.slow = 0; this.slowFor = 0; this.sgCd = 0;      // Sandglass: seconds of slow world left, how long it was cast for, seconds to gather
    // Sandglass slows the wind too: the push of the storm at the wall (as the growing's wrap of windAt, one more layer)
    const W = P.world, wa = W.windAt.bind(W);
    W.windAt = (x, z) => { const w = wa(x, z); return this.slow > 0 ? { ...w, s: w.s * SANDGLASS.pace } : w; };
    this.ui();
  }
  st() { return this.g.st; }
  ev(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- what she can cast now (glass_spells.js)
  list(who) { return spellList(this.R, this.g.A, this.st(), who); }
  fightList(who) { return fightList(this.R, this.g.A, this.st(), who); }      // (her menu in a staged fight)
  from(who, id) { return spellFrom(this.R, this.g.A, this.st(), who, id); }
  form(who, id) { return formNow(this.R, this.g.A, this.st(), who, id); }
  current() {
    const w = this.p.player(), L = this.list(w.kind);
    if (!L.includes(this.chosen[w.kind])) this.chosen[w.kind] = L[0] || null;   // a spell lost at camp leaves the chooser at once
    return this.chosen[w.kind];
  }
  pick(id) { const w = this.p.player(); this.chosen[w.kind] = id; this.paint(); }
  next() { const w = this.p.player(), L = this.list(w.kind); if (L.length < 2) return; this.pick(L[(L.indexOf(this.current()) + 1) % L.length]); }
  // ---------------------------------------------------------------- casting (isle_cast.js cast, with the desert's spells)
  cast() {
    const P = this.p, S = P.S, w = P.player();
    if (!S.started || S.paused || S.hold || S.talking || w.faint > 0 || this.rite.open) return null;
    const id = this.current(); if (!id) { this.g.say('Nothing to cast yet.', 2000); return null; }
    w.cd = w.cd || {}; if (w.cd.cast > 0) return null;
    const A = this.R.D.abilities[id], fwd = V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)), from = w.pos.clone().add(V3(0, 1.35, 0)).addScaledVector(fwd, 0.45);
    const form = this.form(w.kind, id);
    let say = null; this.lastTgt = null;
    if (id === 'sandglass') {      // (made here: Eleven Altars has no code for it)
      if (this.sgCd > 0) { this.g.say(`Sandglass is gathering again (${Math.ceil(this.sgCd)} s).`, 2200); return null; }
      this.sandglass(w); say = null;
    }
    else if (A.kind === 'field') {
      if (A.fromGround && !w.ground) { this.g.say(`${A.name} rises only from the ground under her feet.`, 2400); return null; }      // (Home Isle's proposals, abilities.json)
      if (A.fromGround === 'land' && this.onBridge(w)) { this.g.say(`${A.name} rises only from the land, not from a bridge of thread.`, 2600); return null; }
      if (A.notAfterLift && w.lifted) { this.g.say(`${A.name} is spun only from a leap off her own feet, not while wind or a vine carries her.`, 3000); return null; }
      say = this.field.cast(A.field, w, fwd); if (say && say.includes('gathering again')) { this.g.say(say, 2200); return null; }
      if (A.wait != null && this.field.cd[A.field] > A.wait) this.field.cd[A.field] = A.wait;
      if (A.lifts) w.lifted = true;
    }
    else this.spells.cast(id, w, fwd);      // (the thirteen spells that grow, one drawing for every land: shared/world_spells.js)
    if (A.kind !== 'field') w.yaw = S.camYaw;
    this.events.push({ t: S.t, id, who: w.kind, form });
    this.ev('castAny'); this.ev('cast:' + id); if (!w.ground) this.ev('castAir:' + id);
    if (!this.told.first) { this.told.first = 1; this.ev('firstCast', { spell: A.name }); }
    // the first time: what it is and what it does, in one clear line (isle_cast.js), and its form where it has two
    const key = w.kind + ':' + id + (form ? ':' + form : '');
    if (!this.told[key]) { this.told[key] = 1; this.g.say(firstWords(this, w, id, form), 5200); }
    else if (say) this.g.say(say, 3200);
    return id;
  }
  // Glasswind: a cone of glass sand blown ahead of her (the bolt carries the spell; this is its storm)
  glassSand(w, fwd) {
    const P = this.p, p = w.pos.clone().add(V3(0, 1.1, 0)).addScaledVector(fwd, 0.6);
    for (let i = 0; i < 90; i++) { const a = (Math.random() - 0.5) * 0.9, c = Math.cos(a), s = Math.sin(a), dx = fwd.x * c - fwd.z * s, dz = fwd.z * c + fwd.x * s, v = 9 + Math.random() * 8;
      P.parts.emit(p.x, p.y + (Math.random() - 0.5) * 0.6, p.z, dx * v, (Math.random() - 0.3) * 1.5, dz * v, Math.random() < 0.3 ? WIND : SAND, 0.18 + Math.random() * 0.12, 0.7 + Math.random() * 0.4, 0.5); }
    chime(392, 0.9, 0.03); chime(1568, 0.6, 0.02);
  }
  // Sandglass: a ring of gold sand falling upward round her; the world runs at a third for a while (worldPace)
  sandglass(w) {
    const P = this.p, p = w.pos.clone(), star = ['io', 'kore'].some(k => (this.st().witches[k].passives || []).includes('starwise'));
    this.slowFor = this.slow = star ? SANDGLASS.starwise : SANDGLASS.secs; this.sgCd = SANDGLASS.cd; w.cd.cast = 0.8;
    P.parts.ring(p.clone().add(V3(0, 0.2, 0)), GOLD, 120, 1.4, 3, 0.6, 1.6);
    for (let k = 0; k < 80; k++) { const a = Math.random() * TAU, r = 0.6 + Math.random() * 1.8;
      P.parts.emit(p.x + Math.cos(a) * r, p.y + Math.random() * 0.3, p.z + Math.sin(a) * r, 0, 0.8 + Math.random() * 1.4, 0, GOLD, 0.16, 2.2, -0.15); }
    [523.25, 392, 261.63].forEach((f, k) => setTimeout(() => chime(f, 2.0, 0.045), k * 180));
    this.events.push({ t: P.S.t, what: 'sandglass', secs: this.slow, starwise: star }); this.ev('sandglassCast', { secs: this.slow });
  }
  // how fast the world runs: a third while Sandglass holds, else 1 (glass_play.js: the wind's push, the storm's sand, the
  // dust and sparks, the hourglasses and the land's own moving shaders)
  worldPace() { return this.slow > 0 ? SANDGLASS.pace : 1; }
  // (isle_cast.js) is she standing on one of Kore's bridges
  onBridge(w) { return !!this.bridgeUnder(w); }
  bridgeUnder(w) {
    if (!w.ground) return null;
    for (const b of this.field.bridges) { const dx = w.pos.x - b.x, dz = w.pos.z - b.z, s = Math.sin(b.yaw), c = Math.cos(b.yaw);
      if (Math.abs(dx * s + dz * c) <= b.len / 2 + 0.3 && Math.abs(dx * c - dz * s) <= b.w / 2 + 0.3 && Math.abs(w.pos.y - b.y) < 0.6) return b; }
    return null;
  }
  // what a bolt can strike here: the cursed animals (step 4: this.beasts; no shrines in the desert)
  target(w, fwd) {
    let best = null, bs = 1e9;
    for (const t of this.targets()) { const p = t.point(), d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z); if (d > 40) continue;
      const dot = ((p.x - w.pos.x) * fwd.x + (p.z - w.pos.z) * fwd.z) / Math.max(d, 1e-3); if (dot < 0.55 && d > 6) continue;
      const s = d * (1.6 - dot); if (s < bs) { bs = s; best = t; } }
    return best;
  }
  targets() { return this.beasts ? this.beasts.targets() : []; }
  onHit(b, t) { if (t.sp && this.beasts) this.beasts.hitBy(t, b); }
  // ---------------------------------------------------------------- no water here (glass_play.js asks as Mirrormere's does)
  sink() { return 0; }
  diving() { return false; }
  breathing() { return false; }
  camFloor(def) { return def; }
  waterFloor() { return -1e9; }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, w = P.player(), W = P.world;
    this.bolts.update(dt, () => this.targets(), (b, t) => this.onHit(b, t), (x, z) => Math.max(W.h(x, z), W.wlAt(x, z) - 0.3));
    this.field.update(dt, w); this.spells.update(dt);
    // Sandglass: the slow world running out, and gathering again
    if (this.slow > 0) { this.slow -= dt; if (Math.random() < dt * 20) { const a = Math.random() * TAU; P.parts.emit(w.pos.x + Math.cos(a) * 1.2, w.pos.y + 0.2, w.pos.z + Math.sin(a) * 1.2, 0, 1.1, 0, GOLD, 0.14, 1.6, -0.1); }
      if (this.slow <= 0) { this.slow = 0; this.ev('sandglassEnd'); this.events.push({ t: P.S.t, what: 'sandglass ended' }); } }
    if (this.sgCd > 0) this.sgCd = Math.max(0, this.sgCd - dt);
    this.rite.update(dt);
    if (P.S.frame % 3 === 0) this.paint();
  }
  look() { }      // (Mirrormere's view under the water: none here)
  // ---------------------------------------------------------------- the two controls: Cast, and the chooser (isle_cast.js)
  ui() {
    if (!document.getElementById('cast-css')) { const s = document.createElement('style'); s.id = 'cast-css'; s.textContent = CSS; document.head.appendChild(s); }
    const pad = document.querySelector('#touch .pad');
    const cast = document.createElement('button'); cast.id = 'bCast'; cast.textContent = 'Cast';
    const pick = document.createElement('button'); pick.id = 'bSpell'; pick.textContent = '';
    if (pad) { pad.appendChild(cast); pad.appendChild(pick); }
    const press = (b, fn) => { b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('press'); fn(); }, { passive: false });
      b.addEventListener('touchend', e => { e.preventDefault(); b.classList.remove('press'); }); b.addEventListener('mousedown', e => { e.stopPropagation(); fn(); }); };
    press(cast, () => this.cast()); press(pick, () => this.openList());
    const keys = document.createElement('div'); keys.id = 'castKeys'; document.body.appendChild(keys); keys.addEventListener('click', () => this.openList());
    addEventListener('keydown', e => { const S = this.p.S; if (!S.started || S.talking || S.paused || this.rite.open) return;
      if (e.code === 'KeyF') this.cast(); if (e.code === 'KeyV') this.next();
      if (/^Digit[1-9]$/.test(e.code)) { const L = this.list(this.p.player().kind), id = L[+e.code.slice(5) - 1]; if (id) this.pick(id); } });
    this.el = { cast, pick, keys };
  }
  openList() {
    const old = document.getElementById('spellList'); if (old) { old.remove(); return; }
    this.ev('spellList');
    const w = this.p.player(), L = this.list(w.kind), cur = this.current(), R = this.R;
    const d = document.createElement('div'); d.id = 'spellList';
    if (!document.querySelector('#touch:not(.gone)')) d.className = 'mouse';      // (look pass 4) no touch buttons on screen (a mouse): the list sits lower, just over the 'F cast' line, and grows so all of it shows where the screen allows
    d.innerHTML = L.map(id => `<button data-sp="${id}" class="${id === cur ? 'on' : ''}">${R.D.abilities[id].name}<small>${this.from(w.kind, id)}${this.cdLeft(id) ? ' · gathering' : ''}</small></button>`).join('') || '<p style="margin:8px;color:#cdbbe0">Nothing to cast yet.</p>';
    for (const ev of ['touchstart', 'mousedown']) d.addEventListener(ev, e => e.stopPropagation());
    d.addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) { this.pick(b.dataset.sp); d.remove(); this.ev('pick'); this.ev('pick:' + b.dataset.sp); } });
    document.body.appendChild(d);
  }
  cdLeft(id) { const A = this.R.D.abilities[id]; if (id === 'sandglass') return this.sgCd > 0; return A.kind === 'field' ? !this.field.ready(A.field) : false; }
  paint() {
    const id = this.current(), E = this.el, R = this.R; if (!E) return;
    const name = id ? R.D.abilities[id].name : '—';
    if (E.pick.textContent !== name) E.pick.textContent = name;
    E.cast.classList.toggle('idle', !id || this.cdLeft(id));
    const k = `F cast · ${name} · V next`; if (E.keys.textContent !== k) E.keys.textContent = k;
    const hidden = !!document.querySelector('#hud.gone'); E.keys.style.display = hidden ? 'none' : '';
  }
  // ---------------------------------------------------------------- saving (isle_cast.js: the chooser)
  save() { return { chosen: { ...this.chosen } }; }
  load(o) { if (o && o.chosen) this.chosen = { io: o.chosen.io || null, kore: o.chosen.kore || null }; }
  // for the tests and the report
  summary() { const w = this.p.player(); return { who: w.kind, list: this.list(w.kind), io: this.list('io'), kore: this.list('kore'), chosen: this.current(), moon: +this.field.moon.toFixed(2), slow: +this.slow.toFixed(2), sandglassCd: +this.sgCd.toFixed(1), pace: this.worldPace(), cd: { ...this.field.cd }, rite: this.rite.summary(), events: this.events.slice(-40) }; }
}
