// Harvest Downs, step 3 (Dec 14, 2026): casting in the world, and the Rite of the Last Sheaf. Copied from Mirrormere's
// casting (game/mirrormere/mere_cast.js, read its header; not changed), which is Home Isle's (isle_cast.js) with the looks of
// the spells the witches carry from Mirrormere: one Cast button and one small chooser (F casts, V picks the next, 1 to 9
// pick on a keyboard); Moonstep (the river bears her); Reedbreath (Eleven Altars' own: over the river's deep water she
// sinks a while). Not copied: Mirrormere's view under its lake (mere_under.js) and its rite (the stones).
// Harvest Downs' own (harvest_spells.js LOOK lists each, with where it comes from):
//   - Harvest Moon (Io, from the Straw Star): Coven of the Moon Faire's own: a low gold moon rises behind her and gold
//     sheaves of light circle Kore (its battle screen: "for Kore's next three moves"); first form 2 circling, full 3
//   - Moonsteel (Io, while the Moonpetal Staff is worn): the nearest look, Eleven Altars' moon cut (as Crescent Cut), silver
//   - Poppy Sleep (Io, from the poppies): a bolt in Moon, and where it lands red petals drift down (its sleep on beasts
//     comes with step 4's animals)
//   - Moonflower Garden (Io, from the poppies): Io's ring in the heal colour round both witches, and pale flowers opening at
//     their feet; one ring in first form, two in full
//   - Featherfoot (both, carried from Bogmire Fen's rite): Eleven Altars' own field rite, as its FieldRites casts it
//   - Thistledown (both, from the rite) is not cast: once learned her glide is always longer (harvest_play.js THISTLE)
//   - Passives (Jester's Luck, Gale Ward, Second Wind) are not cast.
// The Rite of the Last Sheaf is harvest_rite.js. Every new thing a player meets here is sent through the growing's ev()
// for the lessons. Every position comes from the places' data (marks.P), the land's height and water, never a model.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { FieldRites, TRAVEL } from 'ea/fieldspells.js';
import { chime } from 'ea/rites.js';
import { playMove } from '../shared/coven_chars.js';
import { spellList, spellFrom, formNow, LOOK } from './harvest_spells.js';
import { HarvestRite } from './harvest_rite.js';
export { LOOK };

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
// Eleven Altars' own colours (magic.js COL; fieldspells.js LEAF, WIND, MOON), as isle_cast.js
const LEAF = [0.55, 1.0, 0.45], WIND = [0.8, 1.0, 0.95], MOON = [0.7, 0.85, 1.0], SILVER = [0.85, 0.92, 1.0];
// (Harvest Downs) gold for Harvest Moon, poppy red, pale moonflowers
const GOLD = [1.0, 0.78, 0.32], POPPY = [0.95, 0.18, 0.12], FLOWER = [0.95, 0.93, 1.0];
const ELEMENT = { Moon: [COL.io, COL.ioB], Ember: [COL.io, COL.free], Tide: [MOON, COL.koreB], Root: [LEAF, COL.heal], Gale: [WIND, COL.koreB], Hollow: [COL.kore, COL.koreB] };
const NAME = { io: 'Io', kore: 'Kore' };
// Crescent Blades (Coven, battle-fx.js blades/launchBlade): the blades circle 0.78 m round her chest, 0.36 m each, then fly
const BLADES = { r: 0.78, rz: 0.62, size: 0.5, spin: 3.4, grow: 0.35, hold: 0.75, gap: 0.13, fly: 0.32, reach: 22 };
// Crescent Cut (Eleven Altars, attacks.js wave 'crescent'): thrown 8 m (11 in a trance) over 0.45 s; here 11 m, 0.5 s
const CUT = { dist: 11, life: 0.5, size: 1.2, c1: '#a8b8ff', c2: '#ffffff' };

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

