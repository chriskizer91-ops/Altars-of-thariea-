// Home Isle, step 3: the altar (Altars of Thariea, Dec 9, 2026). Christopher: "Yes let's move on to step three".
// Step 3b, stage A (the same day). Christopher: "Go ahead and build the progression from the first camp altar through
// leaving Home Isle." He wants to find out "whether I'm excited to get back to camp because I found something I want to
// try. If I'm mainly stopping because a bar filled and I feel like I have to swap out four pieces, I want to adjust the
// teaching pace".
//
// Growing (the rules: game/shared/altar_rules.js, on top of Eleven Altars' own, with this game's tables):
//   - ONE altar, the witches' own: at level L it holds L + 2 pieces and exactly L candles. It is planned in the Gear
//     screen ("Your altar") and set at a raised camp altar ("Set my altar"). The set altar is drawn on the camp altar
//     nearest the witches. Nothing is used up; pieces come off and go back freely.
//   - XP without creatures: reaching a landmark the first time (findPlace, 20 XP) and kindling one of the eleven shrines
//     (lightAltar, 15 XP). A bar per level; at level 3 the bar stops until the great altar is lit.
//   - The eight camp altars (Eleven Altars' lesser altar sites, altars2/sites.js) sleep in the ground until raised
//     ("Raise the camp altar"); raising one gives the piece waiting on it. A raised camp altar is where the altar is set,
//     and a rest spot ("Rest": Eleven Altars' altar sheet, to lay gear down or weave two pieces into one).
//   - The great altar (24 m from Starfall Observatory) has three dark candle holders. Its asks are a small table in
//     levels.json (stage A: level 3). Lit, it gives level 4 and the altar grows there and then; it then works as a camp altar.
//   - Once it is lit the wind eases on the edge where the way out lies (finds.json wayOut); going out there ends the
//     build with one plain card.
//   - Saving: into the browser's own storage when the altar is set, a camp altar is raised or rested at, or the great
//     altar is lit.
// No lights are added (every light costs every surface on the phone): the altar models' own candle lights are taken out.
//
// For testing, on the page address: ?xp=200 (that much XP at the start), ?level=2 (levels reached, the altar set with
// the test plan's pieces; ?level=4 lights the great altar too), ?have=all (carry every piece, every camp altar raised),
// ?fresh (forget what was saved). Any test switch starts a fresh game that is not saved. ?candles=old: the code-built candles.
import * as THREE from 'three';
import * as R from 'ea/rules/index.js';
import { lesserAltar } from 'ea/altars2/models.js';
import { BY_ID, builderFor } from 'ea/workshop/pieces.js';
import { pieceGeometry, pieceInstance, KIT } from 'ea/altars.js';
import { lathe } from 'ea/kit.js';
import { MESAS } from 'ea/layout.js';
import { WALL } from 'ea/regions/region.js';
import { chime } from 'ea/altars2/levelup.js';
import { RITES, openRite } from 'ea/rites.js';            // stage B: the six rite puzzles (Eleven Altars' rites.js)
import { itemMesh } from '../shared/items3d.js';
import { candleGroup, tickCandles, setLit as candleLit } from '../shared/candles3d.js';
import * as A from '../shared/altar_rules.js';
import { makeGrowthUI } from '../shared/growth_ui.js';
import { BOSSES } from '../shared/boss_rules.js';
import { Journey } from '../shared/journey.js';      // Altars (journey, Dec 14): leaving on Noi's ship carries the witches on to Mirrormere
import { here, SPOTS, ALTAR_SPOTS, DRIFT_SPOTS, SITE_SPOTS } from './isle_layout.js';
import FINDS from './finds.json';
import { fixNormals } from './isle_marks.js';
import { greatSlots, greatSpots, greatView, greatStand, greatHolders } from '../shared/epic_great.js';

const { hypot, atan2, sin, cos, PI, min, max } = Math;
const QS = new URLSearchParams(location.search);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const wait = ms => new Promise(r => setTimeout(r, ms));
const NAME = { io: 'Io', kore: 'Kore' };
const OLD_CANDLES = QS.get('candles') === 'old';
const TESTING = ['xp', 'level', 'have'].some(k => QS.has(k));
const SAVE_KEY = 'altars-of-thariea.home-isle.3b';
// Altars (Dec 9, follow-up 2; Christopher: "you can make a cluster of 2"): the code-built cluster of 2 (?candles=old)
const BUILDS = {
  candlePair(A_) {
    const r = 0.06; A_.add(lathe([[0.001, 0], [r * 1.5, 0.004], [r * 2.3, 0.02], [r * 2.4, 0.03], [r * 2.1, 0.026], [0.001, 0.014]], 22), KIT.IRON, 0);
    KIT.candle(A_, -0.035, 0.014, 0.012, 0.34, 0.058, KIT.WAX.lilac, {});
    KIT.candle(A_, 0.065, 0.014, -0.03, 0.2, 0.05, KIT.WAX.lilac, {});
  },
  // step 3b: the great altar's dark candle holder: an iron stand with a dish, 0.55 m tall (Claude's call)
  holder(A_) {
    A_.add(lathe([[0.001, 0], [0.16, 0.0], [0.17, 0.03], [0.06, 0.06], [0.035, 0.12], [0.03, 0.46], [0.05, 0.5], [0.16, 0.53], [0.17, 0.555], [0.001, 0.545]], 18), KIT.IRON, 0);
  },
};
// Spots round a camp altar where candles may stand (a proposal, step 3): degrees from its front, metres out. Size on the
// ground (step 3b): his drip candles are 24.2 cm to the flame tip; on the ground they stand 2 times that (48 cm), so on
// the phone a single still reads at a few metres (Claude's call; the code-built ones stand 1.5 times, as before).
// The great altar's own candles: the same model 3 times (72.5 cm), as the candle report proposes, in holders.
export const CANDLE_RING = { deg: [0, 45, -45, 90, -90, 135, -135, 180], r: 1.2, scale: 1.5, k: 2.0, great: 3.0 };

export const siteList = () => SITE_SPOTS.map(s => ({ ...s }));

