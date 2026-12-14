// Bogmire Fen, checked in node (Dec 14, 2026; no browser that draws 3D on this machine): the land is built as the page
// builds it, without drawing (tools/bogmire/node_land.mjs), and every spot the game uses is read off its own height and
// water functions: the start, the landing, the seven camp altars, the great altar and the ring of rush-lights on the peat
// island, the places (huts, weirs, mire, town, ferry, buoy), where the finds lie, the dive under the thickets, the moat's
// depth, the great beastie's seat, and the way out toward the Heartwood. Writes tests/bogmire/results-land-node.json.
//     node tests/bogmire/land_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { landInNode } from '../../tools/bogmire/node_land.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const FI = JSON.parse(fs.readFileSync(path.join(REPO, 'game/bogmire/bog_finds.json'), 'utf8'));
const { W, S, M, ms } = await landInNode();
const L = M.LAYOUT, HEART = M.HEART, P = L.placeSpots(W, S);
const camps = L.campSpots(W, P), start = { x: W.SPAWN.x, z: W.SPAWN.z };
const first = L.moveFirstCamp(W, P, camps, start);
const checks = [], spots = {};
const check = (name, ok, info) => checks.push({ name, pass: !!ok, info: info ?? null });
const r2 = v => +v.toFixed(2), hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const at = (name, p) => { const h = W.h(p.x, p.z), wl = W.wlAt(p.x, p.z), o = { x: r2(p.x), z: r2(p.z), h: r2(h), wl: r2(wl), over: r2(h - wl), wall: r2(W.wallDist(p.x, p.z)) }; spots[name] = o; return o; };
const dry = (o, m = 0.2) => o.over > m;
const sane = o => o.h > -30 && o.h < 120 && Number.isFinite(o.h);