// Coven's crescent picture for a moon blade (battle-fx.js T.crescent: a disc less a disc, with a soft glow). Altars: Coven
// cuts the second disc with an even-odd fill, which also fills the part of the second disc outside the first, so with this
// page's bloom its blade read as a glowing ring; here the second disc is cut away (a true crescent), its glow halved
let CRESCENT_TEX = null;
function crescentTex() {
  if (CRESCENT_TEX) return CRESCENT_TEX;
  const m = document.createElement('canvas'); m.width = m.height = 128; const a = m.getContext('2d');
  a.fillStyle = '#fff'; a.beginPath(); a.arc(64, 64, 46, 0, TAU); a.fill();
  a.globalCompositeOperation = 'destination-out'; a.beginPath(); a.arc(84, 50, 40, 0, TAU); a.fill();
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.shadowColor = '#cfe0ff'; x.shadowBlur = 8; x.drawImage(m, 0, 0);
  CRESCENT_TEX = new THREE.CanvasTexture(c); CRESCENT_TEX.colorSpace = THREE.SRGBColorSpace; return CRESCENT_TEX;
}
// Eleven Altars' moon cut (blades/attacks.js crescentWave, copied: it is not exported there): a crescent band of light
function crescentWave(c1, c2) {
  const g = new THREE.RingGeometry(0.75, 1.0, 48, 1, -Math.PI * 0.42, Math.PI * 0.84);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uA: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA; uniform vec3 uC1, uC2; varying vec2 vP; void main(){ float r = length(vP), a = atan(vP.y, vP.x); float band = smoothstep(0.75, 0.93, r) * smoothstep(1.0, 0.95, r); float tips = smoothstep(1.32, 0.6, abs(a));
      gl_FragColor = vec4(mix(uC1, uC2, smoothstep(0.8, 0.98, r)) * band * tips * uA * 2.2, 1.0); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}

export class HarvestCast {
  // page: as harvest_growth's (scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, toast, player(), ally());
  // growth: the MereGrowth
  constructor(page, growth) {
    this.p = page; this.g = growth; this.R = growth.R; this.chosen = { io: null, kore: null }; this.told = {}; this.events = [];
    const P = page, M = P.marks;
    this.bolts = new Bolts(P.parts);
    this.fx = [];          // moving looks of this land's own spells (moon blades, the moon cut, the water drawn in)
    this.watchUndertow = []; this.watchPoppy = [];
    // the Rite of the Last Sheaf at the brass scales in the great barn (harvest_rite.js)
    this.rite = new HarvestRite(page, growth, this);
    this.fxGold = [];      // (Harvest Moon's circling sheaves of light)
    // Eleven Altars' field rites, given this land: no wells; Lantern Sight leads to the scales while their rite is
    // unanswered (as Mirrormere hands its field rites the stones' site as its one "altar") and to the places not yet found
    const landmarks = { wells: [], get marks() { return growth.places; }, get found() { return growth.found; } };
    const rite = this.rite;
    const altars = { get list() { return rite.here ? [{ x: rite.at.x, z: rite.at.z, kindled: rite.solved, name: 'brass scales of the Last Sheaf' }] : []; } };
    this.field = new FieldRites({ scene: P.scene, world: P.world, solids: P.solids, landmarks, parts: P.parts, altars, WL: M.P.ford ? P.world.wlAt(M.P.ford.x, M.P.ford.z) : P.world.WL });
    this.field.onSay = (m, ms) => { growth.say(m, ms); if (/^Reedbreath fades/.test(m)) this.ev('breathEnd'); };
    TRAVEL.veil = false; TRAVEL.breath = 0; TRAVEL.sink = 0;      // (Mirrormere's: no veil)
    this.dive = { deep: false, sank: false, bed: false, under: false, onLake: false };
    this.ui();
  }
  st() { return this.g.st; }
  ev(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- what she can cast now (harvest_spells.js)
  list(who) { return spellList(this.R, this.g.A, this.st(), who); }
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
    if (A.kind === 'field') {
      if (A.fromGround && !w.ground) { this.g.say(`${A.name} rises only from the ground under her feet.`, 2400); return null; }      // (Home Isle's proposals, abilities.json)
      if (A.fromGround === 'land' && this.onBridge(w)) { this.g.say(`${A.name} rises only from the land, not from a bridge of thread.`, 2600); return null; }
      if (A.notAfterLift && w.lifted) { this.g.say(`${A.name} is spun only from a leap off her own feet, not while wind or a vine carries her.`, 3000); return null; }
      say = this.field.cast(A.field, w, fwd); if (say && say.includes('gathering again')) { this.g.say(say, 2200); return null; }
      if (A.wait != null && this.field.cd[A.field] > A.wait) this.field.cd[A.field] = A.wait;
      if (A.lifts) w.lifted = true;
      if (id === 'moonstep') { this.dive.onLake = false; this.ev('moonstepCast'); }
      if (id === 'reedbreath') { this.dive.sank = false; this.dive.bed = false; this.ev('reedbreathCast'); if (!(P.world.h(w.pos.x, w.pos.z) < P.world.wlAt(w.pos.x, w.pos.z) - 0.9)) this.ev('reedbreathOnLand'); }      // (stage C: cast where she is not swimming: the lesson on casting it over deep water)
    }
    else if (id === 'jestSparks') {      // (isle_cast.js) Kore's own three sparks
      w.cd.cast = 0.42; const tgt = this.lastTgt = this.target(w, fwd);
      for (let k = -1; k <= 1; k++) { const base = (tgt ? tgt.point().sub(from).normalize() : fwd.clone()); base.applyAxisAngle(V3(0, 1, 0), k * 0.45).add(V3(0, 0.3, 0)).normalize();
        this.bolts.fire({ pos: from, dir: base, speed: 26, turn: 6, color: k ? COL.koreB : COL.kore, color2: COL.kore, target: tgt, owner: w, radius: 0.7, spell: id }); }
    } else if (id === 'crescentBlades') {
      w.cd.cast = 1.0; this.moonBlades(w, fwd, form === 'first' ? Math.round(A.forms.full.blades * (this.R.D.levels.firstForm ?? 0.6)) : A.forms.full.blades);
      playMove(w.m, 'e_raise');
    } else if (id === 'crescentCut') {
      w.cd.cast = 0.6; this.moonCut(w, fwd); playMove(w.m, 'sickle');
    } else if (id === 'moonsteel') {      // (Harvest Downs) the moon cut, silver, from Io's staff
      w.cd.cast = 0.7; this.moonCut(w, fwd, '#d8e4ff'); playMove(w.m, 'sickle');
    } else if (id === 'harvestMoon') {      // (Harvest Downs) a low gold moon behind her; gold sheaves of light circle Kore
      w.cd.cast = 1.2; this.harvestMoon(w, form); playMove(w.m, 'e_raise');
    } else if (A.kind === 'spell') {      // (isle_cast.js) a bolt in her spell's element
      w.cd.cast = w.kind === 'io' ? 0.32 : 0.42; const tgt = this.lastTgt = this.target(w, fwd), [c1, c2] = ELEMENT[A.element] || ELEMENT.Moon;
      const d = tgt ? tgt.point().sub(from).normalize() : fwd.clone();
      this.bolts.fire({ pos: from, dir: d.add(V3(0, 0.15, 0)).normalize(), speed: 34, turn: 9, color: c1, color2: c2, target: tgt, owner: w, spell: id });
      if (id === 'undertow') this.watchUndertow.push(this.bolts.list[this.bolts.list.length - 1]);
      if (id === 'poppySleep') this.watchPoppy.push(this.bolts.list[this.bolts.list.length - 1]);
    } else if (id === 'mirage') {      // (isle_cast.js) Kore's special
      w.cd.cast = 1.2; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.kore, 60, 6, 0.45, 1); w.dashT = 0.3; w.dashDir = fwd.clone(); w.invT = 0.5;
    } else {      // (isle_cast.js) heals and Bramble Cradle: Io's special ring (Eleven Altars), in the heal or leaf colour
      w.cd.cast = 1.0; const p = w.pos.clone(), c = A.kind === 'heal' ? COL.heal : LEAF;
      P.parts.ring(p.clone().add(V3(0, 0.4, 0)), c, 90, 0.5, 14, 0.6, 0.9); P.parts.ring(p.clone().add(V3(0, 0.2, 0)), COL.free, 60, 1, 9, 0.5, 1.2);
      for (let k = 0; k < 50; k++) P.parts.emit(p.x + (Math.random() - 0.5), p.y + Math.random() * 2, p.z + (Math.random() - 0.5), 0, 6 + Math.random() * 6, 0, c, 0.5, 1.2, 1);
      if (id === 'silverleafSalve') this.salve(w, form);
      if (id === 'moonflowerGarden') this.garden(w, form);
      if (this.beasts) this.beasts.castOther(id, w);      // (step 4, as Mirrormere's: a heal lifts her light, Bramble Cradle's thorns in the world)
      chime(A.kind === 'heal' ? 523 : 392, 1.4, 0.05);
    }
    if (A.kind !== 'field') w.yaw = S.camYaw;
    this.events.push({ t: S.t, id, who: w.kind, form });
    this.ev('castAny'); this.ev('cast:' + id); if (!w.ground) this.ev('castAir:' + id);
    if (!this.told.first) { this.told.first = 1; this.ev('firstCast', { spell: A.name }); }
    // the first time: what it is and what it does, in one clear line (isle_cast.js), and its form where it has two
    const key = w.kind + ':' + id + (form ? ':' + form : '');
    if (!this.told[key]) { this.told[key] = 1; this.g.say(this.firstLine(w, id, A, form), 5200); }
    else if (say) this.g.say(say, 3200);
    return id;
  }
  // the first time a spell is cast: Home Isle's line (who casts it, where it comes from, the catalog's own text). Look pass 4:
  // a spell with two forms gets one short line instead, the form it was cast in and its number, with the other form's in
  // brackets ("Io casts Crescent Blades, first form: 3 moon blades (5 in full form)."); the catalog's text is not shown
  // there (its "Five moon blades" argued with 3). The catalog is not changed: only what this line shows
  firstLine(w, id, A, form) {
    const fw = form && A.forms && this.g.A.formWords(id);
    if (!fw) return `${NAME[w.kind]} casts ${A.name} (${this.from(w.kind, id)}). ${A.text || ''}`;
    const v = Object.values(A.forms.full)[0], num = (x) => (A.forms.pct ? `${Math.round(x * 100)}%` : `${Math.round(x)}`);
    const says = String(A.forms.says || '').trim(), noun = /:$/.test(says);      // "moon blades:" reads "3 moon blades"; "heals" reads "heals 336"
    const show = (x) => (noun ? `${num(x)} ${says.slice(0, -1)}` : `${says} ${num(x)}`), first = v * fw.k;
    return form === 'first' ? `${NAME[w.kind]} casts ${A.name}, first form: ${show(first)} (${num(v)} in full form).` : `${NAME[w.kind]} casts ${A.name}, full form: ${show(v)}.`;
  }
  // Crescent Blades (Coven's battle-fx.js blades and launchBlade): n moon blades circle her chest, then fly one by one
  moonBlades(w, fwd, n) {
    const P = this.p, tex = crescentTex(), list = [];
    const tgt = this.target(w, fwd), aim = tgt ? tgt.point() : null;
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xe4edff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.renderOrder = 7; s.scale.setScalar(0.001); s.material.color.multiplyScalar(0.8); P.scene.add(s);
      list.push({ s, a: i / n * TAU, t: 0, state: 'orbit', launchAt: BLADES.hold + i * BLADES.gap });
    }
    // where each flies: at what it aims at, else 22 m ahead at her chest's height, brought down to the ground or water
    const c0 = w.pos.clone().add(V3(0, 1.3, 0)), W = P.world;
    const end = aim || (() => { const e = c0.clone().addScaledVector(fwd, BLADES.reach); for (let k = 1; k <= 22; k++) { const q = c0.clone().addScaledVector(fwd, BLADES.reach * k / 22); if (q.y < Math.max(W.h(q.x, q.z), W.wlAt(q.x, q.z)) + 0.2) return q; } return e; })();
    this.fx.push({ kind: 'blades', w, list, t: 0, end, n });
    chime(784, 1.0, 0.04); chime(988, 1.2, 0.035);
    // step 4 (as Mirrormere's): at a cursed animal, the spell is one hit shared by its blades, landing with the last blade
    if (tgt && tgt.sp && this.beasts) setTimeout(() => { if (tgt.cursed) this.beasts.hitBy(tgt, { owner: w, spell: 'crescentBlades', share: 1 }); }, (BLADES.hold + n * BLADES.gap) * 1000);
  }
  moonCut(w, fwd, c1 = CUT.c1) {
    const P = this.p, mesh = crescentWave(c1, CUT.c2); P.scene.add(mesh);
    const from = w.pos.clone().add(V3(0, 1.15, 0)).addScaledVector(fwd, 0.8);
    mesh.position.copy(from); mesh.lookAt(from.clone().add(fwd)); mesh.rotateZ(-0.9);
    this.fx.push({ kind: 'cut', mesh, from, f: fwd.clone(), t: 0 });
    chime(659, 0.8, 0.04);
    if (this.beasts) this.beasts.cutWave(w, fwd, c1 === CUT.c1 ? 'crescentCut' : 'moonsteel');      // (step 4, as Mirrormere's: every cursed animal in front of her, within reach)
  }
  // Silverleaf Salve: silver leaves drift down round her; full form: a second, wider ring and twice the leaves
  salve(w, form) {
    const P = this.p, p = w.pos, full = form !== 'first';
    if (full) P.parts.ring(p.clone().add(V3(0, 0.9, 0)), SILVER, 80, 1.1, 6, 0.45, 1.3);
    for (let k = 0; k < (full ? 70 : 34); k++) { const a = Math.random() * TAU, r = 0.3 + Math.random() * (full ? 1.6 : 1.0);
      P.parts.emit(p.x + Math.cos(a) * r, p.y + 2.2 + Math.random() * 1.2, p.z + Math.sin(a) * r, Math.cos(a) * 0.3, -0.8 - Math.random() * 0.6, Math.sin(a) * 0.3, Math.random() < 0.6 ? SILVER : COL.heal, 0.32, 2.0, 0.6); }
    chime(659, 1.8, 0.04);
  }
  // Harvest Moon (Coven's): a low gold moon rises behind her, and gold sheaves of light circle Kore (2 in first form, 3 in full)
  harvestMoon(w, form) {
    const P = this.p, kore = w.kind === 'kore' ? w : P.ally().kind === 'kore' ? P.ally() : w, back = V3(-Math.sin(w.yaw), 0, -Math.cos(w.yaw));
    const at = w.pos.clone().addScaledVector(back, 2.2).add(V3(0, 2.6, 0));
    P.parts.burst(at, GOLD, 70, 1.6, 0.9, 1.6); P.parts.ring(at, GOLD, 60, 1.1, 0, 0.5, 1.6);
    const n = form === 'first' ? 2 : 3; this.fxGold.push({ kore, t: 0, n });
    chime(392, 1.6, 0.05); chime(523, 1.8, 0.04);
  }
  // Poppy Sleep, where its bolt lands: red petals drift down
  petals(at) {
    const P = this.p;
    for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = Math.random() * 1.8;
      P.parts.emit(at.x + Math.cos(a) * r, at.y + 1.2 + Math.random() * 1.4, at.z + Math.sin(a) * r, Math.cos(a) * 0.4, -0.7 - Math.random() * 0.5, Math.sin(a) * 0.4, Math.random() < 0.8 ? POPPY : [0.15, 0.05, 0.08], 0.3, 1.8, 0.7); }
  }
  // Moonflower Garden: Io's heal ring round both witches, and pale flowers opening at their feet; full form: two rings
  garden(w, form) {
    const P = this.p, full = form !== 'first';
    for (const v of [P.player(), P.ally()]) { const p = v.pos;
      P.parts.ring(p.clone().add(V3(0, 0.3, 0)), COL.heal, 70, 0.6, 8, 0.5, 1.0); if (full) P.parts.ring(p.clone().add(V3(0, 0.9, 0)), FLOWER, 60, 1.0, 5, 0.45, 1.3);
      for (let k = 0; k < (full ? 36 : 18); k++) { const a = Math.random() * TAU, r = 0.4 + Math.random() * 1.4;
        P.parts.emit(p.x + Math.cos(a) * r, p.y + 0.05, p.z + Math.sin(a) * r, 0, 0.6 + Math.random() * 0.6, 0, Math.random() < 0.7 ? FLOWER : COL.heal, 0.34, 1.4, 0.3); } }
  }
  // Undertow, where its bolt lands: the water (or the ground's dust) drawn in (Eleven Altars' "tide" spray)
  drawIn(at) {
    const P = this.p;
    for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, d = 1.2 + Math.random() * 1.8;
      P.parts.emit(at.x + Math.cos(a) * d, at.y + 0.2 + Math.random() * 0.4, at.z + Math.sin(a) * d, -Math.cos(a) * d * 2.2, 0.6 + Math.random(), -Math.sin(a) * d * 2.2, Math.random() < 0.25 ? [1, 0.95, 1] : [0.55, 0.82, 1], 0.24, 0.6, 0.4, 2); }
    P.parts.ring(at.clone().add(V3(0, 0.15, 0)), MOON, 40, 2.6, -3.5, 0.3, 0.6);
  }
  // (isle_cast.js) is she standing on one of Kore's bridges
  onBridge(w) { return !!this.bridgeUnder(w); }
  bridgeUnder(w) {
    if (!w.ground) return null;
    for (const b of this.field.bridges) { const dx = w.pos.x - b.x, dz = w.pos.z - b.z, s = Math.sin(b.yaw), c = Math.cos(b.yaw);
      if (Math.abs(dx * s + dz * c) <= b.len / 2 + 0.3 && Math.abs(dx * c - dz * s) <= b.w / 2 + 0.3 && Math.abs(w.pos.y - b.y) < 0.6) return b; }
    return null;
  }
  // what a bolt can strike here: nothing yet (no shrines on Harvest Downs; its creatures are step 4: this.beasts)
  target(w, fwd) {
    let best = null, bs = 1e9;
    for (const t of this.targets()) { const p = t.point(), d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z); if (d > 40) continue;
      const dot = ((p.x - w.pos.x) * fwd.x + (p.z - w.pos.z) * fwd.z) / Math.max(d, 1e-3); if (dot < 0.55 && d > 6) continue;
      const s = d * (1.6 - dot); if (s < bs) { bs = s; best = t; } }
    return best;
  }
  targets() { return this.beasts ? this.beasts.targets() : []; }
  onHit(b, t) { if (t.sp && this.beasts) this.beasts.hitBy(t, b); }
  // ---------------------------------------------------------------- Reedbreath and Moonstep, as the witches move (harvest_play.js asks)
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
    for (const b of this.watchUndertow) if (!this.bolts.list.includes(b)) this.drawIn(b.pos.clone());
    this.watchUndertow = this.watchUndertow.filter(b => this.bolts.list.includes(b));
    for (const b of this.watchPoppy) if (!this.bolts.list.includes(b)) this.petals(b.pos.clone());
    this.watchPoppy = this.watchPoppy.filter(b => this.bolts.list.includes(b));
    this.field.update(dt, w);
    this.stepFx(dt);
    // Moonstep on the water: the first time her feet are held by the water over deep water, and when it ends
    const wl = W.wlAt(w.pos.x, w.pos.z), deep = W.h(w.pos.x, w.pos.z) < wl - 0.9;
    if (this.field.moon > 0 && !this.dive.onLake && w.ground && deep && Math.abs(w.pos.y - (wl + 0.02)) < 0.1) { this.dive.onLake = true; this.ev('moonstepOnLake'); this.events.push({ t: P.S.t, what: 'moonstep on the lake', x: w.pos.x, z: w.pos.z }); }
    if (moonWas > 0 && this.field.moon <= 0) { this.ev('moonstepEnd', { overDeep: deep }); this.events.push({ t: P.S.t, what: 'moonstep ended', overDeep: deep, x: w.pos.x, z: w.pos.z }); if (deep && this.dive.onLake) this.g.say('Moonstep fades. The river lets you down: swim.', 2600); }
    // Reedbreath: sinking, the river bed, back at the surface
    const s = TRAVEL.sink;
    if (s > 1 && !this.dive.sank) { this.dive.sank = true; this.ev('sink'); this.events.push({ t: P.S.t, what: 'sink' }); }
    if (TRAVEL.breath > 0 && s > 1 && w.ground && Math.abs(w.pos.y - W.h(w.pos.x, w.pos.z)) < 0.35 && !this.dive.bed) { this.dive.bed = true; this.ev('bed'); this.events.push({ t: P.S.t, what: 'bed', depth: +(wl - w.pos.y).toFixed(2) }); }
    if (s > 0.4) this.dive.deep = true;
    if (this.dive.deep && s <= 0.05) { this.dive.deep = false; this.ev('surfaced'); this.events.push({ t: P.S.t, what: 'surfaced' }); }
    this.rite.update(dt);
    if (P.S.frame % 3 === 0) this.paint();
  }
  // (Mirrormere's view under its lake is not copied: harvest_play.js still calls this each frame)
  look() { }
  stepFx(dt) {
    const P = this.p;
    for (const f of this.fxGold) { f.t += dt; const c = f.kore.pos;
      for (let i = 0; i < f.n; i++) { const a = f.t * 2.4 + i * TAU / f.n; if (Math.random() < 0.9) P.parts.emit(c.x + Math.cos(a) * 0.9, c.y + 1.0 + Math.sin(f.t * 3 + i) * 0.2, c.z + Math.sin(a) * 0.9, 0, 0.3, 0, GOLD, 0.26, 0.5, 0.3); } }
    this.fxGold = this.fxGold.filter(f => f.t < 4);
    for (const f of this.fx) {
      f.t += dt;
      if (f.kind === 'blades') {
        const c = f.w.pos.clone().add(V3(0, 1.3, 0));
        for (const b of f.list) {
          if (b.state === 'orbit') {
            b.a += dt * BLADES.spin; b.t += dt; const k = Math.min(1, b.t / BLADES.grow);
            b.s.position.set(c.x + Math.cos(b.a) * BLADES.r, c.y + 0.15 + Math.sin(b.a * 2) * 0.09, c.z + Math.sin(b.a) * BLADES.rz);
            b.s.scale.setScalar(BLADES.size * k); b.s.material.rotation += dt * 10; b.s.material.opacity = k;
            if (Math.random() < 0.6) P.parts.emit(b.s.position.x, b.s.position.y, b.s.position.z, 0, 0.2, 0, [0.55, 0.68, 1], 0.18, 0.3, 4);
            if (f.t >= b.launchAt) { b.state = 'fly'; b.from = b.s.position.clone(); b.ft = 0; chime(1046 + Math.random() * 200, 0.4, 0.025); }
          } else if (b.state === 'fly') {
            b.ft += dt; const u = Math.min(1, b.ft / BLADES.fly), p = b.from.clone().lerp(f.end, u * u * (3 - 2 * u) * 0.3 + u * 0.7);
            b.s.position.copy(p); b.s.material.rotation += dt * 22; b.s.scale.setScalar(BLADES.size * 1.15);
            for (let k = 0; k < 2; k++) P.parts.emit(p.x, p.y, p.z, 0, 0.25, 0, [0.7, 0.8, 1], 0.2, 0.3, 4);
            if (u >= 1) { b.state = 'done'; P.scene.remove(b.s); b.s.material.dispose(); P.parts.burst(p, [0.7, 0.8, 1], 18, 2.8, 0.3, 0.5); }
          }
        }
        f.done = f.list.every(b => b.state === 'done');
      } else if (f.kind === 'cut') {
        const k = Math.min(1, f.t / CUT.life), e = 1 - Math.pow(1 - Math.min(1, k * 1.1), 2), p = f.from.clone().addScaledVector(f.f, CUT.dist * e);
        f.mesh.position.copy(p); f.mesh.scale.setScalar(CUT.size * (0.7 + k * 0.5)); f.mesh.material.uniforms.uA.value = (1 - k) * (1 - k) + 0.2 * (1 - k);
        if (Math.random() < 0.8) P.parts.emit(p.x, p.y, p.z, 0, 0.4, 0, [0.85, 0.9, 1], 0.3, 0.4);
        if (k >= 1) { f.done = true; P.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); }
      }
    }
    this.fx = this.fx.filter(f => !f.done);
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
  cdLeft(id) { const A = this.R.D.abilities[id]; return A.kind === 'field' ? !this.field.ready(A.field) : false; }
  paint() {
    const id = this.current(), E = this.el, R = this.R; if (!E) return;
    const name = id ? R.D.abilities[id].name : '—';
    if (E.pick.textContent !== name) E.pick.textContent = name;
    E.cast.classList.toggle('idle', !id || this.cdLeft(id));
    const k = `F cast · ${name} · V next`; if (E.keys.textContent !== k) E.keys.textContent = k;
    const hidden = !!document.querySelector('#hud.gone'); E.keys.style.display = hidden ? 'none' : '';
  }
  // ---------------------------------------------------------------- saving (isle_cast.js: the chooser; and where the scales' weights stand)
  save() { return { chosen: { ...this.chosen }, weights: { ...this.rite.where } }; }
  load(o) { if (o && o.chosen) this.chosen = { io: o.chosen.io || null, kore: o.chosen.kore || null }; this.rite.setWhere(o && o.weights); }
  // for the tests and the report
  summary() { const w = this.p.player(); return { who: w.kind, list: this.list(w.kind), io: this.list('io'), kore: this.list('kore'), chosen: this.current(), moon: +this.field.moon.toFixed(2), breath: +TRAVEL.breath.toFixed(2), sink: +TRAVEL.sink.toFixed(2), diving: this.diving(), under: this.dive.under, cd: { ...this.field.cd }, rite: this.rite.summary(), events: this.events.slice(-40) }; }
}
