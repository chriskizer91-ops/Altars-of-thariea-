// Mirrormere, step 4 (Dec 14, 2026): a node check of the page's fight code (game/mirrormere/mere_fight.js and mere_stage.js)
// with stand-ins, because no browser here can draw 3D. What is real: the page's fight code, its staging, the rules
// (fight_core.js with Mirrormere's tables, the same bundle the virtual play testers use), the boss picker's rules
// (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake document), the land (a flat shore round a
// round lake with the drowned island in the middle), the creature models (empty groups that remember their moves), the False
// Moon (a small copy of falsemoon.js's states: reflect, rising, fight, cut, gone, and its Pull), the animals (a list) and the
// witches (positions and light). It proves the order of things, the bookkeeping and that nothing throws; it does not prove
// anything about how it looks (the Playwright tests do: tests/mirrormere/fights_page.py, to run where there is a browser).
//   node tests/mirrormere/fight_page_test.mjs        writes tests/mirrormere/results-fight-page-node.json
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
const TMP = '/home/claude/work/mirrormere-4/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = { creatures: `export const CLOCK = { value: 0 }; export async function make(k) { return globalThis.__make(k); } export function preload() {}`,
      moon: `export class FalseMoon {}`, beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`, spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}` };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/mirrormere\/falsemoon\.js$/ }, () => ({ path: 'moon', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(TMP, 'fight-page-entry.js'), out = path.join(TMP, 'fight-page.mjs');
fs.writeFileSync(entry, `export { MereFight } from '${path.join(REPO, 'game', 'mirrormere', 'mere_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { MereFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' float and lure), remembering what it was asked to play
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the False Moon: falsemoon.js's states and its Pull, without drawing
class Moon {
  constructor(o) { Object.assign(this, o); this.pos = V3(o.at.x, o.WL, o.at.z); this.state = 'reflect'; this.t = 0; this.lakePullT = 20; this.root = new THREE.Group(); this.scene.add(this.root); this.glow = { intensity: 0 }; this.pulls = 0; }
  async load() { this.model = await globalThis.__make('falsemoon'); this.root.add(this.model.root); }
  flat() { } dim() { }
  rise() { if (this.state !== 'reflect') return; this.state = 'rising'; this.t = 0; this.model.play('rise'); }
  cutLoose() { this.state = 'cut'; this.t = 0; this.model.play('cutloose'); }
  update(dt, time, ctx) {
    this.t += dt;
    if (this.state === 'reflect') { this.lakePullT -= dt; if (this.lakePullT <= 0) { this.lakePullT = 38 + Math.random() * 14; this.pulls++; if (this.onPull) this.onPull(); } if (this.near && Math.hypot(ctx.player.pos.x - this.near.x, ctx.player.pos.z - this.near.z) < 46 && this.canRise && this.canRise()) this.rise(); return; }
    if (this.state === 'rising') { if (this.t > 3.0) { this.state = 'fight'; this.t = 0; } return; }
    if (this.state === 'cut') { if (this.t > 3.6) this.state = 'gone'; return; }
    if (this.state === 'gone') { if (this.t > 9) this.root.visible = false; return; }
    throw new Error('the page must not run the False Moon\'s own real-time fight (state fight)');
  }
}
// the land: a flat shore (1 m up) round a round lake 150 m across the middle, the drowned island 25 m round, 0.6 m up
const ISLE = { x: 0, z: 0 }, LAKE = 150;
const world = {
  h: (x, z) => { const d = Math.hypot(x, z); return d < 25 ? 0.6 : d < LAKE ? -4 + Math.max(0, d - (LAKE - 10)) * 0.4 : 1; }, wlAt: () => 0, wallDist: () => 999,
  kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0 }, sites2: { island: { ...ISLE }, stones: { x: -200, z: 0 }, landing: { x: -600, z: 0 } }, dirtyKinds: false,
};
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [] }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, falseMoonCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
  const pulls = [], beasts = { onWater: null, C: { list: [] }, pull: at => pulls.push({ x: Math.round(at.x), z: Math.round(at.z) }), wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, cast, beasts, deeds, said, evs, pulls, io, kore };
}
const clone = o => JSON.parse(JSON.stringify(o));
const K = kits();
const sleep = ms => new Promise(r => setTimeout(r, ms));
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

// ---------------------------------------------------------------- 1. a random pack of snarls, staged on the shore
{
  const x = page(clone(K.L5.st)), f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  const n0 = x.P.scene.children.length, before = x.io.pos.clone();
  const xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on dry ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the float-and-lure model (one shows the float, one the lure)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at level 5)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its XP (cutSnarl each; at level 5 the bar itself waits for the great altar)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp >= xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm)', f.E.calm > 0, f.E.calm);
  ok('snarls: the game is saved after a won fight', x.G.saves >= 1, x.G.saves);
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. an otter's mirrorling, lost on purpose (the runner tries to run, a mirrorling stage cannot be fled? no: only a gate cannot)
{
  const x = page(clone(K.A4.st)), f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  await f.start('mirrorling', { keys: ['mirrorlingOtter'], seed: 5 });
  ok('mirrorling: one otter\'s mirrorling, its model rises', f.foes.length === 1 && f.foes[0].key === 'mirrorlingOtter' && f.foes[0].model.moves.includes('rise'), f.foes.map(u => u.model.moves));
  const C = f.core, menu = C.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('mirrorling: her menu has Run (not a gate) and no great ritual (only at the False Moon)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  await drive(f, x, 'runner');
  ok('mirrorling: the runner ends it (fled, won or lost) and the page closes', !f.open && ['fled', 'won', 'lost'].includes(f.result), f.result);
  if (f.result === 'lost') ok('mirrorling: lost: the animals\' wake (they wake at the nearest camp altar)', x.beasts.woke === 1, x.beasts.woke);
}
// ---------------------------------------------------------------- 3. the False Moon on the lake: its Pull, and a mirrorling where an animal is dragged in
{
  const x = page(clone(K.L5.st)), f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  ok('moon: it lies on the lake 26 m out from the island, away from the stones', f.moon.state === 'reflect' && Math.round(Math.hypot(f.moon.pos.x - ISLE.x, f.moon.pos.z - ISLE.z)) === 26 && f.moon.pos.x > 0, f.summary().moon);
  f.moon.lakePullT = 0.1; for (let i = 0; i < 10; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('moon: it Pulls: the animals are pulled toward it, and the first time Eleven Altars\' line is said', x.pulls.length === 1 && x.said.some(s => /second moon in the lake flares/.test(s)), { pulls: x.pulls, said: x.said });
  ok('moon: the page hooked the animals\' water to the mirrorlings', typeof x.beasts.onWater === 'function', typeof x.beasts.onWater);
  await f.raise({ S: { ground: 'swim' }, x: 140, z: 0, sp: 'otter' });
  ok('risen: an otter dragged in rises as an otter\'s mirrorling in the shallows', f.risen.length === 1 && f.risen[0].key === 'mirrorlingOtter' && f.risen[0].model, f.risen.map(r => r.key));
  x.io.pos.set(f.risen[0].x + 5, 1, f.risen[0].z); x.io.ground = true;
  x.P.S.t += 1 / 30; f.update(1 / 30); await sleep(20);
  ok('risen: walking up to it starts its staged fight', f.open && f.kind === 'mirrorling' && f.foes[0] && f.foes[0].key === 'mirrorlingOtter' && f.risen.length === 0, f.summary());
  await drive(f, x, 'cards');
  for (let i = 0; i < 3; i++) await f.raise({ S: { ground: 'walk' }, x: 140, z: 20, sp: 'heron' });
  ok('risen: never more than two at once (risen.max)', f.risen.length === 2, f.risen.length);
}
// ---------------------------------------------------------------- 4. random encounters: where, and never after the great altar is lit
{
  const x = page(clone(K.L5.st)), f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  await sleep(20);
  ok('encounter: walking on the open shore far from everything, a fight comes (snarls away from the water)', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 1, 10);
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), mirrormere: true }; x.io.pos.set(400, 1, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 5. Gate 1: it rises at level 5 near the island; "How hard?"; Not yet; then Medium, three stages
{
  const st = clone(K.L5best.st), x = page(st), f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  const low = page(clone(K.A4.st)), f4 = new MereFight(low.P, low.G, low.cast, low.beasts, {}, { Moon }); f4.fast = true; await f4.load();
  low.io.pos.set(30, 0.6, 0); for (let i = 0; i < 200; i++) { low.P.S.t += 1 / 30; f4.update(1 / 30); }
  ok('gate: below level 5 the False Moon does not rise', f4.moon.state === 'reflect', f4.moon.state);
  x.io.pos.set(20, 0.6, 0);
  for (let i = 0; i < 150 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: at level 5 within 46 m of the island it rises ("The False Moon rises."), then the picker shows', f.picking && x.said.some(s => /The False Moon rises/.test(s)), { state: f.moon.state, picking: f.picking });
  const card = document.getElementById('bossPick');
  ok('gate: the picker offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap)', card && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 200));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it sinks back into the lake and waits until they have been away', !f.picking && !f.open && f.moon.state === 'reflect' && f.spent, f.summary().moon);
  for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: it does not rise again while they stay', f.moon.state === 'reflect', f.moon.state);
  x.io.pos.set(200, 1, 0); x.P.S.t += 1 / 30; f.update(1 / 30); x.io.pos.set(20, 0.6, 0);
  for (let i = 0; i < 150 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: after going away and coming back, it rises again', f.picking, f.summary().moon);
  press('2'); await sleep(30);
  ok('gate: Medium chosen: the gate opens on the drowned island, the heron\'s mirrorling first, no Run on the menu', f.open && f.gate && f.gate.setting === 'medium' && f.foes[0].key === 'mirrorlingHeron' && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run'), f.summary());
  ok('gate: the witches stand on dry ground on the island, the mirrorling in front of them', x.io.pos.y >= 0.25 && Math.hypot(x.io.pos.x, x.io.pos.z) < 25 && f.foes[0].pos.distanceTo(x.io.pos) < 12, { io: x.io.pos, foe: f.foes[0].pos });
  const seen = [];
  const watch = setInterval(() => { if (f.foes && f.foes[0] && seen[seen.length - 1] !== f.foes[0].key) seen.push(f.foes[0].key); }, 1);
  await drive(f, x, 'careful', 2400);
  clearInterval(watch);
  const gs = f.events.filter(e => e.what === 'gateStage').map(e => e.key);
  ok('gate: its stages come in order (heron\'s mirrorling, otter\'s, the False Moon) as far as the witches got', JSON.stringify(gs) === JSON.stringify(['mirrorlingHeron', 'mirrorlingOtter', 'falseMoon'].slice(0, gs.length)) && gs.length >= 1, gs);
  if (f.result === 'won') {
    ok('gate won: the False Moon is cut loose, falls back into the lake, Medium kept for the journey, saved', x.G.falseMoonCut && x.G.bosses.falseMoon === 'medium' && f.moon.state === 'cut' && x.G.saves >= 1 && x.said.some(s => /only a reflection again/.test(s)), { cut: x.G.falseMoonCut, bosses: x.G.bosses, moon: f.moon.state });
    ok('gate won: the False Moon\'s three parts were cut in order (rim, spokes, heart) and it gave 3 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["spokes","heart"]' && x.deeds.filter(d => d === 'cutEntity').length === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    for (let i = 0; i < 200; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
    ok('gate won: it is gone from the lake, and it never rises again', f.moon.state === 'gone' && !f.picking && !f.open, f.moon.state);
  } else ok('gate lost: it sinks back (a later try is the whole gate again), nothing is kept', !x.G.falseMoonCut && f.moon.state === 'reflect' && f.spent, { result: f.result, moon: f.moon.state });
  checks.push({ what: 'gate: result with the careful player at L5best on Medium', ok: true, got: { result: f.result, stages: gs } });
}
// ---------------------------------------------------------------- 6. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.L5best.st)); x.G.beatenEarlier = () => ['hard']; const f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  f.pickBoss('falseMoon'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 7. a saved game with the False Moon cut: it is not on the lake
{
  const x = page(clone(K.L5best.st)); x.G.falseMoonCut = true; const f = new MereFight(x.P, x.G, x.cast, x.beasts, {}, { Moon }); f.fast = true; await f.load();
  x.io.pos.set(20, 0.6, 0); for (let i = 0; i < 150; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('saved: with the False Moon cut loose it is gone and never rises', f.moon.state === 'gone' && !f.picking && !f.open, f.moon.state);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
