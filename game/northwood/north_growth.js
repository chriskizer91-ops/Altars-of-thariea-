// Northwood, step 3: the growing (Altars of Thariea, Dec 14, 2026; Chapter V, "Midnight"). Made from Mirrormere's
// mere_growth.js (the same growing as Home Isle's, read its header), on Northwood, for level 10. The rite (the Owl's Rite at
// the carved owl perch, teaching Owl's Eye) and casting are north_cast.js and north_rite.js, hung on this.cast; the lessons
// are this.lessons, and every new thing a player meets is sent through ev(). What is Mirrormere's own is taken out (the
// lake, the dive, the drowned island); what is Northwood's own is marked "Northwood".
//
//   - ARRIVING: what the witches carry in on Noi's ship (game/shared/journey.js) when they came by it; with nothing carried,
//     a player who left the Heartwood (north_arrive.json, made by tools/northwood/arrive.mjs): level 10, the altar set
//     with 12 pieces and 10 candles.
//   - THE ONE ALTAR (shared rules, unchanged: game/shared/altar_rules.js): at level L, L + 2 pieces and L candles.
//   - LEVELS: Northwood is one level (10). The witches arrive at it, so its bar is stopped from the start: the great altar
//     must be lit to grow (north_levels.json barStop 10). XP here teaches (findPlace 20, lightAltar 15, solveRite).
//   - SEVEN CAMP ALTARS (north_layout.js campSpots; the first near the start), asleep until "Raise the camp altar".
//   - THE FINDS (north_finds.json): the Wolf's-Tooth Scythe in the charcoal clearing nearest the start; the Antler Bangle in
//     the ring of the oldest pines, where the Bare Crown will fall (step 4). No Northwood altar pieces (no models yet).
//   - THE GREAT ALTAR in Eldergrove (the model north_marks.js placed): ten dark candle holders (level 10), lit at level 10
//     with the Owl's Rite done for level 11, the wind easing on the ridges toward Harvest Downs, one plain end card on
//     leaving. The gate boss (the Bare Crown, step 4) is one condition: north_levels.json asks.bareCrown, this.bareCrownCut.
//   - SAVING into the browser in the same shape Home Isle saves (snapshot()), under Northwood's own key.
// Every position comes from the places' data (north_layout.js via marks.P, marks.camps) and the land's height function,
// never from a model, so the land can be dressed again without moving any of it. No lights are added.
//
// For testing, on the page address: ?level=11 (the great altar lit at once, with the rite), ?xp=500 (that much XP),
// ?have=all (carry everything, every camp altar raised), ?fresh (forget what was saved, arrive again). Any test switch
// starts a game that is not saved.
import * as THREE from 'three';
import * as R from 'ea/rules/index.js';
import { lesserAltar } from 'ea/altars2/models.js';
import { BY_ID, builderFor } from 'ea/workshop/pieces.js';
import { pieceGeometry, pieceInstance, KIT } from 'ea/altars.js';
import { lathe } from 'ea/kit.js';
import { WALL } from 'ea/regions/region.js';
import { chime } from 'ea/altars2/levelup.js';
import { WL } from 'ea/world.js';
import { itemMesh } from '../shared/items3d.js';
import { candleGroup, tickCandles, setLit as candleLit } from '../shared/candles3d.js';
import * as A from '../shared/altar_rules.js';
import { makeGrowthUI } from '../shared/growth_ui.js';
import { BOSSES } from '../shared/boss_rules.js';
import { Journey, next as nextLand } from '../shared/journey.js';
const ONWARD = nextLand('northwood');      // (Dec 22, 2026: the Honeysuckle Isle, between Northwood and Harvest Downs)
import { tripOf } from './north_trip.js';      // (the journey: arriving from the Heartwood, leaving for Harvest Downs)
import { fixNormals } from './north_look.js';
import FINDS from './north_finds.json';
import ARRIVE from './north_arrive.json';
import { greatSlots, greatSpots, greatView, greatStand, greatHolders } from '../shared/epic_great.js';

const { hypot, atan2, sin, cos, PI, min, max } = Math;
const QS = new URLSearchParams(location.search);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const wait = ms => new Promise(r => setTimeout(r, ms));
const NAME = { io: 'Io', kore: 'Kore' };
const TESTING = ['xp', 'level', 'have'].some(k => QS.has(k));
export const SAVE_KEY = 'altars-of-thariea.northwood.3';
export const LAND = 'northwood';
// (isle_growth.js) the great altar's dark candle holder: an iron stand with a dish, 0.55 m tall
const BUILDS = {
  holder(A_) { A_.add(lathe([[0.001, 0], [0.16, 0.0], [0.17, 0.03], [0.06, 0.06], [0.035, 0.12], [0.03, 0.46], [0.05, 0.5], [0.16, 0.53], [0.17, 0.555], [0.001, 0.545]], 18), KIT.IRON, 0); },
};
// (isle_growth.js) the candle spots round a camp altar; his drip candles on the ground 2 times their size, in the great
// altar's holders 3 times. Northwood: the great altar's ten holders stand in an arc 3 m out in front of it, 20 degrees apart
// (Mirrormere's five stood 30 degrees apart; ten at 30 would reach round behind it)
export const CANDLE_RING = { deg: [0, 45, -45, 90, -90, 135, -135, 180], r: 1.2, scale: 1.5, k: 2.0, great: 3.0, holderR: 3.0, holderStep: 20 };
// a find lying on the ground: its model at its own size, turned a little (pieces' stand-ins are hand-sized)
const FIND_SIZE = 1.0;

