// Frostcrown Peaks, step 4 (Dec 14, 2026): a node check of the page's fight code (game/frostcrown/frost_fight.js and
// frost_stage.js) with stand-ins, because no browser here draws 3D quickly enough to play a hundred turns. Mirrormere's
// tests/mirrormere/fight_page_test.mjs is the pattern. What is real: the page's fight code, its staging, the rules
// (frost_fight_core.js with Frostcrown's tables, the same bundle the virtual play testers use), the boss picker's rules
// (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake document), the land (flat snow, the ice
// town's middle at 0,0, one crevasse bridge 300 m east, the landing 600 m west), the creature models (empty groups that
// remember their moves), the animals (a list), the whiteout (a number) and the witches (positions and light). It proves the
// order of things, the bookkeeping and that nothing throws; how it looks is tests/frostcrown/fights_page.py's (the browser).
//   node tests/frostcrown/fight_page_test.mjs        writes tests/frostcrown/results-fight-page-node.json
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
const TMP = '/home/claude/work/frostcrown/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));
const { frostRulesPlugin } = await import(path.join(REPO, 'tools', 'frostcrown', 'rules_plugin.mjs'));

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
fs.writeFileSync(entry, `export { FrostFight } from '${path.join(REPO, 'game', 'frostcrown', 'frost_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], plugins: [fakes, ...frostRulesPlugin(EA)], logLevel: 'warning', loader: { '.json': 'json' } });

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

const { FrostFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' icicles and bell), remembering what it was asked to play
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the land: flat snow 10 m up; the ice town's middle at 0,0 (the Orrery 40 m over it), a crevasse bridge 300 m east, the landing 600 m west
const TOWN = { x: 0, z: 0 }, BRIDGE = { x: 300, z: 0 };
const world = {
  h: () => 10, wlAt: () => -50, wallDist: () => 999, edgeD: () => 0.2,
  kinds: { crevasse: { items: [[BRIDGE.x, 10, BRIDGE.z, 0, 1]] } }, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0, yaw: 0 }, dirtyKinds: false,
  P: { town: { ...TOWN, h: 10 }, orrery: { x: 0, y: 50, z: 0 }, landing: { x: -600, z: 0 } },
};
const witch = (kind, x) => ({ kind, pos: V3(x, 10, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [], bridge: { ...BRIDGE } }, edge: { capT: null }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, rimeOrreryBeaten: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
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

// ---------------------------------------------------------------- 1. a random pack of snarls, staged on the snow
{
  const x = page(clone(K.A15.st)), f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  const n0 = x.P.scene.children.length, before = x.io.pos.clone();
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on good ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the icicles-and-bell model (one shows the icicles, one the bell)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.model.body.children.map(g => g.visible)));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the whiteout is held thin while it lasts (15%), the world held (S.hold), the iris closed and opened', x.P.edge.capT === 0.15 && x.P.S.hold === true && f.irisLog.length >= 2, { cap: x.P.edge.capT, iris: f.irisLog });
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player, arriving at level 15)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its XP (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2, x.deeds);
  ok('snarls: after, she stands where she stood, the whiteout as it was, the world runs again, the foes gone from the scene', x.io.pos.distanceTo(before) < 0.01 && x.P.edge.capT === null && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, cap: x.P.edge.capT, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. a rime wraith at the crevasse bridges; Ember-in-Hand in a fight
{
  const x = page(clone(K.F15.st)), f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  x.io.pos.set(BRIDGE.x + 12, 10, BRIDGE.z + 5); const rnd = Math.random; Math.random = () => 0.1;
  const kind = f.pickKind(x.io); x.io.pos.set(400, 10, 300); const far = f.pickKind(x.io); Math.random = rnd;
  ok('wraith: near a crevasse bridge a fight may be a rime wraith (half of them); away from the bridges only snarls', kind === 'wraith' && far === 'snarls', { kind, far });
  await f.start('wraith', { seed: 5 });
  ok('wraith: one rime wraith (the bridges\' own row), its model rises, standing further off than a snarl', f.foes.length === 1 && f.foes[0].key === 'rimeWraithBridge' && f.foes[0].model.moves.includes('rise') && f.foes[0].pos.distanceTo(x.io.pos) > 8, { key: f.foes[0].key, moves: f.foes[0].model.moves, d: f.foes[0].pos.distanceTo(x.io.pos) });
  const menu = f.core.choices(spellList(R, A, f.st(), 'kore'), 'kore'), em = menu.find(m => m.id === 'emberInHand');
  ok('wraith: Ember-in-Hand is on her menu and may be cast at a rime wraith; Toll is not (not in fights); Run is; no great ritual', em && em.ok && !menu.some(m => m.id === 'toll' && m.ok) && menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id + (m.ok ? '' : '(no)')));
  // her first turn: Ember-in-Hand tapped by hand (the careful tester keeps it for the gate), then the careful player plays on
  for (let i = 0; i < 900 && !(f.core.menuFor && !f.core.act); i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  f.pick('emberInHand');
  await drive(f, x, 'careful');
  const evs = f.events.map(e => e.what);
  ok('wraith: it ends (the careful player, everything found), won', f.result === 'won', f.result);
  ok('wraith: Ember-in-Hand tapped held the cold off (its warmth halved the blows that came while it held), the wraith\'s threads cut, it gave cutEntity', evs.includes('ember') && evs.includes('thread') && x.deeds.includes('cutEntity'), { ember: evs.filter(e => e === 'ember' || e === 'warmed').length, threads: evs.filter(e => e === 'thread').length, deeds: x.deeds });
}
// ---------------------------------------------------------------- 3. random encounters: where, and never after the great altar is lit
{
  const x = page(clone(K.A15.st)), f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 10, 300);
  for (let i = 0; i < 30 && !f.open; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  await sleep(20);
  ok('encounter: walking on the open snow far from everything, a fight comes (snarls, away from the bridges)', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 10, 10);
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  x.io.pos.set(30, 10, 20); for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none on the gate\'s own ground (within 70 m of the ice town\'s middle) while the Orrery turns', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), frostcrown: true }; x.io.pos.set(400, 10, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. Gate 3: the Orrery comes down at level 15 with Ember-in-Hand; "How hard?"; Not yet; then Easy, three stages
{
  const low = page(clone(K.A15.st)), fa = new FrostFight(low.P, low.G, low.cast, low.beasts, {}); fa.fast = true; await fa.load();
  ok('gate: the Rime Orrery turns 40 m over the ice town', fa.orrery && fa.orreryState === 'up' && Math.round(fa.orrery.root.position.y) >= 49 && Math.hypot(fa.orrery.root.position.x, fa.orrery.root.position.z) < 1, fa.summary().orrery);
  low.io.pos.set(30, 10, 0); for (let i = 0; i < 200; i++) { low.P.S.t += 1 / 30; fa.update(1 / 30); }
  ok('gate: arriving (level 15, no Ember-in-Hand yet) it does not come down; it says why, once (the rite first)', !fa.picking && !fa.open && low.said.filter(s => /must know Ember-in-Hand/.test(s)).length === 1 && fa.notReady() === 'ember', { said: low.said, why: fa.notReady() });
  const st = clone(K.F15.st), x = page(st), f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  x.io.pos.set(-50, 10, 0);
  for (let i = 0; i < 60 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: with the rite done, within 60 m of the town it comes down ("The Rime Orrery comes down out of the whiteout."), then the picker shows', f.picking && x.said.some(s => /comes down out of the whiteout/.test(s)), { picking: f.picking, said: x.said });
  const card = document.getElementById('bossPick');
  ok('gate: the picker names the Rime Orrery and its two rime wraiths, offers Easy, Medium, Hard, Crazy and Not yet, Medium marked', card && /The Rime Orrery · two rime wraiths first/.test(card.innerHTML) && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 240));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it rises back over the town and waits until they have been away', !f.picking && !f.open && f.orreryState === 'up' && f.spent, f.summary().orrery);
  for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: it does not come down again while they stay', !f.picking, f.summary().orrery);
  x.io.pos.set(200, 10, 0); x.P.S.t += 1 / 30; f.update(1 / 30); x.io.pos.set(-50, 10, 0);
  for (let i = 0; i < 60 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: after going away and coming back, it comes down again', f.picking, f.summary().orrery);
  press('1'); await sleep(30);
  ok('gate: Easy chosen: the gate opens in the town, a rime wraith first, no Run on the menu, the whiteout held thin', f.open && f.gate && f.gate.setting === 'easy' && f.foes[0].key === 'rimeWraith' && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run') && x.P.edge.capT === 0.15, f.summary());
  ok('gate: the witches stand 8 m out from the town\'s middle, facing it; the wraith in front of them; the Orrery waits out of sight', Math.abs(Math.hypot(x.io.pos.x, x.io.pos.z) - 8) < 3 && f.foes[0].pos.distanceTo(x.io.pos) < 14 && !f.orrery.root.visible, { io: x.io.pos, foe: f.foes[0].pos, orrery: f.orrery.root.visible });
  await drive(f, x, 'careful', 3000);
  const gs = f.events.filter(e => e.what === 'gateStage').map(e => e.key);
  ok('gate: its stages come in order (a rime wraith, the rime wraith of the crown, the Rime Orrery) as far as the witches got', JSON.stringify(gs) === JSON.stringify(['rimeWraith', 'rimeWraithCrown', 'rimeOrrery'].slice(0, gs.length)) && gs.length >= 1, gs);
  if (f.result === 'won') {
    const cuts = f.events.filter(e => e.what === 'cut');
    ok('gate won: the Rime Orrery is cut loose, falls into the snow, Easy kept for the journey, saved, its line said', x.G.rimeOrreryBeaten && x.G.bosses.rimeOrrery === 'easy' && f.orreryState === 'fallen' && x.G.saves >= 1 && x.said.some(s => /only an orrery/.test(s)), { cut: x.G.rimeOrreryBeaten, bosses: x.G.bosses, state: f.orreryState });
    ok('gate won: the Orrery\'s three parts in order (frozen rings, binding threads, brass sun), 3 times cutEntity for it', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["threads","heart"]' && cuts.length === 3 && cuts[2].times === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), cuts: cuts.map(c => c.times) });
    ok('gate won: Ember-in-Hand was cast in the gate (the rings thaw with it)', f.events.some(e => e.what === 'ember'), f.events.filter(e => e.what === 'ember').length);
    const fr = f.events.filter(e => e.what === 'pull').length;
    ok('gate won: when the Orrery Freezes, its own Freeze move plays (every 6th of its turns on Easy)', fr === 0 || f.orrery.moves.includes('freeze'), { freezes: fr, moves: [...new Set(f.orrery.moves)] });
    for (let i = 0; i < 200; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
    ok('gate won: it lies in the snow, never comes down again; the whiteout back as it was', f.orreryState === 'fallen' && !f.picking && !f.open && x.P.edge.capT === null, { state: f.orreryState, cap: x.P.edge.capT });
  } else ok('gate lost: it rises back over the town (a later try is the whole gate again), nothing is kept', !x.G.rimeOrreryBeaten && f.orreryState === 'up' && f.spent, { result: f.result, state: f.orreryState });
  checks.push({ what: 'gate: result with the careful player at F15 on Easy', ok: true, got: { result: f.result, stages: gs } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.F15.st)); x.G.beatenEarlier = () => ['hard']; const f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.pickBoss('rimeOrrery'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 6. a saved game with the Rime Orrery cut loose: it lies in the snow
{
  const x = page(clone(K.F15.st)); x.G.rimeOrreryBeaten = true; const f = new FrostFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  x.io.pos.set(-30, 10, 0); for (let i = 0; i < 150; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('saved: with the Rime Orrery cut loose it lies in the snow in the town and never comes down', f.orreryState === 'fallen' && f.orrery.root.position.y < 11 && !f.picking && !f.open, f.summary().orrery);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