// ---------------------------------------------------------------- the landmarks' lines (Eleven Altars' landmarks.js discover)
const LINES = {
  Moonstair: 'Moonstair. Its stair winds up toward the moon.', Windneedle: 'The Windneedle. The wells at its foot can carry you to its crown.',
  'Sky Garden': 'The Sky Garden: a quiet place above the valley.', Elderhollow: 'Elderhollow. Its hollow heart climbs to the canopy.',
  'Thimble Cottage': 'Thimble Cottage. Someone left in a hurry.', Wellstair: 'The Wellstair winds down to a pool of stars.',
  'Starfall Observatory': 'Starfall Observatory. The telescope still points at something.', Veilfall: 'The Veilfall. Something glows behind the water.',
  'Lantern Mesa': 'Lantern Mesa. Its beacon can be seen from everywhere.',
};
function places() {
  const S = SPOTS, garden = DRIFT_SPOTS[DRIFT_SPOTS.length - 1], lm = MESAS.find(m => m.name === 'Lantern Mesa');
  return [
    { name: 'Moonstair', ...S.moonstair }, { name: 'Windneedle', ...S.needle }, { name: 'Sky Garden', x: garden.x, z: garden.z, r: 26, above: true, gy: garden.y },
    { name: 'Elderhollow', ...S.elderhollow }, { name: 'Thimble Cottage', ...S.cottage }, { name: 'Wellstair', ...S.wellstair },
    { name: 'Starfall Observatory', ...S.observatory }, { name: 'Veilfall', x: S.library.falls.x, z: S.library.falls.z }, { name: 'Lantern Mesa', ...here(lm.x, lm.z) },
  ].map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r === 26 ? 26 : 18, above: !!p.above, gy: p.gy, say: LINES[p.name] }));
}

