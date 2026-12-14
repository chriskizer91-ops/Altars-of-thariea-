// Bogmire Fen, step 3 (Dec 14, 2026): the Rite of the Rush-Lights at the ring of seven rush-lights in the dark heart.
// Eleven Altars' own rite, unchanged in what it asks: "Light the rush-lights until every flame stands. Lighting one also
// changes its two neighbours." Its own panel (chapter/rite.js openPanel), its own puzzle (chapter/bogmire/rushlights.js
// RushLights.puzzle: seven flames in a ring as the poles stand, each pressed lights or puts out it and its two
// neighbours) and its own words (chapter/bogmire/index.js: SAY.ring, the panel's title and intro, SAY.feather). Made from
// Mirrormere's mere_rite.js (the Rite of the Still Mere: the same opening, camera and closing).
//   - It is opened by walking up to the ring: within 6 m (Eleven Altars' nearRite for the fen's ring) the prompt says
//     "Begin the rite"; tapping it, or E, opens the panel.
//   - The ring in the world is the one step 2 set on the peat island (bog_marks.js: Eleven Altars' baked rush-light poles,
//     scrambled the same way always, as there): each press changes its flames, and they stay as they were left (saved).
//   - Solving it teaches Featherfoot to both witches for good and gives the rite's XP (solveRite), marks the rite done
//     (rules.rites gets 'rushlights'), gives the fen's rush-lights (bog_finds.json riteGives), and the great altar no
//     longer names it (bog_levels.json greatAltars.bogmire.asks.rites).
// While the panel is open the witches stand still and the camera looks at the ring from the great altar's side; "Leave the
// rite" puts everything back. The ring's spot comes from the places' data (marks.P.ring), never from a model.
import { openPanel } from 'ea/chapter/rite.js';
import FINDS from './bog_finds.json';

export const RITE = {
  id: 'rushlights', spell: 'featherfoot', reach: 6,
  title: 'The Rite of the Rush-Lights', name: 'the Rite of the Rush-Lights',
  intro: 'Light the rush-lights until every flame stands. Lighting one also changes its two neighbours.', spellName: 'Featherfoot',
  ring: FINDS.lines.ring, feather: FINDS.lines.feather,
};
const { hypot, sin, cos, max, atan2 } = Math;

export class BogRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.P.ring; this.rush = M.rush; this.save = M.rushSave;
    this.open = false; this.told = false; this.presses = 0;
    // count the presses (for the tests and the lessons): RushLights.press, wrapped (its own press is unchanged)
    const press = this.rush.press.bind(this.rush);
    this.rush.press = k => { press(k); this.presses++; this.g.ev('riteTurn', { lit: this.rush.ring.lit.slice() }); };
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  // the flames from a save (or all standing, if the rite is done: Eleven Altars' constructor does the same)
  setFlames(f) {
    if (this.solved) { this.rush.ring.set(Array(7).fill(true)); this.rush.solved = true; this.save.done('rushlights', true); this.rush.site.kindled = true; return; }
    if (Array.isArray(f) && f.length === 7) { this.rush.ring.set(f.map(Boolean)); this.save.s.rush = f.map(Boolean); }
  }
  flames() { return this.rush.ring.lit.slice(); }
  sync() { if (this.solved && !this.rush.solved) this.setFlames(null); }
  // walking up to the ring (within 6 m, while unanswered)
  near(w) { if (this.solved) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - W.h(this.at.x, this.at.z)) < 4; }
  begin() {
    if (this.open || this.solved) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.rush.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.feather, 4600); G.say('You learned Featherfoot, both of you, for good. Choose it beside the Cast button.', 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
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
    if (this.c) this.c.chosen[P.player().kind] = RITE.spell;
    G.save('rite');
  }
  // the ring's own line, once, when she first walks up to it
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.ring, 3600); } }
  // the camera while the panel is open: from the great altar's side of the ring, above it and looking down into it, so the
  // poles stand in the part of the screen the panel leaves free (the top)
  view() {
    const W = this.p.world, a = this.at, A = this.p.marks.P.altar, y0 = W.h(a.x, a.z), tall = innerWidth < innerHeight, d = tall ? 12 : 8.5;
    const yaw = atan2(A.x - a.x, A.z - a.z), x = a.x + sin(yaw) * d, z = a.z + cos(yaw) * d, y = max(W.h(x, z) + 1.6, y0 + (tall ? 5.5 : 4.0));
    return { pos: [x, y, z], look: [a.x, y0 - (tall ? 2.4 : 0.8), a.z] };
  }
  update(dt) { this.sync(); }
  summary() { return { lit: this.flames(), solved: this.solved, open: this.open, presses: this.presses, at: { x: this.at.x, z: this.at.z } }; }
}
