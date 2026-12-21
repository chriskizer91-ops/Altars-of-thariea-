// The Red Mesas, step 2 (Dec 14, 2026), the places checked in node with no page and no drawing (no browser that draws 3D on
// this machine). The land is built as the page builds it (tools/mesas/node_land.mjs: the same heights and spots, nothing
// drawn), then the page's own places code (game/mesas/mesas_marks.js) is run on it with Eleven Altars' real models: the
// great altar, the singing stones, the cliff dwellings' solid shapes. What it shows:
//   - every place is found and built with no error; the great altar and the stones stand on their ground
//   - the slot canyon is cut: a narrow floor between high walls, rising inward, ending blind
//   - the dry falls: a wash cut back from the lip, a basin at the foot
//   - the witches can stand on the dais, on the singing stones' ground, and on a cliff dwelling's floor (solids)
//   - the camp altars stand on flat, dry, clear ground; the Third Sun's spot is marked on the temple mesa (step 4)
//     node tests/mesas/marks_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { landInNode } from '../../tools/mesas/node_land.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const G = path.join(REPO, 'game', 'mesas');
const T0 = Date.now();
// a stand-in 2D canvas for the materials' painted pictures (Eleven Altars draws them on a canvas): every call does nothing
const ctx2d = (cv) => new Proxy({ canvas: cv }, { get(t, k) { if (k in t) return t[k];
  if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, (w ?? a) * (h ?? b) * 4 || 4)), width: w ?? a, height: h ?? b });
  if (k === 'measureText') return () => ({ width: 10 }); if (/^create(Linear|Radial|Conic)Gradient$|^createPattern$/.test(k)) return () => ({ addColorStop() { } });
  return () => { }; }, set(t, k, v) { t[k] = v; return true; } });