const st = at('start', start), ld = at('landing', P.landing);
check('the start stands on dry ground at a sensible height, inside the wall', dry(st) && sane(st) && st.wall > 30, st);
check('the landing (where the ship sets down) is dry ground near the start', dry(ld) && hyp(P.landing, start) < 20, { ...ld, toStart: r2(hyp(P.landing, start)) });
// the camp altars
const cs = camps.spots.map((c, i) => at('camp-' + (i + 1), c));
check('seven camp altars, each on dry ground at a sensible height', cs.length === 7 && cs.every(o => dry(o, 0.3) && sane(o)), cs);
let gap = 1e9; for (let i = 0; i < camps.spots.length; i++) for (let j = i + 1; j < camps.spots.length; j++) gap = Math.min(gap, hyp(camps.spots[i], camps.spots[j]));
check('the camp altars stand well apart (at least 100 m: Eleven Altars\' 300 m at a third)', gap >= 100, { closest: r2(gap) });
const c1 = camps.spots.find(c => c.n === 1) || camps.spots[0];
check('the first camp altar is a short walk from the start (under 80 m)', hyp(c1, start) < 80, { metres: r2(hyp(c1, start)) });
check('no camp altar stands in the dark heart, the mire or the town', camps.spots.every(c => hyp(c, P.heart) > HEART.moatOut && (!P.mire || hyp(c, P.mire) > P.mire.r + 4) && (!P.town || hyp(c, P.town) > 46)), null);
// the dark heart
const hi = at('heart', P.heart), ga = at('greatAltar', P.altar), rg = at('ring', P.ring);
check('the great altar stands on the peat island, above the water, near its middle', dry(ga, 0.3) && hyp(P.altar, P.heart) < 12, { ...ga, fromMiddle: r2(hyp(P.altar, P.heart)) });
check('the ring of rush-lights stands on the island, above the water, clear of the great altar', dry(rg, 0.2) && hyp(P.ring, P.heart) < HEART.island - 6 && hyp(P.ring, P.altar) > 8, { ...rg, fromAltar: r2(hyp(P.ring, P.altar)) });
const moat = []; for (let a = 0; a < 6.283; a += 0.31) { const r = (HEART.band[0] + HEART.band[1]) / 2, x = P.heart.x + Math.cos(a) * r, z = P.heart.z + Math.sin(a) * r; moat.push(r2(W.wlAt(x, z) - W.h(x, z))); }
check('all round, the water under the drowned thickets is deep enough to pass beneath them (feet 2.8 m under, Eleven Altars)', Math.min(...moat) > 2.8 + 0.9, { least: Math.min(...moat), most: Math.max(...moat) });
const dv = at('dive', P.dive); check('the dive spot is deep water in the band of thickets', -dv.over > 3.7 && hyp(P.dive, P.heart) > HEART.band[0] && hyp(P.dive, P.heart) < HEART.band[1], dv);
const bz = at('beastie', P.beastie); check('the great beastie\'s seat (the Lantern Choir) is over the black water behind the great altar', bz.over < 0 && hyp(P.beastie, P.heart) > HEART.island, { ...bz, fromHeart: r2(hyp(P.beastie, P.heart)) });
const gu = at('gulp', P.gulp); check("Old Gulp's seat is marked by the island (step 4)", hyp(P.gulp, P.heart) < HEART.moatOut, gu);
// the places
for (const k of ['town', 'ferry', 'weirs', 'buoy', 'huts', 'mire']) if (P[k]) at(k, P[k]);
check('the peat cutters\' huts stand on dry ground', dry(spots.huts), spots.huts);
check('the black mire is just above the water (Eleven Altars: "just above the water")', spots.mire.over > 0 && spots.mire.over < 1.5, spots.mire);
check('the huts stand at the edge of the black mire (Eleven Altars: "across the mire")', P.mire && hyp(P.huts, P.mire) < P.mire.r + 40, { hutsToMire: r2(hyp(P.huts, P.mire)) });
check('the drowned stilt town lies under water deep enough to dive (over 2 m)', spots.town.over < -2, spots.town);
check('the bell buoy floats on open water', spots.buoy.over < -0.9, spots.buoy);
check('the eel weirs stand at a channel (water within 15 m)', [0, 1, 2, 3, 4, 5, 6, 7].some(i => { const a = i * 0.785; return W.h(P.weirs.x + Math.cos(a) * 15, P.weirs.z + Math.sin(a) * 15) < W.wlAt(P.weirs.x + Math.cos(a) * 15, P.weirs.z + Math.sin(a) * 15); }), spots.weirs);
check('every place is inside the wall', ['town', 'ferry', 'weirs', 'buoy', 'huts', 'mire', 'heart'].every(k => spots[k].wall > 20), Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.wall])));
// where the finds lie (the ones that do not need the drawn houses)
const A = P.altar, Rg = P.ring, l = hyp(A, Rg) || 1, isle = { x: A.x + (A.x - Rg.x) / l * FI.spots.isle.out, z: A.z + (A.z - Rg.z) / l * FI.spots.isle.out };
const fi = at('find:isle', isle); check('the Thornwood Staff lies on the island, above the water', dry(fi, 0.1) && hyp(isle, P.heart) < HEART.island, fi);
check('the Bellmaker\'s Sickle floats with the buoy; the knife lies on dry ground at the huts; the cord at the weirs no deeper than wading (0.9 m)', spots.buoy.over < 0 && dry(spots.huts) && spots.weirs.over > -0.9, { buoy: spots.buoy.over, huts: spots.huts.over, weirs: spots.weirs.over });
// the way out toward the Heartwood (bog_finds.json wayOut: bearing from the dark heart)
const b = FI.wayOut.bearing * Math.PI / 180, dx = Math.sin(b), dz = -Math.cos(b); let r = 0; while (r < 3000 && W.wallDist(P.heart.x + dx * r, P.heart.z + dz * r) > 0) r += 4;
spots.wayOut = { bearing: FI.wayOut.bearing, wallAt: r, x: r2(P.heart.x + dx * r), z: r2(P.heart.z + dz * r) };
check('the way out (bearing 337, north-north-west, toward the Heartwood on the atlas) reaches the wall', r > 100 && r < 3000, spots.wayOut);
const res = { when: new Date().toISOString(), buildMs: ms, spots, camps: camps.spots.length, first: first || null, checks };
fs.writeFileSync(path.join(HERE, 'results-land-node.json'), JSON.stringify(res, null, 1));
for (const c of checks) console.log((c.pass ? 'ok   ' : 'FAIL ') + c.name + (c.pass ? '' : ': ' + JSON.stringify(c.info).slice(0, 300)));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; land built in ${ms} ms`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
