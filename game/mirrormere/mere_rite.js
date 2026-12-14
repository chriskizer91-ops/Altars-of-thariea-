// Mirrormere, step 3 stage B (Dec 13, 2026): the Rite of the Still Mere at the three standing stones. Eleven Altars' own
// rite, unchanged in what it asks: "Turn the stones until their reflections in the lake spell the star carved on the
// drowned dais." Its own panel (chapter/rite.js openPanel), its own puzzle (chapter/mirrormere/stones.js StillMere.puzzle:
// the three stones, each with a Turn button, the sign it shows and that sign's reflection, flipped top to bottom; the
// star on the dais above them) and its own words (chapter/mirrormere/index.js: SAY.stones, the panel's title and intro,
// SAY.reed). All read from Eleven Altars and used as they are; nothing in them is changed.
//   - It is opened by walking up to the stones: within 7.5 m (Eleven Altars' nearRite) the prompt says "Begin the rite"
//     (Home Isle's word for a shrine that holds a rite); tapping it, or E, opens the panel.
//   - The stones in the world are the ones step 2 set on the shore (mere_marks.js: Eleven Altars' baked stones on their
//     plinths, turned to the rite's starting faces): each Turn turns its stone a quarter, as Eleven Altars' does, and the
//     stones' silver glows once the rite is answered (stonesmodel.js update).
//   - Solving it teaches Reedbreath to both witches for good and gives the rite's XP (the shared XP table's solveRite),
//     marks the rite done (the save's rules.rites gets 'stillmere', as Home Isle's rites), and the great altar no longer
//     names it (mere_levels.json greatAltars.mirrormere.asks.rites).
// While the panel is open the witches stand still and the camera looks at the stones from the lake's side (the world goes
// on, so the stones are seen to turn); "Leave the rite" puts everything back.
// The stones' spot comes from the places' data (marks.P.stones) and the land's height, never from a model.
import * as THREE from 'three';
import { StillMere } from 'ea/chapter/mirrormere/stones.js';
import { STONES, SIGNS, DAIS, START, solvedBy } from 'ea/chapter/mirrormere/glyphs.js';
import { openPanel } from 'ea/chapter/rite.js';

export const RITE = {
  id: 'stillmere', spell: 'reedbreath', reach: 7.5,
  title: 'The Rite of the Still Mere', name: 'the Rite of the Still Mere',
  intro: 'Turn the stones until their reflections in the lake spell the star carved on the drowned dais.', spellName: 'Reedbreath',
  stones: 'Three standing stones on the shore, carved on every side, looking at the island.',
  reed: 'Reedbreath: the lake will let you breathe for a while. The drowned village lies under the east shore.',
};
const { hypot, sin, cos, PI, atan2, max } = Math;
// the faces that answer the dais (glyphs.js: each stone's reflection must read the dais' sign)
export const SOLVED = STONES.map((f, i) => f.findIndex(k => SIGNS[k].flip === DAIS[i]));

export class MereRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.P.stones; this.model = M.stonesM;
    this.faces = START.slice(); this.open = false; this.told = false; this.turns = 0;
    // Eleven Altars' StillMere, given the stones step 2 set (its constructor would build a second set): only its puzzle,
    // turnTo and update are used, unchanged
    const self = this;
    const sm = this.sm = Object.create(StillMere.prototype);
    sm.model = this.model; sm.faces = this.faces; sm.solved = false;
    sm.site = { kindled: false };
    sm.save = { s: { get stones() { return self.faces; }, set stones(v) { self.faces.splice(0, 3, ...v); self.turns++; self.g.ev('riteTurn', { faces: self.faces.slice() }); } }, done: (k, v) => { if (v) sm.solved = true; return sm.solved; }, save: () => { } };
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  // the stones' faces from a save (or solved, if the rite is done: Eleven Altars' constructor does the same)
  setFaces(f) {
    const F = this.solved ? SOLVED : (Array.isArray(f) && f.length === 3 && f.every(x => x >= 0 && x < 4) ? f : START);
    this.faces.splice(0, 3, ...F); this.sm.solved = this.solved; this.sm.site.kindled = this.solved;
    this.model.stones.forEach((st, i) => { st.pivot.rotation.y = -this.faces[i] * PI / 2; st.want = st.pivot.rotation.y; });
  }
  sync() { if (this.solved && !this.sm.solved) this.setFaces(SOLVED); }
  // walking up to the stones (Eleven Altars' nearRite: within 7.5 m, while unanswered)
  near(w) { if (this.solved) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - W.h(this.at.x, this.at.z)) < 4; }
  begin() {
    if (this.open || this.solved) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    // the witches stand still; the camera looks at the stones from the lake's side, a little above them
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.sm.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.reed, 4400); G.say(`You learned Reedbreath, both of you, for good. Choose it beside the Cast button.`, 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    this.c.chosen[P.player().kind] = RITE.spell;
    this.sm.site.kindled = true;
    G.save('rite');
  }
  // the stones' own line, once, when she first walks up to them (Eleven Altars says it as its panel opens; here the panel
  // would hide it)
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.stones, 3600); } }
  // the camera while the panel is open: in front of the stones (they look at the island), above them and looking down past
  // them, so the stones stand in the part of the screen the panel leaves free (the top: the panel sits low and wide)
  view() {
    const W = this.p.world, a = this.at, y0 = W.h(a.x, a.z), tall = innerWidth < innerHeight, d = tall ? 13 : 9;
    const x = a.x + sin(a.yaw) * d, z = a.z + cos(a.yaw) * d, y = max(W.h(x, z) + 1.6, y0 + (tall ? 3.6 : 2.4));
    return { pos: [x, y, z], look: [a.x, y0 - (tall ? 4.6 : 2.2), a.z] };
  }
  update(dt) {
    this.sync();
    this.sm.update(dt, this.p.S.t);       // (stones.js update: each stone turns to its face; the silver glows once answered)
  }
  summary() { return { faces: this.faces.slice(), solvedFaces: SOLVED, answered: solvedBy(this.faces), solved: this.solved, open: this.open, turns: this.turns, at: { x: this.at.x, z: this.at.z } }; }
}
void THREE; void atan2;
