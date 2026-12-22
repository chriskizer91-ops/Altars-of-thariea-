// The Heartisle, step 4 (Dec 14, 2026): a node check of the page's fight code (game/heartisle/heart_fight.js and
// heart_stage.js) with stand-ins, because no browser here can draw quickly (written as Mirrormere's fight_page_test.mjs).
// What is real: the page's fight code, its staging, the rules (fight_core.js with the Heartisle's tables, the same bundle
// the virtual play testers use), the boss picker's rules (boss_rules.js), the keep's layout (Eleven Altars'
// heartisle/layout.mjs: the ring and the ten towers) and three.js's maths. What is a stand-in: the screen (a tiny fake
// document), the land (flat ground round the keep; the room under the keep a flat floor 26 m down), the creature models
// (empty groups that remember their moves: the Cold Heart's parts, its cut and its moves), the Blight Wraith's model, the
// snarl and its candle, the animals (a list) and the witches (positions and light). It proves the order of things, the
// bookkeeping and that nothing throws; it proves nothing about how it looks (tests/heartisle/fights_page.py does that).
//   node tests/heartisle/fight_page_test.mjs        writes tests/heartisle/results-fight-page-node.json
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { kits } from './playtest.mjs';
import { TESTERS } from './testers.js';
import { WORK, HGEN, LAND, REPO, plugins } from '../../tools/heartisle/plugin.mjs';
const FIGHT_SPELLS = `export const pips = s => (s.of > 1 ? '*'.repeat(s.step) : ''); export const menuWords = s => s.says || s.id; export class FightSpells { constructor(f) { this.f = f; this.seen = []; } begin() { this.end(); } end() { this.shots = null; } update() {} camera() {} onEv(e) { this.seen.push(e.what); if (e.what === 'great' && this.f.emit) this.f.emit('fightGreat', { id: e.id }); return ['spell', 'great', 'cast', 'cradle', 'mirage', 'thorns', 'revive', 'echo', 'held', 'burning', 'burn', 'marked', 'markGone', 'harvestMoon', 'moonGone', 'secondWind'].includes(e.what); } }`;      // (the drawing of the spells itself is tried on the real page: tools/pictures)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
const { A, R, playerView, spellList } = await import(path.join(HGEN, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = {
      creatures: `export const CLOCK = { value: 0 }; export async function make(k, o) { return globalThis.__make(k, o); } export function preload() {}`,
      beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`,
      spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}`,
      threads: `export function makeSnarl(o) { return globalThis.__snarl(o); }`,
      candles: `export function candleGroup() { return globalThis.__candle(); } export function tickCandles() {} export function setLit() {}`,
      entity: `export function buildWraith() { return globalThis.__wraith(); }`,
    };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\/creatures2\/common\/threads\.js$/ }, () => ({ path: 'threads', namespace: ns }));
    b.onResolve({ filter: /candles3d\.js$/ }, () => ({ path: 'candles', namespace: ns }));
    b.onResolve({ filter: /^ea\/entity\.js$/ }, () => ({ path: 'entity', namespace: ns }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(HGEN, 'fight-page-entry.js'), out = path.join(HGEN, 'fight-page.mjs');
fs.writeFileSync(entry, `export { HeartFight } from '${path.join(LAND, 'heart_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport { RING, placeSpots } from '${path.join(LAND, 'heart_layout.js')}';\nexport * as THREE from 'three';`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [fakes, ...plugins()], logLevel: 'warning', loader: { '.json': 'json' } });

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

const { HeartFight, bossChoices, RING, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// the Cold Heart: gnaw.js's parts (coils, spokes, heart, jaws), its cut, its moves (door and cutloose end in 'cutloose')
globalThis.__make = async key => {
  const root = new THREE.Group(), part = () => { const g = new THREE.Group(); root.add(g); return g; }, parts = { coils: part(), spokes: part(), heart: part(), jaws: part() };
  parts.heart.position.set(-3.7, 5, 4.7);
  return { key, root, parts, moves: [], cuts: [], move: 'idle', t: 0, cursed: true,
    play(m) { this.moves.push(m); this.move = m; this.t = 0; }, cut(n) { this.cuts.push(n); parts[n].visible = false; }, setLook(c) { this.cursed = c; if (c === false) for (const k in parts) parts[k].visible = false; },
    update(dt) { this.t += dt; const d = { gnaw: 3.2, constrict: 3.6, door: 6, attack: 1.6, flinch: 0.6, cutloose: 3 }[this.move]; if (d && this.t > d) { const was = this.move; this.move = 'idle'; this.t = 0; if (was === 'door' || was === 'cutloose') { this.setLook(false); return 'cutloose'; } } return null; } };
};
const wraiths = []; globalThis.__wraith = () => { const root = new THREE.Group(); root.add(new THREE.PointLight()); const m = { root, arms: [], stones: [] }; wraiths.push(m); return m; };
globalThis.__snarl = () => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); return { root, body, update() { } }; };
globalThis.__candle = () => new THREE.Group();
// the land: flat ground 10 m up; the keep at (0, 0) with its ring wall (RING.R) and ten towers; far off, the landing
const KEEP = { x: 0, z: 0 }, ROOMY = -16;
function land() {
  const W = { inRoom: false, kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: 900, z: 0, yaw: 0 }, sites: [{ name: 'Hearthstone Keep', x: KEEP.x, z: KEEP.z }],
    h(x, z) { return W.inRoom ? ROOMY : 10; }, wlAt() { return W.inRoom ? ROOMY - 40 : -100; }, wallDist: () => 999 };
  const towers = Array.from({ length: 10 }, (_, k) => { const a = (k * 36 + 18) * Math.PI / 180, r = RING.R - 14; return { k, region: 'tower ' + k, foot: { x: Math.sin(a) * r, z: -Math.cos(a) * r } }; });
  const room = { grp: new THREE.Group(), centre: { x: 0, z: 0 }, foot: { x: 19.8, z: -3.4 }, floorY: ROOMY, r: 21.4, top: ROOMY + 20 };
  return { W, marks: { list: [], P: { towers, stair: { x: 0, z: -17.5 }, hall: { x: 0, z: 0 } }, room } };
}
const witch = (kind, x) => ({ kind, pos: V3(x, 10, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const { W, marks } = land(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { }, rooms = [];
  const P = { scene, world: W, marks, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore,
    get inRoom() { return W.inRoom; },
    async goRoom(down) { rooms.push(down); W.inRoom = down; const f = marks.room.foot; for (const [w, k] of [[io, 0], [kore, 1]]) w.pos.set(down ? f.x - k * 1.4 : marks.P.stair.x + k, W.h(0, 0), down ? f.z : marks.P.stair.z + 2); } };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, land: 'heartisle', told: {}, sites: [], places: [], bosses: {}, coldHeartCut: false, savedWraiths: [], lighting: false, left: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k) => { deeds.push(k); A.gain(st, k); }, ev: (n) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const rite = { open: false, solved: false, lit: Array(10).fill(false), guard: () => true };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite, diving: () => false };
  const beasts = { C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, W, cast, rite, beasts, deeds, said, evs, rooms, io, kore, marks };
}
const clone = o => JSON.parse(JSON.stringify(o));
const K = kits();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tick = (x, f, n = 1) => { for (let i = 0; i < n; i++) { x.P.S.t += 1 / 30; x.P.S.frame++; f.update(1 / 30); } };
// a player at the menu: the virtual play tester's choice, tapped as the page's menu would
async function drive(f, x, tester, limit = 1200) {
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
  for (let i = 0; i < 400 && f.open; i++) await sleep(2);
  return { frames, taps };
}
const checks = [], ok = (what, pass, got) => { checks.push({ what, ok: !!pass, got }); console.log((pass ? 'ok   ' : 'FAIL ') + what + (pass ? '' : '  got ' + JSON.stringify(got))); };
const make = async (st, tweak) => { const x = page(st); if (tweak) tweak(x); const f = new HeartFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load(); return { x, f }; };

// ---------------------------------------------------------------- 0. loading: the Cold Heart in the room, the wraiths at the towers
{
  const { x, f } = await make(clone(K.R20.st));
  ok('load: the Cold Heart stands in the room under the keep, gnawing; the witches keep outside its coils', f.heart && x.marks.room.grp.children.includes(f.heart.root) && f.heart.moves[0] === 'gnaw' && x.marks.room.trunkR > 6, { moves: f.heart && f.heart.moves, trunkR: x.marks.room.trunkR });
  ok('load: ten Blight Wraiths, one at each tower\'s foot, none cut loose; the rite asks each tower\'s guard', f.wraiths.length === 10 && f.wraiths.every(w => w.state === 'standing') && !x.rite.guard(0) && !x.rite.guard(9), f.summary().wraiths);
  ok('load: the last gate is not ready before the ten towers are lit', !f.gateReady(), f.gateReady());
}
// ---------------------------------------------------------------- 1. a random pack of snarls, staged near where she walked
{
  const { x, f } = await make(clone(K.R20.st));
  x.io.pos.set(400, 10, 300); x.kore.pos.set(402, 10, 300);
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each round a candle (Home Isle\'s staged snarl)', f.foes.length === 2 && f.foes.every(u => u.snarl && u.thing), f.foes.map(u => u.key));
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const menu = f.core.choices(spellList(R, A, x.G.st, 'io'), 'io');
  ok('snarls: her menu has Run and no great ritual (great rituals only at the Cold Heart)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its deed (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp >= xp0, { deeds: x.deeds });
  ok('snarls: after, she stands where she stood, the world runs again, the snarls are gone (their candles lie where they dropped)', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length <= n0 + 2, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows; saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. a tower's Blight Wraith: met at its foot, cut loose, the tower can be lit
{
  const { x, f } = await make(clone(K.R20.st));
  const t = x.marks.P.towers[3]; x.io.pos.set(t.foot.x + 130, 10, t.foot.z); tick(x, f, 3);
  ok('wraith: not built while she is far away (110 m)', !f.wraiths[3].m, f.wraiths[3]);
  x.io.pos.set(t.foot.x + 30, 10, t.foot.z); x.io.speed = 0; tick(x, f, 3);
  ok('wraith: built and seen at 30 m (its light taken out); "A Blight Wraith stands at the tower\'s foot"', f.wraiths[3].m && f.wraiths[3].m.root.children.every(o => !o.isLight) && x.said.some(s => /Blight Wraith stands/.test(s)), x.said.slice(-2));
  x.io.pos.set(t.foot.x + 10, 10, t.foot.z); tick(x, f, 2); await sleep(30);
  ok('wraith: within 14 m its staged fight starts, at the tower (one wraith, threads)', f.open && f.kind === 'wraith' && f.foes.length === 1 && f.foes[0].key === 'wraithHeart' && f.wr.k === 3, f.summary());
  const menu = f.core.choices(spellList(R, A, x.G.st, 'io'), 'io');
  ok('wraith: no Run on her menu (a tower\'s guard, as Home Isle\'s wraith)', !menu.some(m => m.id === 'run'), menu.map(m => m.id));
  ok('wraith: the witches stand on the stage facing the tower\'s foot, the wraith at the foot', f.foes[0].pos.distanceTo(V3(t.foot.x, 10, t.foot.z)) < 0.01 && x.io.pos.distanceTo(V3(t.foot.x, 10, t.foot.z)) < 20, { io: x.io.pos, foe: f.foes[0].pos });
  await drive(f, x, 'careful');
  ok('wraith: won by the careful player', f.result === 'won', f.result);
  ok('wraith: cut loose for good: its tower can be lit now (rite.guard), the others still guarded; it gave cutEntity; saved', x.rite.guard(3) && !x.rite.guard(4) && f.wraiths[3].state === 'cut' && x.deeds.includes('cutEntity') && x.G.saves >= 1 && f.wraithsCut().join() === '3', { cut: f.wraithsCut(), deeds: x.deeds });
  x.io.pos.set(t.foot.x + 5, 10, t.foot.z); tick(x, f, 3); await sleep(10);
  ok('wraith: walking back to its foot starts nothing', !f.open, f.summary().kind);
}
// ---------------------------------------------------------------- 3. a wraith fight lost: they wake (the animals' wake), the wraith waits
{
  const { x, f } = await make(clone(K.A20.st));
  const t = x.marks.P.towers[5]; x.io.pos.set(t.foot.x + 8, 10, t.foot.z); tick(x, f, 3); await sleep(30);
  ok('wraith (lost): the fight starts', f.open && f.kind === 'wraith', f.summary().kind);
  await drive(f, x, 'careless');
  ok('wraith (lost): the careless player loses (or the fight ends)', ['lost', 'won'].includes(f.result), f.result);
  if (f.result === 'lost') {
    ok('wraith (lost): they wake (beasts.wake), the tower is still guarded, the wraith waits', x.beasts.woke === 1 && !x.rite.guard(5) && f.wraiths[5].state === 'spent' && x.evs.includes('wraithLost'), { woke: x.beasts.woke, state: f.wraiths[5].state });
    x.io.pos.set(t.foot.x + 8, 10, t.foot.z); tick(x, f, 3); await sleep(10);
    ok('wraith (lost): coming straight back starts nothing', !f.open, f.summary().kind);
    x.io.pos.set(t.foot.x + 60, 10, t.foot.z); tick(x, f, 2); x.io.pos.set(t.foot.x + 8, 10, t.foot.z); tick(x, f, 3); await sleep(30);
    ok('wraith (lost): after going away and coming back it rises again', f.open && f.kind === 'wraith', f.summary().kind);
    await drive(f, x, 'cards');
  }
}
// ---------------------------------------------------------------- 4. the room before the rite: the Cold Heart gnaws, no fight
{
  const { x, f } = await make(clone(K.R20.st));
  await x.P.goRoom(true); tick(x, f, 10); await sleep(10);
  ok('room before the rite: the Cold Heart gnaws, and a line says to light the ten towers first; no fight', !f.open && x.said.some(s => /Light the ten towers first/.test(s)) && !f.gateReady(), x.said.slice(-1));
  x.io.pos.set(0.5, ROOMY, 0.5); f.E.calm = 0; f.rateK = 1e4; x.io.speed = 5; tick(x, f, 30);
  ok('room: never a random fight in the room', !f.open, f.summary().E);
}
// ---------------------------------------------------------------- 5. the last gate: "How hard?", Not yet, then Medium, the final fight, the end
{
  const { x, f } = await make(clone(K.B20.st), x => { x.rite.solved = true; x.rite.lit = Array(10).fill(true); });
  ok('gate: the ten towers lit: their wraiths count as cut, the last gate is ready', f.wraithsCut().length === 10 && f.gateReady(), { cut: f.wraithsCut(), ready: f.gateReady() });
  let p = f.meetGate(); await sleep(5);
  const card = document.getElementById('bossPick');
  ok('gate: the picker offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap)', f.picking && card && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 200));
  press('Escape'); await p;
  ok('gate: Not yet: they stay in the great hall, no fight', !f.picking && !f.open && !x.W.inRoom && x.rooms.length === 0, { rooms: x.rooms });
  p = f.meetGate(); await sleep(5); press('2'); await p; await sleep(10);
  ok('gate: Medium chosen: down the stair, the final fight opens round the root, the Cold Heart its one foe, no Run, a great ritual on the menu', f.open && x.W.inRoom && x.rooms[0] === true && f.gate && f.gate.setting === 'medium' && f.foes.length === 1 && f.foes[0].key === 'coldHeart' && !f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.kind === 'great'), f.summary());
  ok('gate: the witches stand on the room\'s floor, outside the coils, inside the wall, facing the root', Math.abs(x.io.pos.y - ROOMY) < 0.01 && Math.hypot(x.io.pos.x, x.io.pos.z) > 8 && Math.hypot(x.io.pos.x, x.io.pos.z) < 21, { io: x.io.pos });
  ok('gate: its first part is the coils (Blade)', f.core.part(f.foes[0]).id === 'coils', f.core.part(f.foes[0]));
  await drive(f, x, 'careful', 2400);
  const parts = f.events.filter(e => e.what === 'part').map(e => e.next);
  ok('gate: won by the careful player on Medium', f.result === 'won', { result: f.result, parts });
  if (f.result === 'won') {
    ok('gate won: the three parts were cut in order (coils, then spokes, then heart), each drawn cut on the model', JSON.stringify(parts) === '["spokes","heart"]' && f.heart.cuts.join() === 'coils,spokes', { parts, cuts: f.heart.cuts });
    ok('gate won: the lore\'s end played: "Kore cuts the last thread", the door, Kore steps through and walks back out laughing, the root blazes gold', f.heart.moves.includes('door') && f.events.filter(e => e.what === 'endLine').map(e => e.line).join('|') === 'Kore cuts the last thread.|The Cold Heart pulls itself through a door of threads.|Kore steps through after it, and shuts the door from the far side.|Kore walks back out, laughing.|The root\'s fire blazes up gold.' && f.heart.cursed === false && x.evs.includes('theEnd'), { moves: f.heart.moves, cursed: f.heart.cursed });
    ok('gate won: the Cold Heart cut loose and saved (G.coldHeartCut, Medium kept for the journey), 5 times cutEntity', x.G.coldHeartCut === true && x.G.bosses.coldHeart === 'medium' && x.G.saves >= 1 && x.deeds.filter(d => d === 'cutEntity').length === 5, { cut: x.G.coldHeartCut, bosses: x.G.bosses, deeds: x.deeds.filter(d => d === 'cutEntity').length });
    ok('gate won: back where they stood when the fight began (in the room); the gate is not offered again', x.W.inRoom && !f.gateReady() && !f.open, { inRoom: x.W.inRoom, ready: f.gateReady() });
  }
  checks.push({ what: 'gate: the careful player at B20 on Medium', ok: true, got: { result: f.result, parts, turns: f.events.filter(e => e.what === 'act').length } });
}
// ---------------------------------------------------------------- 6. the last gate lost (Crazy, careless): they wake in the great hall
{
  const { x, f } = await make(clone(K.A20.st), x => { x.rite.solved = true; x.rite.lit = Array(10).fill(true); });
  const p = f.meetGate(); await sleep(5); press('4'); await p; await sleep(10);
  ok('gate (Crazy): opened on Crazy', f.open && f.gate.setting === 'crazy', f.summary().gate);
  await drive(f, x, 'careless', 2400);
  ok('gate (Crazy, careless): lost', f.result === 'lost', f.result);
  ok('gate lost: they wake in the great hall (up the stair), light full; the Cold Heart still there; the gate offered again', !x.W.inRoom && x.rooms.join() === 'true,false' && x.io.light === 100 && !x.G.coldHeartCut && f.gateReady() && x.evs.includes('gateLost') && x.said.some(s => /wake in the great hall/.test(s)), { rooms: x.rooms, light: x.io.light, ready: f.gateReady() });
}
// ---------------------------------------------------------------- 7. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const { x, f } = await make(clone(K.B20.st), x => { x.G.beatenEarlier = () => ['hard']; x.rite.solved = true; });
  const p = f.meetGate(); await sleep(5); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await p; void x;
}
// ---------------------------------------------------------------- 8. random encounters: where, and never after the greatest altar is lit
{
  const { x, f } = await make(clone(K.R20.st));
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 10, 300);
  for (let i = 0; i < 30 && !f.open; i++) tick(x, f); await sleep(20);
  ok('encounter: walking far from the keep and everything, snarls come', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(RING.R - 30, 10, 0); tick(x, f, 30);
  ok('encounter: none inside the ring wall (the towers\' wraiths guard it)', !f.open || f.kind === 'wraith', f.summary().E);
  if (f.open) await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(900, 10, 10); tick(x, f, 30);
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), heartisle: true }; x.io.pos.set(400, 10, 300); f.E.calm = 0; tick(x, f, 30);
  ok('encounter: none once the greatest altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 9. a saved game: wraiths cut and the Cold Heart cut come back as they were
{
  const { x, f } = await make(clone(K.R20.st), x => { x.G.savedWraiths = [1, 2]; x.rite.lit[7] = true; x.G.coldHeartCut = true; });
  ok('saved: towers 1 and 2 (saved) and 7 (lit) have no wraith; the others still do', f.wraithsCut().join() === '1,2,7' && x.rite.guard(1) && x.rite.guard(7) && !x.rite.guard(0), f.wraithsCut());
  ok('saved: with the Cold Heart cut loose, the root burns gold (no curse), and no gate', f.heart.cursed === false && !f.gateReady(), { cursed: f.heart.cursed });
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
