// Bogmire Fen, step 4 (Dec 14, 2026): a node check of the page's fight code (game/bogmire/bog_fight.js and bog_stage.js)
// with stand-ins (Mirrormere's fight_page_test.mjs, copied). What is real: the page's fight code, its staging, the rules
// (fight_core.js with the fen's tables, the same bundle the virtual play testers use), the boss picker's rules
// (boss_rules.js) and three.js's maths. What is a stand-in: the screen (a tiny fake document), the land (flat fen ground, a
// channel of black water, the dark heart's peat island in a deep moat), the creature models (empty groups that remember
// their moves), the Lantern Choir (a small copy of choir.js's states: hang, waking, cut, gone), the animals (a list with Old
// Gulp) and the witches (positions and light). It proves the order of things, the bookkeeping and that nothing throws; how it
// looks is tests/bogmire/fights_page.py (a real browser).
//   node tests/bogmire/fight_page_test.mjs        writes tests/bogmire/results-fight-page-node.json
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
const TMP = '/home/claude/work/bogmire/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));

// ---------------------------------------------------------------- the page's code, bundled with stand-ins for what draws
const fakes = {
  name: 'fakes', setup(b) {
    const ns = 'fake', mod = { creatures: `export const CLOCK = { value: 0 }; export async function make(k) { return globalThis.__make(k); } export function preload() {}`,
      choir: `export class LanternChoir {}`, beasts: `export class Beasts {} export const KINDS = {}; export const CLOCK = { value: 0 };`, spells: FIGHT_SPELLS, coven: `export function playMove(m, k) { (m.moves = m.moves || []).push(k); } export function stopMove() {}` };
    b.onResolve({ filter: /^ea\/creatures2\/index\.js$/ }, () => ({ path: 'creatures', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/bogmire\/choir\.js$/ }, () => ({ path: 'choir', namespace: ns }));
    b.onResolve({ filter: /^ea\/chapter\/beasts\.js$/ }, () => ({ path: 'beasts', namespace: ns }));
    b.onResolve({ filter: /fight_spells\.js$/ }, () => ({ path: 'spells', namespace: ns }));
    b.onResolve({ filter: /coven_chars\.js$/ }, () => ({ path: 'coven', namespace: ns }));
    b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) }));
    b.onLoad({ filter: /.*/, namespace: ns }, a => ({ contents: mod[a.path], loader: 'js' }));
  },
};
const entry = path.join(TMP, 'fight-page-entry.js'), out = path.join(TMP, 'fight-page.mjs');
fs.writeFileSync(entry, `export { BogFight } from '${path.join(REPO, 'game', 'bogmire', 'bog_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { BogFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' float and lure), remembering what it was asked to play
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], play(k) { this.moves.push(k); }, update() { }, setLook() { }, info: { tris: 100 } }; made.push(m); return m; };
// the Lantern Choir: choir.js's states, without drawing
class Choir {
  constructor(o) { Object.assign(this, o); this.pos = V3(o.at.x, o.wl, o.at.z); this.state = 'hang'; this.t = 0; this.root = new THREE.Group(); this.scene.add(this.root); this.glow = { intensity: 0 }; }
  async load() { this.model = await globalThis.__make('choir'); this.root.add(this.model.root); }
  wake() { if (this.state !== 'hang') return; this.state = 'waking'; this.t = 0; this.model.play('hum'); }
  cutLoose() { this.state = 'cut'; this.t = 0; this.model.play('cutloose'); return 'banished'; }
  point() { return V3(this.pos.x, this.pos.y + 5.25, this.pos.z); }
  update(dt, time, ctx) {
    this.t += dt;
    if (this.state === 'hang') return;
    if (this.state === 'cut') { if (this.t > 3.6) this.state = 'gone'; return; }
    if (this.state === 'gone') return;
    throw new Error('the page must not run the Lantern Choir\'s own real-time fight (state ' + this.state + ')');
  }
}
// the land: flat fen ground 1 m up; a channel of black water 3 m deep across z 500 to 520; the dark heart at the middle:
// its peat island 36 m round, 0.6 m up, in a moat 6.5 m deep from 42 to 78 m; the Choir 46 m out, behind the altar
const ISLE = { x: 0, z: 0 }, CHOIR = { x: -46, z: 0, a: -Math.PI / 2 };
const world = {
  h: (x, z) => { const d = Math.hypot(x, z); return d < 36 ? 0.6 : d < 42 ? 0.6 - (d - 36) : d < 78 ? -6.5 : (z > 500 && z < 520) ? -3 : 1; }, wlAt: () => 0, wallDist: () => 999,
  kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0 }, sites2: { heart: { ...ISLE, wl: 0, r: 36 }, choir: { ...CHOIR }, landing: { x: -600, z: 0 } }, dirtyKinds: false,
};
const witch = (kind, x) => ({ kind, pos: V3(x, 1, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const heart = { webDrops: 0, dropWeb() { this.webDrops++; } };
  const P = { scene, world, marks: { list: [], heart }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, choirCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
  const beasts = { onGulp: null, gulp: { cursed: true }, C: { list: [] }, wake: () => { beasts.woke = (beasts.woke || 0) + 1; } };
  return { P, G, cast, beasts, deeds, said, evs, heart, io, kore };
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
const make = async (kit, o = {}) => { const x = page(clone(K[kit].st)); Object.assign(x.G, o); const f = new BogFight(x.P, x.G, x.cast, x.beasts, {}, { Choir }); f.fast = true; await f.load(); x.fsaid = []; const say = f.say.bind(f); f.say = (m, ms) => { x.fsaid.push(m); say(m, ms); }; return { x, f }; };
// ---------------------------------------------------------------- 1. a random pack of snarls, staged on open fen ground
{
  const { x, f } = await make('L7');
  const n0 = x.P.scene.children.length, before = x.io.pos.clone(), xp0 = x.G.st.xp;
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen on dry ground near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the dead-lamp-and-lamp-hook model (one shows the lamp, one the hook)', f.foes.length === 2 && f.foes.every(u => u.key === 'snarlFen' && u.model && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible && f.foes[0].thing !== f.foes[1].thing, f.foes.map(u => [u.key, u.thing]));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at level 7)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its deed (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2 && x.G.st.xp >= xp0, { deeds: x.deeds, xp0, xp: x.G.st.xp });
  ok('snarls: the lines say what each dropped (its dead lamp, its lamp-hook)', x.fsaid.some(m => /Its dead lamp drops/.test(m)) && x.fsaid.some(m => /Its lamp-hook drops/.test(m)), x.fsaid);
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. a pole-walker: its three stilts (threads), and Run
{
  const { x, f } = await make('L7');
  await f.start('walker', { keys: ['poleWalker'], seed: 5 });
  ok('walker: one pole-walker, the polewalker model, standing idle', f.foes.length === 1 && f.foes[0].key === 'poleWalker' && f.foes[0].model.key === 'polewalker' && f.foes[0].model.moves.includes('idle'), f.foes.map(u => [u.key, u.model.key, u.model.moves]));
  ok('walker: it has three stilts (the threads rule)', f.foes[0].threads === 3 && f.foes[0].threadsLeft === 3, { threads: f.foes[0].threads });
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('walker: her menu has Run (not a gate) and no great ritual (only at the Lantern Choir)', menu.some(m => m.id === 'run') && !menu.some(m => m.kind === 'great'), menu.map(m => m.id));
  const xp0 = x.deeds.length;
  await drive(f, x, 'careful');
  ok('walker: the careful player wears a stilt down, it frays, Blade snaps it; it topples when all three are cut', f.result === 'won' && f.events.filter(e => e.what === 'thread').length === 3 && f.events.some(e => e.what === 'frayed'), { result: f.result, threads: f.events.filter(e => e.what === 'thread').length });
  ok('walker: worth two cutSnarl deeds (bog_fights.json xpTimes 2)', x.deeds.slice(xp0).filter(d => d === 'cutSnarl').length === 2, x.deeds);
  ok('walker: the stilt lines are said (frays: Blade; snaps: how many left; the last: it topples)', x.fsaid.some(m => /A stilt frays: cut it with Blade/.test(m)) && x.fsaid.some(m => /A stilt snaps: 2 of 3 left/.test(m)) && x.fsaid.some(m => /The last stilt snaps/.test(m)), x.fsaid);
  const y = await make('A6'); await y.f.start('walker', { keys: ['poleWalker', 'snarlFen'], seed: 9 });
  ok('walker with a snarl: two foes, the pole-walker and one snarl', y.f.foes.map(u => u.key).join() === 'poleWalker,snarlFen', y.f.foes.map(u => u.key));
  await drive(y.f, y.x, 'runner');
  ok('walker: the runner ends it (fled, won or lost) and the page closes', !y.f.open && ['fled', 'won', 'lost'].includes(y.f.result), y.f.result);
  if (y.f.result === 'lost') ok('walker: lost: the animals\' wake (they wake at the nearest camp altar)', y.x.beasts.woke === 1, y.x.beasts.woke);
}
// ---------------------------------------------------------------- 3. random encounters: snarls on open ground, pole-walkers near the black water, never in the heart, none after the great altar is lit
{
  const { x, f } = await make('L7');
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 1, 300);
  for (let i = 0; i < 30 && !f.open; i++) step(x, f);
  await sleep(20);
  ok('encounter: walking on open ground far from the water, a fight comes, and it is snarls', f.open && f.kind === 'snarls', f.summary().E);
  await drive(f, x, 'cards');
  x.io.pos.set(400, 1, 300); let far = 0; for (let i = 0; i < 200; i++) if (f.pickKind(x.io) === 'walker') far++;
  x.io.pos.set(400, 1, 495); let near = 0; for (let i = 0; i < 400; i++) if (f.pickKind(x.io) === 'walker') near++;
  ok('encounter: pole-walkers only near the black water (about 35% of fights there, none far from it)', far === 0 && near > 400 * 0.25 && near < 400 * 0.45, { far, near });
  f.E.calm = 0; x.io.pos.set(-600, 1, 10); for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  f.E.calm = 0; x.io.pos.set(20, 0.6, 0); for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none in the dark heart (the Choir is its fight)', !f.open, f.summary().E);
  x.G.st.great = { ...(x.G.st.great || {}), bogmire: true }; x.io.pos.set(400, 1, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) step(x, f);
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. the Lantern Choir: asleep until Old Gulp is calmed; then the gate
{
  const { x, f } = await make('L7best');
  ok('choir: it hangs asleep over the black water behind the altar, 46 m from the middle', f.choir.state === 'hang' && Math.round(Math.hypot(f.choir.pos.x, f.choir.pos.z)) === 46, f.summary().choir);
  x.io.pos.set(-20, 0.6, 0); step(x, f, 120);
  ok('choir: asleep, it is not met (no picker) even close by on the island', !f.picking && !f.open && f.choir.state === 'hang', f.summary().choir);
  ok('choir: the page hooked Old Gulp\'s calming to it', typeof x.beasts.onGulp === 'function', typeof x.beasts.onGulp);
  x.io.pos.set(200, 1, 0); x.beasts.gulp.cursed = false; x.beasts.onGulp(); await sleep(30);
  ok('choir: Old Gulp calmed: it wakes, with Eleven Altars\' line ("every stolen lamp turns to look")', f.choir.state === 'waking' && x.said.some(s => /every stolen lamp turns to look/.test(s)), { state: f.choir.state, said: x.said });
  step(x, f, 120);
  ok('choir: after its hum it is awake, waiting over the water (the page never runs its real-time fight)', f.choir.state === 'awake', f.choir.state);
  const low = await make('A6'); low.x.beasts.gulp.cursed = false; low.x.beasts.onGulp(); await sleep(30); step(low.x, low.f, 120);
  low.x.io.pos.set(-20, 0.6, 0); step(low.x, low.f, 60);
  ok('gate: below level 7 it is not met; a line says to come back at level 7, once', !low.f.picking && !low.f.open && low.x.said.filter(s => /Come back at level 7/.test(s)).length === 1, low.x.said);
  x.io.pos.set(-20, 0.6, 0);
  for (let i = 0; i < 60 && !f.picking; i++) step(x, f);
  ok('gate: at level 7, on the island within 40 m of it, the "How hard?" card shows', f.picking, f.summary().choir);
  const card = document.getElementById('bossPick');
  ok('gate: the card names the Lantern Choir and offers Easy, Medium, Hard, Crazy and Not yet, Medium marked (nothing beaten earlier: no cap)', card && /The Lantern Choir/.test(card.innerHTML) && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 220));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it hangs back over the water and waits until they have been away', !f.picking && !f.open && f.choir.state === 'awake' && f.spent, f.summary().choir);
  step(x, f, 60);
  ok('gate: it is not met again while they stay', !f.picking, f.summary().choir);
  x.io.pos.set(100, 1, 0); step(x, f); x.io.pos.set(-20, 0.6, 0);
  for (let i = 0; i < 60 && !f.picking; i++) step(x, f);
  ok('gate: after going away and coming back, the card shows again', f.picking, f.summary().choir);
  press('2'); await sleep(30);
  ok('gate: Medium chosen: one fight, the Lantern Choir, no Run, a great ritual on her menu', f.open && f.gate && f.gate.setting === 'medium' && f.gate.fights.length === 1 && f.foes[0].key === 'choir' && !f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, x.G.st, 'io'), 'io').some(m => m.kind === 'great'), f.summary());
  ok('gate: the witches stand on dry ground on the peat island, the Choir over the black water in front of them', x.io.pos.y >= 0.25 && Math.hypot(x.io.pos.x, x.io.pos.z) < 36 && Math.hypot(f.foes[0].pos.x, f.foes[0].pos.z) > 42 && f.foes[0].pos.distanceTo(x.io.pos) < 30, { io: x.io.pos, foe: f.foes[0].pos });
  ok('gate: the first line is Eleven Altars\' ("Cut the strings with your blades")', /Cut the strings with your blades/.test(f.el.say.textContent), f.el.say.textContent);
  ok('gate: the bar over it names the great beastie and the setting', /The great beastie · Medium/.test(f.el.gate.textContent || '') || f.paint(true) || /The great beastie · Medium/.test(f.el.gate.textContent), f.el.gate.textContent);
  await drive(f, x, 'careful', 2400);
  if (f.result === 'won') {
    ok('gate won: the Choir is cut loose, Medium kept for the journey, saved, Eleven Altars\' line', x.G.choirCut && x.G.bosses.choir === 'medium' && f.choir.state === 'cut' && x.G.saves >= 1 && x.said.some(s => /lamps drop into the water still burning/.test(s)), { cut: x.G.choirCut, bosses: x.G.bosses, choir: f.choir.state });
    ok('gate won: the web over the dark heart falls', x.heart.webDrops === 1, x.heart.webDrops);
    ok('gate won: its three parts were cut in order (lamp-strings, spokes, heart) and it gave 3 times cutEntity', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["spokes","heart"]' && x.deeds.filter(d => d === 'cutEntity').length === 3, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    step(x, f, 200);
    ok('gate won: it is gone, and never met again', f.choir.state === 'gone' && !f.picking && !f.open, f.choir.state);
  } else ok('gate lost: it hangs back (a later try is the whole fight again), nothing is kept', !x.G.choirCut && f.choir.state === 'awake' && f.spent, { result: f.result, choir: f.choir.state });
  checks.push({ what: 'gate: result with the careful player at L7best on Medium', ok: true, got: { result: f.result } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const { x, f } = await make('L7best'); x.G.beatenEarlier = () => ['hard'];
  f.pickBoss('choir'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the card shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 6. saved games: the Choir cut (gone); Old Gulp calmed (awake at once)
{
  const { x, f } = await make('L7best', { choirCut: true });
  x.io.pos.set(-20, 0.6, 0); step(x, f, 150);
  ok('saved: with the Choir cut loose it is gone and never met', f.choir.state === 'gone' && !f.picking && !f.open && !f.choir.root.visible, f.choir.state);
  const y = page(clone(K.L7best.st)); y.beasts.gulp.cursed = false; const g = new BogFight(y.P, y.G, y.cast, y.beasts, {}, { Choir }); g.fast = true; await g.load();
  ok('saved: with Old Gulp calmed in the save, the Choir is awake at once (no second wake line)', g.choir.state === 'awake' && !y.said.some(s => /turns to look/.test(s)), { state: g.choir.state, said: y.said });
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
