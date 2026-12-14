// A survey of the land as built (in node, no page): heights, rock, snow, the crevasse field and the distance to the wall
// on a 4 m grid, written to /home/claude/work/frostcrown/gen/survey.json, for choosing the places (frost_layout.js).
//   node tools/frostcrown/survey.mjs [--plain]     (--plain: without the layout's places)
import path from 'path';
import fs from 'fs';
import { bundleForNode, REPO, GEN } from './node_bundle.mjs';
const plain = process.argv.includes('--plain');
const entry = `
import '${path.join(REPO, 'tools/frostcrown/node_stubs.mjs')}';
import * as THREE from 'three';
import DATA from './frost_data.js';
import { frostPlace } from './frost_place.js';
import { FrostWorld } from './frost_world.js';
import * as LAYOUT from './frost_layout.js';
export async function run(plain) {
  const Q = { terrainSeg: 511, grassNear: 2600, grassFar: 600, grassR0: 22, grassR1: 70, flowers: 140, flowerR: 45, treeD: [30, 110, 330], smallD: 40, fireflies: 900, caps: [800, 5000, 14000], detail: { leaves: 60, strands: 140, whorls: 9, needles: 6, capRings: 10, capSeg: 24, fernLeaflets: 6, bushLeaves: 90 }, bloom: false, pr: 0.75, fog: 0.0031 };
  const layout = plain ? { plan: () => ({}), sites: () => [], start: w => ({ x: DATA.spawn.x, z: DATA.spawn.z, yaw: 0 }) } : LAYOUT.layout;
  const scene = new THREE.Scene();
  const t0 = Date.now();
  const world = new FrostWorld(scene, Q, DATA, frostPlace(DATA, layout), layout);
  await world.build(async () => {});
  const extra = plain ? {} : { camps: LAYOUT.campSpots(world, world.P), bridge: LAYOUT.bridgeSpot(world, world.P) };
  return { world, ms: Date.now() - t0, layout, extra };
}`;
const file = await bundleForNode(entry, 'survey.mjs');
const { run } = await import(file);
const { world: W, ms, layout, extra } = await run(plain);
const H = W.HALF, S = 4, n = Math.floor(2 * H / S), out = { S, H, n, h: [], rock: [], snow: [], crev: [], wall: [], slope: [], spawn: W.SPAWN, middle: W.middle, deep: W.deep, sites: W.sites, ms };
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
  const x = -H + (i + 0.5) * S, z = -H + (j + 0.5) * S;
  out.h.push(+W.h(x, z).toFixed(2)); out.rock.push(+W.b(x, z, 3).toFixed(2)); out.snow.push(+W.b2(x, z, 3).toFixed(2));
  out.crev.push(+(W.place.crevAt(x, z)).toFixed(2)); out.wall.push(+W.wallDist(x, z).toFixed(1)); out.slope.push(+W.slopeAt(x, z).toFixed(2));
}
const kinds = {}; for (const [k, v] of Object.entries(W.kinds || {})) kinds[k] = v.cells ? v.cells.reduce((a, c) => a + c.length, 0) : (v.items || []).length;
out.kinds = kinds; out.P = W.P || null; out.extra = extra;
if (W.P) { const pts = {}; for (const [k, v] of Object.entries(W.P)) if (v && v.x !== undefined) pts[k] = { x: +v.x.toFixed(1), z: +v.z.toFixed(1), mapH: v.h !== undefined ? +(+v.h).toFixed(1) : undefined, h: +W.h(v.x, v.z).toFixed(1), wall: +W.wallDist(v.x, v.z).toFixed(1) }; console.log(JSON.stringify(pts, null, 0)); console.log('cave', JSON.stringify(W.P.cave), 'well', JSON.stringify(W.P.well), 'way', JSON.stringify(W.P.wayOut)); console.log('camps', JSON.stringify(extra.camps.spots.map(c => [c.id, +c.x.toFixed(0), +c.z.toFixed(0), +c.y.toFixed(1), c.fromLanding, c.nearest, c.walk])), 'pool', extra.camps.pool, 'land', extra.camps.land); console.log('bridge', JSON.stringify(extra.bridge)); }
fs.writeFileSync(path.join(GEN, plain ? 'survey-plain.json' : 'survey.json'), JSON.stringify(out));
console.log('built in', ms, 'ms; spawn', W.SPAWN, 'middle', W.middle, 'deep', W.deep.toFixed(1), 'kinds', kinds);
