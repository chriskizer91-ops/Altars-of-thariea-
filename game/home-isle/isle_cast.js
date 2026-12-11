// Home Isle, step 3b stage B (Dec 9, 2026): casting in the world. Christopher: "I want to find a piece out in the world,
// set it on my altar, and be able to use its spell right away."
//
// What a witch can cast is what she has at that moment (Eleven Altars' rules: available()): what she knows for good,
// what a piece set on the altar or a worn thing gives her, and the rite spells she has learned. One Cast button, and one
// small chooser for everything she can cast (tap it: a short list; F casts, V picks the next on a keyboard).
//
// The looks are Eleven Altars' own world casting (main.js cast, magic.js Bolts, fieldspells.js FieldRites):
//   - Starbolt (Io): one homing bolt. Jest Sparks (Kore): three sparks fanned out. A bolt that strikes a sleeping shrine
//     kindles it (Eleven Altars' rule; the walk-up prompt stays). A shrine that holds a rite only says so.
//   - The six rite spells: Eleven Altars' field rites, their looks, chimes and waits, unchanged.
//   - Mirage (Kore): Eleven Altars' Kore special in the world: a burst and a short quick step forward.
//   Eleven Altars has NO world look for these (they are its fights' spells); each is given the nearest existing look of
//   its element (listed in the report): Emberleaf, Tidewhisper, Rootsnare, Gale Knot: Starbolt's bolt in the colour of
//   their element (Eleven Altars' own colours: Io's ember, the moon's blue, the vine's leaf, the wind's white); Moonwell,
//   Lunar Mend: Io's special ring in the heal colour; Bramble Cradle: the same ring in the leaf colour. They are seen and
//   heard, and their bolts kindle shrines; nothing else (there are no creatures here yet).
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { FieldRites } from 'ea/fieldspells.js';
import { chime } from 'ea/rites.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Eleven Altars' own colours (magic.js COL; fieldspells.js LEAF, WIND, MOON)
const LEAF = [0.55, 1.0, 0.45], WIND = [0.8, 1.0, 0.95], MOON = [0.7, 0.85, 1.0];
const ELEMENT = { Moon: [COL.io, COL.ioB], Ember: [COL.io, COL.free], Tide: [MOON, COL.koreB], Root: [LEAF, COL.heal], Gale: [WIND, COL.koreB], Hollow: [COL.kore, COL.koreB] };
const CASTABLE = new Set(['spell', 'heal', 'action', 'field']);
const NAME = { io: 'Io', kore: 'Kore' };
// which look each castable spell uses here, for the report and the tests
export const LOOK = { starbolt: 'own (Starbolt)', jestSparks: 'own (Jest Sparks)', mirage: "own (Kore's special)", lanternSight: 'own', windcall: 'own', moonstep: 'own', threadbridge: 'own', starfold: 'own', vinecall: 'own',
  emberleaf: 'nearest: a bolt in Ember', tidewhisper: 'nearest: a bolt in Tide', rootsnare: 'nearest: a bolt in Root', galeKnot: 'nearest: a bolt in Gale', moonwell: "nearest: Io's ring, heal colour", lunarMend: "nearest: Io's ring, heal colour", brambleCradle: "nearest: Io's ring, leaf colour" };

const CSS = `
#bCast{right:4px;bottom:96px;width:76px;height:76px;font:700 16px var(--serif)!important;border-color:rgba(255,226,170,.85)!important;background:radial-gradient(circle at 50% 40%,rgba(255,236,190,.25),rgba(30,10,44,.6) 64%)!important;color:#fff3df}
#bSpell{position:absolute;pointer-events:auto;right:92px;bottom:92px;min-width:64px;max-width:118px;height:44px;padding:0 10px;border-radius:22px;border:1.5px solid rgba(240,201,122,.6);background:rgba(30,10,44,.62);color:#f6ead4;font:600 13px var(--serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#spellList{position:fixed;z-index:9;right:max(12px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 196px);width:min(250px,70vw);max-height:46vh;overflow:auto;border-radius:16px;padding:6px;background:rgba(26,12,38,.95);border:1px solid rgba(240,201,122,.45)}
#spellList button{display:block;width:100%;min-height:46px;margin:3px 0;padding:4px 12px;text-align:left;border-radius:12px;border:1px solid rgba(240,201,122,.25);background:rgba(42,18,54,.8);color:#f6ead4;font:600 15px var(--serif)}
#spellList button.on{background:rgba(240,201,122,.35)}
#spellList small{display:block;font:500 11.5px system-ui,sans-serif;color:#cdbbe0}
@media(pointer:fine){#castKeys{position:fixed;right:14px;bottom:14px;z-index:5;font:600 13px var(--serif);color:#f6ead4;background:rgba(24,16,40,.55);border:1px solid rgba(240,201,122,.45);border-radius:14px;padding:6px 12px;pointer-events:auto;cursor:pointer}}
@media(pointer:coarse){#castKeys{display:none}}
`;

