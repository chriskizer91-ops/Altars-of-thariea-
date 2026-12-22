// Harvest Downs, step 3 (Dec 14, 2026): the lessons. Made from Northwood's north_lessons.js (made from Mirrormere's
// mere_lessons.js; read their headers). Christopher (Dec 10, for Home Isle; it rules every land): "I do think the game
// should walk a player through with instructions, at least the first time you encounter a new mechanic or a new part of
// the game."
//
// Home Isle's own runner (game/home-isle/isle_lessons.js, imported and NOT changed) does the work: one small card near the
// top, one sentence a step, a ring round the real control or a marker over the thing in the world, a step moves on when the
// player does it, Skip, one lesson at a time, each shown once and saved, and Gear's "How to play". This file only gives it
// Harvest Downs: the list (harvest_lessons.json), what is true here (st), where its markers stand (point), and what
// Mirrormere's and Northwood's files added to Home Isle's runner, kept:
//   1. THE RITE'S PANEL: no card while it is open (the scales stand in the free part of the screen above it), and a card
//      is never put over the brass scales while they are near (scalesBox, as Mirrormere's stones and Northwood's perch).
//   2. A PLAYER FROM EARLIER LANDS: on arriving fresh, the lessons done on every earlier land in this browser (Home Isle,
//      Mirrormere, Bogmire Fen, the Heartwood, Northwood) are not taught again (their saves keep them; same ids).
//      ?lessons=new on the address forgets them, as a brand-new player.
//   3. 'skipIf' on a step, 'known', 'cut' and several triggers split by '|'.
//   4. ON A LAPTOP "Got it" also answers to Enter, and a step that points at Cast or the chooser rings the "F cast" line.
// Harvest Downs: the river (swimming, Moonstep at its edge) as Mirrormere's lake; Mirrormere's lessons under the water
// are left out (the river hides no finds), and no card shows while she is sunk under it with Reedbreath.
// Nothing here pauses, slows or changes a rule, a timer, XP or a spell: the lessons only watch and show a card.
import { IsleLessons } from '../home-isle/isle_lessons.js';
import HOME from '../home-isle/lessons.json';
import DATA from './harvest_lessons.json';

const QS = new URLSearchParams(location.search);
export const HOME_SAVE_KEY = 'altars-of-thariea.home-isle.3b';      // (Home Isle's save: isle_growth.js SAVE_KEY)
export const MERE_SAVE_KEY = 'altars-of-thariea.mirrormere.3a';      // (Mirrormere's save: mere_growth.js SAVE_KEY)
// every earlier land's save, in the journey's order (each land's growth file's SAVE_KEY; read only, never written here)
export const EARLIER_SAVES = [[HOME_SAVE_KEY, 'Home Isle'], [MERE_SAVE_KEY, 'Mirrormere'], ['altars-of-thariea.bogmire.3', 'Bogmire Fen'],
  ['altars-of-thariea.heartwood.3', 'the Heartwood'], ['altars-of-thariea.northwood.3', 'Northwood']];
const NAME = { io: 'Io', kore: 'Kore' };
const WORD_KEYS = ['say', 'keys'];

