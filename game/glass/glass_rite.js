// The Glass Desert, step 3: the Rite of the Glass at the table of the two hourglasses by the great altar (Altars of
// Thariea, Dec 14, 2026). Eleven Altars' own rite, unchanged in what it asks (its lore, docs/lore: "measure exactly nine
// minutes with a seven-minute and a four-minute glass"), in Eleven Altars' own rite panel (chapter/rite.js openPanel, as
// Mirrormere's Rite of the Still Mere), on Eleven Altars' own prop (props/hourglasses.js: the seven and the four, set on the
// table by step 2: glass_marks.js table()). Eleven Altars has no puzzle code for this rite, so its sums are made here
// (glass_clock.js, tested in node) and its panel drawn here: the two glasses with their sand, four buttons ("Turn the seven",
// "Turn the four", "Wait for the sand", "Nine minutes now") and "Start again".
//   - It is opened by walking up to the table: within 4 m the prompt says "Begin the rite" (Home Isle's word); tapping it,
//     or E, opens the panel.
//   - The glasses on the table turn and run as the panel's do (the prop's own sand, set from the sums each frame).
//   - Solving it teaches Sandglass to both witches for good and gives the rite's XP (the shared XP table's solveRite),
//     marks the rite done (rules.rites gets 'glass'), and the great altar no longer names it (glass_levels.json asks.rites).
// While the panel is open the witches stand still and the camera looks at the table from the side away from the altar, so
// the glasses stand in the top of the screen above the panel; "Leave the rite" puts everything back.
import { openPanel, chime } from 'ea/chapter/rite.js';
import { GlassClock, GLASSES, NINE, ONE_WAY, play } from './glass_clock.js';

export const RITE = {
  id: 'glass', spell: 'sandglass', reach: 4,
  title: 'The Rite of the Glass', name: 'the Rite of the Glass',
  intro: 'Measure exactly nine minutes with a seven-minute and a four-minute glass.', spellName: 'Sandglass',
  table: 'A table by the great altar, and on it two hourglasses: one of seven minutes, one of four.',
  learned: 'Sandglass: for a heartbeat the world slows. Crumbling glass bridges hold, falling things hang.',
};
const SPM = 2;      // seconds a minute, as Eleven Altars' prop (props/hourglasses.js secondsPerMinute)
const TURN_S = 0.6;
const { hypot, sin, cos, max, min, sqrt, PI } = Math;
const NAME = { g7: 'seven', g4: 'four' };

