// The Stormwall, step 3 (Dec 14, 2026): the lessons. Mirrormere's runner (game/mirrormere/mere_lessons.js, itself Home
// Isle's isle_lessons.js with five additions; both imported and NOT changed) does all the work: one small card, one
// sentence a step, a ring round the real control or a marker in the world, Skip, one lesson at a time, each shown once and
// saved, Gear's "How to play"; the lessons done on Home Isle in this browser are not taught again. This file only gives it
// the Stormwall: the list (storm_lessons.json), what is true here (st) and where its markers stand (point).
import { MereLessons } from '../mirrormere/mere_lessons.js';
import HOME from '../home-isle/lessons.json';
import DATA from './storm_lessons.json';

const WORD_KEYS = ['say', 'keys'];
// the list: the Stormwall's own lessons as written, Home Isle's brought across word for word (Mirrormere's mereLessonList,
// copied: it reads Mirrormere's own list)
export function stormLessonList() {
  const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l]));
  return DATA.lessons.map(e => {
    if (!e.from) return { ...e, home: false };
    const h = H[e.from]; if (!h) throw new Error('storm_lessons.json: no Home Isle lesson ' + e.from);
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
const { hypot, sin, cos } = Math;
export class StormLessons extends MereLessons {
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = stormLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
  }
  st(name) {
    const P = this.p, G = this.g, s = G.st, w = P.player(), A = G.A, n = G.lastNear, M = P.marks, L = M.P;
    switch (name) {
      case 'lanternHeld': return (s.held.seaGlassLantern || 0) > 0;
      case 'lanternPlanned': return (s.plan.candles || []).some(c => c.item === 'seaGlassLantern') || s.plan.pieces.includes('seaGlassLantern');
      case 'lanternSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'seaGlassLantern')) && !A.planDiffers(s); }
      case 'anyStormSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'riteDone': return (s.rites || []).includes('lampRoom');
      case 'nearRite': return !!(n && n.what === 'rite');
      case 'onRoof': return hypot(w.pos.x - M.roof.x, w.pos.z - M.roof.z) < 6 && Math.abs(w.pos.y - M.roof.y) < 1.5;
      case 'onStack': return hypot(w.pos.x - L.great.x, w.pos.z - L.great.z) < 9 && w.pos.y > L.great.base - 1;
      case 'onLedge': return !!L.ledge && hypot(w.pos.x - L.ledge.x, w.pos.z - L.ledge.z) < 5 && Math.abs(w.pos.y - L.ledge.y) < 2;
      case 'ledgeTaken': return [...G.taken].some(f => f.at === 'ledge');
      case 'climbed': return !!(P.S.climbed);
      case 'skylarkOn': return ['io', 'kore'].some(k => (s.witches[k].passives || []).includes('skylark'));
      case 'nearGap': case 'pastGap': { const C = L.causeway, t = C.gap.at, gx = C.a.x + sin(C.yaw) * t, gz = C.a.z + cos(C.yaw) * t, d = hypot(w.pos.x - gx, w.pos.z - gz);
        if (name === 'nearGap') return d < 14; const al = (w.pos.x - C.a.x) * sin(C.yaw) + (w.pos.z - C.a.z) * cos(C.yaw); return al > t + C.gap.len / 2 + 1 && d < 40; }
      default: return super.st(name);
    }
  }
  point(name) {
    const P = this.p, G = this.g, M = P.marks, L = M.P, W = P.world;
    switch (name) {
      case 'roof': return { x: M.roof.x, y: M.roof.y + 2.5, z: M.roof.z };
      case 'great': return { x: G.great.x, y: G.great.y + 2, z: G.great.z };
      case 'ledge': return L.ledge && { x: L.ledge.x, y: L.ledge.y + 1.5, z: L.ledge.z };
      case 'stones': return { x: M.roof.x, y: M.roof.y + 2.5, z: M.roof.z };      // (Mirrormere's marker name for its rite: here the lamp room)
      default: return super.point(name);
    }
    void W;
  }
  todo() {
    const G = this.g, gs = G.greatState(), out = [], asks = ((G.R.D.levels.greatAltars[G.land] || {}).asks || {});
    for (const m of gs.missing) {
      if (m.what === 'level') out.push('level ' + asks.level);
      else if (m.what === 'rite' && m.line) out.push('the Rite of the Lamp Room');
      else if (m.what === 'wrecklight') out.push('the Wrecklight beaten');
    }
    return out.length ? out.join(' and ') : 'nothing more';
  }
}
