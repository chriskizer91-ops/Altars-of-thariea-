// Home Isle, step 3: the altar (Altars of Thariea, Dec 9, 2026). Christopher: "Yes let's move on to step three".
//
// Growing, as Eleven Altars has it (its rules, game/src/rules, bundled with this game's tables and the changes in
// growth_patches.mjs): one experience total (XP) and one level for the two witches; an altar for each level, holding
// the level + 2 pieces; candles give flames; flames switch passives on; pieces add strength by their kind; a spell or
// ability is learned for good once enough XP has been earned while its teacher stands on a built altar or is worn.
// This game's decisions where they differ: named altar pieces teach (the group rule), five things to wear, no hats or robes.
//
// On the island (this file):
//   - XP without creatures: Eleven Altars' deeds that need none. Reaching a landmark the first time (findPlace, 20 XP;
//     its own lines and radii, landmarks.js discover) and kindling one of the eleven little altars (lightAltar, 15 XP).
//     Altars: in Eleven Altars a little altar is kindled by a spell cast at it, or by its rite; here, walking up to it
//     and one prompt ("Kindle the altar"). The six rites are not here (a later step).
//   - Eleven Altars' eight lesser altar sites (altars2/sites.js) and the island's great altar, each its own model
//     (altars2/models.js), full size, at their one-third spots. A lesser altar sleeps in the ground until raised ("Raise
//     the altar"); a raised one is where a level's altar is built ("Build the altar", when there is XP enough) and a rest
//     spot ("Rest": Eleven Altars' altar sheet, to lay gear down or weave two pieces into one; nothing is saved yet).
//     The great altar stands dark: in Eleven Altars it lights when the Star breaks (a later step).
//   - Where gear and altar pieces are found: finds.json (a proposal). A small gold glimmer shows where; "Take ...".
//   - Built altars show their pieces: Eleven Altars' workshop pieces (workshop/pieces.js) and Christopher's own models
//     where a piece is one of his (game/shared/items3d.js).
// Altars: no lights are added (every light costs every surface on the phone): the altar models' own candle lights are
// taken out; their candles, glows and stone still kindle.
//
// For testing, on the page address: ?xp=200 (start with 200 XP), ?level=2 (levels 1 and 2 already built, with the test
// plan's pieces), ?have=all (carry every altar piece and every piece of gear that can be found). The same are in the
// hidden test panel. Nothing is saved between visits (saving is step 6).
import * as THREE from 'three';
import * as R from 'ea/rules/index.js';
import { lesserAltar, greatAltar } from 'ea/altars2/models.js';
import { BY_ID, builderFor } from 'ea/workshop/pieces.js';
import { pieceGeometry, pieceInstance, KIT } from 'ea/altars.js';
import { lathe } from 'ea/kit.js';
import { MESAS } from 'ea/layout.js';
import { itemMesh } from '../shared/items3d.js';
import { makeGrowthUI } from '../shared/growth_ui.js';
import { here, SPOTS, ALTAR_SPOTS, DRIFT_SPOTS, SITE_SPOTS } from './isle_layout.js';
import FINDS from './finds.json';
import { fixNormals } from './isle_marks.js';

const { hypot, atan2, sin, cos, PI, min, max } = Math;
const QS = new URLSearchParams(location.search);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const NAME = { io: 'Io', kore: 'Kore' };
// Altars (Dec 9): the spots round a lesser altar where its candles may stand (a proposal): degrees from its front, metres
// out, how much bigger than a table candle, and the arrangement "Set them for me" uses for each count of candles. Eight
// spots, so on Home Isle (1 to 3 candles) where they stand is a real choice.
// Altars (Dec 9, follow-up 2; Christopher: "you can make a cluster of 2"): the cluster of 2, made from Eleven Altars' own
// candle (workshop/pieces.js oneCandle: its medium and short candles, its iron dish, its lilac wax), the two standing
// together on one wider iron dish. No new sculpting and no new pictures.
const BUILDS = {
  candlePair(A) {
    const r = 0.06; A.add(lathe([[0.001, 0], [r * 1.5, 0.004], [r * 2.3, 0.02], [r * 2.4, 0.03], [r * 2.1, 0.026], [0.001, 0.014]], 22), KIT.IRON, 0);
    KIT.candle(A, -0.035, 0.014, 0.012, 0.34, 0.058, KIT.WAX.lilac, {});
    KIT.candle(A, 0.065, 0.014, -0.03, 0.2, 0.05, KIT.WAX.lilac, {});
  },
};
export const CANDLE_RING = { deg: [0, 45, -45, 90, -90, 135, -135, 180], r: 1.2, scale: 1.5, auto: { 1: [0], 2: [1, 2], 3: [0, 5, 6] }, fill: [1, 2, 3, 4, 5, 6, 0, 7] };

