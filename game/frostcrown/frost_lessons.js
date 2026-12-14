// Frostcrown Peaks, step 3 (Dec 14, 2026): the lessons. Copied from the Stormwall's storm_lessons.js (read only):
// Mirrormere's runner (game/mirrormere/mere_lessons.js, itself Home Isle's isle_lessons.js with five additions; both
// imported and NOT changed) does all the work: one small card, one sentence a step, a ring round the real control or a
// marker in the world, Skip, one lesson at a time, each shown once and saved, Gear's "How to play"; the lessons done on
// Home Isle in this browser are not taught again. This file only gives it Frostcrown: the list (frost_lessons.json), what
// is true here (st) and where its markers stand (point).
import { MereLessons } from '../mirrormere/mere_lessons.js';
import HOME from '../home-isle/lessons.json';
import DATA from './frost_lessons.json';

const WORD_KEYS = ['say', 'keys'];
// the list: Frostcrown's own lessons as written, Home Isle's brought across word for word (the Stormwall's list maker)
export function frostLessonList() {
  const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l]));
  return DATA.lessons.map(e => {
    if (!e.from) return { ...e, home: false };
    const h = H[e.from]; if (!h) throw new Error('frost_lessons.json: no Home Isle lesson ' + e.from);
    const l = JSON.parse(JSON.stringify(h));
    for (const k of ['trigger', 'needs', 'doneIf', 'oldSave', 'known', 'under', 'cut']) if (e[k] !== undefined) l[k] = e[k];
    if (e.only) l.steps = e.only.map(i => l.steps[i]);
    for (const [i, o] of Object.entries(e.stepsOver || {})) { for (const k of Object.keys(o)) if (WORD_KEYS.includes(k)) throw new Error('stepsOver may not change words: ' + e.from); Object.assign(l.steps[+i], o); }
    const changed = [];
    for (const [i, o] of Object.entries(e.words || {})) { Object.assign(l.steps[+i], o); if (!o.keys) delete l.steps[+i].keys; changed.push(+i); }
    l.home = true; l.changed = changed;
    return l;
  });
}
const { hypot } = Math;
export class FrostLessons extends MereLessons {
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = frostLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
  }
  st(name) {
    const P = this.p, G = this.g, s = G.st, w = P.player(), A = G.A, n = G.lastNear, M = P.marks;
    switch (name) {
      case 'candlesHeld': return (s.held.iceCandles || 0) > 0;
      case 'candlesPlanned': return (s.plan.candles || []).some(c => c.item === 'iceCandles') || s.plan.pieces.includes('iceCandles');
      case 'candlesSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'iceCandles')) && !A.planDiffers(s); }
      case 'anyFrostSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'riteDone': return (s.rites || []).includes('frozenRings');
      case 'nearRite': return !!(n && n.what === 'rite');
      case 'nearBridge': return !!M.bridge && hypot(w.pos.x - M.bridge.x, w.pos.z - M.bridge.z) < 22;
      default: return super.st(name);
    }
  }
  point(name) {
    const P = this.p, G = this.g, M = P.marks, W = P.world;
    switch (name) {
      case 'rings': return { x: M.ringAt.x, y: M.ringAt.y + 3.2, z: M.ringAt.z };
      case 'stones': return { x: M.ringAt.x, y: M.ringAt.y + 3.2, z: M.ringAt.z };      // (Mirrormere's marker name for its rite: here the rings)
      case 'bridge': return M.bridge && { x: M.bridge.x, y: W.h(M.bridge.x, M.bridge.z) + 2, z: M.bridge.z };
      case 'great': return { x: G.great.x, y: G.great.y + 2, z: G.great.z };
      default: return super.point(name);
    }
  }
  todo() {
    const G = this.g, gs = G.greatState(), out = [], asks = ((G.R.D.levels.greatAltars[G.land] || {}).asks || {});
    for (const m of gs.missing) {
      if (m.what === 'level') out.push('level ' + asks.level);
      else if (m.what === 'rite' && m.line) out.push('the Rite of the Frozen Rings');
      else if (m.what === 'rimeOrrery') out.push('the Rime Orrery cut loose');
    }
    return out.length ? out.join(' and ') : 'nothing more';
  }
}
