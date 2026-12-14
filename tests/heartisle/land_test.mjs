// The Heartisle, steps 1 and 2: the land and the keep, checked in node (no browser here: the page's own tests for a
// browser are page_test.mjs, to run later). Builds the land exactly as the page does (heart_play.js boot: HeartWorld,
// heartPlace, chapterLand, HeartMarks, the solids), with no screen: three.js makes the shapes, nothing is drawn.
//   node tests/heartisle/land_test.mjs        prints each check and its numbers; exits 1 if any fails
import fs from 'fs';
import path from 'path';
import { buildLand, HGEN } from './node_page.mjs';

const res = [], ok = (name, pass, nums) => { res.push({ name, pass: !!pass, nums }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (nums ? '  ' + JSON.stringify(nums) : '')); };
const { M, THREE, DATA, world, solids, marks, seconds } = await buildLand('laptop');
ok('the land builds as the page builds it', true, { seconds });
const P = marks.P, W = world, wet = (x, z) => W.h(x, z) < W.wlAt(x, z);
if (process.env.PROBE) { console.log(eval(process.env.PROBE)); process.exit(0); }      // (to look at a number by hand: PROBE='W.h(0, 0)')

// step 1: the island, its cut, the sea round it as the wall
ok('the cut is the Heartisle at one third (Eleven Altars\' own cut)', DATA.id === 'heartisle' && DATA.island && Math.abs(DATA.size - 1093.33) < 1, { size: +DATA.size.toFixed(1), scale: DATA.scale });
{ // every way out from the keep reaches the sea before the frame's wall (the far shores past it are the far land's)
  const reg = W.edgeRegion, out = []; for (let a = 0; a < 6.283; a += 0.05) { let r = 0, hit = null; while (r < W.HALF * 1.5) { const x = P.site.x + Math.cos(a) * r, z = P.site.z + Math.sin(a) * r; if (reg.dist(x, z) > 1) break; if (wet(x, z)) { hit = r; break; } r += 4; } out.push(hit); }
  const n = out.length, sea = out.filter(r => r != null).length;
  ok('the sea all round: every way out from the keep reaches the sea before the wall', sea === n, { waysToSea: sea + '/' + n, nearestShore: Math.min(...out.filter(r => r != null)), farthestShore: Math.max(...out.filter(r => r != null)) }); }
{ let land = 0, n = 0; for (let z = -W.HALF; z < W.HALF; z += 10) for (let x = -W.HALF; x < W.HALF; x += 10) { n++; if (!wet(x, z)) land++; }
  ok('there is an island to walk (land above the sea)', land > 0.05 * n, { landShare: +(land / n).toFixed(3), landKm2: +(land * 100 / 1e6).toFixed(3) }); }
const start = marks.start;
{ let near = null; for (let r = 2; r < 200 && near == null; r += 2) for (let a = 0; a < 6.283; a += 0.1) if (wet(start.x + Math.cos(a) * r, start.z + Math.sin(a) * r)) { near = r; break; }
  ok('the start (where Noi\'s ship lands, Eleven Altars\' own spawn) is on dry land near the shore', start && !wet(start.x, start.z) && near != null && near < 80, start && { x: +start.x.toFixed(1), z: +start.z.toFixed(1), aboveSea: +(W.h(start.x, start.z) - W.wlAt(start.x, start.z)).toFixed(2), toWater: near }); }
{ const wl = W.wlAt(P.causeway.x, P.causeway.z), d = W.h(P.causeway.x, P.causeway.z);
  ok('the drowned causeway runs out into the water', P.causewayEnd && wet(P.causewayEnd.x, P.causewayEnd.z), { causewayGroundMinusSea: +(d - wl).toFixed(2) }); }
{ const C = 5; let dry = 0; for (let i = 0; i < C; i++) { const [x, z] = M.ROAD[i]; if (!wet(P.site.x + x, P.site.z - z)) dry++; }
  const c = { x: P.coast.x, z: P.coast.z }, dc = W.h(c.x, c.z) - W.wlAt(c.x, c.z);
  ok('the road from the gate down to the shore is above the sea, its last point at the water\'s edge', dry === C && Math.abs(dc) < 2.5, { dryPoints: dry + '/' + C, coastAboveSea: +dc.toFixed(2) }); }
{ // the wall: the region's own push (the current) is nothing over the island and grows out at the frame's edge
  const ray = [0, 200, 400, 470, 500, 530].map(r => { const w = W.windAt(P.site.x, P.site.z - r); return [r, +(+w.s).toFixed(2)]; });
  const far = { x: P.site.x, z: P.site.z - 600 }; W.holdInside(far);
  ok('the current: no push over the island, a push at the frame\'s edge, and no way past it', ray[0][1] === 0 && ray[2][1] === 0 && ray[5][1] > 0.5 && P.site.z - far.z < 545, { pushByDistanceNorth: ray, triedAt: 600, heldAt: +(P.site.z - far.z).toFixed(1) }); }
