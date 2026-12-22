// The Glass Desert, step 4 (Dec 14, 2026): a node check of the page's fight code (game/glass/glass_fight.js and
// glass_stage.js) with stand-ins, because no browser here can draw 3D quickly. Copied from Mirrormere's
// tests/mirrormere/fight_page_test.mjs. What is real: the page's fight code, its staging, the rules (fight_core.js with the
// desert's tables, the same bundle the virtual play testers use), the boss picker's rules (boss_rules.js) and three.js's
// maths. What is a stand-in: the screen (a tiny fake document), the land (flat sand with the Old Burn's floor a little
// lower round the Hourglass), the creature models (empty groups that remember their moves), the animals (a list) and the
// witches (positions and light). It proves the order of things, the bookkeeping and that nothing throws; how it looks is
// the browser test's (tests/glass/fights_page.py, under the shared lock).
//   node tests/glass/fight_page_test.mjs        writes tests/glass/results-fight-page-node.json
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
const TMP = '/home/claude/work/glass/gen';
const { A, R, playerView, spellList } = await import(path.join(TMP, 'playtest-rules.mjs'));
const { glassPlugin } = await import(path.join(REPO, 'tools', 'glass', 'rules_plugin.mjs'));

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
fs.writeFileSync(entry, `export { GlassFight } from '${path.join(REPO, 'game', 'glass', 'glass_fight.js')}';\nexport { bossChoices, BOSSES } from '${path.join(REPO, 'game', 'shared', 'boss_rules.js')}';\nexport * as THREE from 'three';`);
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

const { GlassFight, bossChoices, THREE } = await import(out + '?' + Date.now());
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the stand-ins
// creature models: a group with a body of two knots (the snarls' glass shard and bottle), remembering what it was asked to play
const made = [];
globalThis.__make = async key => { const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(new THREE.Group(), new THREE.Group()); body.children[0].position.set(0.6, 0, 0.2); body.children[1].position.set(-0.6, 0, -0.2);
  const m = { key, root, body, moves: [], looks: [], play(k) { this.moves.push(k); }, update() { }, setLook(c) { this.looks.push(c); }, info: { tris: 100 } }; made.push(m); return m; };
// the land: flat sand at 2 m, the Old Burn's floor (60 m round the Hourglass at 0, 0) 1 m lower; the caravan town 300 m west
const GLASS = { x: 0, z: 0 }, TOWN = { x: -300, z: 0 };
const world = {
  h: (x, z) => (Math.hypot(x, z) < 60 ? 1 : 2), wlAt: () => -1e9, wallDist: () => 999,
  kinds: {}, CELL: 40, CN: 100, HALF: 2000, SPAWN: { x: -600, z: 0 }, dirtyKinds: false,
};
const witch = (kind, x) => ({ kind, pos: V3(x, 2, 300), yaw: 0, vy: 0, ground: true, soar: false, faint: 0, light: 100, speed: 0, knock: null, cd: {}, m: { root: new THREE.Group(), cast: 0, moves: [] } });
function page(st) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000), io = witch('io', 300), kore = witch('kore', 302);
  camera.position.set(0, 10, 0); camera.updateMatrixWorld();
  const noop = () => { };
  const P = { scene, world, marks: { list: [], P: { town: TOWN, hourglass: GLASS, burn: { ...GLASS, r: 60 } } }, parts: { emit: noop, burst: noop, ring: noop }, camera, renderer: null, S: { t: 0, frame: 0, hold: false, camYaw: 0, camPitch: 0.2, freeCam: null, snap: false }, input: { x: 0, y: 0, keys: {} }, touch: false, preset: 'laptop', player: () => io, ally: () => kore };
  const deeds = [], said = [], evs = [];
  const G = { R, A, st, p: P, told: {}, sites: [], bosses: {}, hourglassCut: false, lighting: false, left: false, eased: false, lessons: null, saves: 0,
    ui: { prompt: noop, building: false, gear: { isOpen: () => false } },
    say: (m) => said.push(m), deed: (k, why) => { deeds.push(k); A.gain(st, k); }, ev: (n, d) => evs.push(n), save: () => { G.saves++; }, beatenEarlier: () => [] };
  const cast = { list: who => spellList(R, A, st, who), fightList: who => spellList(R, A, st, who), from: () => 'her own', rite: { open: false }, diving: () => false };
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

