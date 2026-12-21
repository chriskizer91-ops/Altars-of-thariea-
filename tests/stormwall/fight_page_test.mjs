// The Stormwall, step 4 (Dec 14, 2026, wave 2): a node check of the page's fight code (game/stormwall/storm_fight.js and
// storm_stage.js) with stand-ins, made from Harvest Downs' tests/harvest/fight_page_test.mjs. What is real: the page's
// fight code, its staging, the rules (fight_core.js with the Stormwall's tables, the same bundle the virtual play testers
// use), the boss picker's rules (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake
// document), the land (flat ground 1 m up; the lighthouse's roof 22 m up at 0, 0; the cliff road a straight track from
// 300, 0 to 500, 0), the creature models (empty groups that remember their moves; an anchor husk's body has its rig and
// four legs), the animals (a list) and the witches (positions and light). It proves the order of things, the bookkeeping
// and that nothing throws; it does not prove how it looks (tests/stormwall/fights_page.py does, in the shared browser).
//   node tests/stormwall/fight_page_test.mjs        writes tests/stormwall/results-fight-page-node.json
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { kits } from './playtest.mjs';
import { TESTERS } from './testers.js';
const FIGHT_SPELLS = `export const pips = s => (s.of > 1 ? '*'.repeat(s.step) : ''); export const menuWords = s => s.says || s.id; export class FightSpells { constructor(f) { this.f = f; this.seen = []; } begin() { this.end(); } end() { this.shots = null; } update() {} camera() {} onEv(e) { this.seen.push(e.what); if (e.what === 'great' && this.f.emit) this.f.emit('fightGreat', { id: e.id }); return ['spell', 'great', 'cast', 'cradle', 'mirage', 'thorns', 'revive', 'echo', 'held', 'burning', 'burn', 'marked', 'markGone', 'harvestMoon', 'moonGone', 'secondWind'].includes(e.what); } }`;      // (the drawing of the spells itself is tried on the real page: tools/pictures)

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const TMP = '/home/claude/work/stormwall/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = { creatures: `export const CLOCK = { value: 0 }; export async function make(k) { return globalThis.__make(k); } export function preload() {}`,
      beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`, spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}` };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(TMP, 'fight-page-entry.js'), out = path.join(TMP, 'fight-page.mjs');
