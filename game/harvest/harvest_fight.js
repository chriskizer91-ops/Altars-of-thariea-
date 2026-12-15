// Harvest Downs, step 4 (Dec 14, 2026, wave 2): staged fights, the scarecrows in the fields, and the Gleaner. Made from
// Mirrormere's mere_fight.js (itself Home Isle's isle_fight.js: staging inside this page with the full-size witches, the
// night closing in and opening again, the turn rule, the menu of every spell she has, the camera fitted to the phone
// screen, the boss picker); Mirrormere's file is not changed. What is Harvest Downs' own:
//   - the rules: fight_core.js (Mirrormere's, with Jester's Luck and Second Wind read in a fight; every number in
//     harvest_fights.json), shared with the virtual play testers (tests/harvest/playtest.mjs)
//   - the foes (Eleven Altars' creatures session's own Harvest Downs Gnaw, its creatures2 models, not changed):
//       snarls        a knot of threads round a rusted sickle or a weathervane's cockerel ('snarls_harvest'), met at random
//       scarecrows    husks on three legs of thread ('scarecrow'), standing in the fields. The lore: "It moves only when not
//                     watched; look at it and it stands still on its pole." Out of the camera's view and near a witch, one
//                     creeps toward her; seen, it stands still. One that reaches her is met in a staged fight.
//       the Gleaner   every scarecrow in the vale lashed into a giant ('gleaner'), standing in the uncut field
//   - the gate (a PROPOSAL, as Mirrormere's Gate 1): when the witches, at level 12, come within 40 m of the uncut field's
//     middle, the Gleaner turns to them; one card, Easy / Medium / Hard / Crazy (no harder than the lowest setting an
//     earlier gate boss was beaten at: boss_rules.js, the journey's ceiling), then one staged fight in the uncut field, the
//     Gleaner cut loose in three parts (its threads with blades, its heart with spells, its husk with a great ritual).
//     Won: it falls into the stubble and the great altar may be lit (harvest_growth.js greatState).
//   - after the great altar is lit the curse over the downs lets go: no more fights, and the scarecrows fall.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { make as makeCreature, CLOCK } from 'ea/creatures2/index.js';
import { fieldsOf } from 'ea/kits/farm/fields.js';
// a Gnaw cut loose keeps its fallen pose (its cutloose stops just before it would stand again) and loses its Gnaw look
const clean = m => { try { m.setLook(false, true); } catch (_) { } };
import { playMove, stopMove } from '../shared/coven_chars.js';
import { BOSSES, bossChoices } from '../shared/boss_rules.js';
import F from './harvest_fights.json';
import { chooseStage, gateStage, inTheWay, fitShot, Hider } from './harvest_stage.js';
import { wakeAt } from './harvest_beasts.js';
import { FightCore, gateFights } from './fight_core.js';
const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAME = { io: 'Io', kore: 'Kore' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const MODEL = { snarlHarvest: 'snarls_harvest', scarecrow: 'scarecrow', gleaner: 'gleaner' };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// the lines: Eleven Altars' creatures catalog words for these Gnaw (creatures2/catalog.js, Harvest Downs), said plainly
const SAY = {
  gleanerNear: 'In the uncut field stands a giant of scarecrows, a blade of sickles at its side. The Gleaner. It does not stir yet.',
  gleanerWaits: 'The Gleaner stands in the uncut field. At level 12 it will turn to face you.',
  gleanerTurns: 'The Gleaner turns. The windmill sails on its back begin to creak round.',
  gleanerCut: 'The Gleaner is cut loose. The scarecrows tumble into the stubble and the sails stop.',
  scarecrowNear: 'A scarecrow in the field. Was it standing there before?',
  threads: 'Threads hold the scarecrows together. Cut them with your blades.',
  heart: 'The threads are cut. Now unweave its heart with your spells.',
  husk: 'Its heart is bare. Only a great ritual banishes the husk now.',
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

// where the scarecrows stand: each in a different field, fieldIn metres in from its edge, apart metres apart, notNear
// metres from where the witches come in, the great altar and the uncut field (no page needed: tests call it)
export function scarecrowSpots(W, phone) {
  const P = W.places, Fd = fieldsOf(W), S = F.scarecrows, H = W.HALF, r = rng(1207), out = [], fields = new Set();
  const keep = [P.start, P.great, P.uncut, P.mare].filter(Boolean), camps = (W.camps && W.camps.spots) || [];
  const cells = [];
  for (let z = -H + 12; z < H; z += 24) for (let x = -H + 12; x < H; x += 24) cells.push({ x: x + (r() - 0.5) * 12, z: z + (r() - 0.5) * 12, k: r() });
  cells.sort((a, b) => a.k - b.k);
  for (const c of cells) {
    if (out.length >= (phone ? S.countPhone : S.count)) break;
    if (W.wallDist(c.x, c.z) < 90 || W.h(c.x, c.z) < W.wlAt(c.x, c.z) + 0.3) continue;
    const f = Fd.at(c.x, c.z); if (f.edge < S.fieldIn || f.crop === 'fallow' || fields.has(f.id)) continue;
    if (P.uncut && P.uncut.inField(c.x, c.z)) continue;
    if (keep.some(k => Math.hypot(c.x - k.x, c.z - k.z) < S.notNear) || camps.some(k => Math.hypot(c.x - k.x, c.z - k.z) < 30) || (P.farms || []).some(t => Math.hypot(c.x - t.x, c.z - t.z) < t.r + 15)) continue;
    if (out.some(o => Math.hypot(o.x - c.x, o.z - c.z) < S.apart)) continue;
    fields.add(f.id); out.push({ x: c.x, z: c.z, field: f.id, crop: f.crop });
  }
  return out;
}

export class HarvestFight {
  // page: the play page's things; growth, cast, beasts: HarvestGrowth, HarvestCast and HarvestBeasts (beasts may be null)
  // o.make: a stand-in for the creature models (node checks only)
  constructor(page, growth, cast, beasts, hooks = {}, o = {}) {
    this.p = page; this.g = growth; this.c = cast; this.b = beasts; this.h = hooks; this.R = growth.R; this.A = growth.A;
    this.make = o.make || makeCreature;
    this.bolts = new Bolts(page.parts); this.events = []; this.open = false; this.scarecrows = [];
    this.E = { calm: F.encounter.calm0, walked: 0, n: 0, log: [] };
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    this.ui();
  }
  st() { return this.g.st; }
  emit(n, d) { this.g.ev(n, d); }
  // ---------------------------------------------------------------- the Gleaner in the uncut field, the scarecrows in theirs
  async load() {
    const P = this.p, G = this.g, W = P.world, PL = W.places, GS = F.gateStage;
    if (PL.uncut && PL.great) {
      const mid = { x: PL.uncut.x, z: PL.uncut.z }, out = V3(PL.great.x - mid.x, 0, PL.great.z - mid.z); if (out.lengthSq() < 1e-4) out.set(0, 0, 1); out.normalize();
      this.uncut = mid; this.toward = { x: PL.great.x, z: PL.great.z };
      const at = { x: mid.x + out.x * (GS.fromMiddle - GS.ahead), z: mid.z + out.z * (GS.fromMiddle - GS.ahead) };      // (where it stands in its fight: no jump when the fight starts)
      this.gl = { x: at.x, z: at.z, yaw: Math.atan2(out.x, out.z), model: null, hold: null, fallen: !!G.gleanerBeaten, t: 0 };
      if (!G.gleanerBeaten) await this.makeGleaner();
    }
    const spots = scarecrowSpots(W, P.preset === 'phone'), down = new Set((G.told && G.told.scDown) || []);
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i], sc = { i, x: s.x, z: s.z, home: { x: s.x, z: s.z }, yaw: Math.random() * 6.28, move: null, down: down.has(i), field: s.field, crop: s.crop, model: null, hold: null };
      this.scarecrows.push(sc);
      if (!sc.down && !this.stopped()) await this.makeScarecrow(sc);
    }
  }
  async makeGleaner() {
    const P = this.p, g = this.gl, m = await this.make(MODEL.gleaner), hold = new THREE.Group();
    hold.add(m.root); hold.position.set(g.x, P.world.h(g.x, g.z), g.z); hold.rotation.y = g.yaw; P.scene.add(hold);
    hold.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); m.play('idle'); g.model = m; g.hold = hold;
  }
  async makeScarecrow(sc) {
    const P = this.p, m = await this.make(MODEL.scarecrow), hold = new THREE.Group();
    hold.add(m.root); hold.position.set(sc.x, P.world.h(sc.x, sc.z), sc.z); hold.rotation.y = sc.yaw; P.scene.add(hold);
    hold.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); sc.model = m; sc.hold = hold; this.pose(sc, 'still');
  }
  pose(sc, move) { if (sc.move === move || !sc.model) return; sc.move = move; try { sc.model.play(move); } catch (_) { } }
  // the Gleaner beaten (or, for testing, as if: harvest_growth.js quickLevel): it lies in the stubble
  gleanerGone() { const g = this.gl; if (!g) return; g.fallen = true; if (g.model) { try { g.model.play('cutloose'); } catch (_) { } g.t = 0; } }
  seen(x, y, z, r) {
    const P = this.p; this.pm.multiplyMatrices(P.camera.projectionMatrix, P.camera.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm);
    this.sph.center.set(x, y, z); this.sph.radius = r; return this.frustum.intersectsSphere(this.sph);
  }
  worldGleaner(dt) {
    const g = this.gl; if (!g || !g.model) return;
    const P = this.p, G = this.g, pl = P.player(), GS = F.gateStage, d = Math.hypot(pl.pos.x - this.uncut.x, pl.pos.z - this.uncut.z);
    if (g.fallen) { if (g.t < 3.3) { g.t += dt; g.model.update(dt); if (g.t >= 3.3) clean(g.model); } return; }      // (its cutloose plays once, then it lies still, its Gnaw look gone)
    if (d < 260) g.model.update(dt);
    if (d < 90 && !G.told.gleanerNear) { G.told.gleanerNear = 1; G.say(SAY.gleanerNear, 4200); this.emit('gleanerNear'); }
    if (this.spent && d > GS.rise + GS.away) this.spent = false;
    if (d < GS.rise && G.st.level < GS.level && !G.told.gleanerWaits) { G.told.gleanerWaits = 1; G.say(SAY.gleanerWaits, 3600); this.emit('gleanerWaits'); }
    const ready = !G.gleanerBeaten && G.st.level >= GS.level && !this.spent && !this.off && !this.open && !this.picking && !P.S.hold && !G.left && !this.stopped();
    if (ready && d < GS.rise && this.calmGround(pl, true)) { g.hold.rotation.y = Math.atan2(pl.pos.x - g.x, pl.pos.z - g.z); G.say(SAY.gleanerTurns, 3000); this.emit('gleanerTurns'); this.meetGate(); }
  }
  // the scarecrows: one creeps toward a witch while she is near and it is not in the camera's view; seen, it stands still
  worldScarecrows(dt) {
    const P = this.p, G = this.g, W = P.world, pl = P.player(), S = F.scarecrows, stop = this.stopped();
    for (const sc of this.scarecrows) {
      if (!sc.model) continue;
      if (sc.down) { if (sc.downT < 3.3) { sc.downT += dt; sc.model.update(dt); if (sc.downT >= 3.3) clean(sc.model); } continue; }
      if (stop) { this.fall(sc); continue; }
      const d = Math.hypot(pl.pos.x - sc.x, pl.pos.z - sc.z); if (d > 220) continue;
      const y = W.h(sc.x, sc.z), seen = this.seen(sc.x, y + 1.3, sc.z, 1.4);
      if (d < 60 && !G.told.scarecrowNear && seen) { G.told.scarecrowNear = 1; G.say(SAY.scarecrowNear, 3000); this.emit('scarecrowNear'); }
      const can = d < S.watch && !seen && !this.open && !this.picking && this.calmGround(pl, true) && (sc.coolT = (sc.coolT || 0) - dt) <= 0;
      if (can) {
        const dx = pl.pos.x - sc.x, dz = pl.pos.z - sc.z, l = Math.hypot(dx, dz) || 1, nx = sc.x + dx / l * S.creep * dt, nz = sc.z + dz / l * S.creep * dt;
        if (W.wallDist(nx, nz) > 70 && W.h(nx, nz) > W.wlAt(nx, nz) + 0.2) { const p = { x: nx, z: nz }; if (W.collide) W.collide(p, 0.5); sc.x = p.x; sc.z = p.z; }
        sc.yaw = Math.atan2(dx, dz); this.pose(sc, 'walk'); sc.crept = (sc.crept || 0) + S.creep * dt;
      } else this.pose(sc, seen || d < S.watch ? 'still' : 'idle');
      sc.hold.position.set(sc.x, W.h(sc.x, sc.z), sc.z); sc.hold.rotation.y = sc.yaw;
      sc.model.update(dt);
      if (d < S.meet && !this.open && !this.picking && this.calmGround(pl)) { this.events.push({ t: P.S.t, what: 'scarecrowMet', i: sc.i, crept: Math.round(sc.crept || 0) }); this.start('scarecrow', { keys: ['scarecrow'], sc }); }
    }
  }
  fall(sc) { if (sc.down) return; sc.down = true; sc.downT = 0; this.pose(sc, 'cutloose'); this.g.told.scDown = this.scarecrows.filter(s => s.down).map(s => s.i); }
  // ---------------------------------------------------------------- random encounters (harvest_fights.json encounter: snarls)
  calmGround(w, quiet) {
    const P = this.p, G = this.g, W = P.world;
    if (!w.ground || w.soar || w.faint > 0) return false;
    if (W.h(w.pos.x, w.pos.z) < W.wlAt(w.pos.x, w.pos.z) - 0.9) return false;      // (swimming)
    if (P.S.hold || P.S.talking || G.ui.building || G.ui.gear.isOpen() || G.lighting || G.left || this.picking) return false;
    if (this.c && this.c.rite && this.c.rite.open) return false;
    if (this.c && this.c.diving && this.c.diving()) return false;
    const card = document.getElementById('lesson'); if (!quiet && G.lessons && G.lessons.cur && card && !card.classList.contains('gone')) return false;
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
    if (this.uncut && d(this.uncut.x, this.uncut.z) < F.gateStage.rise + 10) return false;
    return true;
  }
  stopped() { return F.encounter.stopWhen === 'greatLit' && !!(this.g.st.great && this.g.st.great.harvest) || !!this.g.eased; }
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
  // ---------------------------------------------------------------- a fight: 'snarls', 'scarecrow' (o.sc), or 'gate' (o.setting)
  async start(kind, o = {}) {
    if (this.open) return false;
    const P = this.p, S = P.S, pl = P.player(), al = P.ally(), G = this.g;
    this.open = true; this.ready = false; this.kind = kind; this.result = null; this.E.n++; this.meeting = o.sc || null;
    this.before = { pl: pl.pos.clone(), al: al.pos.clone(), plYaw: pl.yaw, alYaw: al.yaw, camYaw: S.camYaw, camPitch: S.camPitch };
    P.input.x = P.input.y = 0; P.input.jump = false; P.input.keys = {}; stopMove(pl.m); stopMove(al.m);
    S.hold = true; G.ui.prompt('');
    const keys = kind === 'gate' ? null : o.keys || Array(o.pack || this.pickPack()).fill('snarlHarvest');
    this.E.log.push({ kind, keys, at: [Math.round(pl.pos.x), Math.round(pl.pos.z)], walked: Math.round(this.E.walked), t: S.t });
    this.events.push({ t: S.t, what: 'start', kind, keys, setting: o.setting || null });
    this.gate = kind === 'gate' ? { setting: o.setting || BOSSES.default, i: 0, fights: gateFights(F, o.setting || BOSSES.default) } : null;
    this.setting = this.gate ? this.gate.setting : null;
    this.irisLog = [];
    const line = kind === 'gate' ? 'The Gleaner!' : kind === 'scarecrow' ? 'The scarecrow moves!' : keys.length > 1 ? `${keys.length} snarls!` : 'A snarl!';
    await this.iris(true, line);
    this.hud(false); document.getElementById('spellList')?.remove();
    if (this.gate) await this.stageGate(0);
    else {
      const at = o.sc || o.at, dir0 = at ? V3(at.x - pl.pos.x, 0, at.z - pl.pos.z) : V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)); if (dir0.lengthSq() < 1e-4) dir0.set(0, 0, 1); dir0.normalize();
      const avoid = this.b && this.b.C ? this.b.C.list.filter(c => c.cursed).map(c => ({ x: c.x, z: c.z })) : [];
      const t0 = performance.now(), best = chooseStage(P, keys, pl.pos, dir0, avoid);
      await this.stageFight(keys, best, { t0, seed: o.seed });
    }
    this.say(line, 1600);
    if (kind === 'gate') this.emit('gateStart', { kind }); else this.emit('fightStart', { kind });
    if (kind === 'scarecrow') this.emit('scarecrowStart');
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
    const fight = this.gate ? this.gate.fights[this.gate.i] : { foes: keys, boss: false };
    this.core = new FightCore({ R: this.R, A: this.A, F, st: this.st(), foes: fight.foes, boss: !!fight.boss, setting: fight.setting || null, seed: o.seed, heroes: H, foeObjs: FO, now: () => P.S.t, on: e => this.onEv(e), events: this.events });
    this.seed = this.core.seed; this.heroes = this.core.heroes; this.foes = this.core.foes; this.anims = [];
    for (const u of this.foes) u.target = { alive: () => u.hp > 0, point: () => u.pos.clone().add(V3(0, (F.stage.tall[u.key] || 1) * 0.6, 0)), radius: u.key === 'gleaner' ? 3 : 0.8, unit: u };
    this.camFocus = null; this.snapCam = true;
    this.ready = true; this.paint(true); document.getElementById('fight').classList.remove('gone');
  }
  // one foe's look: the creatures session's model (the Gleaner and a scarecrow that crept up: the one from the field)
  async foeModel(key, at, i) {
    const P = this.p, sc = F.stage.scale[key] || 1, pos = at.clone();
    if (key === 'gleaner' && this.gl && this.gl.model) { const g = this.gl; g.hold.position.copy(pos); g.hold.visible = true; try { g.model.play('idle'); } catch (_) { } return { obj: g.hold, model: g.model, pos, gleaner: true }; }
    if (key === 'scarecrow' && this.meeting && this.meeting.model) {
      const s = this.meeting; s.hold.position.copy(pos); this.pose(s, 'idle');
      return { obj: s.hold, model: s.model, pos, sc: s, legs: s.model.body ? s.model.body.children.slice(1, 4) : [] };
    }
    const hold = new THREE.Group(), model = await this.make(MODEL[key]);
    if (key === 'snarlHarvest') {      // the model is two knots, a sickle's and a vane's: one knot is one snarl
      const keep = i % 2, kids = model.body.children; kids.forEach((g, k) => { if (k <= 1) g.visible = k === keep; });
      const g = kids[keep]; if (g) model.root.position.set(-g.position.x, 0, -g.position.z);
    }
    hold.add(model.root); hold.scale.setScalar(sc); hold.position.copy(pos);
    P.scene.add(hold); hold.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    model.play('idle');
    return { obj: hold, model, pos, made: true, knot: key === 'snarlHarvest' ? i % 2 : null, legs: key === 'scarecrow' && model.body ? model.body.children.slice(1, 4) : [] };
  }
  // the gate: one fight in the uncut field (harvest_fights.json gate)
  async stageGate(i) {
    const P = this.p, g = this.gate; g.i = i;
    const keys = g.fights[i].foes, best = gateStage(P, keys, this.uncut, this.toward);
    await this.stageFight(keys, best, { t0: performance.now() });
    this.events.push({ t: P.S.t, what: 'gateStage', i, key: keys[0], setting: g.setting });
    if (keys[0] === 'gleaner') { this.say(SAY.threads, 3600); this.emit('gleanerStage'); }
  }
  async nextGateStage() {
    const g = this.gate, B = F.gate.between;
    this.clearFoes();
    for (const h of this.heroes) { h.w.light = Math.min(100, Math.max(0, h.w.light) + B); h.w.m.root.visible = true; }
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
    if (!this.open) { if (!this.picking) { this.worldGleaner(dt); this.worldScarecrows(dt); } else if (this.gl && this.gl.model) this.gl.model.update(dt); this.encounterTick(dt); return; }
    const P = this.p; if (!this.ready) return;
    this.bolts.update(dt, () => this.foes.filter(u => u.hp > 0).map(u => u.target), () => { }, (x, z) => Math.max(P.world.h(x, z), P.world.wlAt(x, z)));      // (the bolts are only drawn: the rules land each hit)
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
    this.pickBoss('gleaner').then(s => { if (s) this.start('gate', { setting: s }); else { this.spent = true; if (this.gl && this.gl.hold) this.gl.hold.rotation.y = this.gl.yaw; } });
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
    el.innerHTML = `<h3>How hard?</h3><div class="who">The Gleaner · in the uncut field</div>` + ch.map((c, i) => `<button data-b="${c.id}" ${c.ok ? '' : 'disabled'} class="${c.id === def ? 'def' : ''}">${c.name}${P.touch ? '' : `<span class="k">${i + 1}</span>`}<small>${c.ok ? c.line : c.why}</small></button>`).join('') + `<button data-b="" class="not">Not yet<small>it stands still again</small></button>`;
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
          for (let k = 0; k < Math.min(e.n || 1, 7); k++) { const d = foe.target.point().sub(from).normalize(); if (e.n > 1) d.applyAxisAngle(V3(0, 1, 0), (k - (Math.min(e.n, 7) - 1) / 2) * 0.3); d.add(V3(0, 0.2, 0)).normalize();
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
        const w = hero.w, from = w.pos.clone(), to = foe.pos.clone().addScaledVector(this.stage.dir, foe.key === 'gleaner' ? -4 : -1.4); to.y = Math.max(P.world.h(to.x, to.z), from.y);
        this.face(w, foe.pos); this.camFocus = { w, t: 0, len: T.blade, foe, wide: true }; let struck = false;
        this.anim(T.blade, t => { const k = t < 0.35 ? t / 0.35 : t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.4); w.pos.lerpVectors(from, to, k); w.m.root.position.copy(w.pos);
          if (!struck && t >= T.bladeHit) { struck = true; playMove(w.m, e.who === 'io' ? 'sickle' : 'gilded_rebuke'); P.parts.burst(foe.target.point(), e.who === 'io' ? COL.ioB : COL.kore, 30, 5, 0.4, 0.6); } },
          () => { w.pos.copy(from); w.m.root.position.copy(from); this.face(w, foe.pos); });
        break; }
      case 'miss': this.num(foe.target.point(), 'miss', '#cdbbe0'); break;
      case 'hit': foe.hitT = 0.25; this.play(foe, 'flinch'); this.num(foe.target.point(), Math.round(e.dmg), e.glance ? '#cdbbe0' : '#ffe0a0');
        if (e.part && e.glance && !foe.hinted) { foe.hinted = true; const p = C.part(foe); if (p) this.say(`Its ${p.name} ${p.id === 'threads' ? 'take' : 'takes'} ${TAKES[p.how] || p.how}`, 2000); } break;
      case 'unweave': foe.hitT = 0.25; this.play(foe, 'flinch'); this.num(foe.target.point(), Math.round(e.dmg), e.glance ? '#cdbbe0' : '#ffe0a0');
        if (e.glance && !foe.hinted) { foe.hinted = true; this.say('A whole leg of thread: Blade only glances. Spells fray it first.', 2400); } break;
      case 'frayed': foe.hinted = false; this.say('The leg in front frays: a Blade snaps it now.', 2400); this.emit('legFrayed'); break;
      case 'thread': {      // a scarecrow's leg of thread snapped (its model's legs: body children 1 to 3)
        foe.hitT = 0.4; this.play(foe, 'flinch'); this.num(foe.target.point(), Math.round(e.dmg || 0), '#ffe0a0');
        const leg = (foe.legs || [])[2 - (e.left ?? 0)]; if (leg) leg.scale.setScalar(0.001);
        P.parts.burst(foe.target.point(), COL.free, 40, 5, 0.4, 0.8);
        this.say(e.left > 0 ? `A leg of thread snaps. ${e.left} left.` : 'The last leg snaps!', 2000); this.emit('scarecrowThread', { left: e.left }); break; }
      case 'part': foe.hitT = 0.4; P.parts.ring(foe.target.point(), COL.free, 120, 1, 14, 0.6, 1.2); foe.hinted = false;
        this.say(SAY[e.next] || `Now its ${e.name}: ${TAKES[e.how] || e.how}`, 3200); this.emit('gleanerPart', { part: e.next }); break;
      case 'cut': {
        foe.cutT = 0; this.play(foe, 'cutloose'); P.parts.burst(foe.target.point(), COL.free, foe.gleaner ? 260 : 60, foe.gleaner ? 14 : 6, 0.6, foe.gleaner ? 2.4 : 1.2, 2);
        for (let k = 0; k < (e.times || 1); k++) G.deed(e.deed, foe.name);
        if (foe.gleaner) this.say(`The Gleaner is cut loose. +${e.xp} XP`, 3200);
        else if (foe.key === 'scarecrow') this.say(`It topples: only a scarecrow. +${e.xp} XP`, 2200);
        else this.say(`${foe.knot === 1 ? 'The vane turns once and stops' : 'The sickle drops in the stubble'}. +${e.xp} XP`, 2200);
        this.emit('cutLoose', { key: foe.key }); break; }
      case 'heal': this.heroes.forEach((u, i) => { if (!u.down && e.got[i] > 0) this.num(u.w.pos.clone().add(V3(0, 2.2, 0)), '+' + Math.round(e.got[i]), '#c8ffc0'); }); break;
      case 'cradle': this.say(`Bramble Cradle: ${Math.round(e.k * 100)}% of a blow comes back as thorns`, 2000); break;
      case 'mirage': this.say('Mirage: the next blow at Kore will miss', 1800); break;
      case 'nothing': this.say(`${this.R.D.abilities[e.id].name}`, 1400); break;
      case 'fled': this.say('You slip away.', 1400); break;
      case 'noWayOut': this.say('No way out!', 1400); break;
      case 'foeAct': {
        const u = foe, T2 = T.foe; this.play(u, e.move || 'attack'); this.camFocus = { wide: true, t: 0, len: T2 + 0.4 };
        if (u.gleaner) {      // its blade of sickles swung at one witch, or a full turn (it reaps): a ring of corruption round them both
          let rung = false; this.anim(T2, t => { if (!rung && t >= T.foeAt) { rung = true;
            if (e.sweep) { P.parts.ring(this.stage.c0.clone().add(V3(0, 0.3, 0)), COL.curseB, 160, 0.5, 14, 0.5, 1.0); P.parts.ring(this.stage.c0.clone().add(V3(0, 0.6, 0)), [1.0, 0.82, 0.45], 90, 0.5, 11, 0.4, 0.8); }
            else for (const k of e.targets) { const h = this.heroes.find(x => x.kind === k); if (h) P.parts.burst(h.w.pos.clone().add(V3(0, 1.2, 0)), COL.curseB, 50, 6, 0.4, 0.7); } } });
        } else {      // a snarl's lunge, a scarecrow's lash
          const h = this.heroes.find(x => x.kind === e.targets[0]) || this.heroes[0], from = u.pos.clone(), to = h.w.pos.clone().lerp(from, 0.3), L = T.foeAt;
          this.anim(T2, t => { const k = t < L ? t / L : Math.max(0, 1 - (t - L) / (T2 - L)); u.pos.lerpVectors(from, to, k); }, () => { u.pos.copy(from); });
        }
        break; }
      case 'hurt': { const w = hero.w; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, foe && foe.gleaner ? 40 : 20, 6, 0.5, 0.8);
        this.num(w.pos.clone().add(V3(0, 2.2, 0)), Math.round(e.pct), '#ff9ad8'); if (this.h.hurtFlash && w === P.player()) this.h.hurtFlash(); break; }
      case 'dodged': this.num(hero.w.pos.clone().add(V3(0, 2.2, 0)), e.luck ? 'lucky!' : 'miss', '#cdbbe0'); if (e.luck) this.emit('jesterLuck'); break;
      case 'secondWind': this.say(`${NAME[e.who]} catches her second wind`, 2000); this.num(hero.w.pos.clone().add(V3(0, 2.2, 0)), '+' + Math.round(e.light), '#c8ffc0'); this.emit('secondWind'); break;
      case 'thorns': P.parts.burst(foe.target.point(), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); break;
      case 'down': { const w = hero.w; w.m.root.visible = false; P.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 40, 4, 0.4, 0.8); this.say(`${NAME[e.who]} is overwhelmed`, 1600); break; }
      case 'won': this.say(this.gate ? 'The Gleaner is cut loose.' : this.foes.length > 1 ? 'The snarls are cut loose.' : this.foes[0].key === 'scarecrow' ? 'The scarecrow is cut loose.' : 'The snarl is cut loose.', 2400); break;
      case 'lost': this.say('Overwhelmed…', 1800); break;
      case 'mend': this.say(e.part ? 'It mends its threads!' : 'The frayed thread mends!', 1800); break;
      case 'retort': this.say('It lashes back!', 1400); break;
      case 'over': if (this.gate && e.result === 'won' && this.gate.i < this.gate.fights.length - 1) this.nextGateStage(); else this.finish(e.result); break;
    }
  }
  // ---------------------------------------------------------------- her turn: the menu (every spell she has; a great ritual only at the Gleaner)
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
    const P = this.p, S = P.S, G = this.g, B = this.before, gate = this.gate, sc = this.meeting;
    this.result = result; this.events.push({ t: S.t, what: 'end', result, kind: this.kind }); this.E.log[this.E.log.length - 1].result = result;
    await this.iris(true, '');
    document.getElementById('fight').classList.add('gone'); this.el.menu.classList.add('gone');
    const kept = (this.foes || []).filter(u => !u.made);
    this.clearFoes();
    if (this.hider) this.hider.restore();
    if (gate && result === 'won') {
      G.gleanerBeaten = true; G.bosses = { ...(G.bosses || {}), gleaner: gate.setting };      // (the setting it was beaten at: the cap for later gate bosses, carried on by the journey)
      const g = this.gl; if (g && g.hold) { g.hold.position.set(g.x, P.world.h(g.x, g.z), g.z); g.hold.rotation.y = g.yaw; this.gleanerGone(); }
      for (const s of this.scarecrows) this.fall(s);      // (A PROPOSAL: with the Gleaner cut loose the husks in the fields fall too)
      this.emit('gleanerCut', { setting: gate.setting });
    } else if (gate) {
      this.spent = true; const g = this.gl; if (g && g.hold) { g.hold.position.set(g.x, P.world.h(g.x, g.z), g.z); g.hold.rotation.y = g.yaw; try { g.model.play('idle'); } catch (_) { } }
      if (result === 'lost') this.emit('gateLost');
    }
    if (sc) {      // the scarecrow from the field: cut loose it lies where it fell; else it is back where it stood, and waits a while
      const u = kept.find(k => k.sc === sc);
      if (result === 'won') { if (u) { sc.x = u.pos.x; sc.z = u.pos.z; } sc.down = true; sc.downT = 3.3; if (sc.model) clean(sc.model); G.told.scDown = this.scarecrows.filter(s => s.down).map(s => s.i); }
      else { sc.x = sc.home.x; sc.z = sc.home.z; sc.coolT = 20; for (const l of (u && u.legs) || []) l.scale.setScalar(1); this.pose(sc, 'still'); }
      sc.hold.position.set(sc.x, P.world.h(sc.x, sc.z), sc.z);
    }
    this.meeting = null;
    const pl = P.player(), al = P.ally();
    for (const [w, p, y] of [[pl, B.pl, B.plYaw], [al, B.al, B.alYaw]]) { w.pos.copy(p); w.yaw = y; w.vy = 0; w.ground = true; w.m.root.visible = true; w.m.root.rotation.y = y; if (w.light <= 0) w.light = 1; w.faint = 0; settle(w); }
    S.camYaw = B.camYaw; S.camPitch = B.camPitch; S.freeCam = null; S.snap = true; S.hold = false;
    this.hud(true); this.open = false; this.ready = false; this.E.calm = F.encounter.calm; this.foes = []; this.heroes = []; this.gate = null;
    if (result === 'lost') { for (const w of [pl, al]) w.light = 0; if (this.b && this.b.C) this.b.wake(); else wakeAt(P, G); }
    else G.say(result === 'won' ? (gate ? SAY.gleanerCut : 'The Gnaw here is cut loose. The fields are quiet a while.') : 'You slip away. The fields are quiet a while.', gate && result === 'won' ? 4400 : 3000);
    if (result === 'won' || result === 'lost') G.save('fight');
    this.emit('fightEnd', { result, gate: !!gate });
    await this.iris(false); document.getElementById('iris').classList.add('gone');
  }
  // ---------------------------------------------------------------- the foes' looks
  poseFoe(u, dt) {
    u.hitT = (u.hitT || 0) - dt;
    if (u.hp <= 0) { u.cutT = (u.cutT || 0) + dt; if (u.made && u.cutT > 3.4) u.obj.visible = false; if (!u.made && u.cutT > 2.9) return; }      // (a kept one lies where it fell: its cutloose not played twice)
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
    this.el.foes.innerHTML = this.foes.map(u => { const p = C.part(u), legs = u.threadsLeft != null && u.hp > 0 ? `<small>${u.threadsLeft} ${u.threadsLeft === 1 ? 'leg' : 'legs'} of thread${u.frayed ? ' · the front one frayed: Blade' : ''}</small>` : ''; return `<div class="ff-foe${u.hp <= 0 ? ' down' : ''}">${u.name}${p ? `<small>its ${p.name} · ${p.id === 'threads' ? 'take' : 'takes'} ${TAKES[p.how] || p.how}</small>` : legs}<i><b style="width:${Math.round((p ? p.hp / p.max : u.hp / u.max) * 100)}%"></b></i></div>`; }).join('');
    this.el.gate.textContent = this.gate ? `The great beastie · ${BOSSES.names[this.gate.setting] || this.gate.setting}` : '';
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
    const C = this.core, g = this.gl;
    return { open: this.open, kind: this.kind, setting: this.setting, gate: this.gate ? { i: this.gate.i, setting: this.gate.setting } : null,
      foes: (this.foes || []).map(u => ({ key: u.key, name: u.name, hp: Math.round(u.hp), max: u.max, part: C && C.part(u) ? C.part(u).id : null, legs: u.threadsLeft ?? null })),
      heroes: (this.heroes || []).map(h => ({ kind: h.kind, light: Math.round(h.w.light), gauge: +h.gauge.toFixed(2), down: h.down })), menu: this.menuFor ? this.menuFor.kind : null, result: this.result,
      E: { calm: Math.round(this.E.calm), walked: Math.round(this.E.walked), n: this.E.n, log: this.E.log },
      gleaner: g ? { x: Math.round(g.x), z: Math.round(g.z), made: !!g.model, fallen: g.fallen, spent: !!this.spent } : null, beaten: !!this.g.gleanerBeaten,
      scarecrows: this.scarecrows.map(s => ({ i: s.i, x: Math.round(s.x), z: Math.round(s.z), down: !!s.down, move: s.move, crept: Math.round(s.crept || 0), made: !!s.model })),
      stage: this.stage ? this.stage.chose : null };
  }
}
