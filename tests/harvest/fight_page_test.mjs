// Harvest Downs, step 4 (Dec 14, 2026, wave 2): a node check of the page's fight code (game/harvest/harvest_fight.js and
// harvest_stage.js) with stand-ins, made from Mirrormere's tests/mirrormere/fight_page_test.mjs. What is real: the page's
// fight code, its staging, the rules (fight_core.js with Harvest Downs' tables, the same bundle the virtual play testers
// use), the boss picker's rules (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake
// document), the land (flat ground 1 m up, every field of wheat 50 m square, the uncut field round the middle, the great
// altar 200 m east), the creature models (empty groups that remember their moves; a scarecrow's body has its pole and three
// legs), the animals (a list) and the witches (positions and light). It proves the order of things, the bookkeeping and that
// nothing throws; it does not prove how it looks (tests/harvest/fights_page.py does, in the shared browser).
//   node tests/harvest/fight_page_test.mjs        writes tests/harvest/results-fight-page-node.json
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
const TMP = '/home/claude/work/harvest/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = { creatures: `export const CLOCK = { value: 0 }; export async function make(k) { return globalThis.__make(k); } export function preload() {}`,
      fields: `export const fieldsOf = () => ({ at: (x, z) => { const i = Math.floor(x / 50), j = Math.floor(z / 50), u = x - i * 50, v = z - j * 50; return { id: i * 1000 + j, crop: 'wheat', edge: Math.min(u, 50 - u, v, 50 - v) }; } });`,
      beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`, spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}` };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/kits\/farm\/fields\.js$/ }, () => ({ path: 'fields', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(TMP, 'fight-page-entry.js'), out = path.join(TMP, 'fight-page.mjs');
fs.writeFileSync(entry, `export { HarvestFight, scarecrowSpots } from '${path.join(REPO, 'game', 'harvest', 'harvest_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { HarvestFight, scarecrowSpots, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group remembering what it was asked to play. Snarls: a body of two knots (the sickle's and the vane's).
// A scarecrow: a body of its pole and three legs (creatures2 gnaw5.js buildScarecrow: the rig, then the legs).
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  if (key === 'scarecrow') body.add(new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()); else { body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2); }
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the land: flat ground 1 m up; the uncut field the 100 m square round the middle; the great altar 200 m east
const UNCUT = { x: 0, z: 0 }, GREAT = { x: 200, z: 0 };
const world = {
  h: () => 1, wlAt: () => 0, wallDist: () => 999, collide: () => { },
  kinds: {}, CELL: 40, CN: 100, HALF: 1000, SPAWN: { x: -600, z: 0, yaw: 0 }, dirtyKinds: false,
  places: { start: { x: -600, z: 0 }, great: GREAT, uncut: { ...UNCUT, inField: (x, z) => Math.abs(x) < 50 && Math.abs(z) < 50 }, mare: { x: 400, z: 400 }, farms: [] },
  camps: { spots: [] },
};
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, -900); camera.lookAt(0, 10, -2000); camera.updateMatrixWorld();      // (looking away from everything, unless a check turns it)
  const noop = () => { };
  const P = { scene, world, marks: { list: [] }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, gleanerBeaten: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
  const beasts = { C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, cast, beasts, deeds, said, evs, io, kore };
}
const look = (x, at) => { x.P.camera.position.set(x.io.pos.x, 3, x.io.pos.z); x.P.camera.lookAt(at.x, 1.5, at.z); x.P.camera.updateMatrixWorld(); };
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
const fightOf = (x, o = {}) => new HarvestFight(x.P, x.G, x.cast, x.beasts, {}, o);

// ---------------------------------------------------------------- 1. a random pack of snarls, staged in the fields
{
  const x = page(clone(K.A11.st)), f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on good ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the sickle-and-vane model (one shows the sickle, one the vane)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player arriving at level 11)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its XP (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp > xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: after, she stands where she stood, the world runs again, the snarls are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. the scarecrows: where they stand, creeping unwatched, still when seen, met in a fight
{
  const spots = scarecrowSpots(world, false), spotsP = scarecrowSpots(world, true);
  ok('scarecrows: 6 on a laptop and 4 on a phone, each in its own field, 70 m apart or more, none in the uncut field or near where they come in', spots.length === 6 && spotsP.length === 4 && new Set(spots.map(s => s.field)).size === 6 && spots.every((s, i) => spots.every((t, j) => i === j || Math.hypot(s.x - t.x, s.z - t.z) >= 70)) && spots.every(s => !(Math.abs(s.x) < 50 && Math.abs(s.z) < 50) && Math.hypot(s.x + 600, s.z) >= 60), spots);
  const x = page(clone(K.L12.st)), f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  ok('scarecrows: every one made and standing still on its pole', f.scarecrows.length === 6 && f.scarecrows.every(s => s.model && s.move === 'still'), f.summary().scarecrows);
  const sc = f.scarecrows[0]; x.io.pos.set(sc.x + 30, 1, sc.z); x.kore.pos.set(sc.x + 31, 1, sc.z + 1);
  look(x, { x: sc.x + 60, z: sc.z });      // her back to it
  const d0 = Math.hypot(sc.x - x.io.pos.x, sc.z - x.io.pos.z); tick(x, f, 60);
  const d1 = Math.hypot(sc.x - x.io.pos.x, sc.z - x.io.pos.z);
  ok('scarecrows: while she looks away it creeps toward her (1.6 m a second)', d1 < d0 - 2.5 && sc.move === 'walk', { d0, d1, move: sc.move });
  look(x, sc); tick(x, f, 60);
  const d2 = Math.hypot(sc.x - x.io.pos.x, sc.z - x.io.pos.z);
  ok('scarecrows: seen, it stands still on its pole (its \'still\' move), not a step closer', Math.abs(d2 - d1) < 0.01 && sc.move === 'still' && sc.model.moves.includes('still'), { d1, d2, move: sc.move });
  const far = f.scarecrows[1]; ok('scarecrows: one far away (over 55 m) does not creep', Math.hypot(far.x - far.home.x, far.z - far.home.z) < 0.01, far);
  x.io.pos.set(sc.x + 5, 1, sc.z); x.io.ground = true; tick(x, f, 1); await sleep(20);
  ok('scarecrows: within 6 m it is met in a staged fight, the scarecrow from the field as its foe (its three legs of thread)', f.open && f.kind === 'scarecrow' && f.foes.length === 1 && f.foes[0].model === sc.model && f.foes[0].threadsLeft === 3 && f.foes[0].legs.length === 3, f.summary());
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('scarecrow fight: Run is on her menu, no great ritual (only at the Gleaner)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  await drive(f, x, 'cards');
  const th = f.events.filter(e => e.what === 'thread').map(e => e.left);
  if (f.result === 'won') {
    ok('scarecrow won: its three legs of thread snapped one by one (left 2, 1, 0), each leg of its model hidden', JSON.stringify(th) === '[2,1,0]' && f.scarecrows[0].model.body.children.slice(1, 4).every(l => l.scale.x < 0.01), th);
    ok('scarecrow won: twice cutSnarl, it lies where it fell, kept down in the save (told.scDown)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && sc.down && (x.G.told.scDown || []).includes(sc.i) && sc.model.moves.includes('cutloose'), { deeds: x.deeds, down: sc.down, told: x.G.told.scDown });
    const at = { x: sc.x, z: sc.z }; x.io.pos.set(sc.x + 3, 1, sc.z); look(x, { x: sc.x + 60, z: sc.z }); tick(x, f, 60);
    ok('scarecrow won: down, it never creeps or starts a fight again', !f.open && sc.x === at.x && sc.z === at.z, f.summary().scarecrows[0]);
  } else ok('scarecrow: the cards player won it', false, f.result);
  checks.push({ what: 'scarecrow fight: frayed and thread events', ok: true, got: { thread: th, frayed: f.events.filter(e => e.what === 'frayed').length } });
  // a saved game: the down ones stay down
  const y = page(clone(K.L12.st)); y.G.told.scDown = [0, 2]; const g = fightOf(y); g.fast = true; await g.load();
  ok('scarecrows saved: the ones cut loose before are down and not made again', g.scarecrows[0].down && g.scarecrows[2].down && !g.scarecrows[0].model && g.scarecrows.filter(s => s.model).length === 4, g.summary().scarecrows);
}
// ---------------------------------------------------------------- 3. random encounters: where, and never after the great altar is lit
{
  const x = page(clone(K.L12.st)), f = fightOf(x); f.fast = true; await f.load();
  for (const s of f.scarecrows) s.coolT = 1e9;      // (the scarecrows stay where they stand for this check)
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) tick(x, f); await sleep(20);
  ok('encounter: walking in the fields far from everything, a fight comes (snarls)', f.open && f.kind === 'snarls' && f.foes.every(u => u.key === 'snarlHarvest'), f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 1, 10); tick(x, f, 30);
  ok('encounter: none where they came in (notNear.start)', !f.open, f.summary().E);
  f.E.calm = 0; x.io.pos.set(30, 1, 0); x.G.st.level = 11; tick(x, f, 30);
  ok('encounter: none by the uncut field (the Gleaner\'s ground)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), harvest: true }; x.io.pos.set(400, 1, 300); f.E.calm = 0; tick(x, f, 30);
  ok('encounter: none once the great altar is lit (the curse lets go), and every scarecrow falls', !f.open && f.stopped() && f.scarecrows.every(s => s.down), f.summary());
}
// ---------------------------------------------------------------- 4. the Gleaner: below level 12 it waits; at 12 "How hard?"; Not yet; then Medium
{
  const low = page(clone(K.A11.st)), f11 = fightOf(low); f11.fast = true; await f11.load(); f11.noRandom = true;
  ok('Gleaner: it stands in the uncut field, 7 m in from the middle (away from the great altar), made, still', f11.gl && f11.gl.model && Math.round(Math.hypot(f11.gl.x - UNCUT.x, f11.gl.z - UNCUT.z)) === 7 && f11.gl.x < 0 && f11.gl.model.moves[0] === 'idle', f11.summary().gleaner);
  low.io.pos.set(20, 1, 0); tick(low, f11, 90);
  ok('Gleaner: below level 12 it does not turn; it is said once that it will at level 12', !f11.picking && !f11.open && low.said.some(s => /At level 12/.test(s)) && low.evs.includes('gleanerWaits'), { said: low.said, evs: low.evs });
  const st = clone(K.L12best.st), x = page(st), f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  x.io.pos.set(20, 1, 0); for (let i = 0; i < 90 && !f.picking; i++) tick(x, f);
  ok('Gleaner: at level 12 within 40 m it turns ("The Gleaner turns"), then the picker shows', f.picking && x.said.some(s => /The Gleaner turns/.test(s)), { picking: f.picking, said: x.said });
  const card = document.getElementById('bossPick');
  ok('Gleaner: the picker offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap), and names the Gleaner', card && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML) && /The Gleaner/.test(card.innerHTML), card && card.innerHTML.slice(0, 200));
  press('Escape'); await sleep(5);
  ok('Gleaner: Not yet: it stands still again and waits until they have been away', !f.picking && !f.open && f.spent, f.summary().gleaner);
  tick(x, f, 60);
  ok('Gleaner: it does not turn again while they stay', !f.picking, f.summary().gleaner);
  x.io.pos.set(200, 1, 200); tick(x, f, 1); x.io.pos.set(20, 1, 0);
  for (let i = 0; i < 90 && !f.picking; i++) tick(x, f);
  ok('Gleaner: after going away and coming back, it turns again', f.picking, f.summary().gleaner);
  press('2'); await sleep(30);
  ok('Gleaner: Medium chosen: one fight in the uncut field, the Gleaner from the field as its foe, no Run, a great ritual on the menu', f.open && f.gate && f.gate.setting === 'medium' && f.foes.length === 1 && f.foes[0].key === 'gleaner' && f.foes[0].model === f.gl.model && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.kind === 'great'), f.summary());
  ok('Gleaner: the witches stand 8 m out from the field\'s middle toward the great altar, the Gleaner 15 m in front of them', Math.abs(Math.hypot(f.stage.c0.x - UNCUT.x, f.stage.c0.z - UNCUT.z) - 8) < 0.01 && f.stage.c0.x > 0 && Math.abs(f.foes[0].pos.distanceTo(f.stage.c0) - 15) < 0.01, { c0: f.stage.c0, foe: f.foes[0].pos });
  await drive(f, x, 'careful', 2400);
  if (f.result === 'won') {
    ok('Gleaner won: beaten on Medium (kept for the journey), saved, the great altar may be lit, its line said', x.G.gleanerBeaten && x.G.bosses.gleaner === 'medium' && x.G.saves >= 1 && x.said.some(s => /scarecrows tumble into the stubble/.test(s)), { beaten: x.G.gleanerBeaten, bosses: x.G.bosses });
    ok('Gleaner won: its three parts cut in order (threads, heart, husk) and 3 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["heart","husk"]' && x.deeds.filter(d => d === 'cutEntity').length === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    ok('Gleaner won: it lies in the stubble where it stood (cutloose played), and every scarecrow in the fields falls', f.gl.fallen && f.gl.model.moves.includes('cutloose') && Math.round(f.gl.hold.position.x) === Math.round(f.gl.x) && f.scarecrows.every(s => s.down), f.summary());
    tick(x, f, 200);
    ok('Gleaner won: it never turns again', !f.picking && !f.open, f.summary().gleaner);
  } else ok('Gleaner lost: it stands still again (a later try is the whole fight again), nothing is kept', !x.G.gleanerBeaten && f.spent, { result: f.result });
  checks.push({ what: 'Gleaner: result with the careful player at L12best on Medium', ok: true, got: { result: f.result, secondWind: f.events.filter(e => e.what === 'secondWind').length, luck: f.events.filter(e => e.what === 'dodged' && e.luck).length } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey), and a lost fight
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.L12best.st)); x.G.beatenEarlier = () => ['hard']; const f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  f.pickBoss('gleaner'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
  const y = page(clone(K.L12.st)), g = fightOf(y); g.fast = true; await g.load(); g.noRandom = true;
  await g.start('gate', { setting: 'crazy', seed: 3 }); await drive(g, y, 'careless', 2400);
  ok('lost on Crazy (the careless player): they wake (the animals\' wake), the Gleaner stands where it stood, not beaten', g.result === 'lost' && y.beasts.woke === 1 && !y.G.gleanerBeaten && g.spent && Math.round(g.gl.hold.position.x) === Math.round(g.gl.x) && y.evs.includes('gateLost'), { result: g.result, woke: y.beasts.woke });
}
// ---------------------------------------------------------------- 6. a saved game with the Gleaner beaten: nothing stands in the uncut field
{
  const x = page(clone(K.L12best.st)); x.G.gleanerBeaten = true; const f = fightOf(x); f.fast = true; await f.load(); f.noRandom = true;
  x.io.pos.set(20, 1, 0); tick(x, f, 90);
  ok('saved: with the Gleaner beaten it is not made and never turns', !f.gl.model && !f.picking && !f.open, f.summary().gleaner);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