globalThis.document = { createElement: () => { const cv = { width: 0, height: 0, style: {}, toDataURL: () => 'data:,' }; cv.getContext = () => ctx2d(cv); return cv; }, createElementNS: () => ({ style: {} }) };
const L = await landInNode({ name: 'marks', keepBaked: true, extra: [`export { MesasMarks } from '${G}/mesas_marks.js';`, `export { Solids } from 'ea/solids.js';`, `export { RegionEdge } from 'ea/regions/edge.js';`] });
const { W, M, THREE } = L, { MesasMarks, Solids } = M;
const checks = [];
const ok = (name, pass, got, want) => { checks.push({ name, pass: !!pass, got, want }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (pass ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); };
const r1 = x => Math.round(x * 10) / 10;

// the slot's and the falls' ground before the cutting (for the comparison)
const P0 = L.P, before = {};
if (P0.slot) { const S = P0.slot, m = 30; before.slotMid = W.h(S.x + Math.sin(S.yaw) * m, S.z + Math.cos(S.yaw) * m); }

const scene = new THREE.Scene(), solids = new Solids();
const marks = new MesasMarks(scene, W, solids, { bloom: true }, 'laptop');
let err = null; try { await marks.build(async () => { }); solids.build(); } catch (e) { err = e; console.log(e.stack); }
ok('every place is built with no error', !err, err && String(err), null);
if (err) process.exit(1);
const P = marks.P;
ok('the great altar is made (Eleven Altars\' greatAltar, the Red Mesas\' own: redmesas)', !!marks.great && marks.great.tris > 0, marks.great && marks.great.tris, '> 0');
ok('the singing stones are made', !!marks.singing && marks.singing.tris > 0, marks.singing && marks.singing.tris, '> 0');
ok('the cliff dwellings are made solid (their own far model)', marks.dwellingSolids === true, marks.dwellingSolids, true);

// standing: the dais, the stones' ground, a dwelling's floor
// (Dec 21, 2026: the Sun Shrine of the Mesas, his own altar: its lowest step is 0.2 m of its own metres high, 2.76 out from its middle)
const A = marks.great, Q = A.model.game, k = A.model.scale, c = Math.cos(A.model.grp.rotation.y), n = Math.sin(A.model.grp.rotation.y), at = (x, z) => solids.floor(A.x + (x * c + z * n) * k, A.y + 6, A.z + (z * c - x * n) * k, 0.3, 9);
const fa = at(0, 2.5), fb = at(0, 1.8);
ok('a witch stands on its lowest step (a little above the ground)', fa != null && fa > A.y - 0.1 && fa < A.y + 0.6, fa != null && r1(fa - A.y), '0 to 0.5 m over the ground');
ok('its first tier, where the altar pieces go, is solid', fb != null && Math.abs(fb - A.y - Q.top.y * k) < 0.05, fb != null && r1(fb - A.y), r1(Q.top.y * k));
const S = P.stones; if (S) { const fy = Math.max(W.h(S.x + Math.sin(S.yaw) * 4, S.z + Math.cos(S.yaw) * 4), solids.floor(S.x + Math.sin(S.yaw) * 4, S.y + 3, S.z + Math.cos(S.yaw) * 4, 0.3, 6) ?? -1e9);
  ok('the ground in front of the stones is within 1 m of their foot', Math.abs(fy - S.y) < 1, r1(fy - S.y), '< 1'); }
let onDwelling = 0, dwellingRows = [];
for (const d of P.dwellings) { let best = null; for (let a = 0; a < 6.28; a += 0.5) for (const r of [0, 1, 2, 3]) { const x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r, f = solids.floor(x, d.y + 3 * d.s, z, 0.3, 8 * d.s); if (f != null && f > W.h(x, z) + 1) best = Math.max(best ?? -1e9, f); }
  if (best != null) onDwelling++; dwellingRows.push({ name: d.name, x: r1(d.x), z: r1(d.z), y: r1(d.y), floor: best == null ? null : r1(best), ground: r1(W.h(d.x, d.z)) }); }
ok(`a witch can stand in each cliff dwelling, up off the canyon floor (${onDwelling} of ${P.dwellings.length})`, onDwelling === P.dwellings.length, dwellingRows.filter(r => r.floor == null), []);

// the slot canyon
if (P.slot) {
  const Sl = P.slot, C = L.LAYOUT.SLOT, dx = Math.sin(Sl.yaw), dz = Math.cos(Sl.yaw), at = (t, s) => W.h(Sl.x + dx * t + dz * s, Sl.z + dz * t - dx * s);
  const line = t => C.wobble * Math.sin(2 * Math.PI * t / C.wave) * Math.min(1, Math.max(0, t / 10)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, t / 10)));      // (the slot's own wandering line: mesas_marks.js slot())
  const prof = [10, 25, 40, 55].map(t => ({ t, floor: r1(at(t, line(t))), wall: r1(Math.min(at(t, line(t) - 8), at(t, line(t) + 8))) }));
  before.slotMid = before.slotMid;      // (measured on the straight line, 30 m in)
  ok('the slot canyon: a floor between walls at least 15 m high either side, from 25 m in', prof.slice(1).every(p => p.wall - p.floor > 15), prof, 'walls > 15 m over the floor');
  ok('its floor rises inward', prof[3].floor > prof[0].floor, prof.map(p => p.floor), 'rising');
  ok('it ends blind (the rock closes past its end)', at(Sl.len + 8, 0) - at(Sl.len - 12, 0) > 10, r1(at(Sl.len + 8, 0) - at(Sl.len - 12, 0)), '> 10 m');
  ok('it was cut into rock that stood there before (30 m in, on the floor)', before.slotMid - at(30, line(30)) > 10, r1(before.slotMid - at(30, line(30))), '> 10 m cut');
}
// the dry falls
if (P.falls) {
  const F = P.falls, dx = Math.sin(F.yaw), dz = Math.cos(F.yaw), back = W.h(F.x - dx * 20, F.z - dz * 20), side = W.h(F.x - dx * 20 + dz * 8, F.z - dz * 20 - dx * 8);
  ok('the dry falls: a wash cut back from the lip', side - back > 0.8, r1(side - back), '> 0.8 m deep');
  ok(`the falls drop ${r1(F.drop)} m to a basin at the foot`, F.drop > 40 && W.h(F.foot.x, F.foot.z) < W.h(F.foot.x + 12, F.foot.z) + 0.3, [r1(F.drop), r1(W.h(F.foot.x, F.foot.z))], 'a drop over 40 m');
}
// the camp altars
const camps = marks.camps.spots, flat = c => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.28; a += 0.4) for (const r of [0, 2, 4]) { const h = W.h(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
ok(`${camps.length} camp altars (Eleven Altars' spread at one third, fewer if there is no room)`, camps.length >= 4 && camps.length <= 9, camps.length, '4 to 9');
ok('each camp altar stands on flat ground (under 1.5 m across 8 m)', camps.every(c => flat(c) < 1.5), camps.map(c => r1(flat(c))), '< 1.5');
ok('each camp altar is dry (over the water)', camps.every(c => W.h(c.x, c.z) > W.wlAt(c.x, c.z) + 1), camps.map(c => r1(W.h(c.x, c.z))), 'dry');
ok('no two camp altars stand within 120 m', camps.every((a, i) => camps.every((b, j) => i === j || Math.hypot(a.x - b.x, a.z - b.z) > 120)), null, '> 120 m apart');
// the Third Sun (step 4: its spot only)
const TS = P.thirdSun; ok('the Third Sun\'s spot is marked on the temple mesa top', TS && Math.abs(W.h(TS.x, TS.z) - A.y) < 8, TS && { x: r1(TS.x), z: r1(TS.z), y: r1(TS.y) }, 'on the temple mesa');
// the canyon walls on foot (Eleven Altars' RegionEdge, as mesas_world.js chapterLand builds it), and which of them are drawn
// near and far from the start (mesas_world.js updateWall, given the camera's position as regions/play.js gives it)
const edge = new M.RegionEdge({ scene, world: W, U: L.U, quality: 'laptop', place: W.place }); edge.buildWall();
let nearW = null, dmin = 1e9; for (const k of edge.wallKinds) for (const it of k.list) { const d = Math.hypot(it[0] - W.SPAWN.x, it[2] - W.SPAWN.z); if (d < dmin) { dmin = d; nearW = it; } }
const cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000); cam.position.set(W.SPAWN.x, W.h(W.SPAWN.x, W.SPAWN.z) + 3, W.SPAWN.z); cam.lookAt(nearW[0], nearW[1] + 10, nearW[2]); cam.updateMatrixWorld();
const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
edge.updateWall(cam.position, fr);
const wallN = edge.wallKinds.reduce((t, k) => t + k.list.length, 0), drawnNear = edge.wallKinds.reduce((t, k) => t + k.meshes[0].count, 0), drawnFar = edge.wallKinds.reduce((t, k) => t + k.meshes[1].count, 0);
ok(`the canyon walls stand round the land (${wallN} pieces, ${edge.wallItems.map(i => i.piece + ' ' + i.n).join(', ')})`, wallN > 50, edge.wallItems, '> 50 pieces');
ok(`from the start, looking at the nearest wall (${Math.round(dmin)} m off), it is drawn (${drawnNear} pieces near, ${drawnFar} far; past 450 m they are left out, Eleven Altars' own rule for a 10 m piece)`, drawnNear + drawnFar > 0, [drawnNear, drawnFar], '> 0');
const sum = marks.summary ? marks.summary() : null;
const res = { wall: { nearest: Math.round(dmin), pieces: wallN, items: edge.wallItems, wallTris: edge.wallTris, drawnNear, drawnFar }, when: new Date().toISOString(), ms: Date.now() - T0, tris: marks.tris, greatTris: marks.great.tris, stonesTris: marks.singing.tris, dwellings: dwellingRows, camps: camps.map(c => ({ id: c.id, x: r1(c.x), z: r1(c.z), y: r1(W.h(c.x, c.z)) })), thirdSun: TS, cleared: marks.cleared, summary: sum, checks };
fs.writeFileSync(path.join(HERE, 'results-marks-node.json'), JSON.stringify(res, null, 1));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; places ${marks.tris} triangles (great altar ${marks.great.tris}, stones ${marks.singing.tris})`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
