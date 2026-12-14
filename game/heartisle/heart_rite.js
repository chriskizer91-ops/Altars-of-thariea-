// The Heartisle, step 3 (Dec 14, 2026): the Rite of Ten Roots. Eleven Altars' own rite, as its lore and its keep give it
// (docs/lore/3-places.md: "light the ten towers so the beams meet on the star"; game/src/heartisle/keep.js KEEP.rite:
// light(k), aimIn(k), solved(), onSolved). Made in the shape of Mirrormere's mere_rite.js (the same calls, so
// heart_cast.js, heart_growth.js and heart_lessons.js use it the same way), with the Heartisle's own working:
//   - each tower of the ring wall has a cold brazier on its top (heart_keep.js: Eleven Altars' braziers, one per tower).
//     At a tower's foot, inside the ring (heart_layout.js P.towers[k].foot), the prompt says "Light the tower"; tapping it,
//     or E, lights that tower's brazier, and a moment later its mirror turns to the star on the greatest altar's floor
//     and its beam reaches it (KEEP.rite.light(k), then aimIn(k): Eleven Altars' own).
//   - the towers may be lit in any order. When all ten beams meet on the star, the rite is done: its XP (the shared
//     table's solveRite), the save's rites get 'tenroots', and the great altar no longer names it.
//   - a call he can overrule: Eleven Altars' lore says the rite "uses all ten rites' ideas" and that the ring wall needs
//     Ivyhold and Stonesong; lands 3 to 10, where those are learned, are not built yet, so nothing here asks for them.
//   - it teaches nothing when it is done: Hearthcall is "taught, after the end" (Eleven Altars' lore), so it belongs to
//     the ending (step 4; heart_growth.js ending()).
//   - step 4's slot: a Blight Wraith guards each tower (heart_layout.js FIGHTS.wraiths). guard(k) is where its fight
//     will say whether the tower can be lit yet; in this wave every tower can be.
// Unlike Mirrormere's rite it has no panel: open stays false, the witches keep walking. Lighting a tower is one press.
import { KEEP } from './heart_keep.js';

const { hypot, max } = Math;
export const RITE = {
  id: 'tenroots', reach: 6.5, aimAfter: 1.1,
  title: 'The Rite of Ten Roots', name: 'the Rite of Ten Roots',
  intro: 'Light the ten towers so the beams meet on the star.',
  towers: 'Ten towers in the ring wall, each with a cold brazier on its top, each looking out over the sea to one of the great altars.',
  done: 'The ten beams meet on the star. The greatest altar waits for its candles.',
};
// the ten regions, in Eleven Altars' tower order (layout.mjs TOWERS: k = 0..9), by the names this game uses
export const REGION = { frostcrown: 'Frostcrown', redmesas: 'Red Mesas', stormwall: 'the Stormwall', glassdesert: 'the Glass Desert', bogmire: 'Bogmire Fen', mirrormere: 'Mirrormere', home: 'Home Isle', heartwood: 'the Heartwood', northwood: 'Northwood', harvest: 'Harvest Downs' };

export class HeartRite {
  constructor(page, growth, cast) {
    this.p = page; this.g = growth; this.c = cast;
    this.towers = page.marks.P.towers;
    this.open = false; this.told = false; this.lights = 0; this.wait = [];
    this.at = this.towers[0].foot; this.k = 0;
    this.guard = () => true;        // step 4: each tower's Blight Wraith
    const R = KEEP.rite; if (R) R.onSolved = () => this.solve();
  }
  get solved() { return (this.g.st.rites || []).includes(RITE.id); }
  get lit() { return KEEP.rite ? KEEP.rite.lit.slice() : []; }
  litCount() { return KEEP.rite ? KEEP.rite.lit.filter(Boolean).length : 0; }
  // the nearest tower not yet lit, within reach of its foot (and on the ground there, not on the wall walk above it)
  near(w) {
    const R = KEEP.rite; if (this.solved || !R) return false;
    const W = this.p.world; let best = null, bd = 1e9;
    for (const t of this.towers) { if (R.lit[t.k]) continue; const d = hypot(w.pos.x - t.foot.x, w.pos.z - t.foot.z); if (d < bd) { bd = d; best = t; } }
    if (!best || bd > RITE.reach || Math.abs(w.pos.y - W.h(best.foot.x, best.foot.z)) > 4) return false;
    this.k = best.k; this.at = best.foot; return true;
  }
  label() { const t = this.towers[this.k]; return t && this.guard(t.k) ? 'Light the tower' : 'The tower is guarded'; }
  // light tower k (the one near): its brazier now, its mirror turned to the star a moment later
  begin() {
    const R = KEEP.rite, G = this.g, k = this.k; if (!R || this.solved || R.lit[k] || !this.guard(k)) return null;
    R.light(k); this.lights++;
    this.wait.push({ k, t: RITE.aimAfter });
    const n = this.litCount(), t = this.towers[k];
    { const r = REGION[t.region] || t.region; G.say(`${/^the /.test(r) ? 'The ' + r.slice(4) : 'The ' + r} tower burns. ${n} of 10.`, 2600); }      // ("the Stormwall" -> "The Stormwall tower")
    G.ev('towerLit', { k, region: t.region, n }); G.ev('riteBegin', { k });
    G.save('rite');
    return true;
  }
  solve() {
    const P = this.p, G = this.g, s = G.st;
    if (this.solved) return;
    s.rites = [...new Set([...(s.rites || []), RITE.id])];
    G.deed('solveRite', RITE.title);
    G.events.push({ t: P.S.t, what: 'rite', kind: RITE.id, spell: null }); G.ev('riteSolved'); G.ev('rite:' + RITE.id);
    G.say(RITE.done, 4600);
    if (G.great && !G.st.great[G.land]) G.say(G.greatLine(), 4600);
    G.save('rite');
  }
  // the towers' line, once, at the first tower she walks up to
  greet() { if (!this.told) { this.told = true; this.g.say(RITE.towers, 4200); this.g.say(RITE.intro, 3600); } }
  view() { return null; }
  update(dt) {
    const R = KEEP.rite; if (!R) return;
    for (let i = this.wait.length - 1; i >= 0; i--) { const q = this.wait[i]; q.t -= dt; if (q.t <= 0) { this.wait.splice(i, 1); R.aimIn(q.k); this.g.ev('towerAimed', { k: q.k }); } }
    if (this.solved && !R.done) { R.done = true; R.all(); }     // a save with the rite done: every beam on the star at once
  }
  // the save: which towers burn (the rite done: all of them)
  faces() { return this.lit.map(b => (b ? 1 : 0)); }
  setFaces(f) {
    const R = KEEP.rite; if (!R) return;
    if (this.solved) { R.done = true; R.all(); return; }
    if (!Array.isArray(f)) return;
    const star = R.star;
    f.forEach((on, k) => { if (!on || k > 9) return; R.lit[k] = true; R.inn[k] = true; const b = KEEP.braziers[k].b; b.set(true); b.root.updateMatrixWorld(true); b.aimAt(star, 0.01); });
    R.check();
  }
  summary() { return { lit: this.faces(), n: this.litCount(), solved: this.solved, open: this.open, lights: this.lights, near: this.k, at: { x: this.at.x, z: this.at.z }, towers: this.towers.map(t => ({ k: t.k, region: t.region, x: +t.foot.x.toFixed(1), z: +t.foot.z.toFixed(1) })) }; }
}
void max;
