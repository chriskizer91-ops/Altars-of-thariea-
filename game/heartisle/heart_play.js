// The Heartisle, steps 1 to 3 (Altars of Thariea, Dec 14, 2026): the page. Christopher (Dec 14): "Ok altars of thariea I
// want to see if you can finish it completely". Made from Mirrormere's page (game/mirrormere/heart_play.js, made from
// Home Isle's; read its header). Kept exactly as they have them: both full-size witches, swap, follow, walk, run, jump,
// glide, Moonleap, dash, Talk, the one wind with its gusts, the hidden test panel, the frame cap, the growing, casting and
// the lessons. The Heartisle's own, marked "Altars (Heartisle):": the land (heart_world.js, heart_place.js, heart_data.js:
// Eleven Altars' Heartisle at one third, the sea and its current as the wall), Hearthstone Keep at full size
// (heart_keep.js, heart_marks.js), the room under the keep (goRoom below), the chapter's card. Step 4: the animals
// (heart_beasts.js) and the fights (heart_fight.js).
//   ?preset=phone|laptop|ultra   start at once on that setting (also #auto-phone etc., as play.js)
//   ?grass=old                   the meadow's step 1 grass (twice the blades)
//   ?gust=demo                   a gust every 20 seconds (also ISLE.gust() from the console)
//   ?cap=30|60|off               the frame cap for this visit (otherwise: the one remembered for the setting)
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { U, WL } from 'ea/world.js';
import { Particles, COL } from 'ea/magic.js';
import { WIND } from 'ea/regions/region.js';
import { Solids } from 'ea/solids.js';
import { stepTo } from '../shared/step.js';
import { makeWitch, animateWitch as animateWitch0, setCamera, setVeil, talk, showWitch, GLIDE, playMove, stopMove, moveName } from '../shared/coven_chars.js';
// Altars (Dec 8, 2026): how much of Kore's face shows through her veil. 0 = closed (her face barely shows), 1 = open.
// Christopher, on seeing her walk on Home Isle: "I think that it should be a little more visible underneath her veil.
// Walking around the visibility while talking is perfect". So Talk stays at 0.5 and walking goes from 0 to 0.25.
// ?walkveil=0.35 (any number from 0 to 1) tries another walking value for one visit.
const VEIL_TALK = 0.5;
const VEIL_WALK = (() => { const v = parseFloat(new URLSearchParams(location.search).get('walkveil')); return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.25; })();
import { makePanel } from '../shared/panel.js';      // Altars (panel): the hidden test panel (tap the corner numbers)
import { OLD_TREES, MAP_CROWN } from '../shared/trees.js';
import { makePacer } from '../shared/pacer.js';      // Altars: the frame cap (smooth 30 on the phone)
const AIR0 = { glide: false, vy: 0, speed: 0, dash: false, dive: false };   // Altars (glide): what animateWitch is told when she is on the ground
import { addUniforms, Mood } from '../shared/look.js';
import { HeartWorld } from './heart_world.js';      // Altars (Heartisle): the land (Eleven Altars' Heartisle at one third)
import { heartPlace } from './heart_place.js';
import DATA from './heart_data.js';
import { HeartMarks } from './heart_marks.js';      // Altars (Heartisle, step 2): Hearthstone Keep and its places, full size
import { HeartGrowth } from './heart_growth.js';      // Altars (Heartisle, step 3): the growing
import { HeartCast } from './heart_cast.js';          // Altars (Heartisle, step 3): casting, the Rite of Ten Roots, Reedbreath, the view under the water
import { HeartLessons } from './heart_lessons.js';
import { HeartBeasts } from './heart_beasts.js';      // Altars (Heartisle, step 4): the animals, cursed and calmed
import { HeartFight } from './heart_fight.js';        // Altars (Heartisle, step 4): staged fights, the ten tower guards, the last gate
import { Journey } from '../shared/journey.js';      // Altars (the journey, Dec 14): the chapter's title card
import { safeBloom } from '../shared/safe_bloom.js';

const $ = s => document.querySelector(s);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
// the game's own three settings (game/src/main.js), unchanged, except: the meadow's grass thinning (`keepNear`, `keepFar`)
// Altars: and `cap`, each setting's frame cap unless one is remembered: the Phone setting is smooth 30 (Christopher, Dec 8)
const PRESETS = {
  phone: { terrainSeg: 511, grassNear: 2600, grassFar: 600, grassR0: 22, grassR1: 70, flowers: 140, flowerR: 45, treeD: [30, 110, 330], smallD: 40, fireflies: 900, caps: [800, 5000, 14000], detail: { leaves: 60, strands: 140, whorls: 9, needles: 6, capRings: 10, capSeg: 24, fernLeaflets: 6, bushLeaves: 90 }, bloom: false, pr: 0.75, fog: 0.0031, keepNear: 0.85, keepFar: 0.55, cap: '30' },
  laptop: { terrainSeg: 1023, grassNear: 6500, grassFar: 1200, grassR0: 38, grassR1: 125, flowers: 280, flowerR: 70, treeD: [55, 200, 540], smallD: 70, fireflies: 2200, caps: [2500, 14000, 32000], detail: { leaves: 160, strands: 360, whorls: 13, needles: 10, capRings: 18, capSeg: 44, fernLeaflets: 10, bushLeaves: 220 }, bloom: true, pr: 1, fog: 0.0021, keepNear: 0.85, keepFar: 0.55, cap: 'off' },
  ultra: { terrainSeg: 1023, grassNear: 11000, grassFar: 2000, grassR0: 52, grassR1: 170, flowers: 420, flowerR: 90, treeD: [85, 290, 720], smallD: 95, fireflies: 3400, caps: [5000, 22000, 42000], detail: { leaves: 320, strands: 760, whorls: 18, needles: 14, capRings: 26, capSeg: 64, fernLeaflets: 14, bushLeaves: 420 }, bloom: true, pr: 1, fog: 0.00165, keepNear: 0.85, keepFar: 0.55, cap: 'off' },
};
const LABEL = { phone: 'Phone', laptop: 'Laptop', ultra: '10M View' };
const QS = new URLSearchParams(location.search);
// Altars: the frame cap, remembered for each setting on this device ('30', '60' or 'off')
const PACE = makePacer(), CAPS_OK = { 30: 1, 60: 1, off: 1 };
const capKey = (p) => 'altarsOfThariea.frameCap.' + p;
function rememberedCap(p) { const q = QS.get('cap'); if (CAPS_OK[q]) return q; try { const v = localStorage.getItem(capKey(p)); if (CAPS_OK[v]) return v; } catch (_) { } return PRESETS[p].cap; }
function setCap(v, remember = true) { v = CAPS_OK[v] ? v : 'off'; S.cap = v; PACE.setCap(v === 'off' ? 0 : +v); if (remember && S.preset) try { localStorage.setItem(capKey(S.preset), v); } catch (_) { } }
// Altars (panel): the test panel. Every posing of a witch goes through animateWitch here, so the panel can time it, and
// skip it when she is hidden or her motion is frozen. With the panel untouched it only reads the clock.
let PANEL = null;
function animateWitch(m, ...a) {
  if (PANEL && PANEL.skipPose(m === player.m ? player : ally)) return;
  const t = performance.now(); animateWitch0(m, ...a); if (PANEL) PANEL.mark('pose', performance.now() - t);
}
// the panel's settings after a reload it made itself (its Trees switch): '#panel:' and the settings, in the address
function panelHash() { try { const m = /^#panel:(.*)$/.exec(location.hash); return m ? JSON.parse(decodeURIComponent(m[1])) : null; } catch (_) { return null; } }

let Q, renderer, scene, camera, composer, bloom, world, parts, clock, player, ally, solids, sea = null, mood, hemiL, moonL, marks = null, growth = null, cast = null, lessons = null, beasts = null, fight = null;      // Altars (Mirrormere): no open sea, and the later steps' parts stay empty
const S = { started: false, paused: false, t: 0, frame: 0, camYaw: 0, camPitch: 0.22, camDist: 6.5, talk: 0, talking: false };
const input = { x: 0, y: 0, jump: false, keys: {} };
const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(2) + ' B' : n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(0) + ' K' : String(Math.round(n));
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms); }

