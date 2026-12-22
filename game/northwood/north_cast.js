// Northwood, step 3 (Dec 14, 2026): casting in the world, the Owl's Rite and Owl's Eye. Made from Mirrormere's
// mere_cast.js (the same casting as Home Isle's isle_cast.js, read its header; not changed): what a witch can cast is what
// she has at that moment (known for good, lent by a set piece or a worn thing, the rite spells she has learned, her
// first-form spells); one Cast button and one small chooser (F casts, V picks the next, 1 to 9 pick on a keyboard).
// Kept from Mirrormere: every look the witches carry in (Crescent Blades, Crescent Cut, Undertow, Silverleaf Salve,
// Reedbreath; north_spells.js LOOK). Taken out: the lake (Moonstep on the lake, the dive, the view under the water):
// Northwood has no open water inside its wall (tools/northwood node check: no ground under the water level).
// Northwood's own:
//   - Owl's Eye (both, from the Owl's Rite; Eleven Altars' words: "see in the dark, and see the threads: hidden paths,
//     snarls inside beasts, entities' weak knots"). Eleven Altars has no look or numbers for it, so these are a PROPOSAL
//     (a call he can overrule): for 45 s the wood is lit as if by a low moon (north_play.js reads owlK() each frame and
//     lifts the dark), and silver threads rise from every find not yet taken and every place not yet found within 140 m;
//     60 s to gather again. Step 4 can add the snarls inside beasts and the entities' knots to the same threads.
// The Owl's Rite is north_rite.js. Every new thing a player meets here is sent through the growing's ev() for the lessons.
// Every position comes from the places' data (marks.P), the land's height, never a model.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { FieldRites, TRAVEL } from 'ea/fieldspells.js';
import { chime } from 'ea/rites.js';
import { spellList, fightList, spellFrom, formNow, LOOK } from './north_spells.js';
import { WorldSpells, firstWords } from '../shared/world_spells.js';
import { NorthRite } from './north_rite.js';
export { LOOK };

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Eleven Altars' own colours (magic.js COL; fieldspells.js LEAF, WIND, MOON), as isle_cast.js
const LEAF = [0.55, 1.0, 0.45], WIND = [0.8, 1.0, 0.95], MOON = [0.7, 0.85, 1.0], SILVER = [0.85, 0.92, 1.0];
const NAME = { io: 'Io', kore: 'Kore' };
// Owl's Eye (Northwood, a PROPOSAL): how long it lasts, how long it gathers, how far its threads show, the threads' colour
export const OWL = { last: 45, gather: 60, reach: 140, ease: 1.5, thread: [0.85, 0.92, 1.0], amber: [1.0, 0.72, 0.3] };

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


