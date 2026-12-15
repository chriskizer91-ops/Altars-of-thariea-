// The Heartisle, step 4 (Dec 14, 2026): staged fights, the ten tower guards, the last gate and the final fight.
// Mirrormere's mere_fight.js is the pattern (read only; itself Home Isle's isle_fight.js: the staging inside this page with
// the full-size witches, the night closing in and opening again, the turn rule, the menu of every spell she has, the
// camera fitted to the phone screen, the boss picker). What is the Heartisle's own:
//   - the rules: fight_core.js (Mirrormere's, copied unchanged), every number in heart_fights.json, shared with the
//     virtual play testers (tests/heartisle/playtest.mjs)
//   - the foes (Eleven Altars' own models, not changed):
//       snarls        the small Gnaw, "every kind of snarl": Home Isle's staged snarl (threads.js makeSnarl round
//                     Christopher's drip candle), met at random outside the keep
//       Blight Wraiths  ten, one standing at each tower's foot inside the ring wall (Eleven Altars' entity.js buildWraith,
//                     Home Isle's look). A witch who comes near meets it in a staged fight (Home Isle's thread rule, no
//                     Run). Cut loose, it is gone for good and its tower can be lit (heart_rite.js guard)
//       the Gnaw's Cold Heart  Eleven Altars' creatures2/heartisle/gnaw.js, as it is: coiled round the Heartfire's root in
//                     the room under the keep, its jaws on the root
//   - THE LAST GATE (the level plan: "easy, medium, hard or crazy, then the final fight"): once the ten towers are lit,
//     going down the stair in the great hall brings the How hard? card (no harder than the lowest setting an earlier
//     gate boss was beaten at: boss_rules.js, the journey's ceiling); "Not yet" stays in the hall. Picked, they go down
//     and the final fight begins round the root: its coils (Blade), its spokes (spells), its cold heart (a great
//     ritual). Won: the lore's end (5-encounters.md: "Kore cuts the last thread, goes through the door, shuts it, and
//     walks back out laughing"), told in a few lines while the model plays its own 'door' (it ends cut loose); the root's
//     fire blazes gold, and the greatest altar may be lit (heart_growth.js greatState, heart_levels.json asks.coldHeart)
//   - before the ten towers are lit the room can be visited (the Hollow Scythe lies there): the Cold Heart gnaws at the
//     root and does not fight
//   - after the greatest altar is lit the curse lets go: no more fights.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { make as makeCreature, CLOCK } from 'ea/creatures2/index.js';
import { makeSnarl } from 'ea/creatures2/common/threads.js';
import { buildWraith } from 'ea/entity.js';
import { candleGroup } from '../shared/candles3d.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import { BOSSES, bossChoices } from '../shared/boss_rules.js';
import F from './heart_fights.json';
import { chooseStage, towerStage, roomStage, inTheWay, fitShot, Hider } from './heart_stage.js';
import { wakeAt } from './heart_beasts.js';
import { keepSite, RING } from './heart_layout.js';
import { FightCore, gateFights } from './fight_core.js';
const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const wait = ms => new Promise(r => setTimeout(r, ms));
// the lines: Eleven Altars' own words where it has them (its catalog: creatures2/catalog.js 'coldheart', its lore:
// docs/lore/3-places.md and 5-encounters.md), plain new ones where it has none (each a call Christopher can overrule)
const SAY = {
  wraithNear: 'A Blight Wraith stands at the tower\'s foot. It guards the tower.',
  wraithCut: 'The Blight Wraith is cut loose. The tower can be lit.',
  roomBefore: 'The Gnaw\'s Cold Heart is coiled five times round the Heartfire\'s root, its jaws on the root. Light the ten towers first.',
  roomReady: 'The ten towers burn. The Cold Heart waits under the keep.',
  gate: 'The Gnaw\'s Cold Heart!',
  coils: 'Its coils are wound round the root. Cut them with your blades.',
  spokes: 'The coils fall slack. Now unweave its spokes with your spells.',
  heart: 'Its cold heart is bare. Only a great ritual reaches it now: Io and Kore together, light and dark.',
  constrict: 'The coils draw in. Both bars empty.',
  end: ['Kore cuts the last thread.', 'The Cold Heart pulls itself through a door of threads.', 'Kore steps through after it, and shuts the door from the far side.', 'Kore walks back out, laughing.', 'The root\'s fire blazes up gold.'],
  afterWin: 'The Heartfire\'s root burns gold again. The eleventh altar waits in the great hall.',
  gateLost: 'You wake in the great hall, your light full. The Cold Heart is still under the keep.',
};
const TAKES = { blade: 'Blade', spell: 'spells', great: 'a great ritual' };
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
#fight .ff-say{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:italic 600 18px var(--serif,Georgia,serif);text-shadow:0 2px 10px #000;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
#fight .ff-num{position:absolute;font:700 18px var(--serif,Georgia,serif);text-shadow:0 2px 6px #000;transition:transform 1s ease-out,opacity 1s;pointer-events:none}
`;

export class HeartFight {
  // page: the play page's things; growth, cast, beasts: HeartGrowth, HeartCast and HeartBeasts (beasts may be null)
  // o.make, o.wraith: stand-ins for the creature models and the Blight Wraith (node checks only)
  constructor(page, growth, cast, beasts, hooks = {}, o = {}) {
    this.p = page; this.g = growth; this.c = cast; this.b = beasts; this.h = hooks; this.R = growth.R; this.A = growth.A;
    this.make = o.make || makeCreature; this.buildWraith = o.wraith || buildWraith;
    this.bolts = new Bolts(page.parts); this.events = []; this.open = false;
    this.E = { calm: F.encounter.calm0, walked: 0, n: 0, log: [] };
    this.ui();
    // the ten tower guards: which are cut loose (the save; a tower already lit has no guard any more)
    const lit = cast && cast.rite ? cast.rite.lit : [];
    this.cutK = new Set([...(growth.savedWraiths || []), ...lit.map((b, k) => (b ? k : -1)).filter(k => k >= 0)]);
    if (cast && cast.rite) cast.rite.guard = k => this.cutK.has(k);      // heart_rite.js: a tower can be lit once its wraith is cut loose
    const S = keepSite(page.world); this.hall = { x: S.x, z: S.z };
    this.wraiths = (page.marks.P.towers || []).map(t => ({ k: t.k, x: t.foot.x, z: t.foot.z, region: t.region, m: null, state: this.cutK.has(t.k) ? 'cut' : 'standing', t: Math.random() * 6 }));
  }
  st() { return this.g.st; }
  emit(n, d) { this.g.ev(n, d); }
  wraithsCut() { return [...this.cutK].sort((a, b) => a - b); }
  // ---------------------------------------------------------------- the Cold Heart in the room under the keep
  async load() {
    const P = this.p, G = this.g, room = P.marks.room;
    try {
      const m = this.heart = await this.make('coldheart', { small: P.preset === 'phone' });
      // its two lights (the root's fire, the heart's cold glow) are taken out: a light that comes and goes with the room
      // would make every material in the land compile again each time the stair is taken (as the wraith's, Home Isle's)
      const lights = []; m.root.traverse(o => { if (o.isLight) lights.push(o); }); for (const l of lights) l.parent.remove(l); this.heartLights = lights.length;
      room.grp.add(m.root); m.root.position.set(0, 0, 0); m.root.traverse(o => { if (o.isMesh || o.isPoints) o.frustumCulled = false; });
      const trunk = room.grp.getObjectByName('trunk'); if (trunk) trunk.visible = false; room.trunkR = F.roomStage.coils;      // (the witches keep outside its coils)      // (wave 1's stand-in trunk: the Heartfire's root is the Cold Heart's own now)
      // turn it so its cold heart hangs toward the stair's foot (gnaw.js hangs it at (-0.62, 0, 0.78) from the root)
      const f = room.foot, c = room.centre, want = Math.atan2(f.x - c.x, f.z - c.z), has = Math.atan2(-0.62, 0.78); m.root.rotation.y = want - has;
      if (G.coldHeartCut) m.setLook(false); else m.play('gnaw');
    } catch (e) { console.warn('the Cold Heart', e); this.heart = null; }
  }
  // the ten towers lit, the Cold Heart not yet cut loose: the last gate stands at the stair's head
  gateReady() { const r = this.c && this.c.rite; return !!(r && r.solved) && !this.g.coldHeartCut && !!this.heart && !this.open && !this.picking; }
  worldRoom(dt) {
    const m = this.heart; if (!m || !this.p.inRoom || this.open) return;
    m.update(dt);
    if (!this.g.coldHeartCut && m.move === 'idle' && Math.random() < dt * 0.25) m.play(Math.random() < 0.6 ? 'gnaw' : 'constrict');
    const G = this.g;
    if (!G.coldHeartCut && !G.told.coldHeartSeen) { G.told.coldHeartSeen = 1; G.say(this.c && this.c.rite && this.c.rite.solved ? SAY.roomReady : SAY.roomBefore, 5200); this.emit('coldHeartSeen'); }
  }
  // ---------------------------------------------------------------- the ten Blight Wraiths at the towers' feet
  worldWraiths(dt) {
    const P = this.p; if (P.inRoom) { for (const wr of this.wraiths) if (wr.m) wr.m.root.visible = false; return; }
    const pl = P.player(), G = this.g;
    for (const wr of this.wraiths) {
      const d = Math.hypot(pl.pos.x - wr.x, pl.pos.z - wr.z);
      if (wr.state === 'cut') { if (wr.m) wr.m.root.visible = false; continue; }
      if (!wr.m && d < 110) this.placeWraith(wr);
      if (!wr.m) continue;
      wr.m.root.visible = d < 140 && !this.stopped();
      if (wr.m.root.visible) this.poseWraith(wr, dt, null, pl.pos);
      if (this.stopped()) continue;
      if (wr.state === 'spent' && d > F.towerStage.meet + 25) wr.state = 'standing';
      if (wr.state === 'standing' && d < 40 && !G.told.wraithNear) { G.told.wraithNear = 1; G.say(SAY.wraithNear, 3600); this.emit('wraithSeen'); }
      if (wr.state === 'standing' && d < F.towerStage.meet && !this.open && !this.picking && this.calmGround(pl)) this.start('wraith', { wr });
    }
  }
  placeWraith(wr) {
    const P = this.p, m = this.buildWraith(); m.root.traverse(o => { if (o.isLight && o.parent) o.parent.remove(o); }); m.light = null;
    m.root.position.set(wr.x, P.world.h(wr.x, wr.z), wr.z); P.scene.add(m.root); m.root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    wr.m = m;
  }
  poseWraith(wr, dt, banishT, face) {
    const m = wr.m, t = this.p.S.t + wr.t, gy = this.p.world.h(wr.x, wr.z), hover = 1.2 + Math.sin(t * 1.1) * 0.4 + (banishT ? banishT * 1.5 : 0);
    m.root.position.set(wr.x, gy + hover, wr.z); m.root.rotation.y = Math.atan2(face.x - wr.x, face.z - wr.z);
    wr.cast = Math.max(0, (wr.cast || 0) - dt * 1.5); wr.slamUp = Math.max(0, (wr.slamUp || 0) - dt * 0.9);
    if (m.arms) for (const a of m.arms) { a.sh.rotation.x = -0.3 + Math.sin(t * 1.3 + a.s) * 0.15 - wr.cast * 1.3 - wr.slamUp * 2.4; a.sh.rotation.z = a.s * (0.25 + Math.sin(t * 0.9) * 0.1 + wr.cast * 0.5); a.el.rotation.x = -0.4 - Math.sin(t * 1.7 + a.s) * 0.2 + wr.slamUp * 0.8; }
    if (m.head) m.head.rotation.x = Math.sin(t * 0.7) * 0.08; if (m.halo) m.halo.rotation.z += dt * 0.3; if (m.body) m.body.rotation.z = Math.sin(t * 0.8) * 0.05;
    if (m.stones) m.stones.forEach((s, i) => { const a = t * 0.6 + i / 8 * 6.28; s.position.set(Math.cos(a) * 3.2, 3 + Math.sin(a * 2 + i) * 1.2, Math.sin(a) * 3.2); s.rotation.set(t + i, t * 0.7, 0); });
    if (m.M) m.M.uniforms.uHit.value = 0;
    if (banishT != null && m.M) { m.M.uniforms.uFade.value = Math.min(1, banishT / 3); if (m.tMat) m.tMat.uniforms.uFade.value = Math.min(1, banishT / 2.5); }
  }
  // ---------------------------------------------------------------- random encounters (heart_fights.json encounter)
  calmGround(w) {
    const P = this.p, G = this.g, W = P.world;
    if (!w.ground || w.soar || w.faint > 0) return false;
    if (W.h(w.pos.x, w.pos.z) < W.wlAt(w.pos.x, w.pos.z) - 0.9) return false;      // (swimming, on Moonstep's water, under it)
    if (P.S.hold || P.S.talking || G.ui.building || G.ui.gear.isOpen() || G.lighting || G.left || this.picking) return false;
    if (this.c && this.c.rite && this.c.rite.open) return false;
    if (this.c && this.c.diving && this.c.diving()) return false;
    const card = document.getElementById('lesson'); if (G.lessons && G.lessons.cur && card && !card.classList.contains('gone')) return false;
    if (this.b && this.b.C && this.b.C.list.some(c => c.cursed && c.active && /chase|windup|attack/.test(c.state))) return false;
    return true;
  }
  allowedHere(w) {
    const P = this.p, G = this.g, E = F.encounter.notNear, W = P.world;
    if (P.inRoom || !this.calmGround(w)) return false;
    const d = (x, z) => Math.hypot(w.pos.x - x, w.pos.z - z);
    if (d(W.SPAWN.x, W.SPAWN.z) < E.start) return false;
    if (d(this.hall.x, this.hall.z) < RING.R + E.keep) return false;      // (inside the ring wall the ten wraiths guard)
    for (const o of G.sites) if (d(o.x, o.z) < (o.kind === 'great' ? E.greatAltar : E.campAltar)) return false;
    for (const l of G.places || []) if (!l.room && d(l.x, l.z) < E.landmark) return false;
    return true;
  }
  stopped() { return F.encounter.stopWhen === 'greatLit' && !!(this.g.st.great && this.g.st.great[this.g.land || 'heartisle']) || this.g.left; }
  encounterTick(dt) {
    if (this.off || this.noRandom || this.open || this.stopped()) return;
    const w = this.p.player(), step = (w.speed || 0) * dt; if (step <= 0.01 || !this.allowedHere(w)) return;
    this.E.walked += step;
    if (this.E.calm > 0) { this.E.calm -= step; return; }
    if (Math.random() < 1 - Math.exp(-F.encounter.perMetre * (this.rateK || 1) * step)) this.start('snarls');      // (rateK: tests only)
  }
  pickPack() { let r = Math.random(); for (const [n, p] of F.encounter.packs) { if ((r -= p) < 0) return n; } return 2; }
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
  // ---------------------------------------------------------------- a fight: 'snarls' (o.pack, o.keys), 'wraith' (o.wr), or 'gate' (o.setting)
  async start(kind, o = {}) {
    if (this.open) return false;
    const P = this.p, S = P.S, pl = P.player(), al = P.ally(), G = this.g;
    this.open = true; this.ready = false; this.kind = kind; this.result = null; this.E.n++;
    this.before = { pl: pl.pos.clone(), al: al.pos.clone(), plYaw: pl.yaw, alYaw: al.yaw, camYaw: S.camYaw, camPitch: S.camPitch };
    P.input.x = P.input.y = 0; P.input.jump = false; P.input.keys = {}; stopMove(pl.m); stopMove(al.m);
    S.hold = true; G.ui.prompt('');
    const keys = kind === 'gate' ? null : kind === 'wraith' ? ['wraithHeart'] : o.keys || Array(o.pack || this.pickPack()).fill('snarlHeart');
    this.wr = kind === 'wraith' ? o.wr : null;
    this.E.log.push({ kind, keys, at: [Math.round(pl.pos.x), Math.round(pl.pos.z)], walked: Math.round(this.E.walked), t: S.t, tower: this.wr ? this.wr.k : null });
    this.events.push({ t: S.t, what: 'start', kind, keys, setting: o.setting || null, tower: this.wr ? this.wr.k : null });
    this.gate = kind === 'gate' ? { setting: o.setting || BOSSES.default, i: 0, fights: gateFights(F, o.setting || BOSSES.default) } : null;
    this.setting = this.gate ? this.gate.setting : null;
    this.irisLog = [];
    const line = kind === 'gate' ? SAY.gate : kind === 'wraith' ? 'A Blight Wraith!' : keys.length > 1 ? `${keys.length} snarls!` : 'A snarl!';
    await this.iris(true, line);
    this.hud(false); document.getElementById('spellList')?.remove();
    if (this.gate) await this.stageGate(0);
    else if (kind === 'wraith') { const best = towerStage(P, keys, { x: this.wr.x, z: this.wr.z }, this.hall); await this.stageFight(keys, best, { t0: performance.now(), seed: o.seed }); }
    else {
      const dir0 = V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)); if (dir0.lengthSq() < 1e-4) dir0.set(0, 0, 1); dir0.normalize();
      const avoid = this.b && this.b.C ? this.b.C.list.filter(c => c.cursed).map(c => ({ x: c.x, z: c.z })) : [];
      const t0 = performance.now(), best = chooseStage(P, keys, pl.pos, dir0, avoid);
      await this.stageFight(keys, best, { t0, seed: o.seed });
    }
    this.say(line, 1600);
    if (kind === 'gate') this.emit('gateStart', { kind }); else if (kind === 'wraith') this.emit('wraithStart', { tower: this.wr.k }); else this.emit('fightStart', { kind });
    await this.iris(false); document.getElementById('iris').classList.add('gone');
    return true;
  }
  // the witches put on the stage, the foes made, the rules started
  async stageFight(keys, best, o = {}) {
    const P = this.p, pl = P.player(), al = P.ally(), L = best.L, { c0, dir, perp, foeAt } = L;
    this.hider = this.hider || new Hider(P.world); this.hider.hide(best.hit);
    const put = (w, p) => { w.pos.copy(p); w.vy = 0; w.ground = true; w.soar = false; w.knock = null; w.yaw = Math.atan2(dir.x, dir.z); w.m.root.position.copy(p); w.m.root.rotation.y = w.yaw; w.m.root.visible = true; settle(w); };
    put(pl, L.heroes[0]); put(al, L.heroes[1]);
    this.stage = { c0, dir, perp, foeAt, L, shots: best.shots, blk: best.blk, menuShot: null, room: !!P.inRoom, chose: { moved: +best.moved.toFixed(1), turn: +(best.turn * 180 / Math.PI).toFixed(0), hidden: this.hider.count, landmarks: best.lm, ground: best.ground, tried: best.tried, good: best.good, ms: o.t0 ? Math.round(performance.now() - o.t0) : 0 } };
    if (this.stage.room) for (const k of ['wide']) this.roomClamp(best.shots[k]);
    if (this.stage.room && best.shots.cast) best.shots.cast.forEach(r => r.forEach(s => this.roomClamp(s)));
    const H = [pl, al].map(w => ({ w, kind: w.kind, get light() { return w.light; }, set light(v) { w.light = v; } })), FO = [];
    for (let i = 0; i < keys.length; i++) FO.push(await this.foeModel(keys[i], L.foes[i], i));
    const fight = this.gate ? this.gate.fights[this.gate.i] : { foes: keys, boss: keys[0] === 'wraithHeart' };      // (a tower's wraith: no Run, as a gate boss, its row as it is)
    this.core = new FightCore({ R: this.R, A: this.A, F, st: this.st(), foes: fight.foes, boss: !!fight.boss, setting: fight.setting || null, seed: o.seed, heroes: H, foeObjs: FO, now: () => P.S.t, on: e => this.onEv(e), events: this.events });
    this.seed = this.core.seed; this.heroes = this.core.heroes; this.foes = this.core.foes; this.anims = [];
    for (const u of this.foes) u.target = { alive: () => u.hp > 0, point: () => this.aimAt(u), radius: u.key === 'coldHeart' ? 3 : u.key === 'wraithHeart' ? 2.2 : 0.8, unit: u };
    this.camFocus = null; this.snapCam = true;
    this.ready = true; this.paint(true); document.getElementById('fight').classList.remove('gone');
  }
  // where a bolt flies to: the snarl's knot, the wraith's middle, the Cold Heart's part in front
  aimAt(u) {
    if (u.key === 'coldHeart' && u.model) {
      const C = this.core, p = C && C.part(u), m = u.model, q = V3();
      if (p && p.id === 'heart' && m.parts.heart) return m.parts.heart.getWorldPosition(q);
      if (p && p.id === 'spokes' && m.parts.heart) return m.parts.heart.getWorldPosition(q).lerp(u.pos.clone().add(V3(0, 5, 0)), 0.5);
      return u.pos.clone().add(V3(0, 3.5, 0)).addScaledVector(this.stage.dir, -3.2);      // (the coils, low on the root, on their side)
    }
    return u.pos.clone().add(V3(0, u.key === 'wraithHeart' ? 5 : F.snarl.size * 0.8 + F.snarl.lift, 0));
  }
  // one foe's look
  async foeModel(key, at, i) {
    const P = this.p, pos = at.clone();
    if (key === 'coldHeart') {
      const m = this.heart, room = P.marks.room; pos.set(room.centre.x, room.floorY, room.centre.z);
      m.setLook(true); m.play('idle'); for (const k of ['coils', 'spokes', 'heart', 'jaws']) if (m.parts[k]) m.parts[k].visible = true;
      return { obj: m.root, model: m, pos, heart: true };
    }
    if (key === 'wraithHeart') {
      const wr = this.wr; if (!wr.m) this.placeWraith(wr); wr.m.root.visible = true;
      return { obj: wr.m.root, wr, pos: V3(wr.x, P.world.h(wr.x, wr.z), wr.z) };
    }
    const TH = F.snarl.thing, thing = candleGroup('drip-candle-1', { k: 1, lit: TH.lit }) || new THREE.Group(); thing.scale.setScalar(TH.tall / 0.242); thing.position.y = TH.base;      // (his candle is 24.2 cm: held big, its flame out of the top of the knot)
    const s = makeSnarl({ size: F.snarl.size, seed: 7 + i * 5 + this.E.n, thing });
    s.root.position.copy(pos); P.scene.add(s.root); s.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
    return { obj: s.root, snarl: s, thing, pos, made: true };
  }
  // the last gate: one fight, the Cold Heart, in the room under the keep (heart_fights.json gate, roomStage)
  async stageGate(i) {
    const P = this.p, g = this.gate; g.i = i;
    const keys = g.fights[i].foes, room = P.marks.room, best = roomStage(P, keys, room.centre, room.foot);
    await this.stageFight(keys, best, { t0: performance.now() });
    this.events.push({ t: P.S.t, what: 'gateStage', i, key: keys[0], setting: g.setting });
    this.say(SAY.coils, 3600); this.emit('coldHeartStage');
  }
  clearFoes() { for (const u of this.foes || []) if (u.made) this.p.scene.remove(u.obj); for (const u of this.foes || []) if (u.thing && u.dropped) this.p.scene.remove(u.thing); }
  // ---------------------------------------------------------------- the rules' state, seen through the page
  get act() { return this.core ? this.core.act : null; } set act(v) { if (this.core) this.core.act = v; }
  get menuFor() { return this.core ? this.core.menuFor : null; } set menuFor(v) { if (this.core) this.core.menuFor = v; }
  get over() { return this.core ? this.core.over : null; } set over(v) { if (this.core) this.core.over = v; }
  check() { if (this.core) this.core.check(); }
  hurtFoe(u, dmg, by, how = 'spell') { if (this.core) this.core.hurtFoe(u, dmg, by && by.kind ? by : null, how); }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    CLOCK.value += dt;
    if (!this.open) { this.worldWraiths(dt); this.worldRoom(dt); this.encounterTick(dt); if (this.ending) this.ending(dt); return; }
    const P = this.p; if (!this.ready) return;
    this.bolts.update(dt, () => this.foes.filter(u => u.hp > 0).map(u => u.target), () => { }, (x, z) => Math.max(P.world.h(x, z), P.world.wlAt(x, z)));      // (the bolts are only drawn: the rules land each hit)
    for (const u of this.foes) this.poseFoe(u, dt);
    for (const a of this.anims.slice()) { a.t += dt; a.step(a.t); if (a.t >= a.len) { this.anims.splice(this.anims.indexOf(a), 1); if (a.end) a.end(); } }
    this.camera(dt);
    this.core.update(dt);
    this.paint();
  }
  // ---------------------------------------------------------------- the last gate: how hard? (Christopher, Dec 11; boss_rules.js)
  beatenEarlier() {      // (the settings earlier gate bosses were beaten at: the journey's; ?bossBeaten=hard,medium pretends, for tests)
    const t = QS.get('bossBeaten'); if (t) return t.split(',').filter(Boolean);
    return this.g.beatenEarlier ? this.g.beatenEarlier() : [];
  }
  // at the stair's head (heart_growth.js: "Go down the stair" once the ten towers burn): the card, then down to the fight
  async meetGate() {
    if (this.open || this.picking) return false;
    const sw = QS.get('boss'), s = sw && BOSSES.settings.includes(sw) ? sw : await this.pickBoss('coldHeart');
    if (!s) { this.g.say('Not yet. The Cold Heart waits under the keep.', 2600); return false; }
    if (this.p.goRoom) await this.p.goRoom(true);
    return this.start('gate', { setting: s });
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
    el.innerHTML = `<h3>How hard?</h3><div class="who">The last gate · the Gnaw's Cold Heart, under the keep</div>` + ch.map((c, i) => `<button data-b="${c.id}" ${c.ok ? '' : 'disabled'} class="${c.id === def ? 'def' : ''}">${c.name}${P.touch ? '' : `<span class="k">${i + 1}</span>`}<small>${c.ok ? c.line : c.why}</small></button>`).join('') + `<button data-b="" class="not">Not yet<small>stay in the great hall</small></button>`;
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
        if (a && a.kind !== 'spell' && a.kind !== 'great' && a.kind !== 'blade') {      // a heal, a guard, Mirage: her ring
          const w = hero.w; this.camFocus = { w, t: 0, len: T.other, wide: true }; playMove(w.m, e.who === 'io' ? 'e_throw' : 'taunt_heal');
          P.parts.ring(w.pos.clone().add(V3(0, 0.4, 0)), a.kind === 'heal' ? COL.heal : [0.55, 1.0, 0.45], 90, 0.5, 14, 0.6, 0.9);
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
          if (t < T.greatAt && Math.random() < 0.6) P.parts.emit(p.x + (Math.random() - 0.5) * 3, p.y + 8 - t * 4, p.z + (Math.random() - 0.5) * 3, 0, -6, 0, e.who === 'io' ? COL.io : COL.kore, 0.7, 1.2, 0.5);
          if (!fell && t >= T.greatAt) { fell = true; P.parts.burst(p, e.who === 'io' ? COL.ioB : COL.koreB, 220, 12, 0.7, 1.6, 2); P.parts.ring(p, COL.free, 120, 1, 14, 0.6, 1.2); } });
        this.emit('fightGreat', { id: e.id }); break; }
      case 'blade': {
        const w = hero.w, from = w.pos.clone(), to = foe.pos.clone().addScaledVector(this.stage.dir, foe.key === 'coldHeart' ? -5 : foe.key === 'wraithHeart' ? -2.2 : -1.4); to.y = Math.max(P.world.h(to.x, to.z), from.y);
        this.face(w, foe.pos); this.camFocus = { w, t: 0, len: T.blade, foe, wide: true }; let struck = false;
        this.anim(T.blade, t => { const k = t < 0.35 ? t / 0.35 : t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.4); w.pos.lerpVectors(from, to, k); w.m.root.position.copy(w.pos);
          if (!struck && t >= T.bladeHit) { struck = true; playMove(w.m, e.who === 'io' ? 'sickle' : 'gilded_rebuke'); P.parts.burst(foe.target.point(), e.who === 'io' ? COL.ioB : COL.kore, 30, 5, 0.4, 0.6); } },
          () => { w.pos.copy(from); w.m.root.position.copy(from); this.face(w, foe.pos); });
        break; }
      case 'miss': this.num(foe.target.point(), 'miss', '#cdbbe0'); break;
      case 'hit': foe.hitT = 0.25; if (foe.heart) this.play(foe, 'flinch'); if (foe.wr) foe.wr.cast = 0.6; this.num(foe.target.point(), Math.round(e.dmg), e.glance ? '#cdbbe0' : '#ffe0a0');
        if (e.part && e.glance && !foe.hinted) { foe.hinted = true; const p = C.part(foe); if (p) this.say(`Its ${p.name} takes ${TAKES[p.how] || p.how}`, 2000); } break;
      case 'unweave': this.num(foe.target.point(), Math.round(e.dmg || 0), '#ffe0a0'); break;
      case 'part': { foe.hitT = 0.4; P.parts.ring(foe.target.point(), COL.free, 120, 1, 14, 0.6, 1.2); foe.hinted = false;
        const was = (foe.parts || []).find(p => p.hp <= 0 && !p.shown); if (was && foe.model && foe.model.cut) { was.shown = true; foe.model.cut(was.id); }
        this.say(SAY[e.next] || `Now its ${e.name}: ${TAKES[e.how] || e.how}`, 3200); this.emit('coldHeartPart', { part: e.next }); break; }
      case 'cut': {
        foe.cutT = 0; P.parts.burst(foe.target.point(), COL.free, foe.heart ? 260 : foe.wr ? 120 : 60, foe.heart ? 14 : 6, 0.6, foe.heart ? 2.4 : 1.2, 2);
        for (let k = 0; k < (e.times || 1); k++) G.deed(e.deed, foe.name);
        if (foe.heart) this.say(`The Gnaw's Cold Heart is cut loose. +${e.xp} XP`, 3200);
        else if (foe.wr) this.say(`The Blight Wraith is cut loose. +${e.xp} XP`, 2600);
        else this.say(`Its candle drops, ordinary again. +${e.xp} XP`, 2200);
        this.emit('cutLoose', { key: foe.key }); break; }
      case 'heal': this.heroes.forEach((u, i) => { if (!u.down && e.got[i] > 0) this.num(u.w.pos.clone().add(V3(0, 2.2, 0)), '+' + Math.round(e.got[i]), '#c8ffc0'); }); break;
      case 'cradle': this.say(`Bramble Cradle: ${Math.round(e.k * 100)}% of a blow comes back as thorns`, 2000); break;
      case 'mirage': this.say('Mirage: the next blow at Kore will miss', 1800); break;
      case 'nothing': this.say(`${this.R.D.abilities[e.id].name}`, 1400); break;
      case 'fled': this.say('You slip away.', 1400); break;
      case 'noWayOut': this.say('No way out!', 1400); break;
      case 'frayed': this.say('A thread frays: snap it with Blade!', 2000); break;
      case 'snap': this.say('The thread snaps!', 1600); this.emit('wraithThread'); break;
      case 'pull': {      // the Cold Heart Constricts: the coils draw in round the root and both witches' bars empty
        const u = foe; this.play(u, 'constrict'); this.camFocus = { wide: true, t: 0, len: T.pull }; this.say(SAY.constrict, 2000);
        const starts = this.heroes.map(h => h.w.pos.clone());
        this.anim(T.pull, t => { const k = Math.sin(Math.min(1, t / T.pull) * Math.PI) * 0.9; this.heroes.forEach((h, i) => { if (h.down) return; const d = u.pos.clone().sub(starts[i]).setY(0).normalize(); h.w.pos.copy(starts[i]).addScaledVector(d, k); h.w.m.root.position.copy(h.w.pos); }); if (Math.random() < 0.7) { const an = Math.random() * 6.28, r = 3 + Math.random() * 8; P.parts.emit(u.pos.x + Math.cos(an) * r, u.pos.y + 0.3 + Math.random() * 6, u.pos.z + Math.sin(an) * r, -Math.cos(an) * 6, 0.2, -Math.sin(an) * 6, COL.curseB, 0.6, 1.0, 0.5); } },
          () => this.heroes.forEach((h, i) => { h.w.pos.copy(starts[i]); h.w.m.root.position.copy(starts[i]); }));
        this.emit('coldHeartConstrict'); break; }
      case 'foeAct': {
        const u = foe, T2 = T.foe; this.camFocus = { wide: true, t: 0, len: T2 + 0.4 };
        if (u.heart) {      // a coil lashes at one witch, or it gnaws the root (a sweep on both)
          this.play(u, e.sweep ? 'gnaw' : 'attack');
          let rung = false; this.anim(T2, t => { if (!rung && t >= T.foeAt) { rung = true;
            if (e.sweep) P.parts.ring(this.stage.c0.clone().add(V3(0, 0.3, 0)), [1.0, 0.55, 0.25], 120, 0.5, 12, 0.5, 1.0);
            else for (const k of e.targets) { const h = this.heroes.find(x => x.kind === k); if (h) this.bolts.fire({ pos: u.target.point(), dir: h.w.pos.clone().add(V3(0, 1, 0)).sub(u.target.point()).normalize(), speed: 30, turn: 4, color: [0.75, 0.82, 1.0], color2: COL.curseB, life: 0.8, radius: 0.8 }); } } });
        } else if (u.wr) {      // the wraith's lash, or its sweep (Home Isle's)
          if (e.sweep) u.wr.slamUp = 1; else u.wr.cast = 1;
          let rung = false; this.anim(T2, t => { if (!rung && t >= T.foeAt) { rung = true; if (e.sweep) P.parts.ring(this.stage.c0.clone().add(V3(0, 0.3, 0)), COL.curseB, 120, 0.5, 12, 0.5, 1.0);
            else for (const k of e.targets) { const h = this.heroes.find(x => x.kind === k); if (h) this.bolts.fire({ pos: u.target.point(), dir: h.w.pos.clone().add(V3(0, 1, 0)).sub(u.target.point()).normalize(), speed: 30, turn: 4, color: COL.curse, color2: COL.curseB, life: 0.8, radius: 0.8 }); } } });
        } else {      // a snarl's lunge
          const h = this.heroes.find(x => x.kind === e.targets[0]) || this.heroes[0], from = u.pos.clone(), to = h.w.pos.clone().lerp(from, 0.3), L = T.foeAt;
          this.anim(T2, t => { const k = t < L ? t / L : Math.max(0, 1 - (t - L) / (T2 - L)); u.pos.lerpVectors(from, to, k); }, () => { u.pos.copy(from); });
        }
        break; }
      case 'hurt': { const w = hero.w; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, foe && (foe.heart || foe.wr) ? 40 : 20, 6, 0.5, 0.8);
        this.num(w.pos.clone().add(V3(0, 2.2, 0)), Math.round(e.pct), '#ff9ad8'); if (this.h.hurtFlash && w === P.player()) this.h.hurtFlash(); break; }
      case 'dodged': this.num(hero.w.pos.clone().add(V3(0, 2.2, 0)), 'miss', '#cdbbe0'); break;
      case 'thorns': P.parts.burst(foe.target.point(), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); break;
      case 'down': { const w = hero.w; w.m.root.visible = false; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 40, 4, 0.4, 0.8); this.say(`${NAME[e.who]} is overwhelmed`, 1600); break; }
      case 'won': this.say(this.gate ? 'The Cold Heart lets go of the root.' : this.wr ? 'The Blight Wraith is cut loose.' : this.foes.length > 1 ? 'The snarls are cut loose.' : 'The snarl is cut loose.', 2400); break;
      case 'lost': this.say('Overwhelmed…', 1800); break;
      case 'mend': this.say(e.part ? 'It mends its threads!' : 'The frayed thread mends!', 1800); break;
      case 'retort': this.say('It lashes back!', 1400); break;
      case 'over': this.finish(e.result); break;
    }
  }
  // ---------------------------------------------------------------- her turn: the menu (every spell she has; a great ritual only at the Cold Heart)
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
    const P = this.p, S = P.S, G = this.g, B = this.before, gate = this.gate, wr = this.wr;
    this.result = result; this.events.push({ t: S.t, what: 'end', result, gate: gate ? gate.i : null, tower: wr ? wr.k : null }); this.E.log[this.E.log.length - 1].result = result;
    if (gate && result === 'won') await this.theEnd();      // the lore's end, played before the night closes
    await this.iris(true, '');
    document.getElementById('fight').classList.add('gone'); this.el.menu.classList.add('gone');
    this.clearFoes();
    if (this.hider) this.hider.restore();
    if (gate && result === 'won') {
      G.coldHeartCut = true; G.bosses = { ...(G.bosses || {}), coldHeart: gate.setting };      // (the setting it was beaten at: the journey's record, Journey.beat in carriedOut)
      if (this.heart) { this.heart.setLook(false); this.heart.root.rotation.y = this.heart.root.rotation.y; }
      this.emit('coldHeartCut', { setting: gate.setting });
    } else if (gate && result === 'lost') this.emit('gateLost');
    if (wr && result === 'won') { wr.state = 'cut'; this.cutK.add(wr.k); if (wr.m) wr.m.root.visible = false; this.emit('wraithCut', { tower: wr.k }); }
    else if (wr) { wr.state = 'spent'; if (result === 'lost') this.emit('wraithLost'); }
    const pl = P.player(), al = P.ally();
    for (const [w, p, y] of [[pl, B.pl, B.plYaw], [al, B.al, B.alYaw]]) { w.pos.copy(p); w.yaw = y; w.vy = 0; w.ground = true; w.m.root.visible = true; w.m.root.rotation.y = y; if (w.light <= 0) w.light = 1; w.faint = 0; settle(w); }
    S.camYaw = B.camYaw; S.camPitch = B.camPitch; S.freeCam = null; S.snap = true; S.hold = false;
    this.hud(true); this.open = false; this.ready = false; this.E.calm = F.encounter.calm; this.foes = []; this.heroes = []; this.gate = null; this.wr = null;
    if (result === 'lost' && gate) {      // the last gate lost: they wake in the great hall, at the stair's head, their light full
      for (const w of [pl, al]) { w.light = 100; w.faint = 0; }
      if (this.heart) this.heart.play('gnaw');
      if (P.goRoom) await P.goRoom(false);
      G.say(SAY.gateLost, 3600);
    } else if (result === 'lost') { for (const w of [pl, al]) w.light = 0; if (this.b && this.b.C) this.b.wake(); else wakeAt(P, G); }
    else G.say(result === 'won' ? (gate ? SAY.afterWin : wr ? SAY.wraithCut : 'The Gnaw here is cut loose. The island is quiet a while.') : 'You slip away. The island is quiet a while.', gate && result === 'won' ? 5200 : 3000);
    if (result === 'won' || result === 'lost') G.save('fight');
    this.emit('fightEnd', { result, gate: !!gate, tower: wr ? wr.k : null });
    await this.iris(false); document.getElementById('iris').classList.add('gone');
  }
  // the lore's end (5-encounters.md; the catalog: "At the end Kore cuts the last thread; it pulls itself through a door of
  // threads, she steps through after it, shuts it from the far side, and walks back out laughing. Cut loose, the root's
  // fire blazes up gold."): the model's own 'door' (6 s: it ends cut loose, gnaw.js), the lines over it, the camera wide. Kore is
  // hidden while she is "through the door" and stands again at the end; nothing shows a face.
  async theEnd() {
    const m = this.heart, P = this.p, kore = this.heroes.find(h => h.kind === 'kore'), lines = SAY.end, ms = this.fast ? 5 : 1;
    const line = (i, t) => { this.say(lines[i], t); this.events.push({ t: P.S.t, what: 'endLine', line: lines[i] }); };
    this.el.menu.classList.add('gone'); this.camFocus = { wide: true, t: 0, len: 99 };
    line(0, 2400 * ms); this.emit('theEnd');
    if (m) { m.setLook(true); for (const k of ['coils', 'spokes', 'heart', 'jaws']) if (m.parts[k]) m.parts[k].visible = true; m.play('door'); }
    await wait(1600 * ms);
    line(1, 2400 * ms); await wait(2000 * ms);
    if (kore) kore.w.m.root.visible = false;
    line(2, 2600 * ms); await wait(2600 * ms);
    if (kore) { kore.w.m.root.visible = true; playMove(kore.w.m, 'taunt_heal'); }
    line(3, 2600 * ms); await wait(2200 * ms);
    line(4, 2600 * ms); await wait(2000 * ms);
  }
  // ---------------------------------------------------------------- the foes' looks
  poseFoe(u, dt) {
    u.hitT = (u.hitT || 0) - dt;
    if (u.heart) {
      const m = u.model; m.update(dt);
      if (m.move === 'idle' && u.hp > 0 && Math.random() < dt * 0.15) m.play('gnaw');      // (between its turns it gnaws at the root)
      return;
    }
    if (u.wr) { this.poseWraith(u.wr, dt, u.hp <= 0 ? (u.cutT = (u.cutT || 0) + dt) : null, this.stage.c0); return; }
    if (u.snarl) {
      let alive = 1; if (u.hp <= 0) { u.cutT = (u.cutT || 0) + dt; alive = Math.max(0, 1 - u.cutT / 1.2);
        if (u.thing && u.cutT > 0.2 && u.thing.parent !== this.p.scene) { const wp = u.thing.getWorldPosition(V3()); u.snarl.body.remove(u.thing); this.p.scene.add(u.thing); u.thing.position.set(wp.x, this.p.world.h(wp.x, wp.z) + 0.02, wp.z); u.thing.rotation.set(Math.PI / 2 * 0.95, 0, 0.3); u.dropped = true; } }
      u.snarl.update(dt, alive); u.obj.position.copy(u.pos); u.obj.position.y += F.snarl.lift; if (u.hitT > 0) u.snarl.body.scale.multiplyScalar(0.92);
      u.obj.rotation.y = Math.atan2(this.stage.c0.x - u.pos.x, this.stage.c0.z - u.pos.z);
      if (alive <= 0) u.obj.visible = false;
    }
  }
  // ---------------------------------------------------------------- the camera (isle_fight.js); in the room it stays inside
  roomClamp(s) {
    const Rm = this.p.marks.room, c = Rm.centre, dx = s.pos.x - c.x, dz = s.pos.z - c.z, d = Math.hypot(dx, dz), r = (Rm.r + 0.6) * 0.92 - 0.5;      // (inside the wall's roughened stone: heart_play.js roomInner)
    if (d > r) { s.pos.x = c.x + dx / d * r; s.pos.z = c.z + dz / d * r; }
    s.pos.y = Math.min(s.pos.y, Rm.top - 0.6); s.pos.y = Math.max(s.pos.y, Rm.floorY + 3.2);
    if (s.look) s.look.y = Math.max(s.look.y, Rm.floorY + 2.4);      // (wave 2, Laptop: a wide shot pulled in from outside the wall kept a look point under the floor, and saw only the floor)
    return s;
  }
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
    const s = fitShot(P.camera, P.world, [...L.hp.flat(), ...L.fp.flat()], L.dir, L.big ? F.stage.pitchBig : F.stage.pitchWide, box);
    if (st.room) return this.roomClamp(s);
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
    this.el.foes.innerHTML = this.foes.map(u => { const p = C.part(u); return `<div class="ff-foe${u.hp <= 0 ? ' down' : ''}">${u.name}${p ? `<small>its ${p.name} · takes ${TAKES[p.how] || p.how}</small>` : u.frayed ? '<small>a thread frayed · Blade</small>' : ''}<i><b style="width:${Math.round((p ? p.hp / p.max : u.hp / u.max) * 100)}%"></b></i></div>`; }).join('');
    this.el.gate.textContent = this.gate ? `The last gate · ${BOSSES.names[this.gate.setting] || this.gate.setting}` : this.wr ? 'A tower\'s guard' : '';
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
    const C = this.core, m = this.heart;
    return { open: this.open, kind: this.kind, setting: this.setting, gate: this.gate ? { i: this.gate.i, setting: this.gate.setting } : null, tower: this.wr ? this.wr.k : null,
      foes: (this.foes || []).map(u => ({ key: u.key, name: u.name, hp: Math.round(u.hp), max: u.max, part: C && C.part(u) ? C.part(u).id : null, frayed: !!u.frayed })),
      heroes: (this.heroes || []).map(h => ({ kind: h.kind, light: Math.round(h.w.light), gauge: +h.gauge.toFixed(2), down: h.down })), menu: this.menuFor ? this.menuFor.kind : null, result: this.result,
      E: { calm: Math.round(this.E.calm), walked: Math.round(this.E.walked), n: this.E.n, log: this.E.log },
      wraiths: this.wraiths.map(w => ({ k: w.k, state: w.state, built: !!w.m, x: Math.round(w.x), z: Math.round(w.z) })), cutK: this.wraithsCut(), ready: this.gateReady(),
      heart: m ? { move: m.move, cursed: m.cursed } : null, cut: !!this.g.coldHeartCut, stage: this.stage ? this.stage.chose : null };
  }
}