export function boot() {
  for (const b of document.querySelectorAll('[data-q]')) b.addEventListener('click', () => start(b.dataset.q));
  $('#controlsHint').innerHTML = TOUCH ? 'Left thumb moves · right thumb looks · Jump (hold to glide, again in the air to Moonleap) · Dash'
    : 'WASD move · mouse looks · Space jump, hold to glide, again in the air to Moonleap · Shift dash · Q swap witch · T talk · E use · G gear';      // Altars (Mirrormere, step 3 stage A): Use and Gear, as Home Isle's
  // Altars: the phone's frame rate on the start screen: Smooth 30 (the default) or Up to 60, remembered
  const paintCap = () => { const v = rememberedCap('phone'); for (const b of document.querySelectorAll('[data-cap]')) b.classList.toggle('on', b.dataset.cap === v); };
  for (const b of document.querySelectorAll('[data-cap]')) b.addEventListener('click', () => { try { localStorage.setItem(capKey('phone'), b.dataset.cap); } catch (_) { } paintCap(); });
  paintCap();
  const m = location.hash.match(/^#auto-(phone|laptop|ultra)$/), p = QS.get('preset'), ph = panelHash();
  if (ph && PRESETS[ph.preset]) start(ph.preset);          // Altars (panel): back from the panel's own reload, on the same setting
  else if (m) start(m[1]); else if (PRESETS[p]) start(p);
}

async function start(preset) {
  const t0 = performance.now();
  Q = PRESETS[preset]; S.preset = preset; setCap(rememberedCap(preset), false);
  $('#start').classList.add('gone'); $('#loading').classList.remove('gone');
  const prog = async (msg, f) => { $('#loadMsg').textContent = msg + '…'; $('#loadBar').style.width = Math.round(f * 100) + '%'; await new Promise(r => setTimeout(r, 0)); };
  renderer = new THREE.WebGLRenderer({ antialias: !Q.bloom, powerPreference: 'high-performance', preserveDrawingBuffer: QS.has('test') });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * Q.pr > 1.5 ? 1.5 : Math.min(devicePixelRatio, 2) * Q.pr);
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.info.autoReset = false;
  $('#game').appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(U.uFogColor.value, Q.fog * 0.9); U.uFogDensity.value = Q.fog;
  camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 5000);
  setCamera(camera);
  moonL = new THREE.DirectionalLight('#aab0ff', 1.6); moonL.position.copy(U.uMoonDir.value).multiplyScalar(100); scene.add(moonL);
  hemiL = new THREE.HemisphereLight('#6a58c0', '#203a20', 1.1); scene.add(hemiL);
  // the meadow's own uniforms (the colour-change spot, the mood's light), before any material is made. Altars: the
  // colour-change spot is put far out of the world, so the whole land is Coven's dusk (no corruption placed)
  addUniforms(U, DATA.corrupt);
  // Altars (Heartisle): the land (heart_world.js): Eleven Altars' Heartisle at one third with its keep full size, then the
  // far land past the sea and the landing cleared
  world = new HeartWorld(scene, Q, DATA, heartPlace(DATA, Q));
  world.curse = (x, z) => 0;
  await world.build(prog);
  await world.chapterLand(prog, preset);
  // the solid shapes the witches stand on (Solids, as main.js). Altars (Mirrormere, step 2): the places hand theirs in
  // as they are built (heart_marks.js: the lodge's floor, the jetties' decks, the dais, the pillars, the stones, ...)
  solids = new Solids();
  marks = new HeartMarks(scene, world, solids, Q, preset); await marks.build(prog);
  world.clearStartView(marks.start, marks.P.gateOut);      // Altars (Heartisle): the road up to the keep's gate first
  solids.build();
  // Altars (Heartisle): what the keep hands in to stand on (heart_keep.js keepFloor: the dais and its steps, the wall walk
  // and the tower tops, the causeway's paving), under the same rule as the solids' own floors (no higher than a step up,
  // no lower than the reach asked); in the room under the keep only the room's floor counts
  { const sFloor = solids.floor.bind(solids);
    solids.floor = (x, y, z, up = 0.55, reach = 400) => { const a = sFloor(x, y, z, up, reach); if (ROOM.on) return a;
      const f = marks.floor(x, y, z), b = f != null && f <= y + up && f >= y + up - reach ? f : null; return a === null ? b : b === null ? a : Math.max(a, b); }; }
  roomWorld();
  await prog('Waking the witches', 0.95);
  parts = new Particles(scene, Q.bloom ? 6000 : 3000);
  const W = {};
  for (const k of ['io', 'kore']) {
    const m = makeWitch(k); scene.add(m.root);
    if (m.veil) setVeil(m, VEIL_WALK);                    // Altars (Dec 8): she starts with her walking veil, not fully closed
    const sp = world.SPAWN, w = W[k] = { kind: k, m, pos: V3(sp.x + (k === 'io' ? 0 : -2), 0, sp.z + (k === 'io' ? 0 : 2)), vy: 0, yaw: sp.yaw, speed: 0, cd: { dash: 0 }, dashT: 0, ground: true,
      light: 100, invT: 0, hurtT: 0, regenWait: 0, faint: 0, combo: 0, comboT: 0 };
    w.pos.y = world.h(w.pos.x, w.pos.z);
    // a soft light that walks with her (as play.js and experiment 1: Coven's materials were lit by Coven's own scenes)
    w.lamp = new THREE.PointLight(k === 'io' ? '#ffe2c0' : '#f4d4ff', 5, 8, 1.5); w.lamp.position.set(0.5, 2.0, 2.2); m.root.add(w.lamp);
  }
  player = W.io; ally = W.kore; S.camYaw = world.SPAWN.yaw;
  // Altars (Mirrormere, step 3 stage A): growing: the arriving state, the one altar, the camp altars, the finds, the great
  // altar, saving (heart_growth.js). Casting, the lessons, the animals and the fights are later stages and steps
  await prog('Setting out the altars', 0.97);
  growth = new HeartGrowth({ scene, world, solids, marks, parts, camera, renderer, U, S, input, touch: TOUCH, preset, toast: (m, ms) => toast(m, ms), player: () => player, ally: () => ally,
    pause: () => ISLE.pause(), resume: () => ISLE.resume(), goRoom: down => goRoom(down), get inRoom() { return ROOM.on; } });
  growth.build();
  // Altars (Mirrormere, step 3 stage B): casting in the world (heart_cast.js: the Cast button and chooser, Moonstep on the
  // lake, the Rite of the Still Mere at the stones, Reedbreath and the view under the water), as Home Isle's isle_play.js
  // starts its IsleCast
  cast = growth.cast = new HeartCast(growth.p, growth);
  if (growth.savedCast) { cast.load(growth.savedCast); cast.told = { ...cast.told, ...growth.savedCastTold }; }
  // Altars (Mirrormere, step 3 stage C): the lessons, as Home Isle's isle_play.js starts its IsleLessons (on for players; in the
  // tests only with &lessons, so the earlier tests run as they were written)
  lessons = growth.lessons = new HeartLessons(growth.p, growth, cast, { on: !QS.has('test') || QS.has('lessons') });
  lessons.load(growth.savedLessons, !!growth.loaded);
  if (lessons.on) { growth.told.tip = 1; S.leapHint = S.windHint = true; }      // the lessons teach these instead (the opening line is the first lesson's first step)
  // Altars (Heartisle, step 4): the animals (on for players; in the tests only with &creatures), as Mirrormere's mere_play.js
  const flash = () => { const h = $('#hurt'); if (h) { h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); } };
  for (const id of ['hurt', 'fade']) if (!document.getElementById(id)) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }
  if (!QS.has('test') || QS.has('creatures')) {
    await prog('Waking the creatures', 0.98);
    beasts = growth.beasts = cast.beasts = new HeartBeasts(growth.p, growth, cast, { hurtFlash: flash, fade: on => $('#fade').classList.toggle('on', on) });
    await beasts.load();
  }
  // Altars (Heartisle, step 4): staged fights (snarls at random), the ten Blight Wraiths at the towers' feet, the last gate
  // and the Gnaw's Cold Heart; in the tests only with &fights, random fights only with &encounters
  if (!QS.has('test') || QS.has('fights')) {
    await prog('The Cold Heart stirs', 0.99);
    fight = growth.fight = new HeartFight(growth.p, growth, cast, beasts, { hurtFlash: flash });
    await fight.load();
    if (QS.has('test') && !QS.has('encounters')) fight.noRandom = true;
  }
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.42, 0.35, 1.05); bloom.enabled = Q.bloom; composer.addPass(safeBloom(bloom));
  composer.addPass(new OutputPass());
  mood = new Mood({ U, scene, hemi: hemiL, moon: moonL, bloom, renderer, Q, corrupt: DATA.corrupt });
  parts.mat.uniforms.uScale.value = innerHeight * 0.6; world.ffMat.uniforms.uScale.value = innerHeight;
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  const cam0 = camera; cam0.position.set(world.SPAWN.x, world.h(world.SPAWN.x, world.SPAWN.z) + 3, world.SPAWN.z); cam0.updateMatrixWorld();
  world.readyTerrain(cam0, new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam0.projectionMatrix, cam0.matrixWorldInverse)));
  thinGrass();
  bindInput();
  $('#loading').classList.add('gone'); $('#hud').classList.remove('gone');
  if (TOUCH) $('#touch').classList.remove('gone');
  S.started = true; clock = new THREE.Timer(); S.loadSeconds = (performance.now() - t0) / 1000;
  // Altars (panel): the hidden test panel, and what it may hold and change. Altars: and the frame cap switch
  PANEL = makePanel({ S, Q, world, scene, renderer, composer, bloom, parts, U, TOUCH, camera, toast, oldTrees: OLD_TREES, label: LABEL[preset], title: 'Heartisle test',
    player: () => player, ally: () => ally, beasts: () => beasts, where: () => `${Math.round(player.pos.x)}, ${Math.round(player.pos.z)} · ${world.place.where(world, player.pos)}`,
    getCap: () => S.cap, setCap, sea, marks: () => marks,      // Altars (Mirrormere, step 2): the places (the panel's Landmarks switch)
    setWitchLevel, prepareLevel, setKoreCloth, koreCloth: () => koreCloth(), hold: panelHold, release: panelRelease, startGlide: panelGlideStart, stopGlide: panelGlideStop,
    extra: () => growth.panelBox() });       // Altars (Mirrormere, step 3 stage A): the growing switches
  { const ph = panelHash(); if (ph) PANEL.restore(ph); }
  // Altars (Heartisle): the chapter's title card, "Chapter XI / The Eleventh Altar", once each arrival (game/shared/journey.js;
  // in the tests only with &card)
  if (!QS.has('test') || QS.has('card')) Journey.card('heartisle'); else toast('The Heartisle.', 3600);
  if (!QS.has('test')) requestAnimationFrame(loop);
  window.__ready = true;
}

