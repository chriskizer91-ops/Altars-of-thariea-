export const ARRIVED = String.raw`(() => { const G = __M().growth, s = G.summary(), J = G.journey || {};
  return { level: s.level, xp: s.xp, by: s.arrived && s.arrived.by, pieces: Object.keys(s.held || {}).filter(k => s.held[k] > 0).length,
    io: s.learned.io.length, kore: s.learned.kore.length, beaten: J.beaten || null, lowest: J.lowest || null, lands: J.lands || null,
    problems: (G.arriveProblems || []).slice(0, 6), greatLit: s.greatLit }; })()`;
export const FINISH = String.raw`(() => { const G = __M().growth, out = { quick: 0, forced: [] };
  for (let i = 0; i < 40; i++) { const r = G.quickLevel(); out.quick++; if (!r) break; }
  const GS = () => G.greatState ? G.greatState() : { lit: !!((G.st.great || {}).home), missing: G.wraithBeaten ? [{ what: 'level', line: 'the bar' }] : [{ what: 'wraith', line: 'the Blight Wraith (Home Isle)' }] };
  let gs = GS();
  for (let round = 0; round < 3 && !gs.lit; round++) {
    for (const m of gs.missing || []) {
      if (m.what === 'rite') { G.quickRites(); out.forced.push('rite'); continue; }
      if (m.what === 'level') continue;
      if (m.what === 'wraith') { G.wraithBeaten = true; out.forced.push('wraith'); continue; }
      G[m.what + 'Cut'] = true; G[m.what + 'Beaten'] = true; G.bosses = { ...(G.bosses || {}), [m.what]: (G.bosses || {})[m.what] || 'medium' };
      out.forced.push(m.what);
    }
    for (let i = 0; i < 10; i++) { if (!G.quickLevel()) break; }
    gs = GS();
  }
  out.lit = !!gs.lit; out.missing = (gs.missing || []).map(m => m.what + ': ' + m.line);
  const s = G.summary(); out.level = s.level; out.xp = s.xp; out.bosses = G.bosses || null;
  return out; })()`;
