// Home Isle, step 4 (Dec 10, 2026): staged fights. Christopher (Dec 7): "beasties throughout the wild that are random
// encounters that take you to a battle" and "both the witches should be able to use all of their spells In most combat."
// The coordinator's choice (B): the fight is staged inside this page, with the full-size witches already loaded.
//   - where: right where the witches stand (the island is the backdrop); the night closes in, the foes come, it opens again
//   - the turn rule is Coven of the Moon Faire's (its engine.js): each one's bar fills while nobody acts and stops while
//     anyone does; a witch whose bar fills gets her menu; witches before foes when both are ready
//   - the spells are this game's: every spell in her chooser (what she knows, what the altar lends, what she wears), with
//     Eleven Altars' rules for their numbers (spellHit, heal, bladeHit, hurt) and foes.json for the foes
//   - the foes: snarls (Eleven Altars' snarl knot, wearing one of Christopher's drip candles) and the Blight Wraith
//   - the camera (the test meadow's lessons): it takes in the whole of each move, the witches face the foes, and it turns
//     to the witch as she casts
// Every number: fights.json.
import * as THREE from 'three';
import { Bolts, COL } from 'ea/magic.js';
import { makeSnarl } from 'ea/creatures2/common/threads.js';
import { CLOCK } from 'ea/creatures2/common/runtime.js';
import { candleGroup } from '../shared/candles3d.js';
import { buildWraith } from 'ea/entity.js';
import { SPIRES } from 'ea/world.js';
import { here } from './isle_layout.js';
import { playMove, stopMove } from '../shared/coven_chars.js';
import F from './fights.json';
import { chooseStage, inTheWay, fitShot, Hider } from './isle_stage.js';
import { wakeAt } from './isle_beasts.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const chooseStageBlk = st => st.blk;
const NAME = { io: 'Io', kore: 'Kore' };
const wait = ms => new Promise(r => setTimeout(r, ms));
// after a witch is moved at once (to the stage, back, or to wake): her cloth starts again where she now stands (Kore's cloth
// is worked out in the world; left alone after a jump it stayed where she had been: found by fight_view.py, Dec 11)
export const settle = w => { w.m.root.position.copy(w.pos); w.m.root.updateMatrixWorld(true); try { if (w.m.model && w.m.model.reset) w.m.model.reset(); } catch (_) { } };
const CSS = `
#fight{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 15px var(--serif,Georgia,serif);color:#fff3df}
#fight.gone{display:none}
#fight .ff-foes{position:absolute;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#fight .ff-foe{background:rgba(20,8,30,.72);border:1px solid rgba(255,112,240,.5);border-radius:12px;padding:4px 10px;min-width:96px;text-align:center;font-size:14px}
#fight .ff-foe i{display:block;height:4px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:3px;overflow:hidden}
#fight .ff-foe i b{display:block;height:100%;background:linear-gradient(90deg,#ff50e0,#b040ff)}
#fight .ff-foe.down{opacity:.4}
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
#fight .ff-menu button small{display:block;font:500 13px var(--serif,Georgia,serif);color:#cdbbe0}
#fight .ff-menu button[disabled]{opacity:.45}
#fight .ff-say{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:italic 600 18px var(--serif,Georgia,serif);text-shadow:0 2px 10px #000;white-space:nowrap}
#fight .ff-num{position:absolute;font:700 18px var(--serif,Georgia,serif);text-shadow:0 2px 6px #000;transition:transform 1s ease-out,opacity 1s;pointer-events:none}
#iris{position:fixed;inset:0;z-index:25;pointer-events:none}
#iris.gone{display:none}
`;

