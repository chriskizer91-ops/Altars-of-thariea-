// Altars: the frame cap (new for Home Isle, Dec 8, 2026). Christopher: "Yes I like a smooth 30 as a setting for the phone".
//
// The browser offers the page one chance to draw at every refresh of the screen (60 a second on most screens, 90 on the
// Pixel 7a's smooth display, 120 or 144 on some laptops). "Smooth 30" draws on every 2nd of 60, every 3rd of 90, every
// 4th of 120 (every 5th of 144: 28.8 a second): the frames come evenly spaced, a thirtieth of a second apart, instead of
// 60 that sags to 40 and back. The
// phone also does half the work or less, so it stays cooler.
//
//   const pace = makePacer(); pace.setCap(30);         // 30, 60, or 0 for no cap
//   requestAnimationFrame(function loop(t) { requestAnimationFrame(loop); if (pace.tick(t)) drawOneFrame(); });
//
// tick(t) answers with the milliseconds since the last frame drawn when this refresh should be drawn, and 0 when it
// should be skipped. How long a screen refresh is, is learned from the refreshes themselves (the quickest fifth of the
// last 40), so it works on any screen. Each frame is due a whole number of refreshes after the one before, so
// a missed refresh never makes the next frame come early.
export function makePacer() {
  const P = { cap: 0, vs: 16.67, prev: 0, last: 0, next: 0, d: [] };
  P.setCap = (fps) => { P.cap = +fps || 0; P.next = 0; };
  P.tick = (t) => {
    if (P.prev) { const dd = t - P.prev; if (dd > 3 && dd < 100) { P.d.push(dd); if (P.d.length > 40) P.d.shift(); const s = P.d.slice().sort((a, b) => a - b); P.vs = s[Math.floor(s.length * 0.2)]; } }
    P.prev = t;
    if (!P.cap) { const dt = P.last ? t - P.last : P.vs; P.last = t; return dt; }
    const per = 1000 / P.cap, q = per / P.vs, k = Math.max(1, Math.round(q));
    if (Math.abs(q - k) < 0.25) {
      // the cap is a whole number of refreshes (30 on a 60, 90 or 120 screen; 28.8 on a 144 one): draw every k-th
      // refresh, counted by the time since the last frame drawn, so frames are always the same distance apart
      if (P.last && t - P.last < (k - 0.5) * P.vs) return 0;
      const dt = P.last ? t - P.last : per; P.last = t; P.next = 0; return dt;
    }
    // otherwise (60 on a 90 screen): keep a beat of 1/cap seconds; if far behind, start the beat again from now
    if (P.next && t < P.next - P.vs * 0.5) return 0;
    const dt = P.last ? t - P.last : per; P.last = t;
    P.next = P.next && t - P.next < per ? P.next + per : t + per;
    return dt;
  };
  return P;
}