export class NorthGrowth {
  // page: { scene, world, solids, marks, parts, camera, renderer, U, S, input, touch, preset, toast, player(), ally(), pause(), resume() }
  constructor(page) {
    this.p = page; this.R = R; this.A = A; this.land = LAND;
    this.st = A.newGame();
    this.found = new Set(); this.taken = new Set(); this.events = [];
    this.toastQ = []; this.toastT = 0; this.played = 0; this.told = {};
    this.greatStood = 0; this.eased = false; this.left = false; this.saves = 0;
    this.bareCrownCut = false;      // step 4: the gate boss cut loose (with north_levels.json asks.bareCrown, the great altar asks it first)
  }
  build() {
    const P = this.p, W = P.world, M = P.marks, h = (x, z) => W.h(x, z);
    this.cullD = P.preset === 'phone' ? [140, 260] : [300, 420];
    this.L = M.P;                                  // the places' data (north_layout.js placeSpots)
    // ---- the seven camp altars (north_layout.js campSpots) and the great altar in Eldergrove
    this.sites = M.camps.spots.map((s, i) => {
      const lit = { value: 0 }, model = lesserAltar({ region: LAND, lit, raised: 0, seed: i + 3 });
      const lights = []; model.grp.traverse(o => { if (o.isLight) lights.push(o); }); for (const l of lights) l.parent.remove(l);
      const gy = h(s.x, s.z); model.grp.position.set(s.x, gy, s.z); model.grp.rotation.y = s.rot; P.scene.add(model.grp);
      const o = { id: s.id, kind: 'lesser', x: s.x, z: s.z, rot: s.rot, y: gy, model, lit, raised: false, rising: null, reach: 3.2, pieces: null, n: i + 1 };
      o.view = () => this.siteView(o); return o;
    });
    { const I = this.L.great, G = M.great;
      const g = { id: LAND, kind: 'great', x: G.x, z: G.z, rot: I.face, y: G.y, model: G.model, lit: G.lit, raised: true, rising: null, reach: 7.0, pieces: null };
      g.view = () => this.siteView(g); this.sites.push(g); this.great = g; }
    this.holders();
    // ---- the finds (north_finds.json)
    this.finds = [];
    for (const f of FINDS.gear) { if (!R.D.gear[f.gear]) continue; const at = this.placeAt(f); if (at) this.finds.push({ kind: 'gear', id: f.gear, name: R.D.gear[f.gear].name, at: f.at, level: f.level, after: f.after || null, under: !!(f.under || at.under), ...at }); }
    for (const f of FINDS.pieces) { if (!R.D.items[f.item]) continue; const at = this.placeAt(f); if (at) this.finds.push({ kind: 'piece', id: f.item, name: R.D.items[f.item].name, at: f.at, level: f.level, under: !!(f.under || at.under), ...at }); }
    this.finds.forEach((f, i) => { f.n = i; });
    for (const s of this.sites) s.waiting = this.finds.filter(f => f.site === s);
    this.findModels();
    this.places = FINDS.places.list.map(p => { const q = this.spotOf(p.at); return { name: p.name, x: q.x, z: q.z, r: p.r, under: !!p.under, say: p.say }; });
    this.wayOut();
    // ---- the screens (shared growth_ui.js, as Home Isle's)
    this.view = this.menuView();
    this.ui = makeGrowthUI({
      R, st: () => this.st, toast: (m, ms) => this.say(m, ms),
      bossLine: () => Object.entries(this.bosses || {}).map(([k, v]) => `${k === 'wraith' ? 'Blight Wraith' : k === 'bareCrown' ? 'the Bare Crown' : k}: beaten on ${BOSSES.names[v] || v}`).join(' · '),
      pause: () => P.pause(), resume: () => P.resume(),
      hold: on => { P.S.hold = on; P.S.panelBusy = on; P.input.keys = {}; P.input.x = P.input.y = 0; },
      hud: on => { for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.toggle('gone', !on); } if (!on) { this.ui.prompt(''); const t = document.getElementById('toast'); if (t) t.classList.remove('on'); } },
      freeCam: v => { P.S.freeCam = v; P.S.snap = true; },
      witchesAt: site => this.witchesAt(site),
      view: this.view, spots: () => this.candleSpots(null), spotR: CANDLE_RING.r,
      setHere: site => { this.shownAt = null; this.showSet(site); site.lit.value = max(site.lit.value, 0.9); this.events.push({ t: P.S.t, what: 'set', level: this.st.level, at: site.id }); },
      saved: why => this.save(why),
      ritual: (site, secs) => this.ritual(site, secs),
      onChange: () => { },
    });
    // the Gear button (the one new button on the play screen, as Home Isle's)
    const corner = document.querySelector('#hud .corner');
    if (corner && !document.getElementById('bGear')) { const b = document.createElement('button'); b.id = 'bGear'; b.textContent = 'Gear'; corner.insertBefore(b, corner.firstChild); b.addEventListener('click', () => this.openGear()); }
    addEventListener('keydown', e => {
      if (!P.S.started || P.S.talking) return;
      if (e.code === 'KeyE' && !this.ui.building && !this.ui.gear.isOpen()) this.ui.fire();
      if (e.code === 'KeyG' && !this.ui.building && !this.ui.gear.isOpen()) this.openGear();
    });
    // ---- what was kept from last time, or arriving, or the test switches
    this.storage();
    // the journey: what the witches carry in (game/shared/journey.js), when they came by Noi's ship. A save of this land
    // from the same trip is kept; a new trip starts Northwood again from what they carry now. With nothing carried, the
    // baked arrival (north_arrive.json).
    const carried = TESTING ? null : Journey.read(LAND);
    if (QS.has('fresh')) this.forget();
    else if (carried && this.savedTrip() !== tripOf(carried)) { this.forget(); this.newTrip = true; }
    if (TESTING || QS.has('fresh') || !this.load()) this.arrive(carried);
    this.testSwitches();
  }
  // ---------------------------------------------------------------- arriving (north_arrive.json)
  arrive(carried = null) {
    const by = carried && carried.rules ? 'journey' : 'baked';
    const r = A.load(by === 'journey' ? carried.rules : ARRIVE.save); this.st = r.st; this.arriveProblems = [...(r.problems || []), ...this.knownOnly()]; this.arrived = { level: this.st.level, xp: this.st.xp, by };
    // what travels on with them besides the rules: the settings gate bosses were beaten at (the cap), the lands done, minutes
    this.journey = { beaten: { ...((carried && carried.beaten) || {}) }, lowest: carried && carried.lowest, lands: [...((carried && carried.lands) || ['home-isle'])], t: (carried && carried.t) || 0, told: { ...((carried && carried.told) || {}) } };
    if (!this.journey.lowest) delete this.journey.lowest;
    this.trip = carried ? tripOf(carried) : null;
    this.events.push({ t: 0, what: 'arrived', level: this.st.level, xp: this.st.xp, by });
    // Altars (Dec 15, Frostcrown's fix brought to every land): pieces already learned on arriving were told so in the lands
    // before; without this the first XP here told every one of them again
    { const al = A.setAltar(this.st); if (al) for (const p of al.pieces) if (!A.isCandle(p.item) && A.pieceLearned(this.st, p.item)) this.told['done:' + p.item] = 1; }
  }
  // Northwood: a save carried in from a land whose tables this page does not have (Bogmire Fen's, the Heartwood's, until
  // tools/northwood/rules_plugin.mjs EARLIER names them) may hold altar pieces these rules do not know. The rules' load()
  // keeps the set altar as it was saved; here any piece it does not know is taken off it (the plan was already filtered),
  // so the altar's strength is counted from what this page knows. Returns what was taken off, in words, for the tests.
  knownOnly() {
    const out = [], al = this.st.altars && this.st.altars[0]; if (!al) return out;
    const keep = al.pieces.filter(p => R.D.items[p.item] && R.D.pieces[p.kind]); if (keep.length === al.pieces.length) return out;
    for (const p of al.pieces) if (!keep.includes(p)) out.push(`An altar piece this land does not know was taken off the altar: ${p.item}.`);
    al.pieces = keep; return out;
  }
  // the save's trip (which Noi's-ship arrival it started from), read without loading it
  savedTrip() { try { const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return o && o.v === 1 ? (o.trip || null) : undefined; } catch (_) { return undefined; } }
  // what the witches carry on to Harvest Downs (game/shared/journey.js): the rules save, the Bare Crown's setting, the time
  carriedOut() {
    const J = this.journey || {};
    let c = { ...J, rules: A.save(this.st), beaten: { ...(J.beaten || {}) }, lands: [...(J.lands || [])], t: Math.round(((J.t || 0) + this.played / 60) * 10) / 10, from: LAND };
    if (this.bosses && this.bosses.bareCrown) c = Journey.beat(c, LAND, this.bosses.bareCrown);
    return c;
  }
  // the settings earlier gate bosses were beaten at (the cap for the Bare Crown's pick: boss_rules.js bossChoices)
  beatenEarlier() { return Object.entries((this.journey && this.journey.beaten) || {}).filter(([k]) => k !== LAND).map(([, v]) => v); }
  // ---------------------------------------------------------------- where things are, from the places' data
  spotOf(key) {
    const L = this.L, W = this.p.world;
    if (/^clearing\d$/.test(key)) { const c = L.clearings[+key.slice(8) - 1]; return c ? { x: c.x, z: c.z } : null; }
    if (L[key] && L[key].x != null) return { x: L[key].x, z: L[key].z };
    void W; return null;
  }
  placeAt(f) {
    const site = this.sites.find(s => s.id === f.at);
    if (site) return { site };
    const P = this.p, W = P.world, L = this.L, S = FINDS.spots[f.at]; if (!S) { console.warn('no spot', f.at); return null; }
    let x, z, y = null; const under = false;      // (Northwood: nothing lies under water)
    // Northwood: the charcoal clearing nearest a place (north_finds.json spots.charcoal: nearest the start)
    if (S.from === 'clearing') { const o = L[S.nearest] || L.start, c = L.clearings.reduce((a, b) => (!a || hypot(b.x - o.x, b.z - o.z) < hypot(a.x - o.x, a.z - o.z) ? b : a), null); x = c.x; z = c.z; }
    else { const q = this.spotOf(S.from); if (!q) { console.warn('no spot', S.from); return null; } x = q.x; z = q.z; }
    if (S.up) { const g0 = max(W.h(x, z), W.wlAt(x, z)), sf = P.solids.floor(x, g0 + S.up, z, 0.3, S.up + 6); if (sf != null) y = sf; }
    if (y == null) y = W.h(x, z);
    return { x, z, y, under };
  }
  // a find lying where it waits: its own model where the page carries one (Christopher's Reed Necklace; the altar pieces'
  // stand-ins), else only the gold glimmer (as on Home Isle). Northwood's gear has no model of his yet: glimmers only
  // Northwood (step 4): a find that waits for something (north_finds.json after: 'bareCrown': the Antler Bangle is dropped by
  // the Bare Crown, so it lies in the ring only once the Crown is cut loose)
  findReady(f) { return !f.after || (f.after === 'bareCrown' ? !!this.bareCrownCut : true); }
  findModels() {
    for (const f of this.finds) {
      if (f.site) continue;
      let o = null;
      if (f.kind === 'piece') o = this.pieceObject(f.id, null, f.n).obj;
      else { const G = R.D.gear[f.id], id = f.id === 'reedNecklace' ? '10-reed-necklace' : null; if (G && id) { const m = itemMesh(id); if (m) { o = new THREE.Group(); m.rotation.set(-PI / 2, 0, 0.4); o.add(m); } } }
      if (!o) continue;
      o.scale.multiplyScalar(FIND_SIZE); o.position.set(f.x, f.y + 0.01, f.z); o.rotation.y = f.n * 1.7;
      this.p.scene.add(o); f.obj = o; o.userData.tris = 0; o.traverse(q => { if (q.isMesh) o.userData.tris += (q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count) / 3; });
    }
  }
  // ---------------------------------------------------------------- what is shown on an altar (isle_growth.js)
  slots(site, n) {
    if (site.model.epic) return greatSlots(site.model, n);      // (an epic altar: its own working spots, shared/epic_great.js)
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
    const inst = pieceInstance(G, site ? site.model.mats : this.great.model.mats);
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
  candleSpots(site) {
    if (site && site.model.epic) return greatSpots(site.model, CANDLE_RING.deg);
    const W = this.p.world, r = site && site.kind === 'great' ? site.model.top.r + 1.35 : CANDLE_RING.r;
    return CANDLE_RING.deg.map(d => { const a = d * PI / 180, lx = sin(a) * r, lz = cos(a) * r;
      if (!site) return { x: lx, z: lz, y: 0 };
      if (site.kind === 'great') return { x: lx, z: lz, y: site.model.floor.y };
      const c = cos(site.rot), sn = sin(site.rot), x = site.x + lx * c + lz * sn, z = site.z - lx * sn + lz * c;
      return { x: lx, z: lz, y: W.h(x, z) - site.y }; });
  }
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
  showSet(site) {
    if (this.shownAt === site) return;
    if (this.shownAt) this.dress(this.shownAt, null);
    this.shownAt = site; if (site) this.dress(site, A.planOf(A.setAltar(this.st)));
  }
  // ---------------------------------------------------------------- the altar seen close in the menu (isle_growth.js; Mirrormere's camp altar look)
  menuView() {
    const self = this, P = this.p; let scene = null, cam = null, site = null, raf = 0, t0 = 0;
    function make() {
      scene = new THREE.Scene(); scene.background = new THREE.Color('#1a0f26');
      scene.add(new THREE.HemisphereLight('#c9b8ff', '#2a1a20', 1.6)); const d = new THREE.DirectionalLight('#ffe2c0', 1.8); d.position.set(2, 4, 3); scene.add(d);
      const lit = { value: 1 }, model = lesserAltar({ region: LAND, lit, raised: 1, seed: 3 });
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
  // (isle_growth.js) the close view of an altar, and the witches either side of it
  siteView(site) {
    const top = site.model.top, tall = innerWidth < innerHeight, k = tall ? 1.6 : 1;
    let loc;
    if (site.model.epic) loc = greatView(site.model, tall);
    else if (site.kind === 'great') loc = tall ? { pos: [2.4, top.y + 3.2, 9.5], target: [0, top.y - 0.4, 0] } : { pos: [3.5, top.y + 2.4, 8.5], target: [1.2, top.y, 0] };
    else loc = tall ? { pos: [0.55 * k, top.y + 0.95 * k, 1.75 * k], target: [0, top.y - 0.55, -0.05] } : { pos: [1.25, top.y + 0.9, 1.85], target: [0.62, top.y - 0.1, -0.05] };
    const w = (p) => { const c = cos(site.rot), s = sin(site.rot); return [site.x + p[0] * c + p[2] * s, site.y + p[1], site.z - p[0] * s + p[2] * c]; };
    return { pos: w(loc.pos), look: w(loc.target) };
  }
  witchesAt(site) {
    const P = this.p, c = cos(site.rot), s = sin(site.rot), W = P.world, d = site.kind === 'great' ? 3.6 : 1.9, lz = site.kind === 'great' ? 4.2 : -0.3;
    [[P.player(), -d], [P.ally(), d]].forEach(([w, side], i) => {
      const st = site.model.epic ? greatStand(site.model, i) : { x: side, z: lz }, x = site.x + st.x * c + st.z * s, z = site.z - st.x * s + st.z * c;
      const g = site.kind === 'great' ? (P.solids.floor(x, site.y + 2, z, 0.5, 4) ?? max(W.h(x, z), site.y + site.model.floor.y)) : W.h(x, z);
      w.pos.set(x, g, z); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.dashT = 0;
      w.yaw = atan2(site.x - x, site.z - z);
    });
  }
  async ritual(site, secs) {
    const P = this.p, v0 = site.view(); let t = 0;
    site.litTo = 0.9;
    await new Promise(res => { const step = () => { t += 1 / 30; const a = -t * 0.22; const dx = v0.pos[0] - site.x, dz = v0.pos[2] - site.z;
      P.S.freeCam = { pos: [site.x + dx * cos(a) + dz * sin(a), v0.pos[1], site.z - dx * sin(a) + dz * cos(a)], look: v0.look };
      if (t >= secs) res(); else setTimeout(step, 33); }; step(); });
  }
  restPulse(site) { if (site.model.rest) site.model.rest(); site.lit.value = 1; }
  // ---------------------------------------------------------------- the great altar's dark candle holders (isle_growth.js; ten here)
  holders() {
    const g = this.great; if (!g) return;
    const G = pieceGeometry(BUILDS.holder, 5); fixNormals(G.solid);
    const n = (R.D.levels.greatAltars[LAND] || {}).holders || 10, fy = g.model.floor.y, r = CANDLE_RING.holderR;
    g.holders = [];
    if (g.model.epic) { for (const q of greatHolders(g.model, n)) { const inst = pieceInstance(G, g.model.mats); inst.grp.position.set(q.x, q.y, q.z); g.model.grp.add(inst.grp); g.holders.push({ grp: inst.grp, candle: null, a: q.a }); } return; }
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * CANDLE_RING.holderStep * PI / 180, inst = pieceInstance(G, g.model.mats);
      inst.grp.position.set(sin(a) * r, fy, cos(a) * r); g.model.grp.add(inst.grp);
      g.holders.push({ grp: inst.grp, candle: null, a });
    }
  }
  standGreat(n) {
    const g = this.great; this.greatStood = n;
    g.holders.forEach((h, i) => {
      if (i < n && !h.candle) { const o = this.candleObject('candle', g, i, CANDLE_RING.great); o.obj.position.y = 0.555; o.obj.rotation.y = i * 2.1; h.grp.add(o.obj); h.candle = o.obj; if (h.candle.userData.flames) candleLit(h.candle, !!this.st.great[LAND]); }
      if (i >= n && h.candle) { h.grp.remove(h.candle); h.candle = null; }
    });
  }
  // what the great altar asks beyond its level: the gate boss (step 4: the Bare Crown), one condition
  greatDone() { return { wraith: true, rites: this.st.rites || [], names: { owl: "the Owl's Rite, at the carved owl perch beside it" } }; }      // (the rite's name in the great altar's line)
  greatState() {
    const gs = A.greatState(this.st, LAND, this.greatDone()), ask = ((R.D.levels.greatAltars[LAND] || {}).asks || {});
    if (ask.bareCrown && !this.bareCrownCut && !gs.lit) { gs.missing.push({ what: 'bareCrown', line: 'The Bare Crown must be cut loose first.' }); gs.canLight = false; }
    return gs;
  }
  greatLine() {
    const gs = this.greatState();
    if (gs.lit) return 'The great altar is lit.';
    if (gs.missing.length) return 'The great altar stands dark. ' + gs.missing.map(m => m.line).filter(Boolean).join(' ');
    return `All ${gs.holders} holders hold a candle. The great altar can be lit.`;
  }
  async lightGreat() {
    const P = this.p, g = this.great, ui = this.ui, s = this.st;
    const before = { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') };
    if (!this.greatState().canLight) return;
    this.lighting = true;
    P.S.hold = true; P.S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e) e.classList.add('gone'); } ui.prompt('');
    this.witchesAt(g); P.S.freeCam = g.view(); P.S.snap = true;
    this.standGreat(g.holders.length);
    const fast = !!this.fast;
    for (const h of g.holders) { await wait(fast ? 10 : 650); if (h.candle.userData.flames) candleLit(h.candle, true); else h.candle.visible = true; try { chime(); } catch (_) { } }
    await wait(fast ? 10 : 400); this.greatWaking = true; if (g.model.milestone) g.model.milestone();
    const res = A.lightGreat(s, LAND, this.greatDone());
    this.events.push({ t: P.S.t, what: 'great lit', level: s.level }); this.ev('greatLit', { places: A.allows(s.level).pieces, candles: A.allows(s.level).candles });
    this.eased = true; this.easeEdge();
    this.lighting = false;
    await ui.setAt(g, { result: { ok: true, ...res.set }, before, title: `Level ${s.level}`, sub: `The great altar is lit. Your altar grows: ${A.allows(s.level).pieces} places and ${A.allows(s.level).candles} candles, in clusters of three and two. The wind eases on the ridges to the north-east, where Noi's ship waits.`, secs: fast ? 0.05 : 3.2, fast, why: 'great altar lit' });
  }
  // ---------------------------------------------------------------- the way on (north_finds.json wayOut; isle_growth.js wayOut, from the great altar)
  wayOut() {
    const P = this.p, W = P.world, O = FINDS.wayOut, b = O.bearing * PI / 180, dx = sin(b), dz = -cos(b), I = this.L.great;      // x east, z south
    let r = 0, land = 0; while (r < 3000 && W.wallDist(I.x + dx * r, I.z + dz * r) > WALL.stop) { if (W.h(I.x + dx * r, I.z + dz * r) > W.wlAt(I.x + dx * r, I.z + dz * r) + 0.3) land = r; r += 4; }
    this.edge = { x: I.x + dx * r, z: I.z + dz * r, r, bearing: O.bearing, from: { x: I.x, z: I.z }, shore: { x: I.x + dx * land, z: I.z + dz * land, r: land } };
    const inSector = (x, z) => { let d = atan2(x - I.x, -(z - I.z)) * 180 / PI - O.bearing; d = ((d + 540) % 360) - 180; return Math.abs(d) <= O.half; };
    this.inWayOut = inSector;
    const wa = W.windAt.bind(W), hi = W.holdInside.bind(W);
    W.windAt = (x, z) => { const w = wa(x, z); if (this.eased && inSector(x, z)) return { ...w, s: 0 }; return w; };
    W.holdInside = p => (this.eased && inSector(p.x, p.z) ? false : hi(p));
    this.easeEdge();
  }
  easeEdge() {
    const U = this.p.U, O = FINDS.wayOut; if (!U || !U.uEdge) return;
    U.uEdge.value.set(this.edge.x, this.edge.z, O.calm, this.eased ? O.after : O.before);
  }
  // ---------------------------------------------------------------- XP (isle_growth.js deed, with Northwood's words)
  deed(name, why) {
    const s = this.st, auto = L => JSON.stringify(((R.D.levels.candleAuto || {})[String(L)] || []).map(([spot, item]) => ({ spot, item })));
    const was = JSON.stringify(s.plan.candles), wasAuto = s.level >= R.D.levels.clustersFrom && was === auto(s.level);
    const r = A.gain(s, name);
    this.events.push({ t: this.p.S.t, what: name, xp: r.xp, kept: r.kept, total: s.xp, level: s.level, why });
    // his rule ("Level 4, you get a cluster of 3 candles or a cluster of 2"): from level 4, a level reached while the
    // altar's candles stand as the game stood them is planned as the game's own clusters for the new level (a 3 and a 2)
    if (r.grew.length && wasAuto && (R.D.levels.candleAuto || {})[String(s.level)]) A.fillCandles(s, true);
    for (const k of ['io', 'kore']) for (const a of r.learned[k] || []) { this.say(`${NAME[k]} has learned ${R.D.abilities[a].name} for good.`, 3400); this.ev('learned', { spell: R.D.abilities[a].name }); }
    // Northwood: the witches arrive at the stopped bar (level 10, its great altar unlit), so no level ever reaches it here;
    // the first XP gained while it is stopped says so instead (for the lesson on the stopped bar)
    if (r.xp > 0 && A.barOf(s).stopped && !this.told.barStopEv) { this.told.barStopEv = 1; this.ev('barStop'); this.say(`XP still teaches here, but the bar stops at level ${s.level} in Northwood: the great altar must be lit to grow.`, 5200); }
    const al = A.setAltar(s);
    if (al) for (const p of al.pieces) if (!A.isCandle(p.item) && !this.told['done:' + p.item] && A.pieceLearned(s, p.item)) { this.told['done:' + p.item] = 1; this.say(`${R.D.items[p.item].name}: learned. Keep it on your altar for its strength, or make room.`, 4200); }
    for (const L of r.grew) {
      try { chime(); } catch (_) { }
      this.ev('level'); if (A.barOf(s).last === 'great' && L === s.level) this.ev('barStop');
      if (A.barOf(s).last === 'great' && L === s.level) this.say(`Level ${L}. One more candle and one more place are yours: set your altar at a camp altar. The bar stops here in Northwood: the great altar must be lit to grow.`, 6400);
      else this.say(`Level ${L}. One more candle and one more place are yours: set your altar at a camp altar.`, 4800);
    }
    return r;
  }
  say(msg, ms = 2600) { this.toastQ.push([msg, ms]); }
  ev(n, d) { (this.evLog || (this.evLog = [])).push({ t: +this.p.S.t.toFixed(2), n, d: d || null }); if (this.evLog.length > 400) this.evLog.shift(); if (this.lessons) this.lessons.emit(n, d); }      // (stage C: the lessons; evLog for the tests)
  // (Mirrormere's dive: nothing lies under water in Northwood)
  canDive() { return false; }
  // ---------------------------------------------------------------- what she is standing at, and the prompt (isle_growth.js, no shrines here)
  nearest() {
    const P = this.p, w = P.player(), x = w.pos.x, z = w.pos.z, y = w.pos.y; let best = null, bd = 1e9;
    const take = (d, o) => { if (d < bd) { bd = d; best = o; } };
    for (const f of this.finds) if (!f.site && !this.taken.has(f) && this.findReady(f) && (!f.under || this.canDive())) { const d = hypot(x - f.x, z - f.z); if (d < 2.6 && Math.abs(y - f.y) < 2.5) take(d, { what: 'take', f }); }
    for (const s of this.sites) { const d = hypot(x - s.x, z - s.z); if (d < s.reach && Math.abs(y - s.y) < (s.kind === 'great' ? 5 : 3)) take(d, { what: 'site', s }); }
    if (this.cast && this.cast.rite.near(w)) { const R_ = this.cast.rite; take(hypot(x - R_.at.x, z - R_.at.z), { what: 'rite' }); }      // (the carved owl perch)
    return best;
  }
  label(n) {
    if (!n) return '';
    if (n.what === 'take') return `Take the ${n.f.name}`;
    if (n.what === 'rite') return 'Begin the rite';      // (stage B: Home Isle's word for a place that holds a rite)
    const s = n.s;
    if (s.kind === 'great' && !this.st.great[LAND]) {
      if (this.greatState().canLight) return 'Light the great altar';
      return this.greatStood < min(this.st.level, s.holders.length) ? 'Stand your candles' : 'The great altar';
    }
    if (!s.raised) return 'Raise the camp altar';
    return this.needsSet() ? 'Set my altar' : 'Rest';
  }
  act(n) {
    const P = this.p;
    if (!n) return;
    if (n.what === 'rite') { if (this.cast) this.cast.rite.begin(); this.lastNear = null; return; }      // (the Owl's Rite)
    if (n.what === 'take') {
      const f = n.f; this.taken.add(f); this.give(f); this.ev('take'); if (f.kind === 'gear') this.ev('takeGear'); if (f.id === 'wolfToothScythe' || f.id === 'antlerBangle') this.ev('takeWeave', { id: f.id });      // (Northwood: the two the Antler Scythe is woven from)
      if (f.obj) { f.obj.visible = false; P.parts.burst(new THREE.Vector3(f.x, f.y + 0.4, f.z), [1.0, 0.85, 0.5], 40, 3, 0.4, 0.9); }
      this.say(f.kind === 'gear' ? `The ${f.name}. Wear it from the Gear screen.` : `The ${f.name}: an altar piece. Try it on your altar (Gear, then Your altar).`, 3800);
      this.save('take');
    } else {
      const s = n.s;
      if (s.kind === 'great' && !this.st.great[LAND]) {
        if (this.greatState().canLight) { this.lightGreat(); }
        else { this.standGreat(min(this.st.level, s.holders.length)); this.say(this.greatLine(), 5200); this.ev('greatStand'); }
      } else if (!s.raised) {
        s.raised = true; s.rising = 0; this.events.push({ t: P.S.t, what: 'raised', at: s.id });
        const w = s.waiting.filter(f => !this.taken.has(f));
        for (const f of w) { this.taken.add(f); this.give(f); }
        this.say(w.length ? `The camp altar rises. On it: ${w.map(f => f.name).join(', ')}. +${R.D.xp.lightAltar} XP` : `The camp altar rises. +${R.D.xp.lightAltar} XP`, 3600);
        this.deed('lightAltar', s.id);
        for (const o of this.sites) o.last = false; s.last = true;
        this.save('raised');
      } else if (this.needsSet()) {
        P.input.jump = false;
        const c = A.checkPlan(this.st);
        if (c.ok && this.st.plan.pieces.length) this.ui.setAt(s);
        else this.ui.viewOpen({ camp: s });
      } else {
        for (const o of this.sites) o.last = false; s.last = true; this.restPulse(s);
        for (const w of [P.player(), P.ally()]) w.light = 100;
        this.save('rest'); this.ev('rest');
        if (!this.ui.gear.atAltar({ id: s.id, kind: s.kind, rested: true })) this.say(this.noSave ? 'Rested. Your light is back.' : 'Rested. Your light is back and the game is saved.', 2400);
      }
    }
    this.lastNear = null;
  }
  // Northwood: the altar must be set again here when its plan changed, when it was never set, or when it stands set in an
  // earlier land (it arrives set where it was last set, the Heartwood's camp; Mirrormere's players always changed the plan
  // first, adding the Pearls, so Mirrormere's rule never met this)
  needsSet() { const al = A.setAltar(this.st); return A.planDiffers(this.st) || !al || !this.sites.some(o => o.kind === 'lesser' && o.id === al.at); }
  give(f) { if (f.kind === 'gear') R.addGear(this.st, f.id); else this.st.held[f.id] = (this.st.held[f.id] || 0) + 1; this.events.push({ t: this.p.S.t, what: 'took', id: f.id }); }
  openGear() { const P = this.p; if (this.ui.building || this.lighting) return; this.ui.prompt(''); this.ui.gear.open(P.player().kind); P.pause(); this.gearOpen = true; }
  // ---------------------------------------------------------------- the end of the build: going out where the wind has eased (isle_growth.js endCard)
  endCard() {
    if (document.getElementById('gEnd')) return;
    const s = this.st, mins = Math.floor(this.played / 60), secs = Math.floor(this.played % 60), P = this.p;
    const pieces = this.finds.filter(f => f.kind === 'piece'), raised = this.sites.filter(o => o.kind === 'lesser' && o.raised).length;
    const d = document.createElement('div'); d.id = 'gEnd';
    d.style.cssText = 'position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(14,8,22,.82);font-family:var(--serif,Georgia,serif);color:#efe6f7;padding:16px';
    const row = (a, b) => `<tr><td style="text-align:left;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18)">${a}</td><td style="text-align:right;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18);color:#ffe0a0;font-weight:700">${b}</td></tr>`;
    d.innerHTML = `<div style="width:min(420px,100%);border-radius:18px;padding:18px 18px 14px;background:rgba(26,12,38,.97);border:1px solid rgba(240,201,122,.5);text-align:center">
      <h2 style="margin:0 0 4px;font:700 28px var(--serif);color:#f6dfbc">Northwood</h2><div style="color:#b9a6cf;font-size:15px;margin-bottom:10px">${Journey.inGame() ? 'Noi\'s ship waits where the wind has eased.' : 'This is as far as the build goes.'}</div>
      <table style="width:100%;border-collapse:collapse;font-size:17px;font-variant-numeric:tabular-nums">${row('Level', s.level)}${row('Pieces found', `${pieces.filter(f => this.taken.has(f)).length} of ${pieces.length}`)}${row('Places found', `${this.found.size} of ${this.places.length}`)}${row('Camp altars raised', `${raised} of ${this.sites.filter(o => o.kind === 'lesser').length}`)}${row('Time played', `${mins} min ${String(secs).padStart(2, '0')} s`)}</table>
      <button class="gr-btn" id="gEndSail" style="width:100%;margin-top:14px;min-height:50px">Sail on to ${ONWARD.place}</button>
      <button class="gr-btn" id="gEndBack" style="width:100%;margin-top:8px;min-height:50px">Back to the wood</button></div>`;
    document.body.appendChild(d); P.pause(); this.left = true; this.events.push({ t: P.S.t, what: 'left' }); this.save('left');
    // the journey: Noi's ship takes them on to the next land with what they carry; on this page alone its card says so and
    // stands over this one ("Stay here" comes back to it), and the carried save waits for the next land's page
    d.querySelector('#gEndSail').onclick = () => { this.events.push({ t: P.S.t, what: 'sail', to: ONWARD.id }); this.sailed = this.carriedOut(); Journey.leave(ONWARD.id, this.sailed); };
    d.querySelector('#gEndBack').onclick = () => {
      d.remove(); const e = this.edge, k = (e.r - 40) / e.r;
      for (const v of [P.player(), P.ally()]) { v.pos.x = e.from.x + (e.x - e.from.x) * k + (v === P.player() ? 0 : 2); v.pos.z = e.from.z + (e.z - e.from.z) * k; v.pos.y = max(P.world.h(v.pos.x, v.pos.z), P.world.wlAt(v.pos.x, v.pos.z) - 0.9); v.vy = 0; }
      this.leftAt = P.S.t; P.resume();
    };
  }
  // ---------------------------------------------------------------- every frame (isle_growth.js update, no shrines)
  watch() { if (this.gearOpen && !this.ui.gear.isOpen() && !this.ui.viewing) { this.gearOpen = false; this.p.resume(); } }
  update(dt) {
    const P = this.p, S = P.S;
    this.off = !!P.marks.off;
    if (!this.ui.building && !this.lighting) this.played += dt;
    tickCandles(S.t);
    this.toastT -= dt;
    if (this.ui.building || this.lighting || (this.fight && this.fight.open) || (this.cast && this.cast.rite.open)) { const t = document.getElementById('toast'); if (t) t.classList.remove('on'); }
    else if (this.toastT <= 0 && this.toastQ.length) { const [m, ms] = this.toastQ.shift(), k = this.toastQ.length > 1 ? 0.55 : 1; P.toast(m, ms * k); this.toastT = Math.min(ms, 2800) * k / 1000; }
    for (const o of this.sites) {
      if (o.rising != null) { o.rising = min(1, o.rising + dt / 1.5); o.model.raise(ease(o.rising)); if (o.rising >= 1) o.rising = null; }
      const target = o.litTo != null && this.ui.building ? o.litTo : o.kind === 'lesser' ? (o === this.shownAt ? 1.0 : o.raised ? (o.last ? 0.8 : 0.65) : 0.12) : (this.st.great[LAND] ? 1.0 : 0.0);
      o.lit.value += (target - o.lit.value) * min(1, dt * (o.kind === 'lesser' ? 1.5 : 0.6));
      if (!this.ui.building) o.litTo = null;
      const d = hypot(P.camera.position.x - o.x, P.camera.position.z - o.z);
      if (o.kind === 'lesser') o.model.grp.visible = !this.off && d < this.cullD[0];      // (the great altar's model is drawn by the places, north_marks.js)
      if (d < 120) o.model.update(dt, S.t);
    }
    for (const f of this.finds) if (f.obj) f.obj.visible = !this.taken.has(f) && this.findReady(f) && !this.off && hypot(P.camera.position.x - f.x, P.camera.position.z - f.z) < 90;
    if (this.ui.building || this.lighting) return;
    const w = P.player();
    if (S.frame % 30 === 0 && A.setAltar(this.st)) {
      let best = null, bd = 1e9; for (const o of this.sites) if (o.raised && (o.kind === 'lesser' || this.st.great[LAND])) { const d = hypot(w.pos.x - o.x, w.pos.z - o.z); if (d < bd) { bd = d; best = o; } }
      if (best !== this.shownAt) this.showSet(best);
    }
    // glimmers: gold where something waits to be taken (Eleven Altars' own motes, as Home Isle's)
    if (S.frame % 2 === 0) for (const f of this.finds) if (!f.site && !this.taken.has(f) && this.findReady(f)) { const d = hypot(w.pos.x - f.x, w.pos.z - f.z);
      if (d < 45 && Math.random() < dt * 9) P.parts.emit(f.x + (Math.random() - 0.5) * 0.5, f.y + 0.2 + Math.random() * 0.3, f.z + (Math.random() - 0.5) * 0.5, 0, 0.5, 0, [1.0, 0.8, 0.35], 0.22, 1.4, 0.5); }
    if (S.frame % 6 === 0) {
      for (const l of this.places) if (!this.found.has(l.name) && hypot(w.pos.x - l.x, w.pos.z - l.z) < l.r && (!l.under || w.pos.y < WL - 1.4)) {
        this.found.add(l.name); this.say(`${l.say} +${R.D.xp.findPlace} XP`, 3800); this.deed('findPlace', l.name); if (l.under) this.ev('villageFound', { name: l.name }); break; }
      for (const f of this.finds) if (f.under && !this.taken.has(f) && !this.canDive() && hypot(w.pos.x - f.x, w.pos.z - f.z) < 6 && (!f.hintT || S.t - f.hintT > 12)) { f.hintT = S.t; this.say(FINDS.lines.under, 3600); this.events.push({ t: S.t, what: 'under', id: f.id }); this.ev('glint', { id: f.id }); }      // (Mirrormere's: never in Northwood)
      const n = S.talking || (this.fight && (this.fight.open || this.fight.picking)) || this.ui.gear.isOpen() || (this.cast && this.cast.rite.open) ? null : this.nearest(); this.lastNear = n;
      if (n && n.what === 'rite' && !this.ritePrompted) { this.ritePrompted = true; this.ev('perchPrompt'); this.cast.rite.greet(); } else if (!n || n.what !== 'rite') this.ritePrompted = false;      // (once each time she walks up to the perch)
      this.ui.prompt(this.label(n), () => this.act(this.lastNear));
      const g = this.great, dg = hypot(w.pos.x - g.x, w.pos.z - g.z);
      // Northwood: Noi's line about the Vigil (Eleven Altars' Grey Hat lore), once, the first time the ring is near
      if (!this.told.vigil && dg < 60) { this.told.vigil = 1; this.say(FINDS.lines.vigil, 5200); this.ev('vigil'); }
      if (!this.told.great && dg < 9) { this.told.great = 1; if (!this.st.great[LAND]) this.say(this.greatLine(), 4200); }
      if (this.eased && !this.left && this.inWayOut(w.pos.x, w.pos.z) && P.world.wallDist(w.pos.x, w.pos.z) < -FINDS.wayOut.leaveAt && !(this.leftAt && S.t - this.leftAt < 5)) this.endCard();
      if (this.eased && !this.told.eased && this.inWayOut(w.pos.x, w.pos.z) && P.world.wallDist(w.pos.x, w.pos.z) < 60) { this.told.eased = 1; this.say('The wind off the ridge has eased here.', 3200); this.ev('eased'); }
      if (!this.eased && P.world.windAt(w.pos.x, w.pos.z).s > 0.15) this.ev('windEdge');
    }
    // the opening tip, once
    if (!this.told.tip && S.t > 4.5) { this.told.tip = 1; this.say('Your altar came with you. Raise a camp altar to set it here: one sleeps in the ground close by, on the ridge.', 7000); }
    if (!this.told.dark && S.t > 14) { this.told.dark = 1; this.say(FINDS.lines.dark, 4200); this.ev('dark'); }
    if (this.noSave === true && !this.told.noSave) { this.told.noSave = 1; this.say('This browser will not let the game save, so progress will not be kept after closing.', 5200); }
    this.ui.tick();
  }
  // ---------------------------------------------------------------- saving (isle_growth.js: the same shape, Northwood's key)
  storage() {
    try { const k = '__altars_test__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); this.noSave = false; } catch (_) { this.noSave = true; }
    if (TESTING) this.noSave = this.noSave || 'testing';
  }
  snapshot() {
    return { v: 1, when: Date.now(), land: LAND, rules: A.save(this.st), found: [...this.found], taken: [...this.taken].map(f => f.n), kindled: [],
      raised: this.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => o.id), greatStood: this.greatStood, eased: this.eased, left: this.left, played: Math.round(this.played * 10) / 10, told: { ...this.told }, last: this.lastAt || null, cast: this.cast ? this.cast.save() : null, castTold: this.cast ? { ...this.cast.told } : {}, lessons: this.lessons ? this.lessons.save() : (this.savedLessons || null), beasts: this.beasts ? this.beasts.save() : (this.savedBeasts || null), wraith: !!this.wraithBeaten, bosses: this.bosses || {}, bareCrown: !!this.bareCrownCut, trip: this.trip || null, journey: this.journey || null };
  }
  save(why) {
    if (this.noSave) return false;
    const w = this.p.player(), near = this.sites.find(o => hypot(w.pos.x - o.x, w.pos.z - o.z) < o.reach + 2); if (near) this.lastAt = near.id;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.snapshot())); this.saves++; this.events.push({ t: this.p.S.t, what: 'saved', why }); return true; }
    catch (_) { this.noSave = true; return false; }
  }
  forget() { try { localStorage.removeItem(SAVE_KEY); } catch (_) { } }
  load() {
    if (this.noSave) return false;
    let o = null; try { o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (_) { o = null; }
    if (!o || o.v !== 1) return false;
    const P = this.p, r = A.load(o.rules); this.st = r.st; this.loadProblems = [...(r.problems || []), ...this.knownOnly()];
    for (const n of o.found || []) this.found.add(n);
    for (const i of o.taken || []) if (this.finds[i]) { this.taken.add(this.finds[i]); if (this.finds[i].obj) this.finds[i].obj.visible = false; }
    for (const id of o.raised || []) { const s = this.sites.find(x => x.id === id); if (s) { s.raised = true; s.model.raise(1); } }
    this.told = { ...(o.told || {}) }; this.played = o.played || 0; this.eased = !!o.eased; this.left = !!o.left;
    if (this.st.great[LAND]) { this.great.lit.value = 1; this.standGreat(this.great.holders.length); }
    else if (o.greatStood) this.standGreat(min(o.greatStood, this.great.holders.length));
    this.easeEdge();
    this.savedLessons = o.lessons || null; this.savedBeasts = o.beasts || null; this.wraithBeaten = !!o.wraith; this.bosses = o.bosses || {}; this.bareCrownCut = !!o.bareCrown;
    this.trip = o.trip || null; this.journey = o.journey || { beaten: {}, lands: ['home-isle'], t: 0, told: {} };      // (the journey: a save from before has none)
    this.savedCast = o.cast || null; this.savedCastTold = o.castTold || {};
    const at = this.sites.find(x => x.id === o.last);
    if (at) { const c = cos(at.rot), sn = sin(at.rot), d = at.kind === 'great' ? 8 : 3.2;
      [[P.player(), 0], [P.ally(), 1.6]].forEach(([w, side]) => { const x = at.x + side * c + d * sn, z = at.z - side * sn + d * c; w.pos.set(x, max(P.world.h(x, z), P.world.wlAt(x, z) - 0.9), z); w.yaw = atan2(at.x - x, at.z - z); });
      P.S.camYaw = P.player().yaw; }
    this.loaded = { when: o.when, level: this.st.level, at: o.last };
    this.say(`Welcome back. Level ${this.st.level}.`, 3000);
    return true;
  }
  startOver() { this.forget(); const u = new URL(location.href); u.searchParams.set('fresh', '1'); location.replace(u.toString()); }
  // ---------------------------------------------------------------- for testing: page address switches, and the test panel
  testSwitches() {
    const xp = parseFloat(QS.get('xp')), lv = parseInt(QS.get('level')), have = QS.get('have');
    if (have === 'all') this.haveAll();
    if (Number.isFinite(lv) && lv > this.st.level) while (this.st.level < lv && this.quickLevel());
    if (Number.isFinite(xp) && xp > 0) { const s = this.st; if (xp > s.xp) this.deed(xp - s.xp, 'test switch'); }
    if (Number.isFinite(lv) || Number.isFinite(xp) || have) this.told.tip = 1;
  }
  haveAll() {
    for (const f of this.finds) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); if (f.obj) f.obj.visible = false; }
    for (const s of this.sites) if (s.kind === 'lesser' && !s.raised) { s.raised = true; s.model.raise(1); }
  }
  // the next level at once (and the altar set with the test plan's pieces at the test plan's camp altar)
  quickLevel() {
    const s = this.st, plan = FINDS.testPlan[String(s.level + 1)];
    if (s.level + 1 > A.topLevel(s)) {
      this.quickRites();      // (the great altar asks for the Owl's Rite)
      if (this.greatState().canLight) { this.standGreat(this.great.holders.length); this.great.lit.value = 1; const r = A.lightGreat(s, LAND, this.greatDone()); this.eased = true; this.easeEdge(); for (const h of this.great.holders) if (h.candle) candleLit(h.candle, true); this.shownAt = null; return r.ok; }
      return false;
    }
    if (s.xp < A.xpFor(s.level + 1)) this.deed(A.xpFor(s.level + 1) - s.xp, 'test switch');
    if (!plan) return true;
    const site = this.sites.find(o => o.id === plan.at);
    for (const id of plan.pieces) if (!R.D.items[id].always && !(s.held[id] > 0)) { const f = this.finds.find(f => f.id === id && !this.taken.has(f)); if (f) { this.taken.add(f); if (f.obj) f.obj.visible = false; } s.held[id] = (s.held[id] || 0) + 1; }
    if (!site.raised) { site.raised = true; site.model.raise(1); for (const f of site.waiting) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); } }
    s.plan.pieces = plan.pieces.slice(0, A.allows(s.level).pieces);
    const r = A.setPlan(s, site.id); if (!r.ok) { console.warn(r.problems); return false; }
    this.shownAt = null; this.showSet(site); return true;
  }
  // for testing: the great altar's rites done at once, as solving them would (the spell to both for good, the rite's XP)
  quickRites() {
    const want = ((R.D.levels.greatAltars[LAND] || {}).asks || {}).rites || [];
    for (const k of want) { if ((this.st.rites || []).includes(k)) continue;
      this.st.rites = [...(this.st.rites || []), k]; const id = Object.keys(R.D.abilities).find(i => R.D.abilities[i].rite === k);
      for (const w of ['io', 'kore']) if (id && !this.st.witches[w].learned.includes(id)) this.st.witches[w].learned.push(id);
      this.deed('solveRite', k); this.events.push({ t: this.p.S.t, what: 'rite', kind: k, spell: id, quick: true }); }
  }
  panelBox() {
    const d = document.createElement('div');
    d.innerHTML = `<h4 style="margin:12px 0 4px;color:#f0c97a">Growing (Northwood)</h4><div class="note" id="tpGrow"></div>
      <div class="row" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><button data-g="xp20" style="flex:1 1 26%">+20 XP</button><button data-g="xp60" style="flex:1 1 26%">+60 XP</button><button data-g="xp200" style="flex:1 1 26%">+200 XP</button>
      <button data-g="have" style="flex:1 1 45%;white-space:normal">Carry everything</button><button data-g="rite" style="flex:1 1 45%;white-space:normal">The rite done (Owl's Eye)</button><button data-g="level" style="flex:1 1 45%;white-space:normal">Next level now</button>
      <button data-g="over" style="flex:1 1 100%;white-space:normal">Start over (forget what was saved)</button></div>`;
    const paint = () => { const s = this.st, b = A.barOf(s); d.querySelector('#tpGrow').textContent = `Level ${s.level} · ${s.xp} XP · ${b.stopped ? 'bar stopped' : `next level at ${b.to} XP`} · places found ${this.found.size} of ${this.places.length} · camp altars raised ${this.sites.filter(o => o.kind === 'lesser' && o.raised).length} of ${this.sites.filter(o => o.kind === 'lesser').length} · ${this.noSave ? 'not saving' : `saved ${this.saves} times`}`; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
      if (g.startsWith('xp')) this.deed(+g.slice(2), 'test panel'); else if (g === 'have') this.haveAll(); else if (g === 'rite') this.quickRites(); else if (g === 'level') this.quickLevel(); else if (g === 'over') this.startOver(); paint(); });
    setInterval(paint, 1000); paint();
    return d;
  }
  // ---------------------------------------------------------------- for the tests and the report
  summary() {
    const s = this.st, al = A.setAltar(s);
    return { level: s.level, xp: s.xp, bar: A.barOf(s), held: { ...s.held }, bag: { ...s.bag }, worn: { io: { ...s.witches.io.worn }, kore: { ...s.witches.kore.worn } },
      plan: JSON.parse(JSON.stringify(s.plan)), set: al ? { at: al.at, level: al.level, pieces: al.pieces.map(p => p.item + (p.spot != null ? '@' + p.spot : '')) } : null, differs: A.planDiffers(s), check: A.checkPlan(s),
      learned: { io: [...s.witches.io.learned], kore: [...s.witches.kore.learned] }, teaching: { io: A.teaching(s, 'io'), kore: A.teaching(s, 'kore') },
      stats: { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') }, passives: { io: [...s.witches.io.passives], kore: [...s.witches.kore.passives] },
      found: [...this.found], taken: [...this.taken].map(f => f.id), raised: this.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => o.id), shownAt: this.shownAt ? this.shownAt.id : null,
      great: { ...this.greatState(), stood: this.greatStood }, greatLit: { ...s.great }, rites: [...(s.rites || [])], eased: this.eased, left: this.left, played: this.played, saves: this.saves, noSave: this.noSave, loaded: this.loaded || null, arrived: this.arrived || null, edge: this.edge };
  }
  where() {      // every camp altar, find and place, for the map and the tests
    return { camps: this.sites.filter(o => o.kind === 'lesser').map(o => ({ id: o.id, n: o.n, x: o.x, z: o.z, y: o.y, waiting: o.waiting.map(f => f.id) })), great: { x: this.great.x, z: this.great.z, y: this.great.y },
      finds: this.finds.map(f => ({ id: f.id, name: f.name, kind: f.kind, at: f.at, site: f.site ? f.site.id : null, x: f.site ? f.site.x : f.x, z: f.site ? f.site.z : f.z, y: f.site ? f.site.y : f.y, under: f.under, level: f.level, model: !!f.obj || f.kind === 'piece' })),
      places: this.places.map(p => ({ ...p })), edge: this.edge };
  }
}
function defaultOpts(def) { const o = {}; for (const [k, v] of Object.entries(def.opts || {})) o[k] = v[0]; return o; }
