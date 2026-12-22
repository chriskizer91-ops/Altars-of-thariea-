// Harvest Downs' land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut of
// the vale (regions/harvest.js) at one third (harvest_data.js, made by tools/harvest/cut_harvest.py), with Eleven Altars'
// own place for it (regions/places/harvest.js, through harvest_place.js), and what Eleven Altars' region edge does round
// it (regions/edge.js), at one third:
//   1. the far land past the downs: the map round Harvest Downs (edges/farland_harvest.js, Eleven Altars' edges/farland.js),
//      starting at the frame's edge, as its RegionEdge builds it (RegionFarLand: lifted with the region, no rock band)
//   2. (Dec 21: the river Eleven Altars cut round the vale is gone, the Tidemark map has none)
// Eleven Altars has no chapter for Harvest Downs, so the places (the great altar on the highest down, the chalk horse, the
// barrows, the ford, the uncut field, the start in a fallow field) are found here from the land (harvest_layout.js) when
// it is built, before anything grows, so the trees, hedges and stones keep off them; then the ground under them is shaped
// (chapterLand: the great altar's down levelled, the barrows' mounds raised, the ford's bed raised to knee depth).
// The changes for one third are marked "Altars:". Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld, WALL } from 'ea/regions/region.js';
import { U } from 'ea/world.js';
import { FARLAND } from './harvest_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, keepGrassOff } from 'ea/chapter/mirrormere/places/ground.js';
import { fbm } from 'ea/noise.js';
import { findPlaces, campSpots, horseMask, FORD, fordT, MapFields } from './harvest_layout.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const { hypot, max, min, sin, cos, abs, atan2 } = Math;
// the ground under the places (chapterLand): the great altar's level top (r) blending back by `blend`; a barrow's mound
// (its own r and h, harvest_layout.js BARROWS, a long low dome); the ford's bed at FORD.depth under the water
// the wind at the wall starts at the river's inner bank (Eleven Altars' river: edgeD 0.9 of the vale's depth, about 25 m in)
export const HWIND = { start: 26 };
export const SHAPE = { great: { r: 10, blend: 14 }, barrow: { long: 1.5 }, ford: { blend: 3, banks: 4 } };

export class HarvestWorld extends mapWorld(RegionWorld) {
  constructor(scene, Q, data, place) {
    super(scene, Q, data, place);
    this._fields = new MapFields();      // (kits/farm/fields.js fieldsOf reads it) the map's own plots
    // the places are found once the land's shape is known and before anything grows (region.js build: spawnSpot comes
    // after the ground is carved and painted, and before the trees): the start is where Noi's ship sets down
    place.spawn = (W) => W.findPlaces();
  }
  findPlaces() {
    const P = this.places = findPlaces(this);
    if (!P.great || !P.start) throw new Error('Harvest Downs: no great altar or start found');
    // nothing grows or lies on the places (harvest_place.js scatter): the great altar's top, the barrows' mounds, the ford,
    // the start, the uncut field's middle (where the Scythe lies), and the chalk of the horse
    this.keep = [{ x: P.great.x, z: P.great.z, r: SHAPE.great.r + 6 }, { x: P.start.x, z: P.start.z, r: 14 },
      ...P.barrows.map(b => ({ x: b.x, z: b.z, r: b.r * SHAPE.barrow.long + 4 })), ...(P.uncut ? [{ x: P.uncut.x, z: P.uncut.z, r: 5 }] : [])];
    if (P.ford) this.keep.push({ x: P.ford.x, z: P.ford.z, r: P.ford.span / 2 + 6 });
    this.keepOff = (x, z) => this.keep.some(s => hypot(x - s.x, z - s.z) < s.r) || (P.horse && P.horse.dist(x, z) < P.horse.w / 2 + 2.5);
    return { x: P.start.x, z: P.start.z, yaw: P.start.yaw };
  }

