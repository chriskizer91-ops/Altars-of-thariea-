// node entry: the Stormwall's land built as the page builds it (laptop setting), without drawing
import * as THREE from 'three';
import { StormWorld } from '../../game/stormwall/storm_world.js';
import { stormPlace } from '../../game/stormwall/storm_place.js';
import DATA from '../../game/stormwall/storm_data.js';
export const Q = { terrainSeg: 1023, grassNear: 6500, grassFar: 1200, grassR0: 38, grassR1: 125, flowers: 280, flowerR: 70, treeD: [55, 200, 540], smallD: 70, fireflies: 2200, caps: [2500, 14000, 32000], detail: { leaves: 160, strands: 360, whorls: 13, needles: 10, capRings: 18, capSeg: 44, fernLeaflets: 10, bushLeaves: 220 }, bloom: true, pr: 1, fog: 0.0021, keepNear: 0.85, keepFar: 0.55, cap: 'off' };
export { DATA, THREE };
export async function buildLand(o = {}) {
  const scene = new THREE.Scene(), prog = async () => {};
  const world = new StormWorld(scene, Q, DATA, stormPlace(DATA, Q));
  world.curse = () => 0;
  await world.build(prog);
  if (o.far) await world.chapterLand(prog, 'laptop');
  return world;
}
export * as LAYOUT from '../../game/stormwall/storm_layout.js';
export { shapeGround } from 'ea/chapter/mirrormere/places/ground.js';
export { U, WL } from 'ea/world.js';
// the places as storm_marks.js lays them: the spots, the ground under them shaped, the camp altars (no models)
export async function layPlaces(W) {
  const { placeSpots, groundShapes, campSpots, moveFirstCamp, FIRST } = await import('../../game/stormwall/storm_layout.js');
  const { shapeGround } = await import('ea/chapter/mirrormere/places/ground.js'), { U } = await import('ea/world.js');
  const P = placeSpots(W), shaped = {};
  for (const g of groundShapes(W, P)) shaped[g.name] = shapeGround(W, U, g.x, g.z, g.reach, g.fn);
  const camps = campSpots(W, P);
  const f = moveFirstCamp(W, P, camps, P.start);
  if (f) { const y = W.h(f.x, f.z), F = FIRST, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    shaped.firstCamp = shapeGround(W, U, f.x, f.z, F.ease + 1, (x, z, h) => y + (h - y) * sm(F.level, F.ease, Math.hypot(x - f.x, z - f.z))); }
  return { P, camps, shaped };
}
// the places with their models, as the page builds them (storm_marks.js), and Solids
export async function buildMarks(W) {
  const { StormMarks } = await import('../../game/stormwall/storm_marks.js'), { Solids } = await import('ea/solids.js');
  const solids = new Solids(), M = new StormMarks(W.scene, W, solids, Q, 'laptop');
  await M.build(async () => {}); solids.build(); return { M, solids };
}
