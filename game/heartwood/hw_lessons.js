// The Heartwood, step 3 (Dec 14, 2026): the lessons. Christopher (Dec 10, for Home Isle; it rules every land): "I do think
// the game should walk a player through with instructions, at least the first time you encounter a new mechanic or a new
// part of the game."
//
// Bogmire's lessons file (game/bogmire/bog_lessons.js, read only, not changed), itself Mirrormere's, copied and given the
// Heartwood. Home Isle's own runner (game/home-isle/isle_lessons.js, imported and NOT changed) does the work. This file
// gives it the Heartwood: the list (hw_lessons.json: Home Isle's lessons and Mirrormere's that carry across, taken word for
// word from their own files), what is true here (st), where its markers stand (point), and Mirrormere's five additions:
//   1. UNDER THE WATER only lessons marked 'under' may show (a card must never cost her the dive).
//   2. THE RITE'S PANEL: no card while it is open (and never over the cut trunk).
//   3. A PLAYER FROM BOGMIRE FEN: arriving fresh, the lessons done on Home Isle, Mirrormere and Bogmire Fen in this
//      browser are not taught again (their saves keep them; same ids). ?lessons=new on the address forgets them.
//   4. 'skipIf', 'known', 'cut' and several triggers split by '|'.
//   5. ON A LAPTOP "Got it" also answers to Enter, and a step about Cast rings the "F cast" line.
// Nothing here pauses, slows or changes a rule, a timer, XP or a spell: the lessons only watch and show a card.
import { IsleLessons } from '../home-isle/isle_lessons.js';
import HOME from '../home-isle/lessons.json';
import MERE from '../mirrormere/mere_lessons.json';
import DATA from './hw_lessons.json';
import { RING_R } from './hw_layout.js';

const QS = new URLSearchParams(location.search);
export const HOME_SAVE_KEY = 'altars-of-thariea.home-isle.3b';      // (Home Isle's save: isle_growth.js SAVE_KEY)
export const MERE_SAVE_KEY = 'altars-of-thariea.mirrormere.3a';     // (Mirrormere's save: mere_growth.js SAVE_KEY)
export const BOG_SAVE_KEY = 'altars-of-thariea.bogmire.3';          // (Bogmire's save: bog_growth.js SAVE_KEY)
const NAME = { io: 'Io', kore: 'Kore' };
const WORD_KEYS = ['say', 'keys'];

// the list: the Heartwood's own lessons as written, and Home Isle's and Mirrormere's brought across with their own words
export function heartLessonList() {
  const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l]));
  const MR = Object.fromEntries(MERE.lessons.filter(l => l.id).map(l => [l.id, l]));
  return DATA.lessons.map(e => {
    if (!e.from && !e.fromMere) return { ...e, home: false };
    const h = e.from ? H[e.from] : MR[e.fromMere]; if (!h) throw new Error('hw_lessons.json: no lesson ' + (e.from || e.fromMere));
    const l = JSON.parse(JSON.stringify(h));
    for (const k of ['trigger', 'needs', 'doneIf', 'oldSave', 'known', 'under', 'cut']) if (e[k] !== undefined) l[k] = e[k];
    if (e.only) l.steps = e.only.map(i => l.steps[i]);
    for (const [i, o] of Object.entries(e.stepsOver || {})) { for (const k of Object.keys(o)) if (WORD_KEYS.includes(k)) throw new Error('stepsOver may not change words: ' + (e.from || e.fromMere)); Object.assign(l.steps[+i], o); }
    const changed = [];
    for (const [i, o] of Object.entries(e.words || {})) { Object.assign(l.steps[+i], o); if (!o.keys) delete l.steps[+i].keys; changed.push(+i); }
    l.home = !!e.from; l.mere = !!e.fromMere; l.changed = changed;
    return l;
  });
}