export class IsleFight {
  // page: the play page's things; growth, cast, beasts: the IsleGrowth, IsleCast and IsleBeasts (beasts may be null)
  constructor(page, growth, cast, beasts, hooks = {}) {
    this.p = page; this.g = growth; this.c = cast; this.b = beasts; this.h = hooks; this.R = growth.R; this.A = growth.A;
    this.bolts = new Bolts(page.parts); this.events = []; this.open = false;
    this.E = { calm: F.encounter.calm0, walked: 0, n: 0, log: [] };
    this.ui();
    { const sp = SPIRES.find(s => s.name === F.wraith.at), h = here(sp.x, sp.z); this.placeWraith({ x: h.x, z: h.z, name: sp.name }, buildWraith); }
  }
  st() { return this.g.st; }
  emit(n, d) { if (this.g.lessons) this.g.lessons.emit(n, d); }
  // ---------------------------------------------------------------- random encounters (fights.json encounter)
  allowedHere(w) {
    const P = this.p, G = this.g, E = F.encounter.notNear, W = P.world;
    if (!w.ground || w.soar || w.faint > 0) return false;
    if (W.h(w.pos.x, w.pos.z) < W.wlAt(w.pos.x, w.pos.z) - 0.9) return false;
    if (P.S.hold || P.S.talking || G.riteBusy || G.ui.building || G.ui.gear.isOpen() || G.lighting || G.left) return false;
    if (G.lessons && G.lessons.cur && !document.getElementById('lesson').classList.contains('gone')) return false;
    if (this.b && this.b.C && this.b.C.list.some(c => c.cursed && c.active && /chase|windup|attack/.test(c.state))) return false;
    const d = (x, z) => Math.hypot(w.pos.x - x, w.pos.z - z);
    if (d(W.SPAWN.x, W.SPAWN.z) < E.start) return false;
    for (const o of G.sites) if (d(o.x, o.z) < (o.kind === 'great' ? E.greatAltar : E.campAltar)) return false;
    for (const a of P.marks.altars) if (d(a.x, a.z) < E.shrine) return false;
    if (this.wraith && !this.wraith.beaten && d(this.wraith.x, this.wraith.z) < F.wraith.rise + 20) return false;
    return true;
  }
  encounterTick(dt) {
    if (this.off || this.noRandom || this.open) return;
    const w = this.p.player(), step = (w.speed || 0) * dt; if (step <= 0.01 || !this.allowedHere(w)) return;
    this.E.walked += step;
    if (this.E.calm > 0) { this.E.calm -= step; return; }
    if (Math.random() < 1 - Math.exp(-F.encounter.perMetre * (this.rateK || 1) * step)) this.start('snarls');      // (rateK: tests only)
  }
  pickPack() { let r = Math.random(); for (const [n, p] of F.encounter.packs) { if ((r -= p) < 0) return n; } return 2; }
  // ---------------------------------------------------------------- the transition (the test meadow's iris)
  // the night closing in and opening again (fights.json iris.seconds, each way: the one number); while it is dark the foes'
  // line shows on it, so the screen is never just black (Dec 11 mend 3)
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
  // ---------------------------------------------------------------- a fight
  async start(kind, o = {}) {
    if (this.open) return false;
    const P = this.p, S = P.S, pl = P.player(), al = P.ally(), G = this.g;
    this.open = true; this.ready = false; this.kind = kind; this.result = null; this.E.n++;
    this.before = { pl: pl.pos.clone(), al: al.pos.clone(), plYaw: pl.yaw, alYaw: al.yaw, camYaw: S.camYaw, camPitch: S.camPitch };
    P.input.x = P.input.y = 0; P.input.jump = false; P.input.keys = {}; stopMove(pl.m); stopMove(al.m);
    S.hold = true; G.ui.prompt('');
    this.E.log.push({ kind, at: [Math.round(pl.pos.x), Math.round(pl.pos.z)], walked: Math.round(this.E.walked), t: S.t });
    this.events.push({ t: S.t, what: 'start', kind });
    const nFoes = kind === 'wraith' ? 1 : (o.pack || this.pickPack());
    this.irisLog = [];
    await this.iris(true, kind === 'wraith' ? 'The Blight Wraith!' : nFoes > 1 ? `${nFoes} snarls!` : 'A snarl!');
    this.hud(false); document.getElementById('spellList')?.remove();
    // the stage (Dec 11 mend, isle_stage.js): the clearest good ground near where they stood, facing the foes; its shots
    // fitted to the phone screen; what still stands in the way out of sight till the fight ends
    let dir0 = kind === 'wraith' ? V3(this.wraith.x - pl.pos.x, 0, this.wraith.z - pl.pos.z) : V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)); if (dir0.lengthSq() < 1e-4) dir0.set(0, 0, 1); dir0.normalize();
    const avoid = this.b && this.b.C ? this.b.C.list.filter(c => c.cursed).map(c => ({ x: c.x, z: c.z })) : [];      // (mend 2: not on a cursed animal's ground)
    const t0 = performance.now(), best = chooseStage(P, kind, pl.pos, dir0, nFoes, this.wraith, avoid), L = best.L;
    const { c0, dir, perp, foeAt } = L;
    this.hider = this.hider || new Hider(P.world); this.hider.hide(best.hit);
    const put = (w, p) => { w.pos.copy(p); w.vy = 0; w.ground = true; w.soar = false; w.knock = null; w.yaw = Math.atan2(dir.x, dir.z); w.m.root.position.copy(p); w.m.root.rotation.y = w.yaw; w.m.root.visible = true; settle(w); };
    put(pl, L.heroes[0]); put(al, L.heroes[1]);
    this.stage = { c0, dir, perp, foeAt, L, shots: best.shots, blk: best.blk, menuShot: null, chose: { moved: +best.moved.toFixed(1), turn: +(best.turn * 180 / Math.PI).toFixed(0), hidden: this.hider.count, landmarks: best.lm, ground: best.ground, tried: best.tried, good: best.good, ms: Math.round(performance.now() - t0) } };
    this.heroes = [pl, al].map(w => ({ side: 'hero', w, kind: w.kind, gauge: 0.5 + Math.random() * 0.3, down: w.light <= 0, dodge: 0 }));
    this.foes = [];
    if (kind === 'wraith') {
      const wr = this.wraith, f = this.R.D.foes.wraith;
      this.foes.push({ side: 'foe', key: 'wraith', name: f.name, hp: f.curse, max: f.curse, threads: f.threads, gauge: 0.2, obj: wr.m.root, pos: foeAt.clone(), wr, turns: 0 });
      wr.state = 'fight'; wr.rise = 3.2; wr.m.root.visible = true;      // (risen, in sight: also when a fight is started straight away)
    } else {
      const n = nFoes, f = this.R.D.foes.snarl;
      for (let i = 0; i < n; i++) {
        const TH = F.snarl.thing, thing = candleGroup('drip-candle-1', { k: 1, lit: TH.lit }) || new THREE.Group(); thing.scale.setScalar(TH.tall / 0.242); thing.position.y = TH.base;      // (his candle is 24.2 cm: held big, its flame out of the top of the knot)
        const s = makeSnarl({ size: F.snarl.size, seed: 7 + i * 5 + this.E.n, thing });
        const pos = L.foes[i].clone();
        s.root.position.copy(pos); P.scene.add(s.root); s.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
        this.foes.push({ side: 'foe', key: 'snarl', name: n > 1 ? `${f.name} ${i + 1}` : f.name, hp: f.curse, max: f.curse, gauge: Math.random() * 0.4, obj: s.root, snarl: s, thing, pos, alive: 1 });
      }
    }
    for (const u of this.foes) u.target = { alive: () => u.hp > 0, point: () => u.pos.clone().add(V3(0, u.key === 'wraith' ? 5 : F.snarl.size * 0.8 + F.snarl.lift, 0)), radius: u.key === 'wraith' ? 2.2 : 0.8, unit: u };
    this.act = null; this.menuFor = null; this.thorns = null; this.camFocus = null; this.over = null; this.snapCam = true;
    this.ready = true; this.paint(true); document.getElementById('fight').classList.remove('gone');
    this.say(kind === 'wraith' ? 'The Blight Wraith!' : this.foes.length > 1 ? `${this.foes.length} snarls!` : 'A snarl!', 1600);
    this.emit(kind === 'wraith' ? 'wraithStart' : 'fightStart');
    await this.iris(false); document.getElementById('iris').classList.add('gone');
    return true;
  }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    CLOCK.value += dt;
    if (!this.open) { this.encounterTick(dt); this.worldWraith(dt); return; }
    const P = this.p, S = P.S; if (!this.ready) return;      // (the night still closing in)
    this.bolts.update(dt, () => this.foes.filter(u => u.hp > 0).map(u => u.target), (b, t) => this.onBolt(b, t), (x, z) => P.world.h(x, z));
    for (const u of this.foes) this.poseFoe(u, dt);
    this.camera(dt);
    if (this.over) { this.over.t -= dt; if (this.over.t <= 0 && !this.over.done) { this.over.done = true; this.finish(this.over.result); } return; }
    if (this.act) { this.act.t += dt; this.act.step(dt); if (this.act.t >= this.act.len) { const a = this.act; this.act = null; if (a.end) a.end(); this.check(); } this.paint(); return; }
    if (this.menuFor) { this.paint(); return; }          // wait mode: the bars stop while she chooses
    // the bars fill; witches before foes
    for (const u of [...this.heroes, ...this.foes]) if (!this.downU(u)) u.gauge = Math.min(1, u.gauge + dt / ((F.gauge[u.side === 'hero' ? u.kind : u.key] || 3.5) * (u.wr ? 1 - F.wraith.rage * (1 - u.hp / u.max) : 1)));      // (the wraith: faster as its curse wears down)
    const h = this.heroes.find(u => !u.down && u.gauge >= 1);
    if (h) { this.openMenu(h); this.paint(); return; }
    const f = this.foes.find(u => u.hp > 0 && u.gauge >= 1);
    if (f) { f.gauge = 0; this.foeAct(f); }
    this.paint();
  }
  downU(u) { return u.side === 'hero' ? u.down : u.hp <= 0; }
  check() {
    if (this.over) return;
    if (this.foes.every(u => u.hp <= 0)) { this.over = { result: 'won', t: this.kind === 'wraith' ? 3.6 : 2.0 }; this.say(this.kind === 'wraith' ? 'The Blight Wraith is cut loose.' : this.foes.length > 1 ? 'The snarls are cut loose.' : 'The snarl is cut loose.', 2400); }
    else if (this.heroes.every(u => u.down)) { this.over = { result: 'lost', t: 1.6 }; this.say('Overwhelmed…', 1800); }
  }
  // ---------------------------------------------------------------- her turn: the menu
  spells(kind) {
    const C = this.c, R = this.R, out = [];
    for (const id of C.list(kind)) { const a = R.D.abilities[id]; out.push({ id, name: a.name, kind: a.kind, from: C.from(kind, id), ok: a.kind !== 'field', why: a.kind === 'field' ? 'a travel spell, not for a fight' : null }); }
    return out;
  }
  openMenu(h) {
    this.menuFor = h; const m = this.el.menu, sp = this.spells(h.kind);
    this.camFocus = { menu: true, t: 0, len: 99 };
    m.innerHTML = `<div class="h">${NAME[h.kind]}: her turn</div>` + sp.map(s => `<button data-sp="${s.id}" ${s.ok ? '' : 'disabled'}>${s.name}<small>${s.ok ? s.from : s.why}</small></button>`).join('')
      + `<button data-sp="blade">Blade<small>a strike</small></button>` + (this.kind === 'wraith' ? '' : `<button data-sp="run">Run<small>slip away (one try in two)</small></button>`);
    m.classList.remove('gone'); this.emit('fightMenu', { who: h.kind }); this.events.push({ t: this.p.S.t, what: 'menu', who: h.kind });
  }
  pick(id) {
    const h = this.menuFor; if (!h) return;
    const a = this.R.D.abilities[id], needsFoe = id === 'blade' || (a && a.kind === 'spell'), live = this.foes.filter(u => u.hp > 0);
    this.emit('fightPick', { id });
    if (needsFoe && live.length > 1) {
      const m = this.el.menu; m.innerHTML = `<div class="h">${a ? a.name : 'Blade'}: at which?</div>` + live.map(u => `<button data-foe="${this.foes.indexOf(u)}">${u.name}<small>${Math.ceil(u.hp)} of ${u.max}</small></button>`).join('') + `<button data-back="1">Back<small>another spell</small></button>`;
      this.picked = id; return;
    }
    this.doIt(h, id, live[0]);
  }
  doIt(h, id, foe) {
    this.el.menu.classList.add('gone'); this.menuFor = null; h.gauge = 0; this.picked = null;
    this.emit('fightAct', { who: h.kind, id }); if (h.kind === 'kore') this.emit('fightKore');
    this.events.push({ t: this.p.S.t, what: 'act', who: h.kind, id, at: foe ? foe.name : null });
    if (id === 'run') return this.run(h);
    if (id === 'blade') return this.blade(h, foe);
    const a = this.R.D.abilities[id];
    if (a.kind === 'spell') return this.bolt(h, id, foe);
    return this.other(h, id);
  }
  // ---------------------------------------------------------------- what she does
  face(w, p) { w.yaw = Math.atan2(p.x - w.pos.x, p.z - w.pos.z); w.m.root.rotation.y = w.yaw; w.m.cast = 1.3; }
  bolt(h, id, foe) {
    const P = this.p, w = h.w, a = this.R.D.abilities[id];
    let r = null; try { r = this.R.spellHit(this.st(), h.kind, id, foe.key); } catch (_) { }
    const total = r && r.ok ? r.damage : F.base.spell * (a.count || 1);
    this.face(w, foe.pos); playMove(w.m, h.kind === 'io' ? 'e_throw' : 'ill_omen');
    this.camFocus = { w, t: 0, len: F.cam.castFor, foe };
    let fired = false;
    this.act = { t: 0, len: 2.2, step: () => {
      if (!fired && this.act.t > 0.45) { fired = true; const from = w.pos.clone().add(V3(0, 1.4, 0)).addScaledVector(V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)), 0.5), n = id === 'jestSparks' ? 3 : 1;
        for (let k = 0; k < n; k++) { const d = foe.target.point().sub(from).normalize(); if (n > 1) d.applyAxisAngle(V3(0, 1, 0), (k - 1) * 0.45); d.add(V3(0, 0.2, 0)).normalize();
          this.bolts.fire({ pos: from, dir: d, speed: 26, turn: 8, color: h.kind === 'io' ? COL.io : COL.kore, color2: h.kind === 'io' ? COL.ioB : COL.koreB, target: foe.target, owner: w, dmg: total / n, spell: id, life: 3 }); } }
    } };
    this.events.push({ t: this.p.S.t, what: 'spell', who: h.kind, id, at: foe.name, dmg: Math.round(total) });
  }
  onBolt(b, t) { const u = t.unit; if (!u || u.hp <= 0) return; this.hurtFoe(u, b.dmg || F.base.spell, b.owner); }
  blade(h, foe) {
    const w = h.w, from = w.pos.clone(), to = foe.pos.clone().addScaledVector(this.stage.dir, foe.key === 'wraith' ? -2.6 : -1.4); to.y = this.p.world.h(to.x, to.z);
    let r = null; try { r = this.R.bladeHit(this.st(), h.kind, foe.key); } catch (_) { }
    let dmg = r && r.ok ? (r.hit ? r.damage : 0) : F.base.blade[h.kind];
    this.face(w, foe.pos); this.camFocus = { w, t: 0, len: 1.4, foe, wide: true };
    let struck = false;
    this.act = { t: 0, len: 1.4, step: () => {
      const t = this.act.t, k = t < 0.35 ? t / 0.35 : t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.4);
      w.pos.lerpVectors(from, to, k); w.m.root.position.copy(w.pos);
      if (!struck && t > 0.4) { struck = true; playMove(w.m, h.kind === 'io' ? 'sickle' : 'gilded_rebuke'); this.p.parts.burst(foe.target.point(), h.kind === 'io' ? COL.ioB : COL.kore, 30, 5, 0.4, 0.6);
        if (dmg > 0) this.hurtFoe(foe, dmg, w, 'blade'); else this.num(foe.target.point(), 'miss', '#cdbbe0'); }
    }, end: () => { w.pos.copy(from); w.m.root.position.copy(from); this.face(w, foe.pos); } };
    this.events.push({ t: this.p.S.t, what: 'blade', who: h.kind, at: foe.name, dmg: Math.round(dmg) });
  }
  other(h, id) {
    const P = this.p, w = h.w, a = this.R.D.abilities[id], st = this.st(), A = this.A, form = A.formOf(st, h.kind, id), k = form === 'first' ? (this.R.D.levels.firstForm ?? 0.6) : 1;
    this.camFocus = { w, t: 0, len: 1.6, wide: true };
    playMove(w.m, h.kind === 'io' ? 'e_throw' : 'taunt_heal');
    const p = w.pos.clone(), c = a.kind === 'heal' ? COL.heal : [0.55, 1.0, 0.45];
    P.parts.ring(p.clone().add(V3(0, 0.4, 0)), c, 90, 0.5, 14, 0.6, 0.9);
    let done = false;
    this.act = { t: 0, len: 1.6, step: () => { if (done || this.act.t < 0.5) return; done = true;
      if (a.kind === 'heal') {
        let amt = 0; if (id === 'lunarMend' && a.forms) amt = a.forms.full.heal * k; else { try { amt = this.R.heal(st, h.kind, id).amount; } catch (_) { amt = 60; } }
        for (const u of this.heroes) { if (u.down) continue; let mx = 100; try { mx = this.R.stats(st, u.kind).light; } catch (_) { } const add = amt / mx * 100, before = u.w.light; u.w.light = Math.min(100, u.w.light + add); this.num(u.w.pos.clone().add(V3(0, 2.2, 0)), '+' + Math.round(u.w.light - before), '#c8ffc0'); }
        this.events.push({ t: P.S.t, what: 'heal', who: h.kind, id, form, amount: Math.round(amt) });
      } else if (id === 'brambleCradle' && a.forms) { this.thorns = { k: a.forms.full.thorns * k, turns: F.thornsTurns, form }; this.say(`Bramble Cradle: ${Math.round(this.thorns.k * 100)}% of a blow comes back as thorns`, 2000); this.events.push({ t: P.S.t, what: 'cradle', form, k: this.thorns.k }); }
      else if (id === 'mirage') { h.dodge = F.mirageTurns; this.say('Mirage: the next blow at Kore will miss', 1800); this.events.push({ t: P.S.t, what: 'mirage' }); }
      else { this.say(`${a.name}`, 1400); }
    } };
  }
  run(h) {
    const ok = Math.random() < F.run;
    this.act = { t: 0, len: 1.0, step: () => { }, end: () => { if (ok) { this.say('You slip away.', 1400); this.over = { result: 'fled', t: 0.8 }; } else this.say('No way out!', 1400); } };
    this.events.push({ t: this.p.S.t, what: 'run', ok });
  }
  hurtFoe(u, dmg, by, how = 'spell') {
    if (u.hp <= 0) return;
    if (u.wr) return this.hurtWraith(u, dmg, how);
    u.hp = Math.max(0, u.hp - dmg); u.hitT = 0.25; this.num(u.target.point(), Math.round(dmg), '#ffe0a0');
    if (u.hp <= 0) this.cutLoose(u);
  }
  // the Blight Wraith's threads (Dec 11, the coordinator's check: four Blades won the hard fight). Eleven Altars' lore
  // (docs/lore/5-encounters.md): its threads are "cut with blades ... unwoven with spells". So: spells (and Bramble Cradle's
  // thorns) unweave the thread in front, its share of the curse (700 / 4 = 175), down to nothing; then it frays, and a
  // Blade cut snaps it. A Blade on a thread still whole only glances (fights.json wraith.bladeWhole of its blow), and no
  // hit takes the curse past the frayed thread until it is cut.
  hurtWraith(u, dmg, how) {
    const each = u.max / u.threads, left = u.threadsLeft ?? u.threads, floor = (left - 1) * each;
    u.hitT = 0.25;
    if (how === 'blade' && u.frayed) {
      u.frayed = false; u.threadsLeft = left - 1; u.hp = floor;
      this.p.parts.burst(u.target.point(), COL.curseB, 60, 9, 0.5, 1.2); this.num(u.target.point(), 'snap', '#ffe0a0');
      this.events.push({ t: this.p.S.t, what: 'thread', left: u.threadsLeft });
      if (u.hp <= 0) { this.say('The last thread snaps.', 1600); return this.cutLoose(u); }
      this.say(`A thread snaps: ${u.threadsLeft} of ${u.threads} left`, 1800); this.emit('wraithThread'); return;
    }
    const amt = how === 'blade' ? dmg * F.wraith.bladeWhole : dmg, was = u.hp;
    u.hp = Math.max(floor, u.hp - amt); this.num(u.target.point(), Math.round(was - u.hp), how === 'blade' ? '#cdbbe0' : '#ffe0a0');
    this.events.push({ t: this.p.S.t, what: 'unweave', how, dmg: +(was - u.hp).toFixed(1) });
    if (u.hp <= floor + 0.01 && !u.frayed) { u.frayed = true; this.say('A thread frays: cut it with Blade!', 2200); this.events.push({ t: this.p.S.t, what: 'frayed', left }); this.emit('wraithFrayed'); }
    else if (how === 'blade' && !u.frayed) this.say('The thread is still whole: wear it down with spells', 1800);
  }
  cutLoose(u) {
    const P = this.p, G = this.g; u.cutT = 0;
    P.parts.burst(u.target.point(), COL.free, u.wr ? 260 : 60, u.wr ? 14 : 6, 0.6, u.wr ? 2.4 : 1.2, 2);
    if (u.wr) { G.deed('cutEntity', u.name); G.say(`The Blight Wraith is cut loose. +${this.R.D.xp.cutEntity} XP`, 3200); }      // (shown when the fight ends)
    else { G.deed('cutSnarl', u.name); this.say(`Its candle drops, ordinary again. +${this.R.D.xp.cutSnarl} XP`, 2200); }      // (in the fight's own line: the island's lines wait till it ends)
    this.events.push({ t: P.S.t, what: 'cut', who: u.name }); this.emit('cutLoose');
  }
  // ---------------------------------------------------------------- the foes' turn
  foeAct(u) {
    const live = this.heroes.filter(h => !h.down); if (!live.length) return;
    if (u.key === 'wraith') return this.wraithAct(u, live);
    const h = live[Math.floor(Math.random() * live.length)], from = u.pos.clone(), to = h.w.pos.clone().lerp(from, 0.25);
    this.camFocus = { wide: true, t: 0, len: F.snarl.lunge + 0.4 };
    let hit = false;
    this.act = { t: 0, len: F.snarl.lunge + 0.5, step: () => {
      const t = this.act.t, L = F.snarl.lunge, k = t < L * 0.5 ? t / (L * 0.5) : Math.max(0, 1 - (t - L * 0.5) / (L * 0.6));
      u.pos.lerpVectors(from, to, k); u.pos.y = this.p.world.h(u.pos.x, u.pos.z) + Math.sin(Math.min(1, k) * Math.PI) * 0.8;
      if (!hit && t > L * 0.5) { hit = true; this.hurtWitch(h, F.snarl.hit, u); }
    }, end: () => { u.pos.copy(from); } };
  }
  wraithAct(u, live) {
    u.turns++; const sweep = u.turns % F.wraith.sweepEvery === 0, wr = u.wr;
    this.camFocus = { wide: true, t: 0, len: 1.8 };
    const targets = sweep ? live : [live[Math.floor(Math.random() * live.length)]];
    let hit = false;
    this.act = { t: 0, len: 1.8, step: () => {
      wr.cast = Math.min(1, this.act.t * 2); if (sweep) wr.slamUp = Math.min(1, this.act.t * 1.5);
      if (!hit && this.act.t > 0.9) { hit = true;
        for (const h of targets) { this.p.parts.burst(h.w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 40, 6, 0.5, 0.8); this.hurtWitch(h, sweep ? F.wraith.sweep : F.wraith.hit, u); }
        if (sweep) this.p.parts.ring(this.stage.c0.clone().add(V3(0, 0.3, 0)), COL.curseB, 80, 0.5, 10, 0.6, 0.6); }
    } };
    this.events.push({ t: this.p.S.t, what: 'wraithAct', sweep });
  }
  hurtWitch(h, dmg, from) {
    const w = h.w, st = this.st();
    if (h.dodge > 0) { h.dodge--; this.num(w.pos.clone().add(V3(0, 2.2, 0)), 'miss', '#cdbbe0'); this.events.push({ t: this.p.S.t, what: 'dodged', who: h.kind }); return; }
    let pct = dmg; try { const mx = this.R.stats(st, h.kind).light; st.witches[h.kind].light = Math.max(1, w.light) / 100 * mx; st.witches[h.kind].fainted = false; pct = this.R.hurt(st, h.kind, dmg).taken / mx * 100; } catch (_) { }
    w.light = Math.max(0, w.light - pct); this.num(w.pos.clone().add(V3(0, 2.2, 0)), Math.round(pct), '#ff9ad8');
    if (this.h.hurtFlash && w === this.p.player()) this.h.hurtFlash();
    this.events.push({ t: this.p.S.t, what: 'hurt', who: h.kind, pct: +pct.toFixed(1), by: from.name });
    if (this.thorns && this.thorns.turns > 0 && from.hp > 0) { this.thorns.turns--; const th = dmg * this.thorns.k; this.p.parts.burst(from.target.point(), [0.55, 1.0, 0.45], 24, 4, 0.35, 0.6); this.hurtFoe(from, th, w, 'thorns'); this.events.push({ t: this.p.S.t, what: 'thorns', k: this.thorns.k, dmg: +th.toFixed(1) }); }
    if (w.light <= 0) { h.down = true; w.m.root.visible = false; this.p.parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.curseB, 40, 4, 0.4, 0.8); this.say(`${NAME[h.kind]} is overwhelmed`, 1600); }
  }
  // ---------------------------------------------------------------- the end
  async finish(result) {
    const P = this.p, S = P.S, G = this.g, B = this.before;
    this.result = result; this.events.push({ t: S.t, what: 'end', result }); this.E.log[this.E.log.length - 1].result = result;
    await this.iris(true, '');
    document.getElementById('fight').classList.add('gone'); this.el.menu.classList.add('gone');
    for (const u of this.foes) if (u.snarl) { P.scene.remove(u.obj); }
    if (this.hider) this.hider.restore();                  // (the trees put out of sight for the fight: back)
    if (this.kind === 'wraith' && result === 'won') { this.wraith.beaten = true; this.wraith.m.root.visible = false; G.wraithBeaten = true; this.emit('wraithBeaten'); }
    if (this.kind === 'wraith' && result !== 'won' && this.wraith) { this.wraith.state = 'spent'; if (result === 'lost') this.emit('wraithLost'); }      // (it rises again only once they have walked away and come back)
    const pl = P.player(), al = P.ally();
    for (const [w, p, y] of [[pl, B.pl, B.plYaw], [al, B.al, B.alYaw]]) { w.pos.copy(p); w.yaw = y; w.vy = 0; w.ground = true; w.m.root.visible = true; w.m.root.rotation.y = y; if (w.light <= 0) w.light = 1; w.faint = 0; settle(w); }
    S.camYaw = B.camYaw; S.camPitch = B.camPitch; S.freeCam = null; S.snap = true; S.hold = false;
    this.hud(true); this.open = false; this.ready = false; this.E.calm = F.encounter.calm; this.foes = []; this.heroes = [];
    if (result === 'lost') { for (const w of [pl, al]) w.light = 0; if (this.b) this.b.wake(); else wakeAt(P, G); }
    else G.say(result === 'won' ? (this.kind === 'wraith' ? 'The air is lighter here.' : 'The snarls are gone. The island is quiet a while.') : 'You slip away. The island is quiet a while.', 3000);
    if (result === 'won' || result === 'lost') G.save('fight');
    this.emit('fightEnd', { result });
    await this.iris(false); document.getElementById('iris').classList.add('gone');
  }
  // ---------------------------------------------------------------- the foes' looks
  poseFoe(u, dt) {
    u.hitT = (u.hitT || 0) - dt;
    if (u.snarl) {
      let alive = 1; if (u.hp <= 0) { u.cutT = (u.cutT || 0) + dt; alive = Math.max(0, 1 - u.cutT / 1.2);
        if (u.thing && u.cutT > 0.2 && u.thing.parent !== this.p.scene) { const wp = u.thing.getWorldPosition(V3()); u.snarl.body.remove(u.thing); this.p.scene.add(u.thing); u.thing.position.set(wp.x, this.p.world.h(wp.x, wp.z) + 0.02, wp.z); u.thing.rotation.set(Math.PI / 2 * 0.95, 0, 0.3); u.dropped = true; } }
      u.snarl.update(dt, alive); u.obj.position.copy(u.pos); u.obj.position.y += F.snarl.lift; if (u.hitT > 0) u.snarl.body.scale.multiplyScalar(0.92);
      u.obj.rotation.y = Math.atan2(this.stage.c0.x - u.pos.x, this.stage.c0.z - u.pos.z);
      if (alive <= 0) u.obj.visible = false;
    }
    if (u.wr) this.poseWraith(u.wr, dt, u.hp <= 0 ? (u.cutT = (u.cutT || 0) + dt) : null, this.stage.c0);
  }
  // ---------------------------------------------------------------- the Blight Wraith in the world (part 3)
  placeWraith(at, build) {
    const P = this.p, m = build(); m.root.traverse(o => { if (o.isLight) o.parent.remove(o); }); m.light = null;
    m.root.position.set(at.x, P.world.h(at.x, at.z) - 7, at.z); m.root.visible = false; P.scene.add(m.root);
    const bb = new THREE.Box3().setFromObject(m.root), tall = bb.max.y - m.root.position.y + 1.6;      // (its height above the ground as it hovers)
    this.wraith = { m, x: at.x, z: at.z, name: at.name, state: 'dormant', beaten: !!this.g.wraithBeaten, rise: 0, tall };      // (cut loose in the save: it stays gone)
  }
  worldWraith(dt) {
    const wr = this.wraith; if (!wr || wr.beaten) return;
    const P = this.p, pl = P.player(), d = Math.hypot(pl.pos.x - wr.x, pl.pos.z - wr.z);
    if (wr.state === 'dormant' && d < F.wraith.rise && !P.S.hold && !this.g.ui.building && pl.ground) { wr.state = 'rising'; wr.rise = 0; wr.m.root.visible = true; this.events.push({ t: P.S.t, what: 'wraithRises' }); this.emit('wraithRises'); }
    if (wr.state === 'spent') { if (d > F.wraith.rise + F.wraith.away) { wr.state = 'dormant'; wr.m.root.visible = false; } }
    if (wr.state === 'idle') { if (d > F.wraith.rise + 25) { wr.state = 'dormant'; wr.m.root.visible = false; } else if (d < F.wraith.rise * 0.6 && pl.ground && !P.S.hold) this.start('wraith'); }
    if (wr.state === 'rising') { wr.rise += dt; if (Math.random() < dt * 40) { const a = Math.random() * 6.28, r = Math.random() * 5; P.parts.emit(wr.x + Math.cos(a) * r, P.world.h(wr.x, wr.z) + 0.2, wr.z + Math.sin(a) * r, 0, 3 + Math.random() * 5, 0, Math.random() < 0.5 ? COL.curse : COL.curseB, 0.6, 1.5, 0.4); }
      if (wr.rise > 3.2) { wr.state = 'idle'; if (!this.off) this.start('wraith'); } }
    if (wr.m.root.visible) this.poseWraith(wr, dt, null, pl.pos);
  }
  poseWraith(wr, dt, banishT, face) {
    const m = wr.m, t = this.p.S.t, gy = this.p.world.h(wr.x, wr.z);
    const k = wr.state === 'rising' ? Math.min(1, wr.rise / 3.2) : 1, hover = -7 * (1 - k * k * (3 - 2 * k)) + 1.2 + Math.sin(t * 1.1) * 0.4 + (banishT ? banishT * 1.5 : 0);
    m.root.position.set(wr.x, gy + hover, wr.z); m.root.rotation.y = Math.atan2(face.x - wr.x, face.z - wr.z);
    wr.cast = Math.max(0, (wr.cast || 0) - dt * 1.5); wr.slamUp = Math.max(0, (wr.slamUp || 0) - dt * 0.9);
    for (const a of m.arms) { a.sh.rotation.x = -0.3 + Math.sin(t * 1.3 + a.s) * 0.15 - wr.cast * 1.3 - wr.slamUp * 2.4; a.sh.rotation.z = a.s * (0.25 + Math.sin(t * 0.9) * 0.1 + wr.cast * 0.5); a.el.rotation.x = -0.4 - Math.sin(t * 1.7 + a.s) * 0.2 + wr.slamUp * 0.8; }
    m.head.rotation.x = Math.sin(t * 0.7) * 0.08; m.halo.rotation.z += dt * 0.3; m.body.rotation.z = Math.sin(t * 0.8) * 0.05;
    m.stones.forEach((s, i) => { const a = t * 0.6 + i / 8 * 6.28; s.position.set(Math.cos(a) * 3.2, 3 + Math.sin(a * 2 + i) * 1.2, Math.sin(a) * 3.2); s.rotation.set(t + i, t * 0.7, 0); });
    m.M.uniforms.uHit.value = 0;
    if (banishT != null) { m.M.uniforms.uFade.value = Math.min(1, banishT / 3); m.tMat.uniforms.uFade.value = Math.min(1, banishT / 2.5); }
  }
  // ---------------------------------------------------------------- the camera (the test meadow's lessons)
  camera(dt) {
    const S = this.p.S, st = this.stage; if (!st) return;
    const f = this.camFocus; if (f) f.t += dt;
    let shot = st.shots.wide;
    if (f && f.menu && this.menuFor) shot = st.menuShot || (st.menuShot = this.fitMenu());
    else if (f && f.w && !f.wide && f.foe && f.t < f.len) {       // she casts: from behind her shoulder, she and her target both in view
      const i = this.heroes.findIndex(h => h.w === f.w), j = this.foes.indexOf(f.foe);
      if (i >= 0 && j >= 0) shot = st.shots.cast[i][j];
    }
    const pos = shot.pos.toArray(), look = shot.look.toArray();
    const cur = S.freeCam;
    if (!cur || this.snapCam) { S.freeCam = { pos, look }; this.snapCam = false; }
    else { const k = Math.min(1, dt * 3); for (let i = 0; i < 3; i++) { cur.pos[i] += (pos[i] - cur.pos[i]) * k; cur.look[i] += (look[i] - cur.look[i]) * k; } }
  }
  // her menu covers the lower screen: the whole stage, fitted above it (measured from the menu as it stands)
  fitMenu() {
    const P = this.p, st = this.stage, L = st.L, box = { x: F.stage.menuBox.x, y: [F.stage.menuBox.y[0], F.stage.menuBox.y[1]] };
    const r = this.el.menu.getBoundingClientRect(); if (r.height > 0) box.y[0] = Math.max(box.y[0], 1 - 2 * r.top / innerHeight + 0.04);
    const s = fitShot(P.camera, P.world, [...L.hp.flat(), ...L.fp.flat()], L.dir, L.fk === 'wraith' ? F.stage.pitchWraith : F.stage.pitchWide, box);
    this.hider.hide(inTheWay(P, L, { wide: s }, chooseStageBlk(st)).hit);
    return s;
  }
  // ---------------------------------------------------------------- the screen: only what is needed
  ui() {
    if (!document.getElementById('fight-css')) { const s = document.createElement('style'); s.id = 'fight-css'; s.textContent = CSS; document.head.appendChild(s); }
    const d = document.createElement('div'); d.id = 'fight'; d.className = 'gone';
    d.innerHTML = '<div class="ff-foes" id="ffFoes"></div><div class="ff-say" id="ffSay"></div><div class="ff-menu gone" id="ffMenu"></div><div class="ff-party" id="ffParty"></div>';
    document.body.appendChild(d);
    this.el = { root: d, foes: d.querySelector('#ffFoes'), party: d.querySelector('#ffParty'), menu: d.querySelector('#ffMenu'), say: d.querySelector('#ffSay') };
    for (const ev of ['touchstart', 'mousedown']) this.el.menu.addEventListener(ev, e => e.stopPropagation());
    this.el.menu.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled || !this.menuFor) return;
      if (b.dataset.back) return this.openMenu(this.menuFor);
      if (b.dataset.foe != null) { this.emit('fightTarget'); return this.doIt(this.menuFor, this.picked, this.foes[+b.dataset.foe]); }
      this.pick(b.dataset.sp);
    });
  }
  paint(all) {
    const P = this.p; if (!this.heroes) return; if (!all && P.S.frame % 3) return;
    this.el.foes.innerHTML = this.foes.map(u => `<div class="ff-foe${u.hp <= 0 ? ' down' : ''}">${u.name}${u.wr ? ` · threads ${u.threadsLeft ?? u.threads}${u.frayed ? ' · frayed' : ''}` : ''}<i><b style="width:${Math.round(u.hp / u.max * 100)}%"></b></i></div>`).join('');
    this.el.party.innerHTML = this.heroes.map(h => `<div class="ff-row${h === this.menuFor ? ' turn' : ''}${h.down ? ' down' : ''}"><span>${NAME[h.kind]}</span><span class="lt"><i><b style="width:${Math.max(0, h.w.light)}%"></b></i></span><span class="gg"><i><b style="width:${Math.round(h.gauge * 100)}%"></b></i></span></div>`).join('');
  }
  say(m, ms = 1500) { const e = this.el.say; e.textContent = m; e.style.opacity = 1; clearTimeout(this._say); this._say = setTimeout(() => { e.style.opacity = 0; }, this.fast ? 50 : ms); }
  num(p, text, color) {
    const v = p.clone().project(this.p.camera); if (v.z > 1) return;
    const e = document.createElement('div'); e.className = 'ff-num'; e.textContent = text; e.style.color = color;
    e.style.left = ((v.x * 0.5 + 0.5) * innerWidth - 10) + 'px'; e.style.top = ((-v.y * 0.5 + 0.5) * innerHeight - 20) + 'px'; this.el.root.appendChild(e);
    requestAnimationFrame(() => { e.style.transform = 'translateY(-30px)'; e.style.opacity = 0; }); setTimeout(() => e.remove(), 1100);
  }
  summary() { return { open: this.open, kind: this.kind, foes: (this.foes || []).map(u => ({ name: u.name, hp: Math.round(u.hp), max: u.max })), heroes: (this.heroes || []).map(h => ({ kind: h.kind, light: Math.round(h.w.light), gauge: +h.gauge.toFixed(2), down: h.down })), menu: this.menuFor ? this.menuFor.kind : null, result: this.result, E: { calm: Math.round(this.E.calm), walked: Math.round(this.E.walked), n: this.E.n, log: this.E.log }, wraith: this.wraith ? { state: this.wraith.state, beaten: this.wraith.beaten, x: Math.round(this.wraith.x), z: Math.round(this.wraith.z) } : null }; }
}
