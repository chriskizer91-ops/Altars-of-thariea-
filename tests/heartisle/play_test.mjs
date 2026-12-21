// The Heartisle, step 3: the growing played in node, on the land as the page builds it (node_page.mjs), with the page's
// own HeartGrowth, HeartCast (the Rite of Ten Roots) and HeartLessons, and stand-in witches (a position and a facing;
// the real witches, the screen, the touch buttons and the pictures are the browser's: page_test.py, for later).
// What it plays: the arrival; the first camp altar raised (the star given); a place found; the ten towers lit by Use at
// each foot; the greatest altar lit (the ending card); the stair down and up; the two great finds taken; saving and
// loading back. Each step checks what changed.
//   node tests/heartisle/play_test.mjs
import fs from 'fs';
import path from 'path';
import { buildLand, HGEN } from './node_page.mjs';

const L = await buildLand('laptop'), { M, THREE, world, solids, marks, scene } = L;
const res = [], ok = (name, pass, nums) => { res.push({ name, pass: !!pass, nums }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (nums !== undefined ? '  ' + JSON.stringify(nums) : '')); };
const S = { t: 0, frame: 0, started: true, camYaw: 0, camPitch: 0.2, camDist: 6, snap: false };
const witch = kind => ({ kind, pos: new THREE.Vector3(), yaw: 0, vy: 0, ground: true, speed: 0, soar: false, m: { root: new THREE.Group(), kind } });
const io = witch('io'), kore = witch('kore'); let player = io, ally = kore;
const toasts = []; let inRoom = false, roomCalls = [];
const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 5000);
const page = { scene, world, solids, marks, parts: new Proxy({}, { get: () => () => { } }), camera, renderer: { info: { render: {} }, domElement: document.createElement('canvas') }, U: M.U, S, input: {}, touch: false, preset: 'laptop',
  toast: (m) => toasts.push(m), player: () => player, ally: () => ally, pause() { }, resume() { },
  goRoom: d => { roomCalls.push(d); inRoom = d; marks.inRoom = d; }, get inRoom() { return inRoom; } };
localStorage.store = {}; localStorage.getItem = k => localStorage.store[k] ?? null; localStorage.setItem = (k, v) => { localStorage.store[k] = String(v); }; localStorage.removeItem = k => { delete localStorage.store[k]; };
const G = new M.HeartGrowth(page); G.build();
const C = G.cast = new M.HeartCast(G.p, G);
const Ls = G.lessons = new M.HeartLessons(G.p, G, C, { on: false });
const step = (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) { S.t += dt; S.frame++; G.update(dt); C.update(dt); marks.update(dt, camera); } };
const put = (x, z, yaw = 0) => { const fl = solids.floor(x, marks.great.y + 6, z, 0.55, 40), y = inRoom ? marks.room.floorY : Math.max(world.h(x, z), fl ?? -1e9);
  for (const [w, k] of [[player, 0], [ally, 1]]) { w.pos.set(x - k * 1.4, y, z - k * 1.2); w.yaw = yaw; w.ground = true; } camera.position.set(x, y + 3, z + 5); step(7); };      // (the prompt is worked out every 6th frame)
const near = () => G.lastNear, label = () => (G.lastNear ? G.label(G.lastNear) : null), act = () => { const n = G.lastNear; if (n) G.act(n); step(3); return !!n; };
const P = marks.P, st = G.st;

// the arrival
step(10);
ok('the arrival: level 20, 20 candles, Mirrormere done', st.level === 20 && G.A.checkPlan(st).ok && st.great.mirrormere, { level: st.level, xp: st.xp });
ok('7 camp altars, the greatest altar, and the finds placed', G.sites.length === 8 && G.finds.length >= 4, { sites: G.sites.length, finds: G.finds.map(f => f.id + (f.room ? ' (room)' : '')) });
// the first camp altar
{ const c = G.sites.find(s => s.n === 1); put(c.x + Math.sin(c.rot) * 2.2, c.z + Math.cos(c.rot) * 2.2, c.rot + Math.PI); const lb = label(); act(); step(120);
  ok('the first camp altar: "Raise the camp altar", raised, the star given', /Raise/.test(lb || '') && c.raised && (st.held.tenPointedStar || 0) > 0, { label: lb, raised: c.raised, star: st.held.tenPointedStar || 0 }); }
// a place found
{ const x0 = st.xp, pl = G.places.find(p => !p.room && /gate/i.test(p.name)) || G.places[0]; put(pl.x, pl.z); step(10);
  ok('a place found the first time it is reached (' + pl.name + ')', G.found.has(pl.name), { places: G.places.length, roomPlaces: G.places.filter(p => p.room).length }); }
// the greatest altar before the rite
{ put(P.hall.x, P.hall.z + 9, Math.PI); step(10); const n = near();
  ok('at the greatest altar before the rite: it stands dark and names the rite', !G.greatState().canLight && /Ten Roots/.test(G.greatLine()), G.greatLine()); }
// the ten towers
{ const xp0 = st.xp, prog0 = JSON.stringify(st.witches.io.progress);
  let all = true; const got = [];
  for (const t of P.towers) { put(t.foot.x, t.foot.z); const lb = label(), did = act(); step(50); got.push([t.k, lb, C.rite.litCount()]); if (lb !== 'Light the tower' || !did) all = false; }
  ok('each tower\'s foot: "Light the tower", Use lights it (in any order)', all && C.rite.litCount() === 10, got);
  step(60);
  ok('ten lit: the Rite of Ten Roots done, saved in the state', st.rites.includes('tenroots') && C.rite.solved, { rites: st.rites });
  ok('the beams turned in to the star', M.KEEP.rite.lit.every(Boolean), { lit: M.KEEP.rite.lit.filter(Boolean).length });
  ok('the rite\'s XP went to learning (the bar is full at 20)', JSON.stringify(st.witches.io.progress) !== prog0 || st.xp > xp0, { xp: st.xp }); }