// the meadow's grass thinning, unchanged: each patch's blades are in random order, so drawing only the first share of them
// thins it evenly. Half of the meadow's first step (Chris, Dec 8: "reduce the amount of grass by half ... as long as
// there's enough grass to like show wind effects"): 42.5% of the near ring's blades and 27.5% of the far ring's.
const GRASS_OLD = QS.get('grass') === 'old', GRASS_HALF = GRASS_OLD ? 1 : 0.5;
function thinGrass() {
  for (const [g, k] of [[world.gNear, Q.keepNear], [world.gFar, Q.keepFar]]) g.mesh.geometry.setDrawRange(0, Math.floor(g.blades * k * GRASS_HALF) * 15);
}

// Altars (Mirrormere, look pass, Dec 12): the haze. Coven's dusk haze (its colour unchanged) is as thick as Home Isle's,
// which was set for a valley over 2 km across that ends in open sea. Mirrormere's crater is about 1 km across, so at that
// thickness the far shore (300 to 900 m off) sank halfway into it and read pale grey-lilac. Here it is thinner, so the
// far slopes keep their dark pines and the rim stands against the sky. Each frame, after the dusk's own numbers are set
// (look.js Mood, shared, not changed); the test panel's Haze switch still turns it off after this.
const HAZE = 0.5;
function lookHaze() { U.uFogDensity.value *= HAZE; if (scene.fog) scene.fog.density = U.uFogDensity.value * 0.9; }

// Altars (Mirrormere, look pass 2, Dec 12): a tree the camera stands inside is not drawn. Pass 1 drew the camera in to her
// whenever the line from her head to the camera crossed any crown; in this pine forest that was nearly always (the camera
// 1.5 m behind her in 107 of 160 forest views; switched off by the coordinator). This rule never moves the camera: only
// when the camera itself is inside a crown is that one tree left out of the picture, and it comes back once the camera is
// 1.5 m clear of it. Each crown's shape is measured from the tree models (TREE_CROWN: how far the branches reach at a
// low height and at a high one, times the tree's size, and half a metre more for the needles' tips). The tree stays
// solid to walk into (only the drawing leaves it out: the trees' lists are swapped back at once). Computer side only.
const TREE_CROWN = { ...MAP_CROWN, c_fir0: [4.8, 0, 0.3, 14.7], c_fir1: [4.4, 0, 0.3, 13.4], c_birch0: [4.5, 1.5, 7.0, 12], c_birch1: [4.5, 1.5, 7.0, 12], c_oak0: [5, 2.5, 5, 12], c_oak1: [5, 2.5, 5, 12], willow: [6.2, 0, 5.6, 7.5], cap: [3, 4, 3, 9], pine: [3.6, 1, 0.3, 14] };      // (pine: Eleven Altars' own, with the panel's old trees)
const CAMTREE = { hidden: new Map(), sig: '', n: 0 };
function camTrees(c) {
  const W = world, K = W.kinds; if (!K) return;
  if (S.noCamTrees) { if (CAMTREE.hidden.size) { CAMTREE.hidden = new Map(); CAMTREE.sig = ''; W.dirtyKinds = true; } return; }      // (a test switch: the rule off, for before-and-after pictures)
  const CELL = W.CELL, CN = W.CN, H0 = W.HALF, ci = Math.floor((c.x + H0) / CELL), cj = Math.floor((c.z + H0) / CELL), want = new Map();
  for (const [name, [r0, y0, r1, y1]] of Object.entries(TREE_CROWN)) {
    const k = K[name]; if (!k || !k.cells) continue;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      if (i < 0 || j < 0 || i >= CN || j >= CN) continue; const cell = j * CN + i;
      for (const idx of k.cells[cell]) {
        const P = k.pos, sc = P[idx * 4 + 3], dx = c.x - P[idx * 4], dz = c.z - P[idx * 4 + 2], d2 = dx * dx + dz * dz; if (d2 > 49 * sc * sc) continue;
        const ty = P[idx * 4 + 1], yb = ty + y0 * sc, yt = ty + y1 * sc, key = name + ':' + idx, more = CAMTREE.hidden.has(key) ? 1.5 : 0;
        if (c.y > yt + 0.3 + more || c.y < ty - 1) continue;
        const rr = (c.y < yb ? 0.5 : r0 + (r1 - r0) * Math.min(1, Math.max(0, (c.y - yb) / (yt - yb)))) * sc + 0.5 + more;
        if (d2 < rr * rr) want.set(key, { name, idx, cell });
      }
    }
  }
  const sig = [...want.keys()].sort().join(',');
  if (sig !== CAMTREE.sig) { CAMTREE.sig = sig; CAMTREE.hidden = want; CAMTREE.n++; W.dirtyKinds = true; }
}
// draw the trees as they are, without the ones the camera is inside (their lists are put back at once)
function kindsWithout(fn) {
  if (!CAMTREE.hidden.size) return fn();
  const K = world.kinds, by = new Map(), keep = [];
  for (const h of CAMTREE.hidden.values()) { const key = h.name + ':' + h.cell; if (!by.has(key)) by.set(key, { k: K[h.name], cell: h.cell, out: new Set() }); by.get(key).out.add(h.idx); }
  for (const b of by.values()) { const a = b.k.cells[b.cell]; keep.push([b.k, b.cell, a]); b.k.cells[b.cell] = a.filter(i => !b.out.has(i)); }
  try { return fn(); } finally { for (const [k, cell, a] of keep) k.cells[cell] = a; }
}

// ---------------------------------------------------------------- input
function bindInput() {
  const cv = renderer.domElement;
  addEventListener('keydown', e => {
    input.keys[e.code] = true;
    if (e.code === 'Space') { input.jump = true; e.preventDefault(); }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') dash(player);
    if (e.code === 'KeyQ') swap();
    if (e.code === 'KeyT') setTalk(!S.talking);
    if (e.code === 'Tab') { e.preventDefault(); $('#stats').classList.toggle('more'); }
  });
  addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space') input.jump = false; });
  let down = null;
  cv.addEventListener('mousedown', e => { if (document.pointerLockElement === cv) return; down = { x: e.clientX, y: e.clientY }; });
  addEventListener('mousemove', e => { if (document.pointerLockElement === cv || down) look(e.movementX, e.movementY); });
  addEventListener('mouseup', () => { if (down && !document.pointerLockElement && !S.talking) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (_) { } } down = null; });
  cv.addEventListener('wheel', e => { S.camDist = Math.max(3, Math.min(16, S.camDist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: true });
  const joy = $('#joy'), knob = $('#knob'), touches = {};
  cv.addEventListener('touchstart', e => {
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.45 && !touches.joy) { touches.joy = { id: t.identifier, x: t.clientX, y: t.clientY }; joy.style.left = t.clientX - 60 + 'px'; joy.style.top = t.clientY - 60 + 'px'; joy.classList.add('on'); }
      else touches[t.identifier] = { x: t.clientX, y: t.clientY };
    }
    e.preventDefault();
  }, { passive: false });
  cv.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (touches.joy && t.identifier === touches.joy.id) {
        let dx = t.clientX - touches.joy.x, dy = t.clientY - touches.joy.y; const l = Math.hypot(dx, dy), m = 50;
        if (l > m) { dx *= m / l; dy *= m / l; }
        knob.style.transform = `translate(${dx}px,${dy}px)`; input.x = dx / m; input.y = -dy / m;
      } else if (touches[t.identifier]) { const o = touches[t.identifier]; look((t.clientX - o.x) * 1.4, (t.clientY - o.y) * 1.4); o.x = t.clientX; o.y = t.clientY; }
    }
    e.preventDefault();
  }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (touches.joy && t.identifier === touches.joy.id) { touches.joy = null; input.x = input.y = 0; knob.style.transform = ''; joy.classList.remove('on'); } else delete touches[t.identifier]; } };
  cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  const btn = (id, fn, up) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); fn(); b.classList.add('press'); }, { passive: false }); b.addEventListener('touchend', e => { e.preventDefault(); b.classList.remove('press'); up && up(); }); b.addEventListener('click', fn); };
  btn('#bJump', () => { input.jump = true; }, () => { input.jump = false; });
  btn('#bDash', () => dash(player));
  $('#bTalk').addEventListener('click', () => setTalk(!S.talking));
  $('#bSwap').addEventListener('click', swap);
  $('#stats').addEventListener('click', () => { if (PANEL) PANEL.toggle(); else $('#stats').classList.toggle('more'); });   // Altars (panel): the numbers open the test panel (Tab still shows the little extra line)
}
function swap() { if (S.talking || S.panelBusy) return; [player, ally] = [ally, player]; LES('swap'); $('#bSwap').textContent = player.kind === 'io' ? 'Io' : 'Kore'; toast(player.kind === 'io' ? 'Io' : 'Kore', 1200); }
function look(dx, dy) { if (S.talking || S.panelBusy) return; S.camYaw -= dx * 0.0042; S.camPitch = Math.max(-0.35, Math.min(1.25, S.camPitch + dy * 0.0035)); }
function camFwd() { return V3(Math.sin(S.camYaw), 0, Math.cos(S.camYaw)); }
function moveVec() {
  let ix = input.x, iy = input.y; const K = input.keys;
  if (K.KeyW || K.ArrowUp) iy += 1; if (K.KeyS || K.ArrowDown) iy -= 1; if (K.KeyA || K.ArrowLeft) ix -= 1; if (K.KeyD || K.ArrowRight) ix += 1;
  const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
  const f = camFwd(), r = V3(-Math.cos(S.camYaw), 0, Math.sin(S.camYaw));
  return f.multiplyScalar(iy).addScaledVector(r, ix);
}

