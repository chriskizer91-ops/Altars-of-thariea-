// The Heartwood, step 3 (Dec 14, 2026): the Rite of the Rings at the great oak cut flat in the chapel yard. Eleven Altars'
// own rite, unchanged in what it asks: "The years in the cut trunk have slid out of order. Turn them back so they run from
// the heart out." Its own panel (chapter/rite.js openPanel), its own puzzle (chapter/heartwood/rings.js RiteOfRings.puzzle:
// the end grain drawn from above, five rings, turning one drags the ring outside it along) and its own words
// (chapter/heartwood/index.js: SAY.rite, the panel's title and intro, SAY.rootway). Made from Bogmire's bog_rite.js (read
// only, not changed), itself from Mirrormere's mere_rite.js: the same opening, camera and closing.
//   - It is opened by walking up to the cut trunk: within 4 m the prompt says "Begin the rite"; tapping it, or E, opens it.
//   - The cut trunk in the world is the one step 2 set by the chapel (hw_marks.js: Eleven Altars' baked trunk rings, solid,
//     scrambled the same way always, as there): each turn moves its rings, and they stay as they were left (saved).
//   - Solving it teaches Rootway to both witches for good and gives the rite's XP (solveRite), marks the rite done (rules.rites
//     gets 'rings'), and the great altar no longer names it (hw_levels.json greatAltars.heartwood.asks.rites). The Rootway
//     trees' roots glow from then on (Eleven Altars' Landmarks.setRootGlow).
// While the panel is open the witches stand still and the camera looks down at the trunk from the great altar's side;
// "Leave the rite" puts everything back. The trunk's spot comes from the places' data (marks.S.rings), never from a model.
import { openPanel } from 'ea/chapter/rite.js';
import FINDS from './hw_finds.json';

export const RITE = {
  id: 'rings', spell: 'rootway', reach: 4,
  title: 'The Rite of the Rings', name: 'the Rite of the Rings',
  intro: 'The years in the cut trunk have slid out of order. Turn them back so they run from the heart out.', spellName: 'Rootway',
  near: FINDS.lines.rite, learned: FINDS.lines.rootway,
};
const { hypot, sin, cos, max, atan2 } = Math;

export class HeartRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.S.rings; this.rings = M.rings; this.save = M.ringSave;
    this.open = false; this.told = false; this.turns = 0;
    // count the turns (for the tests and the lessons): RiteOfRings.turn, wrapped (its own turn is unchanged)
    const turn = this.rings.turn.bind(this.rings);
    this.rings.turn = (i, dir) => { turn(i, dir); this.turns++; this.g.ev('riteTurn', { steps: this.rings.rig.steps.slice() }); };
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  // the rings from a save (or all running true, if the rite is done: Eleven Altars' constructor does the same)
  setSteps(s) {
    if (this.solved) { this.rings.rig.set([0, 0, 0, 0, 0]); this.rings.solved = true; this.save.done('rings', true); this.rings.site.kindled = true; this.p.marks.rootGlow(1); return; }
    if (Array.isArray(s) && s.length === 5 && s.every(v => Number.isInteger(v)) && s.some(v => v)) { this.rings.rig.set(s); this.save.s.rings = s.slice(); }
  }
  steps() { return this.rings.rig.steps.slice(); }
  sync() { if (this.solved && !this.rings.solved) this.setSteps(null); }
  // walking up to the cut trunk (within 4 m, while unanswered)
  near(w) { if (this.solved) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - W.h(this.at.x, this.at.z)) < 4; }
  begin() {
    if (this.open || this.solved) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.rings.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.learned, 5200); G.say('You learned Rootway, both of you, for good. Choose it beside the Cast button, at the foot of a glowing tree.', 5200); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    for (const id of (FINDS.riteGives || {})[RITE.id] || []) { s.held[id] = (s.held[id] || 0) + 1; G.events.push({ t: P.S.t, what: 'took', id, from: RITE.id }); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    P.marks.rootGlow(1);
    if (this.c) this.c.chosen[P.player().kind] = RITE.spell;
    G.save('rite');
  }
  // the trunk's own line, once, when she first walks up to it
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.near, 3600); } }
  // the camera while the panel is open: from the great altar's side of the trunk, above it and looking down onto its end
  // grain, so the rings show in the part of the screen the panel leaves free (the top)
  view() {
    const W = this.p.world, a = this.at, A = this.p.marks.S.great, y0 = W.h(a.x, a.z), tall = innerWidth < innerHeight, d = tall ? 6.5 : 5;
    const yaw = atan2(A.x - a.x, A.z - a.z), x = a.x + sin(yaw) * d, z = a.z + cos(yaw) * d, y = max(W.h(x, z) + 1.6, y0 + (tall ? 5.0 : 3.6));
    return { pos: [x, y, z], look: [a.x, y0 - (tall ? 1.6 : 0.4), a.z] };
  }
  update(dt) { this.sync(); this.rings.update(dt); }
  summary() { return { steps: this.steps(), solved: this.solved, open: this.open, turns: this.turns, at: { x: this.at.x, z: this.at.z } }; }
}