// the list: Harvest Downs' own lessons as written, and Home Isle's brought across with their words exactly as Home Isle has them
export function harvestLessonList() {
  const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l]));
  return DATA.lessons.map(e => {
    if (!e.from) return { ...e, home: false };
    const h = H[e.from]; if (!h) throw new Error('harvest_lessons.json: no Home Isle lesson ' + e.from);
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

export class HarvestLessons extends IsleLessons {
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = harvestLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
    if (!this.on) return;
    // (4) Enter answers "Got it" on a laptop (the pointer is locked to the game while she looks around)
    if (!this.touch) {
      this.card.querySelector('.lok').textContent = 'Got it (Enter)';
      addEventListener('keydown', e => { if (e.code === 'Enter' && this.cur && !this.card.classList.contains('gone') && !this.card.querySelector('.lok').classList.contains('gone')) { e.preventDefault(); this.emit('ok'); } });
    }
  }
  // ---------------------------------------------------------------- what is true on Harvest Downs (Home Isle's runner asks)
  st(name) {
    const P = this.p, G = this.g, C = this.c, s = G.st, w = P.player(), W = P.world, A = G.A, n = G.lastNear;
    const deep = (x, z, d = 0.9) => W.h(x, z) < W.wlAt(x, z) - d;
    const has = id => (s.held[id] || 0) > 0 || (s.bag && s.bag[id] > 0) || ['io', 'kore'].some(k => Object.values(s.witches[k].worn || {}).includes(id));
    switch (name) {
      case 'nearGreat': return !!(n && n.what === 'site' && n.s.kind === 'great' && !s.great[G.land]);
      case 'greatLit': return !!s.great[G.land];
      case 'greatCanLight': return !s.great[G.land] && G.greatState().canLight;
      case 'isIo': return w.kind === 'io';
      case 'fallingFar': return !w.ground && w.vy < -5 && (w.airTop ?? w.pos.y) - w.pos.y > 6;
      case 'anyRaised': return G.sites.some(o => o.kind === 'lesser' && o.raised);
      case 'anyHarvestSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'gardenGrown': return !!C && C.form('io', 'lunarMend') >= 4;
      case 'strawHeld': return has('strawStar');
      case 'strawPlanned': return s.plan.pieces.includes('strawStar');
      case 'strawSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'strawStar')) && !A.planDiffers(s); }
      case 'riteDone': return (s.rites || []).includes('lastSheaf');
      case 'nearScales': return !!(n && n.what === 'rite');
      case 'nearFindLand': return !!(n && n.what === 'take');
      case 'anyFindTaken': return [...G.taken].some(f => !f.site);      // (a find picked up, not a piece given by raising a camp altar)
      // the river (Mirrormere's lake rules): swimming in its deep water; standing at its edge
      case 'swimming': return w.ground && deep(w.pos.x, w.pos.z) && !(C.field.moon > 0) && !C.diving();
      case 'atRiverEdge': return w.ground && !deep(w.pos.x, w.pos.z) && super.st('nearWater');
      case 'diving': return C.diving();
      default: return super.st(name);
    }
  }
  // where a marker stands on Harvest Downs (x, y, z), else Home Isle's (camp, bridge)
  point(name) {
    const P = this.p, G = this.g, W = P.world, M = P.marks.P;
    switch (name) {
      case 'camp1': { const o = G.sites.find(o => o.kind === 'lesser' && o.n === 1); return o && { x: o.x, y: o.y + 1.6, z: o.z }; }
      case 'scales': { const a = P.marks.scalesAt; return a && { x: a.x, y: a.y + 2.2, z: a.z }; }
      case 'ford': return M.ford && { x: M.ford.x, y: Math.max(W.h(M.ford.x, M.ford.z), W.wlAt(M.ford.x, M.ford.z)) + 2, z: M.ford.z };
      case 'great': return { x: G.great.x, y: G.great.y + 2, z: G.great.z };
      case 'wayOut': { const e = G.edge; return e && { x: e.x, y: Math.max(W.h(e.x, e.z), W.wlAt(e.x, e.z)) + 4, z: e.z }; }
      default: return super.point(name);
    }
  }
  // what the great altar still asks for, in plain words ({todo})
  todo() {
    const G = this.g, gs = G.greatState(), out = [], asks = ((G.R.D.levels.greatAltars[G.land] || {}).asks || {});
    for (const m of gs.missing) {
      if (m.what === 'level') out.push('level ' + asks.level);
      else if (m.what === 'rite' && m.line) out.push('the Rite of the Last Sheaf');
      else if (m.what === 'gleaner') out.push('the Gleaner beaten');
    }
    return out.length ? out.join(' and ') : 'nothing more';
  }
  words(s) {
    const d = this.data[this.cur.id] = { ...(this.data[this.cur.id] || {}) }, w = this.p.player();
    d.other = NAME[w.kind === 'io' ? 'kore' : 'io']; if (/\{todo\}/.test(s.say)) d.todo = this.todo();
    return super.words(s);
  }
  // ---------------------------------------------------------------- (3): the line, with several triggers, 'known' and 'cut'
  triggers() {
    const fresh = this.fresh; this.fresh = [];
    for (const l of this.list) {
      if (this.done[l.id] || this.queue.includes(l.id) || (this.cur && this.cur.id === l.id)) continue;
      const need = l.needs === undefined ? 'move' : l.needs; if (need && !this.done[need]) continue;
      let hit = false;
      for (const t of String(l.trigger).split('|')) {
        if (t === 'start') hit = this.p.S.t > 1.5;
        else if (t.startsWith('after:')) hit = !!this.done[t.slice(6)];
        else if (t.startsWith('st:')) hit = this.st(t.slice(3));
        else if (t.startsWith('ev:')) { const e = fresh.find(e => e.name === t.slice(3)); if (e) { hit = true; this.data[l.id] = e.data; } }
        if (hit) break;
      }
      if (!hit) continue;
      if ((l.doneIf && this.st(l.doneIf.slice(3))) || (l.known && this.done[l.known])) { this.finish(l.id, 'already'); continue; }
      if (l.cut) { this.queue = [l.id, ...this.queue.filter(q => q !== l.id)]; if (this.cur) { this.queue.splice(1, 0, this.cur.id); this.cur = null; this.hide(); } continue; }
      this.want(l.id);
    }
  }
  // a step passed over ('skipIf') counts as done
  met_(s) { if (s.skipIf && this.cond(s.skipIf)) return true; return super.met_(s); }
  cond(c) { return String(c).split('|').some(x => x.startsWith('done:') ? !!this.done[x.slice(5)] : x.startsWith('st:') ? this.st(x.slice(3)) : false); }
  // (1): nothing while the rite's panel is open; (the river) a card waits while she is sunk under it with Reedbreath
  ready(l) {
    if (this.c.rite && this.c.rite.open) return false;
    if (this.c.diving()) return false;
    return super.ready(l);
  }
  draw() {
    if (this.c.rite && this.c.rite.open) { this.glance(null); this.hide(); return; }
    if (this.card) { this.card.style.left = ''; this.card.style.transform = ''; }
    // a step about Cast or the chooser waits while a screen covers them (Gear, its "At the altar" page after Rest, the altar view)
    const s = this.cur && this.step(), G = this.g;
    if (s && s.point && /#bSpell|#bCast|#spellList/.test(s.point) && (G.ui.gear.isOpen() || G.ui.building || document.querySelector('#hud.gone'))) { this.glance(null); this.hide(); return; }
    super.draw();
    if (this.card && !this.card.classList.contains('gone')) this.place();
  }
  // where the card stands, after Home Isle's rule has put it near the top (Mirrormere's rule): (a) never over the brass
  // scales (the rite's own prop, as Mirrormere's stones); (b) on a wide screen
  // with the Gear screen open, beside Gear's panel rather than over its words (the laptop: Gear is 460 px wide in the middle)
  place() {
    const W = innerWidth, H = innerHeight, c = this.card, r = c.getBoundingClientRect(), cw = r.width, ch = r.height, pad = 10;
    const hit = (a, b) => a.x < b.x + b.w + 8 && b.x < a.x + a.w + 8 && a.y < b.y + b.h + 8 && b.y < a.y + a.h + 8;
    const keep = [this.ring, this.mark].filter(e => !e.classList.contains('gone')).map(e => { const q = e.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; });
    const gAct = document.getElementById('gAct'); if (gAct && this.visible(gAct)) { const q = gAct.getBoundingClientRect(); keep.push({ x: q.x, y: q.y, w: q.width, h: q.height }); }
    const put = (x, y) => { c.style.left = Math.round(x) + 'px'; c.style.transform = 'none'; c.style.top = Math.round(y) + 'px';
      const t = document.getElementById('toast'); if (t && t.style.top) t.style.top = Math.round(y + ch + 8) + 'px'; this.placed = { x, y }; };
    this.placed = null;
    const G = this.g, panel = document.querySelector('#gearView:not(.gr-gone) .gr-panel');
    if (panel && G.ui.gear.isOpen() && !G.ui.viewing) {
      const p = panel.getBoundingClientRect();
      if (p.x >= cw + 2 * pad) { const ring = keep[0], y = Math.min(Math.max(56, ring ? ring.y + ring.h / 2 - ch / 2 : r.y), H - ch - 8); put(p.x - cw - pad * 2, y); }
      return;
    }
    if (document.querySelector('#hud.gone')) return;      // (a screen of its own is up: Home Isle's rule is enough)
    const box = this.scalesBox(), avoid = [...(box ? [box] : []), ...this.witchBoxes()];
    const playH = H * 0.62, ok = a => !avoid.some(b => hit(a, b)) && !keep.some(k => hit(a, k)) && a.y >= 56 && a.y + a.h <= playH;
    // (a card moved aside stays there a moment while it is still clear, so it does not hop back and forth as she moves)
    const lp = this.lastPlace, t = this.p.S.t;
    if (lp && lp.key === this.showing && t - lp.t < 1.5 && ok({ x: lp.x, y: lp.y, w: cw, h: ch })) { put(lp.x, lp.y); return; }
    const at = { x: r.x, y: r.y, w: cw, h: ch }; if (!avoid.some(a => hit(at, a))) return;
    const tries = [...(lp && lp.key === this.showing ? [{ x: lp.x, y: lp.y }] : []), { x: r.x, y: 66 }, { x: 12, y: r.y }, { x: W - cw - 12, y: r.y }, { x: 12, y: 66 }, { x: W - cw - 12, y: 66 }];
    if (box) tries.push({ x: r.x, y: box.y + box.h + 12 }, { x: r.x, y: box.y - ch - 12 }, { x: 12, y: box.y + box.h + 12 }, { x: W - cw - 12, y: box.y + box.h + 12 });
    for (const q of tries) if (ok({ ...q, w: cw, h: ch })) { put(q.x, q.y); this.lastPlace = { key: this.showing, x: q.x, y: q.y, t }; return; }
    // no place clear of everything: the scales come first; the card may then stand over a witch
    if (box) { const ok2 = a => !hit(a, box) && !keep.some(k => hit(a, k)) && a.y >= 56 && a.y + a.h <= H - 8;
      for (const q of tries) if (ok2({ ...q, w: cw, h: ch })) { put(q.x, q.y); this.lastPlace = { key: this.showing, x: q.x, y: q.y, t }; this.overWitch = (this.overWitch || 0) + 1; return; } }
    this.crowded = (this.crowded || 0) + 1;      // (no clear place: left where Home Isle's rule put it; counted for the tests)
  }
  // the two witches on the screen: a box round each (feet to just over Io's hat), while in front of the camera
  witchBoxes() {
    const cam = this.p.camera, out = []; if (!cam) return out;
    const V = cam.position.constructor, v = new V(), right = new V().setFromMatrixColumn(cam.matrixWorld, 0);
    for (const w of [this.p.player(), this.p.ally()]) { if (!w || !w.m.root.visible) continue; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
      for (const h of [0, 1.0, 2.1]) for (const s of [-0.5, 0.5]) { v.set(w.pos.x + right.x * s, w.pos.y + h, w.pos.z + right.z * s).project(cam); if (v.z > 1 || v.z < -1) continue; n++;
        const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
      if (n === 6 && x1 > 0 && x0 < innerWidth && y1 > 0 && y0 < innerHeight && y1 - y0 < innerHeight * 0.8) out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); }
    return out;
  }
  // the brass scales on the screen (a box round them, 1.6 m tall, a little wider than the beam), while they are near and in
  // front of the camera; else null
  scalesBox() {
    const M = this.p.marks, O = M && M.scalesM, a = M && M.scalesAt, cam = this.p.camera; if (!O || !O.root.visible || !a || !cam) return null;
    if (Math.hypot(cam.position.x - a.x, cam.position.z - a.z) > 45) return null;
    const v = new (cam.position.constructor)(), bx = a.x, by = a.y, bz = a.z; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (const [dx, dy, dz] of [[-0.8, 0, 0], [0.8, 0, 0], [0, 0, -0.8], [0, 0, 0.8], [-0.8, 1.6, 0], [0.8, 1.6, 0], [0, 1.6, -0.8], [0, 1.6, 0.8]]) {
      v.set(bx + dx, by + dy, bz + dz).project(cam); if (v.z > 1 || v.z < -1) continue; n++;
      const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    if (!n) return null;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  // (4): on a laptop, a step about Cast or the chooser rings the "F cast" line
  target(s) {
    if (s && s.point && /\{(slot|gear)\}/.test(s.point)) { const g = this.lastGear(); s = { ...s, point: s.point.split('|').filter(p => g || !/\{/.test(p)).map(p => g ? p.replace('{slot}', g.slot).replace('{gear}', g.id) : p).join('|') }; }
    const t = super.target(s);
    // a row of the spell list low in its own scroll box is brought up into it (the list scrolls on a phone), once a step
    if (t && t.sel.startsWith('#spellList') && this.listScrolled !== this.showing) { this.listScrolled = this.showing; const L = document.getElementById('spellList'), a = t.el.getBoundingClientRect(), b = L && L.getBoundingClientRect(); if (b && (a.bottom > b.bottom - 2 || a.top < b.top + 2)) t.el.scrollIntoView({ block: 'nearest' }); }
    if (t || this.touch || !s.point || s.point.startsWith('w:')) return t;
    if (/#bSpell|#bCast|#spellList/.test(s.point)) { const el = document.getElementById('castKeys'); if (this.visible(el)) return { el, sel: '#castKeys' }; }
    return null;
  }
  // the thing to wear found last (for the wear lesson's ring: round the place on her where it goes, then round it in the bag)
  lastGear() { const G = this.g, D = G.R.D.gear; for (let i = G.events.length - 1; i >= 0; i--) { const e = G.events[i]; if (e.what === 'took' && D[e.id]) return { id: e.id, slot: D[e.id].slot }; } return null; }
  // on a laptop there is no thumb on the screen: no marker where the joystick or the look-drag would be (the words say the keys)
  placeMark(name) { if (!this.touch && (name === 'joy' || name === 'look')) { this.mark.classList.add('gone'); return null; } return super.placeMark(name); }
  // ---------------------------------------------------------------- saving
  // o: the lessons part of Harvest Downs' own save. old: a save from before the lessons (none: kept for the shape).
  // Neither: arriving fresh: (2) the lessons done on every earlier land in this browser are kept.
  load(o, old) {
    if (o) { this.done = { ...(o.done || {}) }; this.met = [...(o.met || [])]; this.skipped = [...(o.skipped || [])]; this.si = { ...(o.si || {}) }; return; }
    if (old) {
      for (const l of this.list) { const j = l.oldSave; if (!j) continue; if (j === 'always' || j.split('|').some(c => this.oldDone(c))) { this.done[l.id] = 1; this.met.push(l.id); } }
      this.log.push({ t: 0, what: 'old save', done: Object.keys(this.done) }); return;
    }
    if (QS.get('lessons') === 'new') { this.log.push({ t: 0, what: 'new player (?lessons=new)' }); return; }
    for (const [key, land] of EARLIER_SAVES) {
      let h = null; try { h = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { h = null; }
      if (!h || h.v !== 1) continue;
      this.fromHome = true;
      if (h.lessons && h.lessons.done) {
        for (const [id, v] of Object.entries(h.lessons.done)) this.done[id] = v;
        for (const id of h.lessons.met || Object.keys(h.lessons.done)) if (!this.met.includes(id)) this.met.push(id);
      } else if (land === 'Home Isle') {      // a Home Isle save from before its lessons: anyone with a save has walked, jumped, dashed and swapped
        for (const l of HOME.lessons) if (l.oldSave === 'always') { this.done[l.id] = 1; this.met.push(l.id); }
      }
      this.log.push({ t: 0, what: 'from ' + land, done: Object.keys(this.done) });
    }
  }
}
