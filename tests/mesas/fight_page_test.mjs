// The Red Mesas, step 4 (Dec 14, 2026): a node check of the page's fight code (game/mesas/mesas_fight.js and mesas_stage.js)
// with stand-ins, because no browser here can draw 3D. Mirrormere's tests/mirrormere/fight_page_test.mjs copied and changed for
// the mesas. What is real: the page's fight code, its staging, the rules (fight_core.js with the Red Mesas' tables, the same
// bundle the virtual play testers use), the boss picker's rules (boss_rules.js) and three.js's maths. What is a stand-in: the
// screen (a tiny fake document), the land (a flat plain, a cliff 30 m high to the west, the temple mesa 40 m up to the east
// with the Third Sun's spot and the great altar on it), the creature models (empty groups that remember their moves and
// looks), the animals (a list) and the witches (positions and light). It proves the order of things, the bookkeeping and
// that nothing throws; it does not prove anything about how it looks (tests/mesas/fights_page.py does, in a browser).
//   node tests/mesas/fight_page_test.mjs        writes tests/mesas/results-fight-page-node.json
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
const TMP = '/home/claude/work/mesas/gen';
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
fs.writeFileSync(entry, `export { MesasFight } from '${path.join(REPO, 'game', 'mesas', 'mesas_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { MesasFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' pot and jar), remembering what it was asked to play and its
// look (cursed or not)
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], looks: [], play(k) { this.moves.push(k); }, update() { }, setLook(c) { this.looks.push(c); this.cursed = c; }, info: { tris: 100 } }; made.push(m); return m; };
// the land: a flat plain (0 m); west of x = -300 a cliff top 30 m up; the temple mesa 40 m up, 120 m round (800, 0), the Third
// Sun's spot in its middle and the great altar 70 m east of it
const SUN = { x: 800, z: 0, y: 40 }, ALTAR = { x: 870, z: 0, y: 40 };
const world = {
  h: (x, z) => Math.hypot(x - SUN.x, z - SUN.z) < 120 ? 40 : x < -300 ? 30 : 0, wlAt: () => -50, wallDist: () => 999,
  kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -900, z: 600 }, dirtyKinds: false,
};
const witch = (kind, x) => ({ kind, pos: V3(x, 0, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [] }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, L: { thirdSun: { ...SUN }, altar: { ...ALTAR } }, told: {}, sites: [], bosses: {}, thirdSunCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false } };
  const pulls = [], beasts = { C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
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

const NEW = x => { const f = new MesasFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; return f; };
const tick = (f, x, n) => { for (let i = 0; i < n; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); } };
// ---------------------------------------------------------------- 1. a random pack of snarls, staged on the plain
{
  const x = page(clone(K.L17.st)), f = NEW(x); await f.load();
  const n0 = x.P.scene.children.length, before = x.io.pos.clone();
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the pot-and-jar model (one shows the pot, one the jar)', f.foes.length === 2 && f.foes.every(u => u.key === 'snarlMesa' && u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at level 17)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its deed (cutSnarl each), with the catalog\'s words (the pot drops and rolls, a pale moth rises)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && f.events.some(e => e.what === 'cut'), { deeds: x.deeds });
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm)', f.E.calm > 0, f.E.calm);
  ok('snarls: the game is saved after a won fight', x.G.saves >= 1, x.G.saves);
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. a mirror husk with a snarl, and the runner
{
  const x = page(clone(K.A16.st)), f = NEW(x); await f.load();
  await f.start('husk', { keys: ['mirrorHusk', 'snarlMesa'], seed: 5 });
  ok('husk: a mirror husk and a snarl on the stage, the husk\'s lesson line said once', f.foes.length === 2 && f.foes[0].key === 'mirrorHusk' && f.foes[1].key === 'snarlMesa' && x.G.told.husk === 1, f.foes.map(u => u.key));
  const C = f.core, menu = C.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('husk: her menu has Run (not a gate) and no great ritual (only at the Third Sun)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  await drive(f, x, 'runner');
  ok('husk: the runner ends it (fled, won or lost) and the page closes', !f.open && ['fled', 'won', 'lost'].includes(f.result), f.result);
  if (f.result === 'lost') ok('husk: lost: the animals\' wake (they wake at the nearest camp altar)', x.beasts.woke === 1, x.beasts.woke);
  const y = page(clone(K.L17.st)), g = NEW(y); await g.load();
  await g.start('husk', { keys: ['mirrorHusk'], seed: 9 });
  const r = await drive(g, y, 'careful');
  ok('husk: the careful player at level 17 cuts a mirror husk loose (its legs frayed, then cut: it topples, the mirrors fall, only bronze)', g.result === 'won' && y.deeds.length >= 1 && g.events.some(e => e.what === 'cut'), { result: g.result, deeds: y.deeds });
  checks.push({ what: 'husk: frames and taps (careful, L17)', ok: true, got: r });
}
// ---------------------------------------------------------------- 3. random encounters: where, which kind, and never after the great altar is lit
{
  const x = page(clone(K.L17.st)), f = NEW(x); await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(0, 0, 300);
  ok('encounter: on the open plain no cliff is near (so no mirror husk there)', !f.nearCliff(x.io), true);
  tick(f, x, 30); await sleep(20);
  ok('encounter: walking on the open plain far from everything, a fight comes (snarls)', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  x.io.pos.set(-295, 0, 300);
  ok('encounter: at the foot of the cliff a cliff is near', f.nearCliff(x.io), true);
  let husks = 0, snarls = 0; const rnd = Math.random; let s = 3; Math.random = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
  for (let i = 0; i < 400; i++) { const k = f.pickKind(x.io); if (k === 'husk') husks++; else snarls++; }
  Math.random = rnd;
  ok('encounter: near a cliff about 4 in 10 fights are a mirror husk (encounter.huskShare 0.4)', husks > 120 && husks < 200, { husks, snarls });
  f.E.calm = 0; x.io.pos.set(-900, 0, 610); tick(f, x, 30);
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  f.E.calm = 0; x.io.pos.set(SUN.x - 40, 40, 0); tick(f, x, 30);
  ok('encounter: none near the Third Sun\'s spot (notNear.thirdSun)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), mesas: true }; x.io.pos.set(0, 0, 300); f.E.calm = 0; tick(f, x, 30);
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. the gate: it comes down at level 17 near its spot; "How hard?"; Not yet; then Medium
{
  const st = clone(K.L17best.st), x = page(st), f = NEW(x); await f.load();
  ok('sun: made at load over its spot on the temple mesa, hidden until it comes down', f.sun && !f.sun.root.visible && f.sun.state === 'waiting' && Math.round(f.sun.pos.x) === SUN.x && Math.round(f.sun.pos.y) === SUN.y, f.summary().sun);
  const low = page(clone(K.A16.st)), f16 = NEW(low); await f16.load();
  low.io.pos.set(SUN.x - 20, 40, 0); tick(f16, low, 200);
  ok('gate: below level 17 the Third Sun does not come down', f16.sun.state === 'waiting' && !f16.picking, f16.sun.state);
  x.io.pos.set(SUN.x - 60, 40, 0); tick(f, x, 60);
  ok('gate: at level 17, 60 m away (more than 46), it stays up', f.sun.state === 'waiting', f.sun.state);
  x.io.pos.set(SUN.x - 30, 40, 0);
  for (let i = 0; i < 150 && !f.picking; i++) tick(f, x, 1);
  const sm = made.find(m => m === f.sun.model);
  ok('gate: within 46 m it comes down on its threads (its model\'s rise, the line said), then the picker shows', f.picking && sm.moves.includes('rise') && x.said.some(s => /comes down on its threads/.test(s)), { state: f.sun.state, picking: f.picking, moves: sm.moves });
  const card = document.getElementById('bossPick');
  ok('gate: the picker names the Third Sun and offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap)', card && /The Third Sun/.test(card.innerHTML) && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 240));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it goes back up out of sight and waits until they have been away', !f.picking && !f.open && f.sun.state === 'waiting' && !f.sun.root.visible && f.spent, f.summary().sun);
  tick(f, x, 60);
  ok('gate: it does not come down again while they stay', f.sun.state === 'waiting', f.sun.state);
  x.io.pos.set(SUN.x - 200, 0, 0); tick(f, x, 1); x.io.pos.set(SUN.x - 30, 40, 0);
  for (let i = 0; i < 150 && !f.picking; i++) tick(f, x, 1);
  ok('gate: after going away and coming back, it comes down again', f.picking, f.summary().sun);
  press('2'); await sleep(30);
  ok('gate: Medium chosen: the gate opens with the Third Sun alone, no Run on the menu, a great ritual on it', f.open && f.gate && f.gate.setting === 'medium' && f.foes.length === 1 && f.foes[0].key === 'thirdSun' && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run'), f.summary());
  ok('gate: the witches stand on the temple mesa 16 m from its spot, between it and the great altar, facing it', Math.abs(x.io.pos.y - 40) < 0.5 && x.io.pos.x > SUN.x && Math.hypot(x.io.pos.x - SUN.x, x.io.pos.z) < 22 && Math.abs(Math.hypot(f.stage.c0.x - SUN.x, f.stage.c0.z - SUN.z) - 16) < 0.5, { io: x.io.pos, c0: f.stage.c0 });
  ok('gate: its target is 9.5 m up (the disc on its rig)', Math.abs(f.foes[0].target.point().y - (SUN.y + 9.5)) < 0.01, f.foes[0].target.point());
  await drive(f, x, 'careful', 2400);
  ok('gate: the Third Sun gnawed the light at least once (every fifth turn: both bars emptied), and its gnaw played', f.events.some(e => e.what === 'pull') && sm.moves.includes('gnaw'), sm.moves.filter(m => m === 'gnaw').length);
  if (f.result === 'won') {
    ok('gate won: the Third Sun is cut loose, falls on the mesa and lies there tarnished, Medium kept for the journey, saved', x.G.thirdSunCut && x.G.bosses.thirdSun === 'medium' && f.sun.state === 'gone' && f.sun.root.visible && sm.moves[sm.moves.length - 1] === 'cutloose' && x.G.saves >= 1 && x.said.some(s => /true third sun still shines/.test(s)), { cut: x.G.thirdSunCut, bosses: x.G.bosses, sun: f.summary().sun });
    ok('gate won: its three parts were cut in order (threads, wrap, disc) and it gave cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["wrap","disc"]' && x.deeds.filter(d => d === 'cutEntity').length >= 1, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    x.io.pos.set(SUN.x - 200, 0, 0); tick(f, x, 1); x.io.pos.set(SUN.x - 30, 40, 0); tick(f, x, 200);
    ok('gate won: it never comes down again', f.sun.state === 'gone' && !f.picking && !f.open, f.sun.state);
  } else ok('gate lost: it goes back up (a later try is the whole fight again), nothing is kept', !x.G.thirdSunCut && f.sun.state === 'waiting' && f.spent, { result: f.result, sun: f.sun.state });
  checks.push({ what: 'gate: result with the careful player at L17best on Medium', ok: true, got: { result: f.result, turns: f.events.filter(e => e.what === 'act').length } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.L17best.st)); x.G.beatenEarlier = () => ['hard']; const f = NEW(x); await f.load();
  f.pickBoss('thirdSun'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 6. a saved game with the Third Sun cut: it lies on the mesa
{
  const x = page(clone(K.L17best.st)); x.G.thirdSunCut = true; const f = NEW(x); await f.load();
  x.io.pos.set(SUN.x - 20, 40, 0); tick(f, x, 150);
  ok('saved: with the Third Sun cut loose it lies on the mesa (its uncursed look) and never comes down', f.sun.state === 'gone' && f.sun.root.visible && f.sun.model.cursed === false && !f.picking && !f.open, f.summary().sun);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
