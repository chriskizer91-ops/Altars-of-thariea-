// pacer_test.mjs: checks the frame cap's pacing (game/shared/pacer.js) without a screen: the screen's refreshes are
// made up (60, 90, 120 and 144 a second, each with a little jitter, and with some slow frames), and the test counts
// which refreshes get drawn and how far apart they are.   node tests/home-isle/pacer_test.mjs
import { makePacer } from '../../game/shared/pacer.js';
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
function run(hz, cap, seconds = 10, slowEvery = 0) {
  const P = makePacer(); P.setCap(cap); const per = 1000 / hz; let t = 1000, drawn = [], skippedVsyncs = 0;
  for (let i = 0; i < hz * seconds; i++) {
    t += per + (rnd() - 0.5) * 0.6;                        // the browser's refresh times wobble a little
    if (slowEvery && i % slowEvery === 0 && i) t += per;  // now and then a frame takes too long: one refresh is missed
    if (P.tick(t)) drawn.push(t);
  }
  const gaps = drawn.slice(1).map((v, i) => v - drawn[i]).slice(hz);       // after the first second (it learns the screen)
  const fps = (drawn.length - 1) / ((drawn[drawn.length - 1] - drawn[0]) / 1000);
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length, sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / gaps.length);
  return { hz, cap: cap || 'none', fps: +fps.toFixed(2), gapMs: +mean.toFixed(2), spreadMs: +sd.toFixed(2), minMs: +Math.min(...gaps).toFixed(1), maxMs: +Math.max(...gaps).toFixed(1) };
}
const rows = [];
for (const hz of [60, 90, 120, 144]) for (const cap of [30, 60, 0]) rows.push(run(hz, cap));
rows.push({ ...run(90, 30, 10, 40), note: 'a missed refresh every 40' });
rows.push({ ...run(60, 30, 10, 25), note: 'a missed refresh every 25' });
console.table(rows);
const bad = rows.filter(r => r.cap === 30 && !r.note && ((r.hz !== 144 && Math.abs(r.fps - 30) > 0.3) || r.spreadMs > 1));
console.log(bad.length ? 'SMOOTH 30 NOT EVEN: ' + JSON.stringify(bad) : 'Smooth 30: 30 frames a second, evenly spaced, on 60, 90 and 120 a second screens (28.8, evenly, on a 144 one).');