export class IsleCast {
  // page: as isle_growth's, plus input, touch; growth: the IsleGrowth
  constructor(page, growth) {
    this.p = page; this.g = growth; this.R = growth.R; this.chosen = { io: null, kore: null }; this.told = {}; this.events = [];
    const P = page, M = P.marks;
    this.bolts = new Bolts(P.parts);
    // Eleven Altars' field rites, given this page's world: its wells (Windcall adds one), the shrines and the places
    // (Lantern Sight leads to what is not yet found)
    const self = this;
    const landmarks = { wells: M.wells, get marks() { return growth.places; }, get found() { return growth.found; } };
    const altars = { get list() { return M.altars.map(a => ({ x: a.x, z: a.z, kindled: a.kindled, name: a.name.replace(/ Altar$/, ' shrine') })); } };
    this.field = new FieldRites({ scene: P.scene, world: P.world, solids: P.solids, landmarks, parts: P.parts, altars, WL: P.WL ?? 0 });
    this.field.onSay = (m, ms) => growth.say(m, ms);
    this.ui();
    void self;
  }
  st() { return this.g.st; }
  // ---------------------------------------------------------------- what she can cast now
  list(who) {
    const R = this.R, s = this.st(), out = [];
    for (const id of [...R.available(s, who), ...this.g.A.firstForms(s, who)]) { const a = R.D.abilities[id]; if (a && CASTABLE.has(a.kind) && LOOK[id] && !out.includes(id)) out.push(id); }
    const order = id => { const A = R.D.abilities[id]; return id === 'starbolt' || id === 'jestSparks' ? 0 : A.innate ? 1 : A.kind === 'field' ? 3 : 2; };   // her own bolt first
    return out.sort((a, b) => order(a) - order(b) || R.D.abilities[a].name.localeCompare(R.D.abilities[b].name));
  }
  from(who, id) {     // where it comes from: for good, from the altar, from what she wears
    const R = this.R, s = this.st();
    if (this.g.A.formOf(s, who, id) === 'first') return 'first form';
    if (R.isLearned(s, who, id)) return 'hers for good';
    const t = this.g.A.teaching(s, who).find(x => x.id === id); return t && t.from === 'altar' ? 'from the altar' : 'from what she wears';
  }
  current() {
    const w = this.p.player(), L = this.list(w.kind);
    if (!L.includes(this.chosen[w.kind])) this.chosen[w.kind] = L[0] || null;   // a spell lost at camp leaves the chooser at once
    return this.chosen[w.kind];
  }
  pick(id) { const w = this.p.player(); this.chosen[w.kind] = id; this.paint(); }
  next() { const w = this.p.player(), L = this.list(w.kind); if (L.length < 2) return; this.pick(L[(L.indexOf(this.current()) + 1) % L.length]); }
  // ---------------------------------------------------------------- casting
  cast() {
    const P = this.p, S = P.S, w = P.player();
    if (!S.started || S.paused || S.hold || S.talking || w.faint > 0) return null;
    const id = this.current(); if (!id) { this.g.say('Nothing to cast yet.', 2000); return null; }
    w.cd = w.cd || {}; if (w.cd.cast > 0) return null;
    const A = this.R.D.abilities[id], fwd = V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)), from = w.pos.clone().add(V3(0, 1.35, 0)).addScaledVector(fwd, 0.45);
    let say = null; this.lastTgt = null;
    if (A.kind === 'field') {
      if (A.fromGround && !w.ground) { this.g.say(`${A.name} rises only from the ground under her feet.`, 2400); return null; }      // Dec 9: a proposal (abilities.json)
      if (A.fromGround === 'land' && this.onBridge(w)) { this.g.say(`${A.name} rises only from the land, not from a bridge of thread.`, 2600); return null; }      // Dec 10: a proposal (abilities.json)
      if (A.notAfterLift && w.lifted) { this.g.say(`${A.name} is spun only from a leap off her own feet, not while wind or a vine carries her.`, 3000); return null; }      // Dec 10: a proposal
      say = this.field.cast(A.field, w, fwd); if (say && say.includes('gathering again')) { this.g.say(say, 2200); return null; }
      if (A.wait != null && this.field.cd[A.field] > A.wait) this.field.cd[A.field] = A.wait;      // Dec 9: this game's wait, a proposal (abilities.json)
      if (A.lifts) w.lifted = true;      // Dec 10: carried by her own wind or vine (no bridge until she stands again)
    }
    else if (id === 'jestSparks') {
      w.cd.cast = 0.42; const tgt = this.lastTgt = this.target(w, fwd);
      for (let k = -1; k <= 1; k++) { const base = (tgt ? tgt.point().sub(from).normalize() : fwd.clone()); base.applyAxisAngle(V3(0, 1, 0), k * 0.45).add(V3(0, 0.3, 0)).normalize();
        this.bolts.fire({ pos: from, dir: base, speed: 26, turn: 6, color: k ? COL.koreB : COL.kore, color2: COL.kore, target: tgt, owner: w, radius: 0.7, spell: id }); }
    } else if (A.kind === 'spell') {
      w.cd.cast = w.kind === 'io' ? 0.32 : 0.42; const tgt = this.lastTgt = this.target(w, fwd), [c1, c2] = ELEMENT[A.element] || ELEMENT.Moon;
      const d = tgt ? tgt.point().sub(from).normalize() : fwd.clone();
      this.bolts.fire({ pos: from, dir: d.add(V3(0, 0.15, 0)).normalize(), speed: 34, turn: 9, color: c1, color2: c2, target: tgt, owner: w, spell: id });
    } else if (id === 'mirage') {
      w.cd.cast = 1.2; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.kore, 60, 6, 0.45, 1); w.dashT = 0.3; w.dashDir = fwd.clone(); w.invT = 0.5;
    } else {      // heals and Bramble Cradle: Io's special ring (Eleven Altars), in the heal or leaf colour
      w.cd.cast = 1.0; const p = w.pos.clone(), c = A.kind === 'heal' ? COL.heal : LEAF;
      P.parts.ring(p.clone().add(V3(0, 0.4, 0)), c, 90, 0.5, 14, 0.6, 0.9); P.parts.ring(p.clone().add(V3(0, 0.2, 0)), COL.free, 60, 1, 9, 0.5, 1.2);
      for (let k = 0; k < 50; k++) P.parts.emit(p.x + (Math.random() - 0.5), p.y + Math.random() * 2, p.z + (Math.random() - 0.5), 0, 6 + Math.random() * 6, 0, c, 0.5, 1.2, 1);
      chime(A.kind === 'heal' ? 523 : 392, 1.4, 0.05);
      if (this.beasts) this.beasts.castOther(id, w);      // (step 4: Lunar Mend's light, Bramble Cradle's thorns, in first or full form)
    }
    if (A.kind !== 'field') w.yaw = S.camYaw;
    this.events.push({ t: S.t, id, who: w.kind });
    { const L = this.g.lessons; if (L) { L.emit('castAny'); L.emit('cast:' + id); if (!w.ground) L.emit('castAir:' + id); } }      // (step 3e: for the lessons)
    // the first time: what it is and what it does, in one clear line
    const key = w.kind + ':' + id;
    if (!this.told[key]) { this.told[key] = 1; this.g.say(`${NAME[w.kind]} casts ${A.name} (${this.from(w.kind, id)}). ${A.text || ''}${A.kind === 'spell' && this.lastTgt && this.lastTgt.altar ? ' Here it kindles a shrine it strikes.' : ''}`, 5200); }
    else if (say) this.g.say(say, 3200);
    return id;
  }
  // Dec 10: is she standing on one of Kore's bridges (Eleven Altars' fieldspells.js bridge: centre x,z, deck height y, yaw, len, w)
  onBridge(w) { return !!this.bridgeUnder(w); }
  bridgeUnder(w) {
    if (!w.ground) return null;
    for (const b of this.field.bridges) { const dx = w.pos.x - b.x, dz = w.pos.z - b.z, s = Math.sin(b.yaw), c = Math.cos(b.yaw);
      if (Math.abs(dx * s + dz * c) <= b.len / 2 + 0.3 && Math.abs(dx * c - dz * s) <= b.w / 2 + 0.3 && Math.abs(w.pos.y - b.y) < 0.6) return b; }
    return null;
  }
  // the nearest sleeping shrine ahead (Eleven Altars' autoTarget: in front, within 40 m)
  target(w, fwd) {
    let best = null, bs = 1e9;
    for (const t of this.targets()) { const p = t.point(), d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z); if (d > 40) continue;
      const dot = ((p.x - w.pos.x) * fwd.x + (p.z - w.pos.z) * fwd.z) / Math.max(d, 1e-3); if (dot < 0.55 && d > 6) continue;
      const s = d * (1.6 - dot); if (s < bs) { bs = s; best = t; } }
    return best;
  }
  targets() {
    const M = this.p.marks;
    if (!this._t) this._t = new Map();
    const out = [];
    for (const a of M.altars) if (!a.kindled) { let t = this._t.get(a); if (!t) { t = { altar: a, alive: () => !a.kindled, point: () => V3(a.x, a.y + 1.1, a.z), radius: 1.8 }; this._t.set(a, t); } out.push(t); }
    if (this.beasts) out.push(...this.beasts.targets());      // (step 4: the cursed animals awake)
    return out;
  }
  onHit(b, t) {
    if (t.sp) { if (this.beasts) this.beasts.hitBy(t, b); return; }      // (step 4: a cursed animal)
    const a = t.altar, G = this.g;
    if (G.riteOf(a)) { if (!this.riteT || this.p.S.t - this.riteT > 6) { this.riteT = this.p.S.t; G.say('This shrine holds a rite. Walk up to it to begin.', 3400); } return; }
    G.kindleShrine(a, 'cast');
  }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, w = P.player();
    this.bolts.update(dt, () => this.targets(), (b, t) => this.onHit(b, t), (x, z) => Math.max(P.world.h(x, z), P.world.wlAt(x, z) - 0.3));
    this.field.update(dt, w);
    if (P.S.frame % 3 === 0) this.paint();
  }
  // Moonstep: the water bears her (the floor it gives, or -inf)
  waterFloor(w) { return this.field.moon > 0 && w === this.p.player() ? this.p.world.wlAt(w.pos.x, w.pos.z) + 0.02 : -1e9; }
  // ---------------------------------------------------------------- the two controls: Cast, and the chooser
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
    addEventListener('keydown', e => { const S = this.p.S; if (!S.started || S.talking || S.paused) return;
      if (e.code === 'KeyF') this.cast(); if (e.code === 'KeyV') this.next();
      if (/^Digit[1-9]$/.test(e.code)) { const L = this.list(this.p.player().kind), id = L[+e.code.slice(5) - 1]; if (id) this.pick(id); } });
    this.el = { cast, pick, keys };
  }
  openList() {
    const old = document.getElementById('spellList'); if (old) { old.remove(); return; }
    if (this.g.lessons) this.g.lessons.emit('spellList');
    const w = this.p.player(), L = this.list(w.kind), cur = this.current(), R = this.R;
    const d = document.createElement('div'); d.id = 'spellList';
    d.innerHTML = L.map((id, i) => `<button data-sp="${id}" class="${id === cur ? 'on' : ''}">${R.D.abilities[id].name}<small>${this.from(w.kind, id)}${this.cdLeft(id) ? ' · gathering' : ''}</small></button>`).join('') || '<p style="margin:8px;color:#cdbbe0">Nothing to cast yet.</p>';
    for (const ev of ['touchstart', 'mousedown']) d.addEventListener(ev, e => e.stopPropagation());
    d.addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) { this.pick(b.dataset.sp); d.remove(); if (this.g.lessons) { this.g.lessons.emit('pick'); this.g.lessons.emit('pick:' + b.dataset.sp); } } });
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
  // ---------------------------------------------------------------- saving
  save() { return { chosen: { ...this.chosen } }; }
  load(o) { if (o && o.chosen) this.chosen = { io: o.chosen.io || null, kore: o.chosen.kore || null }; }
}
