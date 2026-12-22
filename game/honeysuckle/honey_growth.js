// The Honeysuckle Isle (Dec 22, 2026): what the witches carry in and out, her four notes, the climb, and the moment at her
// seat where every spell grows stronger for good. Christopher: "once the witches go to her Tower that should be like a point
// at which they get more power". No altar to light, no level, no XP: only the gift (game/shared/rules/spells.json gifts;
// altar_rules.js keeps it in the save), so the tower may stand anywhere on the journey (game/shared/journey.js LANDS).
// The Gear screen and its picture of the altar are every land's (growth_ui.js; copied from Northwood's north_growth.js).
//
// For testing, on the page address: ?fresh (arrive again), ?in=1 to 8 (start on that floor), ?bloom (after the gift).
import * as THREE from 'three';
import * as R from 'ea/rules/index.js';
import { lesserAltar } from 'ea/altars2/models.js';
import { BY_ID, builderFor } from 'ea/workshop/pieces.js';
import { pieceGeometry, pieceInstance } from 'ea/altars.js';
import { chime } from 'ea/altars2/levelup.js';
import { itemMesh } from '../shared/items3d.js';
import { candleGroup, tickCandles } from '../shared/candles3d.js';
import * as A from '../shared/altar_rules.js';
import { giftSpells } from '../shared/spell_rules.js';
import { makeGrowthUI } from '../shared/growth_ui.js';
import { BOSSES } from '../shared/boss_rules.js';
import { Journey, LAND as LANDINFO, next } from '../shared/journey.js';
import { tripOf } from './honey_trip.js';
import { fixNormals } from '../northwood/north_look.js';
import { TOWER, SEEN, toWorld } from './honey_layout.js';
import { NOTES, SAY } from './honey_words.js';
import ARRIVE from '../harvest/harvest_arrive.json';      // (a player who left Northwood, made by tools/harvest/arrive.mjs; without the gift, which is given here)

const { hypot, atan2, sin, cos, PI, min, max } = Math;
const QS = new URLSearchParams(location.search), TESTING = QS.has('in') || QS.has('bloom');
const wait = ms => new Promise(r => setTimeout(r, ms)), ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
export const SAVE_KEY = 'altars-of-thariea.honeysuckle.1', LAND = 'honeysuckle', GIFT = 'honeysuckle';
const CANDLE_RING = { deg: [0, 45, -45, 90, -90, 135, -135, 180], r: 1.2, scale: 1.5, k: 2.0 };

