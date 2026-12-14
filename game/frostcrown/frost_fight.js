// Frostcrown Peaks, step 4 (Dec 14, 2026): staged fights, and the Rime Orrery. Mirrormere's mere_fight.js is the pattern
// (game/mirrormere, read only; itself Home Isle's isle_fight.js: the staging inside this page with the full-size witches, the
// night closing in and opening again, the turn rule, the menu of every spell she has, the camera fitted to the phone
// screen, the boss picker), copied here. What is Frostcrown's own:
//   - the rules: frost_fight_core.js (Mirrormere's fight_core.js, copied, with Ember-in-Hand, Rimebite and Echo in a
//     fight), every number in frost_fights.json, shared with the virtual play testers (tests/frostcrown/playtest.mjs)
//   - the foes (Eleven Altars' creatures session's own Frostcrown Gnaw, its creatures2 models, not changed):
//       snarls        a knot of threads round a hand of icicles or an ice-sheathed house-bell ('snarls_frost'), at random
//       rime wraith   ('rimewraith') met alone near the crevasse bridges (the lore: it "guards the crevasse bridges in the
//                     whiteout"), at random
//       the Rime Orrery ('rimeorrery') turning 40 m over the ice town (frost_layout.js P.orrery)
//   - Gate 3 (Christopher's: "two sub-bosses, then a boss"): when the witches (level 15, both knowing Ember-in-Hand) come
//     near the ice town the Orrery comes down; one card, Easy / Medium / Hard / Crazy (no harder than the journey's
//     ceiling: boss_rules.js bossChoices over the settings earlier gate bosses were beaten at), then three staged fights in a
//     row in the town: a rime wraith, the rime wraith of the crown, the Rime Orrery cut loose in three parts (its frozen
//     rings thawed with Ember-in-Hand, its binding threads cut with blades, its brass sun banished with a great ritual).
//     Won: it falls into the snow, the Hoarfrost Bell lies where it fell, and the great altar may be lit
//     (frost_growth.js greatState; frost_levels.json asks.rimeOrrery)
//   - the whiteout is held thin while a fight is staged, so the fight can be read (frost_fights.json whiteout.inFight)
//   - after the great altar is lit the curse over the peaks lets go: no more fights.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { make as makeCreature, CLOCK } from 'ea/creatures2/index.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import { BOSSES, bossChoices } from '../shared/boss_rules.js';
import F from './frost_fights.json';
import { chooseStage, gateStage, inTheWay, fitShot, Hider } from './frost_stage.js';
import { wakeAt } from './frost_beasts.js';
import { fallSpot } from './frost_town.js';
import { FrostCore as FightCore, gateFights } from './frost_fight_core.js';
const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const MODEL = { snarlFrost: 'snarls_frost', rimeWraithBridge: 'rimewraith', rimeWraith: 'rimewraith', rimeWraithCrown: 'rimewraith' };
const BIG = k => k === 'rimeOrrery';
// the creatures session's own words for the Frostcrown Gnaw (creatures2/catalog.js 'calm'), shortened, without its buttons
const SAY = {
  orreryNear: 'Over the ice town the Rime Orrery turns in its wheel of whiteout, its threads hanging to the snow.',
  orreryDown: 'The Rime Orrery comes down out of the whiteout.',
  orreryCut: 'The Rime Orrery falls into the snow. The rime melts: it is only an orrery.',
  orreryNotYet: 'Both witches must know Ember-in-Hand to face the Rime Orrery: its rings are thawed with it.',
  bridges: 'At the crevasse bridges, a rime wraith stands guard in the whiteout.',
  rings: 'Its rings are frozen fast. Thaw them with Ember-in-Hand.',
  threads: 'The rings are thawed. Now cut the threads that bind them, with your blades.',
  heart: 'Its brass sun is bare. Only a great ritual reaches it now.',
};
const EMBER = [1.0, 0.62, 0.25], FROST = [0.78, 0.9, 1.0];      // (Ember-in-Hand's warmth; the Orrery's frost)
const TAKES = { blade: 'Blade', spell: 'spells', great: 'a great ritual', ember: 'Ember-in-Hand' };
// after a witch is moved at once: her cloth starts again where she now stands (isle_fight.js settle)
export const settle = w => { w.m.root.position.copy(w.pos); w.m.root.updateMatrixWorld(true); try { if (w.m.model && w.m.model.reset) w.m.model.reset(); } catch (_) { } };
const CSS = `
#fight{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 15px var(--serif,Georgia,serif);color:#fff3df}
#fight.gone{display:none}
#fight .ff-foes{position:absolute;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#fight .ff-foe{background:rgba(20,8,30,.72);border:1px solid rgba(255,112,240,.5);border-radius:12px;padding:4px 10px;min-width:96px;text-align:center;font-size:14px}
#fight .ff-foe small{display:block;font:500 12px var(--serif,Georgia,serif);color:#d8c8e8}
#fight .ff-foe i{display:block;height:4px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:3px;overflow:hidden}
#fight .ff-foe i b{display:block;height:100%;background:linear-gradient(90deg,#ff50e0,#b040ff)}
#fight .ff-foe.down{opacity:.4}
#fight .ff-gate{position:absolute;top:calc(max(10px,env(safe-area-inset-top)) + 52px);left:0;right:0;text-align:center;font:500 13px var(--serif,Georgia,serif);color:#e6cf9c;text-shadow:0 1px 6px #000}
#fight .ff-party{position:absolute;left:10px;right:10px;bottom:max(12px,env(safe-area-inset-bottom));display:grid;gap:6px;background:rgba(20,10,32,.78);border:1px solid rgba(240,201,122,.45);border-radius:14px;padding:8px 12px}
#fight .ff-row{display:grid;grid-template-columns:52px 1fr 70px;align-items:center;gap:8px;font-size:15px}
#fight .ff-row.turn{color:#ffe0a0}
#fight .ff-row i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}
#fight .ff-row i b{display:block;height:100%}
#fight .ff-row .lt b{background:linear-gradient(90deg,#f0c97a,#fff3d0)}
#fight .ff-row .gg b{background:linear-gradient(90deg,#8fb8ff,#e0ecff)}
#fight .ff-row.down{opacity:.45}
#fight .ff-menu{position:absolute;right:10px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 92px);width:min(260px,72vw);max-height:46vh;overflow:auto;pointer-events:auto;background:rgba(26,12,38,.95);border:1px solid rgba(240,201,122,.5);border-radius:14px;padding:6px}
#fight .ff-menu.gone{display:none}
#fight .ff-menu .h{font-size:13px;color:#e6cf9c;padding:2px 8px 4px}
#fight .ff-menu button{display:block;width:100%;min-height:44px;margin:3px 0;padding:4px 12px;text-align:left;border-radius:12px;border:1px solid rgba(240,201,122,.28);background:rgba(42,18,54,.85);color:#f6ead4;font:600 15px var(--serif,Georgia,serif)}
#fight .ff-menu button.great{border-color:rgba(255,214,120,.8);background:rgba(70,40,20,.85)}
#fight .ff-menu button small{display:block;font:500 13px var(--serif,Georgia,serif);color:#cdbbe0}
#fight .ff-menu button[disabled]{opacity:.45}
#fight .ff-say{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:italic 600 18px var(--serif,Georgia,serif);text-shadow:0 2px 10px #000;width:max-content;max-width:90vw;text-align:center;line-height:1.25}
#fight .ff-num{position:absolute;font:700 18px var(--serif,Georgia,serif);text-shadow:0 2px 6px #000;transition:transform 1s ease-out,opacity 1s;pointer-events:none}
`;

