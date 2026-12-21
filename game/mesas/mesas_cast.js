// The Red Mesas, step 3 (Dec 14, 2026): casting in the world, the Rite of Echoes and Stonesong. Mirrormere's casting
// (game/mirrormere/mere_cast.js, read its header: itself Home Isle's isle_cast.js), copied here and changed only where the
// mesas differ (marked "(mesas)"): no lake (no Moonstep on water to watch for, no view under the water), the Rite of Echoes
// at the singing stones (mesas_rite.js), and two looks of the land's own:
//   - Brass Flare (Io, from the Turquoise): the catalog's "A burst of sunlight that hits all around her": two rings of
//     light in Ember's colours round her and a shower of sparks (Home Isle's ring, in Ember)
//   - Stonesong (both, from the rite): Eleven Altars' lore, "sing to stone and ledges and steps rise out of it for a while";
//     Eleven Altars has no rules or look for it, so this page's own (a call Christopher can overrule): cast on the ground
//     facing a wall of rock, a stair of ledges (the Altar Workshop's Dressed riser, workshop/pieces.js 'block', in its warm
//     stone, three times its size) steps out of the rock one above another, each a jump (1.2 m) over the last, up to 24 of
//     them, following the face up; they hold for 40 seconds, then sink back into the stone; 20 seconds to sing again.
//     Each ledge is a floor the witches stand on (Eleven Altars' Solids temps, as Threadbridge's deck)
// Hollowmark (Kore, from the Turquoise) is a bolt in Hollow, as Home Isle gives a spell with no look of its own.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { FieldRites, TRAVEL } from 'ea/fieldspells.js';
import { chime } from 'ea/rites.js';
import { spellList, fightList, spellFrom, formNow, LOOK } from './mesas_spells.js';
import { WorldSpells, firstWords } from '../shared/world_spells.js';
import { MesasRite } from './mesas_rite.js';
import { BY_ID, builderFor } from 'ea/workshop/pieces.js';
import { pieceGeometry, pieceInstance } from 'ea/altars.js';
export { LOOK };

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Eleven Altars' own colours (magic.js COL; fieldspells.js LEAF, WIND, MOON), as isle_cast.js
const LEAF = [0.55, 1.0, 0.45], WIND = [0.8, 1.0, 0.95], MOON = [0.7, 0.85, 1.0], SILVER = [0.85, 0.92, 1.0];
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


// (mesas) Stonesong's numbers
export const SONG = { rise: 1.2, max: 24, hold: 40, sink: 1.5, cd: 20, depth: 1.3, wide: 1.8, reach: 6, look: 70, step: 0.06, scale: [3.2, 1.0, 3.1] };