  // after the land is built: the ground under the places, the chalk horse on the ground, the camp altars, the far land
  async chapterLand(progress, quality) {
    await progress('Cutting the chalk horse', 0.8);
    const P = this.places;
    this.shaped = this.shapePlaces();
    if (P.horse) {
      const M = this.horseMaskData = horseMask(P.horse, 512), H = this.place.horse;
      const t = new THREE.DataTexture(M.data, M.n, M.n, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      if (H.tex) H.tex.dispose(); H.tex = t; if (this.terrainMat && this.terrainMat.uniforms && this.terrainMat.uniforms.uHorse) this.terrainMat.uniforms.uHorse.value = t;
      if (this.place.terrain && this.place.terrain.uniforms.uHorse) this.place.terrain.uniforms.uHorse.value = t;
      H.box.set(M.box.x, M.box.z, M.box.size, 1);
      // no long grass on the chalk (it is cut to the white, the lore's "cut in the turf")
      const B = M.box; keepGrassOff(this, U, B.x, B.z, B.size / 2 + 2, (x, z) => sm(0, 1.6, P.horse.dist(x, z) - P.horse.w / 2));
    }
    // the camp altars (harvest_layout.js campSpots: Eleven Altars' own spreading, at one third), on the shaped ground
    this.camps = campSpots(this, P);
    // the chapter's clearing round the places (as Mirrormere's: chapter/land.js clearProps), every kind that stands
    const all = Object.keys(this.kinds || {}).filter(n => !/^(barn|windmill|farmhouse|farmroof|yardwall)$/.test(n));
    this.cleared = clearProps(this, [...this.keep, ...this.camps.spots.map(s => ({ x: s.x, z: s.z, r: 6 }))], all);
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
    return P;
  }

  // the ground under the places, after the land is built (Eleven Altars' chapter/mirrormere/places/ground.js shapeGround)
  shapePlaces() {
    const P = this.places, out = {};
    // the great altar's down: a level top at the summit's own height (the mean of the ring that chose it), blending back
    { const G = P.great, S = SHAPE.great, y = G.y = this.h(G.x, G.z) * 0.5 + G.h * 0.5;
      out.great = shapeGround(this, U, G.x, G.z, S.r + S.blend, (x, z, h) => { const d = hypot(x - G.x, z - G.z); if (d > S.r + S.blend) return h; const k = 1 - sm(S.r, S.r + S.blend, d); return h * (1 - k) + y * k; });
      G.base = y; }
    // the barrows: long low mounds, the long way along the hill (yaw across the slope), on the ground's own height
    out.barrows = P.barrows.map(b => { const ax = cos(b.yaw), az = -sin(b.yaw), L = SHAPE.barrow.long;
      b.y = this.h(b.x, b.z);
      return shapeGround(this, U, b.x, b.z, b.r * L + 2, (x, z, h) => { const dx = x - b.x, dz = z - b.z, u = (dx * ax + dz * az) / L, v = dx * sin(b.yaw) + dz * cos(b.yaw), d = hypot(u, v) / b.r;
        if (d >= 1) return h; return h + b.h * (1 - d * d) * (1 + 0.05 * fbm(x * 0.4, z * 0.4, 2)); }); });
    // (Dec 21) the ford: a spring pool dug into the slope, knee deep, its downhill bank raised just over the water, and its
    // own small sheet of water (the land's other water is the sea, far below)
    if (P.ford) { const F = P.ford; F.bed = F.wl - FORD.depth;
      out.ford = shapeGround(this, U, F.x, F.z, FORD.a * 2.2, (x, z, h) => { const t = fordT(F, x, z); if (t > 2) return h;
        const rim = F.wl + FORD.bank, bed = F.bed + 0.06 * fbm(x * 0.7, z * 0.7, 2);
        if (t < 1.25) { const k = sm(0.8, 1.25, t); return bed * (1 - k) + rim * k; } const k = sm(1.25, 2, t); return rim * (1 - k) + h * k; });
      if (this.water) { const g = new THREE.CircleGeometry(1, 40), q = g.attributes.position;      // (laid along the pool's own shape, fordT)
        for (let i = 0; i < q.count; i++) { const u = q.getX(i) * FORD.a * 1.1, v = q.getY(i) * FORD.b * 1.1; q.setXYZ(i, F.x + u * F.out.z + v * F.out.x, 0, F.z - u * F.out.x + v * F.out.z); g.attributes.normal.setXYZ(i, 0, 1, 0); }
        { const N = this.N, st = this.STEP, H0 = this.HALF; for (let j = Math.floor((F.z - 12 + H0) / st); j < (F.z + 12 + H0) / st; j++) for (let i = Math.floor((F.x - 12 + H0) / st); i < (F.x + 12 + H0) / st; i++) if (fordT(F, i * st - H0, j * st - H0) < 1.12) { const o = (j * N + i) * 4; this.BM[o] = 0; this.BM[o + 2] = 0; } if (U.uB.value) U.uB.value.needsUpdate = true; }
        const m = this.water.material.clone(); for (const k of Object.keys(m.uniforms)) m.uniforms[k] = this.water.material.uniforms[k]; m.uniforms.uLevel = { value: F.wl };
        m.fragmentShader = m.fragmentShader.replace('if(texture2D(uB2,uv).b<0.5) discard;', ''); m.side = THREE.DoubleSide; this.pool = new THREE.Mesh(g, m); this.pool.position.y = F.wl; this.pool.renderOrder = 2; this.scene.add(this.pool); } }
    return out;
  }

  // Altars (Harvest Downs): the wind at the wall. Eleven Altars' region kit starts it 60 m in from the border (WIND.start) and
  // makes it blow harder than a witch can walk; here the border's wall is the river (its notes: "a wide river round the
  // vale ... the river carries you along and back to your bank"), which lies 7 to 25 m in from the border. With the wind
  // from 60 m no one could reach the river at all, so here the wind starts at the river's inner bank (HWIND.start) and
  // rises to its full strength at the same stop (WALL.stop, 12 m): the river can be waded into and swum, its current
  // carries a swimmer back, and the wind still holds everyone inside. The same rule as region.js windAt otherwise.
  windAt(x, z) {
    const w = this.wallDist(x, z), s = sm(HWIND.start, WALL.stop, w);
    if (s <= 0) return { x: 0, z: 0, s: 0 };
    const e = 3, gx = this.wallDist(x + e, z) - this.wallDist(x - e, z), gz = this.wallDist(x, z + e) - this.wallDist(x, z - e), l = hypot(gx, gz) || 1;
    return { x: gx / l, z: gz / l, s };
  }

  // the water's level: the pool's at the ford, else the map's sea far below
  wlAt(x, z) { const F = this.places && this.places.ford; return F && F.bed !== undefined && fordT(F, x, z) < 1.25 ? F.wl : super.wlAt(x, z); }
  current() { return 0; }      // (Dec 21: no river, so nothing carries a swimmer back; the wind at the border holds everyone in)

  farLand(quality) { return this.layFar(FARLAND, quality); }      // the land past the frame: the Tidemark map's own (shared/mapland.js)
  // for the tests and the report
  summary() {
    const P = this.places, r = v => Math.round(v * 10) / 10, at = (p) => p ? { x: r(p.x), z: r(p.z), y: r(this.h(p.x, p.z)) } : null;
    return { start: { ...at(P.start), yaw: r(P.start.yaw) }, great: { ...at(P.great), base: r(P.great.base) }, horse: P.horse ? { scale: P.horse.scale, side: P.horse.side, length: r(P.horse.length) } : null,
      barrows: P.barrows.map(at), ford: P.ford ? { ...at(P.ford), span: r(P.ford.span), wl: r(P.ford.wl), bed: r(P.ford.bed) } : null, uncut: P.uncut ? { ...at(P.uncut), area: P.uncut.area, toGreat: r(P.uncut.toGreat) } : null,
      gleaner: at(P.gleaner), mare: at(P.mare), farms: P.farms.map(f => ({ name: f.name, x: r(f.x), z: r(f.z), r: f.r })), camps: this.camps ? this.camps.spots.map(s => ({ id: s.id, ...at(s), fromStart: r(s.fromStart), nearest: r(s.nearest) })) : null, cleared: this.cleared };
  }
}