// saving and loading back
{ try { G.snapshot(); } catch (e) { console.log('snapshot error:', e.stack.split('\n').slice(0, 4).join(' | ')); } G.save('test'); const key = Object.keys(localStorage.store).find(k => /heartisle/.test(k)); const o = key && JSON.parse(localStorage.store[key]);
  ok('saved: the rite, the towers and the camp altar are in the save', o && JSON.stringify(o.rules || {}).includes('tenroots') && o.cast && o.raised && o.raised.length >= 1, { keys: Object.keys(localStorage.store), saveKeys: o && Object.keys(o), raised: o && o.raised, cast: o && o.cast }); }
// the greatest altar lit
{ const gs = G.greatState(); ok('step 4: before the Cold Heart is cut loose the greatest altar waits, and says so', !gs.canLight && gs.missing.some(m => m.what === 'coldHeart'), { missing: gs.missing.map(m => m.line) });
  G.coldHeartCut = true; G.bosses = { ...(G.bosses || {}), coldHeart: 'medium' }; }      // (the final fight won, as heart_fight.js finish does; the fight itself: fight_page_test.mjs)
{ put(P.hall.x, P.hall.z + 9, Math.PI); step(10); const labels = []; for (let k = 0; k < 4 && label() !== 'Light the great altar'; k++) { labels.push(label()); act(); step(90); } const lb = label(); labels.push(lb); G.fast = true; act(); for (let i = 0; i < 400 && (G.lighting || !G.ui.building); i++) { await new Promise(r => setTimeout(r, 20)); step(2); }
  const before = !!document.getElementById('gEnd'); G.ui.setClose(); step(2);      // (Done on the altar's card, as the player taps it)
  const end = document.getElementById('gEnd');
  ok('the greatest altar: "Light the great altar", lit; Done; then the ending card shows (where the ending begins)', lb === 'Light the great altar' && st.great.heartisle && !before && !!end, { labels, lit: !!st.great.heartisle, level: st.level, card: end && end._html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 220) }); }
// the stair and the room
console.log('after the card:', { building: G.ui.building, lighting: G.lighting, hold: S.hold, viewing: G.ui.viewing, gearOpen: G.ui.gear.isOpen(), freeCam: !!S.freeCam });
{ const e = document.getElementById('gEnd'); if (e) e.remove(); }      // (Back to the keep: the page's button; here the card is taken away as its button does)
{ put(P.stair.x, P.stair.z); const f0 = G.fight; G.fight = { picking: true, open: false, gateReady: () => false }; step(3); const busy = label(); G.fight = f0; step(3);
  ok('the stair: no way down while "How hard?" is up (its Not yet keeps them in the hall)', busy === null, { label: busy }); }
{ put(P.stair.x, P.stair.z); const lb = label(); act(); step(5);
  ok('the stair: "Go down the stair" takes them down', lb === 'Go down the stair' && roomCalls[roomCalls.length - 1] === true, { label: lb });
  const f = G.finds.find(f => f.id === 'hollowScythe'); put(f.x, f.z); const lt = label(); act();
  ok('in the room: the Hollow Scythe can be taken', /^Take /.test(lt || '') && G.taken.has(f), { label: lt });
  const rp = G.places.find(p => p.room); ok('the room under the keep counts as found', rp && G.found.has(rp.name), rp && rp.name);
  put(marks.room.foot.x, marks.room.foot.z); const lu = label(); act(); step(5);
  ok('"Go up the stair" takes them back', lu === 'Go up the stair' && roomCalls[roomCalls.length - 1] === false, { label: lu }); }
{ const f = G.finds.find(f => f.id === 'firstCrescent'); put(f.x, f.z); const lt = label(); act();
  ok('the hall of hats and veils: the First Crescent can be taken', /^Take /.test(lt || '') && G.taken.has(f), { label: lt }); }
// loading back: a second page reads the save (as a reload does)
{ G.save('test'); const G2 = new M.HeartGrowth(page);      // (its casting is not made twice: the water's shader is changed once per page)
  const QS0 = globalThis.location.search; G2.build(); const loaded = G2.load();
  ok('loaded back: level, the rite, the greatest altar lit, the camp altar raised, the finds taken', loaded !== false && G2.st.level === 20 && G2.st.rites.includes('tenroots') && G2.st.great.heartisle && G2.sites.find(s => s.n === 1).raised && G2.taken.size === G.taken.size && (G2.savedCast || {}).towers.every(Boolean),
    { loaded, level: G2.st.level, great: G2.st.great, taken: G2.taken.size, towersInSave: (G2.savedCast || {}).towers }); }
ok('no toast says Mirrormere\'s words', !toasts.filter(t => !/tower burns/.test(t)).some(t => /Mirrormere|Still Mere|standing stones|False Moon|the lake/i.test(t)), toasts.filter(t => /Mirrormere|Still Mere|standing stones|False Moon|the lake/i.test(t)));
console.log('toasts:', toasts.length, toasts.slice(0, 40));
fs.writeFileSync(path.join(HGEN, 'play-test.json'), JSON.stringify({ res, toasts }, null, 1));
const bad = res.filter(r => !r.pass).length; console.log(bad ? bad + ' failed' : 'all ' + res.length + ' passed');
process.exit(bad ? 1 : 0);
