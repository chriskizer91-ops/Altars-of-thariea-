// Northwood, step 3 (Dec 14, 2026): the Owl's Rite at the carved owl perch beside the great altar. Made from Mirrormere's
// mere_rite.js (the same panel, the same walk-up, the same ending). Eleven Altars' own words for it (docs/lore/3-places.md,
// Northwood): "The Owl's Rite: the owl calls long and short; answer each call (a rhythm puzzle like the Briar Bell, played
// by ear in the dark)". Eleven Altars has the perch (props/owl_perch.js: the owl calls long or short, its resin eyes flare,
// and the witches answer by sounding the long or the short antler tine) but no puzzle for it yet, so the puzzle here is
// made the Briar Bell's way (Eleven Altars' rites.js PUZZLES.bell: listen to a song, ring it back; two songs, the second
// longer; a wrong note and it plays again), with the owl's two calls in place of the three bells. A PROPOSAL, listed in the
// report as a call he can overrule: the lengths (4 calls, then 5), and that each call shows as a mark on the panel while
// the owl calls (a dash for long, a dot for short) and the marks go dark when it is the witches' turn, so a player with
// the sound off can still answer by watching.
//   - It is opened by walking up to the perch: within 7.5 m (Mirrormere's reach) the prompt says "Begin the rite"; tapping
//     it, or E, opens the panel. The owl in the world calls with each call (its eyes flare), and each answer swings that
//     tine on its cord (owl_perch.js call and sound).
//   - Solving it teaches Owl's Eye to both witches for good and gives the rite's XP (the shared XP table's solveRite),
//     marks the rite done (the save's rules.rites gets 'owl'), and the great altar no longer names it
//     (north_levels.json greatAltars.northwood.asks.rites).
// While the panel is open the witches stand still and the camera looks at the owl from in front of it; "Leave the rite"
// puts everything back. The perch's spot comes from the places' data (marks.P.perch), never from a model.
import { openPanel, chime } from 'ea/chapter/rite.js';

export const RITE = {
  id: 'owl', spell: 'owlsEye', reach: 7.5,
  title: "The Owl's Rite", name: "the Owl's Rite",
  intro: 'The owl calls long and short. Listen, then answer each call with the long tine or the short one.', spellName: "Owl's Eye",
  perch: 'A carved owl on a post of black pine, two antler tines hanging from its perch on cords.',
  learnt: "Owl's Eye: for a while you see in the dark, and what is still to be found shines through the pines.",
  songs: [4, 5],      // the calls in each song (the Briar Bell's: 4, then 5)
};
const { hypot, sin, cos, max } = Math;

// the owl's two calls, made with Web Audio (Eleven Altars has no owl sound): a soft hoot that falls a little; long lasts
// longer and sits lower. The tines' answer is Eleven Altars' chime (a low ring for the long tine, a high one for the short)
let AC = null;
export function hoot(kind) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime, long = kind === 'long', dur = long ? 0.85 : 0.3, f = long ? 330 : 392;
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.88, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.06); g.gain.setValueAtTime(0.16, t + dur - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
    o.connect(lp).connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.2);
  } catch (_) { /* no sound here */ }
}
const tine = kind => chime(kind === 'long' ? 220 : 440, kind === 'long' ? 1.8 : 0.9, 0.09);
// a song of n calls; never all one kind (both tines are always needed)
export function makeSong(n, R = Math.random) {
  for (;;) { const s = Array.from({ length: n }, () => (R() < 0.5 ? 'long' : 'short')); if (s.includes('long') && s.includes('short')) return s; }
}
const TINE_SVG = long => `<svg width="54" height="64" viewBox="0 0 54 64"><path d="M27 4 L27 10" stroke="#c9b48a" stroke-width="1.5"/><path d="M24 10 C22 ${long ? 30 : 22} 24 ${long ? 50 : 34} 30 ${long ? 60 : 42} C31 ${long ? 48 : 32} 31 ${long ? 28 : 20} 30 10 Z" fill="#e8d6b4" stroke="#f0c97a"/></svg>`;

