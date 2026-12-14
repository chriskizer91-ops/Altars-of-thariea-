// The Glass Desert, step 3: the Rite of the Glass's own sums, with nothing to draw (so node can test them: tests/glass).
// Eleven Altars' rite, unchanged in what it asks: "measure exactly nine minutes with a seven-minute and a four-minute glass".
//   - Both glasses start with all their sand below (Eleven Altars' hourglasses prop starts that way: nothing runs until a
//     glass is turned). Turning a glass puts the sand that was below on top: top = its minutes - what was on top.
//   - The minutes are counted from the first turn.
//   - Time moves on only by waiting: "Wait for the sand" lets the sand run until the next glass runs out (the panel shows
//     it running, two seconds a minute as Eleven Altars' prop does), so a turn always comes at the moment a glass empties,
//     as the puzzle means, never a little late because a hand was slow (a call he can overrule: see docs/glass/REPORT.md).
//   - "Nine minutes now" answers it: right when exactly nine minutes have passed since the first turn.
// One way: turn both; when the four runs out (4) turn it; when the seven runs out (7) turn it; when the four runs out (8)
// turn the seven again (it has run one minute, so one minute goes back on top); when it runs out, nine minutes.
export const GLASSES = { g7: { min: 7, name: 'seven' }, g4: { min: 4, name: 'four' } };
export const NINE = 9;

export class GlassClock {
  constructor() { this.reset(); }
  reset() { this.g = { g7: { top: 0, flip: 0 }, g4: { top: 0, flip: 0 } }; this.t = null; this.log = []; this.waits = 0; }
  started() { return this.t != null; }
  running() { return Object.keys(this.g).filter(k => this.g[k].top > 0); }
  turn(k) {
    const G = this.g[k]; if (!G) return null;
    G.top = GLASSES[k].min - G.top; G.flip++;
    if (this.t == null) this.t = 0;
    this.log.push({ t: this.t, turn: k, top: G.top });
    return G.top;
  }
  // minutes until the next glass runs out (null when no sand runs)
  next() { const r = this.running(); return r.length ? Math.min(...r.map(k => this.g[k].top)) : null; }
  // the glasses' sand on top after f (0..1) of the wait to come, without moving time (for drawing the sand as it runs)
  peek(f) { const d = (this.next() || 0) * f, o = {}; for (const k of Object.keys(this.g)) o[k] = Math.max(0, this.g[k].top - (this.g[k].top > 0 ? d : 0)); return o; }
  // wait until the next glass runs out: time moves on, the glasses that ran out are returned
  wait() {
    const d = this.next(); if (d == null) return { ran: 0, out: [] };
    const out = [];
    for (const k of Object.keys(this.g)) { const G = this.g[k]; if (G.top > 0) { G.top -= d; if (G.top <= 0) { G.top = 0; out.push(k); } } }
    this.t += d; this.waits++; this.log.push({ t: this.t, out });
    return { ran: d, out };
  }
  answer() { const ok = this.t != null && this.t === NINE; this.log.push({ t: this.t, answer: ok }); return { ok, t: this.t }; }
  share(k, tops = null) { return (tops ? tops[k] : this.g[k].top) / GLASSES[k].min; }
  state() { return { t: this.t, g7: { ...this.g.g7 }, g4: { ...this.g.g4 } }; }
}
// the turns of one answer, for the tests and the test panel
export const ONE_WAY = ['turn g7', 'turn g4', 'wait', 'turn g4', 'wait', 'turn g7', 'wait', 'turn g7', 'wait', 'answer'];
export function play(clock, steps) {
  let last = null;
  for (const s of steps) { if (s === 'wait') last = clock.wait(); else if (s === 'answer') last = clock.answer(); else last = clock.turn(s.split(' ')[1]); }
  return last;
}