export class GlassRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    const M = page.marks; this.at = M.tableAt; this.hg = M.hg; this.altar = M.P.altar;
    this.clock = new GlassClock(); this.open = false; this.told = false; this.turns = 0; this.anim = {}; this.waiting = null; this.wrong = 0;
    this.draw3d(true);
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  near(w) { if (this.solved || !this.at) return false; const d = hypot(w.pos.x - this.at.x, w.pos.z - this.at.z); return d < RITE.reach && Math.abs(w.pos.y - this.at.y) < 4; }
  // ---------------------------------------------------------------- the panel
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
        this.open = false; this.waiting = null; this.Pn = null; S.hold = false; S.panelBusy = false; S.freeCam = null; S.snap = true;
        for (const id of ['#hud', '#touch']) { const e = document.querySelector(id); if (e && (id !== '#touch' || P.touch)) e.classList.remove('gone'); }
        if (solved) { G.say(RITE.learned, 4400); G.say('You learned Sandglass, both of you, for good. Choose it beside the Cast button.', 5000); if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600); }
        G.ev('riteLeave', { solved }); G.save('rite');
      },
    });
    this.closePanel = close; return close;
  }
  puzzle(Pn, done) {
    this.Pn = Pn; this.done = done;
    Pn.board.innerHTML = `<div id="glRite" style="display:flex;gap:18px;align-items:flex-end;justify-content:center">${['g7', 'g4'].map(k => `<figure style="margin:0;text-align:center"><svg id="glSvg_${k}" width="${k === 'g7' ? 64 : 50}" height="${k === 'g7' ? 100 : 78}" viewBox="0 0 70 110"></svg><figcaption id="glCap_${k}" style="font-size:13px;color:#c9bad8"></figcaption></figure>`).join('')}
      <div id="glMin" style="min-width:120px;font-size:15px;color:#f0c97a;text-align:left"></div></div>`;
    const b = this.btn = {};
    b.g7 = Pn.act('Turn the seven', () => this.turn('g7'));
    b.g4 = Pn.act('Turn the four', () => this.turn('g4'));
    b.wait = Pn.act('Wait for the sand', () => this.wait());
    b.nine = Pn.act('Nine minutes now', () => this.answer());
    b.again = Pn.act('Start again', () => this.again());
    Pn.say('Turn a glass to begin. The minutes count from the first turn.');
    this.paint();
  }
  turn(k) {
    if (this.waiting) return;
    this.clock.turn(k); this.turns++; this.anim[k] = { t: 0 };
    this.g.ev('riteTurn', { glass: k, t: this.clock.t });
    this.say(`The ${NAME[k]} is turned: ${this.clock.g[k].top} minute${this.clock.g[k].top === 1 ? '' : 's'} of sand on top.`);
    this.paint();
  }
  wait() {
    if (this.waiting) return;
    const d = this.clock.next();
    if (d == null) { this.say('No sand is running. Turn a glass.'); return; }
    this.waiting = { d, t: 0, dur: d * SPM }; this.paint();
    this.say('The sand runs…');
  }
  endWait() {
    const r = this.clock.wait(); this.waiting = null;
    try { chime(880, 1.2, 0.05); } catch (_) { }
    const out = r.out.map(k => 'the ' + NAME[k]).join(' and ');
    this.say(`${out[0].toUpperCase() + out.slice(1)} ${r.out.length > 1 ? 'have' : 'has'} run out. ${this.clock.t} minute${this.clock.t === 1 ? '' : 's'} since the first turn.`);
    this.g.ev('riteWait', { t: this.clock.t, out: r.out });
    this.paint();
  }
  answer() {
    if (this.waiting) return;
    const r = this.clock.answer();
    if (r.ok) { this.g.ev('riteAnswer', { ok: true }); this.paint(); this.done(); return; }
    this.wrong++; this.g.ev('riteAnswer', { ok: false, t: r.t });
    this.say(r.t == null ? 'Nothing has been measured yet. Turn a glass to begin.' : `That is ${r.t} minute${r.t === 1 ? '' : 's'}, not nine. Start again and try another way.`);
  }
  again() { if (this.waiting) return; this.clock.reset(); this.anim = {}; this.draw3d(true); this.g.ev('riteAgain'); this.say('All the sand below again. Turn a glass to begin.'); this.paint(); }
  say(t) { if (this.Pn) this.Pn.say(t); }
  // the two glasses in the panel: the sand on top runs down through the neck into the bulb below
  paint(tops = null) {
    if (!this.Pn) return;
    const C = this.clock;
    for (const k of ['g7', 'g4']) {
      const s = C.share(k, tops), q = sqrt(max(0, s)), f = 1 - s, h = 50 * (1 - sqrt(max(0, 1 - f)));
      const svg = document.getElementById('glSvg_' + k); if (!svg) continue;
      const run = this.waiting && C.g[k].top > 0;
      svg.innerHTML = `<rect x="2" y="0" width="66" height="5" rx="2" fill="#5a3d24"/><rect x="2" y="105" width="66" height="5" rx="2" fill="#5a3d24"/>
        <polygon points="${35 - 30 * q},${55 - 50 * q} ${35 + 30 * q},${55 - 50 * q} 35,55" fill="#d9b56a"/>
        <polygon points="5,105 65,105 ${65 - 30 * (h / 50)},${105 - h} ${5 + 30 * (h / 50)},${105 - h}" fill="#d9b56a"/>
        ${run ? '<line x1="35" y1="55" x2="35" y2="104" stroke="#d9b56a" stroke-width="1.6"/>' : ''}
        <polygon points="5,5 65,5 37,53 37,57 65,105 5,105 33,57 33,53" fill="none" stroke="#efe6f7" stroke-opacity=".75" stroke-width="2" stroke-linejoin="round"/>`;
      const top = tops ? tops[k] : C.g[k].top;
      document.getElementById('glCap_' + k).textContent = `${GLASSES[k].min}-minute: ${Math.round(top * 10) / 10} on top`;
    }
    const m = document.getElementById('glMin');
    if (m) { const t = C.t == null ? null : C.t + (this.waiting ? this.waiting.d * min(1, this.waiting.t / this.waiting.dur) : 0);
      m.innerHTML = t == null ? 'Not started' : `Minutes since the first turn:<br><b style="font-size:24px">${Math.floor(t + 1e-6)}</b>`; }
    if (this.btn) for (const b of Object.values(this.btn)) b.disabled = !!this.waiting;
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    for (const w of ['io', 'kore']) { const W = s.witches[w]; if (!W.learned.includes(RITE.spell)) W.learned.push(RITE.spell); }
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: RITE.spell }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    if (this.c.chosen) this.c.chosen[P.player().kind] = RITE.spell;
    G.save('rite');
  }
  // for the test panel: the rite's one answer played through at once (the same buttons' sums)
  quick() { this.clock.reset(); return play(this.clock, ONE_WAY); }
  // the table's line, once, when she first walks up to it
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.table, 3600); } }
  // the camera while the panel is open: on the table's far side from the altar, above it, looking down past it, so the
  // glasses stand in the top of the screen (the panel sits low and wide)
  view() {
    const a = this.at, al = this.altar, tall = innerWidth < innerHeight, d = tall ? 3.4 : 2.6;
    let dx = a.x - al.x, dz = a.z - al.z; const l = hypot(dx, dz) || 1; dx /= l; dz /= l;
    const side = 0.35, x = a.x + (dx * cos(side) - dz * sin(side)) * d, z = a.z + (dz * cos(side) + dx * sin(side)) * d;
    return { pos: [x, a.y + (tall ? 2.6 : 1.9), z], look: [a.x, a.y + (tall ? -0.6 : 0.35), a.z] };
  }
  // ---------------------------------------------------------------- the glasses on the table, from the sums
  draw3d(now = false, tops = null) {
    const H = this.hg; if (!H) return;
    for (const k of ['g7', 'g4']) {
      const G = this.clock.g[k], s = this.clock.share(k, tops), key = s.toFixed(4) + ':' + G.flip;
      if (now || this['_' + k] !== key) { H.set(k, s, G.flip); H.g[k].running = false; this['_' + k] = key; }
      const an = this.anim[k];
      if (an) { const f = min(1, an.t / TURN_S), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2, r = (G.flip - 1 + e) * PI;
        H.groups[k].rotation.x = H.groups[k + 'glass'].rotation.x = r; if (f >= 1) delete this.anim[k]; }
      H.g[k].s.visible = !!(this.waiting && G.top > 0);
    }
  }
  update(dt) {
    for (const a of Object.values(this.anim)) a.t += dt;
    let tops = null;
    if (this.waiting) { const W = this.waiting; W.t += dt; if (W.t >= W.dur) this.endWait(); else { tops = this.clock.peek(W.t / W.dur); this.paint(tops); } }
    this.draw3d(false, tops);
  }
  summary() { return { ...this.clock.state(), turns: this.turns, wrong: this.wrong, waits: this.clock.waits, solved: this.solved, open: this.open, at: this.at && { x: this.at.x, z: this.at.z }, nine: NINE }; }
}
