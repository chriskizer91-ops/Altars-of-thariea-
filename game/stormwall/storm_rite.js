// The Stormwall, step 3 (Dec 14, 2026): the Rite of the Lamp Room, on the lighthouse roof. Eleven Altars' lore
// (docs/lore/3-places.md): "turn the old lens's prisms so the beam goes out to sea and not back to land (a beam-routing
// puzzle)". Its pieces are Eleven Altars' own lens and four prisms (props/lens_prisms.js), set on the roof by step 2
// (storm_marks.js); its panel is Eleven Altars' chapter rite panel (chapter/rite.js openPanel), as Mirrormere's rite.
// Eleven Altars has no code for this rite's rules, so they are made here (a call he can overrule):
//   - the lamp burns in the lens and throws its beam toward prism 1. Each prism, turned in eighths (0 to 7), sends the beam
//     it is given on in that eighth's direction (0 along prism 1's side, then round as the prisms stand: prism 2's side is
//     2 eighths on). Sent at another prism, the beam goes to it; sent through the lens, it is lost; sent past them all, it
//     leaves the lamp room through that side's window.
//   - the rite is answered when the beam passes through all four prisms and leaves on the sea's side (away from the land
//     the lighthouse looks at). Every prism starts turned so the beam shines back on the land.
//   - solving it lights the lamp for good (its beam out to sea), teaches Ivyhold to both witches for good (Eleven Altars'
//     lore: the Stormwall teaches Ivyhold; a call: the lore names no rite for it), gives the rite's XP (solveRite), marks it
//     done (rules.rites gets 'lampRoom'), and the great altar no longer names it.
// The puzzle's rules are plain functions (route, answered), tested in node (tests/stormwall/rite_test.mjs).
import { openPanel } from 'ea/chapter/rite.js';
import { LENS_LAMP } from 'ea/props/lens_prisms.js';

export const RITE = {
  id: 'lampRoom', spell: 'ivyhold', reach: 5.5,
  title: 'The Rite of the Lamp Room', name: 'the Rite of the Lamp Room', spellName: 'Ivyhold',
  intro: 'Turn the prisms so the lighthouse beam goes out to sea, through all four, and not back to the land.',
  room: 'The lamp room. The lens is dark, and its four prisms are turned toward the land.',
  learned: 'Ivyhold: walk into a sheer rock face and keep going to climb it, as ivy does.',
};
const { hypot, sin, cos, PI, max, round, abs } = Math;
// the prisms in the lens's own frame (props/pieces/lens_prisms.mjs PRISMS: 1.3 m out; prism 1 toward +x, then round toward
// -z, -x, +z); the land lies toward +z (storm_marks.js turns the lens's +z to the causeway's land end)
export const PR = 1.3, ANG = k => k * PI / 2, POS = [0, 1, 2, 3].map(k => [cos(ANG(k)) * PR, -sin(ANG(k)) * PR]);
const dirOf = s => [cos(s * PI / 4), -sin(s * PI / 4)];
export const START = [6, 6, 6, 6];
// where the beam goes: { path: [[x, z], ...] from the lamp, visits: [prism indexes], ends: 'sea' | 'land' | 'coast' | 'lens' | 'loop' }
export function route(steps) {
  const path = [[0, 0]], visits = []; let at = 0, from = [0, 0];
  for (let n = 0; n < 6; n++) {
    if (visits.includes(at)) return { path, visits, ends: 'loop' };
    visits.push(at); const p = POS[at]; path.push(p.slice());
    const [dx, dz] = dirOf(steps[at]); let hit = null;
    for (let j = 0; j < 4; j++) { if (j === at) continue; const q = POS[j], vx = q[0] - p[0], vz = q[1] - p[1], L = hypot(vx, vz); if (abs(vx / L - dx) < 1e-6 && abs(vz / L - dz) < 1e-6 && L < 2.2) hit = j; }
    // straight across (the opposite prism) goes through the lens: lost
    const tx = -p[0], tz = -p[1], tl = hypot(tx, tz); if (abs(tx / tl - dx) < 1e-6 && abs(tz / tl - dz) < 1e-6) { path.push([0, 0]); return { path, visits, ends: 'lens' }; }
    if (hit == null) { path.push([p[0] + dx * 40, p[1] + dz * 40]); return { path, visits, ends: dz < -0.1 ? 'sea' : dz > 0.1 ? 'land' : 'coast' }; }
    from = p; at = hit;
  }
  void from; return { path, visits, ends: 'loop' };
}
export const answered = steps => { const r = route(steps); return r.ends === 'sea' && r.visits.length === 4; };
const SAYS = { sea: 'The beam goes out to sea.', land: 'The beam shines back on the land. The birds would fly into it.', coast: 'The beam runs along the coast.', lens: 'The beam turns back into the lens and is lost.', loop: 'The beam turns back on itself.' };
export function says(steps) { const r = route(steps); return r.ends === 'sea' && r.visits.length < 4 ? `The beam goes out to sea, but only through ${r.visits.length} of the four prisms.` : SAYS[r.ends]; }

