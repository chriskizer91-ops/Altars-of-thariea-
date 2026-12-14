"""lessons_follow.py: Mirrormere, step 3 stage C (Dec 13): the first-time player used by lessons_walk.py. It does only what
the lesson card in front of it says, on the control the card names, through the page's own controls:
  - Laptop (1280 x 720): the keys the card names (W A S D, Space, Shift, Q, E, G, F, Enter for "Got it") and the mouse
    (dragging to look, clicking Gear's screens, the "F cast" line that opens the chooser, the chooser's rows, Done).
  - Phone (412 x 915): Chrome's touch events (the joystick, look-drags, Jump, Dash, Cast, the chooser, the prompt button,
    Gear and the altar screens), tapping where the card's ring is, as Home Isle's walker.py does.
Walking to a marker in the world (and the journey between lessons) uses the game's own moving, as cast_3b.py and growth.py
do: the walker holds forward (input W) with the camera turned toward the place, and stops as soon as a new card shows, so the
card is read where it appears.
    from lessons_follow import follower
    f = follower(m, res, 'laptop', SHOTS, check); f.run_lessons()"""
import json, math, os, sys, time
sys.dont_write_bytecode = True
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
INFO = r'''() => { const M = __M(), L = M.lessons, G = M.growth, C = M.cast, p = M.player, vis = id => { const e = document.getElementById(id); return !!e && !e.classList.contains('gone'); };
  const r = el => { if (!el || el.classList.contains('gone')) return null; const b = el.getBoundingClientRect(); if (b.width < 2) return null; return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, l: b.x, t: b.y }; };
  const s = L.cur ? L.step() : null, tg = s && L.target(s);
  const rite = document.getElementById('chRite');
  return { id: L.cur ? L.cur.id : null, si: L.cur ? (L.si[L.cur.id] || 0) : -1, step: s, card: vis('lesson'), cardBox: r(document.getElementById('lesson')), ring: r(document.getElementById('lring')), mark: r(document.getElementById('lmark')),
    edge: document.getElementById('lmark').classList.contains('edge'), tg: tg ? tg.sel : null, tgBox: tg ? r(tg.el) : null,
    words: document.querySelector('#lesson p').textContent, title: document.querySelector('#lesson .lh span').textContent, lok: vis('lesson') && !document.querySelector('#lesson .lok').classList.contains('gone'),
    p: { x: p.pos.x, y: p.pos.y, z: p.pos.z, ground: p.ground, vy: p.vy, kind: p.kind }, t: M.S.t, rite: !!(rite && !rite.classList.contains('gone')), prompt: G.ui.promptLabel,
    gb: vis('gb'), gv: vis('gv'), gear: G.ui.gear.isOpen(), end: !!document.getElementById('gEnd'), q: L.queue.slice(), done: Object.keys(L.done), diving: C.diving(), under: C.dive.under,
    list: !!document.getElementById('spellList'), level: G.st.level, xp: G.st.xp }; }'''
# the journey's walker: the game's own moving (kore_swim.py's WALK), stopping when a new lesson card shows
WALK = r'''([tx, tz, maxS, stopOnCard, within]) => { const M = __M(), p = M.player, L = M.lessons, W = M.world; M.S.noDraw = true; let t = 0, hopT = 0, swam = 0, stopped = null;
  const recent = [], deep = (x, z) => W.h(x, z) < W.wlAt(x, z) - 0.9, key0 = L.showing, card = () => !document.getElementById('lesson').classList.contains('gone');
  let reached = false;
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < (within || 4)) { reached = true; break; }
    if (stopOnCard && L.showing && L.showing !== key0 && card()) { stopped = L.showing; break; }
    if (document.getElementById('gEnd') || (M.cast.rite && M.cast.rite.open)) break;
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) hopT = 3;
    M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; if (deep(p.pos.x, p.pos.z)) swam += 1 / 30; }
  M.input.keys = {}; M.input.jump = false;
  for (let i = 0; i < 12; i++) M.frame(1 / 30);
  M.S.noDraw = false;
  return { reached, stopped, seconds: +t.toFixed(1), swimSeconds: +swam.toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)] }; }'''
# the last metres (growth.py's approach): steer at the spot, side-stepping if held
APPROACH = r'''([x, z, within, maxS]) => { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, best = 1e9, since = 0, side = 0, sideT = 0;
    while (t < (maxS || 12)) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < within) break;
      if (d < best - 0.05) { best = d; since = 0; } else since += 1 / 30;
      if (since > 0.5 && sideT <= 0) { side = side === 1 ? -1 : 1; sideT = 0.6; since = 0; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = sideT > 0 ? { [side > 0 ? 'KeyD' : 'KeyA']: true, KeyW: sideT < 0.3 } : { KeyW: true }; sideT -= 1 / 30;
      M.frame(1 / 30); t += 1 / 30; }
    M.input.keys = {}; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; return +Math.hypot(x - p.pos.x, z - p.pos.z).toFixed(2); }'''