fs.writeFileSync(entry, `export { StormFight, roadDist } from '${path.join(REPO, 'game', 'stormwall', 'storm_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [fakes], logLevel: 'warning', loader: { '.json': 'json' } });

// ---------------------------------------------------------------- a tiny document
const ids = {}, keyL = new Set();
class El {
  constructor(tag) { this.tagName = tag; this.children = []; this.style = {}; this.dataset = {}; this._c = new Set(); this._q = {}; this._html = ''; this.textContent = ''; this.offsetWidth = 1;
    const c = this._c; this.classList = { add: (...k) => k.forEach(x => c.add(x)), remove: (...k) => k.forEach(x => c.delete(x)), toggle: (k, on) => { if (on ?? !c.has(k)) c.add(k); else c.delete(k); }, contains: k => c.has(k) }; }
  set className(v) { this._c.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => this._c.add(x)); } get className() { return [...this._c].join(' '); }
  set innerHTML(v) { this._html = v; } get innerHTML() { return this._html; }
  appendChild(c) { this.children.push(c); c.parent = this; if (c.id) ids[c.id] = c; for (const k of c.children) if (k.id) ids[k.id] = k; return c; }
  remove() { if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1); if (this.id && ids[this.id] === this) delete ids[this.id]; }
  querySelector(s) { return this._q[s] || (this._q[s] = Object.assign(new El('div'), { id: s.replace(/^#/, '') })); }
  addEventListener() { } getBoundingClientRect() { return { top: 0, height: 0 }; }
}
globalThis.document = { createElement: t => new El(t), getElementById: id => ids[id] || null, querySelector: s => (s[0] === '#' ? ids[s.slice(1)] || null : null), head: new El('head'), body: new El('body') };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720;
globalThis.requestAnimationFrame = f => setTimeout(f, 0);
globalThis.addEventListener = (t, f) => { if (t === 'keydown') keyL.add(f); };
globalThis.removeEventListener = (t, f) => { if (t === 'keydown') keyL.delete(f); };
const press = key => { for (const f of [...keyL]) f({ key }); };

const { StormFight, roadDist, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group remembering what it was asked to play. Snarls: a body of two knots (the net's and the cork
// float's). An anchor husk: a body of its rig and four legs (creatures2 gnaw5.js buildAnchorHusk: the rig, then the legs).
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  if (key === 'anchorhusk') body.add(new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()); else { body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2); }
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the land: flat ground 1 m up; the lighthouse's roof 22 m up at 0, 0 (its floor at 23); the cliff road from 300, 0 to 500, 0
const ROOF = { x: 0, y: 23, z: 0, yaw: 0, r: 5.4 };
const ROAD = { pts: [{ x: 300, z: 0 }, { x: 400, z: 0 }, { x: 500, z: 0 }], w: 3.2 };
const world = {
  h: () => 1, wlAt: () => 0, wallDist: () => 999, collide: () => { },
  kinds: {}, CELL: 40, CN: 100, HALF: 1000, SPAWN: { x: -600, z: 0, yaw: 0 }, dirtyKinds: false,
  places: {}, camps: { spots: [] },
};
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, -900); camera.lookAt(0, 10, -2000); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [], roof: ROOF, lensHidden: false }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, L: { road: ROAD }, told: {}, sites: [], bosses: {}, wrecklightBeaten: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
  const beasts = { C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, cast, beasts, deeds, said, evs, io, kore };
}
const onRoof = (x, dx = 4) => { x.io.pos.set(ROOF.x + dx, ROOF.y, ROOF.z + 1); x.kore.pos.set(ROOF.x + dx, ROOF.y, ROOF.z - 1); x.io.ground = true; };
const clone = o => JSON.parse(JSON.stringify(o));
const K = kits();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tick = (x, f, n = 1) => { for (let i = 0; i < n; i++) { x.P.S.t += 1 / 30; x.P.S.frame++; f.update(1 / 30); } };
// a player at the menu: the virtual play tester's choice, tapped as the page's menu would
async function drive(f, x, tester, limit = 900) {
  const dt = 1 / 30, luck = (() => { let s = 7; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
  let frames = 0, taps = 0;
  while (f.open && frames < limit * 30) {
    x.P.S.t += dt; x.P.S.frame++; frames++;
    const C = f.core;
    if (f.ready && C && C.menuFor && !C.act && !C.over) {
      const who = C.menuFor.kind, v = playerView(C, spellList(R, A, f.st(), who)), c = TESTERS[tester].choose(v, luck);
      const ok = v.menu.find(m => m.id === c.id && m.ok), id = ok ? c.id : 'blade', foe = c.foe != null ? f.foes[c.foe] : null;
      if (f.core.needsFoe(id) && f.foes.filter(u => u.hp > 0).length > 1) f.doIt(C.menuFor, id, foe && foe.hp > 0 ? foe : f.foes.find(u => u.hp > 0)); else f.pick(id);
      taps++;
    }
    f.update(dt);
    if (!f.ready || (C && C.over)) await sleep(1); else if (frames % 60 === 0) await sleep(0);
  }
  for (let i = 0; i < 200 && f.open; i++) await sleep(2);
  return { frames, taps };
}
const checks = [], ok = (what, pass, got) => { checks.push({ what, ok: !!pass, got }); console.log((pass ? 'ok   ' : 'FAIL ') + what + (pass ? '' : '  got ' + JSON.stringify(got))); };
const fightOf = (x, o = {}) => new StormFight(x.P, x.G, x.cast, x.beasts, {}, o);

// ---------------------------------------------------------------- 1. a random pack of snarls, staged on the headland
{
  const x = page(clone(K.A13.st)), f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on good ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the net-and-cork model (one shows the net, one the cork float)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: the witches stand on the stage, not where they were; the snarls stand where the stage put them (on the ground)', x.io.pos.distanceTo(before) > 1 && f.foes.every(u => Math.abs(u.pos.y - 1) < 0.01), x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player arriving at level 13)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its XP (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp > xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: after, she stands where she stood, the world runs again, the snarls are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. an anchor husk on the cliff road: four legs of thread
{
  const x = page(clone(K.L14.st)), f = fightOf(x); f.fast = true; await f.load();
  ok('road: the cliff road\'s distance is measured to the track (5 m off it, 0 on it, 100 m past its end)', Math.abs(roadDist(ROAD, 400, 5) - 5) < 1e-6 && roadDist(ROAD, 350, 0) === 0 && Math.abs(roadDist(ROAD, 600, 0) - 100) < 1e-6, [roadDist(ROAD, 400, 5), roadDist(ROAD, 600, 0)]);
  f.rateK = 1e4; x.io.speed = 5; let husks = 0, snarls = 0; const seq = [];
  for (let n = 0; n < 12; n++) {
    f.E.calm = 0; x.io.pos.set(380, 1, 4); x.kore.pos.set(382, 1, 4); x.io.light = x.kore.light = 100;      // (no wake here: the stand-in only counts it)
    for (let i = 0; i < 30 && !f.open; i++) tick(x, f); await sleep(5);
    if (!f.open) break;
    if (f.foes[0].key === 'anchorHusk') husks++; else snarls++; seq.push(f.foes[0].key);
    if (husks === 1 && f.foes[0].key === 'anchorHusk' && !f.huskSeen) {
      f.huskSeen = true;
      ok('husk: on the road a fight can be one anchor husk, its model\'s four legs of thread found (threadsLeft 4)', f.foes.length === 1 && f.foes[0].legs.length === 4 && f.foes[0].threadsLeft === 4, f.summary().foes);
      const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
      ok('husk fight: Run is on her menu, no great ritual (only at the Wrecklight)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
      await drive(f, x, 'cards');
      const th = f.events.filter(e => e.what === 'thread').map(e => e.left);
      if (f.result === 'won') {
        ok('husk won: its four legs snapped one by one (left 3, 2, 1, 0), each leg of its model hidden, and cutEntity given', JSON.stringify(th) === '[3,2,1,0]' && f.foes.length === 0 && made.filter(m => m.key === 'anchorhusk')[0].body.children.slice(-4).every(l => l.scale.x < 0.01) && x.deeds.includes('cutEntity'), { th, deeds: x.deeds });
      } else ok('husk: the cards player at level 14 won it', false, f.result);
      checks.push({ what: 'husk fight: frayed and thread events', ok: true, got: { thread: th, frayed: f.events.filter(e => e.what === 'frayed').length } });
    } else await drive(f, x, 'cards');
  }
  ok('husk: on the road both come (anchor husks about half the time, encounter.huskShare), 12 fights', husks >= 2 && snarls >= 2 && husks + snarls === 12, { husks, snarls, seq, open: f.open, log: f.E.log.slice(-3) });
  husks = 0; snarls = 0;
  for (let n = 0; n < 8; n++) { f.E.calm = 0; x.io.pos.set(380, 1, 200); x.kore.pos.set(382, 1, 200); x.io.light = x.kore.light = 100; for (let i = 0; i < 30 && !f.open; i++) tick(x, f); await sleep(5); if (!f.open) break; if (f.foes[0].key === 'anchorHusk') husks++; else snarls++; await drive(f, x, 'cards'); }
  ok('husk: off the road (200 m from it) only snarls come, 8 fights', husks === 0 && snarls === 8, { husks, snarls, log: f.E.log.slice(-3) });
}
// ---------------------------------------------------------------- 3. random encounters: where, and never after the great altar is lit
{
  const x = page(clone(K.L14.st)), f = fightOf(x); f.fast = true; await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(-300, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) tick(x, f); await sleep(20);
  ok('encounter: walking on the headland far from everything, a fight comes (snarls)', f.open && f.kind === 'snarls' && f.foes.every(u => u.key === 'snarlStorm'), f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 1, 10); tick(x, f, 30);
  ok('encounter: none where they came in (notNear.start)', !f.open, f.summary().E);
  f.E.calm = 0; x.io.pos.set(10, 1, 0); tick(x, f, 30);
  ok('encounter: none at the foot of the lighthouse (the Wrecklight\'s ground)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), stormwall: true }; x.io.pos.set(-300, 1, 300); f.E.calm = 0; tick(x, f, 30);
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. the Wrecklight: below level 14 it waits; at 14 on the roof it rises, "How hard?"; Not yet; then Medium
{
  const low = page(clone(K.A13.st)), f13 = fightOf(low); f13.fast = true; await f13.load(); f13.noRandom = true;
  ok('Wrecklight: made at load, out of sight, on the roof\'s floor (22 m over the ground)', f13.wl && f13.wl.model && !f13.wl.hold.visible && f13.wl.hold.position.y === ROOF.y && !f13.wl.up, f13.summary().wrecklight);
  low.io.pos.set(4, 1, 0); tick(low, f13, 60);
  ok('Wrecklight: at the tower\'s foot (not on the roof) nothing happens', !f13.picking && !f13.open && !low.said.length, low.said);
  onRoof(low); tick(low, f13, 90);
  ok('Wrecklight: on the roof below level 14 it does not rise; it is said once that it will at level 14', !f13.picking && !f13.open && !f13.wl.up && low.said.some(s => /At level 14/.test(s)) && low.evs.includes('wrecklightWaits'), { said: low.said, evs: low.evs });
  const st = clone(K.L14best.st), x = page(st), f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  onRoof(x); for (let i = 0; i < 90 && !f.picking; i++) tick(x, f);
  ok('Wrecklight: at level 14 on the roof it rises (seen, the rite\'s lens hidden), then the picker shows', f.picking && f.wl.up && f.wl.hold.visible && x.P.marks.lensHidden && x.said.some(s => /The Wrecklight!/.test(s)), { picking: f.picking, said: x.said, wl: f.summary().wrecklight });
  const card = document.getElementById('bossPick');
  ok('Wrecklight: the picker offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap), and names the Wrecklight', card && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML) && /The Wrecklight/.test(card.innerHTML), card && card.innerHTML.slice(0, 200));
  press('Escape'); await sleep(5);
  ok('Wrecklight: Not yet: it sinks back (out of sight, the lens back) and waits until they have been away', !f.picking && !f.open && f.spent && !f.wl.up && !f.wl.hold.visible && !x.P.marks.lensHidden, f.summary().wrecklight);
  tick(x, f, 60);
  ok('Wrecklight: it does not rise again while they stay', !f.picking && !f.wl.up, f.summary().wrecklight);
  x.io.pos.set(200, 1, 200); tick(x, f, 1); onRoof(x);
  for (let i = 0; i < 90 && !f.picking; i++) tick(x, f);
  ok('Wrecklight: after going away and coming back up, it rises again', f.picking && f.wl.up, f.summary().wrecklight);
  press('2'); await sleep(30);
  ok('Wrecklight: Medium chosen: one fight on the roof, the Wrecklight that rose as its foe, no Run, a great ritual on the menu', f.open && f.gate && f.gate.setting === 'medium' && f.foes.length === 1 && f.foes[0].key === 'wrecklight' && f.foes[0].model === f.wl.model && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.kind === 'great'), f.summary());
  ok('Wrecklight: on the roof\'s floor: it in the roof\'s middle, the witches 3.6 m from it, 1.6 m each side, on the side they came up', f.stage.L.roofY === ROOF.y && f.foes[0].pos.distanceTo(V3(ROOF.x, ROOF.y, ROOF.z)) < 0.01 && Math.abs(Math.hypot(f.stage.c0.x - ROOF.x, f.stage.c0.z - ROOF.z) - 3.6) < 0.01 && f.stage.c0.x > 0 && [x.io, x.kore].every(w => Math.abs(w.pos.y - ROOF.y) < 0.01 && Math.abs(w.pos.distanceTo(f.stage.c0) - 1.6) < 0.01), { c0: f.stage.c0, io: x.io.pos, kore: x.kore.pos });
  ok('Wrecklight: the camera looks down over the parapet: the wide shot at least 5 m over the roof\'s floor', f.stage.shots.wide.pos.y > ROOF.y + 5, f.stage.shots.wide.pos);
  await drive(f, x, 'careful', 2400);
  if (f.result === 'won') {
    ok('Wrecklight won: beaten on Medium (kept for the journey), saved, the great altar may be lit, its line said', x.G.wrecklightBeaten && x.G.bosses.wrecklight === 'medium' && x.G.saves >= 1 && x.said.some(s => /the birds scatter/.test(s)), { beaten: x.G.wrecklightBeaten, bosses: x.G.bosses });
    ok('Wrecklight won: its three parts cut in order (tower\'s threads, knot, light) and 3 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["knot","light"]' && x.deeds.filter(d => d === 'cutEntity').length === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    ok('Wrecklight won: on the roof its light goes out (cutloose played) and the witches stand where they stood', f.wl.fallen && f.wl.model.moves.includes('cutloose') && f.wl.up && Math.abs(x.io.pos.y - ROOF.y) < 0.01, f.summary().wrecklight);
    tick(x, f, 120);
    ok('Wrecklight won: after its light goes out it is gone and the rite\'s lens is back on the roof; it never rises again', !f.wl.up && !f.wl.hold.visible && !x.P.marks.lensHidden && !f.picking && !f.open, f.summary().wrecklight);
  } else ok('Wrecklight lost: it sinks back (a later try is the whole fight again), nothing is kept', !x.G.wrecklightBeaten && f.spent && !f.wl.up, { result: f.result });
  checks.push({ what: 'Wrecklight: result with the careful player at L14best on Medium', ok: true, got: { result: f.result, secondWind: f.events.filter(e => e.what === 'secondWind').length, luck: f.events.filter(e => e.what === 'dodged' && e.luck).length } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey), and a lost fight
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.L14best.st)); x.G.beatenEarlier = () => ['hard']; const f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  f.pickBoss('wrecklight'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
  const y = page(clone(K.L14.st)), g = fightOf(y); g.fast = true; await g.load(); g.noRandom = true;
  onRoof(y); g.from = { x: y.io.pos.x, z: y.io.pos.z }; g.rise(true);
  await g.start('gate', { setting: 'crazy', seed: 3 }); await drive(g, y, 'careless', 2400);
  ok('lost on Crazy (the careless player): they wake (the animals\' wake), the Wrecklight sinks back, not beaten', g.result === 'lost' && y.beasts.woke === 1 && !y.G.wrecklightBeaten && g.spent && !g.wl.up && !y.P.marks.lensHidden && y.evs.includes('gateLost'), { result: g.result, woke: y.beasts.woke, wl: g.summary().wrecklight });
}
// ---------------------------------------------------------------- 6. a saved game with the Wrecklight beaten; the test switch (quickLevel's cut)
{
  const x = page(clone(K.L14best.st)); x.G.wrecklightBeaten = true; const f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  onRoof(x); tick(x, f, 90);
  ok('saved: with the Wrecklight beaten it is not made and never rises', !f.wl.model && !f.picking && !f.open && !x.P.marks.lensHidden, f.summary().wrecklight);
  const y = page(clone(K.L14best.st)), g = fightOf(y); g.fast = true; await g.load(); g.noRandom = true; g.wrecklightGone();
  onRoof(y); tick(y, g, 90);
  ok('test switch: wrecklightGone() before it rose: it never rises', !g.wl.up && !g.picking && g.wl.fallen, g.summary().wrecklight);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
