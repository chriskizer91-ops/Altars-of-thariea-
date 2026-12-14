// The Red Mesas, step 3 (Dec 14, 2026): the lessons. Christopher (Dec 10, for Home Isle; it rules every land): "I do think
// the game should walk a player through with instructions, at least the first time you encounter a new mechanic or a new part
// of the game."
//
// Mirrormere's runner does the work (its class MereLessons, from game/mirrormere/mere_lessons.js, copied below as it was on
// Dec 14 at 19:40, unchanged but for its list, so another builder's later work on Mirrormere cannot change the Red Mesas),
// itself on Home Isle's (game/home-isle/isle_lessons.js, imported and NOT changed). This file gives it the Red Mesas: the list (mesas_lessons.json, where Home Isle's lessons that carry across are taken from
// Home Isle's lessons.json word for word), what is true on this land (st), where its markers stand (point), what the great
// altar still asks for (todo) and where the singing stones stand on the screen (so a card never covers them). There is no
// water to dive in on the Red Mesas: Mirrormere's "under the water" rule never holds here.
import { IsleLessons } from '../home-isle/isle_lessons.js';
import HOME from '../home-isle/lessons.json';
import DATA from './mesas_lessons.json';

const QS = new URLSearchParams(location.search);
export const HOME_SAVE_KEY = 'altars-of-thariea.home-isle.3b';      // (Home Isle's save: isle_growth.js SAVE_KEY)
const NAME = { io: 'Io', kore: 'Kore' };
const WORD_KEYS = ['say', 'keys'];

