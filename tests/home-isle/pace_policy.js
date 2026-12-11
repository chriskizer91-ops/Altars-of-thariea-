// Home Isle step 3b: the standard path, played by the rules (A: game/shared/altar_rules.js, R: Eleven Altars' rules as
// this game builds them). Used by tests/home-isle/pace.py (in the page, with the island's real distances) and by
// balance.mjs (no distances). Plain JavaScript, no imports, so the page test can load it as text.
//
// The player (a proposal of how someone plays, not a rule of the game):
//   - visits every place once, nearest first from where she is (shrines, landmarks, camp altars, finds), runs at the
//     page's 7 m/s, climbs at the same speed; goes to the great altar as soon as the bar stops at level 3 (or, with
//     opts.everything, after every place is visited); then out
//   - picks up everything; wears a teaching piece of gear while it still teaches (the first free or non-teaching slot)
//   - plans her altar whenever something new comes: a piece that still teaches goes on if there is a free place; if the
//     altar is full, a piece whose spells are all learned makes room for it. Sets the plan at the next camp altar
//     (raising a camp altar counts: she stands at it). The candles are the game's own (one more each level).
// Seconds for each thing done (proposals): raise a camp altar 3, kindle a shrine 2, take a find 2, wear gear 8,
// set the altar 9 (the ritual 1.7 and reading the card) plus 15 for each piece changed in the menu, light the great altar 12.
const SECS = { raise: 3, kindle: 2, take: 2, wear: 8, set: 9, perPiece: 15, great: 12, speed: 7,
  // stage B: a fair guess at each rite's puzzle for a first-time player (seconds; proposals)
  rite: { votive: 45, bell: 60, basin: 90, loom: 45, orrery: 60, graft: 60 },
  // step 4 (Dec 11): calming one cursed animal (it comes to her, a few casts, its thank-you) and the staged fights, as a
  // first-time player plays them: the bars fill, she reads her menu and taps (wait mode: the bars stop while she reads)
  calm: 14, snarlFight: 12, perSnarl: 12, wraith: 130 };      // (Dec 11: the wraith: about 85 s of play for a card-following player in wraith_balance.py, 17 to 21 turns, plus about 2 s to choose each)