export class NorthRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.P.perch; this.owl = M.owl || null;
    this.open = false; this.told = false; this.answers = 0; this.misses = 0; this.songs = null; this.round = 0; this.i = 0; this.busy = false;
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  // walking up to the perch (within 7.5 m, while unanswered)
  near(w) { if (this.solved) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - W.h(this.at.x, this.at.z)) < 4; }
  begin() {
    if (this.open || this.solved) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; this.busy = false; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true; this.pn = null;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.learnt, 4600); G.say("You learned Owl's Eye, both of you, for good. Choose it beside the Cast button.", 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  // the puzzle (the Briar Bell's way): the owl calls a song, the witches answer it call by call
  puzzle(Pn, done) {
    this.pn = Pn; this.done = done; this.songs = RITE.songs.map(n => makeSong(n)); this.round = 0; this.i = 0;
    Pn.board.innerHTML = '';
    const marks = document.createElement('div'); marks.style.cssText = 'display:flex;gap:8px;justify-content:center;align-items:center;min-height:18px;width:100%;margin-bottom:6px';
    Pn.board.appendChild(marks); this.marks = marks;
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:14px;justify-content:center'; Pn.board.appendChild(row);
    this.btn = {};
    for (const k of ['long', 'short']) { const b = document.createElement('button'); b.dataset.tine = k; b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;min-width:104px';
      b.innerHTML = `${TINE_SVG(k === 'long')}<span>${k === 'long' ? 'Long tine' : 'Short tine'}</span>`; b.onclick = () => this.answer(k); row.appendChild(b); this.btn[k] = b; }
    Pn.act('Listen again', () => { if (!this.busy) { this.i = 0; this.play(); } });
    setTimeout(() => this.play(), 600);
  }
  // the owl calls the song: in the world (its eyes flare) and by ear; a mark for each call while it calls
  play() {
    if (!this.open || !this.songs) return;
    const song = this.songs[this.round], Pn = this.pn; if (!song) return; this.busy = true; Pn.say('Listen…'); this.marks.innerHTML = '';
    let t = 400;
    song.forEach((k, n) => {
      setTimeout(() => { if (!this.open) return; hoot(k); if (this.owl) this.owl.call(k);
        const m = document.createElement('i'); m.style.cssText = `display:block;height:8px;border-radius:4px;background:#ffb84a;box-shadow:0 0 10px #ffa23a;width:${k === 'long' ? 34 : 10}px`; this.marks.appendChild(m); }, t);
      t += (k === 'long' ? 900 : 350) + 450;
    });
    setTimeout(() => { if (!this.open) return; this.busy = false; for (const m of this.marks.children) { m.style.background = '#3a2a40'; m.style.boxShadow = 'none'; } Pn.say('Your turn.'); this.g.ev('riteTurn', { round: this.round }); }, t + 200);
  }
  // one answer: the tine swings and rings; right, the next call; wrong, the owl calls again
  answer(k) {
    if (!this.open || this.busy || !this.songs) return false;
    tine(k); if (this.owl) this.owl.sound(k); this.answers++;
    const song = this.songs[this.round], Pn = this.pn;
    if (k === song[this.i]) {
      const m = this.marks.children[this.i]; if (m) { m.style.background = '#f0c97a'; m.style.boxShadow = '0 0 8px #f0c97a'; }
      this.i++;
      if (this.i === song.length) { this.round++; this.i = 0;
        if (this.round === this.songs.length) { this.busy = true; this.done(); return true; }
        Pn.say('Yes. Now a longer call.'); this.busy = true; setTimeout(() => this.play(), 1100); }
    } else { this.misses++; this.i = 0; this.busy = true; Pn.say('The owl falls quiet. Listen again.'); this.g.ev('riteMiss'); setTimeout(() => this.play(), 1100); }
    return true;
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    this.c.chosen[P.player().kind] = RITE.spell;
    G.save('rite');
  }
  // the perch's own line, once, when she first walks up to it
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.perch, 3600); } }
  // the camera while the panel is open: in front of the owl, a little above it, so it stands in the part of the screen the
  // panel leaves free (the top: the panel sits low and wide)
  view() {
    const W = this.p.world, a = this.at, y0 = W.h(a.x, a.z), tall = innerWidth < innerHeight, d = tall ? 7 : 5;
    const x = a.x + sin(a.yaw) * d, z = a.z + cos(a.yaw) * d, y = max(W.h(x, z) + 1.6, y0 + (tall ? 3.2 : 2.4));
    return { pos: [x, y, z], look: [a.x, y0 + (tall ? -0.6 : 0.8), a.z] };
  }
  update(dt) { void dt; }      // (the owl moves itself: north_marks.js update)
  // the song the owl is calling now, for the page tests (they answer it as a player would, by the marks)
  summary() { return { solved: this.solved, open: this.open, busy: this.busy, round: this.round, i: this.i, song: this.songs ? this.songs[this.round] || null : null, answers: this.answers, misses: this.misses, at: { x: this.at.x, z: this.at.z } }; }
}