// the list: the Red Mesas' own lessons as written, and Home Isle's brought across with their words exactly as Home Isle has them
export function mesasLessonList() {
  const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l]));
  return DATA.lessons.map(e => {
    if (!e.from) return { ...e, home: false };
    const h = H[e.from]; if (!h) throw new Error('mesas_lessons.json: no Home Isle lesson ' + e.from);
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

class MereRunner extends IsleLessons {      // (Mirrormere's MereLessons, copied as it was on Dec 14, 19:40)
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = mesasLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
    if (!this.on) return;
    // Mirrormere (5): Enter answers "Got it" on a laptop (the pointer is locked to the game while she looks around)
    if (!this.touch) {
      this.card.querySelector('.lok').textContent = 'Got it (Enter)';
      addEventListener('keydown', e => { if (e.code === 'Enter' && this.cur && !this.card.classList.contains('gone') && !this.card.querySelector('.lok').classList.contains('gone')) { e.preventDefault(); this.emit('ok'); } });
    }
  }
  // ---------------------------------------------------------------- what is true on Mirrormere (Home Isle's runner asks)
  st(name) {
    const P = this.p, G = this.g, C = this.c, s = G.st, w = P.player(), W = P.world, A = G.A, n = G.lastNear;
    const deep = (x, z, d = 0.9) => W.h(x, z) < W.wlAt(x, z) - d;
    switch (name) {
      case 'nearGreat': return !!(n && n.what === 'site' && n.s.kind === 'great' && !s.great[G.land]);
      case 'greatLit': return !!s.great[G.land];
      case 'greatCanLight': return !s.great[G.land] && G.greatState().canLight;
      case 'isIo': return w.kind === 'io';
      case 'fallingFar': return !w.ground && w.vy < -5 && (w.airTop ?? w.pos.y) - w.pos.y > 6;      // (the Falling lesson shows while she falls, not later on the ground)
      case 'anyRaised': return G.sites.some(o => o.kind === 'lesser' && o.raised);
      case 'pearlsHeld': return (s.held.pearls || 0) > 0;
      case 'pearlsPlanned': return s.plan.pieces.includes('pearls');
      case 'pearlsSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'pearls')) && !A.planDiffers(s); }
      case 'anyMereSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'bladesFull': return C.list('io').includes('crescentBlades') && C.form('io', 'crescentBlades') === 'full';
      case 'swimming': return w.ground && deep(w.pos.x, w.pos.z) && !(C.field.moon > 0) && !C.diving();
      case 'atLakeEdge': return w.ground && !deep(w.pos.x, w.pos.z) && super.st('nearWater');
      case 'overDeep': return w.ground && deep(w.pos.x, w.pos.z, 2.5) && !(C.field.moon > 0);
      case 'diving': return C.diving();
      case 'notUnder': return !C.diving() && C.sink() < 0.05 && !C.dive.under;
      case 'hasReed': return ['io', 'kore'].some(k => s.witches[k].learned.includes('reedbreath'));
      case 'riteDone': return (s.rites || []).includes('stillmere');
      case 'nearStones': return !!(n && n.what === 'rite');
      case 'overVillage': { const v = G.places.find(p => p.under); return !!v && !G.found.has(v.name) && Math.hypot(w.pos.x - v.x, w.pos.z - v.z) < v.r && deep(w.pos.x, w.pos.z) && !C.diving(); }
      case 'villageFound': { const v = G.places.find(p => p.under); return !!v && G.found.has(v.name); }
      case 'nearFindUnder': return !!(n && n.what === 'take' && n.f.under);
      case 'nearFindLand': return !!(n && n.what === 'take' && !n.f.under);
      case 'anyFindTaken': return [...G.taken].some(f => !f.site);      // (a find picked up, not a piece given by raising a camp altar)
      case 'anyUnderTaken': return [...G.taken].some(f => f.under);
      default: return super.st(name);
    }
  }
  // where a marker stands on Mirrormere (x, y, z), else Home Isle's (camp, bridge)
  point(name) {
    const P = this.p, G = this.g, W = P.world, M = P.marks.P;
    switch (name) {
      case 'camp1': { const o = G.sites.find(o => o.kind === 'lesser' && o.n === 1); return o && { x: o.x, y: o.y + 1.6, z: o.z }; }
      case 'stones': return { x: M.stones.x, y: W.h(M.stones.x, M.stones.z) + 2.2, z: M.stones.z };
      case 'village': return { x: M.village.x, y: W.wlAt(M.village.x, M.village.z) + 0.3, z: M.village.z };
      case 'great': return { x: G.great.x, y: G.great.y + 2, z: G.great.z };
      case 'deep': { const w = P.player(); if (!this._deep || Math.hypot(this._deep.fx - w.pos.x, this._deep.fz - w.pos.z) > 6) { let q = null;
          for (let r = 4; r <= 150 && !q; r += 4) for (let a = 0; a < 6.283 && !q; a += 0.2) { const x = w.pos.x + Math.cos(a) * r, z = w.pos.z + Math.sin(a) * r; if (W.wlAt(x, z) - W.h(x, z) >= 3) q = { x, z }; }
          if (!q) q = { x: M.village.x, z: M.village.z }; this._deep = { ...q, fx: w.pos.x, fz: w.pos.z }; }
        return { x: this._deep.x, y: W.wlAt(this._deep.x, this._deep.z) + 0.3, z: this._deep.z }; }
      case 'wayOut': { const e = G.edge; return e && { x: e.x, y: Math.max(W.h(e.x, e.z), W.wlAt(e.x, e.z)) + 4, z: e.z }; }
      default: return super.point(name);
    }
  }
  // what the great altar still asks for, in plain words ({todo})
  todo() {
    const G = this.g, gs = G.greatState(), out = [], asks = ((G.R.D.levels.greatAltars[G.land] || {}).asks || {});
    for (const m of gs.missing) {
      if (m.what === 'level') out.push('level ' + asks.level);
      else if (m.what === 'rite' && m.line) out.push('the Rite of the Still Mere');
      else if (m.what === 'falseMoon') out.push('the False Moon cut loose');
    }
    return out.length ? (out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0]) : 'nothing more';      // (step 4: three things can be named now)
  }
  words(s) {
    const d = this.data[this.cur.id] = { ...(this.data[this.cur.id] || {}) }, w = this.p.player();
    d.other = NAME[w.kind === 'io' ? 'kore' : 'io']; if (/\{todo\}/.test(s.say)) d.todo = this.todo();
    return super.words(s);
  }
  // ---------------------------------------------------------------- Mirrormere (4): the line, with several triggers, 'known' and 'cut'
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
  // Mirrormere (1) and (2): under the water only 'under' lessons; nothing while the rite's panel is open
  ready(l) {
    if (this.c.rite && this.c.rite.open) return false;
    if (!l.under && this.underNow()) return false;
    return super.ready(l);
  }
  // a dive is on: under the water, or (while Reedbreath lasts) back up a moment over deep water with Jump held
  underNow() { const C = this.c, w = this.p.player(), W = this.p.world; return C.diving() || C.dive.under || (C.breathing() && W.h(w.pos.x, w.pos.z) < W.wlAt(w.pos.x, w.pos.z) - 0.9); }
  draw() {
    if (this.c.rite && this.c.rite.open) { this.glance(null); this.hide(); return; }
    if (this.card) { this.card.style.left = ''; this.card.style.transform = ''; }
    // a step about Cast or the chooser waits while a screen covers them (Gear, its "At the altar" page after Rest, the altar view)
    const s = this.cur && this.step(), G = this.g;
    if (s && s.point && /#bSpell|#bCast|#spellList/.test(s.point) && (G.ui.gear.isOpen() || G.ui.building || document.querySelector('#hud.gone'))) { this.glance(null); this.hide(); return; }
    super.draw();
    if (this.card && !this.card.classList.contains('gone')) this.place();
  }
  // Mirrormere: where the card stands, after Home Isle's rule has put it near the top: (a) never over the standing stones (the
  // rite's own stones; the brief: "never put a lesson card over the rite's panel or over its stones"); (b) on a wide screen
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
    const box = this.stonesBox(), avoid = [...(box ? [box] : []), ...this.witchBoxes()];
    const playH = H * 0.62, ok = a => !avoid.some(b => hit(a, b)) && !keep.some(k => hit(a, k)) && a.y >= 56 && a.y + a.h <= playH;
    // (a card moved aside stays there a moment while it is still clear, so it does not hop back and forth as she moves)
    const lp = this.lastPlace, t = this.p.S.t;
    if (lp && lp.key === this.showing && t - lp.t < 1.5 && ok({ x: lp.x, y: lp.y, w: cw, h: ch })) { put(lp.x, lp.y); return; }
    const at = { x: r.x, y: r.y, w: cw, h: ch }; if (!avoid.some(a => hit(at, a))) return;
    const tries = [...(lp && lp.key === this.showing ? [{ x: lp.x, y: lp.y }] : []), { x: r.x, y: 66 }, { x: 12, y: r.y }, { x: W - cw - 12, y: r.y }, { x: 12, y: 66 }, { x: W - cw - 12, y: 66 }];
    if (box) tries.push({ x: r.x, y: box.y + box.h + 12 }, { x: r.x, y: box.y - ch - 12 }, { x: 12, y: box.y + box.h + 12 }, { x: W - cw - 12, y: box.y + box.h + 12 });
    for (const q of tries) if (ok({ ...q, w: cw, h: ch })) { put(q.x, q.y); this.lastPlace = { key: this.showing, x: q.x, y: q.y, t }; return; }
    // no place clear of everything: the stones come first ("never over its stones"); the card may then stand over a witch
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
  // the three standing stones on the screen (a box round them), while they are near and in front of the camera; else null
  stonesBox() {
    const M = this.p.marks, S = M && M.stonesM, cam = this.p.camera; if (!S || !S.grp.visible || !cam) return null;
    const st = M.P.stones; if (Math.hypot(cam.position.x - st.x, cam.position.z - st.z) > 45) return null;
    const v = new (cam.position.constructor)(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (const s of S.stones) { s.pivot.getWorldPosition(v); const bx = v.x, by = v.y, bz = v.z;
      for (const [dx, dy, dz] of [[-0.9, 0, 0], [0.9, 0, 0], [0, 0, -0.9], [0, 0, 0.9], [-0.9, 3.4, 0], [0.9, 3.4, 0], [0, 3.4, -0.9], [0, 3.4, 0.9]]) {
        v.set(bx + dx, by + dy, bz + dz).project(cam); if (v.z > 1 || v.z < -1) continue; n++;
        const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } }
    if (!n) return null;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  // Mirrormere (5): on a laptop, a step about Cast or the chooser rings the "F cast" line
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
  // o: the lessons part of Mirrormere's own save. old: a Mirrormere save from before the lessons (stages A and B, look
  // pass 4): what the player has clearly done already is not taught again (mere_lessons.json 'oldSave', Home Isle's rule).
  // Neither: arriving fresh. Mirrormere (3): the lessons done on Home Isle in this browser are kept (same ids).
  load(o, old) {
    if (o) { this.done = { ...(o.done || {}) }; this.met = [...(o.met || [])]; this.skipped = [...(o.skipped || [])]; this.si = { ...(o.si || {}) }; return; }
    if (old) {
      for (const l of this.list) { const j = l.oldSave; if (!j) continue; if (j === 'always' || j.split('|').some(c => this.oldDone(c))) { this.done[l.id] = 1; this.met.push(l.id); } }
      this.log.push({ t: 0, what: 'old save', done: Object.keys(this.done) }); return;
    }
    if (QS.get('lessons') === 'new') { this.log.push({ t: 0, what: 'new player (?lessons=new)' }); return; }
    let h = null; try { h = JSON.parse(localStorage.getItem(HOME_SAVE_KEY) || 'null'); } catch (_) { h = null; }
    if (!h || h.v !== 1) return;
    this.fromHome = true;
    if (h.lessons && h.lessons.done) {
      for (const [id, v] of Object.entries(h.lessons.done)) this.done[id] = v;
      for (const id of h.lessons.met || Object.keys(h.lessons.done)) if (!this.met.includes(id)) this.met.push(id);
    } else {      // a Home Isle save from before its lessons: anyone with a save has walked, jumped, dashed and swapped (Home Isle's 'always')
      for (const l of HOME.lessons) if (l.oldSave === 'always') { this.done[l.id] = 1; this.met.push(l.id); }
    }
    this.log.push({ t: 0, what: 'from Home Isle', done: Object.keys(this.done) });
  }
}

export class MesasLessons extends MereRunner {
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = mesasLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
  }
  // a lesson waiting in the line whose 'doneIf' has come true meanwhile is done (Home Isle's runner checks it only when it is
  // triggered: the stones' lesson, put aside while she walked away, waited in the line for ever once the rite was solved)
  update() { if (this.on) for (const id of [...this.queue]) { const l = this.L[id]; if (l && l.doneIf && this.st(l.doneIf.slice(3))) this.finish(id, 'already'); } super.update(); }
  // ---------------------------------------------------------------- what is true on the Red Mesas
  st(name) {
    const P = this.p, G = this.g, C = this.c, s = G.st, w = P.player(), A = G.A, n = G.lastNear;
    switch (name) {
      case 'turquoiseHeld': return (s.held.turquoise || 0) > 0;
      case 'turquoisePlanned': return s.plan.pieces.includes('turquoise');
      case 'turquoiseSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'turquoise')) && !A.planDiffers(s); }
      case 'anyMesasSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'riteDone': return (s.rites || []).includes('echoes');
      case 'hasStonesong': return ['io', 'kore'].some(k => s.witches[k].learned.includes('stonesong'));
      case 'nearFindLand': return !!(n && n.what === 'take');
      case 'anyFindTaken': return [...G.taken].some(f => !f.site);
      case 'anyDwellingFound': return G.places.some(p => p.up && G.found.has(p.id));
      // below a cliff dwelling not yet found: near it across the ground, well under it
      case 'underDwelling': return !!w.ground && G.places.some(p => p.up && !G.found.has(p.id) && Math.hypot(w.pos.x - p.x, w.pos.z - p.z) < 40 && p.y - w.pos.y > 6);
      // there is no water to swim or dive in on the Red Mesas
      case 'swimming': case 'overDeep': case 'diving': case 'overVillage': case 'nearFindUnder': return false;
      case 'notUnder': return true;
      case 'villageFound': case 'anyUnderTaken': return false;
      default: return super.st(name);
    }
  }
  point(name) {
    const P = this.p, G = this.g, W = P.world, M = P.marks.P;
    switch (name) {
      case 'stones': return { x: M.stones.x, y: W.h(M.stones.x, M.stones.z) + 2.4, z: M.stones.z };
      case 'dwelling': { const w = P.player(); let best = null, bd = 1e9;
        for (const p of G.places) if (p.up && !G.found.has(p.id)) { const d = Math.hypot(w.pos.x - p.x, w.pos.z - p.z); if (d < bd) { bd = d; best = p; } }
        return best && { x: best.x, y: best.y + 1.5, z: best.z }; }
      case 'wayOut': { const e = G.edge; return e && { x: e.x, y: W.h(e.x, e.z) + 4, z: e.z }; }
      case 'village': case 'deep': return null;
      default: return super.point(name);
    }
  }
  todo() {
    const G = this.g, gs = G.greatState(), out = [], asks = ((G.R.D.levels.greatAltars[G.land] || {}).asks || {});
    for (const m of gs.missing) {
      if (m.what === 'level') out.push('level ' + asks.level);
      else if (m.what === 'rite' && m.line) out.push('the Rite of Echoes');
      else if (m.what === 'thirdSun') out.push('the Third Sun brought down');
    }
    return out.length ? out.join(' and ') : 'nothing more';
  }
  // no water: nothing is ever "under"
  underNow() { return false; }
  // the three singing stones on the screen (a box round them), while they are near and in front of the camera; else null
  stonesBox() {
    const M = this.p.marks, S = M && M.singing, cam = this.p.camera; if (!S || !S.root.visible || !cam) return null;
    const st = M.P.stones; if (Math.hypot(cam.position.x - st.x, cam.position.z - st.z) > 45) return null;
    const v = new (cam.position.constructor)(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    const by = st.y ?? this.p.world.h(st.x, st.z), c = Math.cos(st.yaw), s = Math.sin(st.yaw);
    // (the slab is about 3.5 m wide and 1.7 m tall on its frame: a box of 4 x 2.6 x 1.6 m round its middle)
    for (const [a, h, b] of [[-2, 0, -0.8], [2, 0, -0.8], [-2, 0, 0.8], [2, 0, 0.8], [-2, 2.6, -0.8], [2, 2.6, -0.8], [-2, 2.6, 0.8], [2, 2.6, 0.8]]) {
      v.set(st.x + a * c + b * s, by + h, st.z - a * s + b * c).project(cam); if (v.z > 1 || v.z < -1) continue; n++;
      const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    if (!n) return null;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
}