function pacePath(A, R, stops, start, opts = {}) {
  const S = { ...SECS, ...(opts.secs || {}) }, D = R.D, st = A.newGame(), rows = [], NAME = { io: 'Io', kore: 'Kore' };
  let x = start.x, z = start.z, y = start.y || 0, t = 0, moves = 0, sets = 0, pendingWhy = [];
  const central = opts.central || ((R.D.levels.greatAltars.home || {}).asks || {}).rites || [];
  const left = stops.filter(s => s.kind !== 'great' && s.kind !== 'exit' && (s.kind !== 'beast' || opts.everything)), great = stops.find(s => s.kind === 'great'), exit = stops.find(s => s.kind === 'exit');
  // step 4: the animals she meets on her way (cursed ones within opts.meet metres of her path come to her), the random
  // fights (opts.fights: the page's own rule, as an expected count), the Blight Wraith (a stop the great altar asks for)
  const beasts = stops.filter(s => s.kind === 'beast'), F4 = opts.fights || null, wantsWraith = !!(((R.D.levels.greatAltars.home || {}).asks || {}).wraith) && stops.some(s => s.kind === 'wraith');
  let calmLeft = F4 ? F4.calm0 : 0, chance = 0, nFights = 0, nSnarls = 0, nCalmed = 0;
  const calmed = new Set();
  function walkLeg(x0, z0, x1, z1) {      // what happens along a leg: animals met, fights
    const d = Math.hypot(x1 - x0, z1 - z0), did = [];
    if (!d) return did;
    if (opts.meet) for (const b of beasts) { if (calmed.has(b)) continue; const t0 = Math.max(0, Math.min(1, ((b.x - x0) * (x1 - x0) + (b.z - z0) * (z1 - z0)) / (d * d))), px = x0 + (x1 - x0) * t0, pz = z0 + (z1 - z0) * t0;
      if (Math.hypot(b.x - px, b.z - pz) < opts.meet) { calmed.add(b); nCalmed++; t += S.calm; did.push(`calmed a ${b.name} on the way (+${D.xp.calmBeast} XP)`, ...deed('calmBeast')); } }
    if (F4) for (let k = 0, n = Math.ceil(d / 5); k < n; k++) {
      const px = x0 + (x1 - x0) * (k + 0.5) / n, pz = z0 + (z1 - z0) * (k + 0.5) / n, step = d / n;
      if (F4.notNear.some(q => Math.hypot(px - q.x, pz - q.z) < q.r)) continue;
      if (calmLeft > 0) { calmLeft -= step; continue; }
      chance += F4.perMetre * step;
      if (chance >= 1) { chance -= 1; nFights++; const n2 = F4.packAvg; nSnarls += n2; t += S.snarlFight + S.perSnarl * n2; calmLeft = F4.calm; const out = []; for (let i = 0; i < Math.round(n2); i++) out.push(...deed('cutSnarl')); did.push(`a staged fight: ${n2} snarls (+${Math.round(n2) * D.xp.cutSnarl} XP)`, ...out); }
    }
    return did;
  }
  const teachesStill = id => ((D.items[id] || {}).teaches || []).some(a => R.WHO.some(w => D.abilities[a].learn?.[w] != null && !R.isLearned(st, w, a)));
  const gearTeaches = id => ((D.gear[id] || {}).abilities || []).some(a => R.WHO.some(w => D.abilities[a].learn?.[w] != null && !R.isLearned(st, w, a)));
  const setNames = () => { const al = A.setAltar(st); return al ? al.pieces.filter(p => !A.isCandle(p.item)).map(p => D.items[p.item].name) : []; };
  const hers = () => ({ io: st.witches.io.learned.map(a => D.abilities[a].name), kore: st.witches.kore.learned.map(a => D.abilities[a].name) });
  function replan() {
    const P = st.plan, cap = A.allows(st.level).pieces, carried = Object.keys(st.held).filter(id => st.held[id] > 0 && !A.isCandle(id));
    for (const id of carried) if (!P.pieces.includes(id) && teachesStill(id)) {
      if (P.pieces.length < cap) P.pieces.push(id);
      else { const out = P.pieces.findIndex(p => !teachesStill(p)); if (out >= 0) P.pieces.splice(out, 1, id); }
    }
    // a free place and nothing new that teaches: keep a learned piece for its strength (nothing is used up)
    for (const id of carried) if (P.pieces.length < cap && !P.pieces.includes(id)) P.pieces.push(id);
  }
  function wear(id) {
    const g = D.gear[id], who = R.WHO.find(w => (g.abilities || []).some(a => D.abilities[a].learn?.[w] != null && !R.isLearned(st, w, a))) || null;
    if (!who) return null; const cur = st.witches[who].worn[g.slot];
    if (cur && gearTeaches(cur)) return null;
    const r = R.equip(st, who, id); return r.ok ? `${NAME[who]} wears the ${g.name}` : null;
  }
  function deed(name, what) {
    const r = A.gain(st, name), out = [];
    for (const w of R.WHO) for (const a of r.learned[w] || []) out.push(`${NAME[w]} learns ${D.abilities[a].name} for good`);
    for (const L of r.grew) out.push(`LEVEL ${L} (bar filled)`);
    if (r.grew.length) pendingWhy.push('level ' + st.level);
    if (r.grew.length && opts.snap) opts.snap('L' + st.level, st, t);      // (Dec 11: the kits for the virtual play testers)
    // gear that has taught all it can comes off for the next teacher (the Silver Thimble: Io, then Kore)
    for (const w of R.WHO) for (const [slot, id] of Object.entries(st.witches[w].worn)) if (id && !gearTeaches(id)) for (const g of Object.keys(st.bag)) if (st.bag[g] > 0 && D.gear[g].slot === slot && gearTeaches(g)) { const m = wear(g); if (m) { out.push(m); t += S.wear; } }
    return out;
  }
  function setHere(at) {
    replan();
    const before = A.setAltar(st) ? A.planOf(A.setAltar(st)).pieces : [];
    if (!A.planDiffers(st) && A.setAltar(st)) return null;
    const whyNow = pendingWhy.slice();
    const r = A.setPlan(st, at); if (!r.ok) return 'could not set: ' + r.problems.join(' ');
    const now = st.plan.pieces, changed = now.filter(p => !before.includes(p)).length + before.filter(p => !now.includes(p)).length;
    t += S.set + S.perPiece * changed; sets++;
    const why = pendingWhy.join(', '); pendingWhy = [];
    const because = whyNow.some(w => w.startsWith('new')) && whyNow.some(w => w.startsWith('level')) ? 'both' : whyNow.some(w => w.startsWith('level')) ? 'a bar filled' : 'found something to try';
    return { changed, why, because, line: `SET (${changed} piece${changed === 1 ? '' : 's'} changed${why ? '; ' + why : ''})` };
  }
  let legDid = [];
  function go(s) { const d = Math.hypot(s.x - x, s.z - z) + Math.abs((s.y || 0) - y); legDid = walkLeg(x, z, s.x, s.z); t += d / S.speed; moves += d; x = s.x; z = s.z; y = s.y || 0; return d; }
  function row(s, d, did, set) {
    rows.push({ n: rows.length + 1, kind: s.kind, name: s.name, metres: Math.round(d), minute: +(t / 60).toFixed(1), xp: st.xp, level: st.level, did: [...legDid, ...did].filter(Boolean),
      set: set && set.line ? set : null, altar: setNames(), candles: (A.setAltar(st) || { pieces: [] }).pieces.filter(p => A.isCandle(p.item)).reduce((n, p) => n + A.count(p.item), 0),
      flames: R.stats(st, 'io').flames, hers: hers(), heavy: !!(set && set.changed >= 3 && /level/.test(set.why)) });
  }
  while (left.length) {
    // the bar has stopped: straight to the great altar
    const ritesLeft = central.filter(r => !(st.rites || []).includes(r)), wraithLeft = wantsWraith && !st.wraith;
    if (!opts.everything && A.barOf(st).last === 'great' && great && !st.great.home && !ritesLeft.length && !wraithLeft) break;
    // the bar has stopped and central rites remain: those next (nearest first)
    const pool = !opts.everything && A.barOf(st).last === 'great' && (ritesLeft.length || wraithLeft) ? left.filter(s => (s.kind === 'rite' && ritesLeft.includes(s.rite)) || (s.kind === 'wraith' && wraithLeft)) : left;
    pool.sort((a, b) => (Math.hypot(a.x - x, a.z - z) + Math.abs((a.y || 0) - y)) - (Math.hypot(b.x - x, b.z - z) + Math.abs((b.y || 0) - y)));
    const s = pool[0]; left.splice(left.indexOf(s), 1); const d = go(s), did = [];
    let set = null;
    if (s.kind === 'shrine') { t += S.kindle; did.push(`kindled (+${D.xp.lightAltar} XP)`, ...deed('lightAltar')); }
    else if (s.kind === 'rite') { t += S.rite[s.rite] || 60; st.rites = [...(st.rites || []), s.rite]; const id = Object.keys(D.abilities).find(k => D.abilities[k].rite === s.rite);
      for (const w of R.WHO) if (id && !st.witches[w].learned.includes(id)) st.witches[w].learned.push(id);
      const gift = (opts.riteGives || {})[s.rite]; if (gift) { st.held[gift] = (st.held[gift] || 0) + 1; pendingWhy.push('new ' + D.items[gift].name); }
      did.push(`rite solved: ${id ? D.abilities[id].name : 'gives the ' + D.items[gift].name} (+${D.xp.solveRite + D.xp.lightAltar} XP)${central.includes(s.rite) ? ' [central]' : ''}`, ...deed('solveRite'), ...deed('lightAltar')); }
    else if (s.kind === 'landmark') { did.push(`found (+${D.xp.findPlace} XP)`, ...deed('findPlace')); }
    else if (s.kind === 'wraith') { t += S.wraith; st.wraith = true; did.push(`the Blight Wraith cut loose (+${D.xp.cutEntity} XP)`, ...deed('cutEntity')); }
    else if (s.kind === 'beast') { if (calmed.has(s)) continue; calmed.add(s); nCalmed++; t += S.calm; did.push(`calmed (+${D.xp.calmBeast} XP)`, ...deed('calmBeast')); }
    else if (s.kind === 'find') { t += S.take; if (s.gear) { R.addGear(st, s.id); did.push('took the ' + D.gear[s.id].name); const m = wear(s.id); if (m) { did.push(m); t += S.wear; } } else { st.held[s.id] = (st.held[s.id] || 0) + 1; did.push('took the ' + D.items[s.id].name); pendingWhy.push('new ' + D.items[s.id].name); } }
    else if (s.kind === 'camp') { t += S.raise; did.push('raised'); for (const id of s.waiting || []) { st.held[id] = (st.held[id] || 0) + 1; did.push('took the ' + D.items[id].name); pendingWhy.push('new ' + D.items[id].name); } set = setHere(s.id); }
    row(s, d, did, set);
  }
  if (opts.snap) opts.snap('beforeGreat', st, t);
  // the great altar, and out
  const out = { rows, sets, metres: Math.round(moves) };
  if (great && A.barOf(st).last === 'great' && central.every(r => (st.rites || []).includes(r)) && (!wantsWraith || st.wraith)) {
    const d = go(great); t += S.great; const before = A.setAltar(st) ? A.planOf(A.setAltar(st)).pieces : [];
    const r = A.lightGreat(st, 'home', { rites: st.rites || [], wraith: !!st.wraith || !wantsWraith }); replan(); A.setPlan(st, 'home'); sets++;
    row(great, d, ['lit: LEVEL 4, the altar grows (6 places, a cluster of 3 and a single)'], { changed: st.plan.pieces.filter(p => !before.includes(p)).length, why: 'level 4', line: 'SET there and then' });
    out.greatAt = { minute: +(t / 60).toFixed(1), ok: r.ok };
  }
  if (exit) { const d = go(exit); row(exit, d, ['out over the eased edge: the end card'], null); }
  out.minutes = +(t / 60).toFixed(1); out.left = left.map(s => s.name); out.fights = nFights; out.snarls = nSnarls; out.calmed = nCalmed; out.xp = st.xp; out.level = st.level;
  out.l3At = (rows.find(r => r.level >= 3) || {}).minute ?? null; out.l2At = (rows.find(r => r.level >= 2) || {}).minute ?? null;
  out.l3Share = rows.find(r => r.level >= 3) ? +(rows.findIndex(r => r.level >= 3) / Math.max(1, stops.filter(s => !['great', 'exit', 'beast'].includes(s.kind)).length)).toFixed(2) : null;
  return out;
}
if (typeof module !== 'undefined') module.exports = { pacePath, SECS };
globalThis.pacePath = pacePath; globalThis.PACE_SECS = SECS;
