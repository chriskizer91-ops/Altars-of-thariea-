// The Red Mesas, step 3 (Dec 14, 2026): the Rite of Echoes at the three singing stones. Eleven Altars' lore (3-places.md):
// "The Rite of Echoes: sing three notes so that the canyon's echo answers with the song carved on the dais (a bell rite,
// with the echo's delay)". Eleven Altars has the stones (props/singing_stones.js: three stones, low, middle and high, each
// with its note carved as one, two and three rings of turquoise; it sings a stone, and plays the canyon's echo after a
// delay) but no puzzle for them, so the puzzle is this page's own, in Eleven Altars' rite panel (chapter/rite.js openPanel,
// used as it is). A call Christopher can overrule:
//   - the song carved on the dais is three notes, shown as their rings: High, Low, Middle (SONG below)
//   - she sings three notes, one tap a stone (Low, Middle, High); each stone hums and its turquoise lights
//   - after the echo's delay (1.2 s, the stones' own) the canyon sings them back, LAST NOTE FIRST, fainter (an echo off
//     the far wall returns the last sound first): so to be answered with the carved song, she sings it backwards
//     (Middle, Low, High). The panel says how many of the echo's notes answer the carving; after the first try it says
//     "The canyon sings it back, the last note first." so no one is stuck
//   - solving it teaches Stonesong to both witches for good, gives the rite's XP (solveRite, 30), and marks the rite done
//     (rules.rites gets 'echoes'; the great altar no longer names it: mesas_levels.json asks.rites)
// It is opened by walking up to the stones: within 7.5 m (as Mirrormere's) the prompt says "Begin the rite".
// While the panel is open the witches stand still and the camera looks at the stones from the mesa's side.
import { openPanel, chime } from 'ea/chapter/rite.js';

export const RITE = {
  id: 'echoes', spell: 'stonesong', reach: 7.5,
  title: 'The Rite of Echoes', name: 'the Rite of Echoes', spellName: 'Stonesong',
  intro: "Sing three notes so that the canyon's echo answers with the song carved on the dais.",
  stones: 'Three singing stones on the rim: low, middle and high, their notes carved as rings of turquoise.',
  after: 'Stonesong: sing to a wall of rock and ledges step out of it, a stair to climb, for a while.',
};
export const NOTES = ['Low', 'Middle', 'High'];
export const SONG = [2, 0, 1];            // the carving: High, Low, Middle
export const HZ = [262, 330, 392];       // the stones' notes (C, E, G)
export const DELAY = 1.2;                 // the echo's delay (the stones' own: singing_stones.js echo)
const { hypot, sin, cos, max } = Math;
// the canyon's answer to a song (the last note first), and how many of its notes answer the carving
export const echoOf = sung => sung.slice().reverse();
export const answers = sung => echoOf(sung).filter((n, i) => n === SONG[i]).length;