// ---------------------------------------------------------------- Talk (Altars: the cheap extra)
// The camera comes close and side-on to the two witches, they turn to each other, Kore's veil goes half see-through and
// each plays her own talking move. Pressing Talk again (or moving) returns to walking, with the veil closed.
function setTalk(on) {
  if (on === S.talking || (on && S.panelBusy)) return;
  if (on && (!player.ground || !ally.ground || Math.hypot(player.pos.x - ally.pos.x, player.pos.z - ally.pos.z) > 6)) { toast('Stand together on the ground to talk.', 1800); return; }
  S.talking = on; $('#bTalk').classList.toggle('on', on);
  const kore = player.kind === 'kore' ? player : ally;
  setVeil(kore.m, on ? VEIL_TALK : VEIL_WALK);
  if (on) {
    const dx = ally.pos.x - player.pos.x, dz = ally.pos.z - player.pos.z, L = Math.hypot(dx, dz) || 1;
    // they stand 1.7 m apart, facing each other
    const mx = (player.pos.x + ally.pos.x) / 2, mz = (player.pos.z + ally.pos.z) / 2, ux = dx / L, uz = dz / L;
    ally.pos.x = mx + ux * 0.85; ally.pos.z = mz + uz * 0.85; player.pos.x = mx - ux * 0.85; player.pos.z = mz - uz * 0.85;
    ally.pos.y = world.h(ally.pos.x, ally.pos.z); player.pos.y = world.h(player.pos.x, player.pos.z);
    player.yaw = Math.atan2(ux, uz); ally.yaw = Math.atan2(-ux, -uz);
    // side-on: the camera on whichever side the camera already is, a little below Io's eyes (her brim, report: 20 cm under)
    const sx = -uz, sz = ux, side = (camera.position.x - mx) * sx + (camera.position.z - mz) * sz >= 0 ? 1 : -1;
    S.talkCam = { mx, mz, sx: sx * side, sz: sz * side };
    talk(player.m, true); talk(ally.m, true);
  } else { talk(player.m, false); talk(ally.m, false); }
}