// ---------------------------------------------------------------- the lesser altars and the great altar: isle_layout.js SITE_SPOTS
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
    { name: 'Moonstair', ...S.moonstair }, { name: 'Windneedle', ...S.needle }, { name: 'Sky Garden', x: garden.x, z: garden.z, r: 26, above: true },
    { name: 'Elderhollow', ...S.elderhollow }, { name: 'Thimble Cottage', ...S.cottage }, { name: 'Wellstair', ...S.wellstair },
    { name: 'Starfall Observatory', ...S.observatory }, { name: 'Veilfall', x: S.library.falls.x, z: S.library.falls.z }, { name: 'Lantern Mesa', ...here(lm.x, lm.z) },
  ].map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r === 26 ? 26 : 18, above: !!p.above, say: LINES[p.name] }));
}

export class IsleGrowth {
  // page: { scene, world, solids, marks, parts, camera, S, toast(msg, ms), player(), ally(), pause(), resume() }
  constructor(page) {
    this.p = page; this.R = R;
    this.st = R.newGame();
    this.found = new Set(); this.taken = new Set(); this.events = [];
    this.toastQ = []; this.toastT = 0;
  }
  build() {
    const P = this.p, W = P.world, h = (x, z) => W.h(x, z);
    this.cullD = P.preset === 'phone' ? [140, 200] : [300, 300];
    // ---- the sites
    this.sites = siteList().map(s => {
      const lit = { value: 0 }, model = s.kind === 'lesser' ? lesserAltar({ region: 'home', lit, raised: 0, seed: s.id.length }) : greatAltar({ region: 'home', lit });
      const lights = []; model.grp.traverse(o => { if (o.isLight) lights.push(o); }); for (const l of lights) l.parent.remove(l);    // no added lights (see above)
      const gy = s.kind === 'great' ? this.greatGround(s) : h(s.x, s.z);
      model.grp.position.set(s.x, gy, s.z); model.grp.rotation.y = s.rot; P.scene.add(model.grp);
      const o = { ...s, y: gy, model, lit, raised: s.kind !== 'lesser', rising: null, reach: s.kind === 'lesser' ? 3.2 : 7.0, built: 0, pieces: null, lights: lights.length };
      o.view = () => this.siteView(o);
      return o;
    });
    // ---- the pieces waiting at lesser altars, and the finds in the island's places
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
    for (const s of this.sites) s.waiting = this.finds.filter(f => f.site === s);
    this.places = places();
    // ---- the screens
    this.ui = makeGrowthUI({
      R, st: () => this.st, toast: (m, ms) => this.say(m, ms), land: 'Home Isle',
      pause: () => P.pause(), resume: () => P.resume(),
      hold: on => { P.S.hold = on; P.S.panelBusy = on; P.input.keys = {}; P.input.x = P.input.y = 0; },
      hud: on => { for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.toggle('gone', !on); } if (!on) this.ui.prompt(''); },
      freeCam: v => { P.S.freeCam = v; P.S.snap = true; },
      witchesAt: site => this.witchesAt(site),
      showPieces: (site, b) => this.dress(site, b),
      spots: site => this.candleSpots(site), spotR: CANDLE_RING.r,
      spotOrder: n => (CANDLE_RING.auto[n] || CANDLE_RING.fill.slice(0, n)).slice(),
      built: (site, b, level) => { site.built = level; site.last = true; this.dress(site, b); this.restPulse(site); this.events.push({ t: P.S.t, what: 'built', level, at: site.id }); },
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
    this.testSwitches();
  }
  // ---------------------------------------------------------------- places on the island, by name
  placeSpot(name) {
    const S = SPOTS;
    const byName = { 'Thimble Cottage': S.cottage, Wellstair: S.wellstair, 'Hidden Library': { x: S.library.x, z: S.library.z }, 'Lantern Mesa beacon': S.beacon, Moonstair: S.moonstair,
      'Starfall Observatory': S.observatory, Elderhollow: S.elderhollow, Windneedle: S.needle };
    if (byName[name]) return { rot: 0, ...byName[name] };
    const a = ALTAR_SPOTS.find(a => a.name === name); if (a) return { x: a.x, z: a.z, rot: a.rot };
    return null;
  }
  // the ground under the great altar: the land's own height there (it stands 24 m off the observatory, below the mesa top)
  greatGround(s) { return this.p.world.h(s.x, s.z); }
  // ---------------------------------------------------------------- what is shown on a built altar
  // the pieces stand on the table's top in fixed places, along the runner, every other one a little further back
  slots(site, n) {
    const top = site.model.top.y + 0.004, out = [], span = min(1.0, 0.26 * (n - 1));
    for (let i = 0; i < n; i++) out.push({ x: n > 1 ? -span / 2 + span * i / (n - 1) : 0, y: top, z: n > 2 ? (i % 2 ? -0.13 : 0.1) : 0 });
    return out;
  }
  pieceObject(id, site, i, ground = false) {
    const I = R.D.items[id], M = (ground && I.groundModel) || I.model || {};
    if (M.glb) { const m = itemMesh(M.glb); if (m) { if (ground) m.scale.setScalar(CANDLE_RING.scale); return { obj: m, tris: m.userData.tris }; } }
    const def = M.build ? { secs: null, center: null } : BY_ID[M.ea || 'candle'];
    const G = M.build ? pieceGeometry(BUILDS[M.build], 7 + i * 13) : pieceGeometry(builderFor(def), 7 + i * 13, { ...defaultOpts(def), ...(M.opts || {}) }, def.secs || null, def.center || null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);      // (step 2's fix: points with no direction turn the Laptop's glow black)
    const inst = pieceInstance(G, site.model.mats);
    // Altars: Eleven Altars' workshop pieces are made for its bigger altars and clearings; on a lesser altar's table each
    // is shrunk, if it needs to be, to stand within 24 cm across and 36 cm tall (about the size of Christopher's own
    // piece models), unless items.json gives it a size
    const b = G.box, wide = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, 1e-3), tall = Math.max(b.max.y - b.min.y, 1e-3);
    const k = ground ? CANDLE_RING.scale : M.size || Math.min(1, 0.24 / wide, 0.36 / tall); inst.grp.scale.setScalar(k);
    return { obj: inst.grp, tris: G.tris, spins: inst.spins, scale: k };
  }
  // Altars (Dec 9): the candles stand in spots of their own, on the ground round the altar (CANDLE_RING), so they never
  // crowd the pieces on the table. Each on its own iron dish, a little bigger than a table candle.
  candleSpots(site) {
    const W = this.p.world, c = cos(site.rot), sn = sin(site.rot);
    return CANDLE_RING.deg.map(d => { const a = d * PI / 180, lx = sin(a) * CANDLE_RING.r, lz = cos(a) * CANDLE_RING.r, x = site.x + lx * c + lz * sn, z = site.z - lx * sn + lz * c;
      return { x: lx, z: lz, y: W.h(x, z) - site.y }; });
  }
  // b: { chosen: [piece ids], spots: [candle spot numbers], spotItem: { spot: the candle piece standing there } }, or null
  dress(site, b) {
    const host = site.model.table || site.model.grp, ring = site.model.grp;
    if (site.pieces) { host.remove(site.pieces); site.pieces = null; }
    if (site.candles) { ring.remove(site.candles); site.candles = null; }
    if (!b) return;
    const pieces = b.chosen || [], spots = this.candleSpots(site);
    const g = new THREE.Group(), at = this.slots(site, pieces.length); let tris = 0;
    pieces.forEach((id, i) => { const p = this.pieceObject(id, site, i); p.obj.position.set(at[i].x, at[i].y, at[i].z); p.obj.rotation.y = (i % 2 ? -0.25 : 0.2); g.add(p.obj); tris += p.tris; });
    const gc = new THREE.Group(); let ct = 0;
    (b.spots || []).forEach((k, i) => { const sp = spots[k], p = this.pieceObject((b.spotItem || {})[k] || 'candle', site, i, true); p.obj.position.set(sp.x, sp.y, sp.z); p.obj.rotation.y = k * 1.3; gc.add(p.obj); ct += p.tris; });
    g.userData.tris = tris; gc.userData.tris = ct; host.add(g); ring.add(gc); site.pieces = g; site.candles = gc;
  }
  // ---------------------------------------------------------------- the close view of a lesser altar (Eleven Altars' level-up camera)
  siteView(site) {
    const top = site.model.top, tall = innerWidth < innerHeight, k = tall ? 1.6 : 1;
    // the altar's own space: front is +z. The list covers the lower half of a tall phone, so the view looks a little
    // lower there, to lift the altar into the upper half
    // on a wide screen the list stands on the right, so the view looks a little to the right, to keep the altar on the left
    const loc = tall ? { pos: [0.55 * k, top.y + 0.95 * k, 1.75 * k], target: [0, top.y - 0.55, -0.05] } : { pos: [1.25, top.y + 0.9, 1.85], target: [0.62, top.y - 0.1, -0.05] };
    const w = (p) => { const c = cos(site.rot), s = sin(site.rot); return [site.x + p[0] * c + p[2] * s, site.y + p[1], site.z - p[0] * s + p[2] * c]; };
    return { pos: w(loc.pos), look: w(loc.target) };
  }
  // the two witches stand either side of the altar, facing it, while they build
  witchesAt(site) {
    const P = this.p, c = cos(site.rot), s = sin(site.rot), W = P.world;
    [[P.player(), -1.9], [P.ally(), 1.9]].forEach(([w, side]) => {      // (outside the candle ring)
      const lx = side, lz = -0.3, x = site.x + lx * c + lz * s, z = site.z - lx * s + lz * c;
      w.pos.set(x, W.h(x, z), z); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.dashT = 0;
      w.yaw = atan2(site.x - x, site.z - z);
    });
  }
  async ritual(site, secs) {
    const P = this.p, v0 = site.view(); let t = 0;
    site.litTo = 0.9;
    // the view turns slowly round the new altar (Eleven Altars: autoRotate 0.9)
    await new Promise(res => { const step = () => { t += 1 / 30; const a = -t * 0.22; const dx = v0.pos[0] - site.x, dz = v0.pos[2] - site.z;
      P.S.freeCam = { pos: [site.x + dx * cos(a) + dz * sin(a), v0.pos[1], site.z - dx * sin(a) + dz * cos(a)], look: v0.look };
      if (t >= secs) res(); else setTimeout(step, 33); }; step(); });
  }
  restPulse(site) { if (site.model.rest) site.model.rest(); site.lit.value = 1; }
  // ---------------------------------------------------------------- XP
  deed(name, why) {
    const r = R.award(this.st, name);
    this.events.push({ t: this.p.S.t, what: name, xp: r.xp, total: this.st.xp, why });
    for (const k of ['io', 'kore']) for (const a of r.learned[k] || []) this.say(`${NAME[k]} has learned ${R.D.abilities[a].name}.`, 3200);
    return r;
  }
  say(msg, ms = 2600) { this.toastQ.push([msg, ms]); }
  // ---------------------------------------------------------------- what she is standing at, and the prompt
  nearest() {
    const P = this.p, w = P.player(), x = w.pos.x, z = w.pos.z, y = w.pos.y; let best = null, bd = 1e9;
    const take = (d, o) => { if (d < bd) { bd = d; best = o; } };
    for (const it of P.marks.altars) if (!it.kindled) { const d = hypot(x - it.x, z - it.z); if (d < Math.min(4.5, it.r + 1.2) && Math.abs(y - it.y) < 4) take(d, { what: 'kindle', it }); }
    for (const f of this.finds) if (!f.site && !this.taken.has(f)) { const d = hypot(x - f.x, z - f.z); if (d < 2.6 && Math.abs(y - f.y) < 2.5) take(d, { what: 'take', f }); }
    for (const s of this.sites) if (s.kind === 'lesser') { const d = hypot(x - s.x, z - s.z); if (d < s.reach && Math.abs(y - s.y) < 3) take(d, { what: 'site', s }); }
    return best;
  }
  label(n) {
    if (!n) return '';
    if (n.what === 'kindle') return 'Kindle the altar';
    if (n.what === 'take') return `Take the ${n.f.name}`;
    const s = n.s;
    if (!s.raised) return 'Raise the altar';
    if (R.levelReady(this.st) && !s.built) return 'Build the altar';
    return 'Rest';
  }
  act(n) {
    const P = this.p;
    if (!n) return;
    if (n.what === 'kindle') {
      const it = n.it; it.kindled = true; this.say(`The ${it.name} is kindled. +${R.D.xp.lightAltar} XP`, 3200); this.deed('lightAltar', it.name);
    } else if (n.what === 'take') {
      const f = n.f; this.taken.add(f); this.give(f);
      this.say(f.kind === 'gear' ? `The ${f.name}. Wear it from the Gear screen.` : `The ${f.name}: an altar piece. It waits to be set on an altar.`, 3600);
    } else {
      const s = n.s;
      if (!s.raised) {
        s.raised = true; s.rising = 0; this.events.push({ t: P.S.t, what: 'raised', at: s.id });
        const w = s.waiting.filter(f => !this.taken.has(f));
        for (const f of w) { this.taken.add(f); this.give(f); }
        this.say(w.length ? `The altar rises. On it: ${w.map(f => f.name).join(', ')}.` : 'The altar rises.', 3600);
      } else if (R.levelReady(this.st) && !s.built) { P.input.jump = false; this.ui.buildOpen(s); }
      else {
        for (const o of this.sites) o.last = false; s.last = true; this.restPulse(s);
        for (const w of [P.player(), P.ally()]) w.light = 100;
        if (s.built) this.say(`Level ${s.built}'s altar stands here.`, 2400);
        if (!this.ui.gear.atAltar({ id: s.id, kind: s.kind, rested: true })) this.say('Rested. Your light is back.', 2400);
      }
    }
    this.lastNear = null;
  }
  give(f) { if (f.kind === 'gear') R.addGear(this.st, f.id); else this.st.held[f.id] = (this.st.held[f.id] || 0) + 1; this.events.push({ t: this.p.S.t, what: 'took', id: f.id }); }
  openGear() { const P = this.p; if (this.ui.building) return; this.ui.prompt(''); this.ui.gear.open(P.player().kind); P.pause(); this.gearOpen = true; }
  // ---------------------------------------------------------------- every frame
  watch() { if (this.gearOpen && !this.ui.gear.isOpen()) { this.gearOpen = false; this.p.resume(); } }
  update(dt) {
    const P = this.p, S = P.S;
    this.off = !!P.marks.off;          // the test panel's Landmarks switch hides the altars too
    // the toasts, one after another (quicker when several wait); none while an altar is being built
    this.toastT -= dt;
    if (this.ui.building) { const t = document.getElementById('toast'); if (t) t.classList.remove('on'); }
    else if (this.toastT <= 0 && this.toastQ.length) { const [m, ms] = this.toastQ.shift(), k = this.toastQ.length > 1 ? 0.55 : 1; P.toast(m, ms * k); this.toastT = Math.min(ms, 2800) * k / 1000; }
    // the altars: rising, kindling (Eleven Altars' rest.js and altars.js easing)
    for (const o of this.sites) {
      if (o.rising != null) { o.rising = min(1, o.rising + dt / 1.5); o.model.raise(ease(o.rising)); if (o.rising >= 1) o.rising = null; }
      const target = o.litTo != null && this.ui.building ? o.litTo : o.kind === 'lesser' ? (o.built ? 1.0 : o.raised ? (o.last ? 0.8 : 0.65) : 0.12) : 0.0;   // Altars (Dec 9): a built altar burns fully lit
      o.lit.value += (target - o.lit.value) * min(1, dt * (o.kind === 'lesser' ? 1.5 : 0.6));
      if (!this.ui.building) o.litTo = null;
      // drawn within 300 m (Eleven Altars draws each altar within its reach + 300 m); on the Phone setting a lesser altar
      // within 140 m and the great altar within 200 m (Claude's call, for the phone's triangle budget)
      const d = hypot(P.camera.position.x - o.x, P.camera.position.z - o.z); o.model.grp.visible = !this.off && d < (o.kind === 'lesser' ? this.cullD[0] : this.cullD[1]);
      if (d < 120) o.model.update(dt, S.t);
    }
    for (const it of P.marks.altars) { const want = it.kindled ? 1 : 0; it.lit.value += (want - it.lit.value) * min(1, dt * 2.5); }
    if (this.ui.building) return;
    // glimmers: gold where something waits to be taken, lilac over a sleeping little altar (Eleven Altars' own motes)
    const w = P.player();
    if (S.frame % 2 === 0) {
      for (const f of this.finds) if (!f.site && !this.taken.has(f) && hypot(w.pos.x - f.x, w.pos.z - f.z) < 45 && Math.random() < dt * 9) P.parts.emit(f.x + (Math.random() - 0.5) * 0.5, f.y + 0.2 + Math.random() * 0.3, f.z + (Math.random() - 0.5) * 0.5, 0, 0.5, 0, [1.0, 0.8, 0.35], 0.22, 1.4, 0.5);
      for (const it of P.marks.altars) if (!it.kindled && hypot(w.pos.x - it.x, w.pos.z - it.z) < 30 && Math.random() < dt * 6) P.parts.emit(it.x + (Math.random() - 0.5) * 2, it.y + 2.6 + Math.random(), it.z + (Math.random() - 0.5), 0, 0.4, 0, [0.6, 0.4, 0.9], 0.25, 1.5, 0.5);
    }
    // a landmark reached for the first time
    if (S.frame % 6 === 0) {
      for (const l of this.places) if (!this.found.has(l.name) && hypot(w.pos.x - l.x, w.pos.z - l.z) < l.r && (!l.above || w.pos.y > DRIFT_SPOTS[DRIFT_SPOTS.length - 1].y + this.p.marks.msFoot - 20)) {
        this.found.add(l.name); this.say(`${l.say} +${R.D.xp.findPlace} XP`, 3800); this.deed('findPlace', l.name); break; }
      const n = S.talking || this.ui.gear.isOpen() ? null : this.nearest(); this.lastNear = n;
      this.ui.prompt(this.label(n), () => this.act(this.lastNear));
      const g = this.sites.find(s => s.kind === 'great'); if (g && !this.greatTold && hypot(w.pos.x - g.x, w.pos.z - g.z) < 9) { this.greatTold = true; this.say('The great altar stands dark.', 3000); }
    }
    this.ui.tick();
  }
  // ---------------------------------------------------------------- for testing: page address switches, and the test panel
  testSwitches() {
    const xp = parseFloat(QS.get('xp')), lv = parseInt(QS.get('level')), have = QS.get('have');
    if (have === 'all') this.haveAll();
    if (Number.isFinite(lv) && lv > 0) for (let L = 1; L <= Math.min(3, lv); L++) this.quickLevel();
    if (Number.isFinite(xp) && xp > this.st.xp) this.st.xp = xp;
    if (Number.isFinite(lv) || Number.isFinite(xp)) this.ui.lineFor = this.st.level + 1;      // no chime at the start of a test (the land line still shows)
  }
  haveAll() {
    for (const f of this.finds) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); }
    for (const s of this.sites) if (s.kind === 'lesser' && !s.raised) { s.raised = true; s.model.raise(1); }
  }
  // the next level at once: enough XP, the test plan's pieces carried, built at the test plan's lesser altar
  quickLevel() {
    const L = this.st.level + 1, plan = FINDS.testPlan[String(L)]; if (!plan) return false;
    this.st.xp = Math.max(this.st.xp, R.xpFor(L));
    for (const id of plan.pieces) if (!R.D.items[id].always && !(this.st.held[id] > 0)) { const f = this.finds.find(f => f.id === id && !this.taken.has(f)); if (f) this.taken.add(f); this.st.held[id] = (this.st.held[id] || 0) + 1; }
    const s = this.sites.find(s => s.id === plan.at); if (!s.raised) { s.raised = true; s.model.raise(1); for (const f of s.waiting) if (!this.taken.has(f)) { this.taken.add(f); this.give(f); } }
    const spots = (CANDLE_RING.auto[plan.candles] || CANDLE_RING.fill.slice(0, plan.candles || 0));
    const all = [...plan.pieces.map(id => ({ kind: R.D.items[id].kind, item: id })), ...spots.map(i => ({ kind: 'candle', item: 'candle', spot: i }))];
    const r = R.buildAltar(this.st, all, { at: s.id });
    if (!r.ok) { console.warn(r.problems); return false; }
    s.built = r.level; this.dress(s, { chosen: plan.pieces, spots, spotItem: {} }); return true;
  }
  panelBox() {
    const d = document.createElement('div');
    d.innerHTML = `<h4 style="margin:12px 0 4px;color:#f0c97a">Growing (step 3)</h4><div class="note" id="tpGrow"></div>
      <div class="row" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><button data-g="xp20" style="flex:1 1 26%">+20 XP</button><button data-g="xp60" style="flex:1 1 26%">+60 XP</button><button data-g="xp200" style="flex:1 1 26%">+200 XP</button>
      <button data-g="have" style="flex:1 1 45%;white-space:normal">Carry everything</button><button data-g="level" style="flex:1 1 45%;white-space:normal">Next level now</button></div>`;
    const paint = () => { const s = this.st; d.querySelector('#tpGrow').textContent = `Level ${s.level} · ${s.xp} XP · next altar at ${R.xpFor(s.level + 1)} XP · places found ${this.found.size} · altars kindled ${this.p.marks.altars.filter(a => a.kindled).length} of 11`; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
      if (g.startsWith('xp')) this.deed(+g.slice(2), 'test panel'); else if (g === 'have') this.haveAll(); else if (g === 'level') this.quickLevel(); paint(); });
    setInterval(paint, 1000); paint();
    return d;
  }
  // ---------------------------------------------------------------- for the tests and the report
  summary() {
    const s = this.st;
    return { level: s.level, xp: s.xp, held: { ...s.held }, bag: { ...s.bag }, worn: { io: { ...s.witches.io.worn }, kore: { ...s.witches.kore.worn } },
      learned: { io: [...s.witches.io.learned], kore: [...s.witches.kore.learned] }, learning: { io: R.learning(s, 'io'), kore: R.learning(s, 'kore') },
      stats: { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') }, passives: { io: [...s.witches.io.passives], kore: [...s.witches.kore.passives] },
      found: [...this.found], kindled: this.p.marks.altars.filter(a => a.kindled).map(a => a.name), taken: [...this.taken].map(f => f.id), altars: s.altars.map(a => ({ level: a.level, at: a.at, pieces: a.pieces.map(p => p.item) })) };
  }
}
function defaultOpts(def) { const o = {}; for (const [k, v] of Object.entries(def.opts || {})) o[k] = v[0]; return o; }