KEYS = {'#bJump': 'Space', '#bDash': 'Shift', '#bCast': 'KeyF', '#gAct': 'KeyE', '#bGear': 'KeyG', '#bSwap': 'KeyQ'}


def follower(m, res, setting, SH, check):
    PHONE = setting == 'phone'
    W, H = (412, 915) if PHONE else (1280, 720)
    T = lambda c, a=None: m.js(c, a)
    res.setdefault('stuck', []); res.setdefault('actions', []); res.setdefault('shots', {}); res.setdefault('travel', []); res.setdefault('cards', [])
    cdp = m.pg.context.new_cdp_session(m.pg) if PHONE else None
    touches = {}
    def act(what): res['actions'].append([round(T('() => __M().S.t'), 1), what])
    def frames(n): T(RUN, n)
    # ---------------------------------------------------------------- the controls
    def touch(kind, tid, x=None, y=None):
        if kind == 'touchEnd':
            pt = touches.pop(tid, None)
            if pt: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': [pt]})
            return
        touches[tid] = {'x': x, 'y': y, 'id': tid}
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': list(touches.values())})
    def tap(x, y, tid=7):
        touch('touchStart', tid, x, y); frames(1); touch('touchEnd', tid); time.sleep(0.05); frames(1)
    def centre(sel):      # (an element scrolled out of sight in its list is scrolled into sight first, as a player scrolls to it)
        return T("(s) => { const e = document.querySelector(s); if (!e) return null; let r = e.getBoundingClientRect(); if (r.width < 2) return null; if (r.top < 0 || r.bottom > innerHeight) { e.scrollIntoView({ block: 'center' }); r = e.getBoundingClientRect(); } return [r.x + r.width / 2, r.y + r.height / 2]; }", sel)
    def press_sel(sel, wait=6.0):
        """tap (phone) or click (laptop) the element"""
        t0 = time.time(); c = None
        while time.time() - t0 < wait:
            c = centre(sel)
            if c: break
            frames(2); time.sleep(0.2)
        if not c: return None
        if PHONE: tap(*c)
        else: m.pg.mouse.click(c[0], c[1]); time.sleep(0.05); frames(1)
        act(('tap ' if PHONE else 'click ') + sel); return c
    def key(k, n=2):
        m.pg.keyboard.down(k); frames(n); m.pg.keyboard.up(k); frames(1); act('key ' + k)
    def hold_key(k, n):
        m.pg.keyboard.down(k); frames(n); m.pg.keyboard.up(k); frames(1); act('hold %s %d frames' % (k, n))
    JOY = (70, 760)
    def joy(on, dx=0, dy=-50):
        if on:
            if 1 not in touches: touch('touchStart', 1, *JOY)
            touch('touchMove', 1, JOY[0] + dx, JOY[1] + dy)
        else: touch('touchEnd', 1)
    def look(dx, dy=0):
        if PHONE:
            x0, y0 = 300, 420
            touch('touchStart', 4, x0, y0); n = max(1, int(max(abs(dx), abs(dy)) // 30))
            for k in range(1, n + 1): touch('touchMove', 4, x0 + dx * k / n, y0 + dy * k / n); frames(1)
            touch('touchEnd', 4)
        else:
            x0, y0 = W * 0.6, H * 0.45
            m.pg.mouse.move(x0, y0); m.pg.mouse.down(); n = max(1, int(abs(dx) // 30))
            for k in range(1, n + 1): m.pg.mouse.move(x0 + dx * k / n, y0 + dy * k / n); frames(1)
            m.pg.mouse.up()
            T("() => { try { document.exitPointerLock(); } catch (_) { } }")
        act('look %d' % dx)
    def ok():
        """Got it: Enter on a laptop (every third time a click instead, to check both), a tap on a phone"""
        ok.n = getattr(ok, 'n', 0) + 1
        if PHONE: press_sel('#lesson .lok')
        elif ok.n % 3 == 0: press_sel('#lesson .lok')
        else: key('Enter', 1)
    def info(): return T(INFO)
    def walk(x, z, what, maxS=240, stop=True, within=4):
        for t in list(touches): touch('touchEnd', t)
        r = T(WALK, [x, z, maxS, stop, within]); r['what'] = what; res['travel'].append(r)
        print('  walk:', what, r, flush=True); return r
    def approach(x, z, within=0.8, maxS=12): return T(APPROACH, [x, z, within, maxS])
    # ---------------------------------------------------------------- a picture of each card step, the first time it shows
    seen = set()
    def snap(i):
        k = (i['id'], i['si'])
        if not i['id'] or not i['card'] or k in seen: return
        seen.add(k); m.step(2)                     # (two frames drawn: the screen shows where she is now)
        j = info()
        if (j['id'], j['si']) != k or not j['card']: seen.discard(k); return
        f = os.path.join(SH, '%s-%s-%d.jpg' % (setting, i['id'].replace(':', '-'), i['si']))
        m.pg.screenshot(path=f, type='jpeg', quality=86, timeout=180000); res['shots']['%s:%d' % k] = os.path.basename(f)
        res['cards'].append({'id': j['id'], 'step': j['si'], 'title': j['title'], 'words': j['words'], 't': round(j['t'], 1), 'card': j['cardBox'], 'ring': j['ring'], 'mark': j['mark'], 'tg': j['tg'], 'lok': j['lok'], 'diving': j['diving'], 'under': j['under'], 'picture': os.path.basename(f), 'witches': T(WITCHES), 'screen': bool(j['gear'] or j['gv'] or j['gb']), 'stones': T("() => __M().lessons.stonesBox()"), 'bigWitch': T("() => __M().lessons.witchBoxes().length")})
    WITCHES = """() => { const M = __M(); return [M.player, M.ally].map(w => { const out = []; for (const h of [0.3, 1.0, 1.7]) { const v = w.pos.clone(); v.y += h; v.project(M.camera); out.push({ x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, front: v.z < 1 }); } return out; }); }"""
    # ---------------------------------------------------------------- following one step
    def point_of(name): return T("(n) => __M().lessons.point(n)", name)
    def steer(i):
        mk = i['mark']
        if not mk: return
        dx = mk['x'] - W / 2
        if i['edge'] and mk['y'] > H * 0.6 and abs(dx) < 60: dx = 200
        if abs(dx) > 30: look(max(-160, min(160, dx * 0.6)))
    def follow(i):
        s = i['step']; pt = s.get('point') or ''; say = s.get('say', ''); lid, si = i['id'], i['si']
        sels = [p for p in pt.split('|') if p and not p.startswith('w:')]
        wps = [p[2:] for p in (pt, s.get('point2') or '') if p.startswith('w:')]
        # ---- the few steps that need more than one press (the card says how)
        if lid == 'jump' and si == 1:                 # "While she is in the air, tap Jump again"
            if PHONE:
                J = centre('#bJump'); tap(*J); k = 0
                while info()['p']['vy'] > 2 and k < 40: frames(1); k += 1
                tap(*J); return 'jump, then Jump again in the air'
            m.pg.keyboard.down('Space'); frames(2); m.pg.keyboard.up('Space'); frames(6); key('Space', 2); return 'jump, then Jump again in the air'
        if lid == 'jump' and si == 2 or lid == 'fell':      # "Coming down, hold Jump to glide"
            if PHONE: J = centre('#bJump'); touch('touchStart', 2, *J)
            else: m.pg.keyboard.down('Space')
            k = 0
            while k < 400:
                frames(3); k += 3; j = info()
                if (j['id'], j['si']) != (lid, si) or j['p']['ground']: break
            if PHONE: touch('touchEnd', 2)
            else: m.pg.keyboard.up('Space')
            frames(1); act('hold Jump while she comes down'); return 'glide'
        if lid == 'mere:dive' and si == 0:           # walk the lake bed
            if PHONE: joy(True); frames(30); joy(False)
            else: hold_key('KeyW', 30)
            return 'walk the bed'
        if lid == 'mere:dive' and si == 1:           # hold Jump to rise
            if PHONE: J = centre('#bJump'); touch('touchStart', 2, *J); frames(30); touch('touchEnd', 2); frames(1)
            else: hold_key('Space', 30)
            return 'hold Jump to rise'
        if lid == 'rite:moonstep' and si == 2:       # "Walk out onto the water": toward the drowned island
            I = T('() => { const I = __M().marks.P.island; return [I.x, I.z]; }')
            walk(I[0], I[1], 'out onto the water toward the island (as the card says)', 6, stop=False); return 'walk onto the water'
        if lid == 'mere:arrive' and si == 4 or (lid == 'basket' and 'Pearls' in say):       # the Pearls on; the altar is full: a learned piece off first
            press_sel('#gv [data-v="toggle"][data-id="pearls"]'); time.sleep(0.2)
            if 'take one off first' in (T("() => (document.querySelector('#gv .prob') || {}).textContent || ''") or ''):
                lp = T('() => { const G = __M().growth, s = G.st; return s.plan.pieces.find(id => G.A.pieceLearned(s, id)) || s.plan.pieces[0]; }')
                press_sel('#gv [data-v="toggle"][data-id="%s"]' % lp); time.sleep(0.2); press_sel('#gv [data-v="toggle"][data-id="pearls"]')
            return 'the Pearls on'
        # ---- Got it
        if i['lok']: ok(); return 'ok'
        # ---- a marker in the world: walk to it (or, on the screen, the thumbs)
        if not sels and wps:
            w = wps[0]
            if w == 'joy':
                if PHONE: joy(True); frames(20); joy(False)
                else: hold_key('KeyW', 20)
                return 'walk'
            if w == 'look': look(140); frames(4); return 'look'
            q = point_of(w)
            if not q: frames(5); return 'no marker'
            if PHONE: steer(i)
            r = walk(q['x'], q['z'], 'to the marker (%s): "%s"' % (w, say), 200, within=3 if w in ('camp1', 'bridge') else 4)
            if w == 'camp1' and r['reached']:
                c = T('() => { const s = __M().growth.sites.find(o => o.n === 1); return [s.x + Math.sin(s.rot) * 2.2, s.z + Math.cos(s.rot) * 2.2]; }')
                approach(c[0], c[1], 0.6); T('() => { const M = __M(), s = M.growth.sites.find(o => o.n === 1); M.S.camYaw = Math.atan2(s.x - M.player.pos.x, s.z - M.player.pos.z); }'); frames(8)
            return 'walk to marker'
        # ---- "Tap Cast" while Cast is dim (the spell still gathering): wait until it lights, as a player would
        if '#bCast' in sels and not any(p.startswith('#spellList') for p in sels) and T("() => { const C = __M().cast, id = C.current(); return !!id && C.cdLeft(id); }"):
            frames(30); return 'wait for Cast to light'
        # ---- a control
        if sels:
            tg = i['tg']
            if PHONE:
                if not i['ring']:
                    if s.get('when'): frames(2); return 'wait for the ring'
                    frames(3); time.sleep(0.2); return 'no ring'
                if wps and wps[0] != 'bridge' and i['mark']:
                    mk = i['mark']; behind = i['edge'] and mk['y'] > H * 0.5
                    if abs(mk['x'] - W / 2) > 40 or behind: steer(i); return 'face marker'
                tap(i['ring']['x'], i['ring']['y']); act('tap ring ' + (tg or sels[0])); return 'tap ' + (tg or sels[0])
            # laptop: the key the card names, or a click on what the ring is round
            first_hud = next((p for p in sels if p in KEYS), None)
            if tg == '#castKeys':
                if any(p.startswith('#spellList') or p == '#bSpell' for p in sels): press_sel('#castKeys'); return 'click the F cast line (the chooser)'
                key('KeyF'); return 'key F'
            if tg and tg in KEYS: key(KEYS[tg]); return 'key ' + KEYS[tg]
            if tg: press_sel(tg); return 'click ' + tg
            if first_hud: key(KEYS[first_hud]); return 'key ' + KEYS[first_hud]
            frames(3); time.sleep(0.1); return 'no target'
        frames(5); return 'nothing to do'
    stuck = {'key': None, 'n': 0, 't': time.time()}
    def run_lessons(limit=400, until=None):
        """follow the lessons until none is showing (or until(i) is true)"""
        for _ in range(limit):
            i = info()
            if i['rite'] or i['end']: return i
            if until and until(i): return i
            if not i['id'] or not i['card']:
                if i['gear'] and not i['gv']:          # Gear (or its "At the altar" page after Rest) left open: a look, then close it, as a player would
                    frames(8); j = info()
                    if j['id'] and j['card']: continue
                    press_sel('.gr-x'); frames(3); continue
                if i['gb'] and not i['id']:          # the altar's set card: Done (as the altar lesson taught)
                    for _ in range(60):
                        if centre('#gb [data-a="done"]'): break
                        frames(3); time.sleep(0.2)
                    press_sel('#gb [data-a="done"]'); continue
                frames(10); j = info()
                if not j['id'] or not j['card']: return j
                continue
            snap(i)
            k = (i['id'], i['si'])
            if k == stuck['key']: stuck['n'] += 1
            else: stuck.update(key=k, n=0, t=time.time())
            if stuck['n'] > 40 and time.time() - stuck['t'] > 90:
                res['stuck'].append({'lesson': i['id'], 'step': i['si'], 'words': i['words'], 'p': i['p'], 'tg': i['tg'], 'ring': i['ring'], 'mark': i['mark']}); print('  STUCK:', i['id'], i['si'], i['words'], flush=True)
                m.pg.screenshot(path=os.path.join(SH, 'stuck-%s-%s-%d.jpg' % (setting, i['id'].replace(':', '-'), i['si'])), type='jpeg', quality=70, timeout=180000)
                press_sel('#lesson .lskip'); stuck['n'] = 0; continue
            a = follow(i)
        return info()
    class O: pass
    o = O()
    for k, v in list(locals().items()):
        if callable(v): setattr(o, k, v)
    o.T = T; o.touches = touches; o.seen = seen; o.PHONE = PHONE
    return o
