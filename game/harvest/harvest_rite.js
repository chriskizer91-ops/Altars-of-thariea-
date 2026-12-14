// Harvest Downs, step 3 (Dec 14, 2026): the Rite of the Last Sheaf at the brass scales in the great barn. Eleven Altars'
// lore (docs/lore/3-places.md, Harvest Downs): "balance the harvest on a pair of scales with weights of one, three and
// nine (weights may go in either pan)"; its rite tools (4-things-to-find.md): "a pair of brass scales; weights of one,
// three and nine; a sheaf". Its own prop does the rest (props/scales.js Scales, used unchanged: the sheaf lies in the left
// pan and weighs 7 there, as its catalog says; each weight moves in an arc to a pan or back to the drum; the beam swings and
// settles; when both sides weigh the same and the beam has settled, the star at its middle shines). Eleven Altars has no
// panel for this rite, so its words here are new (plain; a call Christopher can overrule).
//   - It is opened by walking up to the scales: within 4.5 m the prompt says "Begin the rite" (Home Isle's word for a place
//     that holds a rite; Mirrormere's); tapping it, or E, opens the panel (Eleven Altars' chapter/rite.js openPanel, as
//     Mirrormere's rite uses it).
//   - The panel has one button for each weight; each press moves that weight on: from the drum to the left pan (with the
//     sheaf), then to the right pan, then back to the drum. Under them, what each pan holds and weighs.
//   - Solving it (the scales settled level: one answer, 7 + 3 = 1 + 9) teaches Thistledown to both witches for good, gives
//     the rite's XP (the shared XP table's solveRite), marks the rite done (the save's rules.rites gets 'lastSheaf'), and
//     the great altar no longer names it (harvest_levels.json greatAltars.harvest.asks.rites).
// While the panel is open the witches stand still and the camera looks at the scales from the barn's side (the world goes
// on, so the weights are seen to move); "Leave the rite" puts everything back.
// The rules (WEIGHTS, sides, balanced, answers, next) are plain and tested in node (tests/harvest/rite_test.mjs).
import { openPanel } from 'ea/chapter/rite.js';

export const RITE = {
  id: 'lastSheaf', spell: 'thistledown', reach: 4.5,
  title: 'The Rite of the Last Sheaf', name: 'the Rite of the Last Sheaf',
  intro: 'Balance the harvest. The last sheaf lies in the left pan. Weights of one, three and nine may go in either pan.', spellName: 'Thistledown',
  scales: 'A pair of brass scales on the threshing floor, and the last sheaf of the harvest in one pan.',
  learned: 'Thistledown: hold Jump to glide, and the breeze carries you much further and slower.',
};
export const HARVEST = 7;
export const WEIGHTS = { w1: 1, w3: 3, w9: 9 };
export const ORDER = ['w1', 'w3', 'w9'];
export const START = { w1: 'home', w3: 'home', w9: 'home' };
const NEXT = { home: 'L', L: 'R', R: 'home' };
export const next = side => NEXT[side] || 'home';
// what each pan weighs (the sheaf in the left)
export function sides(where, harvest = HARVEST) { let L = harvest, R = 0; for (const [w, s] of Object.entries(where)) { if (s === 'L') L += WEIGHTS[w]; if (s === 'R') R += WEIGHTS[w]; } return [L, R]; }
export function balanced(where, harvest = HARVEST) { const [L, R] = sides(where, harvest); return L === R; }
// every way the weights can stand that balances it (3 places for each of 3 weights: 27 ways)
export function answers(harvest = HARVEST) {
  const out = [], S = ['home', 'L', 'R'];
  for (const a of S) for (const b of S) for (const c of S) { const w = { w1: a, w3: b, w9: c }; if (balanced(w, harvest)) out.push(w); }
  return out;
}
const PAN = { home: 'on the drum', L: 'in the left pan', R: 'in the right pan' };
export function panWords(where, harvest = HARVEST) {
  const [L, R] = sides(where, harvest), inL = ORDER.filter(w => where[w] === 'L').map(w => WEIGHTS[w]), inR = ORDER.filter(w => where[w] === 'R').map(w => WEIGHTS[w]);
  return { left: `Left pan: the sheaf (${harvest})${inL.map(n => ' + ' + n).join('')} = ${L}`, right: `Right pan: ${inR.length ? inR.join(' + ') : 'empty'} = ${R}`, L, R };
}
export const buttonWords = (w, side) => `Weight of ${WEIGHTS[w]}: ${PAN[side]}`;