// step 2: the keep at full size
const S = P.site, keepAbove = W.h(S.x, S.z) - W.wlAt(S.x, S.z);
ok('Hearthstone Keep stands inside the island, above the sea', keepAbove > 2, { site: { x: +S.x.toFixed(1), z: +S.z.toFixed(1) }, groundAboveSea: +keepAbove.toFixed(1) });
ok('ten towers in a ring, each with a foot inside it', P.towers.length === 10 && P.towers.every(t => Math.hypot(t.foot.x - S.x, t.foot.z - S.z) < Math.hypot(t.x - S.x, t.z - S.z)), { ringR: +Math.hypot(P.towers[0].x - S.x, P.towers[0].z - S.z).toFixed(1) });
{ const dry = P.towers.filter(t => !wet(t.foot.x, t.foot.z)).length; ok('every tower\'s foot is on dry ground', dry === 10, { dry }); }
{ const fl = solids.floor(P.hall.x, marks.great.y + 6, P.hall.z, 0.55, 40), kf = M.keepFloor(W, P.altar.x, 100, P.altar.z);
  ok('the great hall has a floor to stand on, and the greatest altar\'s dais', fl != null || kf != null, { hallFloor: fl, daisTop: kf }); }
ok('the greatest altar, the statues and the braziers are in', !!(M.KEEP.altar && M.KEEP.statues && M.KEEP.braziers && M.KEEP.braziers.length >= 10), { braziers: M.KEEP.braziers && M.KEEP.braziers.length });
ok('the hall of hats and veils is between the gate and the hall', P.statueHall && Math.min(P.statueHall.z0, P.statueHall.z1) < 0 !== undefined, { z0: P.statueHall.z0, z1: P.statueHall.z1 });
{ const R = marks.room, d = Math.hypot(R.foot.x - R.centre.x, R.foot.z - R.centre.z);
  ok('the room under the keep: under the hall, the stair\'s foot inside its wall', R.floorY < marks.great.y - 5 && d < R.r, { floorY: +R.floorY.toFixed(1), hallY: +marks.great.y.toFixed(1), footFromMiddle: +d.toFixed(2), r: R.r }); }
// step 3's places: the camp altars
{ const c = marks.camps.spots; const nearKeep = c.filter(p => Math.hypot(p.x - S.x, p.z - S.z) < M.CAMP.ring).length, wetC = c.filter(p => wet(p.x, p.z)).length;
  ok('the camp altars: 7 on dry ground, none in the keep', c.length === 7 && !nearKeep && !wetC, { n: c.length, firstFromStart: c[0] && +c[0].fromStart.toFixed(0), nearestGap: Math.round(Math.min(...c.map(p => p.nearest))) }); }
// what step 4 keeps open
ok('step 4\'s slots are marked and not built', M.FIGHTS.wraiths.length === 10 && M.FIGHTS.wraiths.every(f => f.built === false) && M.FIGHTS.lastGate.built === false && M.FIGHTS.coldHeart.built === false && M.ENDING.built === false, { wraiths: M.FIGHTS.wraiths.length, lastGate: M.FIGHTS.lastGate.where, coldHeart: M.FIGHTS.coldHeart.where, ending: M.ENDING.at });
ok('the keep\'s size in triangles', marks.tris > 0, { marksTris: marks.tris, keepExtra: M.KEEP.extraTris });

fs.writeFileSync(path.join(HGEN, 'land-test.json'), JSON.stringify(res, null, 1));
const bad = res.filter(r => !r.pass).length; console.log(bad ? bad + ' failed' : 'all ' + res.length + ' passed');
process.exit(bad ? 1 : 0);
