// Home Isle, step 3e (Dec 10, 2026): the lessons. Christopher: "I do think the game should walk a player through with
// instructions, at least the first time you encounter a new mechanic or a new part of the game."
//
// Every lesson, its words, what starts it, what each step points at and what moves it on are in lessons.json; this file
// only runs them:
//   - a lesson starts by itself the first time its trigger happens; one shows at a time, the others wait in line
//   - one small card near the top (never over the witches, the joystick side or the button it points at), one sentence
//     a step, a small Skip; a pulsing ring round the real control, or a marker over the thing in the world
//   - a step moves on only when the player does it (or taps "Got it" on a step that only tells)
//   - a step about a place she is not at waits quietly (no card) and comes back when she is there; it never stops play
//   - each lesson is shown once and saved; Gear's "How to play" lists every lesson met, and any can be played again
import * as THREE from 'three';
import DATA from './lessons.json';

const KEYS = { '#bJump': 'Space', '#bDash': 'Shift', '#bCast': 'F', '#bSpell': 'V', '#gAct': 'E', '#bGear': 'G', '#bSwap': 'Q' };
const CSS = `
#lesson{position:fixed;left:50%;transform:translateX(-50%);top:66px;z-index:60;width:min(340px,calc(100vw - 24px));padding:7px 12px 9px;border-radius:14px;
  background:rgba(26,12,38,.93);border:1px solid rgba(240,201,122,.6);box-shadow:0 4px 18px rgba(0,0,0,.45);color:#fff3df;font:600 16px/1.32 var(--serif,Georgia,serif);pointer-events:auto}
#lesson .lh{display:flex;align-items:center;gap:8px;font:600 13px var(--serif,Georgia,serif);color:#e6cf9c}
#lesson .lh span{flex:1}
#lesson button{font:600 13px var(--serif,Georgia,serif);color:#f6ead4;background:rgba(42,18,54,.8);border:1px solid rgba(240,201,122,.45);border-radius:14px;min-height:30px;padding:0 12px}
#lesson p{margin:4px 0 0}
#lesson .lok{display:block;margin:7px 0 0 auto;min-height:36px;font-size:15px;background:rgba(240,201,122,.35)}
#lesson.gone,#lring.gone,#lmark.gone{display:none}
#lring{position:fixed;z-index:61;pointer-events:none;border:3px solid #ffd77a;border-radius:50%;box-shadow:0 0 14px #ffd77a;animation:lpulse 1.1s ease-in-out infinite}
#lmark{position:fixed;z-index:59;pointer-events:none;width:54px;height:54px;margin:-27px 0 0 -27px;border:3px solid #ffd77a;border-radius:50%;box-shadow:0 0 14px #ffd77a;animation:lpulse 1.1s ease-in-out infinite}
#lmark i{position:absolute;left:50%;top:50%;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:18px solid #ffd77a;transform:translate(-50%,-50%)}
#lmark:not(.edge) i{display:none}
@keyframes lpulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.12)}}
#howList{margin-top:8px}
#howList .hw{display:block;width:100%;text-align:left;margin:4px 0;min-height:44px}
`;