export class IsleGrowth {
  // page: { scene, world, solids, marks, parts, camera, renderer, U, S, toast(msg, ms), player(), ally(), pause(), resume() }
  constructor(page) {
    this.p = page; this.R = R; this.A = A;
    this.st = A.newGame();
    this.found = new Set(); this.taken = new Set(); this.events = [];
    this.toastQ = []; this.toastT = 0; this.played = 0; this.told = {};
    this.greatStood = 0; this.eased = false; this.left = false; this.saves = 0;
  }
  build() {
    const P = this.p, W = P.world, h = (x, z) => W.h(x, z);
    this.cullD = P.preset === 'phone' ? [140, 200] : [300, 300];
    // ---- the sites: eight camp altars and the great altar
    this.sites = siteList().map(s => {
      const G = s.kind === 'lesser' ? null : P.marks.great;      // (the great altar is built with the places: isle_marks.js)
      const lit = G ? G.lit : { value: 0 }, model = G ? G.model : lesserAltar({ region: 'home', lit, raised: 0, seed: s.id.length });
      const lights = []; model.grp.traverse(o => { if (o.isLight) lights.push(o); }); for (const l of lights) l.parent.remove(l);
      const gy = h(s.x, s.z);
      if (!G) { model.grp.position.set(s.x, gy, s.z); model.grp.rotation.y = s.rot; P.scene.add(model.grp); }
      const o = { ...s, y: gy, model, lit, raised: s.kind !== 'lesser', rising: null, reach: s.kind === 'lesser' ? 3.2 : 7.0, pieces: null, lights: lights.length };
      o.view = () => this.siteView(o);
      return o;
    });
    this.great = this.sites.find(s => s.kind === 'great');
    this.holders();
    // ---- the pieces waiting at camp altars, and the finds in the island's places
    this.finds = [];
    const placeAt = (f) => {
      const site = this.sites.find(s => s.id === f.at);
      if (site) return { site };
      const L = this.placeSpot(f.at); if (!L) { console.warn('no place', f.at); return null; }
      let x = L.x + (f.d ? f.d[0] : 0), z = L.z + (f.d ? f.d[1] : 0);
      if (f.front) { x += sin(L.rot) * f.front; z += cos(L.rot) * f.front; }
      if (f.side) { x += cos(L.rot) * f.side; z -= sin(L.rot) * f.side; }
      const g0 = h(L.x, L.z), sf = f.up ? P.solids.floor(x, g0 + f.up, z, 0.3, f.up + 40) : null;
      return { x, z, y: sf != null ? sf : h(x, z) };
    };
    for (const f of FINDS.gear) { const at = placeAt(f); if (at) this.finds.push({ kind: 'gear', id: f.gear, name: R.D.gear[f.gear].name, at: f.at, level: f.level, ...at }); }
    for (const f of FINDS.pieces) { const at = placeAt(f); if (at) this.finds.push({ kind: 'piece', id: f.item, name: R.D.items[f.item].name, at: f.at, level: f.level, ...at }); }
    this.finds.forEach((f, i) => { f.n = i; });
    for (const s of this.sites) s.waiting = this.finds.filter(f => f.site === s);
    this.places = places();
    this.wayOut();
    // ---- the screens
    this.view = this.menuView();
    this.ui = makeGrowthUI({
      R, st: () => this.st, toast: (m, ms) => this.say(m, ms),
      bossLine: () => Object.entries(this.bosses || {}).map(([k, v]) => `${k === 'wraith' ? 'Blight Wraith' : k}: beaten on ${BOSSES.names[v] || v}`).join(' · '),      // (Gear: quietly, the setting each gate boss was beaten at)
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
    // the Gear button (the one new button on the play screen)
    const corner = document.querySelector('#hud .corner');
    if (corner && !document.getElementById('bGear')) { const b = document.createElement('button'); b.id = 'bGear'; b.textContent = 'Gear'; corner.insertBefore(b, corner.firstChild); b.addEventListener('click', () => this.openGear()); }
    addEventListener('keydown', e => {
      if (!P.S.started || P.S.talking) return;
      if (e.code === 'KeyE' && !this.ui.building && !this.ui.gear.isOpen()) this.ui.fire();
      if (e.code === 'KeyG' && !this.ui.building && !this.ui.gear.isOpen()) this.openGear();
    });
    // ---- what was kept from last time, or the test switches
    this.storage();
    if (TESTING || QS.has('fresh')) { if (QS.has('fresh')) this.forget(); }
    else this.load();
    this.testSwitches();
  }
  // ---------------------------------------------------------------- places on the island, by name
  placeSpot(name) {
    const S = SPOTS;
    const byName = { 'Thimble Cottage': S.cottage, Wellstair: S.wellstair, 'Hidden Library': { x: S.library.x, z: S.library.z }, 'Lantern Mesa beacon': S.beacon, Moonstair: S.moonstair,
      'Starfall Observatory': S.observatory, Elderhollow: S.elderhollow, Windneedle: S.needle };
    if (byName[name]) return { rot: 0, ...byName[name] };
    const dr = DRIFT_SPOTS.find(d => d.name === name); if (dr) return { x: dr.x, z: dr.z, rot: 0 };     // (Dec 9: a find on a Drift island)
    const a = ALTAR_SPOTS.find(a => a.name === name); if (a) return { x: a.x, z: a.z, rot: a.rot };
    return null;
  }
  // ---------------------------------------------------------------- what is shown on an altar
  // the pieces stand on the table's top in fixed places, along the runner, every other one a little further back
  slots(site, n) {
    if (site.model.epic) return greatSlots(site.model, n);      // (an epic altar: its own working spots, shared/epic_great.js)
    const top = site.model.top.y + 0.004, out = [], span = min(site.kind === 'great' ? 1.3 : 1.0, 0.26 * (n - 1));
    for (let i = 0; i < n; i++) out.push({ x: n > 1 ? -span / 2 + span * i / (n - 1) : 0, y: top, z: n > 2 ? (i % 2 ? -0.13 : 0.1) : 0 });
    return out;
  }
  pieceObject(id, site, i) {
    const I = R.D.items[id], M = I.model || {};
    if (M.glb) { const m = itemMesh(M.glb); if (m) return { obj: m, tris: m.userData.tris }; }
    const def = M.build ? { secs: null, center: null } : BY_ID[M.ea || 'candle'];
    const G = M.build ? pieceGeometry(BUILDS[M.build], 7 + i * 13) : pieceGeometry(builderFor(def), 7 + i * 13, { ...defaultOpts(def), ...(M.opts || {}) }, def.secs || null, def.center || null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);
    const inst = pieceInstance(G, site.model.mats);
    // Eleven Altars' workshop pieces are made for its bigger altars: on a table each is shrunk, if it needs to be, to
    // stand within 24 cm across and 36 cm tall (about the size of Christopher's own piece models)
    const b = G.box, wide = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, 1e-3), tall = Math.max(b.max.y - b.min.y, 1e-3);
    inst.grp.scale.setScalar(M.size || Math.min(1, 0.24 / wide, 0.36 / tall));
    return { obj: inst.grp, tris: G.tris };
  }
  // a candle piece standing on the ground: his drip candles (1, 2 or 3), or with ?candles=old the code-built ones
  candleObject(id, site, i, k = CANDLE_RING.k) {
    const I = R.D.items[id];
    if (!OLD_CANDLES && I.candleModel) { const g = candleGroup(I.candleModel, { k }); if (g) return { obj: g, tris: g.userData.tris }; }
    const M = I.groundModel || I.model || {};
    if (M.glb) { const m = itemMesh(M.glb); if (m) { m.scale.setScalar(CANDLE_RING.scale); return { obj: m, tris: m.userData.tris }; } }
    const def = M.build ? { secs: null, center: null } : BY_ID[M.ea || 'candle'];
    const G = M.build ? pieceGeometry(BUILDS[M.build], 7 + i * 13) : pieceGeometry(builderFor(def), 7 + i * 13, { ...defaultOpts(def), ...(M.opts || {}) }, def.secs || null, def.center || null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);
    const inst = pieceInstance(G, site.model.mats); inst.grp.scale.setScalar(CANDLE_RING.scale);
    return { obj: inst.grp, tris: G.tris };
  }
  // the candle spots round an altar, in the altar's own space (site null: a flat ground, the menu's view)
  candleSpots(site) {
    if (site && site.model.epic) return greatSpots(site.model, CANDLE_RING.deg);
    const W = this.p.world, r = site && site.kind === 'great' ? site.model.top.r + 1.35 : CANDLE_RING.r;
    return CANDLE_RING.deg.map(d => { const a = d * PI / 180, lx = sin(a) * r, lz = cos(a) * r;
      if (!site) return { x: lx, z: lz, y: 0 };
      if (site.kind === 'great') return { x: lx, z: lz, y: site.model.floor.y };
      const c = cos(site.rot), sn = sin(site.rot), x = site.x + lx * c + lz * sn, z = site.z - lx * sn + lz * c;
      return { x: lx, z: lz, y: W.h(x, z) - site.y }; });
  }
  // plan: { pieces: [ids], candles: [{ spot, item }] }, or null (take all away)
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
  // the set altar, drawn on one altar: the camp altar nearest the witches (or the great altar once lit)
  showSet(site) {
    if (this.shownAt === site) return;
    if (this.shownAt) this.dress(this.shownAt, null);
    this.shownAt = site; if (site) this.dress(site, A.planOf(A.setAltar(this.st)));
  }
  // ---------------------------------------------------------------- the altar seen close in the menu (step 3b)
  // Its own small scene, drawn by the page's renderer while the game is paused: a camp altar (Eleven Altars' model, lit),
  // the planned pieces on it and the candles round it, two lights of its own, the view turning slowly.
  menuView() {
    const self = this, P = this.p; let scene = null, cam = null, site = null, raf = 0, t0 = 0;
    function make() {
      scene = new THREE.Scene(); scene.background = new THREE.Color('#1a0f26');
      scene.add(new THREE.HemisphereLight('#c9b8ff', '#2a1a20', 1.6)); const d = new THREE.DirectionalLight('#ffe2c0', 1.8); d.position.set(2, 4, 3); scene.add(d);
      const lit = { value: 1 }, model = lesserAltar({ region: 'home', lit, raised: 1, seed: 3 });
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
      // on a tall phone the list covers the lower half, so the view looks lower, to lift the altar and its candles into the upper half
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
  // ---------------------------------------------------------------- the close view of an altar (Eleven Altars' level-up camera)
  siteView(site) {
    const top = site.model.top, tall = innerWidth < innerHeight, k = tall ? 1.6 : 1;
    let loc;
    if (site.model.epic) loc = greatView(site.model, tall);
    else if (site.kind === 'great') loc = tall ? { pos: [2.4, top.y + 3.2, 9.5], target: [0, top.y - 0.4, 0] } : { pos: [3.5, top.y + 2.4, 8.5], target: [1.2, top.y, 0] };
    else loc = tall ? { pos: [0.55 * k, top.y + 0.95 * k, 1.75 * k], target: [0, top.y - 0.55, -0.05] } : { pos: [1.25, top.y + 0.9, 1.85], target: [0.62, top.y - 0.1, -0.05] };
    const w = (p) => { const c = cos(site.rot), s = sin(site.rot); return [site.x + p[0] * c + p[2] * s, site.y + p[1], site.z - p[0] * s + p[2] * c]; };
    return { pos: w(loc.pos), look: w(loc.target) };
  }
  // the two witches stand either side of the altar, facing it (outside the candle ring)
  witchesAt(site) {
    const P = this.p, c = cos(site.rot), s = sin(site.rot), W = P.world, d = site.kind === 'great' ? 3.6 : 1.9, lz = site.kind === 'great' ? 4.2 : -0.3;
    [[P.player(), -d], [P.ally(), d]].forEach(([w, side], i) => {
      const st = site.model.epic ? greatStand(site.model, i) : { x: side, z: lz }, x = site.x + st.x * c + st.z * s, z = site.z - st.x * s + st.z * c;
      w.pos.set(x, site.kind === 'great' ? (P.solids.floor(x, site.y + 2, z, 0.5, 4) ?? W.h(x, z)) : W.h(x, z), z); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.dashT = 0;
      w.yaw = atan2(site.x - x, site.z - z);
    });
  }
  async ritual(site, secs) {
    const P = this.p, v0 = site.view(); let t = 0;
    site.litTo = 0.9;
    // the view turns slowly round the altar (Eleven Altars: autoRotate 0.9)
    await new Promise(res => { const step = () => { t += 1 / 30; const a = -t * 0.22; const dx = v0.pos[0] - site.x, dz = v0.pos[2] - site.z;
      P.S.freeCam = { pos: [site.x + dx * cos(a) + dz * sin(a), v0.pos[1], site.z - dx * sin(a) + dz * cos(a)], look: v0.look };
      if (t >= secs) res(); else setTimeout(step, 33); }; step(); });
  }
  restPulse(site) { if (site.model.rest) site.model.rest(); site.lit.value = 1; }
  // ---------------------------------------------------------------- the great altar's three dark candle holders (step 3b)
  holders() {
    const g = this.great; if (!g) return;
    const G = pieceGeometry(BUILDS.holder, 5); fixNormals(G.solid);
    const n = (R.D.levels.greatAltars.home || {}).holders || 3, fy = g.model.floor.y, r = 3.0;
    g.holders = [];
    if (g.model.epic) { for (const q of greatHolders(g.model, n)) { const inst = pieceInstance(G, g.model.mats); inst.grp.position.set(q.x, q.y, q.z); g.model.grp.add(inst.grp); g.holders.push({ grp: inst.grp, candle: null, a: q.a }); } return; }
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 30 * PI / 180, inst = pieceInstance(G, g.model.mats);
      inst.grp.position.set(sin(a) * r, fy, cos(a) * r); g.model.grp.add(inst.grp);
      g.holders.push({ grp: inst.grp, candle: null, a });
    }
  }
  // stand (or take away) the candles in the holders: as many as the level, up to the holders
  standGreat(n) {
    const g = this.great; this.greatStood = n;
    g.holders.forEach((h, i) => {
      if (i < n && !h.candle) { const o = this.candleObject('candle', g, i, CANDLE_RING.great); o.obj.position.y = 0.555; o.obj.rotation.y = i * 2.1; h.grp.add(o.obj); h.candle = o.obj; if (h.candle.userData.flames) candleLit(h.candle, !!this.st.great.home); }
      if (i >= n && h.candle) { h.grp.remove(h.candle); h.candle = null; }
    });
  }
  greatDone() { return { wraith: !!this.wraithBeaten || !this.fight, rites: this.st.rites || [], names: Object.fromEntries(Object.entries(RITES).map(([k, r]) => [k, r.title.replace(/^The /, 'the ')])) }; }
  greatLine() {
    const gs = A.greatState(this.st, 'home', this.greatDone());
    if (gs.lit) return 'The great altar is lit.';
    if (gs.missing.length) return 'The great altar stands dark. ' + gs.missing.map(m => m.line).filter(Boolean).join(' ');
    return 'All three holders hold a candle. The great altar can be lit.';
  }
  async lightGreat() {
    const P = this.p, g = this.great, ui = this.ui, s = this.st;
    const before = { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') };
    if (!A.greatState(s, 'home', this.greatDone()).canLight) return;
    this.lighting = true;
    P.S.hold = true; P.S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e) e.classList.add('gone'); } ui.prompt('');
    this.witchesAt(g); P.S.freeCam = g.view(); P.S.snap = true;
    this.standGreat(g.holders.length);
    const fast = !!this.fast;
    // the holders' candles light one by one
    for (const h of g.holders) { await wait(fast ? 10 : 650); if (h.candle.userData.flames) candleLit(h.candle, true); else h.candle.visible = true; try { chime(); } catch (_) { } }
    // the altar wakes with Eleven Altars' lit look (its star floor runs gold: its milestone)
    await wait(fast ? 10 : 400); this.greatWaking = true; if (g.model.milestone) g.model.milestone();
    const res = A.lightGreat(s, 'home', this.greatDone());
    this.events.push({ t: P.S.t, what: 'great lit', level: s.level }); this.ev('greatLit', { places: A.allows(s.level).pieces, candles: A.allows(s.level).candles });
    this.eased = true; this.easeEdge();
    this.lighting = false;
    await ui.setAt(g, { result: { ok: true, ...res.set }, before, title: `Level ${s.level}`, sub: `The great altar is lit. Your altar grows: ${A.allows(s.level).pieces} places and ${A.allows(s.level).candles} candles, three of them together. The wind eases on the island's north-east edge.`, secs: fast ? 0.05 : 3.2, fast, why: 'great altar lit' });
  }
  // ---------------------------------------------------------------- the way out (step 3b, a proposal: finds.json wayOut)
  wayOut() {
    const P = this.p, W = P.world, O = FINDS.wayOut, b = O.bearing * PI / 180, dx = sin(b), dz = -cos(b);     // x east, z south
    let r = 0, land = 0; while (r < 3000 && W.wallDist(dx * r, dz * r) > WALL.stop) { if (W.h(dx * r, dz * r) > W.wlAt(dx * r, dz * r) + 0.3) land = r; r += 4; }
    // edge: where the island's wall holds a witch back along that bearing; shore: the last land before it (the plants
    // that stand easy are round the shore: the sea wind blows over the water out there)
    this.edge = { x: dx * r, z: dz * r, r, bearing: O.bearing, shore: { x: dx * land, z: dz * land, r: land } };
    const inSector = (x, z) => { let d = atan2(x, -z) * 180 / PI - O.bearing; d = ((d + 540) % 360) - 180; return Math.abs(d) <= O.half; };
    this.inWayOut = inSector;
    const wa = W.windAt.bind(W), hi = W.holdInside.bind(W);
    W.windAt = (x, z) => { const w = wa(x, z); if (this.eased && inSector(x, z)) return { ...w, s: 0 }; return w; };
    W.holdInside = p => (this.eased && inSector(p.x, p.z) ? false : hi(p));
    this.easeEdge();
  }
  easeEdge() {
    const U = this.p.U, O = FINDS.wayOut; if (!U || !U.uEdge) return;
    U.uEdge.value.set(this.edge.shore.x, this.edge.shore.z, O.calm, this.eased ? O.after : O.before);
  }
  // ---------------------------------------------------------------- XP
  deed(name, why) {
    const s = this.st, r = A.gain(s, name);
    this.events.push({ t: this.p.S.t, what: name, xp: r.xp, kept: r.kept, total: s.xp, level: s.level, why });
    for (const k of ['io', 'kore']) for (const a of r.learned[k] || []) { this.say(`${NAME[k]} has learned ${R.D.abilities[a].name} for good.`, 3400); this.ev('learned', { spell: R.D.abilities[a].name }); }
    // a piece on the altar whose spells are all hers now: once, plainly
    const al = A.setAltar(s);
    if (al) for (const p of al.pieces) if (!A.isCandle(p.item) && !this.told['done:' + p.item] && A.pieceLearned(s, p.item)) { this.told['done:' + p.item] = 1; this.say(`${R.D.items[p.item].name}: learned. Keep it on your altar for its strength, or make room.`, 4200); }
    for (const L of r.grew) {
      try { chime(); } catch (_) { }
      this.ev('level'); if (A.barOf(s).last === 'great' && L === s.level) this.ev('barStop');
      if (A.barOf(s).last === 'great' && L === s.level) this.say(`Level ${L}. One more candle and one more place are yours. The bar stops here on Home Isle: the great altar must be lit to grow.`, 6000);
      else this.say(`Level ${L}. One more candle and one more place are yours: set your altar at a camp altar.`, 4800);
    }
    return r;
  }
  say(msg, ms = 2600) { this.toastQ.push([msg, ms]); }
  ev(n, d) { if (this.lessons) this.lessons.emit(n, d); }      // (step 3e: for the lessons)
  // ---------------------------------------------------------------- what she is standing at, and the prompt
  nearest() {
    const P = this.p, w = P.player(), x = w.pos.x, z = w.pos.z, y = w.pos.y; let best = null, bd = 1e9;
    const take = (d, o) => { if (d < bd) { bd = d; best = o; } };
    for (const it of P.marks.altars) if (!it.kindled) { const d = hypot(x - it.x, z - it.z); if (d < Math.min(4.5, it.r + 1.2) && Math.abs(y - it.y) < 4) take(d, { what: 'kindle', it }); }
    for (const f of this.finds) if (!f.site && !this.taken.has(f)) { const d = hypot(x - f.x, z - f.z); if (d < 2.6 && Math.abs(y - f.y) < 2.5) take(d, { what: 'take', f }); }
    for (const s of this.sites) { const d = hypot(x - s.x, z - s.z); if (d < s.reach && Math.abs(y - s.y) < (s.kind === 'great' ? 5 : 3)) take(d, { what: 'site', s }); }
    return best;
  }
  label(n) {
    if (!n) return '';
    if (n.what === 'kindle') return this.riteOf(n.it) ? 'Begin the rite' : 'Kindle the shrine';
    if (n.what === 'take') return `Take the ${n.f.name}`;
    const s = n.s;
    if (s.kind === 'great' && !this.st.great.home) {
      if (A.greatState(this.st, 'home', this.greatDone()).canLight) return 'Light the great altar';
      return this.greatStood < min(this.st.level, s.holders.length) ? 'Stand your candles' : 'The great altar';
    }
    if (!s.raised) return 'Raise the camp altar';
    return A.planDiffers(this.st) || !A.setAltar(this.st) ? 'Set my altar' : 'Rest';
  }
  act(n) {
    const P = this.p;
    if (!n) return;
    if (n.what === 'kindle') {
      if (this.riteOf(n.it)) this.beginRite(n.it); else this.kindleShrine(n.it, 'prompt');
    } else if (n.what === 'take') {
      const f = n.f; this.taken.add(f); this.give(f); this.ev('take'); if (f.kind === 'gear') this.ev('takeGear');
      this.say(f.kind === 'gear' ? `The ${f.name}. Wear it from the Gear screen.` : `The ${f.name}: an altar piece. Try it on your altar (Gear, then Your altar).`, 3800);
    } else {
      const s = n.s;
      if (s.kind === 'great' && !this.st.great.home) {
        if (A.greatState(this.st, 'home', this.greatDone()).canLight) { this.lightGreat(); }
        else { this.standGreat(min(this.st.level, s.holders.length)); this.say(this.greatLine(), 5200); this.ev('greatStand'); }
      } else if (!s.raised) {
        s.raised = true; s.rising = 0; this.events.push({ t: P.S.t, what: 'raised', at: s.id });
        const w = s.waiting.filter(f => !this.taken.has(f));
        for (const f of w) { this.taken.add(f); this.give(f); }
        this.say(w.length ? `The camp altar rises. On it: ${w.map(f => f.name).join(', ')}.` : 'The camp altar rises.', 3600);
        this.save('raised');
        if (!A.setAltar(this.st) && !this.told.firstCamp) { this.told.firstCamp = 1; this.say('Your altar is not built yet. Tap "Set my altar" to choose its pieces here.', 5200); }
      } else if (A.planDiffers(this.st) || !A.setAltar(this.st)) {
        P.input.jump = false;
        const c = A.checkPlan(this.st);
        // a plan ready to set is set at once; otherwise the altar view opens here, to finish it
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
  // ---------------------------------------------------------------- shrines and rites (stage B)
  // the rite a shrine holds (Eleven Altars: six of its altars), or null; once kindled, none
  riteOf(a) { const k = a && a.spot && a.spot.kind; return k && RITES[k] && !a.kindled ? k : null; }
  kindleShrine(a, how) {
    if (a.kindled) return false; a.kindled = true;
    this.p.parts.burst(new THREE.Vector3(a.x, a.y + 1.2, a.z), [1.0, 0.9, 0.5], 120, 6, 0.5, 1.6, 2);
    this.say(`The shrine is kindled${how === 'cast' ? ' by the spell' : ''}. +${R.D.xp.lightAltar} XP`, 3200); this.ev(how === 'cast' ? 'kindleCast' : 'kindle'); this.deed('lightAltar', a.name);
    this.events.push({ t: this.p.S.t, what: 'kindled', how, at: a.name }); return true;
  }
  // a rite: Eleven Altars' puzzle panel. Solved, the shrine kindles, the rite's XP and the shrine's are given, and its
  // spell is both witches' for good
  beginRite(a, o = {}) {
    const P = this.p, kind = this.riteOf(a); if (!kind || this.riteBusy) return null;
    this.riteBusy = true; this.ui.prompt(''); P.pause(); this.ev('riteBegin');
    const close = openRite(kind, {
      onSolve: () => {
        a.kindled = true; this.st.rites = [...new Set([...(this.st.rites || []), kind])];
        const id = Object.keys(R.D.abilities).find(k => R.D.abilities[k].rite === kind);
        for (const w of ['io', 'kore']) { const W = this.st.witches[w]; if (id && !W.learned.includes(id)) W.learned.push(id); }
        // Dec 9: a rite may give a piece instead of a spell (the Weaver's Rite: the Basket of yarn); its panel's last line says so
        const gift = (FINDS.riteGives || {})[kind];
        if (gift) { this.st.held[gift] = (this.st.held[gift] || 0) + 1; const el = document.querySelector('#rite .status'); if (el) el.textContent = `The shrine kindles. The ${R.D.items[gift].name} is yours.`; }
        this.deed('solveRite', RITES[kind].title); this.deed('lightAltar', a.name);
        this.events.push({ t: P.S.t, what: 'rite', kind, spell: id }); this.ev('rite:' + kind);
        if (this.cast && id) this.cast.chosen[P.player().kind] = id;
        this.save('rite');
      },
      onLeave: solved => { this.riteBusy = false; P.resume(); if (solved) { const id = Object.keys(R.D.abilities).find(k => R.D.abilities[k].rite === kind), A = R.D.abilities[id], gift = (FINDS.riteGives || {})[kind];
        if (gift) this.say(`The ${R.D.items[gift].name}: set it on your altar at a camp altar, then switch to Kore (the Io button) to cast its bridge of thread.`, 6500);
        else this.say(`You learned ${A.name}, both of you, for good. ${A.text} Choose it beside the Cast button.`, 5600); if (this.great && !this.st.great.home) this.say(this.greatLine(), 4600); } if (o.onLeave) o.onLeave(solved); },
    });
    this.closeRite = close; return close;
  }
  give(f) { if (f.kind === 'gear') R.addGear(this.st, f.id); else this.st.held[f.id] = (this.st.held[f.id] || 0) + 1; this.events.push({ t: this.p.S.t, what: 'took', id: f.id }); }
  openGear() { const P = this.p; if (this.ui.building || this.lighting) return; this.ui.prompt(''); this.ui.gear.open(P.player().kind); P.pause(); this.gearOpen = true; }
  // ---------------------------------------------------------------- the end of the build (step 3b): going out where the wind has eased
  endCard() {
    if (document.getElementById('gEnd')) return;
    const s = this.st, mins = Math.floor(this.played / 60), secs = Math.floor(this.played % 60), P = this.p;
    const pieces = this.finds.filter(f => f.kind === 'piece'), raised = this.sites.filter(o => o.kind === 'lesser' && o.raised).length;
    const d = document.createElement('div'); d.id = 'gEnd';
    d.style.cssText = 'position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(14,8,22,.82);font-family:var(--serif,Georgia,serif);color:#efe6f7;padding:16px';
    const row = (a, b) => `<tr><td style="text-align:left;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18)">${a}</td><td style="text-align:right;padding:7px 4px;border-top:1px solid rgba(226,184,110,.18);color:#ffe0a0;font-weight:700">${b}</td></tr>`;
    d.innerHTML = `<div style="width:min(420px,100%);border-radius:18px;padding:18px 18px 14px;background:rgba(26,12,38,.97);border:1px solid rgba(240,201,122,.5);text-align:center">
      <h2 style="margin:0 0 4px;font:700 28px var(--serif);color:#f6dfbc">Home Isle</h2><div style="color:#b9a6cf;font-size:15px;margin-bottom:10px">${Journey.inGame() ? 'Noi\'s ship waits where the wind has eased.' : 'This is as far as the build goes.'}</div>
      <table style="width:100%;border-collapse:collapse;font-size:17px;font-variant-numeric:tabular-nums">${row('Level', s.level)}${row('Pieces found', `${pieces.filter(f => this.taken.has(f)).length} of ${pieces.length}`)}${row('Shrines kindled', `${P.marks.altars.filter(a => a.kindled).length} of ${P.marks.altars.length}`)}${row('Camp altars raised', `${raised} of ${this.sites.filter(o => o.kind === 'lesser').length}`)}${row('Time played', `${mins} min ${String(secs).padStart(2, '0')} s`)}</table>
      <button class="gr-btn" id="gEndSail" style="width:100%;margin-top:14px;min-height:50px">Sail on to Mirrormere</button>
      <button class="gr-btn" id="gEndBack" style="width:100%;margin-top:8px;min-height:50px">Back to the island</button></div>`;
    document.body.appendChild(d); P.pause(); this.left = true; this.events.push({ t: P.S.t, what: 'left' }); this.save('left');
    // Altars (journey, Dec 14): Noi's ship takes them on. What they carry (game/shared/journey.js): the rules save, the
    // setting the Blight Wraith was beaten at (the cap for later gate bosses), the minutes played. In the whole game the
    // next land opens; on this page alone a card says where the ship goes and the carried save waits for Mirrormere's page.
    d.querySelector('#gEndSail').onclick = () => { this.events.push({ t: P.S.t, what: 'sail', to: 'mirrormere' }); Journey.leave('mirrormere', this.carried()); };      // (on this page alone the ship's card stands over this one; "Stay here" comes back to it)
    d.querySelector('#gEndBack').onclick = () => {
      d.remove(); const w = P.player(), k = (this.edge.r - 40) / Math.max(1, hypot(w.pos.x, w.pos.z));
      for (const v of [P.player(), P.ally()]) { v.pos.x = this.edge.x * (this.edge.r - 40) / this.edge.r + (v === w ? 0 : 2); v.pos.z = this.edge.z * (this.edge.r - 40) / this.edge.r; v.pos.y = P.world.h(v.pos.x, v.pos.z); v.vy = 0; }
      void k; this.leftAt = P.S.t; P.resume();
    };
  }
  // Altars (journey): what the witches carry on to the next land (game/shared/journey.js)
  carried() {
    let c = { rules: A.save(this.st), beaten: {}, lands: [], t: Math.round(this.played / 6) / 10, from: 'home-isle' };
    if (this.bosses && this.bosses.wraith) c = Journey.beat(c, 'home-isle', this.bosses.wraith);
    return c;
  }
  // ---------------------------------------------------------------- every frame
  watch() { if (this.gearOpen && !this.ui.gear.isOpen() && !this.ui.viewing) { this.gearOpen = false; this.p.resume(); } }
  update(dt) {
    const P = this.p, S = P.S;
    this.off = !!P.marks.off;          // the test panel's Landmarks switch hides the altars too
    if (!this.ui.building && !this.lighting) this.played += dt;
    tickCandles(S.t);
    // the toasts, one after another (quicker when several wait); none while the altar is being set
    this.toastT -= dt;
    if (this.ui.building || this.lighting || (this.fight && this.fight.open)) { const t = document.getElementById('toast'); if (t) t.classList.remove('on'); }      // (step 4: none over a fight; they wait till it ends)
    else if (this.toastT <= 0 && this.toastQ.length) { const [m, ms] = this.toastQ.shift(), k = this.toastQ.length > 1 ? 0.55 : 1; P.toast(m, ms * k); this.toastT = Math.min(ms, 2800) * k / 1000; }
    // the altars: rising, kindling (Eleven Altars' rest.js and altars.js easing)
    for (const o of this.sites) {
      if (o.rising != null) { o.rising = min(1, o.rising + dt / 1.5); o.model.raise(ease(o.rising)); if (o.rising >= 1) o.rising = null; }
      const target = o.litTo != null && this.ui.building ? o.litTo : o.kind === 'lesser' ? (o === this.shownAt ? 1.0 : o.raised ? (o.last ? 0.8 : 0.65) : 0.12) : (this.st.great.home ? 1.0 : 0.0);
      o.lit.value += (target - o.lit.value) * min(1, dt * (o.kind === 'lesser' ? 1.5 : 0.6));
      if (!this.ui.building) o.litTo = null;
      // drawn within 300 m; on the Phone setting a camp altar within 140 m and the great altar within 200 m
      const d = hypot(P.camera.position.x - o.x, P.camera.position.z - o.z); o.model.grp.visible = !this.off && d < (o.kind === 'lesser' ? this.cullD[0] : this.cullD[1]);
      if (d < 120) o.model.update(dt, S.t);
    }
    for (const it of P.marks.altars) { const want = it.kindled ? 1 : 0; it.lit.value += (want - it.lit.value) * min(1, dt * 2.5); }
    if (this.ui.building || this.lighting) return;
    const w = P.player();
    // the set altar is drawn on the camp altar nearest the witches (and on the great altar once it is lit)
    if (S.frame % 30 === 0 && A.setAltar(this.st)) {
      let best = null, bd = 1e9; for (const o of this.sites) if (o.raised && (o.kind === 'lesser' || this.st.great.home)) { const d = hypot(w.pos.x - o.x, w.pos.z - o.z); if (d < bd) { bd = d; best = o; } }
      if (best !== this.shownAt) this.showSet(best);
    }
    // glimmers: gold where something waits to be taken, lilac over a sleeping shrine (Eleven Altars' own motes)
    if (S.frame % 2 === 0) {
      for (const f of this.finds) if (!f.site && !this.taken.has(f)) { const d = hypot(w.pos.x - f.x, w.pos.z - f.z);
        if (d < 45 && Math.random() < dt * 9) P.parts.emit(f.x + (Math.random() - 0.5) * 0.5, f.y + 0.2 + Math.random() * 0.3, f.z + (Math.random() - 0.5) * 0.5, 0, 0.5, 0, [1.0, 0.8, 0.35], 0.22, 1.4, 0.5);
        // Dec 10: the piece on the Drift's fifth island: the same gold glimmer, seen from far below (finds.json driftGlow)
        const G = FINDS.driftGlow; if (G && !this.noShine && f.at === 'The Drift ' + (G.i + 1) && d >= 45 && d < G.shine) { const I = DRIFT_SPOTS[G.i];
          // the glimmer spills over the island's rim and drifts down under it, so it is seen from below
          for (let k = 0; k < 2; k++) if (Math.random() < dt * 30) { const a = Math.random() * 6.283, r = I.r * (0.85 + Math.random() * 0.2); P.parts.emit(I.x + Math.cos(a) * r, f.y - 0.5 - Math.random() * 2, I.z + Math.sin(a) * r, 0, -1.6, 0, [1.0, 0.8, 0.35], G.shineSize, 5.0, 0.15); } } }
      for (const it of P.marks.altars) if (!it.kindled && hypot(w.pos.x - it.x, w.pos.z - it.z) < 30 && Math.random() < dt * 6) P.parts.emit(it.x + (Math.random() - 0.5) * 2, it.y + 2.6 + Math.random(), it.z + (Math.random() - 0.5), 0, 0.4, 0, [0.6, 0.4, 0.9], 0.25, 1.5, 0.5);
    }
    if (S.frame % 6 === 0) {
      // a landmark reached for the first time
      for (const l of this.places) if (!this.found.has(l.name) && hypot(w.pos.x - l.x, w.pos.z - l.z) < l.r && (!l.above || w.pos.y > DRIFT_SPOTS[DRIFT_SPOTS.length - 1].y + this.p.marks.msFoot - 20)) {
        this.found.add(l.name); this.say(`${l.say} +${R.D.xp.findPlace} XP`, 3800); this.deed('findPlace', l.name); break; }
      const n = S.talking || (this.fight && this.fight.open) || this.ui.gear.isOpen() ? null : this.nearest(); this.lastNear = n;      // (step 4: none in a fight)
      this.ui.prompt(this.label(n), () => this.act(this.lastNear));
      const g = this.great; if (g && !this.told.great && hypot(w.pos.x - g.x, w.pos.z - g.z) < 9) { this.told.great = 1; if (!this.st.great.home) this.say(this.greatLine(), 4200); }
      // going out where the wind has eased ends the build
      if (this.eased && !this.left && this.inWayOut(w.pos.x, w.pos.z) && P.world.wallDist(w.pos.x, w.pos.z) < -FINDS.wayOut.leaveAt && !(this.leftAt && S.t - this.leftAt < 5)) this.endCard();
      if (this.eased && !this.told.eased && this.inWayOut(w.pos.x, w.pos.z) && P.world.wallDist(w.pos.x, w.pos.z) < 60) { this.told.eased = 1; this.say('The wind off the sea has eased here.', 3200); this.ev('eased'); }
      if (!this.eased && P.world.windAt(w.pos.x, w.pos.z).s > 0.15) this.ev('windEdge');      // (step 3e: the sea wind pushing her back)
      if (this.eased && this.inWayOut(w.pos.x, w.pos.z) && P.world.wallDist(w.pos.x, w.pos.z) < this.edge.r - this.edge.shore.r + 40) this.ev('nearWayOut');
    }
    // the opening tip, once
    if (!this.told.tip && S.t > 4.5) { this.told.tip = 1; this.say('Build your altar: open Gear, then "Your altar", and choose what stands on it. Set it at a camp altar.', 7000); }
    if (this.noSave === true && !this.told.noSave) { this.told.noSave = 1; this.say('This browser will not let the game save, so progress will not be kept after closing.', 5200); }
    this.ui.tick();
  }
  // ---------------------------------------------------------------- saving (step 3b)
  storage() {
    try { const k = '__altars_test__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); this.noSave = false; } catch (_) { this.noSave = true; }
    if (TESTING) this.noSave = this.noSave || 'testing';
  }
  snapshot() {
    return { v: 1, when: Date.now(), rules: A.save(this.st), found: [...this.found], taken: [...this.taken].map(f => f.n), kindled: this.p.marks.altars.map((a, i) => (a.kindled ? i : -1)).filter(i => i >= 0),
      raised: this.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => o.id), greatStood: this.greatStood, eased: this.eased, left: this.left, played: Math.round(this.played * 10) / 10, told: { ...this.told }, last: this.lastAt || null, cast: this.cast ? this.cast.save() : null, castTold: this.cast ? { ...this.cast.told } : {}, lessons: this.lessons ? this.lessons.save() : (this.savedLessons || null), beasts: this.beasts ? this.beasts.save() : (this.savedBeasts || null), wraith: !!this.wraithBeaten, bosses: this.bosses || {} };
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
    const P = this.p, r = A.load(o.rules); this.st = r.st; this.loadProblems = r.problems;
    for (const n of o.found || []) this.found.add(n);
    for (const i of o.taken || []) if (this.finds[i]) this.taken.add(this.finds[i]);
    for (const i of o.kindled || []) { const a = P.marks.altars[i]; if (a) { a.kindled = true; a.lit.value = 1; } }
    for (const id of o.raised || []) { const s = this.sites.find(x => x.id === id); if (s) { s.raised = true; s.model.raise(1); } }
    this.told = { ...(o.told || {}) }; this.played = o.played || 0; this.eased = !!o.eased; this.left = !!o.left;
    if (this.st.great.home) { this.great.lit.value = 1; this.standGreat(this.great.holders.length); }
    else if (o.greatStood) this.standGreat(min(o.greatStood, this.great.holders.length));
    this.easeEdge();
    this.savedLessons = o.lessons || null; this.savedBeasts = o.beasts || null; this.wraithBeaten = !!o.wraith; this.bosses = o.bosses || {};      // (the setting each gate boss was beaten at)      // (step 4: the animals calmed)      // (step 3e; a save from before has none)
    this.savedCast = o.cast || null; this.savedCastTold = o.castTold || {};      // (stage B: the chooser; a stage A save has none)
    // Dec 9: a stage B save: the Weaver's Rite taught Threadbridge to both. Now it gives the Basket of yarn instead: Io
    // loses the spell; Kore keeps it (it is hers, as the basket would make it); the basket is given if the rite was done
    { const io = this.st.witches.io; io.learned = io.learned.filter(a => a !== 'threadbridge'); delete io.progress.threadbridge;
      for (const [k, id] of Object.entries(FINDS.riteGives || {})) if (k !== '_about' && (this.st.rites || []).includes(k) && !(this.st.held[id] > 0)) this.st.held[id] = 1; }
    // the witches start at the altar they last used
    const at = this.sites.find(x => x.id === o.last);
    if (at) { const c = cos(at.rot), sn = sin(at.rot), d = at.kind === 'great' ? 8 : 3.2;
      [[P.player(), 0], [P.ally(), 1.6]].forEach(([w, side]) => { const x = at.x + side * c + d * sn, z = at.z - side * sn + d * c; w.pos.set(x, P.world.h(x, z), z); w.yaw = atan2(at.x - x, at.z - z); });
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
    if (Number.isFinite(lv) && lv > 1) while (this.st.level < lv && this.quickLevel());
    else if (Number.isFinite(lv) && lv === 1) this.quickLevel(true);
    if (Number.isFinite(xp) && xp > 0) { const s = this.st; s.xp = 0; A.gain(s, xp); }
    if (Number.isFinite(lv) || Number.isFinite(xp) || have) this.told.tip = 1;      // no opening tip in a test
  }
  haveAll() {
    for (const f of this.finds) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); }
    for (const [k, id] of Object.entries(FINDS.riteGives || {})) if (k !== '_about' && !(this.st.held[id] > 0)) this.st.held[id] = 1;     // (every piece, the rites' gifts too; the basket teaches only Kore)
    for (const s of this.sites) if (s.kind === 'lesser' && !s.raised) { s.raised = true; s.model.raise(1); }
  }
  // the next level at once (and the altar set with the test plan's pieces at the test plan's camp altar). first: level 1's set only
  quickLevel(first) {
    const s = this.st, plan = FINDS.testPlan[String(first ? 1 : s.level + 1)];
    if (!first) {
      if (s.level + 1 > A.topLevel(s)) { this.quickRites(); if (A.greatState(s, 'home', this.greatDone()).canLight) { this.standGreat(3); this.great.lit.value = 1; const r = A.lightGreat(s, 'home', this.greatDone()); this.eased = true; this.easeEdge(); for (const h of this.great.holders) if (h.candle) candleLit(h.candle, true); this.shownAt = null; return r.ok; } return false; }
      s.xp = Math.max(s.xp, A.xpFor(s.level + 1)); A.gain(s, 0);
    }
    if (!plan) return true;
    const site = this.sites.find(o => o.id === plan.at);
    for (const id of plan.pieces) if (!R.D.items[id].always && !(s.held[id] > 0)) { const f = this.finds.find(f => f.id === id && !this.taken.has(f)); if (f) this.taken.add(f); s.held[id] = (s.held[id] || 0) + 1; }
    if (!site.raised) { site.raised = true; site.model.raise(1); for (const f of site.waiting) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); } }
    s.plan.pieces = plan.pieces.slice(0, A.allows(s.level).pieces);
    const r = A.setPlan(s, site.id); if (!r.ok) { console.warn(r.problems); return false; }
    this.shownAt = null; this.showSet(site); return true;
  }
  riteGives() { return FINDS.riteGives || {}; }
  // for testing: the great altar's rites done at once (as solving them would: shrine kindled, spell to both, XP)
  quickRites() {
    const want = ((R.D.levels.greatAltars.home || {}).asks || {}).rites || [];
    for (const k of want) { if ((this.st.rites || []).includes(k)) continue; const a = this.p.marks.altars.find(a => a.spot && a.spot.kind === k); if (a) { a.kindled = true; a.lit.value = 1; }
      this.st.rites = [...(this.st.rites || []), k]; const id = Object.keys(R.D.abilities).find(i => R.D.abilities[i].rite === k);
      for (const w of ['io', 'kore']) if (id && !this.st.witches[w].learned.includes(id)) this.st.witches[w].learned.push(id); this.deed('solveRite', k); this.deed('lightAltar', k); }
  }
  panelBox() {
    const d = document.createElement('div');
    d.innerHTML = `<h4 style="margin:12px 0 4px;color:#f0c97a">Growing (step 3b)</h4><div class="note" id="tpGrow"></div>
      <div class="row" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><button data-g="xp20" style="flex:1 1 26%">+20 XP</button><button data-g="xp60" style="flex:1 1 26%">+60 XP</button><button data-g="xp200" style="flex:1 1 26%">+200 XP</button>
      <button data-g="have" style="flex:1 1 45%;white-space:normal">Carry everything</button><button data-g="level" style="flex:1 1 45%;white-space:normal">Next level now</button>
      <button data-g="over" style="flex:1 1 100%;white-space:normal">Start over (forget what was saved)</button></div>`;
    const paint = () => { const s = this.st, b = A.barOf(s); d.querySelector('#tpGrow').textContent = `Level ${s.level} · ${s.xp} XP · ${b.stopped ? 'bar stopped' : `next level at ${b.to} XP`} · places found ${this.found.size} · shrines kindled ${this.p.marks.altars.filter(a => a.kindled).length} of 11 · ${this.noSave ? 'not saving' : `saved ${this.saves} times`}`; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
      if (g.startsWith('xp')) this.deed(+g.slice(2), 'test panel'); else if (g === 'have') this.haveAll(); else if (g === 'level') this.quickLevel(); else if (g === 'over') this.startOver(); paint(); });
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
      found: [...this.found], kindled: this.p.marks.altars.filter(a => a.kindled).map(a => a.name), taken: [...this.taken].map(f => f.id),
      raised: this.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => o.id), shownAt: this.shownAt ? this.shownAt.id : null,
      great: { ...A.greatState(s, 'home', this.greatDone()), stood: this.greatStood }, rites: [...(s.rites || [])], eased: this.eased, left: this.left, played: this.played, saves: this.saves, noSave: this.noSave, loaded: this.loaded || null, edge: this.edge };
  }
}
function defaultOpts(def) { const o = {}; for (const [k, v] of Object.entries(def.opts || {})) o[k] = v[0]; return o; }