export class MesasRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.P.stones; this.model = M.singing;
    this.open = false; this.told = false; this.tries = 0; this.sung = [];
    if (this.model) this.model.onSing = i => chime(HZ[i], 1.6, 0.07);
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  near(w) { if (this.solved || !this.at) return false; const W = this.p.world, d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - W.h(this.at.x, this.at.z)) < 4; }
  begin() {
    if (this.open || this.solved || !this.at) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin');
    S.hold = true; S.panelBusy = true; P.input.keys = {}; P.input.x = P.input.y = 0; P.input.jump = false;
    for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.add('gone'); }
    const sl = document.getElementById('spellList'); if (sl) sl.remove();
    S.freeCam = this.view(); S.snap = true;
    const close = openPanel({ title: RITE.title, intro: RITE.intro, spellName: RITE.spellName }, (Pn, done) => this.puzzle(Pn, done), {
      onSolve: () => this.solve(),
      onLeave: solved => {
        this.open = false; this.sung = []; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.after, 4400); G.say('You learned Stonesong, both of you, for good. Choose it beside the Cast button.', 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  // the panel: the carved song (its rings), what she has sung, and the three stones to sing
  puzzle(Pn, done) {
    const rings = n => `<span style="display:inline-flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;width:40px;height:44px">${'<i style="display:block;width:26px;height:4px;border-radius:2px;background:#4fd8c8"></i>'.repeat(n + 1)}</span>`;
    const hint = document.createElement('div'); hint.style.cssText = 'display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:10px;font-size:13px;color:#c9bad8;flex-wrap:wrap';
    hint.innerHTML = '<span>Carved on the dais:</span>' + SONG.map(n => `<span title="${NOTES[n]}" style="display:inline-flex;flex-direction:column;align-items:center">${rings(n)}<small>${NOTES[n]}</small></span>`).join('');
    Pn.board.before(hint); Pn.cleanup.push(() => hint.remove());
    let busy = false;
    const draw = () => {
      Pn.board.innerHTML = '';
      NOTES.forEach((name, i) => {
        const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;width:92px';
        col.innerHTML = `<div style="width:${44 + i * 8}px;height:${58 + i * 14}px;border-radius:22px 22px 6px 6px;background:linear-gradient(#c27a52,#7a3a24);display:grid;place-items:center;box-shadow:inset 0 -6px 10px rgba(0,0,0,.35)">${rings(i)}</div>`;
        const b = document.createElement('button'); b.textContent = 'Sing ' + name; b.style.marginTop = '4px'; b.style.minWidth = '88px';
        b.onclick = () => { if (busy || this.solved) return; this.sing(i); Pn.say('You sang: ' + this.sung.map(n => NOTES[n]).join(', ') + (this.sung.length < 3 ? '…' : '. Listen…'));
          if (this.sung.length === 3) { busy = true; const sung = this.sung.slice(); this.listen(sung).then(() => { busy = false; this.sung = []; this.tries++;
            const n = answers(sung), back = echoOf(sung).map(k => NOTES[k]).join(', ');
            this.g.ev('riteTry', { sung: sung.slice(), n });
            if (n === 3) { done(); return; }
            Pn.say(`The canyon answers: ${back}. ${n ? `${n} of its notes answer the carving.` : 'None of its notes answer the carving.'}${this.tries >= 1 ? ' The canyon sings it back, the last note first.' : ''}`); }); } };
        col.appendChild(b); Pn.board.appendChild(col);
      });
    };
    draw(); Pn.say('Tap the stones to sing three notes.');
  }
  sing(i) { this.sung.push(i); if (this.model) this.model.sing(i); else chime(HZ[i], 1.6, 0.07); }
  // the echo: after the delay, the canyon sings the notes back, last first, fainter (the stones' own echo; chimes beside it)
  async listen(sung) {
    const seq = echoOf(sung);
    if (this.model) this.model.echo(seq, DELAY);
    await new Promise(r => setTimeout(r, DELAY * 1000));
    for (const i of seq) { chime(HZ[i], 1.4, 0.03); await new Promise(r => setTimeout(r, 700)); }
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
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.stones, 3600); } }
  // the camera while the panel is open: on the mesa's side of the stones (they face the temple), above them, looking past
  // them out over the canyon, so the stones stand in the free top part of the screen
  view() {
    const W = this.p.world, a = this.at, y0 = W.h(a.x, a.z), tall = innerWidth < innerHeight, d = tall ? 11 : 8, back = a.yaw + Math.PI;
    const x = a.x + sin(back) * d, z = a.z + cos(back) * d, y = max(W.h(x, z) + 1.6, y0 + (tall ? 3.4 : 2.2));
    return { pos: [x, y, z], look: [a.x, y0 - (tall ? 3.6 : 1.6), a.z] };
  }
  update(dt) { }      // (the stones' hum is moved by the places each frame: mesas_marks.js update)
  summary() { return { song: SONG.map(n => NOTES[n]), solved: this.solved, open: this.open, tries: this.tries, at: this.at && { x: this.at.x, z: this.at.z } }; }
}