export class IsleLessons {
  // page: the play page's things (as isle_growth's); growth, cast: the IsleGrowth and IsleCast
  constructor(page, growth, cast, o = {}) {
    this.p = page; this.g = growth; this.c = cast; this.on = o.on !== false; this.touch = !!page.touch;
    this.L = Object.fromEntries(DATA.lessons.map(l => [l.id, l]));
    this.done = {}; this.met = []; this.skipped = []; this.queue = []; this.cur = null; this.si = {}; this.t0 = 0; this.evs = []; this.fresh = [];
    this.log = [];        // (for the tests: what was shown when)
    this.data = {}; this.groundT = 0; this.lastYaw = null; this.yawSum = 0; this.moveT = -9;
    if (!this.on) return;
    if (!document.getElementById('lesson-css')) { const s = document.createElement('style'); s.id = 'lesson-css'; s.textContent = CSS; document.head.appendChild(s); }
    const card = this.card = document.createElement('div'); card.id = 'lesson'; card.className = 'gone';
    card.innerHTML = '<div class="lh"><span></span><button class="lskip">Skip</button></div><p></p><button class="lok gone">Got it</button>';
    for (const ev of ['touchstart', 'mousedown', 'touchend']) card.addEventListener(ev, e => e.stopPropagation());
    card.querySelector('.lskip').addEventListener('click', () => this.skip());
    card.querySelector('.lok').addEventListener('click', () => { this.emit('ok'); });
    document.body.appendChild(card);
    this.ring = document.createElement('div'); this.ring.id = 'lring'; this.ring.className = 'gone'; document.body.appendChild(this.ring);
    this.mark = document.createElement('div'); this.mark.id = 'lmark'; this.mark.className = 'gone'; this.mark.innerHTML = '<i></i>'; document.body.appendChild(this.mark);
    // the Gear screen: "How to play" at the foot of its first page; a tap on a place on her, for the wear lesson
    const gv = document.getElementById('gearView');
    if (gv) {
      gv.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) this.emit('gear:' + b.dataset.act);
        const h = e.target.closest('[data-how]'); if (h) { e.stopPropagation(); this.replay(h.dataset.how); } }, true);
      new MutationObserver(() => this.howList()).observe(gv, { childList: true, subtree: true });
    }
  }
  // ---------------------------------------------------------------- what happened (the page, the cast and growth call this)
  emit(name, data) { this.seq = (this.seq || 0) + 1; this.evs.push({ name, n: this.seq, t: this.p.S.t, data }); this.fresh.push({ name, data }); if (this.evs.length > 300) this.evs.splice(0, 100); }
  saw(name) { return this.evs.some(e => e.n > this.t0 && e.name === name); }
  // ---------------------------------------------------------------- what is true now
  st(name) {
    const P = this.p, G = this.g, C = this.c, s = G.st, w = P.player(), n = G.lastNear, A = G.A;
    switch (name) {
      case 'atCamp': return !!(n && n.what === 'site' && n.s.kind === 'lesser');
      case 'campRaised': return !!(n && n.what === 'site' && n.s.kind === 'lesser' && n.s.raised);
      case 'altarViewOpen': return G.ui.viewing;
      case 'planHasPiece': return s.plan.pieces.length > 0;
      case 'setting': return G.ui.setting;
      case 'notSetting': return !G.ui.building;
      case 'altarSet': return !!A.setAltar(s);
      case 'gearOpen': return G.ui.gear.isOpen() && !G.ui.viewing;
      case 'gearClosed': return !G.ui.gear.isOpen();
      case 'nearFind': return !!(n && n.what === 'take');
      case 'nearShrine': return !!(n && n.what === 'kindle' && !G.riteOf(n.it));
      case 'nearRite': return !!(n && n.what === 'kindle' && G.riteOf(n.it));
      case 'nearGreat': return !!(n && n.what === 'site' && n.s.kind === 'great' && !s.great.home);
      case 'anyShrineKindled': return P.marks.altars.some(a => a.kindled);
      case 'twoSpells': return C.list(w.kind).length >= 2;
      case 'shrineAhead': return !!this.shrineAhead();
      case 'boltInHand': return ['crescentBlades', 'jestSparks'].includes(C.current());
      case 'canRest': return G.ui.promptLabel === 'Rest';
      case 'passiveListed': return G.ui.gear.isOpen() && !!document.querySelector('#gearView .gr-sw');
      case 'weaveShown': return G.ui.gear.isOpen() && !!document.querySelector('#gearView [data-act="toWeave"]');
      case 'hasBasket': return (s.held.basketOfYarn || 0) > 0;
      case 'basketSet': { const al = A.setAltar(s); return !!(al && al.pieces.some(p => p.item === 'basketOfYarn')) && !A.planDiffers(s); }
      case 'basketPlanned': return s.plan.pieces.includes('basketOfYarn');
      case 'basketSetKore': return this.st('basketSet') && !!C.told['kore:threadbridge'];
      case 'isKore': return w.kind === 'kore';
      case 'bridgeInHand': return w.kind === 'kore' && C.current() === 'threadbridge';
      case 'onBridge': return C.onBridge(w);
      case 'bridgeReady': return C.onBridge(w) && C.field.ready('threadbridge');
      case 'atDrift1': { const f = this.point('drift1foot'); return w.ground && Math.hypot(w.pos.x - f.x, w.pos.z - f.z) < 7; }
      case 'onDrift1': { const d = this.drift(0); return w.ground && Math.hypot(w.pos.x - d.x, w.pos.z - d.z) < d.r + 1 && Math.abs(w.pos.y - d.y) < 3; }
      case 'ground': return w.ground;
      case 'onGarden': { const g = P.marks.garden; return !!g && w.ground && Math.hypot(w.pos.x - g.x, w.pos.z - g.z) < g.r + 2 && w.pos.y > g.y - 4; }
      case 'gardenWithBridge': return this.st('onGarden') && !!this.done.climb && C.list('kore').includes('threadbridge');
      case 'lookingAtIsland': { const d = this.point('island'), cam = P.camera, v = new THREE.Vector3(); cam.getWorldDirection(v); const to = new THREE.Vector3(d.x, d.y, d.z).sub(cam.position).normalize(); return v.dot(to) > 0.9; }
      case 'islandReached': { const f = G.finds.find(f => f.id === 'splinteredShards'); const d = this.drift(4); return (f && G.taken.has(f)) || (w.ground && Math.hypot(w.pos.x - d.x, w.pos.z - d.z) < d.r + 1 && Math.abs(w.pos.y - d.y) < 3); }
      case 'onWater': return C.field.moon > 0 && w.ground && P.world.h(w.pos.x, w.pos.z) < P.world.wlAt(w.pos.x, w.pos.z) - 0.9;
      case 'nearWater': { for (let a = 0; a < 6.28; a += 0.785) { const x = w.pos.x + Math.cos(a) * 7, z = w.pos.z + Math.sin(a) * 7; if (P.world.h(x, z) < P.world.wlAt(x, z) - 0.9) return true; } return false; }
      case 'greatLit': return !!s.great.home;
      case 'leftOnce': return !!G.left;
      case 'noTargetList': return !document.querySelector('#ffMenu:not(.gone) button[data-foe]');
      case 'bladeShown': { const b = document.getElementById('bBlade'); return !!b && !b.classList.contains('gone') && !document.querySelector('#touch.gone'); }
      case 'bladeGone': { const b = document.getElementById('bBlade'); return !b || b.classList.contains('gone'); }
      case 'nearIsland': { const d = this.drift(4); return Math.hypot(w.pos.x - d.x, w.pos.z - d.z) < 120 && w.pos.y > P.marks.garden.y - 10; }
      case 'notHud': return !!document.querySelector('#hud.gone');
      case 'groundQuiet': return w.ground && this.groundT > 0.5;
      case 'offBridgeGround': return w.ground && this.groundT > 0.5 && !C.onBridge(w);
      case 'noBridge': return !C.field.bridges.length;
      case 'playScreen': return !G.ui.gear.isOpen() && !G.ui.building;
      case 'anyRite': return (s.rites || []).length > 0;
      case 'anyLearned': return ['io', 'kore'].some(k => s.witches[k].learned.length > 0);
      case 'awayFromEdge': return P.world.wallDist(w.pos.x, w.pos.z) > 60;
      default:
        if (name.startsWith('inHand:')) return C.current() === name.slice(7);
        console.warn('lesson: no such state', name); return false;
    }
  }
  // the nearest sleeping shrine (not one that holds a rite) 8 to 35 m away, for the cast-a-bolt lesson
  shrineAhead() {
    const w = this.p.player(); let best = null, bd = 1e9;
    for (const a of this.p.marks.altars) if (!a.kindled && !this.g.riteOf(a)) { const d = Math.hypot(a.x - w.pos.x, a.z - w.pos.z); if (d > 8 && d < 35 && d < bd) { bd = d; best = a; } }
    return best;
  }
  drift(i) { const d = this.p.marks.list.find(x => x.name === 'The Drift ' + (i + 1)); return { x: d.x, y: d.y, z: d.z, r: d.r }; }
  // where a world marker stands (x, y, z)
  point(name) {
    const P = this.p, G = this.g, w = P.player();
    switch (name) {
      case 'camp': { let best = null, bd = 1e9; const raised = G.sites.some(o => o.kind === 'lesser' && o.raised);
        for (const o of G.sites) if (o.kind === 'lesser' && (!this.cur || this.cur.id !== 'basket' || !raised || o.raised)) { const d = Math.hypot(o.x - w.pos.x, o.z - w.pos.z); if (d < bd) { bd = d; best = o; } }
        return best && { x: best.x, y: best.y + 1.6, z: best.z }; }
      case 'bridge': { const b = this.c.field.bridges[this.c.field.bridges.length - 1]; return b && { x: b.x, y: b.y + 0.3, z: b.z }; }
      case 'drift1foot': { if (!this._foot) this._foot = this.practiceSpot(); return this._foot; }
      case 'drift1': { const d = this.drift(0); return { x: d.x, y: d.y + 1, z: d.z }; }
      case 'island': { const d = this.drift(4); return { x: d.x, y: d.y + 2, z: d.z }; }
      case 'shrine': { const a = this.target || this.shrineAhead(); return a && { x: a.x, y: a.y + 1.4, z: a.z }; }
      default: return null;
    }
  }
  // where the practice climb starts: 42 m out from the Drift's first island, as near the way from the start as can be,
  // on dry ground, with no updraft well within 8 m of the line from there to the island (a well would lift her off her
  // bridge: the Moonstair's well stands right on the straight way from the start)
  practiceSpot() {
    const P = this.p, W = P.world, d = this.drift(0), sp = W.SPAWN, a0 = Math.atan2(sp.z - d.z, sp.x - d.x);
    for (let k = 0; k < 36; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.17, x = d.x + Math.cos(a) * 42, z = d.z + Math.sin(a) * 42;
      if (W.h(x, z) < W.wlAt(x, z) + 0.3) continue;
      let clear = true; for (const w of P.marks.wells) { for (let t = 0; t <= 1; t += 0.05) if (Math.hypot(x + (d.x - x) * t - w.x, z + (d.z - z) * t - w.z) < 8) clear = false; }
      if (clear) return { x, z, y: W.h(x, z) + 0.3 }; }
    return { x: d.x + Math.cos(a0) * 42, z: d.z + Math.sin(a0) * 42, y: W.h(d.x + Math.cos(a0) * 42, d.z + Math.sin(a0) * 42) + 0.3 };
  }
  // ---------------------------------------------------------------- the line, and one lesson at a time
  want(id) { if (!this.L[id] || this.done[id] || this.queue.includes(id) || (this.cur && this.cur.id === id)) return; this.queue.push(id); }
  triggers() {
    const fresh = this.fresh; this.fresh = [];
    for (const l of DATA.lessons) {
      if (this.done[l.id] || this.queue.includes(l.id) || (this.cur && this.cur.id === l.id)) continue;
      const need = l.needs === undefined ? 'move' : l.needs; if (need && !this.done[need]) continue;
      const t = l.trigger; let hit = false;
      if (t === 'start') hit = this.p.S.t > 1.5;
      else if (t.startsWith('after:')) hit = !!this.done[t.slice(6)];
      else if (t.startsWith('st:')) hit = this.st(t.slice(3));
      else if (t.startsWith('ev:')) { const e = fresh.find(e => e.name === t.slice(3)); if (e) { hit = true; this.data[l.id] = e.data; } }
      if (!hit) continue;
      if (l.doneIf && this.st(l.doneIf.slice(3))) { this.finish(l.id, 'already'); continue; }
      this.want(l.id);
    }
  }
  step(l = this.cur) { return l && l.steps[this.si[l.id] || 0]; }
  // a step is ready to show when its place is reached (a step with 'where' waits quietly until then)
  // (Dec 11: while the gate boss's picker or a staged fight is open, only their own lessons ('staged' in lessons.json)
  // may show; a lesson from the world steps aside, card and ring, and comes back after)
  staged() { const F = this.g.fight; return !!(F && (F.open || F.picking)); }
  ready(l) { if (!l.staged && this.staged()) return false; const s = this.step(l); return !s.where || this.st(s.where); }
  finish(id, how) {
    this.done[id] = how === 'skip' ? 's' : 1; if (!this.met.includes(id)) this.met.push(id); if (how === 'skip') this.skipped.push(id);
    this.log.push({ t: +this.p.S.t.toFixed(1), id, what: how || 'done' });
    if (this.cur && this.cur.id === id) { this.cur = null; this.hide(); }
    this.queue = this.queue.filter(q => q !== id);
    if (how !== 'already') this.g.save('lesson');
  }
  skip() { if (this.cur) this.finish(this.cur.id, 'skip'); }
  replay(id) {
    if (!this.L[id]) return;
    delete this.done[id]; this.si[id] = 0; this.queue = [id, ...this.queue.filter(q => q !== id)]; if (this.cur) { this.queue.splice(1, 0, this.cur.id); this.cur = null; }
    this.log.push({ t: +this.p.S.t.toFixed(1), id, what: 'replay' });
    const x = document.querySelector('#gearView .gr-x'); if (x) x.click();
  }
  // is the step's "done" met? ('|' between alternatives)
  met_(s) { return s.done.split('|').some(d => d === 'ok' ? this.saw('ok') : d.startsWith('ev:') ? this.saw(d.slice(3)) : d.startsWith('st:') ? this.st(d.slice(3)) : false); }
  // ---------------------------------------------------------------- every frame
  update() {
    if (!this.on) return;
    const P = this.p, S = P.S, G = this.g;
    if (!S.started || document.getElementById('gEnd')) { this.hide(); return; }
    const w = P.player(), dt = Math.min(0.1, Math.max(0, S.t - (this.lastT ?? S.t))); this.lastT = S.t;
    this.groundT = w.ground ? this.groundT + dt : 0;
    if (w.ground && w.speed > 2 && S.t - this.moveT > 0.5) { this.moveT = S.t; this.emit('moved'); }
    if (this.lastYaw != null && !S.freeCam) { this.yawSum += Math.abs(S.camYaw - this.lastYaw); if (this.yawSum > 0.4) { this.yawSum = 0; this.emit('looked'); } } this.lastYaw = S.camYaw;
    this.triggers();
    if (this.cur && this.cur.staged && !this.staged()) this.finish(this.cur.id);      // (a fight's own lesson ends with the fight)
    // the current lesson: steps already done move on at once; a lesson whose step waits for a place steps aside
    for (let guard = 0; guard < 12; guard++) {
      if (!this.cur) {
        const id = this.queue.find(q => this.ready(this.L[q])); if (!id) break;
        this.queue = this.queue.filter(q => q !== id); this.cur = this.L[id]; this.si[id] = this.si[id] || 0; this.t0 = this.seq || 0; this.shownAt = S.t;
        if (!this.met.includes(id)) this.met.push(id);
        this.log.push({ t: +S.t.toFixed(1), id, what: 'start', step: this.si[id] });
      }
      const l = this.cur, s = this.step(l);
      if (!this.met_(s) && !this.ready(l)) { this.queue.unshift(l.id); this.cur = null; this.hide(); break; }
      // a step that only moves her on to a place (a 'travel' step) gives way to a lesson about what she has just come to
      if (s.travel && this.queue.some(q => this.L[q].steps[0] && !this.L[q].steps[0].travel && this.L[q].trigger.startsWith('st:') && this.ready(this.L[q]))) { this.queue.push(l.id); this.cur = null; this.hide(); continue; }
      if (this.met_(s)) {
        this.si[l.id] = (this.si[l.id] || 0) + 1; this.t0 = this.seq || 0;
        this.log.push({ t: +S.t.toFixed(1), id: l.id, what: 'step', step: this.si[l.id] });
        if (this.si[l.id] >= l.steps.length) { this.finish(l.id); continue; }
        continue;
      }
      if (s.back && this.st(s.back.if.slice(3))) { this.si[l.id] = s.back.to; this.t0 = this.seq || 0; this.log.push({ t: +S.t.toFixed(1), id: l.id, what: 'back', step: s.back.to }); continue; }
      break;
    }
    this.draw();
  }
  // ---------------------------------------------------------------- the card, the ring, the marker
  hide() { if (!this.card) return; this.card.classList.add('gone'); this.ring.classList.add('gone'); this.mark.classList.add('gone'); const t = document.getElementById('toast'); if (t && t.style.top) t.style.top = ''; this.showing = null; }
  visible(el) { if (!el) return false; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let e = el; e; e = e.parentElement) { if (e.classList && (e.classList.contains('gone') || e.classList.contains('gr-gone'))) return false; } return getComputedStyle(el).visibility !== 'hidden'; }
  target(s) { if (!s.point || s.point.startsWith('w:')) return null; for (const sel of s.point.split('|')) { const el = document.querySelector(sel); if (this.visible(el)) return { el, sel }; } return null; }
  words(s) {
    let t = s.say; const d = this.data[this.cur.id] || {};
    t = t.replace(/\{(\w+)\}/g, (_, k) => d[k] || '');
    if (!this.touch) { if (s.keys) t = s.keys; else if (s.point && KEYS[s.point.split('|').pop()]) t += ` (key: ${KEYS[s.point.split('|').pop()]})`; }
    return t;
  }
  // a step with 'glance': while it shows, the camera looks from just behind her up at the thing (her own camera cannot
  // look that high), and comes back after
  glance(s) {
    const S = this.p.S;
    if (s && s.glance && this.card && !this.card.classList.contains('gone')) {
      const q = this.point(s.glance), w = this.p.player(); if (!q) return;
      const dx = q.x - w.pos.x, dz = q.z - w.pos.z, l = Math.max(1, Math.hypot(dx, dz));
      S.freeCam = { pos: [w.pos.x - dx / l * 7, w.pos.y + 1.0, w.pos.z - dz / l * 7], look: [q.x, q.y, q.z] }; this.glancing = true;
    } else if (this.glancing) { this.glancing = false; S.freeCam = null; S.snap = true; }
  }
  draw() {
    const P = this.p, S = P.S, G = this.g, l = this.cur;
    this.glance(null);
    if (!l || S.talking || G.riteBusy || document.getElementById('gEnd') || G.lighting) { this.hide(); return; }
    const s = this.step(l), n = l.steps.length, i = this.si[l.id] || 0, tg = this.target(s);
    // a step about a control on the play screen while the play screen is covered (Gear, the altar view): it waits
    const hudPoint = s.point && !s.point.startsWith('w:') && s.point.split('|').every(p => /^#(b[A-Z]|gAct)/.test(p));
    if (hudPoint && !tg && (document.querySelector('#hud.gone') || G.ui.gear.isOpen())) { this.hide(); return; }
    const key = l.id + ':' + i;
    if (this.showing !== key) {
      this.showing = key;
      this.card.querySelector('.lh span').textContent = n > 1 ? `${l.title} · ${i + 1} of ${n}` : l.title;
      this.card.querySelector('p').textContent = this.words(s);
      this.card.querySelector('.lok').classList.toggle('gone', !s.done.split('|').includes('ok'));
      this.card.classList.remove('gone');
      this.log.push({ t: +S.t.toFixed(1), id: l.id, what: 'show', step: i, words: this.words(s) });
    }
    if (s.glance) this.glance(s);
    // the ring round the control (only while it can be used: 'when')
    const when = !s.when || this.when(s.when);
    let rr = null;
    if (tg && when && this.scrolled !== key) { this.scrolled = key; const r0 = tg.el.getBoundingClientRect(); if (r0.bottom > innerHeight - 10 || r0.top < 10) tg.el.scrollIntoView({ block: 'center' }); }
    if (tg && when) {
      const r = tg.el.getBoundingClientRect(), pad = 6, round = r.width < 120 && Math.abs(r.width - r.height) < 20;
      rr = { x: r.x - pad, y: r.y - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
      Object.assign(this.ring.style, { left: rr.x + 'px', top: rr.y + 'px', width: rr.w + 'px', height: rr.h + 'px', borderRadius: round ? '50%' : '16px' });
      this.ring.classList.remove('gone');
    } else this.ring.classList.add('gone');
    // the marker over the thing in the world (or the thumb's place on the screen)
    const wp = [s.point, s.point2].find(p => p && p.startsWith('w:'));
    let mr = null;
    if (wp && when) mr = this.placeMark(wp.slice(2)); else this.mark.classList.add('gone');
    // the card: near the top, clear of what it points at, of a screen's own heading, of the spell list, and (on the play
    // screen) of the lower part where the thumbs and the witches are
    const H = innerHeight, ch = this.card.offsetHeight || 80, avoid = [rr, mr].filter(Boolean);
    for (const sel of ['#gv .top', '#gearView .gr-head', '#gearView .gr-tabs', '#gearView .gr-acts', '#spellList', '#gb .grew', '#ffMenu', '#ffParty', '#ffFoes', '#bossPick']) { const e = document.querySelector(sel); if (this.visible(e)) { const r = e.getBoundingClientRect(); avoid.push({ x: r.x, y: r.y, w: r.width, h: r.height }); } }
    const play = !document.querySelector('#hud.gone') && !G.ui.gear.isOpen() && !(G.fight && G.fight.open);
    const hit = top => avoid.some(a => a.y < top + ch + 8 && a.y + a.h > top - 8) || top + ch > (play ? H * 0.62 : H - 8);
    let top = 66; if (hit(top)) { for (const t of [...avoid.map(a => Math.round(a.y + a.h + 10)), ...avoid.map(a => Math.round(a.y - ch - 10)), Math.round(H * 0.3), Math.round(H * 0.45), Math.round(H * 0.12)].sort((a, b) => a - b)) if (t >= 56 && !hit(t)) { top = t; break; } }
    if (this.card.style.top !== top + 'px') this.card.style.top = top + 'px';
    // the toasts move just under the card while it shows
    const t = document.getElementById('toast'); if (t) { const want = (top + ch + 8) + 'px'; if (t.style.top !== want) { t.style.top = want; t.style.bottom = 'auto'; } }
  }
  when(w) {
    const p = this.p.player();
    if (w === 'air') return !p.ground;
    if (w === 'falling') return !p.ground && p.vy < 0;
    if (w === 'nearTop') return !p.ground && p.leapUsed && p.vy < 7 && p.vy > -3;
    return true;
  }
  placeMark(name) {
    const W = innerWidth, H = innerHeight;
    let x, y, edge = false, ang = 0;
    if (name === 'joy') { x = W * 0.2; y = H * 0.72; }
    else if (name === 'look') { x = W * 0.68; y = H * 0.4; }
    else {
      const q = this.point(name); if (!q) { this.mark.classList.add('gone'); return null; }
      const cam = this.p.camera, v = new THREE.Vector3(q.x, q.y, q.z).project(cam), behind = v.z > 1;
      x = (v.x * 0.5 + 0.5) * W; y = (-v.y * 0.5 + 0.5) * H; if (behind) { x = W - x; y = H - y; }
      const mx = 40, top = 150, bot = H - 240;
      if (behind || x < mx || x > W - mx || y < top || y > bot) {
        edge = true; const cx = W / 2, cy = (top + bot) / 2; let dx = x - cx, dy = y - cy; if (behind && Math.abs(dy) < 1) dy = 1;
        const k = Math.min((W / 2 - mx) / Math.max(Math.abs(dx), 1e-3), ((bot - top) / 2) / Math.max(Math.abs(dy), 1e-3));
        x = cx + dx * k; y = cy + dy * k; ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      }
    }
    Object.assign(this.mark.style, { left: x.toFixed(0) + 'px', top: y.toFixed(0) + 'px' });
    this.mark.classList.toggle('edge', edge); this.mark.querySelector('i').style.transform = `translate(-50%,-50%) rotate(${ang.toFixed(0)}deg)`;
    this.mark.classList.remove('gone');
    return { x: x - 27, y: y - 27, w: 54, h: 54 };
  }
  // ---------------------------------------------------------------- Gear: How to play
  howList() {
    if (!this.on || this._howBusy) return;
    const body = document.querySelector('#gearView .gr-body'); if (!body || body.querySelector('#howList')) return;
    if (!body.querySelector('[data-act="slot"]')) return;          // only on the Gear screen's first page
    this._howBusy = true;
    const d = document.createElement('div'); d.id = 'howList';
    const met = this.met.filter(id => this.L[id]);
    d.innerHTML = `<div class="gr-h">How to play</div>` + (met.length ? met.map(id => `<button class="gr-row hw" data-how="${id}"><span class="t"><span class="n">${this.L[id].title}</span><span class="g">${this.done[id] ? 'Show again' : 'Showing now'}</span></span><span class="go">›</span></button>`).join('') : '<p class="gr-sub">The lessons you meet are kept here.</p>');
    body.appendChild(d); this._howBusy = false;
  }
  // ---------------------------------------------------------------- saving
  save() { return { done: { ...this.done }, met: [...this.met], skipped: [...this.skipped], si: Object.fromEntries(Object.entries(this.si).filter(([k]) => !this.done[k])) }; }
  // a save from before the lessons (stage A, B, 3d): what the player has clearly done already is not taught again
  // (judged from the save itself: lessons.json 'oldSave' lists, for each lesson, what in the save means it was done)
  load(o, old) {
    if (o) { this.done = { ...(o.done || {}) }; this.met = [...(o.met || [])]; this.skipped = [...(o.skipped || [])]; this.si = { ...(o.si || {}) }; return; }
    if (!old) return;
    for (const l of DATA.lessons) { const j = l.oldSave; if (!j) continue; if (j === 'always' || j.split('|').some(c => this.oldDone(c))) { this.done[l.id] = 1; this.met.push(l.id); } }
    this.log.push({ t: 0, what: 'old save', done: Object.keys(this.done) });
  }
  oldDone(c) {
    const G = this.g, s = G.st, C = this.c;
    if (c.startsWith('st:')) return this.st(c.slice(3));
    if (c.startsWith('cast:')) return Object.keys(C.told).some(k => k.endsWith(':' + c.slice(5)) || (c.slice(5) === 'any'));
    if (c.startsWith('rite:')) return (s.rites || []).includes(c.slice(5));
    if (c === 'took') return G.taken.size > 0;
    if (c === 'wore') return [...G.taken].some(f => f.kind === 'gear');      // (a thing to wear was found; each witch starts wearing her first blade)
    if (c === 'rested') return !!G.lastAt;
    if (c.startsWith('level')) return s.level >= +c.slice(5);
    if (c.startsWith('told:')) return !!G.told[c.slice(5)];
    return false;
  }
}
