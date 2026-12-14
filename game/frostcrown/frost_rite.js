// Frostcrown Peaks, step 3 (Dec 14, 2026): the Rite of the Frozen Rings, at the orrery's three rings outside the
// observatory's door. Eleven Altars' lore (docs/lore/3-places.md): "thaw the orrery's three rings in the right order; each
// one you thaw lets the next turn (like the Star Orrery, with ice)". Its pieces are Eleven Altars' own three ice-sheathed
// rings (props/orrery_rings.js: thaw, turn a tenth, set), placed by step 2 (frost_marks.js rings); its panel is Eleven
// Altars' chapter rite panel (chapter/rite.js openPanel), as Mirrormere's and the Stormwall's rites.
// Eleven Altars has no code for this rite's rules, so they are made here from the lore's words and its Star Orrery
// (rites.js orrery: "three linked rings: turning one also turns the next"; a call he can overrule):
//   - the three rings (outer, middle, inner) start frozen, each turned away from home (START). One button for each ring:
//     a frozen ring is thawed by it (the witches' warmth), a thawed ring is turned a tenth.
//   - the right order: a ring thaws only once the ring outside it is thawed and turned home ("each one you thaw lets the
//     next turn"); the outer ring thaws first. Pressed out of order, the ice holds and the panel says why.
//   - the rings are linked, as the Star Orrery's: turning a ring also turns the ring inside it, if that one is thawed.
//   - the rite is answered when all three are thawed and stand home. Solving it teaches Ember-in-Hand to both witches for
//     good (Eleven Altars' lore: Frostcrown teaches Ember-in-Hand; a call: the lore names no rite for it, and this land's
//     one rite is the Frozen Rings), gives the rite's XP (solveRite), marks it done (rules.rites gets 'frozenRings'), and
//     the great altar no longer names it.
// The rules are plain functions (press, answered, says, shortest), tested in node (tests/frostcrown/rite_test.mjs).
import { openPanel } from 'ea/chapter/rite.js';

export const RITE = {
  id: 'frozenRings', spell: 'emberInHand', reach: 4.5,
  title: 'The Rite of the Frozen Rings', name: 'the Rite of the Frozen Rings', spellName: 'Ember-in-Hand',
  intro: 'Thaw the three rings in the right order and turn each one home (its mark at the top). A ring thaws only once the ring outside it stands home. Turning a ring also turns the thawed ring inside it.',
  room: "The orrery's three rings, sheathed in ice. Warm hands would thaw them.",
  learned: 'Ember-in-Hand: warmth held in the palm. Cast it to melt ice walls and to hold the whiteout off for a while.',
};
const { hypot, sin, cos, PI, abs } = Math;
export const N = 10;                                  // a turn is a tenth (props/orrery_rings.js)
export const NAMES = ['outer', 'middle', 'inner'];
export const START = [7, 8, 8];                       // each away from home; the shortest answer is 10 presses (shortest())
export const fresh = () => ({ steps: START.slice(), thawed: [false, false, false] });
export const canThaw = (s, k) => !s.thawed[k] && (k === 0 || (s.thawed[k - 1] && s.steps[k - 1] === 0));
// one press of ring k's button: { s (the new state), did: 'thaw' | 'turn' | 'held', moved: [the rings turned] }
export function press(s0, k) {
  const s = { steps: s0.steps.slice(), thawed: s0.thawed.slice() };
  if (!s.thawed[k]) { if (!canThaw(s, k)) return { s, did: 'held', moved: [] }; s.thawed[k] = true; return { s, did: 'thaw', moved: [] }; }
  const moved = [k]; s.steps[k] = (s.steps[k] + 1) % N;
  if (k < 2 && s.thawed[k + 1]) { s.steps[k + 1] = (s.steps[k + 1] + 1) % N; moved.push(k + 1); }
  return { s, did: 'turn', moved };
}
export const answered = s => s.thawed.every(Boolean) && s.steps.every(v => v === 0);
export function says(s, last) {
  if (answered(s)) return 'All three rings stand home, free of their ice.';
  if (last && last.did === 'held') { const k = last.k; return k === 0 ? 'The ice holds.' : `The ice on the ${NAMES[k]} ring holds. The ${NAMES[k - 1]} ring must be thawed and stand home first.`; }
  const k = s.thawed.lastIndexOf(true);
  if (k < 0) return 'All three rings are frozen. Start with the outer ring.';
  if (s.steps[k] !== 0) return `The ${NAMES[k]} ring turns. Bring its mark to the top.`;
  if (k < 2) return `The ${NAMES[k]} ring stands home. The ${NAMES[k + 1]} ring can be thawed now.`;
  return 'The inner ring is thawed. Bring every mark to the top.';
}
// the fewest presses from s to the answer (breadth first; for the tests and the report)
export function shortest(s0 = fresh()) {
  const key = s => s.steps.join('') + s.thawed.map(Number).join(''), seen = new Set([key(s0)]); let q = [s0], d = 0;
  while (q.length && d < 60) {
    if (q.some(answered)) return d;
    const nq = []; for (const s of q) for (let k = 0; k < 3; k++) { const n = press(s, k).s, kk = key(n); if (!seen.has(kk)) { seen.add(kk); nq.push(n); } }
    q = nq; d++;
  }
  return -1;
}

