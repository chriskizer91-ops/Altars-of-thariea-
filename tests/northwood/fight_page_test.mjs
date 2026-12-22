// Northwood, step 4 (Dec 14, 2026): a node check of the page's fight code (game/northwood/north_fight.js and north_stage.js)
// with stand-ins (Mirrormere's tests/mirrormere/fight_page_test.mjs, made Northwood's). What is real: the page's fight
// code, its staging, the rules (fight_core.js with Northwood's tables, the same bundle the virtual play testers use), the
// boss picker's rules (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake document), the land
// (flat ground, the great altar at the middle, the Bare Crown's spot 11 m in front of it), the creature models (empty groups
// that remember their moves), the animals (a list) and the witches (positions and light). It proves the order of things,
// the bookkeeping and that nothing throws; how it looks is tests/northwood/fights_page.py's (a real browser, under the lock).
//   node tests/northwood/fight_page_test.mjs        writes tests/northwood/results-fight-page-node.json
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
const TMP = '/home/claude/work/northwood/gen';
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
fs.writeFileSync(entry, `export { NorthFight } from '${path.join(REPO, 'game', 'northwood', 'north_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { NorthFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' antler and bone), remembering what it was asked to play
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the land: flat ground 1 m up; the great altar at the middle, facing +z; the Bare Crown's spot 11 m in front of it
const ALTAR = { x: 0, z: 0 }, CROWN = { x: 0, z: 11 };
const world = { h: () => 1, wlAt: () => -50, wallDist: () => 999, kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0 }, dirtyKinds: false };
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [] }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [{ kind: 'great', x: ALTAR.x, z: ALTAR.z }], L: { crown: { ...CROWN }, great: { ...ALTAR }, perch: { x: 7, z: 2 } }, bosses: {}, bareCrownCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false } };
  const beasts = { C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, cast, beasts, deeds, said, evs, io, kore };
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

// ---------------------------------------------------------------- 1. a random pack of snarls
{
  const x = page(clone(K.N10.st)), f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on good ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the antler-and-bone model (one shows the antler, one the bone)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.key === 'snarls_north' && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: lantern and spark lit on the stage (two lights)', f.lamps && f.lamps.length === 2 && f.lamps.every(l => l.visible && l.intensity > 0), f.lamps && f.lamps.map(l => l.intensity));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at N10)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its XP (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp >= xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene, the lights are out', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0 + 2 && f.lamps.every(l => !l.visible), { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm)', f.E.calm > 0, f.E.calm);
  ok('snarls: the game is saved after a won fight', x.G.saves >= 1, x.G.saves);
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. one snarl: Run is on the menu, no great ritual
{
  const x = page(clone(K.A10.st)), f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  await f.start('snarls', { pack: 1, seed: 5 });
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('snarl: her menu has Run (not a gate) and no great ritual (only at the Bare Crown)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  await drive(f, x, 'runner');
  ok('snarl: the runner ends it (fled, won or lost) and the page closes', !f.open && ['fled', 'won', 'lost'].includes(f.result), f.result);
}
// ---------------------------------------------------------------- 3. random encounters: where, and never after the great altar is lit
{
  const x = page(clone(K.N10.st)), f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  await sleep(20);
  ok('encounter: walking in the wood far from everything, a fight comes (snarls)', f.open && f.kind === 'snarls' && f.foes.every(u => u.key === 'snarlNorth'), f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 1, 10);
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none at the start (notNear.start)', !f.open, f.summary().E);
  f.spent = true; x.io.pos.set(0, 1, 45); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none near the Bare Crown\'s spot (its gate is met there)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), northwood: true }; x.io.pos.set(400, 1, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. Gate 2: the Bare Crown glimpsed; at level 10 near it, "How hard?"; Not yet; then Medium, three fights
{
  const st = clone(K.N10.st), x = page(st), f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  ok('crown: its model stands at its spot, 11 m in front of the great altar', f.crown && Math.round(Math.hypot(f.crown.hold.position.x - ALTAR.x, f.crown.hold.position.z - ALTAR.z)) === 11 && f.crown.model.key === 'barecrown', f.summary().crown);
  const low = page(clone(K.N10.st)); low.G.st.level = 9; const f9 = new NorthFight(low.P, low.G, low.cast, low.beasts, {}); f9.fast = true; await f9.load();
  low.io.pos.set(0, 1, 18); for (let i = 0; i < 200; i++) { low.P.S.t += 1 / 30; f9.update(1 / 30); }
  ok('gate: below level 10 it only watches and fades (its line once), no picker', !f9.picking && !f9.open && low.said.some(s => /level 10/.test(s)), { said: low.said });
  x.io.pos.set(0, 1, 70); for (let i = 0; i < 300; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('crown: from 70 m it is glimpsed, and fades into the dark now and then (its idle and fade moves)', x.said.some(s => /crown of antlers/.test(s)) && f.crown.model.moves.includes('fade') && f.crown.model.moves.includes('idle') && !f.picking, { said: x.said, moves: f.crown.model.moves.slice(0, 6) });
  x.io.pos.set(0, 1, 30); for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: at 19 m it still only watches (it comes within 12 m)', !f.picking && !f.open, f.summary().crown);
  x.io.pos.set(7, 1, 2); for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: at the owl\'s perch (11.4 m from it) it does not come: the Owl\'s Rite can be done first', !f.picking && !f.open, f.summary().crown);
  x.io.pos.set(0, 1, 20);
  for (let i = 0; i < 150 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: at level 10 within 12 m it comes out of the dark, then the picker shows', f.picking && x.said.some(s => /comes out of the dark/.test(s)), { picking: f.picking, said: x.said.slice(-2) });
  const card = document.getElementById('bossPick');
  ok('gate: the picker offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap), names the Bare Crown', card && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML) && /Bare Crown/.test(card.innerHTML), card && card.innerHTML.slice(0, 200));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it fades back into the dark and waits until they have been away', !f.picking && !f.open && f.spent, f.summary().crown);
  for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: it does not come again while they stay', !f.picking && !f.open, f.summary().crown);
  x.io.pos.set(0, 1, 200); x.P.S.t += 1 / 30; f.update(1 / 30); x.io.pos.set(0, 1, 20);
  for (let i = 0; i < 150 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: after going away and coming back, it comes again', f.picking, f.summary().crown);
  press('2'); await sleep(30);
  ok('gate: Medium chosen: the gate opens, the pine wolf pack first (three at once), no Run on the menu', f.open && f.gate && f.gate.setting === 'medium' && f.foes.length === 3 && f.foes.every(u => u.key === 'pineWolf') && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run'), f.summary());
  ok('gate: the witches stand further out from the altar than the Crown\'s spot, facing the altar; the wolves between', Math.hypot(x.io.pos.x, x.io.pos.z) > 11 && f.foes.every(u => Math.hypot(u.pos.x, u.pos.z) < Math.hypot(x.io.pos.x, x.io.pos.z)), { io: x.io.pos, foes: f.foes.map(u => u.pos) });
  ok('gate: while the wolves and the lynx come, the Crown is out of sight (it watches from the dark)', !f.crown.hold.visible, f.crown.hold.visible);
  ok('gate: the line over the stage says Gate 2, fight 1 of 3, Medium', /Gate 2 · fight 1 of 3 · Medium/.test(f.el.gate.textContent), f.el.gate.textContent);
  await drive(f, x, 'careful', 2400);
  const gs = f.events.filter(e => e.what === 'gateStage').map(e => e.key);
  ok('gate: its fights come in order (the pine wolves, the lynx, the Bare Crown) as far as the witches got', JSON.stringify(gs) === JSON.stringify(['pineWolf', 'lynx', 'bareCrown'].slice(0, gs.length)) && gs.length >= 1, gs);
  if (gs.length === 3) ok('gate: the Bare Crown fades into the dark every 4th of its turns (N10: no Owl\'s Eye, so its hits glance)', f.events.some(e => e.what === 'fade' && !e.seen), f.events.filter(e => /fade/.test(e.what)).length);
  if (f.result === 'won') {
    ok('gate won: the Bare Crown is cut loose, Medium kept for the journey, the Crown gone from its spot, saved, the bangle line said', x.G.bareCrownCut && x.G.bosses.bareCrown === 'medium' && f.crown.gone && !f.crown.hold.visible && x.G.saves >= 1 && x.said.some(s => /Antler Bangle/.test(s)), { cut: x.G.bareCrownCut, bosses: x.G.bosses });
    ok('gate won: its three parts cut in order (legs, knot, crown) and it gave 3 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["knot","heart"]' && x.deeds.filter(d => d === 'cutEntity').length === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    ok('gate won: the wolves and the lynx were calmed, not killed (calmBeast: 3 wolves + the lynx twice)', x.deeds.filter(d => d === 'calmBeast').length === 5 && made.filter(m => m.key === 'pinewolf' || m.key === 'lynx').some(m => m.moves.includes('calmed')), x.deeds.filter(d => d === 'calmBeast').length);
    for (let i = 0; i < 200; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
    ok('gate won: it never comes again', !f.picking && !f.open, f.summary().crown);
  } else ok('gate lost: it fades back (a later try is the whole gate again), nothing is kept', !x.G.bareCrownCut && f.spent, { result: f.result });
  checks.push({ what: 'gate: result with the careful player at N10 on Medium', ok: true, got: { result: f.result, stages: gs } });
}
// ---------------------------------------------------------------- 5. with Owl's Eye hers (the Owl's Rite done) the Crown's fading is seen through
{
  const st = clone(K.N10best.st), x = page(st), f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  ok('owl: the page sees Owl\'s Eye learned at N10best', f.owlsEye(), f.owlsEye());
  await f.start('gate', { setting: 'easy' });
  await drive(f, x, 'careful', 2400);
  const fades = f.events.filter(e => e.what === 'fade');
  ok('owl: the Crown still fades, but every fade is seen (no glancing hits from the dark)', f.result !== 'won' || (fades.length > 0 && fades.every(e => e.seen)), { result: f.result, fades: fades.length, seen: fades.filter(e => e.seen).length });
}
// ---------------------------------------------------------------- 6. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.N10best.st)); x.G.beatenEarlier = () => ['hard']; const f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.pickBoss('bareCrown'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 7. a saved game with the Bare Crown cut: it is not at its spot
{
  const x = page(clone(K.N10best.st)); x.G.bareCrownCut = true; const f = new NorthFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  x.io.pos.set(0, 1, 30); for (let i = 0; i < 150; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('saved: with the Bare Crown cut loose it is gone and never comes', f.crown.gone && !f.crown.hold.visible && !f.picking && !f.open, f.summary().crown);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