// ---------------------------------------------------------------- 1. a random pack of snarls, staged on open sand
{
  const x = page(clone(K.L19.st)), f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  const n0 = x.P.scene.children.length, before = x.io.pos.clone();
  await f.start('snarls', { pack: 2, seed: 11 });
  ok('snarls: the fight opens, the stage is chosen near where she stood', f.open && f.ready && f.stage && f.stage.chose.good > 0, f.stage && f.stage.chose);
  ok('snarls: two snarls, each one knot of the shard-and-bottle model (one shows the shard, one the bottle)', f.foes.length === 2 && f.foes.every(u => u.model && u.model.key === 'snarls_glass' && u.model.body.children.filter((g, k) => k <= 1 && g.visible).length === 1) && f.foes[0].model.body.children[0].visible !== f.foes[1].model.body.children[0].visible, f.foes.map(u => u.key));
  ok('snarls: the witches stand on the stage, not where they were', x.io.pos.distanceTo(before) > 1, x.io.pos);
  ok('snarls: the world is held while it lasts (S.hold), and the iris closed and opened', x.P.S.hold === true && f.irisLog.length >= 2, f.irisLog);
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('snarls: without the Rite of the Glass there is no Sandglass on her menu', !menu.some(m => m.kind === 'time'), menu.map(m => m.id));
  const r = await drive(f, x, 'cards');
  ok('snarls: it ends, won (the cards player at level 19)', f.result === 'won', f.result);
  ok('snarls: every snarl cut loose gives its deed (cutSnarl each)', x.deeds.filter(d => d === 'cutSnarl').length === 2, x.deeds);
  ok('snarls: after, she stands where she stood, the world runs again, the foes are gone from the scene', x.io.pos.distanceTo(before) < 0.01 && !x.P.S.hold && x.P.scene.children.length === n0, { pos: x.io.pos, hold: x.P.S.hold, kids: x.P.scene.children.length, n0 });
  ok('snarls: a quiet stretch follows (encounter.calm), and the game is saved', f.E.calm > 0 && x.G.saves >= 1, { calm: f.E.calm, saves: x.G.saves });
  checks.push({ what: 'snarls: frames and taps', ok: true, got: r });
}
// ---------------------------------------------------------------- 2. an hourglass husk and a snarl: its legs, then its knot; its Turn; Sandglass
{
  const x = page(clone(K.L19rite.st)), f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  await f.start('husk', { keys: ['husk', 'snarlGlass'], seed: 3 });
  ok('husk: an hourglass husk (its own model) and a snarl', f.foes.length === 2 && f.foes[0].key === 'husk' && f.foes[0].model.key === 'hourglasshusk', f.foes.map(u => u.key));
  const menu = f.core.choices(spellList(R, A, f.st(), 'io'), 'io');
  ok('husk: after the Rite of the Glass, Sandglass is on her menu (a time spell), and Run (not a gate)', menu.some(m => m.id === 'sandglass' && m.kind === 'time') && menu.some(m => m.id === 'run'), menu.map(m => m.id + ':' + m.kind));
  await drive(f, x, 'careful');
  const ev = f.events.map(e => e.what);
  ok('husk: it ends (won, lost or fled) and the page closes', !f.open && ['won', 'lost', 'fled'].includes(f.result), f.result);
  const acts = f.events.filter(e => (e.what === 'foeAct' || e.what === 'turn') && e.foe === 0).length;
  ok('husk: it Turns on its third turn (turnEvery 3): Turned, or did not live to its third turn', ev.includes('turn') || acts < 3, { acts, ev: ev.filter(e => /turn|slow|sand/i.test(e)) });

  if (f.result === 'won') ok('husk won: its legs were cut first, then the knot', f.events.some(e => e.what === 'part' && e.next === 'knot'), f.events.filter(e => e.what === 'part'));
  // a husk alone with a player who never casts Sandglass: its Turn lands and her turns come slow
  let seen = null;
  for (let seed = 1; seed <= 8 && !seen; seed++) {
    const y = page(clone(K.L19rite.st)), g = new GlassFight(y.P, y.G, y.cast, y.beasts, {}); g.fast = true; await g.load();
    await g.start('husk', { keys: ['husk'], seed }); await drive(g, y, 'oneSpell');
    const ev2 = g.events.map(e => e.what); if (ev2.includes('turn')) seen = { seed, slowed: ev2.includes('slowed'), said: y.said.concat([]), fightSaid: g.el.say.textContent, result: g.result };
  }
  ok('husk: with no Sandglass its Turn lands: the witches are slowed (a husk alone against the one-spell player, who never casts Sandglass; some seed of 8)', seen && seen.slowed, seen);
  checks.push({ what: 'husk: result, careful at L19rite', ok: true, got: { result: f.result, turns: ev.filter(e => e === 'turn').length, sandglass: ev.filter(e => e === 'sandglass').length, held: ev.filter(e => e === 'turnHeld').length } });
}
// ---------------------------------------------------------------- 3. random encounters: where, husks only before the Hourglass is cut, never after the great altar
{
  const x = page(clone(K.L19.st)), f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.rateK = 1e4; f.E.calm = 0; x.io.speed = 5; x.io.pos.set(400, 2, 300);
  for (let i = 0; i < 30 && !f.open; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  await sleep(20);
  ok('encounter: walking on open sand far from everything, a fight comes', f.open && ['snarls', 'husk'].includes(f.kind), f.summary().E);
  await drive(f, x, 'cards');
  f.E.calm = 0; x.io.pos.set(-600, 2, 10);
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none at the landing (notNear.start)', !f.open, f.summary().E);
  x.io.pos.set(20, 1, 0); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none on the Old Burn near the Hourglass', !f.open, f.summary().E);
  let husks = 0; for (let i = 0; i < 400; i++) if (f.pickKind() === 'husk') husks++;
  x.G.hourglassCut = true; let after = 0; for (let i = 0; i < 400; i++) if (f.pickKind() === 'husk') after++;
  ok('encounter: about a third are husks (huskShare 0.35); none once the Hourglass is cut loose', husks > 100 && husks < 180 && after === 0, { husks, after });
  x.G.st.great = { ...(x.G.st.great || {}), glass: true }; x.io.pos.set(400, 2, 300); f.E.calm = 0;
  for (let i = 0; i < 30; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('encounter: none once the great altar is lit (the curse lets go)', !f.open && f.stopped(), f.summary().E);
}
// ---------------------------------------------------------------- 4. the gate: the Hourglass rises at level 19 after the rite; "How hard?"; Not yet; then Medium
{
  const st = clone(K.L19best.st), x = page(st), f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  ok('gate: the Hourglass is under the sand at first (hidden), on the Burn\'s floor', f.hg.state === 'under' && !f.hg.root.visible && f.hg.pos.x === 0, f.summary().glass);
  const low = page(clone(K.L19.st)), f2 = new GlassFight(low.P, low.G, low.cast, low.beasts, {}); f2.fast = true; await f2.load();
  low.io.pos.set(20, 1, 0); for (let i = 0; i < 200; i++) { low.P.S.t += 1 / 30; f2.update(1 / 30); }
  ok('gate: at level 19 without the Rite of the Glass it does not rise', f2.hg.state === 'under' && !f2.picking, f2.summary().glass);
  const a18 = page(clone(K.A18.st)); a18.G.st.rites = [...a18.G.st.rites, 'glass']; const f3 = new GlassFight(a18.P, a18.G, a18.cast, a18.beasts, {}); f3.fast = true; await f3.load();
  a18.io.pos.set(20, 1, 0); for (let i = 0; i < 200; i++) { a18.P.S.t += 1 / 30; f3.update(1 / 30); }
  ok('gate: below level 19 it does not rise', f3.hg.state === 'under', f3.summary().glass);
  x.io.pos.set(20, 1, 0);
  for (let i = 0; i < 200 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: at level 19 after the rite, within 46 m it rises (its rise move, the line), then the picker shows', f.picking && f.hg.model.moves.includes('rise') && x.said.some(s => /the Hourglass rises/.test(s)), { glass: f.summary().glass, said: x.said });
  const card = document.getElementById('bossPick');
  ok('gate: the picker names the Hourglass and offers Easy, Medium, Hard, Crazy and Not yet, Medium marked', card && /The Hourglass/.test(card.innerHTML) && (card.innerHTML.match(/data-b="/g) || []).length === 5 && /data-b="medium"\s+class="def"/.test(card.innerHTML) && !/disabled/.test(card.innerHTML), card && card.innerHTML.slice(0, 260));
  press('Escape'); await sleep(5);
  ok('gate: Not yet: it sinks back into the sand and waits until they have been away', !f.picking && !f.open && f.hg.state === 'under' && f.spent && !f.hg.root.visible, f.summary().glass);
  for (let i = 0; i < 60; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: it does not rise again while they stay', f.hg.state === 'under', f.hg.state);
  x.io.pos.set(200, 2, 0); x.P.S.t += 1 / 30; f.update(1 / 30); x.io.pos.set(20, 1, 0);
  for (let i = 0; i < 200 && !f.picking; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('gate: after going away and coming back, it rises again', f.picking, f.summary().glass);
  press('2'); await sleep(30);
  ok('gate: Medium chosen: one fight with the Hourglass in three parts, no Run on the menu, Sandglass on it', f.open && f.gate && f.gate.setting === 'medium' && f.foes.length === 1 && f.foes[0].key === 'hourglass' && f.foes[0].parts && f.foes[0].parts.map(p => p.id).join() === 'roots,wrap,bulb' && !f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'run') && f.core.choices(spellList(R, A, st, 'io'), 'io').some(m => m.id === 'sandglass'), f.summary());
  const towardTown = (x.io.pos.x - 0) < 0;
  ok('gate: the witches stand on the Burn\'s floor 20 m out from it toward the caravan town, the Hourglass where it rose', towardTown && Math.abs(Math.hypot(x.io.pos.x, x.io.pos.z) - 20) < 3 && f.foes[0].pos.distanceTo(V3(0, 1, 0)) < 0.5, { io: x.io.pos, foe: f.foes[0].pos });
  await drive(f, x, 'careful', 2400);
  const ev = f.events.map(e => e.what);
  ok('gate: it Turned, and Sandglass answered it (cast, or a Turn held)', ev.includes('turn') && ev.includes('sandglass'), { turns: ev.filter(e => e === 'turn').length, sand: ev.filter(e => e === 'sandglass').length, held: ev.filter(e => e === 'turnHeld').length });
  if (f.result === 'won') {
    ok('gate won: the Hourglass is cut loose: it stands still (cutloose), Medium kept for the journey, saved, the line said', x.G.hourglassCut && x.G.bosses.hourglass === 'medium' && f.hg.state === 'cut' && f.hg.model.moves.includes('cutloose') && x.G.saves >= 1 && x.said.some(s => /sand falls down again/.test(s)) && x.evs.includes('hourglassCut'), { cut: x.G.hourglassCut, bosses: x.G.bosses, state: f.hg.state });
    ok('gate won: its three parts were cut in order (roots, wrap, bulb) and it gave its deeds', JSON.stringify(f.events.filter(e => e.what === 'part').map(e => e.next)) === '["wrap","bulb"]' && x.deeds.filter(d => d === 'cutEntity').length >= 1, { parts: f.events.filter(e => e.what === 'part').map(e => e.next), deeds: x.deeds });
    for (let i = 0; i < 200; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
    ok('gate won: it stays standing still on the Burn, and never rises again', f.hg.state === 'cut' && !f.picking && !f.open, f.hg.state);
  } else ok('gate lost: it sinks back (a later try is the whole gate again), nothing is kept', !x.G.hourglassCut && f.hg.state === 'under' && f.spent, { result: f.result, state: f.hg.state });
  checks.push({ what: 'gate: result with the careful player at L19best on Medium', ok: true, got: { result: f.result, turns: ev.filter(e => e === 'turn').length, sandglass: ev.filter(e => e === 'sandglass').length } });
}
// ---------------------------------------------------------------- 5. the cap from earlier gate bosses (the journey)
{
  const ch = bossChoices(['easy']);
  ok('cap: after a gate boss beaten on Easy, only Easy can be picked here', ch.filter(c => c.ok).map(c => c.id).join() === 'easy', ch.map(c => [c.id, c.ok]));
  const x = page(clone(K.L19best.st)); x.G.beatenEarlier = () => ['hard']; const f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  f.pickBoss('hourglass'); const card = document.getElementById('bossPick');
  ok('cap: after Hard, the picker shows Crazy greyed and Medium marked', (card.innerHTML.match(/disabled/g) || []).length === 1 && /data-b="crazy" disabled/.test(card.innerHTML) && /data-b="medium"\s+class="def"/.test(card.innerHTML), card.innerHTML.slice(0, 300));
  press('Escape'); await sleep(5);
}
// ---------------------------------------------------------------- 6. a saved game with the Hourglass cut: it stands still, and never rises
{
  const x = page(clone(K.L19best.st)); x.G.hourglassCut = true; const f = new GlassFight(x.P, x.G, x.cast, x.beasts, {}); f.fast = true; await f.load();
  x.io.pos.set(20, 1, 0); for (let i = 0; i < 150; i++) { x.P.S.t += 1 / 30; f.update(1 / 30); }
  ok('saved: with the Hourglass cut loose it stands still (not cursed) and never rises', f.hg.state === 'cut' && f.hg.root.visible && f.hg.model.looks.includes(false) && !f.picking && !f.open, f.hg.state);
}
const pass = checks.filter(c => c.ok).length;
console.log(`${pass} of ${checks.length}`);
fs.writeFileSync(path.join(HERE, 'results-fight-page-node.json'), JSON.stringify({ when: new Date().toISOString(), pass, of: checks.length, checks }, null, 1));
process.exit(pass === checks.length ? 0 : 1);