// ---------------------------------------------------------------- moving (main.js's stepWitch, as region play.js cuts it, with main.js's structures and updrafts)
function dash(w) {
  if (w.cd.dash > 0 || S.talking || S.panelBusy) return;
  w.cd.dash = 1.0; w.dashT = 0.22; if (w === player) LES('dash');
  let f = moveVec(); if (f.lengthSq() < 0.01) f = V3(Math.sin(w.yaw), 0, Math.cos(w.yaw));
  w.dashDir = f.normalize();
  parts.burst(w.pos.clone().add(V3(0, 1, 0)), w.kind === 'io' ? COL.io : COL.kore, 24, 3, 0.35, 0.5);
}
const LES = (n, d) => { if (lessons) lessons.emit(n, d); };      // Altars (step 3e): what the player did, for the lessons
function moonleap(w) {
  if (w === player) LES('moonleap');
  w.vy = 24; w.soar = true; w.leapUsed = true; w.ground = false;
  w.flyV = V3(Math.sin(w.yaw), 0, Math.cos(w.yaw)).multiplyScalar(Math.max(4, w.speed));
  const c1 = w.kind === 'io' ? COL.ioB : COL.koreB, c2 = w.kind === 'io' ? COL.free : COL.kore;
  parts.ring(w.pos.clone().add(V3(0, 0.2, 0)), c1, 60, 0.5, 9, 0.5, 0.8);
  for (let k = 0; k < 50; k++) parts.emit(w.pos.x + (Math.random() - 0.5) * 0.8, w.pos.y + Math.random(), w.pos.z + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 2, -2 - Math.random() * 6, (Math.random() - 0.5) * 2, Math.random() < 0.5 ? c1 : c2, 0.45, 1.2, 0.6);
  if (w === player && !S.leapHint) { S.leapHint = true; toast('Moonleap! Hold jump to glide, let go to drop faster, dash to swoop.', 4000); }
}
function stepWitch(w, dt, want, jumpHeld) {
  for (const k in w.cd) w.cd[k] = Math.max(0, w.cd[k] - dt);
  // Altars (step 3): main.js's timers: unhurt a moment after a hit, her light coming back, the other witch's faint
  w.invT -= dt; w.hurtT -= dt; w.regenWait -= dt; w.comboT -= dt;
  if (w.faint > 0) { w.faint -= dt; w.m.root.visible = false;
    if (w === ally && w.faint <= 0) { w.light = 60; w.pos.copy(player.pos).add(V3(-2, 0, -2)); w.pos.y = world.h(w.pos.x, w.pos.z); w.ground = true; w.soar = false; w.m.root.visible = true; parts.burst(w.pos.clone().add(V3(0, 1, 0)), COL.kore, 40, 4, 0.4, 0.8); }
    return; }
  if (w.regenWait <= 0) w.light = Math.min(100, w.light + dt * 5);
  let v = want.clone();
  if (w.soar && !w.ground) {
    const tv = want.clone().multiplyScalar(15 / 7); if (tv.lengthSq() < 0.01) tv.copy(w.flyV || V3()).multiplyScalar(0.6);
    w.flyV = (w.flyV || V3()).lerp(tv, Math.min(1, dt * 1.6)); v = w.flyV.clone();
    if (Math.random() < dt * 40) parts.emit(w.pos.x + (Math.random() - 0.5) * 0.6, w.pos.y + 0.6 + Math.random(), w.pos.z + (Math.random() - 0.5) * 0.6, -v.x * 0.1, 0.2, -v.z * 0.1, w.kind === 'io' ? (Math.random() < 0.5 ? COL.ioB : COL.free) : (Math.random() < 0.5 ? COL.koreB : COL.kore), 0.35, 1.4, 0.4);
  }
  if (w.dashT > 0) { w.dashT -= dt; v = w.dashDir.clone().multiplyScalar(w.soar ? 26 : 19); if (w.soar) w.flyV = v.clone().multiplyScalar(0.8); }
  if (w.knock) { v.add(w.knock); w.knock.multiplyScalar(Math.exp(-dt * 6)); if (w.knock.length() < 0.2) w.knock = null; }   // Altars (step 3): knocked back by a lunge (main.js)
  const wl = world.wlAt(w.pos.x, w.pos.z);
  const moonF = cast ? cast.waterFloor(w) : -1e9;      // Altars (stage B): Moonstep: the water bears her (fieldspells.js)
  const swim = w.ground && world.h(w.pos.x, w.pos.z) < wl - 0.9 && moonF < -1e8; if (swim) v.multiplyScalar(0.6);
  // the wind at the wall (the region kit's): it blows straight back in, harder the nearer the border
  const wind = world.windAt(w.pos.x, w.pos.z); w.wind = wind.s;
  if (wind.s > 0) {
    const into = -(v.x * wind.x + v.z * wind.z);
    if (into > 0) { v.x += wind.x * into * wind.s; v.z += wind.z * into * wind.s; }
    v.x += wind.x * wind.s * WIND.speed; v.z += wind.z * wind.s * WIND.speed;
    if (w.soar && w.flyV) { w.flyV.x += wind.x * wind.s * WIND.speed * dt * 2; w.flyV.z += wind.z * wind.s * WIND.speed * dt * 2; }
  }
  const nx = w.pos.x + v.x * dt, nz = w.pos.z + v.z * dt, sfN = solids.floor(nx, w.pos.y, nz, 0.55, 2.5);
  if (world.h(nx, nz) > world.wlAt(nx, nz) - 0.9 || w.dashT > 0 || !w.ground || swim || moonF > -1e8 || (sfN !== null && sfN > WL - 0.9)) stepTo(w, nx, nz, solids);
  world.holdInside(w.pos);
  world.collide(w.pos, 0.35);
  if (solids.push(w.pos, 0.35, 1.6) && w.vy > 0) w.vy = 0;           // Altars (main.js): the tower's walls
  const sf = solids.floor(w.pos.x, w.pos.y, w.pos.z, w.ground ? 0.55 : 0.15);
  const g = Math.max(world.h(w.pos.x, w.pos.z), world.wlAt(w.pos.x, w.pos.z) - 0.9 - (cast ? cast.sink() : 0), sf ?? -1e9, cast ? cast.waterFloor(w) : -1e9);      // Altars (Mirrormere, stage B): Reedbreath takes both witches under (Eleven Altars' swimFloor: the swimming depth less the sink)
  // Altars (main.js): updraft wells: the wind lifts her, and she can Moonleap again from the top
  const up = marks ? marks.updraft(w.pos) : null;         // Altars (step 2): the four wells (isle_marks.js). Altars (Mirrormere): none
  if (w === player && !up) w.inUp = false;
  if (up) { if (w.ground) { w.ground = false; w.vy = Math.max(w.vy, 5); } w.soar = true; w.lifted = true; w.leapUsed = false; w.pos.x += (up.x - w.pos.x) * Math.min(1, dt * 0.8); w.pos.z += (up.z - w.pos.z) * Math.min(1, dt * 0.8);
    if (w === player && !w.inUp) { w.inUp = true; LES('updraft'); }
    if (w === player && !S.windHint) { S.windHint = true; toast('An updraft! Ride it up, then hold jump to glide, or Moonleap from the top.', 4200); } }
  if (jumpHeld && w === player && !w.jumpLatch) {
    w.jumpLatch = true;
    if (w.ground) { w.vy = 7.8; w.ground = false; parts.burst(w.pos.clone(), COL.free, 10, 2, 0.3, 0.4); LES('jump'); }
    else if (!w.leapUsed) moonleap(w);
  }
  if (!jumpHeld) w.jumpLatch = false;
  // Altars (step 3e): for the lessons: gliding (once a flight), and a long fall without gliding (once a fall)
  if (w === player) { if (w.ground) { w.airTop = w.pos.y; w.glideTold = w.fellTold = false; } else { w.airTop = Math.max(w.airTop ?? w.pos.y, w.pos.y);
    if (jumpHeld && w.vy < 0 && !w.glideTold) { w.glideTold = true; LES('glide'); }
    if (!jumpHeld && w.vy < -6 && w.airTop - w.pos.y > 14 && !w.fellTold) { w.fellTold = true; LES('fell'); } } }
  if (!w.ground) {
    if (w.soar) {
      if (w.vy > 0) w.vy -= 13 * dt;
      else if (jumpHeld) { w.vy += (-2.4 - w.vy) * Math.min(1, dt * 3); }
      else { w.vy -= 14 * dt; w.vy = Math.max(w.vy, w.dashT > 0 ? -10 : -7.5); }
    } else { const glide = jumpHeld && w.vy < 0; w.vy -= (glide ? 4 : 20) * dt; if (glide) w.vy = Math.max(w.vy, -2.2); }
    if (up) { const wantV = w.pos.y < up.top - 3 ? 16 * (0.4 + 0.6 * up.k) : Math.max(0, (up.top - w.pos.y) * 4); w.vy += (wantV - w.vy) * Math.min(1, dt * 2.5); }
    const prevY = w.pos.y;
    w.pos.y += w.vy * dt;
    let gl = g; if (w.vy < 0) { const s2 = solids.floor(w.pos.x, prevY, w.pos.z, 0.15, prevY - w.pos.y + 1); if (s2 !== null) gl = Math.max(gl, s2); }
    if (w.pos.y <= gl) { if (w.soar) parts.ring(V3(w.pos.x, gl + 0.2, w.pos.z), w.kind === 'io' ? COL.ioB : COL.koreB, 40, 0.4, 6, 0.4, 0.6); w.pos.y = gl; w.ground = true; w.vy = 0; w.soar = false; w.leapUsed = false; }
  } else { if (g < w.pos.y - 0.6) { w.ground = false; w.vy = 0; } else { w.pos.y = g; w.leapUsed = false; } }
  if (w.ground) w.lifted = false;      // Altars (Dec 10): she stands again: a bridge can be spun from her next leap
  const hs = Math.hypot(v.x, v.z); w.speed = hs;
  if (hs > 0.3 && w.m.cast <= 0.3) { const d = ((Math.atan2(v.x, v.z) - w.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; w.yaw += d * Math.min(1, dt * 12); }   // Altars (step 3): she keeps facing what she cast at a moment (main.js)
  if (hs > 1.5 && w.m.cast <= 0.3 && w.m.coven.busy && !S.talking) stopMove(w.m);      // Altars (step 3): a cure's or a strike's move stops when she runs on, so she never slides
  w.m.root.position.copy(w.pos); w.m.root.rotation.y = w.yaw;
  // Altars (glide): tell her pose what she is doing in the air. She FLIES (the flying posture) when she glides: jump held
  // while falling, or soaring after a Moonleap or an updraft once she is no longer going up fast. Going up, or plain falling,
  // she holds the lighter upright pose. Dashing or dropping fast (jump let go while soaring) tips her a little further.
  const air = { glide: !w.ground && (w.soar ? w.vy < 3 : (jumpHeld && w.vy < 0)), vy: w.ground ? 0 : w.vy, speed: hs, dash: w.dashT > 0, dive: !!w.soar && !jumpHeld && w.vy < -3, low: w.pos.y - g };
  animateWitch(w.m, dt, w.soar ? 0 : hs, !w.ground, S.t, air);
  const fk = w.flyK = (w.flyK || 0) + ((w.soar && !w.ground ? 1 : 0) - (w.flyK || 0)) * Math.min(1, dt * 4);
  w.m.root.rotation.x = GLIDE.old ? fk * (w.vy > 0 ? 0.15 : 0.55) : 0;       // Altars (glide): the old stiff tip only with ?glide=old; the new pose tips her about her waist (coven_chars.js)
}
// Kore (or Io) following: main.js's allyAI, cut to walking, catching up when you climb, and flying beside you
function allyStep(dt) {
  if (ally.faint > 0) { stepWitch(ally, dt, V3(), false); return; }      // Altars (step 3): overwhelmed, she is gone a while (main.js)
  const a = ally, p = player, side = V3(-Math.cos(S.camYaw), 0, Math.sin(S.camYaw));
  const goal = p.pos.clone().addScaledVector(V3(Math.sin(p.yaw), 0, Math.cos(p.yaw)), -2.4).addScaledVector(side, 2.2);
  const d = Math.hypot(goal.x - a.pos.x, goal.z - a.pos.z);
  const pop = (at) => { a.pos.copy(at); a.vy = 0; a.ground = true; a.soar = false; parts.burst(a.pos.clone().add(V3(0, 1, 0)), a.kind === 'io' ? COL.io : COL.kore, 30, 4, 0.4, 0.8); };
  if (!p.soar && p.ground && Math.abs(p.pos.y - a.pos.y) > 3.5 && d < 60) { a.lagT = (a.lagT || 0) + dt; if (a.lagT > 1.2) { a.lagT = 0;
    const fl = solids.floor(goal.x, p.pos.y, goal.z, 0.8, 3), ok = fl !== null && Math.abs(fl - p.pos.y) < 1;
    pop(ok ? V3(goal.x, fl, goal.z) : p.pos.clone().add(V3(Math.sin(p.yaw) * -0.9, 0, Math.cos(p.yaw) * -0.9))); } } else a.lagT = 0;
  if (d > 45) { const fl = solids.floor(goal.x, p.pos.y, goal.z, 0.8, 3); world.holdInside(goal); pop(V3(goal.x, Math.max(world.h(goal.x, goal.z), fl !== null && Math.abs(fl - p.pos.y) < 2 ? fl : -1e9), goal.z)); }
  if (p.soar && !p.ground) {
    const tgt = V3(goal.x, p.pos.y - 0.4 + Math.sin(S.t * 1.3) * 0.4, goal.z), dv = tgt.sub(a.pos); a.pos.addScaledVector(dv, Math.min(1, dt * 2.5));
    const hv = Math.hypot(dv.x, dv.z); if (hv > 0.2) a.yaw += ((((Math.atan2(dv.x, dv.z) - a.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI)) * Math.min(1, dt * 6);
    a.vy = 0; a.ground = false; a.soar = true; a.m.root.position.copy(a.pos); a.m.root.rotation.y = a.yaw; a.m.root.rotation.x = GLIDE.old ? 0.45 : 0; animateWitch(a.m, dt, 0, true, S.t, { glide: p.vy < 3, vy: p.vy, speed: Math.max(p.speed, Math.min(15, hv * 2.5)), dash: p.dashT > 0, dive: false }); return;   // Altars (glide): the follower flies in the same poses
  }
  if (a.soar) a.vy = Math.min(a.vy, 0);
  const want = d > 1.2 ? V3(goal.x - a.pos.x, 0, goal.z - a.pos.z).normalize().multiplyScalar(Math.min(10, d * 2.2)) : V3();
  // Altars (Mirrormere, step 3 stage A): she follows into the water. A witch on the ground steps only where the water is
  // shallow (the region kit's rule), so at the edge of deep water the follower stopped and stayed on the shore while Io
  // swam off (the coordinator, step 1: 34 to 40 m behind after 3 of 16 crossings). Here, when her next step is into deep
  // water and Io is in the water or the place she is making for is, she hops in as Io does (the same jump), and swims
  // And, as a player does, when she has been held in one spot for a third of a second while Io is in the water (a shelf's
  // lip, a stone), she hops (at most once a second)
  a.hopWait = Math.max(0, (a.hopWait || 0) - dt);
  const deep = (x, z) => world.h(x, z) < world.wlAt(x, z) - 0.9, pIn = deep(p.pos.x, p.pos.z) || (!p.ground && world.h(p.pos.x, p.pos.z) < world.wlAt(p.pos.x, p.pos.z));
  if (a.ground && d > 1.2 && player.faint <= 0 && !a.hopWait) {
    const nx = a.pos.x + want.x * 0.12, nz = a.pos.z + want.z * 0.12, swimming = deep(a.pos.x, a.pos.z), sf = solids.floor(nx, a.pos.y, nz, 0.55, 2.5);
    const held = (a.heldT || 0) > 0.33 && d > 3 && pIn;
    if ((!swimming && deep(nx, nz) && (pIn || deep(goal.x, goal.z)) && (sf === null || sf < world.wlAt(nx, nz) - 0.9)) || held) { a.vy = 7.8; a.ground = false; a.hops = (a.hops || 0) + 1; a.hopWait = 1; a.heldT = 0; }
  }
  const was = a.pos.clone();
  stepWitch(a, dt, want, false);
  a.heldT = a.ground && want.lengthSq() > 1 && Math.hypot(a.pos.x - was.x, a.pos.z - was.z) < want.length() * dt * 0.15 ? (a.heldT || 0) + dt : 0;
}
function holdTalk(dt) {   // while talking they stand still, facing each other, and keep talking
  for (const w of [player, ally]) { w.m.root.position.copy(w.pos); w.m.root.rotation.y = w.yaw; w.m.root.rotation.x = 0; animateWitch(w.m, dt, 0, false, S.t, AIR0); if ((w.talkT = (w.talkT || 0) + dt) > 0.5) { w.talkT = 0; talk(w.m, true); } }
  if (moveVec().lengthSq() > 0.04 || input.jump) setTalk(false);
}

// ---------------------------------------------------------------- Altars (panel): what the test panel may do to the witches
// Coven's lighter level of both witches, made once when first asked for and kept, so switching back and forth is instant.
// The model is swapped in place: where she stands, her lamp, her veil's setting all carry over.
// Altars (cloth): Kore's full model is kept twice once the panel asks for it, with the new cloth and with the old, so
// "Kore's cloth: New / Old" swaps her the same way. (Coven's lighter level has its own cloth and is not affected.)
function koreCloth() { if (!S.koreCloth) { const k = player.kind === 'kore' ? player : ally; S.koreCloth = k.m.coven.clothKind === 'old' ? 'old' : 'new'; } return S.koreCloth; }
const modelKey = (w, level) => level + (w.kind === 'kore' && level === 'full' && koreCloth() === 'old' ? '+oldcloth' : '');
function prepareLevel(level) {
  for (const w of [player, ally]) {
    w.models = w.models || { [(w.m.level || 'full') + (w.kind === 'kore' && (w.m.level || 'full') === 'full' && w.m.coven.clothKind === 'old' ? '+oldcloth' : '')]: w.m };
    const key = modelKey(w, level); if (!w.models[key]) w.models[key] = makeWitch(w.kind, level, w.kind === 'kore' && level === 'full' ? koreCloth() : undefined);
  }
}
function setKoreCloth(kind) { koreCloth(); kind = kind === 'old' ? 'old' : 'new'; if (S.koreCloth === kind) return; S.koreCloth = kind; setWitchLevel(S.witchLevel || 'full'); }
function setWitchLevel(level) {
  prepareLevel(level);
  for (const w of [player, ally]) {
    const old = w.m, m = w.models[modelKey(w, level)]; if (old === m) continue;
    stopMove(old); scene.remove(old.root); if (old.fx && old.fx.parent) old.fx.parent.remove(old.fx);
    scene.add(m.root);                                     // (Kore's spell lights come along by themselves: coven_chars.js)
    if (w.lamp) { old.root.remove(w.lamp); m.root.add(w.lamp); }
    m.root.position.copy(w.pos); m.root.rotation.y = w.yaw; m.shown = null; m.air = false;
    if (m.veil) setVeil(m, S.talking ? VEIL_TALK : VEIL_WALK);
    w.m = m;
  }
  S.witchLevel = level;
}
// the test: she stands still where she is (on the ground), nothing can hurt her, no fight starts, and touches do nothing
function panelHold() {
  setTalk(false); input.x = input.y = 0; input.jump = false; input.keys = {};
  const keep = { camYaw: S.camYaw, camPitch: S.camPitch, camDist: S.camDist, w: [] };
  for (const w of [player, ally]) {
    if (!w.ground) { let g = Math.max(world.h(w.pos.x, w.pos.z), world.wlAt(w.pos.x, w.pos.z) - 0.9); const sf = solids.floor(w.pos.x, w.pos.y, w.pos.z, 0.15, 80); if (sf !== null) g = Math.max(g, sf); w.pos.y = g; w.ground = true; w.soar = false; w.vy = 0; w.flyV = null; }
    stopMove(w.m); w.invT = 1e9; w.knock = null; w.dashT = 0;
    keep.w.push({ w, pos: w.pos.clone(), yaw: w.yaw });
  }
  S.hold = true; S.panelBusy = true;
  return keep;
}
function panelRelease(keep) { S.hold = false; S.panelBusy = false; S.panelGlide = null; for (const k of keep.w) k.w.invT = 0; S.snap = true; }
// gliding: she rises to 12 m over the ground and glides at 9 m a second round a circle 24 m across from where she stood
// (about one turn every 17 seconds), in the game's own flying pose, Kore flying beside her as she does in play
function panelGlideStart() {
  const p = player, a0 = 0, r = 24;
  S.panelGlide = { cx: p.pos.x - Math.sin(a0) * r, cz: p.pos.z - Math.cos(a0) * r, r, h: 12, speed: 9, ang: a0, y: p.pos.y };
  S.hold = false;
}
function panelGlideStop(keep) {
  S.panelGlide = null;
  for (const k of keep.w) { const w = k.w; w.pos.copy(k.pos); w.yaw = k.yaw; w.ground = true; w.soar = false; w.vy = 0; w.flyV = null; w.dashT = 0; w.m.root.position.copy(w.pos); w.m.root.rotation.set(0, w.yaw, 0); }
  S.camYaw = keep.camYaw; S.camPitch = keep.camPitch; S.camDist = keep.camDist; S.flyCam = 0; S.snap = true; S.hold = true;      // the flying camera's wider view is put back at once too
}
function panelGlide(dt) {
  const G = S.panelGlide, p = player;
  G.ang += dt * G.speed / G.r;
  const x = G.cx + Math.sin(G.ang) * G.r, z = G.cz + Math.cos(G.ang) * G.r;
  const want = Math.max(world.h(x, z), world.wlAt(x, z)) + G.h; G.y += (want - G.y) * Math.min(1, dt * 1.2);
  const yaw = Math.atan2(Math.cos(G.ang), -Math.sin(G.ang));
  p.pos.set(x, G.y, z); p.yaw = yaw; p.soar = true; p.ground = false; p.vy = -1; p.speed = G.speed; p.flyV = V3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(G.speed);
  p.m.root.position.copy(p.pos); p.m.root.rotation.set(0, yaw, 0);
  animateWitch(p.m, dt, 0, true, S.t, { glide: true, vy: -1, speed: G.speed, dash: false, dive: false, low: G.y - want + G.h });
  S.camYaw += ((((yaw - S.camYaw) + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 2);       // the camera follows behind her
  allyStep(dt);
}

// ---------------------------------------------------------------- loop
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), wsph = new THREE.Sphere();
let fpsT0 = performance.now(), fpsN = 0, fps = 0, lastCam = V3(1e9, 0, 0), lastYaw = 99;
// Altars: the frame cap decides which of the screen's refreshes are drawn (pacer.js); the clock measures the time between
function loop(t) { requestAnimationFrame(loop); if (!PACE.tick(t ?? performance.now())) return; clock.update(); frame(Math.min(0.05, clock.getDelta())); }
// Altars (panel): the frame is timed in parts for the test panel (PANEL.mark: milliseconds). Only the clock is read.
const NOW = () => performance.now();
function frame(dt) {
  if (growth) growth.watch();          // Altars (step 3): the game goes on when the Gear screen is closed
  if (lessons) lessons.update();       // Altars (step 3e): the lessons (also while Gear or the altar view pauses the game)
  if (S.paused) return;               // Altars: paused (step 3's staged fight): nothing moves or draws
  const T0 = PANEL ? PANEL.begin() : 0; let t1 = T0;
  S.t += dt; S.frame++; U.uTime.value = S.t;
  if (S.talking) holdTalk(dt);
  else if (S.panelGlide) panelGlide(dt);          // Altars (panel): the test's slow gliding circle
  else if (!S.hold) { stepWitch(player, dt, player.faint > 0 ? V3() : moveVec().multiplyScalar(7), player.faint <= 0 && (input.jump || input.keys.Space)); allyStep(dt); }
  else { for (const w of [player, ally]) { w.m.root.position.copy(w.pos); w.m.root.rotation.y = w.yaw; animateWitch(w.m, dt, 0, !w.ground, S.t, AIR0); } }
  if (PANEL) { const t = NOW(); PANEL.mark('witches', t - t1); t1 = t; }
  windFx(dt);
  gustTick();     // Altars (step 4): a gust rolling across the meadow, when one is sent
  if (!(PANEL && PANEL.off('sparks'))) parts.update(dt);
  if (PANEL) { const t = NOW(); PANEL.mark('sparks', t - t1); t1 = t; }
  mood.update(player.pos.x, player.pos.z, dt);
  lookHaze();      // Altars (Mirrormere, look pass): this crater's thinner haze
  if (PANEL) PANEL.afterMood();       // Altars (panel): haze off, plain sky, the veil switch
  // the camera: the game's follow camera (play.js), pulled in rather than passing through the tower (main.js)
  const tgt = player.pos.clone().add(V3(0, 1.55, 0));
  S.flyCam = (S.flyCam || 0) + ((player.soar && !player.ground ? 1 : 0) - (S.flyCam || 0)) * Math.min(1, dt * 2);
  S.talk += ((S.talking ? 1 : 0) - S.talk) * Math.min(1, dt * 3);
  const fov = 62 + S.flyCam * 10 - S.talk * 22; if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const cp = Math.cos(S.camPitch), off = V3(-Math.sin(S.camYaw) * cp, Math.sin(S.camPitch), -Math.cos(S.camYaw) * cp).multiplyScalar(S.camDist + S.flyCam * 4);
  let want2 = tgt.clone().add(off), look = tgt.clone().add(V3(0, 0.2, 0));
  if (S.talkCam && S.talk > 0.001) {      // Talk: side-on to the two of them, 2.9 m out, 1.32 m up (under Io's brim)
    const T = S.talkCam, gy = (player.pos.y + ally.pos.y) / 2;
    // Altars (Dec 12): on an upright screen the camera stands further back, just far enough that both witches are on it
    // (they stand 0.85 m either side of the middle; 1.25 m keeps Io's brim and Kore's cloak in). On a wide screen
    // (any laptop, a phone on its side) this is still 2.9 m, as before.
    const td = Math.max(2.9, 1.25 / (camera.aspect * Math.tan(20 * Math.PI / 180)));
    const tc = V3(T.mx + T.sx * td, gy + 1.32, T.mz + T.sz * td), tl = V3(T.mx, gy + 1.36, T.mz);
    want2.lerp(tc, S.talk); look.lerp(tl, S.talk);
  }
  want2.y = Math.max(want2.y, world.h(want2.x, want2.z) + 0.6, cast ? cast.camFloor(world.wlAt(want2.x, want2.z) + 0.4) : world.wlAt(want2.x, want2.z) + 0.4);      // Altars (Mirrormere, stage B): with Reedbreath the camera follows her down (Eleven Altars' camFloor)
  if (S.talk < 0.5) {
    for (let i = 1; i <= 12; i++) { const t = i / 12, px = tgt.x + (want2.x - tgt.x) * t, py = tgt.y + (want2.y - tgt.y) * t, pz = tgt.z + (want2.z - tgt.z) * t; if (py < world.h(px, pz) + 0.25) { want2.lerpVectors(tgt, want2, Math.max(0.15, (i - 1) / 12)); break; } }
    const cf = solids.clear(tgt, want2); if (cf < 1) want2.lerpVectors(tgt, want2, Math.max(0.12, cf));
    // Altars (Mirrormere, look pass; the coordinator, Dec 12): pass 1's tree rule (drawing the camera in) was switched off: in
    // this pine forest it drew the camera to 1.5 m behind her in 107 of 160 forest views. Look pass 2 replaces it with a rule
    // that never moves the camera (camTrees, below: a tree the camera stands inside is not drawn)
  }
  if (ROOM.on) roomCam(want2, tgt);      // Altars (Heartisle): in the room under the keep, the camera stays inside its walls and under its roof
  if (S.frame < 3 || S.snap) camera.position.copy(want2); else camera.position.lerp(want2, Math.min(1, dt * (S.talking ? 4 : 12)));
  camera.lookAt(look);
  if (S.freeCam) { camera.position.set(...S.freeCam.pos); camera.lookAt(...S.freeCam.look); }   // a fixed view, for pictures
  camTrees(camera.position);      // Altars (Mirrormere, look pass 2): a tree the camera stands inside is not drawn
  world.sky.position.copy(camera.position);
  U.uCam.value.copy(camera.position); U.uPlayer.value.copy(player.pos); U.uAlly.value.copy(ally.pos);
  camera.updateMatrixWorld();
  if (cast) cast.look();          // Altars (Mirrormere, stage B): the view under the water, when the camera is under (heart_under.js)
  // Altars (Mirrormere, stage B): Kore's cloth is kept above this floor (build.mjs CLOTH_FLOOR): Coven's floor (0.012) on land,
  // just under the lower witch's feet once either is below it (under the lake)
  window.__clothFloor = Math.min(0.012, Math.min(player.pos.y, ally.pos.y) - 0.02);
  if (PANEL) { const t = NOW(); PANEL.mark('camera', t - t1); t1 = t; }
  pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
  // Altars: a witch is drawn only when the camera can see her (MEASURE-SCENE.md: both were always drawn, 1.3 million)
  for (const w of [player, ally]) { wsph.center.set(w.pos.x, w.pos.y + 1, w.pos.z); wsph.radius = 2.4; showWitch(w.m, !S.hideWitches && w.faint <= 0 && !(PANEL && PANEL.hidden(w)) && (S.allWitches || frustum.intersectsSphere(wsph))); }
  { const t = PANEL ? NOW() : 0; world.updateTiles(camera, frustum); if (PANEL) { const t2 = NOW(); PANEL.mark('ground', t2 - t); t1 = t2; } }
  if (camera.position.distanceTo(lastCam) > 1.2 || Math.abs(S.camYaw - lastYaw) > 0.03 || S.frame % 20 === 0 || S.snap || world.dirtyKinds) { world.dirtyKinds = false; kindsWithout(() => world.updateKinds(camera, frustum)); lastCam.copy(camera.position); lastYaw = S.camYaw; }
  if (PANEL) { const t = NOW(); PANEL.mark('plants', t - t1); t1 = t; }
  if (marks) marks.update(dt, camera.position);       // Altars (step 2): which copy of each landmark, and its moving parts
  if (PANEL) { const t = NOW(); PANEL.mark('marks', t - t1); t1 = t; }
  if (growth) growth.update(dt);              // Altars (step 3): the altars, the prompt, XP for places found
  if (cast && growth && !growth.ui.building) cast.update(dt);     // Altars (stage B): bolts and field rites
  if (beasts && growth && !growth.ui.building) beasts.update(dt);     // Altars (step 4): the animals
  if (fight) fight.update(dt);     // Altars (step 4): staged fights
  if (PANEL) { const t = NOW(); PANEL.mark('growth', t - t1); t1 = t; }
  if (sea) sea.update(camera);              // Altars: the open sea follows the camera out to the horizon (Altars (Mirrormere): no sea)
  if (ROOM.on && marks && roomClamp(camera.position)) camera.updateMatrixWorld();      // Altars (Heartisle, wave 2): the fight's camera too stays inside the room
  renderer.info.reset();
  const TD0 = PANEL ? NOW() : 0;
  const bl0 = bloom.enabled; if (ROOM.on) bloom.enabled = false;      // Altars (Heartisle, wave 2): no glow in the room under the keep: on Laptop the Cold Heart's glow turned the whole picture black (the render itself was fine; the Phone setting has no glow and drew it)
  if (!S.noDraw) { if (PANEL) PANEL.draw(); else composer.render(); } else S.skipped = (S.skipped || 0) + 1;     // Altars (step 3): S.noDraw lets a test walk her far without drawing every step. Altars (panel): PANEL.draw is composer.render, or straight to the screen if its switch says so
  bloom.enabled = bl0;
  if (PANEL) PANEL.end(TD0, NOW());
  S.drawn = (S.drawn || 0) + (S.noDraw ? 0 : 1);
  // frames a second by the clock on the wall (Altars: a test that steps the game by hand reads its real, slow rate)
  fpsN++; { const now = performance.now(); if (now - fpsT0 > 500) { fps = fpsN * 1000 / (now - fpsT0); fpsT0 = now; fpsN = 0; } }
  if (S.frame % 6 === 0 && !S.noDraw) hud();
}
// the wind, seen: streaks of pale air and leaves blowing past the witches, back into the meadow (play.js)
// Altars (step 4): one wind. MEADOW.gust() sends a band of stronger wind across the meadow along the wind's own
// direction, starting 150 m upwind of the witch you play and passing 150 m beyond her at 25 m/s (about 12 s); grass,
// flowers and every tree lean further as it passes. ?gust=demo sends one every 20 seconds. Normal wind is unchanged.
const GUST = { t0: -1e9, from: 0, speed: 25, len: 300, width: 30, demo: QS.get('gust') === 'demo', next: 6 };
function sendGust(strength = 1) {
  const d = U.uWind.value, L = Math.hypot(d.x, d.y), along = (player.pos.x * d.x + player.pos.z * d.y) / L;
  GUST.t0 = S.t; GUST.from = along - 150; U.uGust.value.set(GUST.from, GUST.width, strength, 0);
}
function gustTick() {
  if (GUST.demo && S.t > GUST.next) { sendGust(); GUST.next = S.t + 20; }
  const k = (S.t - GUST.t0) * GUST.speed;
  if (k > GUST.len) { U.uGust.value.z = 0; return; }
  U.uGust.value.x = GUST.from + k;
}
function windFx(dt) {
  const s = player.wind || 0;
  // Altars (Heartisle): the sea's edge: the region's own push at the wall, on foot, swimming and in the air, as the current
  // (Eleven Altars' lore for the Heartisle: 'the currents')
  if (s > 0.02 && !S.windTold) { S.windTold = true; toast(world.h(player.pos.x, player.pos.z) < world.wlAt(player.pos.x, player.pos.z) ? 'A strong current pushes you back toward the shore.' : 'A hard wind turns you back toward the keep.', 3000); }
  if (s < 0.4) S.windTold = s < 0.02 ? false : S.windTold;
  if (s <= 0.02) return;
  const wd = world.windAt(player.pos.x, player.pos.z), n = Math.min(60, Math.round(s * 900 * dt));
  for (let i = 0; i < n; i++) {
    const side = (Math.random() - 0.5) * 22, back = 2 + Math.random() * 16, up = Math.random() * 4.5;
    const x = player.pos.x - wd.x * back - wd.z * side, z = player.pos.z - wd.z * back + wd.x * side, y = Math.max(world.h(x, z), WL) + 0.3 + up;
    const sp = WIND.speed * (1.6 + Math.random()) * (0.5 + s), leaf = Math.random() < 0.25;
    parts.emit(x, y, z, wd.x * sp, (Math.random() - 0.4) * 1.2, wd.z * sp, leaf ? [0.55, 0.8, 0.4] : [0.85, 0.88, 1.1], leaf ? 0.3 : 0.24, 0.9 + Math.random() * 0.6, 0.15);
    if (!leaf) parts.emit(x - wd.x * 0.5, y, z - wd.z * 0.5, wd.x * sp, 0, wd.z * sp, [0.6, 0.62, 0.85], 0.17, 0.9, 0.15);
  }
}
// Altars: the numbers, small in the top left corner: frames a second and triangles drawn (tap for more)
function hud() {
  const tri = renderer.info.render.triangles;
  $('#fps').textContent = fps < 2 ? fps.toFixed(1) : fps.toFixed(0); $('#tris').textContent = fmt(tri);
  if ($('#stats').classList.contains('more')) $('#more').textContent = `${LABEL[S.preset]} · ${renderer.info.render.calls} draws · ${Math.round(player.pos.x)}, ${Math.round(player.pos.z)} · ${world.place.where(world, player.pos)}`;
}

// ---------------------------------------------------------------- Altars (Heartisle): the room under the keep
// Eleven Altars never built it (heart_layout.js ROOM; heart_marks.js buildRoom). Taking the stair fades to black, moves
// both witches to the stair's foot in the room (or back to its head in the great hall) and fades back. While they are
// in the room, the land's height there is the room's floor and there is no water (roomWorld: world.h, world.wlAt,
// world.windAt, world.holdInside, world.collide are wrapped, and do exactly what they did when no one is in the room),
// they stay inside its round wall, and the camera stays inside it and under its roof (roomCam).
const ROOM = { on: false, fading: false };
function roomWorld() {
  const R = () => marks.room, h0 = world.h.bind(world), wl0 = world.wlAt.bind(world), wa0 = world.windAt.bind(world), hi0 = world.holdInside.bind(world), co0 = world.collide.bind(world);
  world.h = (x, z) => (ROOM.on ? R().floorY : h0(x, z));
  world.wlAt = (x, z) => (ROOM.on ? R().floorY - 40 : wl0(x, z));
  world.windAt = (x, z) => (ROOM.on ? { x: 0, z: 0, s: 0 } : wa0(x, z));
  world.holdInside = p => { if (!ROOM.on) return hi0(p); const c = R().centre, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), r = roomInner() - 0.1; if (d > r) { p.x = c.x + dx / d * r; p.z = c.z + dz / d * r; return true; } return false; };
  world.collide = (p, r) => { if (!ROOM.on) return co0(p, r); const c = R().centre, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), rr = (R().trunkR || 1.6) + r;      // (the great root in its middle; once the Cold Heart is loaded, its coils: heart_fight.js sets trunkR)
    if (d < rr && d > 1e-4) { p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr; } };
}
// the wall's nearest reach: heart_marks.js buildRoom roughens its 22 m circle by up to 8% inward (room.r is 0.6 m inside 22 m)
const roomInner = () => (marks.room.r + 0.6) * 0.92;
// any camera (the fight's too) is kept inside the room's wall and under its roof before the room is drawn
function roomClamp(p) {
  const Rm = marks.room, c = Rm.centre, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), r = roomInner() - 0.5; let moved = false;
  if (d > r) { p.x = c.x + dx / d * r; p.z = c.z + dz / d * r; moved = true; }
  if (p.y > Rm.top - 0.4) { p.y = Rm.top - 0.4; moved = true; } if (p.y < Rm.floorY + 0.4) { p.y = Rm.floorY + 0.4; moved = true; }
  return moved;
}
function roomCam(want2, tgt) {
  const Rm = marks.room, c = Rm.centre, dx = want2.x - c.x, dz = want2.z - c.z, d = Math.hypot(dx, dz), r = roomInner() - 0.5;      // (inside the wall: its stone is drawn from inside only, so a camera even 0.2 m outside it saw only the wall's back, all dark; wave-2 browser check)
  if (d > r) { want2.x = c.x + dx / d * r; want2.z = c.z + dz / d * r; }
  want2.y = Math.min(want2.y, Rm.top - 0.4); want2.y = Math.max(want2.y, Rm.floorY + 0.5); void tgt;
}
async function goRoom(down) {
  if (ROOM.fading || down === ROOM.on) return;
  ROOM.fading = true; S.hold = true;
  let f = document.getElementById('roomFade');
  if (!f) { f = document.createElement('div'); f.id = 'roomFade'; f.style.cssText = 'position:fixed;inset:0;z-index:8;background:#000;opacity:0;pointer-events:none;transition:opacity .35s'; document.body.appendChild(f); }
  f.style.opacity = '1'; await new Promise(r => setTimeout(r, 380));
  ROOM.on = down; marks.inRoom = down;
  const Rm = marks.room, P = marks.P;
  if (down) { const c = Rm.centre, f0 = Rm.foot, fl = Math.hypot(f0.x - c.x, f0.z - c.z) || 1, IN = 4.5, ft = { x: f0.x + (c.x - f0.x) / fl * IN, z: f0.z + (c.z - f0.z) / fl * IN };      // (wave 2: 4.5 m in from the stair's foot, so the camera behind them has room inside the wall)
    for (const [w, k] of [[player, 0], [ally, 1]]) { w.pos.set(ft.x - k * 1.4, Rm.floorY, ft.z + k * 0.6); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.yaw = Math.atan2(c.x - w.pos.x, c.z - w.pos.z); } }
  else { const s = P.stair, hc = P.hall, dx = hc.x - s.x, dz = hc.z - s.z, L = Math.hypot(dx, dz) || 1;      // back up: 2 m from the stair's head, toward the hall's middle
    for (const [w, k] of [[player, 0], [ally, 1]]) { const x = s.x + dx / L * (2 + k * 1.2) + (k ? 1.2 : 0), z = s.z + dz / L * (2 + k * 1.2); const fl = solids.floor(x, marks.great.y + 4, z, 0.55, 40); w.pos.set(x, Math.max(world.h(x, z), fl ?? -1e9), z); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.yaw = Math.atan2(dx, dz); } }
  S.camYaw = player.yaw; S.camDist = down ? Math.min(S.camDist, 4.5) : S.camDist; S.snap = true;
  await new Promise(r => setTimeout(r, 120));
  f.style.opacity = '0'; S.hold = false; ROOM.fading = false;
  if (growth) growth.events.push({ t: S.t, what: down ? 'room down' : 'room up' });
}

// ---------------------------------------------------------------- for the next steps, and for the tests
// Altars: the meadow's hooks, renamed for the game: window.ISLE. pause()/resume() stop and restart the world (nothing
// moves or is drawn while paused); gust() sends a gust across the island (as the meadow's MEADOW.gust()).
const ISLE = window.ISLE = {
  pause() { S.paused = true; if (document.pointerLockElement) document.exitPointerLock(); },
  resume() { S.paused = false; if (clock) clock.update(); },
  get paused() { return S.paused; },
  gust: (strength = 1) => sendGust(strength),
  setCap: (v) => setCap(String(v)), get cap() { return S.cap; },
};
if (QS.has('test')) window.THREE_FOR_TESTS = THREE;      // (step 4: fight_view.py measures what the camera sees)
window.__M = () => ({ camTrees: CAMTREE, ROOM, goRoom, S, world, player, ally, camera, renderer, scene, input, U, mood, solids, sea, marks, growth, cast, lessons, beasts: () => beasts, fight: () => fight, frame, setTalk, swap, Q, DATA, composer, thinGrass, PANEL, setWitchLevel,
  hud, moveName, PACE, setCap, loop: () => requestAnimationFrame(loop), dash, sendGust,
  park(x, z, yaw, pitch = 0.22, who = player) { who.pos.set(x, world.h(x, z), z); who.vy = 0; who.ground = true; who.soar = false; who.yaw = yaw; S.camYaw = yaw; S.camPitch = pitch; } });
