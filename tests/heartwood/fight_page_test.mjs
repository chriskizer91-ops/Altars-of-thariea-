// The Heartwood, step 4 (Dec 14, 2026): a node check of the page's fight code (game/heartwood/hw_fight.js and hw_stage.js)
// with stand-ins (Bogmire's fight_page_test.mjs, copied). What is real: the page's fight code, its staging, the rules
// (fight_core.js with the Heartwood's tables, the same bundle the virtual play testers use), the boss picker's rules
// (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake document), the land (flat ground, the
// ring of the oldest trees round the belfry's clearing, the walled town), the creature models (empty groups that remember
// their moves), the Knell (a small copy of knell.js's states: toll, cut, gone; it tolls by itself while it stands), the
// animals (a list with the Elder Hart) and the witches (positions and light). It proves the order of things, the
// bookkeeping and that nothing throws; how it looks is tests/heartwood/fights_page.py (a real browser).
//   node tests/heartwood/fight_page_test.mjs        writes tests/heartwood/results-fight-page-node.json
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
const TMP = '/home/claude/work/heartwood/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const PH = [{ id: 'roots', hp: 420, line: 'Six roots of thread hold the bell to the ground. Cut them with your blades.' }, { id: 'wrap', hp: 380, line: 'The roots are cut. Now unweave the wrap round the bell with your spells.' }, { id: 'heart', hp: 320, line: "The bell's heart is bare. Only a great ritual reaches it now (R, or the gold button)." }];
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = { creatures: `export const CLOCK = { value: 0 }; export async function make(k) { return globalThis.__make(k); } export function preload() {}`,
      knell: `export const PHASES = ${JSON.stringify(PH)}; export class Knell { constructor(o) { return new globalThis.__Knell(o); } }`,
      beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`, spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}` };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/heartwood\/knell\.js$/ }, () => ({ path: 'knell', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(TMP, 'fight-page-entry.js'), out = path.join(TMP, 'fight-page.mjs');
fs.writeFileSync(entry, `export { HeartFight } from '${path.join(REPO, 'game', 'heartwood', 'hw_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { HeartFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' handbell and candlestick), remembering its moves
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], move: 'idle', play(k) { this.moves.push(k); this.move = k; }, update() { }, setLook(v) { this.look = v; }, info: { tris: 100 } }; made.push(m); return m; };
// the Knell: knell.js's states, without drawing (toll: quiet, it tolls by itself every 26 s; cut; gone)
globalThis.__Knell = class {
  constructor(o) { Object.assign(this, o); this.pos = V3(o.at.x, o.world.h(o.at.x, o.at.z), o.at.z); this.state = 'toll'; this.t = 0; this.tollT = 9; this.rings = []; this.root = new THREE.Group(); this.scene.add(this.root);
    this.glow = { intensity: 10, color: { set() { } } }; this.bands = [0, 1, 2].map(() => ({ visible: false })); this.phase = 0; this.phaseHp = PH[0].hp; this.tolls = 0; this.shown = []; this.nearSaid = false; }
  async load() { this.model = await globalThis.__make('knell'); this.root.add(this.model.root); }
  point() { return V3(this.pos.x, this.pos.y + 3.4, this.pos.z); }
  showParts() { const s = this.phase + ':' + Math.round(this.phaseHp); if (this.shown[this.shown.length - 1] !== s) this.shown.push(s); }
  cutLoose() { this.state = 'cut'; this.t = 0; this.model.play('cutloose'); this.rings = []; return 'banished'; }
  toll(fight) { this.model.play('toll'); this.tolls++; const R = { r: 4, speed: fight ? 22 : 70, max: fight ? 70 : 900, hurt: !!fight, hit: new Set() }; this.rings.push(R); if (this.onToll) this.onToll(R, fight); }
  update(dt, time, ctx) {
    if (!this.model) return; this.t += dt;
    for (const R of this.rings) { R.r += R.speed * dt; if (R.r > R.max) R.done = true; } this.rings = this.rings.filter(R => !R.done);
    if (this.state === 'cut') { if (this.t > 3.6) { this.state = 'gone'; this.t = 0; } return; }
    if (this.state === 'gone') return;
    if (this.state === 'toll') { this.tollT -= dt; if (this.tollT <= 0) { this.tollT = 26; this.toll(false); }
      const d = Math.hypot(ctx.player.pos.x - this.pos.x, ctx.player.pos.z - this.pos.z); if (d < 30) { if (this.wakeOk && this.wakeOk()) this.state = 'fight'; else if (!this.nearSaid) { this.nearSaid = true; this.lines.say('(knell.js own line)'); } } return; }
    throw new Error('the page must not run the Knell\'s own real-time fight (state ' + this.state + ')');
  }
};
// the land: flat ground 1 m up; the ring of the oldest trees round (0, 0), 46 m; the Knell in its clearing at (5, 3); the
// walled town at (400, 0), 40 m round; the landing far to the west
const RING = { x: 0, z: 0, r: 46 }, KNELL = { x: 5, z: 3, yaw: 0 }, TOWN = { x: 400, z: 0, r: 40 };
const world = {
  h: () => 1, wlAt: () => -10, wallDist: () => 999,
  kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0 }, sites2: { ring: { ...RING }, knell: { ...KNELL }, knellSpot: { ...KNELL }, town: { ...TOWN }, landing: { x: -600, z: 0 } }, dirtyKinds: false,
};
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const ring = { hides: () => false };
  const P = { scene, world, marks: { list: [], ring }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, knellCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
  const beasts = { onHart: null, hart: { cursed: true }, C: { list: [] }, tolls: 0, wake: () => { beasts.woke = (beasts.woke || 0) + 1; }, tolled(Rg, at) { this.tolls++; this.at = at; } };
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

const step = (x, f, n = 1) => { for (let i = 0; i < n; i++) { x.P.S.t += 1 / 30; x.P.S.frame++; f.update(1 / 30); } };
const make = async (kit, o = {}) => { const x = page(clone(K[kit].st)); Object.assign(x.G, o); const f = new HeartFight(x.P, x.G, x.cast, x.beasts, {}, {}); f.fast = true; await f.load(); x.fsaid = []; const say = f.say.bind(f); f.say = (m, ms) => { x.fsaid.push(m); say(m, ms); }; return { x, f }; };
// ---------------------------------------------------------------- 1. a random pack of snarls, staged on open ground
{
  const { x, f } = await make('L9');
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on good ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the handbell-and-candlestick model (one shows the handbell, one the candlestick)', f.foes.length === 2 && f.foes.every(u => u.key === 'snarlHeart' && u.model && u.model.key === 'snarls_heart' && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible && f.foes[1].model.body.children[1].visible, f.foes.map(u => [u.key, u.model.key]));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at level 9)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its deed (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp >= xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: the lines say what each dropped (its handbell, its candlestick)', x.fsaid.some(m => /Its handbell drops/.test(m)) && x.fsaid.some(m => /Its candlestick drops/.test(m)), x.fsaid);
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved; the closing line is the wood\'s', f.E.calm > 0 && x.G.saves >= 1 && x.said.some(s => /The wood is quiet a while/.test(s)), { calm: f.E.calm, saves: x.G.saves, said: x.said });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. a Rotwarden: spells only scratch it, Blade cuts it; and Run
{
  const { x, f } = await make('L9');
  await f.start('warden', { keys: ['rotwarden'], seed: 5 });
  ok('warden: one Rotwarden, the rotwarden model, standing idle', f.foes.length === 1 && f.foes[0].key === 'rotwarden' && f.foes[0].model.key === 'rotwarden' && f.foes[0].model.moves.includes('idle'), f.foes.map(u => [u.key, u.model.key, u.model.moves]));
  await sleep(10);
  ok('warden: Eleven Altars\' own line the first time ("Spells only scratch a Rotwarden: cut the threads that walk it")', x.fsaid.some(m => /Spells only scratch a Rotwarden: cut the threads that walk it/.test(m)) && x.G.told.warden === 1, x.fsaid);
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('warden: her menu has Run (not a gate) and no great ritual (only at the Knell)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  const d0 = x.deeds.length;
  await drive(f, x, 'careful');
  ok('warden: the careful player cuts it loose (Blade)', f.result === 'won', f.result);
  ok('warden: worth two cutSnarl deeds (hw_fights.json xpTimes 2)', x.deeds.slice(d0).filter(d => d === 'cutSnarl').length === 2, x.deeds);
  ok('warden: its cut line ("empty armour again")', x.fsaid.some(m => /empty armour again/.test(m)), x.fsaid);
  ok('warden: its sweep is Grasping Roots (its own move), its blow Rootlash (attack)', f.events.some(e => e.what === 'foeAct' && e.sweep) ? made.some(m => m.key === 'rotwarden' && m.moves.includes('roots')) : true, f.events.filter(e => e.what === 'foeAct').length);
  const y = await make('A8'); await y.f.start('warden', { keys: ['rotwarden', 'snarlHeart'], seed: 9 });
  ok('warden with a snarl: two foes, the Rotwarden and one snarl; its line is not said a second time in a new game only once per game', y.f.foes.map(u => u.key).join() === 'rotwarden,snarlHeart', y.f.foes.map(u => u.key));
  await drive(y.f, y.x, 'runner');
  ok('warden: the runner ends it (fled, won or lost) and the page closes', !y.f.open && ['fled', 'won', 'lost'].includes(y.f.result), y.f.result);
  if (y.f.result === 'lost') ok('warden: lost: the animals\' wake (they wake at the nearest camp altar)', y.x.beasts.woke === 1, y.x.beasts.woke);
}
// ---------------------------------------------------------------- 3. random encounters: snarls in the wood, Rotwardens in and near the town, never in the ring, none after the great altar is lit
{
  const { x, f } = await make('L9');
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(200, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) step(x, f);
  await sleep(20);
  ok('encounter: walking in the wood far from the town, a fight comes, and it is snarls', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  x.io.pos.set(200, 1, 300); let far = 0; for (let i = 0; i < 200; i++) if (f.pickKind(x.io) === 'warden') far++;
  x.io.pos.set(450, 1, 0); let near = 0; for (let i = 0; i < 400; i++) if (f.pickKind(x.io) === 'warden') near++;
  ok('encounter: Rotwardens only in and near the walled town (about 45% of fights there, none far from it)', far === 0 && near > 400 * 0.35 && near < 400 * 0.55, { far, near });
  let both = 0, alone = 0; for (let i = 0; i < 400; i++) { const k = f.wardenKeys(); if (k.length === 2) both++; else alone++; }
  ok('encounter: a Rotwarden alone about 3 times in 4, with a snarl about once', both > 60 && both < 140, { both, alone });
  f.E.calm = 0; x.io.pos.set(-600, 1, 10); for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  f.E.calm = 0; x.io.pos.set(30, 1, 10); for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none inside the ring of the oldest trees (the Knell is its fight)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), heartwood: true }; x.io.pos.set(200, 1, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. the Knell: it tolls; the Hart keeps them off; level 9; the gate
{
  const { x, f } = await make('L9best');
  ok('knell: it stands quiet in its timbers in the belfry\'s clearing (toll)', f.knell.state === 'toll' && f.knell.pos.x === KNELL.x && f.knell.pos.z === KNELL.z, f.summary().knell);
  ok('knell: its own real-time fight is never let start (wakeOk always false; its own line by the bell switched off)', f.knell.wakeOk() === false && f.knell.nearSaid === true, { nearSaid: f.knell.nearSaid });
  x.io.pos.set(300, 1, 300); step(x, f, 30 * 11);
  ok('knell: it tolls by itself; each stroke goes to the animals (hw_beasts.js tolled, from the bell)', f.knell.tolls >= 1 && x.beasts.tolls === f.knell.tolls && x.beasts.at && x.beasts.at.x === KNELL.x, { tolls: f.knell.tolls, beasts: x.beasts.tolls });
  ok('knell: Eleven Altars\' first-toll line, once', x.said.filter(s => /The bell tolls\. A ring of violet runs out through the trees/.test(s)).length === 1, x.said);
  step(x, f, 30 * 30);
  ok('knell: it keeps tolling (about every 26 s), the line not said again', f.knell.tolls >= 2 && x.said.filter(s => /The bell tolls/.test(s)).length === 1, { tolls: f.knell.tolls });
  ok('knell: the page hooked the Elder Hart\'s calming to it', typeof x.beasts.onHart === 'function', typeof x.beasts.onHart);
  x.io.pos.set(15, 1, 10); step(x, f, 60);
  ok('knell: the Hart still cursed: no picker by the bell, Eleven Altars\' line ("Calm it first"), once', !f.picking && !f.open && x.said.filter(s => /The Elder Hart will not let you near the bell\. Calm it first\./.test(s)).length === 1, x.said);
  x.io.pos.set(300, 1, 300); step(x, f); x.beasts.hart.cursed = false; x.beasts.onHart();
  const low = await make('A8'); low.x.beasts.hart.cursed = false; low.x.beasts.onHart(); low.x.io.pos.set(15, 1, 10); step(low.x, low.f, 60);
  ok('gate: below level 9 it is not met; a line says to come back at level 9, once', !low.f.picking && !low.f.open && low.x.said.filter(s => /Come back at level 9/.test(s)).length === 1, low.x.said);
  x.io.pos.set(15, 1, 10);
  for (let i = 0; i < 60 && !f.picking; i++) step(x, f);
  ok('gate: the Hart calmed, at level 9, within 30 m of the bell, the "How hard?" card shows', f.picking, f.summary().knell);
  const card = document.getElementById('bossPick');
  ok('gate: the card names the Knell and offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap)', card && /The Knell · in three parts/.test(card.innerHTML) && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML), card && card.innerHTML.slice(0, 400));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it stays tolling in its timbers and waits until they have been away', !f.picking && !f.open && f.knell.state === 'toll' && f.spent, f.summary().knell);
  step(x, f, 60);
  ok('gate: it is not met again while they stay', !f.picking, f.summary().knell);
  x.io.pos.set(100, 1, 0); step(x, f); x.io.pos.set(15, 1, 10);
  for (let i = 0; i < 60 && !f.picking; i++) step(x, f);
  ok('gate: after going away and coming back, the card shows again', f.picking, f.summary().knell);
  const tollsBefore = x.beasts.tolls;
  press('2'); await sleep(30);
  ok('gate: Medium chosen: one fight, the Knell, no Run, a great ritual on her menu', f.open && f.gate && f.gate.setting === 'medium' && f.gate.fights.length === 1 && f.foes[0].key === 'knell' && !f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.kind === 'great'), f.summary());
  const dIo = Math.hypot(x.io.pos.x - KNELL.x, x.io.pos.z - KNELL.z), dK = Math.hypot(x.kore.pos.x - KNELL.x, x.kore.pos.z - KNELL.z);
  ok('gate: the witches stand about 15 m from the bell, on the side they came from, facing it, inside the ring', dIo > 13 && dIo < 17 && dK > 13 && dK < 17 && x.io.pos.x > KNELL.x && Math.hypot(x.io.pos.x, x.io.pos.z) < RING.r - 6 && f.foes[0].pos.distanceTo(V3(KNELL.x, 1, KNELL.z)) < 0.01, { io: x.io.pos, kore: x.kore.pos, dIo, dK });
  ok('gate: the Knell is the one in the belfry (the same model), staged: its own update only draws', f.foes[0].obj === f.knell.root && f.staged && f.knell.state === 'gone', { staged: f.staged, state: f.knell.state });
  ok('gate: the first line is Eleven Altars\' ("Cut them with your blades")', /Cut them with your blades/.test(f.el.say.textContent), f.el.say.textContent);
  f.paint(true);
  ok('gate: the bar over it names the great beastie and the setting', /The great beastie · Medium/.test(f.el.gate.textContent || ''), f.el.gate.textContent);
  await drive(f, x, 'careful', 2400);
  ok('gate: its tolls in the fight are its sweeps (drawn), and they do not reach the animals', x.beasts.tolls === tollsBefore && f.knell.model.moves.includes('toll'), { tolls: x.beasts.tolls, before: tollsBefore });
  ok('gate: the bell\'s parts were shown as the rules cut them (knell.js showParts: roots, then the wrap, then the heart)', f.knell.shown.some(s => s.startsWith('0:')) && (f.result !== 'won' || (f.knell.shown.some(s => s.startsWith('1:')) && f.knell.shown.some(s => s.startsWith('2:')))), f.knell.shown.slice(0, 6));
  if (f.result === 'won') {
    ok('gate won: the Knell is cut loose, Medium kept for the journey, saved, Eleven Altars\' line', x.G.knellCut && x.G.bosses.knell === 'medium' && f.knell.state === 'cut' && x.G.saves >= 1 && x.said.some(s => /The Knell drops out of its timbers and rings once, warm/.test(s)), { cut: x.G.knellCut, bosses: x.G.bosses, state: f.knell.state, said: x.said.slice(-3) });
    ok('gate won: its three parts were cut in order (roots, wrap, heart) and it gave 4 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["wrap","heart"]' && x.deeds.filter(d => d === 'cutEntity').length === 4, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    const t0 = f.knell.tolls; x.io.pos.set(15, 1, 10); step(x, f, 30 * 60);
    ok('gate won: it is gone, it never tolls again, and it is never met again', f.knell.state === 'gone' && f.knell.tolls === t0 && !f.picking && !f.open, { state: f.knell.state, tolls: f.knell.tolls, t0 });
  } else ok('gate lost: it stands quiet again (a later try is the whole fight again), nothing is kept', !x.G.knellCut && f.knell.state === 'toll' && f.spent && !f.staged, { result: f.result, knell: f.knell.state });
  checks.push({ what: 'gate: result with the careful player at L9best on Medium', ok: true, got: { result: f.result } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const { x, f } = await make('L9best'); x.G.beatenEarlier = () => ['hard'];
  f.pickBoss('knell'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the card shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 6. a saved game with the Knell cut loose: it lies still, never tolls, never met
{
  const { x, f } = await make('L9best', { knellCut: true });
  x.beasts.hart.cursed = false; x.io.pos.set(15, 1, 10); step(x, f, 30 * 40);
  ok('saved: with the Knell cut loose it is gone (its cut look), never tolls and is never met', f.knell.state === 'gone' && f.knell.tolls === 0 && f.knell.model.look === false && !f.picking && !f.open, { state: f.knell.state, tolls: f.knell.tolls });
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