export class FrostFight {
  // page: the play page's things; growth, cast, beasts: FrostGrowth, FrostCast and FrostBeasts (beasts may be null)
  // o.make: a stand-in for the creature models (node checks only)
  constructor(page, growth, cast, beasts, hooks = {}, o = {}) {
    this.p = page; this.g = growth; this.c = cast; this.b = beasts; this.h = hooks; this.R = growth.R; this.A = growth.A;
    this.make = o.make || makeCreature;
    this.bolts = new Bolts(page.parts); this.events = []; this.open = false; this.models = {};
    this.E = { calm: F.encounter.calm0, walked: 0, n: 0, log: [] };
    // never stage a fight over a crevasse (frost_stage.js groundOK)
    const KC = page.world.kinds && page.world.kinds.crevasse, CR = KC ? KC.items.map(it => [it[0], it[2]]) : [];
    this.crev = CR; page.keepOut = (x, z) => { for (const [cx, cz] of CR) if ((x - cx) * (x - cx) + (z - cz) * (z - cz) < 49) return true; return false; };
    this.ui();
  }
  st() { return this.g.st; }
  emit(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- the Rime Orrery over the ice town
  async load() {
    const P = this.p, G = this.g, L = P.world.P || {};
    this.town = L.town ? { x: L.town.x, z: L.town.z } : { x: 0, z: 0 };
    this.bridge = P.marks && P.marks.bridge ? { x: P.marks.bridge.x, z: P.marks.bridge.z } : null;
    const at = L.orrery || { x: this.town.x, z: this.town.z, y: P.world.h(this.town.x, this.town.z) + 40 };
    this.orreryAt = { x: at.x, y: at.y, z: at.z };
    try {
      const m = this.orrery = await this.make('rimeorrery'); m.root.position.set(at.x, at.y, at.z); P.scene.add(m.root);
      m.root.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); m.play('idle'); this.orreryState = 'up';
    } catch (e) { console.warn('rime orrery', e); this.orrery = null; }
    if (G.rimeOrreryBeaten) this.orreryFallen();
  }
  // beaten (now or in a saved game): it lies in the snow in the town, only an orrery (its cutloose's last pose)
  orreryFallen() {
    const m = this.orrery; this.orreryState = 'fallen'; if (!m) return;
    const f = this.fallAt(); m.root.position.set(f.x, this.p.world.h(f.x, f.z), f.z); m.root.visible = true;
    try { m.play('cutloose'); m.update(30); } catch (_) { }
  }
  fallAt() { return fallSpot(this.p.world, this.town); }      // (frost_town.js: in the street past the last houses)
  // why the gate cannot be met yet, or null
  notReady() {
    const G = this.g, GS = F.gateStage;
    if (G.st.level < GS.level) return 'level';
    if (GS.needs && !['io', 'kore'].every(w => (G.st.witches[w].learned || []).includes(GS.needs))) return 'ember';
    return null;
  }
  worldOrrery(dt) {
    const m = this.orrery, P = this.p, G = this.g, pl = P.player(), GS = F.gateStage; if (!m) return;
    const d = Math.hypot(pl.pos.x - this.town.x, pl.pos.z - this.town.z);
    try { m.update(dt); } catch (_) { }
    if (this.orreryState === 'fallen') return;
    const a = this.orreryAt; m.root.position.set(a.x, a.y + Math.sin(P.S.t * 0.4) * 0.8, a.z); m.root.rotation.y += dt * 0.08;
    if (d < 140 && !G.told.orreryNear) { G.told.orreryNear = 1; G.say(SAY.orreryNear, 4200); this.emit('orreryNear'); }
    if (this.spent && d > GS.rise + GS.away) this.spent = false;
    const free = !G.rimeOrreryBeaten && !this.spent && !this.off && !this.open && !this.picking && !P.S.hold && !G.left && d < GS.rise;
    if (!free) return;
    const why = this.notReady();
    if (why) { if (why === 'ember' && !G.told.orreryEmber) { G.told.orreryEmber = 1; G.say(SAY.orreryNotYet, 4200); this.emit('orreryNotYet'); } return; }
    this.gateFrom = { x: pl.pos.x, z: pl.pos.z };
    this.events.push({ t: P.S.t, what: 'orreryDown' }); G.say(SAY.orreryDown, 3400); this.emit('orreryDown');
    this.meetGate();
  }
  // lost, or "Not yet": it turns on over the town; it comes down again once they have been away and come back
  liftOrrery() {
    const m = this.orrery; if (!m || this.orreryState === 'fallen') return;
    const a = this.orreryAt; m.root.position.set(a.x, a.y, a.z); m.root.visible = true; try { m.play('idle'); } catch (_) { }
    this.orreryState = 'up'; this.spent = true; this.events.push({ t: this.p.S.t, what: 'orreryLifts' });
  }
  // ---------------------------------------------------------------- random encounters (mere_fights.json encounter)
  calmGround(w) {
    const P = this.p, G = this.g, W = P.world;
    if (!w.ground || w.soar || w.faint > 0) return false;
    if (P.S.hold || P.S.talking || G.ui.building || G.ui.gear.isOpen() || G.lighting || G.left || this.picking) return false;
    if (this.c && this.c.rite && this.c.rite.open) return false;
    const card = document.getElementById('lesson'); if (G.lessons && G.lessons.cur && card && !card.classList.contains('gone')) return false;
    if (this.b && this.b.C && this.b.C.list.some(c => c.cursed && c.active && /chase|windup|attack/.test(c.state))) return false;
    return true;
  }
  allowedHere(w) {
    const P = this.p, G = this.g, E = F.encounter.notNear, W = P.world;
    if (!this.calmGround(w)) return false;
    const d = (x, z) => Math.hypot(w.pos.x - x, w.pos.z - z);
    if (d(W.SPAWN.x, W.SPAWN.z) < E.start) return false;
    for (const o of G.sites) if (d(o.x, o.z) < (o.kind === 'great' ? E.greatAltar : E.campAltar)) return false;
    for (const it of (P.marks && P.marks.list) || []) if (d(it.x, it.z) < E.landmark) return false;
    if (!this.g.rimeOrreryBeaten && d(this.town.x, this.town.z) < F.gateStage.rise + 10) return false;      // (the gate's own ground)
    return true;
  }
  stopped() { return F.encounter.stopWhen === 'greatLit' && !!(this.g.st.great && this.g.st.great.frostcrown) || this.g.eased; }
  encounterTick(dt) {
    if (this.off || this.noRandom || this.open || this.stopped()) return;
    const w = this.p.player(), step = (w.speed || 0) * dt; if (step <= 0.01 || !this.allowedHere(w)) return;
    this.E.walked += step;
    if (this.E.calm > 0) { this.E.calm -= step; return; }
    if (Math.random() < 1 - Math.exp(-F.encounter.perMetre * (this.rateK || 1) * step)) this.start(this.pickKind(w));      // (rateK: tests only)
  }
  // near a crevasse bridge (any crevasse piece: each carries a snow bridge): half the fights are a rime wraith alone
  nearBridge(w) { const r = F.encounter.bridges; return this.crev.some(([x, z]) => Math.hypot(w.pos.x - x, w.pos.z - z) < r); }
  pickKind(w) { return this.nearBridge(w) && Math.random() < F.encounter.wraithShare ? 'wraith' : 'snarls'; }
  pickPack() { let r = Math.random(); for (const [n, p] of F.encounter.packs) { if ((r -= p) < 0) return n; } return 2; }
  // the whiteout held thin while a fight is staged, so it can be read (frost_edge.js capT; frost_fights.json whiteout)
  thin(on) { const E = this.p.edge; if (E) E.capT = on ? F.whiteout.inFight : null; }
  // ---------------------------------------------------------------- the transition (Home Isle's iris; page.html has its look)
  iris(closed, line) {
    const ms = F.iris.seconds * 1000;
    let v = document.getElementById('iris'); if (!v) { v = document.createElement('div'); v.id = 'iris'; document.body.appendChild(v); }
    let t = document.getElementById('irisSay'); if (!t) { t = document.createElement('div'); t.id = 'irisSay'; t.style.cssText = 'position:absolute;left:0;right:0;top:44%;text-align:center;font:italic 600 20px var(--serif,Georgia,serif);color:#fff3df;text-shadow:0 2px 10px #000;transition:opacity .2s'; v.appendChild(t); }
    if (line !== undefined) t.textContent = line;
    t.style.opacity = closed ? 1 : 0;
    v.classList.remove('gone'); v.style.transitionDuration = ms + 'ms'; void v.offsetWidth; v.classList.toggle('closed', closed);
    (this.irisLog = this.irisLog || []).push({ closed, at: performance.now() });
    return wait(this.fast ? 5 : ms + 30);
  }
  hud(on) { for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || this.p.touch)) e.classList.toggle('gone', !on); } }
  // ---------------------------------------------------------------- a fight: 'snarls', 'wraith' (o.keys), or 'gate' (o.setting)
  async start(kind, o = {}) {
    if (this.open) return false;
    const P = this.p, S = P.S, pl = P.player(), al = P.ally(), G = this.g;
    this.open = true; this.ready = false; this.kind = kind; this.result = null; this.E.n++;
    this.before = { pl: pl.pos.clone(), al: al.pos.clone(), plYaw: pl.yaw, alYaw: al.yaw, camYaw: S.camYaw, camPitch: S.camPitch };
    P.input.x = P.input.y = 0; P.input.jump = false; P.input.keys = {}; stopMove(pl.m); stopMove(al.m);
    S.hold = true; G.ui.prompt('');
    const keys = kind === 'gate' ? null : o.keys || (kind === 'wraith' ? ['rimeWraithBridge'] : Array(o.pack || this.pickPack()).fill('snarlFrost'));
    this.E.log.push({ kind, keys, at: [Math.round(pl.pos.x), Math.round(pl.pos.z)], walked: Math.round(this.E.walked), t: S.t });
    this.events.push({ t: S.t, what: 'start', kind, keys, setting: o.setting || null });
    this.gate = kind === 'gate' ? { setting: o.setting || BOSSES.default, i: 0, fights: gateFights(F, o.setting || BOSSES.default) } : null;
    this.setting = this.gate ? this.gate.setting : null;
    this.irisLog = [];
    const line = kind === 'gate' ? 'A rime wraith comes first!' : kind === 'wraith' ? 'A rime wraith!' : keys.length > 1 ? `${keys.length} snarls!` : 'A snarl!';
    await this.iris(true, line);
    this.thin(true);
    this.hud(false); document.getElementById('spellList')?.remove();
    if (this.gate) await this.stageGate(0);
    else {
      const dir0 = o.at ? V3(o.at.x - pl.pos.x, 0, o.at.z - pl.pos.z) : V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)); if (dir0.lengthSq() < 1e-4) dir0.set(0, 0, 1); dir0.normalize();
      const avoid = this.b && this.b.C ? this.b.C.list.filter(c => c.cursed).map(c => ({ x: c.x, z: c.z })) : [];
      const t0 = performance.now(), best = chooseStage(P, keys, pl.pos, dir0, avoid);
      await this.stageFight(keys, best, { t0, seed: o.seed });
    }
    this.say(line, 1600);
    if (kind === 'gate') this.emit('gateStart', { kind }); else this.emit('fightStart', { kind });
    if (this.foes.some(u => /Wraith/.test(u.key))) this.emit('wraithStart');      // (the rime wraith's lesson: frost_lessons.json frost:wraith)
    await this.iris(false); document.getElementById('iris').classList.add('gone');
    return true;
  }
  // the witches put on the stage, the foes made, the rules started
  async stageFight(keys, best, o = {}) {
    const P = this.p, pl = P.player(), al = P.ally(), L = best.L, { c0, dir, perp, foeAt } = L;
    this.hider = this.hider || new Hider(P.world); this.hider.hide(best.hit);
    const put = (w, p) => { w.pos.copy(p); w.vy = 0; w.ground = true; w.soar = false; w.knock = null; w.yaw = Math.atan2(dir.x, dir.z); w.m.root.position.copy(p); w.m.root.rotation.y = w.yaw; w.m.root.visible = true; settle(w); };
    put(pl, L.heroes[0]); put(al, L.heroes[1]);
    this.stage = { c0, dir, perp, foeAt, L, shots: best.shots, blk: best.blk, menuShot: null, chose: { moved: +best.moved.toFixed(1), turn: +(best.turn * 180 / Math.PI).toFixed(0), hidden: this.hider.count, landmarks: best.lm, ground: best.ground, tried: best.tried, good: best.good, ms: o.t0 ? Math.round(performance.now() - o.t0) : 0 } };
    const H = [pl, al].map(w => ({ w, kind: w.kind, get light() { return w.light; }, set light(v) { w.light = v; } })), FO = [];
    for (let i = 0; i < keys.length; i++) FO.push(await this.foeModel(keys[i], L.foes[i], i));
    this.events = this.events || [];
    const fight = this.gate ? this.gate.fights[this.gate.i] : { foes: keys, boss: false };
    this.core = new FightCore({ R: this.R, A: this.A, F, st: this.st(), foes: fight.foes, boss: !!fight.boss, setting: fight.setting || null, seed: o.seed, heroes: H, foeObjs: FO, now: () => P.S.t, on: e => this.onEv(e), events: this.events });
    this.seed = this.core.seed; this.heroes = this.core.heroes; this.foes = this.core.foes; this.anims = [];
    for (const u of this.foes) u.target = { alive: () => u.hp > 0, point: () => u.pos.clone().add(V3(0, BIG(u.key) ? 6 : (F.stage.tall[u.key] || 1) * 0.6, 0)), radius: BIG(u.key) ? 3 : 0.8, unit: u };
    this.camFocus = null; this.snapCam = true;
    this.ready = true; this.paint(true); document.getElementById('fight').classList.remove('gone');
  }
  // one foe's look: the creatures session's model (the Rime Orrery: the one over the town, come down)
  async foeModel(key, at, i) {
    const P = this.p, sc = F.stage.scale[key] || 1, pos = at.clone();
    if (BIG(key)) {
      const m = this.orrery; if (!m) return { obj: new THREE.Group(), model: null, pos, made: true };
      this.orreryState = 'fight'; m.root.position.copy(pos); m.root.rotation.set(0, 0, 0); m.root.visible = true; try { m.play('rise'); } catch (_) { }
      return { obj: m.root, model: m, orrery: true, pos };
    }
    const hold = new THREE.Group(), model = await this.make(MODEL[key]);
    if (key === 'snarlFrost') {      // the model is two knots, the icicles' and the bell's: one knot is one snarl
      const keep = i % 2, kids = model.body.children; kids.forEach((g, k) => { if (k <= 1) g.visible = k === keep; });
      const g = kids[keep]; if (g) model.root.position.set(-g.position.x, 0, -g.position.z);
    }
    hold.add(model.root); hold.scale.setScalar(sc); hold.position.copy(pos);
    P.scene.add(hold); hold.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    if (key !== 'snarlFrost') model.play('rise'); else model.play('idle');
    return { obj: hold, model, pos, made: true };
  }
  // Gate 3: three fights in a row in the ice town (frost_fights.json gate), the light carried, a breath between
  async stageGate(i) {
    const P = this.p, g = this.gate; g.i = i;
    const keys = g.fights[i].foes, best = gateStage(P, keys, this.town, this.gateFrom || this.p.player().pos);
    if (!BIG(keys[0]) && this.orrery && this.orreryState !== 'fallen') this.orrery.root.visible = false;      // (it waits in the whiteout while its wraiths fight)
    await this.stageFight(keys, best, { t0: performance.now() });
    this.events.push({ t: P.S.t, what: 'gateStage', i, key: keys[0], setting: g.setting });
    if (BIG(keys[0])) { this.say(SAY.rings, 3600); this.emit('orreryStage'); }
  }
  async nextGateStage() {
    const P = this.p, g = this.gate, B = F.gate.between;
    this.clearFoes();
    for (const h of this.heroes) { h.w.light = Math.min(100, Math.max(0, h.w.light) + B); h.w.m.root.visible = true; }
    const next = F.foes[g.fights[g.i + 1].foes[0]].name || g.fights[g.i + 1].foes[0];
    this.say(`A breath. ${next} rises.`, 2200); this.emit('gateNext', { i: g.i + 1 });
    await wait(this.fast ? 5 : 900);
    await this.stageGate(g.i + 1);
  }
  clearFoes() { for (const u of this.foes || []) if (u.made) this.p.scene.remove(u.obj); }
  // ---------------------------------------------------------------- the rules' state, seen through the page
  get act() { return this.core ? this.core.act : null; } set act(v) { if (this.core) this.core.act = v; }
  get menuFor() { return this.core ? this.core.menuFor : null; } set menuFor(v) { if (this.core) this.core.menuFor = v; }
  get over() { return this.core ? this.core.over : null; } set over(v) { if (this.core) this.core.over = v; }
  check() { if (this.core) this.core.check(); }
  hurtFoe(u, dmg, by, how = 'spell') { if (this.core) this.core.hurtFoe(u, dmg, by && by.kind ? by : null, how); }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    CLOCK.value += dt;
    if (!this.open) { this.worldOrrery(dt); this.encounterTick(dt); return; }
    const P = this.p; if (!this.ready) return;
    this.bolts.update(dt, () => this.foes.filter(u => u.hp > 0).map(u => u.target), () => { }, (x, z) => P.world.h(x, z));      // (the bolts are only drawn: the rules land each hit)
    for (const u of this.foes) this.poseFoe(u, dt);
    for (const a of this.anims.slice()) { a.t += dt; a.step(a.t); if (a.t >= a.len) { this.anims.splice(this.anims.indexOf(a), 1); if (a.end) a.end(); } }
    this.camera(dt);
    this.core.update(dt);
    this.paint();
  }
  // ---------------------------------------------------------------- the gate: how hard? (Christopher, Dec 11; boss_rules.js)
  beatenEarlier() {      // (the settings earlier gate bosses were beaten at: the journey's; ?bossBeaten=hard,medium pretends, for tests)
    const t = QS.get('bossBeaten'); if (t) return t.split(',').filter(Boolean);
    return this.g.beatenEarlier ? this.g.beatenEarlier() : [];
  }
  meetGate() {
    if (this.open || this.picking) return;
    const sw = QS.get('boss'); if (sw && BOSSES.settings.includes(sw)) return this.start('gate', { setting: sw });
    this.pickBoss('rimeOrrery').then(s => { if (s) this.start('gate', { setting: s }); else this.liftOrrery(); });
  }
  pickBoss(boss) {
    const P = this.p, ch = bossChoices(this.beatenEarlier()), def = (ch.find(c => c.id === BOSSES.default && c.ok) || [...ch].reverse().find(c => c.ok)).id;
    this.picking = true; P.S.hold = true; P.input.keys = {}; P.input.x = P.input.y = 0; this.g.ui.prompt('');
    let el = document.getElementById('bossPick');
    if (!el) { el = document.createElement('div'); el.id = 'bossPick'; document.body.appendChild(el);
      const st = document.createElement('style'); st.textContent = `#bossPick{position:fixed;left:12px;right:12px;top:50%;transform:translateY(-50%);z-index:22;max-width:420px;margin:0 auto;background:rgba(24,10,36,.95);border:1px solid rgba(240,201,122,.55);border-radius:16px;padding:12px 12px 8px;font:600 15px var(--serif,Georgia,serif);color:#f6ead4;pointer-events:auto;max-height:92vh;overflow:auto}
#bossPick.gone{display:none}#bossPick h3{margin:0 0 2px;font:700 19px var(--serif,Georgia,serif);color:#f0c97a;text-align:center}#bossPick .who{text-align:center;font-size:14px;color:#cdbbe0;margin-bottom:8px}
#bossPick button{display:block;width:100%;min-height:48px;margin:6px 0;padding:6px 12px;text-align:left;border-radius:12px;border:1px solid rgba(240,201,122,.3);background:rgba(42,18,54,.85);color:#f6ead4;font:700 16px var(--serif,Georgia,serif)}
#bossPick button small{display:block;font:500 13px var(--serif,Georgia,serif);color:#d8c8e8}#bossPick button.def{border-color:#f0c97a;box-shadow:0 0 0 1px #f0c97a inset}#bossPick button[disabled]{opacity:.42}
#bossPick button.not{min-height:40px;text-align:center;font-weight:600;background:transparent}#bossPick .k{float:right;font:500 13px var(--serif,Georgia,serif);color:#a99bbf}`; document.head.appendChild(st); }
    el.innerHTML = `<h3>How hard?</h3><div class="who">The Rime Orrery · two rime wraiths first</div>` + ch.map((c, i) => `<button data-b="${c.id}" ${c.ok ? '' : 'disabled'} class="${c.id === def ? 'def' : ''}">${c.name}${P.touch ? '' : `<span class="k">${i + 1}</span>`}<small>${c.ok ? c.line : c.why}</small></button>`).join('') + `<button data-b="" class="not">Not yet<small>it rises back over the ice town</small></button>`;
    el.classList.remove('gone'); this.hud(false);
    for (const ev of ['touchstart', 'mousedown']) el.addEventListener(ev, e => e.stopPropagation());
    this.emit('bossPicker', { boss });
    return new Promise(res => {
      const done = s => { el.classList.add('gone'); removeEventListener('keydown', key); this.picking = false; this.hud(true); P.S.hold = false; this.events.push({ t: P.S.t, what: 'bossPick', boss, setting: s || null }); this.emit('bossPick', { setting: s || null }); res(s || null); };
      el.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; done(b.dataset.b); };
      const key = e => { const i = '1234'.indexOf(e.key); if (i >= 0 && ch[i] && ch[i].ok) done(ch[i].id); if (e.key === 'Escape') done(''); };
      addEventListener('keydown', key);
    });
  }
  anim(len, step, end) { this.anims.push({ t: 0, len, step, end }); }
  play(u, move) { if (u && u.model) try { u.model.play(move); } catch (_) { } }
  // what the rules say happened, drawn and said
  onEv(e) {
    const P = this.p, G = this.g, C = this.core, foe = e.foe != null ? this.foes[e.foe] : null, hero = e.who ? this.heroes.find(h => h.kind === e.who) : null, T = F.timing;
    switch (e.what) {
      case 'menu': this.showMenu(C.menuFor); break;
      case 'act': {
        this.el.menu.classList.add('gone'); this.picked = null;
        this.emit('fightAct', { who: e.who, id: e.id }); if (e.who === 'kore') this.emit('fightKore');
        const a = this.R.D.abilities[e.id];
        if (a && a.kind !== 'spell' && a.kind !== 'great' && a.kind !== 'blade') {      // a heal, a guard, Mirage, Ember-in-Hand: her ring
          const w = hero.w; this.camFocus = { w, t: 0, len: e.id === 'emberInHand' ? (T.ember ?? T.other) : T.other, wide: true }; playMove(w.m, e.who === 'io' ? 'e_throw' : 'taunt_heal');
          P.parts.ring(w.pos.clone().add(V3(0, 0.4, 0)), e.id === 'emberInHand' ? EMBER : a.kind === 'heal' ? COL.heal : [0.55, 1.0, 0.45], 90, 0.5, 14, 0.6, 0.9);
        }
        break; }
      case 'spell': {
        const w = hero.w; this.face(w, foe.pos); playMove(w.m, e.who === 'io' ? 'e_throw' : 'ill_omen');
        this.camFocus = { w, t: 0, len: F.cam.castFor, foe }; let fired = false;
        this.anim(T.bolt, t => { if (fired || t < T.boltFire) return; fired = true;
          const from = w.pos.clone().add(V3(0, 1.4, 0)).addScaledVector(V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)), 0.5);
          for (let k = 0; k < Math.min(e.n, 7); k++) { const d = foe.target.point().sub(from).normalize(); if (e.n > 1) d.applyAxisAngle(V3(0, 1, 0), (k - (Math.min(e.n, 7) - 1) / 2) * 0.3); d.add(V3(0, 0.2, 0)).normalize();
            this.bolts.fire({ pos: from, dir: d, speed: 26, turn: 8, color: e.who === 'io' ? COL.io : COL.kore, color2: e.who === 'io' ? COL.ioB : COL.koreB, target: foe.target, owner: w, dmg: 0, spell: e.id, life: T.boltFly + 0.3 }); } });
        break; }
      case 'great': {      // Lunara's moonlight, or the falling seal: a column of light onto it
        const w = hero.w; this.face(w, foe.pos); playMove(w.m, e.who === 'io' ? 'e_raise' : 'ill_omen');
        this.camFocus = { wide: true, t: 0, len: T.great }; let fell = false;
        this.anim(T.great, t => { const p = foe.target.point();
          if (t < T.greatAt && Math.random() < 0.6) P.parts.emit(p.x + (Math.random() - 0.5) * 3, p.y + 14 - t * 6, p.z + (Math.random() - 0.5) * 3, 0, -6, 0, e.who === 'io' ? COL.io : COL.kore, 0.7, 1.2, 0.5);
          if (!fell && t >= T.greatAt) { fell = true; P.parts.burst(p, e.who === 'io' ? COL.ioB : COL.koreB, 220, 12, 0.7, 1.6, 2); P.parts.ring(p, COL.free, 120, 1, 14, 0.6, 1.2); } });
        this.emit('fightGreat', { id: e.id }); break; }
      case 'blade': {
        const w = hero.w, from = w.pos.clone(), to = foe.pos.clone().addScaledVector(this.stage.dir, BIG(foe.key) ? -6 : /Wraith/.test(foe.key) ? -2.2 : -1.4); to.y = Math.max(P.world.h(to.x, to.z), from.y);
        this.face(w, foe.pos); this.camFocus = { w, t: 0, len: T.blade, foe, wide: true }; let struck = false;
        this.anim(T.blade, t => { const k = t < 0.35 ? t / 0.35 : t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.4); w.pos.lerpVectors(from, to, k); w.m.root.position.copy(w.pos);
          if (!struck && t >= T.bladeHit) { struck = true; playMove(w.m, e.who === 'io' ? 'sickle' : 'gilded_rebuke'); P.parts.burst(foe.target.point(), e.who === 'io' ? COL.ioB : COL.kore, 30, 5, 0.4, 0.6); } },
          () => { w.pos.copy(from); w.m.root.position.copy(from); this.face(w, foe.pos); });
        break; }
      case 'miss': this.num(foe.target.point(), 'miss', '#cdbbe0'); break;
      case 'frayed': this.say('A thread frays: Blade snaps it', 1800); this.emit('wraithFrayed'); break;
      case 'thread': this.emit('wraithThread'); break;
      case 'hit': foe.hitT = 0.25; this.play(foe, 'flinch'); this.num(foe.target.point(), Math.round(e.dmg), e.glance ? '#cdbbe0' : '#ffe0a0');
        if (e.part && e.glance && !foe.hinted) { foe.hinted = true; const p = C.part(foe); if (p) this.say(`Its ${p.name} takes ${TAKES[p.how] || p.how}`, 2000); } break;
      case 'part': foe.hitT = 0.4; P.parts.ring(foe.target.point(), COL.free, 120, 1, 14, 0.6, 1.2); foe.hinted = false;
        this.say(SAY[e.next] || `Now its ${e.name}: ${TAKES[e.how] || e.how}`, 3200); this.emit('orreryPart', { part: e.next }); break;
      case 'cut': {
        foe.cutT = 0; this.play(foe, 'cutloose'); P.parts.burst(foe.target.point(), COL.free, foe.orrery ? 260 : 60, foe.orrery ? 14 : 6, 0.6, foe.orrery ? 2.4 : 1.2, 2);
        for (let k = 0; k < (e.times || 1); k++) G.deed(e.deed, foe.name);
        if (foe.orrery) this.say(`The Rime Orrery is cut loose. +${e.xp} XP`, 3200);
        else this.say(`${foe.key === 'snarlFrost' ? 'Its icicles drop, ordinary again' : 'It fades into the snow; its crown lies there, only icicles'}. +${e.xp} XP`, 2200);
        this.emit('cutLoose', { key: foe.key }); break; }
      case 'heal': this.heroes.forEach((u, i) => { if (!u.down && e.got[i] > 0) this.num(u.w.pos.clone().add(V3(0, 2.2, 0)), '+' + Math.round(e.got[i]), '#c8ffc0'); }); break;
      case 'cradle': this.say(`Bramble Cradle: ${Math.round(e.k * 100)}% of a blow comes back as thorns`, 2000); break;
      case 'mirage': this.say('Mirage: the next blow at Kore will miss', 1800); break;
      case 'nothing': this.say(`${this.R.D.abilities[e.id].name}`, 1400); break;
      case 'fled': this.say('You slip away.', 1400); break;
      case 'noWayOut': this.say('No way out!', 1400); break;
      case 'pull': {      // the Rime Orrery Freezes: the rings stop and a ring of frost runs out over the snow; both bars emptied
        const u = foe; this.play(u, 'freeze'); this.camFocus = { wide: true, t: 0, len: T.pull }; this.say('The Orrery Freezes. Both bars empty.', 2000);
        const c = this.stage.c0, from = u.pos.clone().setY(c.y + 0.2); let r0 = 0;
        this.anim(T.pull, t => { const r = Math.min(1, t / T.pullAt) * (from.distanceTo(c) + 6); for (; r0 < r; r0 += 1.2) for (let k = 0; k < 18; k++) { const an = k / 18 * 6.283; P.parts.emit(from.x + Math.cos(an) * r0, P.world.h(from.x + Math.cos(an) * r0, from.z + Math.sin(an) * r0) + 0.2, from.z + Math.sin(an) * r0, 0, 0.4, 0, FROST, 0.35, 0.9, 0.4); } });
        this.emit('orreryFreeze'); break; }
      case 'ember': { const w = hero.w; P.parts.burst(w.pos.clone().add(V3(0, 1.2, 0)), EMBER, 60, 4, 0.5, 1.0); for (const h of this.heroes) if (!h.down) P.parts.ring(h.w.pos.clone().add(V3(0, 0.3, 0)), EMBER, 60, 0.4, 6, 0.5, 0.8);
        this.say(`Ember-in-Hand: the cold is held off (blows halved, ${e.turns} turns)`, 2400); this.emit('fightEmber'); break; }
      case 'emberGone': this.say('The warmth fades.', 1400); break;
      case 'warmed': if (hero) P.parts.burst(hero.w.pos.clone().add(V3(0, 1, 0)), EMBER, 16, 3, 0.3, 0.5); break;
      case 'echo': this.heroes.forEach((u, i) => { if (!u.down && e.got[i] > 0) this.num(u.w.pos.clone().add(V3(0, 2.6, 0)), '+' + Math.round(e.got[i]), '#c8ffc0'); }); this.say('Echo: the heal comes again', 1600); break;
      case 'rimebite': P.parts.burst(foe.target.point(), FROST, 30, 4, 0.4, 0.8); this.say('Rimebite: its frost slows it', 1600); this.emit('fightRimebite'); break;
      case 'foeAct': {
        const u = foe, T2 = T.foe; this.play(u, 'attack'); this.camFocus = { wide: true, t: 0, len: T2 + 0.4 };
        if (u.orrery) {      // a ring lash at one witch (its flung icicles), or icicles flung on both
          let rung = false; this.anim(T2, t => { if (!rung && t >= T.foeAt) { rung = true;
            for (const k of e.targets) { const h = this.heroes.find(x => x.kind === k); if (h) for (let q = 0; q < (e.sweep ? 3 : 1); q++) this.bolts.fire({ pos: u.target.point(), dir: h.w.pos.clone().add(V3((q - 1) * 0.6, 1, 0)).sub(u.target.point()).normalize(), speed: 30, turn: 4, color: FROST, color2: COL.curseB, life: 0.9, radius: 0.6 }); } } });
        } else {      // a snarl's lunge, a rime wraith's slam (or its sweep)
          const h = this.heroes.find(x => x.kind === e.targets[0]) || this.heroes[0], from = u.pos.clone(), to = h.w.pos.clone().lerp(from, 0.3), L = T.foeAt;
          this.anim(T2, t => { const k = t < L ? t / L : Math.max(0, 1 - (t - L) / (T2 - L)); u.pos.lerpVectors(from, to, k); }, () => { u.pos.copy(from); });
        }
        break; }
      case 'hurt': { const w = hero.w; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, foe && foe.orrery ? 40 : 20, 6, 0.5, 0.8);
        this.num(w.pos.clone().add(V3(0, 2.2, 0)), Math.round(e.pct), '#ff9ad8'); if (this.h.hurtFlash && w === P.player()) this.h.hurtFlash(); break; }
      case 'dodged': this.num(hero.w.pos.clone().add(V3(0, 2.2, 0)), 'miss', '#cdbbe0'); break;
      case 'thorns': P.parts.burst(foe.target.point(), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); break;
      case 'down': { const w = hero.w; w.m.root.visible = false; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 40, 4, 0.4, 0.8); this.say(`${NAME[e.who]} is overwhelmed`, 1600); break; }
      case 'won': this.say(this.gate ? (this.gate.i < this.gate.fights.length - 1 ? `The ${this.foes[0].name.toLowerCase()} is cut loose.` : 'The Rime Orrery is cut loose.') : this.foes.length > 1 ? 'The snarls are cut loose.' : `${this.foes[0].key === 'snarlFrost' ? 'The snarl' : 'The rime wraith'} is cut loose.`, 2400); break;
      case 'lost': this.say('Overwhelmed…', 1800); break;
      case 'mend': this.say(e.part ? 'It mends its threads!' : 'The frayed thread mends!', 1800); break;
      case 'retort': this.say('It lashes back!', 1400); break;
      case 'over': if (this.gate && e.result === 'won' && this.gate.i < this.gate.fights.length - 1) this.nextGateStage(); else this.finish(e.result); break;
    }
  }
  // ---------------------------------------------------------------- her turn: the menu (every spell she has; a great ritual only at the gate)
  spellIds(kind) { return this.c ? this.c.list(kind) : []; }
  showMenu(h) {
    const m = this.el.menu, ch = this.core.choices(this.spellIds(h.kind), h.kind);
    this.camFocus = { menu: true, t: 0, len: 99 }; this.stage.menuShot = null;
    const from = id => (this.c && this.c.from ? this.c.from(h.kind, id) : '');
    m.innerHTML = `<div class="h">${NAME[h.kind]}: her turn</div>` + ch.map(s => `<button data-sp="${s.id}" ${s.ok ? '' : 'disabled'} class="${s.kind === 'great' ? 'great' : ''}">${s.name}<small>${!s.ok ? s.why : s.kind === 'great' ? 'a great ritual' : s.id === 'blade' ? 'a strike' : s.id === 'run' ? 'slip away (one try in two)' : from(s.id)}</small></button>`).join('');
    m.classList.remove('gone'); this.emit('fightMenu', { who: h.kind });
  }
  pick(id) {
    const h = this.menuFor; if (!h) return;
    const live = this.foes.filter(u => u.hp > 0);
    this.emit('fightPick', { id });
    if (this.core.needsFoe(id) && live.length > 1) {
      const a = this.R.D.abilities[id], m = this.el.menu; m.innerHTML = `<div class="h">${a ? a.name : 'Blade'}: at which?</div>` + live.map(u => `<button data-foe="${this.foes.indexOf(u)}">${u.name}<small>${Math.ceil(u.hp)} of ${u.max}</small></button>`).join('') + `<button data-back="1">Back<small>another spell</small></button>`;
      this.picked = id; return;
    }
    this.doIt(h, id, live[0]);
  }
  doIt(h, id, foe) { this.core.choose(id, foe); }
  face(w, p) { w.yaw = Math.atan2(p.x - w.pos.x, p.z - w.pos.z); w.m.root.rotation.y = w.yaw; w.m.cast = 1.3; }
  // ---------------------------------------------------------------- the end
  async finish(result) {
    const P = this.p, S = P.S, G = this.g, B = this.before, gate = this.gate;
    this.result = result; this.events.push({ t: S.t, what: 'end', result, gate: gate ? gate.i : null }); this.E.log[this.E.log.length - 1].result = result;
    await this.iris(true, '');
    document.getElementById('fight').classList.add('gone'); this.el.menu.classList.add('gone');
    this.clearFoes(); this.thin(false);
    if (this.hider) this.hider.restore();
    if (gate && result === 'won') {
      G.rimeOrreryBeaten = true; G.bosses = { ...(G.bosses || {}), rimeOrrery: gate.setting };      // (the setting it was beaten at: the cap for later gate bosses, carried on by the journey: frost_growth.js Journey.beat)
      this.orreryFallen();      // (the lore: it falls into the snow, the rime melts, and it is only an orrery; the Hoarfrost Bell lies by it)
      this.emit('rimeOrreryCut', { setting: gate.setting });
    } else if (gate) { this.liftOrrery(); if (result === 'lost') this.emit('gateLost'); }
    const pl = P.player(), al = P.ally();
    for (const [w, p, y] of [[pl, B.pl, B.plYaw], [al, B.al, B.alYaw]]) { w.pos.copy(p); w.yaw = y; w.vy = 0; w.ground = true; w.m.root.visible = true; w.m.root.rotation.y = y; if (w.light <= 0) w.light = 1; w.faint = 0; settle(w); }
    S.camYaw = B.camYaw; S.camPitch = B.camPitch; S.freeCam = null; S.snap = true; S.hold = false;
    this.hud(true); this.open = false; this.ready = false; this.E.calm = F.encounter.calm; this.foes = []; this.heroes = []; this.gate = null;
    if (result === 'lost') { for (const w of [pl, al]) w.light = 0; if (this.b && this.b.C) this.b.wake(); else wakeAt(P, G); }
    else G.say(result === 'won' ? (gate ? SAY.orreryCut : 'The Gnaw here is cut loose. The snow is quiet a while.') : 'You slip away. The snow is quiet a while.', gate && result === 'won' ? 4400 : 3000);
    if (result === 'won' || result === 'lost') G.save('fight');
    this.emit('fightEnd', { result, gate: !!gate });
    await this.iris(false); document.getElementById('iris').classList.add('gone');
  }
  // ---------------------------------------------------------------- the foes' looks
  poseFoe(u, dt) {
    u.hitT = (u.hitT || 0) - dt;
    if (u.orrery) {      // (it hangs where its stage put it: frost_stage.js gateStage; cut loose, it falls to the snow)
      if (u.hp <= 0) { u.cutT = (u.cutT || 0) + dt; u.pos.y = Math.max(this.p.world.h(u.pos.x, u.pos.z), u.pos.y - dt * 4); }
      u.obj.position.copy(u.pos); u.obj.rotation.y = Math.atan2(this.stage.c0.x - u.pos.x, this.stage.c0.z - u.pos.z);
      try { u.model.update(dt); } catch (_) { } return;
    }
    if (u.hp <= 0) { u.cutT = (u.cutT || 0) + dt; if (u.cutT > 3.4) u.obj.visible = false; }
    u.obj.position.copy(u.pos); u.obj.position.y = this.p.world.h(u.pos.x, u.pos.z);
    u.obj.rotation.y = Math.atan2(this.stage.c0.x - u.pos.x, this.stage.c0.z - u.pos.z);
    try { u.model.update(dt); } catch (_) { }
  }
  // ---------------------------------------------------------------- the camera (isle_fight.js, unchanged)
  camera(dt) {
    const S = this.p.S, st = this.stage; if (!st) return;
    const f = this.camFocus; if (f) f.t += dt;
    let shot = st.shots.wide;
    if (f && f.menu && this.menuFor) shot = st.menuShot || (st.menuShot = this.fitMenu());
    else if (f && f.w && !f.wide && f.foe && f.t < f.len) { const i = this.heroes.findIndex(h => h.w === f.w), j = this.foes.indexOf(f.foe); if (i >= 0 && j >= 0) shot = st.shots.cast[i][j]; }
    const pos = shot.pos.toArray(), look = shot.look.toArray(), cur = S.freeCam;
    if (!cur || this.snapCam) { S.freeCam = { pos, look }; this.snapCam = false; }
    else { const k = Math.min(1, dt * 3); for (let i = 0; i < 3; i++) { cur.pos[i] += (pos[i] - cur.pos[i]) * k; cur.look[i] += (look[i] - cur.look[i]) * k; } }
  }
  fitMenu() {
    const P = this.p, st = this.stage, L = st.L, box = { x: F.stage.menuBox.x, y: [F.stage.menuBox.y[0], F.stage.menuBox.y[1]] };
    const r = this.el.menu.getBoundingClientRect(); if (r.height > 0) box.y[0] = Math.max(box.y[0], 1 - 2 * r.top / innerHeight + 0.04);
    const s = fitShot(P.camera, P.world, [...L.hp.flat(), ...L.fp.flat()], L.dir, L.big ? F.stage.pitchMoon : F.stage.pitchWide, box);
    this.hider.hide(inTheWay(P, L, { wide: s }, st.blk).hit);
    return s;
  }
  // ---------------------------------------------------------------- the screen: only what is needed
  ui() {
    if (!document.getElementById('fight-css')) { const s = document.createElement('style'); s.id = 'fight-css'; s.textContent = CSS; document.head.appendChild(s); }
    const d = document.createElement('div'); d.id = 'fight'; d.className = 'gone';
    d.innerHTML = '<div class="ff-foes" id="ffFoes"></div><div class="ff-gate" id="ffGate"></div><div class="ff-say" id="ffSay"></div><div class="ff-menu gone" id="ffMenu"></div><div class="ff-party" id="ffParty"></div>';
    document.body.appendChild(d);
    this.el = { root: d, foes: d.querySelector('#ffFoes'), gate: d.querySelector('#ffGate'), party: d.querySelector('#ffParty'), menu: d.querySelector('#ffMenu'), say: d.querySelector('#ffSay') };
    for (const ev of ['touchstart', 'mousedown']) this.el.menu.addEventListener(ev, e => e.stopPropagation());
    this.el.menu.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled || !this.menuFor) return;
      if (b.dataset.back) return this.core.openMenu(this.menuFor);
      if (b.dataset.foe != null) { this.emit('fightTarget'); return this.doIt(this.menuFor, this.picked, this.foes[+b.dataset.foe]); }
      this.pick(b.dataset.sp);
    });
  }
  paint(all) {
    const P = this.p; if (!this.heroes || !this.core) return; if (!all && P.S.frame % 3) return;
    const C = this.core;
    this.el.foes.innerHTML = this.foes.map(u => { const p = C.part(u); return `<div class="ff-foe${u.hp <= 0 ? ' down' : ''}">${u.name}${p ? `<small>its ${p.name} · takes ${TAKES[p.how] || p.how}</small>` : ''}<i><b style="width:${Math.round((p ? p.hp / p.max : u.hp / u.max) * 100)}%"></b></i></div>`; }).join('');
    this.el.gate.textContent = this.gate ? `Gate ${this.gate.i + 1} of ${this.gate.fights.length} · ${BOSSES.names[this.gate.setting] || this.gate.setting}` : '';
    this.el.party.innerHTML = this.heroes.map(h => `<div class="ff-row${h === this.menuFor ? ' turn' : ''}${h.down ? ' down' : ''}"><span>${NAME[h.kind]}</span><span class="lt"><i><b style="width:${Math.max(0, h.w.light)}%"></b></i></span><span class="gg"><i><b style="width:${Math.round(h.gauge * 100)}%"></b></i></span></div>`).join('');
  }
  say(m, ms = 1500) { const e = this.el.say; e.textContent = m; e.style.opacity = 1; clearTimeout(this._say); this._say = setTimeout(() => { e.style.opacity = 0; }, this.fast ? 50 : ms); }
  num(p, text, color) {
    const v = p.clone().project(this.p.camera); if (v.z > 1) return;
    const e = document.createElement('div'); e.className = 'ff-num'; e.textContent = text; e.style.color = color;
    e.style.left = ((v.x * 0.5 + 0.5) * innerWidth - 10) + 'px'; e.style.top = ((-v.y * 0.5 + 0.5) * innerHeight - 20) + 'px'; this.el.root.appendChild(e);
    requestAnimationFrame(() => { e.style.transform = 'translateY(-30px)'; e.style.opacity = 0; }); setTimeout(() => e.remove(), 1100);
  }
  summary() {
    const C = this.core, m = this.orrery;
    return { open: this.open, kind: this.kind, setting: this.setting, gate: this.gate ? { i: this.gate.i, setting: this.gate.setting } : null,
      foes: (this.foes || []).map(u => ({ key: u.key, name: u.name, hp: Math.round(u.hp), max: u.max, part: C && C.part(u) ? C.part(u).id : null })),
      heroes: (this.heroes || []).map(h => ({ kind: h.kind, light: Math.round(h.w.light), gauge: +h.gauge.toFixed(2), down: h.down })), menu: this.menuFor ? this.menuFor.kind : null, result: this.result,
      E: { calm: Math.round(this.E.calm), walked: Math.round(this.E.walked), n: this.E.n, log: this.E.log }, ember: C && C.ember ? { turns: C.ember.turns } : null,
      orrery: m ? { state: this.orreryState, x: Math.round(m.root.position.x), y: Math.round(m.root.position.y), z: Math.round(m.root.position.z), spent: !!this.spent, notReady: this.notReady() } : null, cut: !!this.g.rimeOrreryBeaten, stage: this.stage ? this.stage.chose : null };
  }
}