const { hypot, sin, cos, max } = Math;
export class HarvestRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.scalesAt; this.model = M.scalesM;
    this.where = { ...START }; this.open = false; this.told = false; this.moves = 0;
    if (this.model) this.model.onBalanced = () => { if (this.open && this.onSettled) this.onSettled(); };
  }
  get here() { return !!(this.at && this.model); }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  // the weights from a save (or as they stood when it was answered, if the rite is done)
  setWhere(o) {
    const ok = o && ORDER.every(w => ['home', 'L', 'R'].includes(o[w]));
    const W = this.solved ? (ok && balanced(o) ? o : answers()[0]) : (ok ? o : START);
    this.where = { ...W }; if (this.model) this.model.set(this.where);
  }
  sync() { if (this.solved && !balanced(this.where)) this.setWhere(null); }
  near(w) { if (!this.here || this.solved) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - max(W.h(this.at.x, this.at.z), this.at.y)) < 3; }
  move(w) {
    const to = next(this.where[w]); this.where[w] = to; this.moves++;
    if (this.model) this.model.put(w, to);
    this.g.ev('riteMove', { w, to, where: { ...this.where } });
    return to;
  }
  begin() {
    if (this.open || this.solved || !this.here) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; this.onSettled = null; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.learned, 4600); G.say('You learned Thistledown, both of you, for good. It is always with you: glide to feel it.', 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  // the panel: a button for each weight, and what each pan weighs. Answered once the beam has settled level
  puzzle(Pn, done) {
    const board = Pn.board, B = {};
    board.innerHTML = '<div style="text-align:left;font-size:15px;line-height:1.6"><div data-pan="L"></div><div data-pan="R"></div></div>';
    const paint = () => { const p = panWords(this.where); board.querySelector('[data-pan="L"]').textContent = p.left; board.querySelector('[data-pan="R"]').textContent = p.right;
      for (const w of ORDER) B[w].textContent = buttonWords(w, this.where[w]);
      Pn.say(p.L === p.R ? 'The beam settles level...' : p.L > p.R ? 'The beam tips to the left.' : 'The beam tips to the right.'); };
    for (const w of ORDER) B[w] = Pn.act('', () => { if (this.solvedNow) return; this.move(w); paint(); });
    this.onSettled = () => { if (balanced(this.where) && !this.solvedNow) { this.solvedNow = true; done(); } };
    if (!this.model) this.onSettled = null;
    paint();
    // with no model to settle (a test page without the scales), it is answered as soon as it balances
    this.check = () => { if (!this.model && balanced(this.where) && !this.solvedNow) { this.solvedNow = true; done(); } };
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    G.save('rite');
  }
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.scales, 3600); } }
  // the camera while the panel is open: across the barn from the scales, a little above, looking down at the pans (they
  // stand in the part of the screen the panel leaves free, the top)
  view() {
    const a = this.at, tall = innerWidth < innerHeight, d = tall ? 3.6 : 2.7, side = a.yaw + Math.PI / 2;
    const x = a.x + sin(side) * d, z = a.z + cos(side) * d, y = a.y + (tall ? 2.6 : 1.9);
    return { pos: [x, y, z], look: [a.x, a.y + (tall ? 0.1 : 0.6), a.z] };
  }
  update(dt) {
    this.sync();
    if (this.check) this.check();
    if (this.model) this.model.update(dt);
  }
  summary() { const p = panWords(this.where); return { where: { ...this.where }, left: p.L, right: p.R, balanced: balanced(this.where), answers: answers(), solved: this.solved, open: this.open, moves: this.moves, at: this.at ? { x: this.at.x, z: this.at.z } : null }; }
}