export class HeartLessons extends IsleLessons {
  constructor(page, growth, cast, o = {}) {
    super(page, growth, cast, o);
    this.list = heartLessonList();
    this.L = Object.fromEntries(this.list.map(l => [l.id, l]));
    if (!this.on) return;
    // (5): Enter answers "Got it" on a laptop (the pointer is locked to the game while she looks around)
    if (!this.touch) {
      this.card.querySelector('.lok').textContent = 'Got it (Enter)';
      addEventListener('keydown', e => { if (e.code === 'Enter' && this.cur && !this.card.classList.contains('gone') && !this.card.querySelector('.lok').classList.contains('gone')) { e.preventDefault(); this.emit('ok'); } });
    }
  }
  // ---------------------------------------------------------------- what is true in the Heartwood (Home Isle's runner asks)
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
      case 'acornsHeld': return (s.held.acornsOakLeaves || 0) > 0;
      case 'acornsPlanned': return s.plan.pieces.includes('acornsOakLeaves');
      case 'acornsSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'acornsOakLeaves')) && !A.planDiffers(s); }
      case 'anyHeartSet': { const al = A.setAltar(s); return !!(al && G.sites.some(o => o.kind === 'lesser' && o.id === al.at)); }
      case 'swimming': return w.ground && deep(w.pos.x, w.pos.z) && !(C.field.moon > 0) && !C.diving();
      case 'atLakeEdge': return w.ground && !deep(w.pos.x, w.pos.z) && super.st('nearWater');      // (the edge of a green lake)
      case 'overDeep': return w.ground && deep(w.pos.x, w.pos.z, 2.5) && !(C.field.moon > 0);
      case 'diving': return C.diving();
      case 'notUnder': return !C.diving() && C.sink() < 0.05 && !C.dive.under;
      case 'hasReed': return ['io', 'kore'].some(k => s.witches[k].learned.includes('reedbreath'));
      case 'riteDone': return (s.rites || []).includes('rings');
      case 'nearRing': return !!(n && n.what === 'rite');      // (at the cut trunk: the runner's name for 'at the rite')
      case 'insideRing': { const L = P.marks.S; return Math.hypot(w.pos.x - L.ring.x, w.pos.z - L.ring.z) < RING_R - 2; }
      case 'archOpen': return !!G.archOpen;
      case 'hasVine': return this.knowsVine();
      case 'noVine': return !this.knowsVine();
      case 'atArch': { const F = P.marks.S.arch.foot; return Math.hypot(w.pos.x - F.x, w.pos.z - F.z) < 13; }
      case 'atRootTree': return !!(C.rootway && C.rootway.near(w.pos));
      case 'hasRootway': return ['io', 'kore'].some(k => s.witches[k].learned.includes('rootway'));
      case 'nearFindUnder': return !!(n && n.what === 'take' && n.f.under);
      case 'nearFindLand': return !!(n && n.what === 'take' && !n.f.under);
      case 'anyFindTaken': return [...G.taken].some(f => !f.site);      // (a find picked up, not a piece given by raising a camp altar)
      case 'anyUnderTaken': return [...G.taken].some(f => f.under);
      default: return super.st(name);
    }
  }
  // Vinecall in the hand of the witch she plays (learned, or from what she wears or the altar)
  knowsVine() { const G = this.g, w = this.p.player(); return G.st.witches[w.kind].learned.includes('vinecall') || G.A.teaching(G.st, w.kind).some(t => t.id === 'vinecall'); }
  // where a marker stands in the Heartwood (x, y, z), else Home Isle's (camp, bridge)
  point(name) {
    const P = this.p, G = this.g, W = P.world, M = P.marks.S;
    switch (name) {
      case 'camp1': { const o = G.sites.find(o => o.kind === 'lesser' && o.n === 1); return o && { x: o.x, y: o.y + 1.6, z: o.z }; }
      case 'trunk': return { x: M.rings.x, y: W.h(M.rings.x, M.rings.z) + 2.2, z: M.rings.z };
      case 'arch': return { x: M.arch.foot.x, y: W.h(M.arch.foot.x, M.arch.foot.z) + 3, z: M.arch.foot.z };
      case 'rootTree': { const w = P.player(); let b = null, bd = 1e9; for (const t of M.trees) { const d = Math.hypot(t.x - w.pos.x, t.z - w.pos.z); if (d < bd) { bd = d; b = t; } }
        return b && { x: b.x, y: W.h(b.x, b.z) + 2.4, z: b.z }; }
      case 'great': return { x: G.great.x, y: G.great.y + 2, z: G.great.z };
      case 'deep': { const w = P.player(); if (!this._deep || Math.hypot(this._deep.fx - w.pos.x, this._deep.fz - w.pos.z) > 6) { let q = null;
          for (let r = 4; r <= 150 && !q; r += 4) for (let a = 0; a < 6.283 && !q; a += 0.2) { const x = w.pos.x + Math.cos(a) * r, z = w.pos.z + Math.sin(a) * r; if (W.wlAt(x, z) - W.h(x, z) >= 3) q = { x, z }; }
          if (!q) q = { x: M.lake.x, z: M.lake.z }; this._deep = { ...q, fx: w.pos.x, fz: w.pos.z }; }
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
      else if (m.what === 'rite') out.push('the Rite of the Rings');
      else if (m.what === 'knell') out.push('the Knell silenced');
    }
    return out.length ? out.join(' and ') : 'nothing more';
  }
  words(s) {
    const d = this.data[this.cur.id] = { ...(this.data[this.cur.id] || {}) }, w = this.p.player();
    d.other = NAME[w.kind === 'io' ? 'kore' : 'io']; if (/\{todo\}/.test(s.say)) d.todo = this.todo();
    return super.words(s);
  }
  // ---------------------------------------------------------------- (4): the line, with several triggers, 'known' and 'cut'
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
  // (1) and (2): under the water only 'under' lessons; nothing while the rite's panel is open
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
  // where the card stands, after Home Isle's rule has put it near the top (Mirrormere's rule): (a) never over the cut
  // trunk (the rite's own rings); (b) on a wide screen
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
    const box = this.ringBox(), avoid = [...(box ? [box] : []), ...this.witchBoxes()];
    const playH = H * 0.62, ok = a => !avoid.some(b => hit(a, b)) && !keep.some(k => hit(a, k)) && a.y >= 56 && a.y + a.h <= playH;
    // (a card moved aside stays there a moment while it is still clear, so it does not hop back and forth as she moves)
    const lp = this.lastPlace, t = this.p.S.t;
    if (lp && lp.key === this.showing && t - lp.t < 1.5 && ok({ x: lp.x, y: lp.y, w: cw, h: ch })) { put(lp.x, lp.y); return; }
    const at = { x: r.x, y: r.y, w: cw, h: ch }; if (!avoid.some(a => hit(at, a))) return;
    const tries = [...(lp && lp.key === this.showing ? [{ x: lp.x, y: lp.y }] : []), { x: r.x, y: 66 }, { x: 12, y: r.y }, { x: W - cw - 12, y: r.y }, { x: 12, y: 66 }, { x: W - cw - 12, y: 66 }];
    if (box) tries.push({ x: r.x, y: box.y + box.h + 12 }, { x: r.x, y: box.y - ch - 12 }, { x: 12, y: box.y + box.h + 12 }, { x: W - cw - 12, y: box.y + box.h + 12 });
    for (const q of tries) if (ok({ ...q, w: cw, h: ch })) { put(q.x, q.y); this.lastPlace = { key: this.showing, x: q.x, y: q.y, t }; return; }
    // no place clear of everything: the ring comes first; the card may then stand over a witch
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
  // the cut trunk on the screen (a box round its top and foot), while near and in front of the camera; else null
  ringBox() {
    const M = this.p.marks, R = M && M.rings, cam = this.p.camera; if (!R || !R.rig || !R.rig.root.visible || !cam) return null;
    const at = M.S.rings, W = this.p.world; if (Math.hypot(cam.position.x - at.x, cam.position.z - at.z) > 45) return null;
    const v = new (cam.position.constructor)(), y = W.h(at.x, at.z); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; for (const dy of [0, 1.4]) { v.set(at.x + Math.cos(a) * 1.6, y + dy, at.z + Math.sin(a) * 1.6).project(cam); if (v.z > 1 || v.z < -1) continue; n++;
      const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } }
    if (!n) return null;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  // (5): on a laptop, a step about Cast or the chooser rings the "F cast" line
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
  // o: the lessons part of the Heartwood's own save. Neither: arriving fresh: (3) the lessons done on Home Isle,
  // Mirrormere and Bogmire Fen in this browser are kept (same ids). ('old' is Mirrormere's rule for a save from before the
  // lessons: the Heartwood has none, kept so the runner's call is the same.)
  load(o, old) {
    if (o) { this.done = { ...(o.done || {}) }; this.met = [...(o.met || [])]; this.skipped = [...(o.skipped || [])]; this.si = { ...(o.si || {}) }; return; }
    if (old) {
      for (const l of this.list) { const j = l.oldSave; if (!j) continue; if (j === 'always' || j.split('|').some(c => this.oldDone(c))) { this.done[l.id] = 1; this.met.push(l.id); } }
      this.log.push({ t: 0, what: 'old save', done: Object.keys(this.done) }); return;
    }
    if (QS.get('lessons') === 'new') { this.log.push({ t: 0, what: 'new player (?lessons=new)' }); return; }
    for (const [key, name] of [[HOME_SAVE_KEY, 'Home Isle'], [MERE_SAVE_KEY, 'Mirrormere'], [BOG_SAVE_KEY, 'Bogmire Fen']]) {
      let h = null; try { h = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { h = null; }
      if (!h || h.v !== 1) continue;
      if (name === 'Home Isle') this.fromHome = true; else if (name === 'Mirrormere') this.fromMere = true; else this.fromBog = true;
      if (h.lessons && h.lessons.done) {
        for (const [id, v] of Object.entries(h.lessons.done)) this.done[id] = v;
        for (const id of h.lessons.met || Object.keys(h.lessons.done)) if (!this.met.includes(id)) this.met.push(id);
      } else if (name === 'Home Isle') {      // (a Home Isle save from before its lessons: walked, jumped, dashed and swapped)
        for (const l of HOME.lessons) if (l.oldSave === 'always') { this.done[l.id] = 1; this.met.push(l.id); }
      }
      this.log.push({ t: 0, what: 'from ' + name, done: Object.keys(this.done) });
    }
  }
}