export class StormRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.lens = M.lens; this.roof = M.roof; this.at = { x: M.roof.x, z: M.roof.z, y: M.roof.y };
    this.faces = START.slice(); this.open = false; this.told = false; this.turns = 0;
    this.lens.set(this.faces);      // the prisms start as the board shows them (the lens model starts at 0, 0, 0, 0: found by tests/stormwall/headless.mjs)
    this.show();
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  setFaces(f) { const F = Array.isArray(f) && f.length === 4 && f.every(x => x >= 0 && x < 8) ? f : START; this.faces.splice(0, 4, ...F); this.lens.set(this.faces); this.show(); }
  // the beam drawn along the route, in the lens's frame (lit while the panel is open, and for good once answered)
  show() {
    const on = this.open || this.solved, y = LENS_LAMP[1];
    this.lens.lit = on ? 1 : 0; this.lens.beam(on ? route(this.faces).path.map(([x, z]) => [x, y, z]) : []);
  }
  near(w) { if (this.solved) return false; return hypot(w.pos.x - this.at.x, w.pos.z - this.at.z) < RITE.reach && abs(w.pos.y - this.at.y) < 2.2; }
  begin() {
    if (this.open || this.solved) return null;
    const P = this.p, G = this.g, S = P.S;
    this.open = true; G.ui.prompt(''); G.ev('riteBegin'); this.show();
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
  // the panel's board: the lamp room seen from above (the land at the bottom, the sea at the top), the prisms and the beam
  puzzle(Pn, done) {
    const draw = () => {
      const r = route(this.faces), sc = 34, c = 80, X = x => c + x * sc, Z = z => c + z * sc;
      const pts = r.path.map(([x, z]) => { const L = hypot(x, z), k = L > 3 ? 2.2 / L : 1; return `${X(x * k)},${Z(z * k)}`; }).join(' ');
      Pn.board.innerHTML = `<svg viewBox="0 0 160 160" width="200" height="200" aria-label="the lamp room from above">
        <text x="80" y="12" text-anchor="middle" fill="#8ec8c0" font-size="10">sea</text><text x="80" y="156" text-anchor="middle" fill="#c9a870" font-size="10">land</text>
        <circle cx="80" cy="80" r="74" fill="none" stroke="rgba(240,201,122,.25)"/>
        <polyline points="${pts}" fill="none" stroke="#ffd59a" stroke-width="3" stroke-linecap="round" opacity=".9"/>
        <circle cx="80" cy="80" r="11" fill="rgba(255,213,154,.35)" stroke="#e8c070"/>
        ${POS.map(([x, z], k) => { const [dx, dz] = dirOf(this.faces[k]); return `<g><circle cx="${X(x)}" cy="${Z(z)}" r="9" fill="${r.visits.includes(k) ? 'rgba(255,213,154,.5)' : 'rgba(80,110,130,.5)'}" stroke="#cfe6ee"/>
          <line x1="${X(x)}" y1="${Z(z)}" x2="${X(x) + dx * 13}" y2="${Z(z) + dz * 13}" stroke="#cfe6ee" stroke-width="2"/><text x="${X(x)}" y="${Z(z) + 3.5}" text-anchor="middle" fill="#14202a" font-size="10" font-weight="700">${k + 1}</text></g>`; }).join('')}
      </svg>`;
      Pn.say(says(this.faces));
    };
    for (let k = 0; k < 4; k++) Pn.act(`Turn prism ${k + 1}`, () => {
      if (this.solved) return;
      this.lens.turn(k, 1); this.faces[k] = this.lens.steps[k]; this.turns++; this.g.ev('riteTurn', { faces: this.faces.slice() }); this.show(); draw();
      if (answered(this.faces)) done();
    });
    draw();
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    this.show(); G.save('rite');
  }
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.room, 3600); } }
  // the camera while the panel is open: over the roof, looking down at the lens and the prisms from the land's side
  view() {
    const R0 = this.roof, tall = innerWidth < innerHeight, d = tall ? 6.5 : 5, x = R0.x + sin(R0.yaw) * d, z = R0.z + cos(R0.yaw) * d;
    return { pos: [x, R0.y + (tall ? 6.5 : 4.5), z], look: [R0.x, R0.y + (tall ? -1.5 : 0.2), R0.z] };
  }
  update() { }
  summary() { const r = route(this.faces); return { faces: this.faces.slice(), ends: r.ends, visits: r.visits, solved: this.solved, open: this.open, turns: this.turns, at: { ...this.at } }; }
}
void max; void round;