export class FrostRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.rings = M.orrery; this.at = { x: M.ringAt.x, z: M.ringAt.z, y: M.ringAt.y }; this.face = M.O ? M.O.face : 0;
    this.s = fresh(); this.open = false; this.told = false; this.presses = 0; this.busyT = 0;
    this.show();
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  setState(o) {
    const ok = o && Array.isArray(o.steps) && o.steps.length === 3 && o.steps.every(v => v >= 0 && v < N) && Array.isArray(o.thawed) && o.thawed.length === 3;
    this.s = ok ? { steps: o.steps.slice(), thawed: o.thawed.map(Boolean) } : fresh(); this.show();
  }
  // the rings as the rules stand (solved: thawed, home)
  show() { if (!this.rings) return; const s = this.solved ? { steps: [0, 0, 0], thawed: [true, true, true] } : this.s; this.rings.set(s.steps, s.thawed); }
  near(w) { if (this.solved) return false; return hypot(w.pos.x - this.at.x, w.pos.z - this.at.z) < RITE.reach && abs(w.pos.y - this.at.y) < 3; }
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
        this.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true; this.show();
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.learned, 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  // the panel's board: the three rings seen face on, the home mark at the top; frozen rings pale and thick with ice
  puzzle(Pn, done) {
    let last = null;
    const draw = () => {
      const s = this.s, R = [62, 46, 30], col = ['#7ac0c8', '#e8a0c0', '#f0c97a'];
      Pn.board.innerHTML = `<svg viewBox="0 0 160 160" width="200" height="200" aria-label="the orrery's three rings">
        <line x1="80" y1="6" x2="80" y2="22" stroke="#e8e0ff" stroke-width="2"/><text x="80" y="5" text-anchor="middle" fill="#cfe6ee" font-size="7">home</text>
        ${R.map((r, k) => { const a = s.steps[k] / N * PI * 2 - PI / 2, x = 80 + cos(a) * r, y = 80 + sin(a) * r, ice = !s.thawed[k];
          return `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${ice ? 'rgba(200,230,255,.75)' : '#f0c97a'}" stroke-width="${ice ? 7 : 2}"/>
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="${col[k]}" stroke="#14202a" stroke-width="1"/>`; }).join('')}
        <circle cx="80" cy="80" r="7" fill="#ffd27a"/>
      </svg>`;
      Pn.say(says(s, last));
    };
    NAMES.forEach((nm, k) => Pn.act(`${nm[0].toUpperCase() + nm.slice(1)} ring`, () => {
      if (this.solved) return;
      const now = performance.now() / 1000; if (now < this.busyT) return;      // (the rings' own moves take a moment)
      const r = press(this.s, k); last = { ...r, k }; this.s = r.s; this.presses++;
      if (this.rings) { if (r.did === 'thaw') this.rings.thaw(k, 0.6); for (const j of r.moved) this.rings.turn(j, 1); }
      this.busyT = now + (r.did === 'thaw' ? 0.65 : r.did === 'turn' ? 0.95 : 0.3);
      this.g.ev('riteTurn', { did: r.did, ring: k, steps: this.s.steps.slice(), thawed: this.s.thawed.slice() }); if (r.did === 'thaw') this.g.ev('ringThawed', { ring: k });
      draw();
      if (answered(this.s)) done();
    }));
    draw();
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    G.save('rite');
  }
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.room, 3600); } }
  // the camera while the panel is open: a few metres out from the rings on the town's side, looking back at them
  view() {
    const A = this.at, f = this.face, tall = innerWidth < innerHeight, d = tall ? 7 : 5.5, x = A.x + sin(f) * d, z = A.z + cos(f) * d;
    return { pos: [x, A.y + (tall ? 3.2 : 2.3), z], look: [A.x, A.y + (tall ? 0.6 : 1.2), A.z] };
  }
  update() { }
  summary() { return { steps: this.s.steps.slice(), thawed: this.s.thawed.slice(), solved: this.solved, open: this.open, presses: this.presses, at: { ...this.at }, shortest: shortest(this.s) }; }
}