export class HoneyGrowth {
  // page: { scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, preset, toast, player(), ally(), pause(), resume(), fadeTo(fn) }
  constructor(page) {
    this.p = page; this.R = R; this.A = A; this.land = LAND; this.st = A.newGame(); this.events = []; this.toastQ = []; this.toastT = 0; this.played = 0; this.told = {};
    this.read = new Set(); this.sites = []; this.finds = []; this.places = []; this.found = new Set(); this.left = false; this.bosses = {}; this.saves = 0; this.wave = null;
  }
  has() { return !!(this.st.gifts || {})[GIFT]; }
  build() {
    const P = this.p, M = P.marks; this.L = M.P; this.places = [{ name: 'The Honeysuckle Tower', x: M.P.gate.x, z: M.P.gate.z, r: 14 }];
    this.view = this.menuView();
    this.ui = makeGrowthUI({
      R, st: () => this.st, toast: (m, ms) => this.say(m, ms),
      bossLine: () => Object.entries((this.journey && this.journey.beaten) || {}).map(([k, v]) => `${(LANDINFO[k] || {}).place || k}: beaten on ${BOSSES.names[v] || v}`).join(' · '),
      pause: () => P.pause(), resume: () => P.resume(),
      hold: on => { P.S.hold = on; P.S.panelBusy = on; P.input.keys = {}; P.input.x = P.input.y = 0; },
      hud: on => this.hud(on), freeCam: v => { P.S.freeCam = v; P.S.snap = true; }, witchesAt: () => { }, view: this.view, spots: () => this.candleSpots(null), spotR: CANDLE_RING.r,
      setHere: () => { }, saved: why => this.save(why), ritual: async () => { }, onChange: () => { },
    });
    const corner = document.querySelector('#hud .corner');
    if (corner && !document.getElementById('bGear')) { const b = document.createElement('button'); b.id = 'bGear'; b.textContent = 'Gear'; corner.insertBefore(b, corner.firstChild); b.addEventListener('click', () => this.openGear()); }
    addEventListener('keydown', e => { if (!P.S.started || P.S.talking || this.card) { if (this.card && /^(KeyE|Escape|Enter|Space)$/.test(e.code)) { e.preventDefault(); this.closeNote(); } return; }
      if (e.code === 'KeyE' && !this.ui.gear.isOpen()) this.ui.fire(); if (e.code === 'KeyG' && !this.ui.gear.isOpen()) this.openGear(); });
    this.storage(); const carried = TESTING ? null : Journey.read(LAND);
    if (QS.has('fresh')) this.forget(); else if (carried && this.savedTrip() !== tripOf(carried)) this.forget();
    if (TESTING || QS.has('fresh') || !this.load()) this.arrive(carried);
    if (this.has()) { M.setBloom(1); }
    if (QS.has('bloom')) this.give(true);
    if (QS.has('in')) { const k = min(8, max(1, +QS.get('in') || 1)); this.starting = M.loadInside().then(() => this.putOn(k)); }
  }
  hud(on) { const P = this.p; for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.toggle('gone', !on); } if (!on) { this.ui.prompt(''); const t = document.getElementById('toast'); if (t) t.classList.remove('on'); } }
  // ---------------------------------------------------------------- arriving, and sailing on
  arrive(carried = null) {
    const by = carried && carried.rules ? 'journey' : 'baked', r = A.load(by === 'journey' ? carried.rules : ARRIVE.save); this.st = r.st; if (by === 'baked') delete this.st.gifts[GIFT];
    this.arriveProblems = [...(r.problems || []), ...this.knownOnly()]; this.arrived = { level: this.st.level, xp: this.st.xp, by };
    this.journey = { beaten: { ...((carried && carried.beaten) || {}) }, lowest: carried && carried.lowest, lands: [...((carried && carried.lands) || ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood'])], t: (carried && carried.t) || 0, told: { ...((carried && carried.told) || {}) } };
    if (!this.journey.lowest) delete this.journey.lowest; this.trip = carried ? tripOf(carried) : null; this.events.push({ t: 0, what: 'arrived', level: this.st.level, by });
  }
  knownOnly() {
    const out = [], al = this.st.altars && this.st.altars[0]; if (!al) return out;
    const keep = al.pieces.filter(p => R.D.items[p.item] && R.D.pieces[p.kind]); if (keep.length === al.pieces.length) return out;
    for (const p of al.pieces) if (!keep.includes(p)) out.push(`An altar piece this land does not know was taken off the altar: ${p.item}.`);
    al.pieces = keep; return out;
  }
  savedTrip() { try { const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return o && o.v === 1 ? (o.trip || null) : undefined; } catch (_) { return undefined; } }
  carriedOut() { const J = this.journey || {}; return { ...J, rules: A.save(this.st), beaten: { ...(J.beaten || {}) }, lands: [...(J.lands || [])], t: Math.round(((J.t || 0) + this.played / 60) * 10) / 10, from: LAND }; }
  onward() { return next(LAND) || LANDINFO.harvest; }
  // ---------------------------------------------------------------- an altar's things, as the Gear screen shows them (north_growth.js)
  slots(site, n) {
    const top = site.model.top.y + 0.004, out = [], span = min(site.kind === 'great' ? 1.3 : 1.0, 0.26 * (n - 1));
    for (let i = 0; i < n; i++) out.push({ x: n > 1 ? -span / 2 + span * i / (n - 1) : 0, y: top, z: n > 2 ? (i % 2 ? -0.13 : 0.1) : 0 });
    return out;
  }
  pieceObject(id, site, i) {
    const I = R.D.items[id], M = I.model || {};
    if (M.glb) { const m = itemMesh(M.glb); if (m) return { obj: m, tris: m.userData.tris }; }
    const def = BY_ID[M.ea || 'candle'];
    const G = pieceGeometry(builderFor(def), 7 + i * 13, { ...defaultOpts(def), ...(M.opts || {}) }, def.secs || null, def.center || null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);
    const inst = pieceInstance(G, site ? site.model.mats : null);
    const b = G.box, wide = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, 1e-3), tall = Math.max(b.max.y - b.min.y, 1e-3);
    inst.grp.scale.setScalar(M.size || Math.min(1, 0.24 / wide, 0.36 / tall));
    return { obj: inst.grp, tris: G.tris };
  }
  candleObject(id, site, i, k = CANDLE_RING.k) {
    const I = R.D.items[id];
    if (I.candleModel) { const g = candleGroup(I.candleModel, { k }); if (g) return { obj: g, tris: g.userData.tris }; }
    const M = I.groundModel || I.model || {}, def = BY_ID[M.ea || 'candle'];
    const G = pieceGeometry(builderFor(def), 7 + i * 13, { ...defaultOpts(def), ...(M.opts || {}) }, def.secs || null, def.center || null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);
    const inst = pieceInstance(G, site.model.mats); inst.grp.scale.setScalar(CANDLE_RING.scale);
    return { obj: inst.grp, tris: G.tris };
  }
  candleSpots() { return CANDLE_RING.deg.map(d => { const a = d * PI / 180; return { x: sin(a) * CANDLE_RING.r, z: cos(a) * CANDLE_RING.r, y: 0 }; }); }
  dress(site, plan) {
    const host = site.model.table || site.model.grp, ring = site.model.grp;
    if (site.pieces) { host.remove(site.pieces); site.pieces = null; }
    if (site.candles) { ring.remove(site.candles); site.candles = null; }
    if (!plan) return;
    const spots = this.candleSpots(site.flat ? null : site);
    const g = new THREE.Group(), at = this.slots(site, plan.pieces.length); let tris = 0;
    plan.pieces.forEach((id, i) => { const p = this.pieceObject(id, site, i); p.obj.position.set(at[i].x, at[i].y, at[i].z); p.obj.rotation.y = (i % 2 ? -0.25 : 0.2); g.add(p.obj); tris += p.tris; });
    const gc = new THREE.Group(); let ct = 0;
    plan.candles.forEach((c, i) => { const sp = spots[c.spot], p = this.candleObject(c.item, site, i); p.obj.position.set(sp.x, sp.y, sp.z); p.obj.rotation.y = c.spot * 1.3; gc.add(p.obj); ct += p.tris; });
    g.userData.tris = tris; gc.userData.tris = ct; host.add(g); ring.add(gc); site.pieces = g; site.candles = gc;
  }

  menuView() {
    const self = this, P = this.p; let scene = null, cam = null, site = null, raf = 0, t0 = 0;
    function make() {
      scene = new THREE.Scene(); scene.background = new THREE.Color('#1a0f26');
      scene.add(new THREE.HemisphereLight('#c9b8ff', '#2a1a20', 1.6)); const d = new THREE.DirectionalLight('#ffe2c0', 1.8); d.position.set(2, 4, 3); scene.add(d);
      const lit = { value: 1 }, model = lesserAltar({ region: 'northwood', lit, raised: 1, seed: 3 });
      const lights = []; model.grp.traverse(o => { if (o.isLight) lights.push(o); }); for (const l of lights) l.parent.remove(l);
      if (model.raise) model.raise(1);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshStandardMaterial({ color: '#2b2335', roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.y = -0.005;
      scene.add(ground); scene.add(model.grp);
      site = { id: 'menu', kind: 'lesser', x: 0, y: 0, z: 0, rot: 0, model, lit, flat: true };
      cam = new THREE.PerspectiveCamera(42, 1, 0.05, 50);
    }
    function frame() {
      raf = requestAnimationFrame(frame);
      const t = (performance.now() - t0) / 1000, tall = innerWidth < innerHeight, top = site.model.top.y, a = 0.35 * sin(t * 0.25);
      cam.aspect = innerWidth / innerHeight; cam.fov = tall ? 50 : 40; cam.updateProjectionMatrix();
      const r = tall ? 5.6 : 3.8; cam.position.set(sin(a) * r + (tall ? 0 : 1.1), top + (tall ? 2.5 : 1.4), cos(a) * r);
      cam.lookAt(tall ? 0 : 1.1, top - (tall ? 2.0 : 0.4), 0);
      site.model.update && site.model.update(1 / 60, t); tickCandles(t);
      P.renderer.info.reset(); P.renderer.render(scene, cam);
      self.viewTris = P.renderer.info.render.triangles;
    }
    return {
      open(plan) { if (!scene) make(); self.dress(site, plan); t0 = performance.now(); cancelAnimationFrame(raf); frame(); },
      show(plan) { if (site) self.dress(site, plan); },
      close() { cancelAnimationFrame(raf); raf = 0; },
      get site() { return site; },
    };
  }
  // ---------------------------------------------------------------- what she is standing at
  nearest() {
    const P = this.p, M = P.marks, w = P.player(), x = w.pos.x, z = w.pos.z, y = w.pos.y, k = M.floorOf(w.pos); let best = null, bd = 1e9; const take = (d, o) => { if (d < bd) { bd = d; best = o; } };
    if (!k) {
      { const g = M.gate.out, d = hypot(x - g.x, z - g.z); if (d < 2.6 && Math.abs(y - g.y) < 2) take(d, { what: 'in' }); }
      { const s = M.P.landing, d = hypot(x - s.x, z - s.z); if (d < 9 && (this.wasUp || this.has())) take(d, { what: 'ship' }); }
      return best;
    }
    const D = M.walk.door.p, o = toWorld(D[0], D[2]), dd = hypot(x - o.x, z - o.z); if (k === 1 && dd < 1.7) take(dd + 0.6, { what: 'out' });
    for (const n of M.notes) if (n.floor === k) { const d = hypot(x - n.x, z - n.z); if (d < 2.5) take(d - 0.8, { what: 'note', n }); }
    if (k === 8 && !this.has()) { const s = toWorld(0, 1.9), d = hypot(x - s.x, z - s.z); if (d < 3.4) take(d, { what: 'seat' }); }
    return best;
  }
  label(n) { return !n ? '' : n.what === 'in' ? SAY.goIn : n.what === 'out' ? SAY.goOut : n.what === 'note' ? SAY.read : n.what === 'seat' ? SAY.seat : SAY.board; }
  act(n) { if (!n) return; if (n.what === 'in') this.goIn(); else if (n.what === 'out') this.goOut(); else if (n.what === 'note') this.openNote(n.n); else if (n.what === 'seat') this.atHerSeat(); else this.endCard(); this.lastNear = null; }
  stand(x, z, y, yaw, dist) { const P = this.p, fx = sin(yaw), fz = cos(yaw); [[P.player(), 0], [P.ally(), 1]].forEach(([w, i]) => { w.pos.set(x + (i ? fz * -1.25 - fx * 0.4 : 0), y, z + (i ? fx * 1.25 - fz * 0.4 : 0)); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.dashT = 0; w.yaw = yaw; }); P.S.camYaw = yaw; if (dist) P.S.camDist = dist; P.S.snap = true; }
  putOn(k) { const M = this.p.marks, D = M.walk.door.p, h = TOWER.y + M.lift + 2.4 + 6 * (k - 1), q = k === 1 ? toWorld(0, 5.2) : k === 8 ? toWorld(-0.6, 4.6) : toWorld(-4.6, 0.9), c = toWorld(0, 0); void D; this.stand(q.x, q.z, h, atan2(c.x - q.x, c.z - q.z), 4.2); M.update(0, this.p.camera.position, null, this.p.player().pos); }
  async goIn() { if (this.going) return; this.going = true; const P = this.p; await P.fadeTo(async () => { await P.marks.loadInside(); this.putOn(1); this.wasUp = true; }); this.going = false; this.ev('in'); this.save('in'); }
  // outside again they stand below the steps, 16 m from the gate: nearer, Kore (who keeps behind) and the camera would be in the door
  foot() { const P = this.p, G = P.marks.gate, o = G.out, d = hypot(o.x - G.x, o.z - G.z) || 1, x = o.x + (o.x - G.x) / d * 16, z = o.z + (o.z - G.z) / d * 16, f = P.solids.floor(x, o.y, z, 0.5, 8); return { x, z, y: max(f == null ? -1e9 : f, P.world.h(x, z)) }; }
  async goOut() { if (this.going) return; this.going = true; const P = this.p, g = this.foot(), s = P.marks.P.landing; await P.fadeTo(async () => this.stand(g.x, g.z, g.y, atan2(s.x - g.x, s.z - g.z), 6.5)); this.going = false; this.ev('out'); this.save('out'); }
  // ---------------------------------------------------------------- her notes, held up to read
  openNote(n) {
    if (this.card) return; const P = this.p, d = document.createElement('div'); d.id = 'herNote'; this.card = d; P.S.hold = true; P.S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; this.ui.prompt('');
    d.style.cssText = 'position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(10,6,18,.55);opacity:0;transition:opacity .35s;padding:22px;cursor:pointer';
    d.innerHTML = `<div style="width:min(390px,88vw);padding:34px 28px 22px;border-radius:5px;background:linear-gradient(160deg,#f6e9c9,#e3cd9c);color:#43202f;font:italic 25px/1.42 Georgia,serif;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.65),inset 0 0 50px rgba(150,96,40,.28);transform:rotate(-1.2deg)"><div>${n.text}</div>${n.after ? `<div style="font:17px/1.4 Georgia,serif;margin-top:20px;color:#7a5648">${n.after}</div>` : ''}<svg viewBox="0 0 120 34" width="120" style="margin-top:16px"><path d="M8 26Q60-6 112 26" fill="none" stroke="#6f7a3a" stroke-width="2"/><g fill="#e2992a"><ellipse cx="34" cy="13" rx="4" ry="9" transform="rotate(-18 34 13)"/><ellipse cx="60" cy="8" rx="4" ry="9"/><ellipse cx="86" cy="13" rx="4" ry="9" transform="rotate(18 86 13)"/></g></svg></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => { d.style.opacity = '1'; }); setTimeout(() => d.addEventListener('click', () => this.closeNote()), 250); this.noteAt = performance.now();
    if (!this.read.has(n.id)) { this.read.add(n.id); this.ev('note', { id: n.id }); this.save('note'); try { chime(); } catch (_) { } }
  }
  closeNote() { const d = this.card; if (!d || performance.now() - this.noteAt < 250) return; this.card = null; d.style.opacity = '0'; setTimeout(() => d.remove(), 350); this.p.S.hold = false; this.p.S.panelBusy = false; this.lastNear = null; }
  // ---------------------------------------------------------------- at her seat: they see her for a moment, and the tower blooms
  give(quiet) { this.st.gifts = { ...(this.st.gifts || {}), [GIFT]: true }; if (quiet) this.p.marks.setBloom(1); }
  shot(from, to, secs, look0, look1) { const P = this.p, t0 = performance.now(), fast = this.fast; return new Promise(res => { const step = () => { const t = fast ? 1 : min(1, (performance.now() - t0) / 1000 / secs), k = ease(t), mix = (a, b) => a.map((v, i) => v + (b[i] - v) * k); P.S.freeCam = { pos: mix(from, to), look: mix(look0, look1) }; if (t >= 1) res(); else setTimeout(step, 16); }; step(); }); }
  async atHerSeat() {
    if (this.scene || this.has()) return; const P = this.p, M = P.marks, V = M.vision, S = P.S; this.scene = 'see'; S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; this.hud(false); const fast = !!this.fast, W = ms => wait(fast ? 5 : ms);
    // they go round behind the empty seat, to the rail and the open sky
    const Y = TOWER.y + M.lift + 44.4, sa = sin(SEEN), ca = cos(SEEN), tall = innerWidth < innerHeight, at = (o, f) => toWorld(sa * f + ca * o, sa * o - ca * f), wide = tall ? 0.62 : 0.95, a = at(-wide, 8.0), b = at(wide, 8.0), out = at(0, 104); [[P.player(), a], [P.ally(), b]].forEach(([w, q]) => { w.pos.set(q.x, Y, q.z); w.vy = 0; w.ground = true; w.soar = false; w.yaw = atan2(out.x - q.x, out.z - q.z); });
    const pt = (x, y, z) => { const q = toWorld(x, z); return [q.x, Y + y, q.z]; }, see = (o, y, f) => { const q = at(o, f); return [q.x, Y + y, q.z]; }, back = tall ? 5.7 : 6.0;
    const c0 = see(1.5, 2.3, back + 0.5), c1 = see(0, 1.6, back), l0 = see(-0.4, 1.4, 12), l1 = see(0, tall ? 13 : 15.6, 66);
    S.freeCam = { pos: c0, look: l0 }; S.snap = true; const go = this.shot(c0, c1, 3.6, l0, l1);
    this.ev('see'); try { chime(); } catch (_) { }
    await this.ramp(k => V.set(k), 0, 1, 3.4); await go; await W(3600);
    const go2 = this.ramp(k => V.set(k), 1, 0, 2.6); await W(1500); this.scene = 'bloom'; this.give(false);
    // the honeysuckle blooms gold, from the roots to the roof
    const far = tall ? 150 : 118, p0 = pt(26, -66, 74), p1 = pt(38, -8, far), q0 = pt(0, -72, 12), q1 = pt(0, 12, 0);
    await go2; this.ev('bloom'); const cam = this.shot(p0, p1, 9.5, q0, q1); this.bloomFx = true; await this.ramp(k => M.setBloom(k), 0, 1, 9.5); await cam; await W(1800); this.bloomFx = false;
    { const g = this.foot(), l = M.P.landing; this.stand(g.x, g.z, g.y, atan2(l.x - g.x, l.z - g.z), 6.5); this.wasUp = true; }      // and they are down at the gate again, under the gold
    S.freeCam = null; S.snap = true; S.camYaw = P.player().yaw + PI; S.camPitch = -0.12; this.save('gift'); S.hold = false; S.panelBusy = false; this.scene = null; this.hud(true); this.say(SAY.gift, 7000); this.events.push({ t: S.t, what: 'gift', x: giftSpells(R.D, this.st) });
  }
  ramp(fn, a, b, secs) { const t0 = performance.now(), fast = this.fast; return new Promise(res => { const step = () => { const t = fast ? 1 : min(1, (performance.now() - t0) / 1000 / secs); fn(a + (b - a) * ease(t)); if (t >= 1) res(); else setTimeout(step, 16); }; step(); }); }
  // ---------------------------------------------------------------- Noi's ship, on to the next land
  endCard() {
    if (document.getElementById('gEnd')) return; const P = this.p, to = this.onward(), mins = Math.floor(this.played / 60), secs = Math.floor(this.played % 60), d = document.createElement('div'); d.id = 'gEnd';
    d.style.cssText = 'position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(14,8,22,.82);font-family:var(--serif,Georgia,serif);color:#efe6f7;padding:16px';
    const row = (a, b) => `<tr><td style="text-align:left;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18)">${a}</td><td style="text-align:right;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18);color:#ffe0a0;font-weight:700">${b}</td></tr>`;
    d.innerHTML = `<div style="width:min(420px,100%);border-radius:18px;padding:18px 18px 14px;background:rgba(26,12,38,.97);border:1px solid rgba(240,201,122,.5);text-align:center">
      <h2 style="margin:0 0 4px;font:700 28px var(--serif);color:#f6dfbc">The Honeysuckle Tower</h2><div style="color:#b9a6cf;font-size:15px;margin-bottom:10px">Noi's ship waits on the shore.</div>
      <table style="width:100%;border-collapse:collapse;font-size:17px;font-variant-numeric:tabular-nums">${row('Her notes read', `${this.read.size} of ${NOTES.length}`)}${row("Honeysuckle's gift", this.has() ? 'yours' : 'not yet: go up to her seat')}${row('Time here', `${mins} min ${String(secs).padStart(2, '0')} s`)}</table>
      <button class="gr-btn" id="gEndSail" style="width:100%;margin-top:14px;min-height:50px">Sail on to ${to.place}</button>
      <button class="gr-btn" id="gEndBack" style="width:100%;margin-top:8px;min-height:50px">Stay on the island</button></div>`;
    document.body.appendChild(d); P.pause(); this.left = true; this.save('left');
    d.querySelector('#gEndSail').onclick = () => { this.events.push({ t: P.S.t, what: 'sail', to: to.id }); this.sailed = this.carriedOut(); Journey.leave(to.id, this.sailed); };
    d.querySelector('#gEndBack').onclick = () => { d.remove(); P.resume(); };
  }
  // ---------------------------------------------------------------- every frame
  watch() { if (this.gearOpen && !this.ui.gear.isOpen() && !this.ui.viewing) { this.gearOpen = false; this.p.resume(); } }
  openGear() { const P = this.p; if (this.scene || this.card) return; this.ui.prompt(''); this.ui.gear.open(P.player().kind); P.pause(); this.gearOpen = true; }
  say(msg, ms = 2600) { this.toastQ.push([msg, ms]); }
  ev(n, d) { (this.evLog || (this.evLog = [])).push({ t: +this.p.S.t.toFixed(2), n, d: d || null }); if (this.evLog.length > 400) this.evLog.shift(); }
  deed() { return null; }
  update(dt) {
    const P = this.p, S = P.S, M = P.marks, w = P.player(); this.played += dt; tickCandles(S.t); this.toastT -= dt;
    if (this.scene || this.card) { const t = document.getElementById('toast'); if (t && this.scene) t.classList.remove('on'); } else if (this.toastT <= 0 && this.toastQ.length) { const [m, ms] = this.toastQ.shift(); P.toast(m, ms); this.toastT = min(ms, 2800) / 1000; }
    // gold motes: rising with the bloom, and a few always about the tower once it has bloomed; the kettle's steam; dust in the lamplight
    const E = (x, y, z, vx, vy, vz, c, s, l, dr) => P.parts.emit(x, y, z, vx, vy, vz, c, s, l, dr), rnd = (a, b) => a + (b - a) * Math.random();
    if (this.bloomFx) for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), y = M.wave.value - TOWER.y + rnd(-5, 4), r = 12 + 14 * Math.exp(-max(0, y) / 40) + rnd(-2, 7), q = toWorld(sin(a) * r, cos(a) * r); E(q.x, TOWER.y + max(0.5, y), q.z, sin(a) * 1.6, rnd(3, 9), cos(a) * 1.6, Math.random() < 0.7 ? [1, 0.7, 0.2] : [1, 0.9, 0.6], rnd(0.5, 1.5), rnd(1.2, 2.8), 0.6); }
    else if (this.has() && !M.indoors && Math.random() < dt * 22) { const a = rnd(0, 6.283), r = rnd(13, 30), q = toWorld(sin(a) * r, cos(a) * r); E(q.x, TOWER.y + rnd(1, 70), q.z, rnd(-0.4, 0.4), rnd(-0.5, 0.6), rnd(-0.4, 0.4), [1, 0.72, 0.24], rnd(0.3, 0.7), rnd(2, 4), 0.4); }
    if (M.floorNow === 1) { const K = M.walk.kettle, s = K.spout || [0.18, 0.15], cr = cos(K.rot), sr = sin(K.rot), q = toWorld(K.p[0] + s[0] * cr, K.p[2] - s[0] * sr); if (Math.random() < dt * 16) E(q.x, TOWER.y + M.lift + K.p[1] + s[1], q.z, rnd(-0.03, 0.05), rnd(0.25, 0.5), rnd(-0.03, 0.05), [0.42, 0.4, 0.44], rnd(0.12, 0.26), rnd(0.9, 1.6), 0.5); }
    if (M.floorNow && Math.random() < dt * 7) { const q = toWorld(rnd(-6, 6), rnd(-6, 6)); E(q.x, w.pos.y + rnd(0.3, 3.4), q.z, rnd(-0.1, 0.1), rnd(-0.03, 0.08), rnd(-0.1, 0.1), [0.8, 0.6, 0.35], 0.06, 4, 0.2); }
    // a glimmer on each note not yet read
    if (M.ready && S.frame % 2 === 0) for (const n of M.notes) if (n.floor === M.floorNow && !this.read.has(n.id) && Math.random() < dt * 10) E(n.x + n.nx * 0.06 + rnd(-0.12, 0.12), n.y + rnd(-0.14, 0.14), n.z + n.nz * 0.06 + rnd(-0.12, 0.12), n.nx * 0.12, 0.22, n.nz * 0.12, [1, 0.8, 0.35], 0.09, 1.1, 0.5);
    if (S.frame % 6 === 0) {
      const g = M.gate, d = hypot(w.pos.x - g.x, w.pos.z - g.z); if (d < 70 && !M.opening) M.loadInside();
      if (d < 60) this.wasUp = true;
      if (!this.found.size && hypot(w.pos.x - this.places[0].x, w.pos.z - this.places[0].z) < 14) this.found.add(this.places[0].name);
      const n = S.talking || S.hold || this.scene || this.card || this.ui.gear.isOpen() ? null : this.nearest(); this.lastNear = n; this.ui.prompt(this.label(n), () => this.act(this.lastNear));
    }
    if (!this.told.tip && S.t > 5) { this.told.tip = 1; this.say(SAY.arrive, 5200); }
    if (this.noSave === true && !this.told.noSave) { this.told.noSave = 1; this.say(SAY.noSave, 5200); }
    this.ui.tick();
  }
  // ---------------------------------------------------------------- saving
  storage() { try { const k = '__altars_test__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); this.noSave = false; } catch (_) { this.noSave = true; } if (TESTING) this.noSave = this.noSave || 'testing'; }
  snapshot() { return { v: 1, when: Date.now(), land: LAND, rules: A.save(this.st), read: [...this.read], left: this.left, played: Math.round(this.played * 10) / 10, told: { ...this.told }, floor: this.p.marks.floorNow || 0, wasUp: !!this.wasUp, cast: this.cast ? this.cast.save() : null, castTold: this.cast ? { ...this.cast.told } : {}, trip: this.trip || null, journey: this.journey }; }
  save(why) { if (this.noSave) return false; try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.snapshot())); this.saves++; this.events.push({ t: this.p.S.t, what: 'saved', why }); return true; } catch (_) { this.noSave = true; return false; } }
  forget() { try { localStorage.removeItem(SAVE_KEY); } catch (_) { } }
  load() {
    if (this.noSave) return false; let o = null; try { o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (_) { o = null; } if (!o || o.v !== 1) return false;
    const P = this.p, r = A.load(o.rules); this.st = r.st; this.loadProblems = [...(r.problems || []), ...this.knownOnly()]; for (const n of o.read || []) this.read.add(n); this.told = { ...(o.told || {}) }; this.played = o.played || 0; this.left = !!o.left; this.wasUp = !!o.wasUp;
    this.trip = o.trip || null; this.journey = o.journey || { beaten: {}, lands: [], t: 0, told: {} }; this.savedCast = o.cast || null; this.savedCastTold = o.castTold || {};
    if (o.wasUp) { const g = this.foot(), s = P.marks.P.landing; this.stand(g.x, g.z, g.y, atan2(s.x - g.x, s.z - g.z)); if (o.floor > 0 && o.floor <= 8) this.starting = P.marks.loadInside().then(() => this.putOn(o.floor)); }
    this.loaded = { when: o.when, level: this.st.level }; this.say(SAY.back, 2600); return true;
  }
  startOver() { this.forget(); const u = new URL(location.href); u.searchParams.set('fresh', '1'); location.replace(u.toString()); }
  panelBox() {
    const d = document.createElement('div'); d.innerHTML = `<h4 style="margin:12px 0 4px;color:#f0c97a">The Honeysuckle Tower</h4><div class="note" id="tpHoney"></div><div class="row" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<button data-h="${k}" style="flex:1 1 21%">Floor ${k}</button>`).join('')}<button data-h="gift" style="flex:1 1 45%">Give the gift</button><button data-h="none" style="flex:1 1 45%">Take it back</button><button data-h="over" style="flex:1 1 100%">Start over</button></div>`;
    const paint = () => { const e = d.querySelector('#tpHoney'); if (e) e.textContent = `Notes ${this.read.size} of 4 · gift ${this.has() ? 'yes' : 'no'}`; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h; if (h === 'gift') this.give(true); else if (h === 'none') { delete this.st.gifts[GIFT]; this.p.marks.setBloom(0); } else if (h === 'over') this.startOver(); else this.p.marks.loadInside().then(() => this.putOn(+h)); paint(); }); setInterval(paint, 1000); paint(); return d;
  }
  summary() { const s = this.st; return { level: s.level, xp: s.xp, gifts: { ...s.gifts }, k: giftSpells(R.D, s), read: [...this.read], left: this.left, played: this.played, saves: this.saves, noSave: this.noSave, arrived: this.arrived || null, loaded: this.loaded || null, learned: { io: [...s.witches.io.learned], kore: [...s.witches.kore.learned] } }; }
}
function defaultOpts(def) { const o = {}; for (const [k, v] of Object.entries(def.opts || {})) o[k] = v[0]; return o; }