export class MesasCast {
  // page: as mesas_growth's (scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, toast, player(), ally());
  // growth: the MesasGrowth
  constructor(page, growth) {
    this.p = page; this.g = growth; this.R = growth.R; this.chosen = { io: null, kore: null }; this.told = {}; this.events = [];
    const P = page, M = P.marks;
    this.bolts = new Bolts(P.parts); this.spells = new WorldSpells(this);
    // (mesas) the Rite of Echoes at the singing stones (mesas_rite.js); Stonesong's ledges
    this.rite = new MesasRite(page, growth, this);
    this.song = null; this.songCd = 0;
    // Eleven Altars' field rites, given this land: no wells; Lantern Sight leads to the standing stones while their rite is
    // unanswered (Eleven Altars' Mirrormere hands its field rites the stones' site as its one "altar") and to the places
    // not yet found
    const landmarks = { wells: [], get marks() { return growth.places; }, get found() { return growth.found; } };
    const rite = this.rite;
    const altars = { get list() { return [{ x: rite.at.x, z: rite.at.z, kindled: rite.solved, name: 'singing stones' }]; } };
    this.field = new FieldRites({ scene: P.scene, world: P.world, solids: P.solids, landmarks, parts: P.parts, altars, WL: P.world.wlAt(M.P.altar.x, M.P.altar.z) });
    this.field.onSay = (m, ms) => { growth.say(m, ms); if (/^Reedbreath fades/.test(m)) this.ev('breathEnd'); };
    TRAVEL.veil = false; TRAVEL.breath = 0; TRAVEL.sink = 0;      // (mesas: no water to go under)
    this.dive = { deep: false, sank: false, bed: false, under: false, onLake: false };
    this.ui();
  }
  st() { return this.g.st; }
  ev(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- what she can cast now (mesas_spells.js)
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
    if (id === 'stonesong') {      // (mesas) Stonesong: its own (this.sing)
      const r = this.sing(w, fwd); if (typeof r === 'string') { this.g.say(r, 2800); return null; }
    }
    else if (A.kind === 'field') {
      if (A.fromGround && !w.ground) { this.g.say(`${A.name} rises only from the ground under her feet.`, 2400); return null; }      // (Home Isle's proposals, abilities.json)
      if (A.fromGround === 'land' && this.onBridge(w)) { this.g.say(`${A.name} rises only from the land, not from a bridge of thread.`, 2600); return null; }
      if (A.notAfterLift && w.lifted) { this.g.say(`${A.name} is spun only from a leap off her own feet, not while wind or a vine carries her.`, 3000); return null; }
      say = this.field.cast(A.field, w, fwd); if (say && say.includes('gathering again')) { this.g.say(say, 2200); return null; }
      if (A.wait != null && this.field.cd[A.field] > A.wait) this.field.cd[A.field] = A.wait;
      if (A.lifts) w.lifted = true;
      if (id === 'moonstep') { this.dive.onLake = false; this.ev('moonstepCast'); }
      if (id === 'reedbreath') { this.dive.sank = false; this.dive.bed = false; this.ev('reedbreathCast'); if (!(P.world.h(w.pos.x, w.pos.z) < P.world.wlAt(w.pos.x, w.pos.z) - 0.9)) this.ev('reedbreathOnLand'); }      // (stage C: cast where she is not swimming: the lesson on casting it over deep water)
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
  // what a bolt can strike here: the cursed animals (step 4: this.beasts); no shrines on the mesas
  target(w, fwd) {
    let best = null, bs = 1e9;
    for (const t of this.targets()) { const p = t.point(), d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z); if (d > 40) continue;
      const dot = ((p.x - w.pos.x) * fwd.x + (p.z - w.pos.z) * fwd.z) / Math.max(d, 1e-3); if (dot < 0.55 && d > 6) continue;
      const s = d * (1.6 - dot); if (s < bs) { bs = s; best = t; } }
    return best;
  }
  targets() { return this.beasts ? this.beasts.targets() : []; }
  onHit(b, t) { if (t.sp && this.beasts) this.beasts.hitBy(t, b); }
  // ---------------------------------------------------------------- Reedbreath and Moonstep, as the witches move (mere_play.js asks)
  sink() { return TRAVEL.sink; }                                  // how far under swimming depth both witches are (Eleven Altars' TRAVEL)
  diving() { return TRAVEL.sink > 1; }                            // (Eleven Altars: diving() = sink > 1)
  breathing() { return TRAVEL.breath > 0; }
  camFloor(def) { return TRAVEL.sink > 0.4 ? -1e9 : def; }       // (Eleven Altars: the camera may follow her down)
  // Moonstep: the water bears her (isle_cast.js waterFloor: this land's water level where she is)
  waterFloor(w) { return this.field.moon > 0 && w === this.p.player() ? this.p.world.wlAt(w.pos.x, w.pos.z) + 0.02 : -1e9; }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const P = this.p, w = P.player(), W = P.world;
    const moonWas = this.field.moon;
    this.bolts.update(dt, () => this.targets(), (b, t) => this.onHit(b, t), (x, z) => Math.max(W.h(x, z), W.wlAt(x, z) - 0.3));
    this.field.update(dt, w); this.spells.update(dt);
    this.songUpdate(dt);      // (mesas) Stonesong's ledges
    this.rite.update(dt);
    if (P.S.frame % 3 === 0) this.paint();
  }
  // the view under the water (mere_play.js calls this after the dusk's haze is set each frame)
  look() { }      // (mesas: no view under the water)
  // ---------------------------------------------------------------- (mesas) Stonesong
  // the face she sings to: the first rock within SONG.reach metres ahead that rises over a metre above her feet
  sing(w, fwd) {
    const P = this.p, W = P.world, S = SONG;
    if (this.songCd > 0) return `Stonesong is gathering again (${Math.ceil(this.songCd)} s).`;
    if (!w.ground) return 'Stonesong is sung from the ground, to the rock in front of her.';
    const d = fwd.clone().setY(0).normalize(), y0 = w.pos.y;
    let face = null; for (let r = 0.5; r <= S.reach; r += 0.5) if (W.h(w.pos.x + d.x * r, w.pos.z + d.z * r) > y0 + 1.0) { face = r; break; }
    if (face == null) { this.ev('stonesongNoWall'); return 'Stonesong needs a wall of rock in front of her: face a cliff, close up, and sing again.'; }
    if (this.song) this.songEnd(true);
    const yaw = Math.atan2(d.x, d.z), side = V3(d.z, 0, -d.x), ledges = [];
    let from = 0;
    for (let k = 1; k <= S.max; k++) {
      const y = y0 + S.rise * k; let at = null;
      for (let r = Math.max(0.3, from - 1); r <= S.look; r += 0.25) if (W.h(w.pos.x + d.x * r, w.pos.z + d.z * r) >= y) { at = r; break; }
      if (at == null) break;      // (the top of the cliff: no more rock to sing out of)
      from = at; const c = at - S.depth / 2 + 0.2, sx = (k % 2 ? 0.35 : -0.35);
      ledges.push({ k, x: w.pos.x + d.x * c + side.x * sx, z: w.pos.z + d.z * c + side.z * sx, y, yaw, len: S.depth, w: S.wide, grow: 0, out: 0 });
    }
    if (!ledges.length) return 'The rock here is too low to sing a stair from.';
    const G = this.ledgeGeo || (this.ledgeGeo = pieceGeometry(builderFor(BY_ID.block), 11, { height: 'mid', stone: 'warm' }, BY_ID.block.secs || null, BY_ID.block.center || null));
    const top = G.box ? G.box.max.y : 0.37, grp = new THREE.Group(); P.scene.add(grp);
    for (const L of ledges) { const inst = pieceInstance(G, this.g.great.model.mats); inst.grp.scale.set(S.scale[0], S.scale[1], S.scale[2]); inst.grp.rotation.y = yaw;
      inst.grp.position.set(L.x - d.x * S.depth, L.y - top * S.scale[1], L.z - d.z * S.depth); L.obj = inst.grp; L.home = inst.grp.position.clone(); L.d = d; grp.add(inst.grp); P.solids.temps.push(L); }
    this.song = { t: 0, grp, ledges, d, n: ledges.length, top: ledges[ledges.length - 1].y };
    this.songCd = S.cd + S.hold;
    chime(196, 2.4, 0.06); chime(294, 2.6, 0.05); chime(392, 2.8, 0.04);
    P.parts.ring(w.pos.clone().add(V3(0, 0.3, 0)), [1.0, 0.6, 0.35], 60, 0.6, 5, 0.4, 1.0);
    this.ev('stonesongCast', { n: ledges.length }); this.events.push({ t: P.S.t, what: 'stonesong', n: ledges.length, up: +(ledges.length * S.rise).toFixed(1) });
    return null;
  }
  songUpdate(dt) {
    if (this.songCd > 0) this.songCd = Math.max(0, this.songCd - dt);
    const s = this.song; if (!s) return;
    s.t += dt; const S = SONG, P = this.p, w = P.player();
    const end = s.t > S.hold;
    for (const L of s.ledges) {
      const want = end ? 0 : Math.min(1, Math.max(0, (s.t - L.k * S.step) / 0.3));
      L.out += (want - L.out) * Math.min(1, dt * (end ? 1 / S.sink * 3 : 14)); L.grow = L.out > 0.85 ? 1 : 0;
      L.obj.position.set(L.home.x + s.d.x * S.depth * L.out, L.home.y, L.home.z + s.d.z * S.depth * L.out);
      if (!end && want > 0 && !L.dusted) { L.dusted = true; P.parts.burst(V3(L.x, L.y, L.z), [0.85, 0.55, 0.38], 10, 1.5, 0.3, 0.5); chime(330 + L.k * 22, 0.5, 0.02); }
    }
    if (!s.stood && w.ground && s.ledges.some(L => Math.abs(w.pos.y - L.y) < 0.05 && Math.hypot(w.pos.x - L.x, w.pos.z - L.z) < 1.4)) { s.stood = true; this.ev('stonesongStood'); }
    if (!s.warned && s.t > S.hold - 6) { s.warned = true; this.g.say('The ledges begin to sink back into the stone.', 2400); }
    if (s.t > S.hold + S.sink * 2) this.songEnd(false);
  }
  songEnd(now) {
    const s = this.song; if (!s) return; const P = this.p;
    for (const L of s.ledges) { const i = P.solids.temps.indexOf(L); if (i >= 0) P.solids.temps.splice(i, 1); }
    P.scene.remove(s.grp); this.song = null; if (!now) this.ev('stonesongEnd');
  }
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
  cdLeft(id) { const A = this.R.D.abilities[id]; if (id === 'stonesong') return this.songCd > SONG.hold || (!this.song && this.songCd > 0); return A.kind === 'field' ? !this.field.ready(A.field) : false; }
  paint() {
    const id = this.current(), E = this.el, R = this.R; if (!E) return;
    const name = id ? R.D.abilities[id].name : '—';
    if (E.pick.textContent !== name) E.pick.textContent = name;
    E.cast.classList.toggle('idle', !id || this.cdLeft(id));
    const k = `F cast · ${name} · V next`; if (E.keys.textContent !== k) E.keys.textContent = k;
    const hidden = !!document.querySelector('#hud.gone'); E.keys.style.display = hidden ? 'none' : '';
  }
  // ---------------------------------------------------------------- saving (isle_cast.js: the chooser; and the stones' faces)
  save() { return { chosen: { ...this.chosen } }; }
  load(o) { if (o && o.chosen) this.chosen = { io: o.chosen.io || null, kore: o.chosen.kore || null }; }
  // for the tests and the report
  summary() { const w = this.p.player(); return { who: w.kind, list: this.list(w.kind), io: this.list('io'), kore: this.list('kore'), chosen: this.current(), song: this.song ? { t: +this.song.t.toFixed(1), n: this.song.n, top: +this.song.top.toFixed(2) } : null, songCd: +this.songCd.toFixed(1), cd: { ...this.field.cd }, rite: this.rite.summary(), events: this.events.slice(-40) }; }
}