export class NorthCast {
  // page: as north_growth's (scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, toast, player(), ally());
  // growth: the NorthGrowth
  constructor(page, growth) {
    this.p = page; this.g = growth; this.R = growth.R; this.chosen = { io: null, kore: null }; this.told = {}; this.events = [];
    const P = page, M = P.marks;
    this.bolts = new Bolts(P.parts); this.spells = new WorldSpells(this);
    // the Owl's Rite at the carved owl perch (north_rite.js)
    this.rite = new NorthRite(page, growth, this);
    // Eleven Altars' field rites, given this land: no wells; Lantern Sight leads to the owl perch while its rite is
    // unanswered (as Mirrormere hands its field rites the stones' site) and to the places not yet found
    const landmarks = { wells: [], get marks() { return growth.places; }, get found() { return growth.found; } };
    const rite = this.rite;
    const altars = { get list() { return [{ x: rite.at.x, z: rite.at.z, kindled: rite.solved, name: 'carved owl perch' }]; } };
    this.field = new FieldRites({ scene: P.scene, world: P.world, solids: P.solids, landmarks, parts: P.parts, altars, WL: P.world.WL });
    this.field.onSay = (m, ms) => { growth.say(m, ms); if (/^Reedbreath fades/.test(m)) this.ev('breathEnd'); };
    TRAVEL.veil = false; TRAVEL.breath = 0; TRAVEL.sink = 0;      // (no water to go under here)
    this.owl = { t: 0, k: 0, casts: 0 };      // Owl's Eye: seconds left, how far the dark is lifted now (0 to 1)
    void M;
    this.ui();
  }
  st() { return this.g.st; }
  ev(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- what she can cast now (north_spells.js)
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
  // ---------------------------------------------------------------- casting (isle_cast.js cast, with Mirrormere's spells)
  cast() {
    const P = this.p, S = P.S, w = P.player();
    if (!S.started || S.paused || S.hold || S.talking || w.faint > 0 || this.rite.open) return null;
    const id = this.current(); if (!id) { this.g.say('Nothing to cast yet.', 2000); return null; }
    w.cd = w.cd || {}; if (w.cd.cast > 0) return null;
    const A = this.R.D.abilities[id], fwd = V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)), from = w.pos.clone().add(V3(0, 1.35, 0)).addScaledVector(fwd, 0.45);
    const form = this.form(w.kind, id);
    let say = null; this.lastTgt = null;
    if (id === 'owlsEye') {      // Northwood: Owl's Eye (its own: Eleven Altars' field rites have none)
      if (!this.field.ready('owlseye')) { this.g.say(`Owl's Eye is gathering again (${Math.ceil(this.field.cd.owlseye)} s).`, 2200); return null; }
      this.field.cd.owlseye = OWL.gather; this.owl.t = OWL.last; this.owl.casts++;
      const p = w.pos; for (let r = 0; r < 3; r++) P.parts.ring(p.clone().add(V3(0, 1.5, 0)), OWL.amber, 40, 0.35 + r * 0.5, 3 + r * 2, 0.4, 0.8 + r * 0.2);
      chime(220, 2.4, 0.05); chime(330, 2.6, 0.035);
      say = `Owl's Eye: for ${OWL.last} seconds you see in the dark, and what is still to be found shines through the pines.`;
      this.ev('owlsEyeCast');
    } else if (A.kind === 'field') {
      if (A.fromGround && !w.ground) { this.g.say(`${A.name} rises only from the ground under her feet.`, 2400); return null; }      // (Home Isle's proposals, abilities.json)
      if (A.fromGround === 'land' && this.onBridge(w)) { this.g.say(`${A.name} rises only from the land, not from a bridge of thread.`, 2600); return null; }
      if (A.notAfterLift && w.lifted) { this.g.say(`${A.name} is spun only from a leap off her own feet, not while wind or a vine carries her.`, 3000); return null; }
      say = this.field.cast(A.field, w, fwd); if (say && say.includes('gathering again')) { this.g.say(say, 2200); return null; }
      if (A.wait != null && this.field.cd[A.field] > A.wait) this.field.cd[A.field] = A.wait;
      if (A.lifts) w.lifted = true;
      if (id === 'moonstep') this.ev('moonstepCast');
      if (id === 'reedbreath') this.ev('reedbreathCast');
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
  // (isle_cast.js) is she standing on one of Kore's bridges
  onBridge(w) { return !!this.bridgeUnder(w); }
  bridgeUnder(w) {
    if (!w.ground) return null;
    for (const b of this.field.bridges) { const dx = w.pos.x - b.x, dz = w.pos.z - b.z, s = Math.sin(b.yaw), c = Math.cos(b.yaw);
      if (Math.abs(dx * s + dz * c) <= b.len / 2 + 0.3 && Math.abs(dx * c - dz * s) <= b.w / 2 + 0.3 && Math.abs(w.pos.y - b.y) < 0.6) return b; }
    return null;
  }
  // what a bolt can strike here: nothing yet (no shrines in Northwood; its creatures are step 4: this.beasts)
  target(w, fwd) {
    let best = null, bs = 1e9;
    for (const t of this.targets()) { const p = t.point(), d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z); if (d > 40) continue;
      const dot = ((p.x - w.pos.x) * fwd.x + (p.z - w.pos.z) * fwd.z) / Math.max(d, 1e-3); if (dot < 0.55 && d > 6) continue;
      const s = d * (1.6 - dot); if (s < bs) { bs = s; best = t; } }
    return best;
  }
  targets() { return this.beasts ? this.beasts.targets() : []; }
  onHit(b, t) { if (t.sp && this.beasts) this.beasts.hitBy(t, b); }
  // ---------------------------------------------------------------- the travelling rites, as the witches move (north_play.js asks)
  sink() { return 0; }                                           // (no water to go under in Northwood)
  diving() { return false; }
  breathing() { return TRAVEL.breath > 0; }
  camFloor(def) { return def; }
  // Moonstep: the water bears her (isle_cast.js waterFloor); there is no open water inside Northwood's wall
  waterFloor(w) { return this.field.moon > 0 && w === this.p.player() ? this.p.world.wlAt(w.pos.x, w.pos.z) + 0.02 : -1e9; }
  // Owl's Eye: how far the dark is lifted now, 0 to 1 (north_play.js reads it each frame)
  owlK() { return this.owl.k; }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, w = P.player(), W = P.world;
    this.bolts.update(dt, () => this.targets(), (b, t) => this.onHit(b, t), (x, z) => Math.max(W.h(x, z), W.wlAt(x, z) - 0.3));
    this.field.update(dt, w); this.spells.update(dt);
    // Owl's Eye: the dark lifts over 1.5 s and comes back over 1.5 s; while it lasts, silver threads rise from what is
    // still to be found
    const O = this.owl, was = O.t > 0;
    if (O.t > 0) O.t = Math.max(0, O.t - dt);
    O.k += ((O.t > 0 ? 1 : 0) - O.k) * Math.min(1, dt / OWL.ease * 3);
    if (was && O.t <= 0) { this.g.say("Owl's Eye fades. The dark comes back between the pines.", 2600); this.ev('owlsEyeEnd'); }
    if (O.t > 0) this.threads(dt, w);
    this.rite.update(dt);
    if (P.S.frame % 3 === 0) this.paint();
  }
  // the threads Owl's Eye shows: a thin silver column over each untaken find and each unfound place within reach
  threads(dt, w) {
    const P = this.p, W = P.world, G = this.g, list = [];
    for (const f of G.finds || []) if (!G.taken.has(f) && (!G.findReady || G.findReady(f))) list.push({ x: f.x, z: f.z, h: 9 });
    for (const m of G.places || []) if (!G.found.has(m.name)) list.push({ x: m.x, z: m.z, h: 16 });
    for (const q of list) { const d = Math.hypot(q.x - w.pos.x, q.z - w.pos.z); if (d > OWL.reach || Math.random() > dt * 14) continue;
      const y = W.h(q.x, q.z); P.parts.emit(q.x + (Math.random() - 0.5) * 0.5, y + 0.3 + Math.random() * q.h, q.z + (Math.random() - 0.5) * 0.5, 0, 1.4, 0, OWL.thread, 0.5, 1.6, 0.4);
      if (!this.told.thread) { this.told.thread = 1; this.ev('owlThread'); } }
  }
  // (Mirrormere's view under the water: nothing to draw here)
  look() { }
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
  cdLeft(id) { const A = this.R.D.abilities[id]; return A.kind === 'field' ? !this.field.ready(A.field) : false; }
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
  summary() { const w = this.p.player(); return { who: w.kind, list: this.list(w.kind), io: this.list('io'), kore: this.list('kore'), chosen: this.current(), moon: +this.field.moon.toFixed(2), breath: +TRAVEL.breath.toFixed(2), owl: { t: +this.owl.t.toFixed(2), k: +this.owl.k.toFixed(2), casts: this.owl.casts }, cd: { ...this.field.cd }, rite: this.rite.summary(), events: this.events.slice(-40) }; }
}
