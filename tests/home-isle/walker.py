"""walker.py: Home Isle, step 3e: the first-time player used by walk.py (and the lesson pictures): it does only what
the lesson card says, on the control it points at, through the page's own touch controls (Chrome's touch events).
    from walker import walker
    w = walker(m, res)      # m: a drive.Isle on the Phone setting with &lessons; res: the results dict
    w.run_lessons()"""
import json, math, os, sys, time
W, H = 412, 915
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
INFO = r'''() => { const M = __M(), L = M.lessons, p = M.player, vis = id => { const e = document.getElementById(id); return !!e && !e.classList.contains('gone'); };
  const r = id => { const e = document.getElementById(id); if (!e || e.classList.contains('gone')) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; };
  const s = L.cur ? L.step() : null;
  return { id: L.cur ? L.cur.id : null, si: L.cur ? (L.si[L.cur.id] || 0) : -1, step: s, card: vis('lesson'), ring: r('lring'), mark: r('lmark'), edge: document.getElementById('lmark').classList.contains('edge'),
    words: document.querySelector('#lesson p').textContent, lok: vis('lesson') && !document.querySelector('#lesson .lok').classList.contains('gone'),
    p: { x: p.pos.x, y: p.pos.y, z: p.pos.z, ground: p.ground, vy: p.vy, kind: p.kind }, t: M.S.t, rite: vis('rite') || !!(document.getElementById('rite') && !document.getElementById('rite').classList.contains('gone')), prompt: M.growth.ui.promptLabel,
    gb: vis('gb'), gv: vis('gv'), gear: M.growth.ui.gear.isOpen(), end: !!document.getElementById('gEnd'), q: L.queue.slice(), done: Object.keys(L.done) }; }'''
def walker(m, res, SH, check):
    T = lambda c, a=None: m.js(c, a)
    res.setdefault('stuck', []); res.setdefault('actions', 0); res.setdefault('shots', {}); res.setdefault('travel', []); res.setdefault('puzzles', [])
    cdp = m.pg.context.new_cdp_session(m.pg)
    touches = {}
    def touch(kind, tid, x=None, y=None):
        if kind == 'touchEnd':
            pt = touches.pop(tid, None)
            if pt: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': [pt]})
            return
        touches[tid] = {'x': x, 'y': y, 'id': tid}
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': list(touches.values())})
    def frames(n): T(RUN, n)
    def tap(x, y, tid=7):
        touch('touchStart', tid, x, y); frames(1); touch('touchEnd', tid); time.sleep(0.05); frames(1); res['actions'] += 1
    def tap_sel(sel):
        c = T("(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", sel)
        if c: tap(*c)
        return c
    JOY = (70, 760)
    def joy(on, dx=0, dy=-50):
        if on:
            if 1 not in touches: touch('touchStart', 1, *JOY)
            touch('touchMove', 1, JOY[0] + dx, JOY[1] + dy)
        else: touch('touchEnd', 1)
    def look(dx, dy=0):
        x0, y0 = 300, 420
        touch('touchStart', 4, x0, y0); n = max(1, int(max(abs(dx), abs(dy)) // 30))
        for k in range(1, n + 1): touch('touchMove', 4, x0 + dx * k / n, y0 + dy * k / n); frames(1)
        touch('touchEnd', 4); res['actions'] += 1
    def info(): return T(INFO)
    def jump_centre(): return T("() => { const r = document.getElementById('bJump').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
    seen_first = set()
    gaps = {'last': None, 'longest': 0, 'what': ''}
    def snap_first(i):
        if i['id'] and i['si'] == 0 and i['card'] and i['id'] not in seen_first:
            seen_first.add(i['id']); time.sleep(0.4); f = os.path.join(SH, 'walk-' + i['id'].replace(':', '-') + '.jpg')
            m.pg.screenshot(path=f, type='jpeg', quality=86); res['shots'][i['id']] = os.path.basename(f)
    def travel(what, js, arg=None):
        for t in list(touches): touch('touchEnd', t)
        T(js, arg); frames(6); res['travel'].append(what); print('  travel:', what, flush=True)
    # ---------------------------------------------------------------- following one step
    def steer(i, target_x=W / 2):
        mk = i['mark']
        if not mk: return
        dx = mk['x'] - target_x
        if i['edge'] and mk['y'] > H * 0.6 and abs(dx) < 60: dx = 200          # behind her: turn round
        if abs(dx) > 30: look(max(-160, min(160, dx * 0.6)))
    def follow(i):
        s = i['step']; pt = s.get('point') or ''; say = s.get('say', '')
        sels = [p for p in pt.split('|') if p and not p.startswith('w:')]
        wp = [p for p in (pt, s.get('point2') or '') if p.startswith('w:')]
        if i['lok']: tap_sel('#lesson .lok'); return 'ok'          # a step that only tells: Got it
        if pt == 'w:joy':
            joy(True); frames(20); joy(False); return 'joystick'
        if pt == 'w:look': look(140); frames(4); return 'look'
        if sels:
            if not i['ring']:
                if s.get('when'):            # the ring shows only at the right moment: keep doing what she is doing
                    frames(2); return 'wait for the ring'
                frames(3); time.sleep(0.2); return 'no ring'
            if wp and wp[0] != 'w:bridge' and i['mark']:     # face the marked thing first (it is where the bridge or bolt goes)
                mk = i['mark']; behind = i['edge'] and mk['y'] > H * 0.5
                if abs(mk['x'] - W / 2) > 40 or behind: steer(i); return 'face marker'
            rx, ry = i['ring']['x'], i['ring']['y']
            if say.lower().startswith('cast is dim') or ' wait ' in say: frames(6); time.sleep(0.1); return 'wait (as the card says)'
            if 'Jump, Jump again' in say and sels[0] == '#bJump':      # "Jump, Jump again, and glide out over the sea": thumb forward, jump, Moonleap, hold Jump
                joy(True); tap(rx, ry); k = 0
                while info()['p']['vy'] > 0.5 and k < 60: frames(1); k += 1
                tap(rx, ry); frames(2); touch('touchStart', 2, rx, ry); k = 0
                while k < 900:
                    frames(5); k += 5; j = info()
                    if j['end'] or j['p']['ground']: break
                touch('touchEnd', 2); joy(False); res['actions'] += 1; return 'jump, Moonleap, glide'
            if 'hold Jump' in say or 'Hold Jump' in say:
                touch('touchStart', 2, rx, ry)
                if 'steer' in say: joy(True)
                k = 0
                while k < 240:
                    frames(2); k += 2; j = info()
                    if (j['id'], j['si']) != (i['id'], i['si']) or j['p']['ground']: break
                touch('touchEnd', 2); joy(False); res['actions'] += 1; return 'hold jump'
            tap(rx, ry); return 'tap ' + sels[0]
        if wp:
            # walk to the marker: thumb forward, look-drags to keep it ahead
            if 'Jump' in say and 'glide' in say:       # "Now Jump, Jump again, and glide onto the island"
                steer(i); jc = jump_centre(); joy(True); tap(*jc); frames(10); k = 0
                while info()['p']['vy'] > 0.5 and k < 60: frames(1); k += 1
                tap(*jc); touch('touchStart', 2, *jc); k = 0
                while not info()['p']['ground'] and k < 400:
                    j = info(); steer(j); frames(3); k += 3
                touch('touchEnd', 2); joy(False); return 'jump to the island'
            steer(i); joy(True); frames(12); joy(False); return 'walk to marker'
        if i['lok']: tap_sel('#lesson .lok'); return 'ok'
        frames(5); return 'nothing to do'
    stuck_key, stuck_n, stuck_t = None, 0, [time.time()]
    def run_lessons(limit=400, until=None):
        """follow the lessons until none is showing (or until(i) is true)"""
        nonlocal stuck_key, stuck_n
        for _ in range(limit):
            i = info()
            if i['rite']: return i
            if until and until(i): return i
            if not i['id'] or not i['card']:
                if i['gb'] and not i['id']:          # the altar's set card: Done, once it is there (as the altar lesson taught)
                    for _ in range(60):
                        if T("() => !!document.querySelector('#gb [data-a=\"done\"]')"): break
                        frames(3); time.sleep(0.2)
                    tap_sel('#gb [data-a="done"]'); continue
                frames(10); j = info()
                if not j['id'] or not j['card']: return j
                continue
            snap_first(i)
            key = (i['id'], i['si'])
            if key == stuck_key: stuck_n += 1
            else: stuck_key, stuck_n, stuck_t[0] = key, 0, time.time()
            if stuck_n > 40 and time.time() - stuck_t[0] > 90:
                res['stuck'].append({'lesson': i['id'], 'step': i['si'], 'words': i['words'], 'p': i['p'], 'mark': i['mark'], 'edge': i['edge'], 'ring': i['ring'], 'why': T("() => ({ hud: document.getElementById('hud').className, touch: document.getElementById('touch').className, list: !!document.getElementById('spellList'), spells: __M().cast.list(__M().player.kind), cur: __M().cast.current(), gb: document.getElementById('gb').className, gv: document.getElementById('gv').className, gear: __M().growth.ui.gear.isOpen(), freeCam: !!__M().S.freeCam })")}); print('  STUCK:', i['id'], i['si'], i['words'], i['p'], flush=True)
                m.pg.screenshot(path=os.path.join(SH, 'stuck-%s-%d.jpg' % (i['id'].replace(':', '-'), i['si'])), type='jpeg', quality=70)
                tap_sel('#lesson .lskip'); stuck_n = 0; continue
            a = follow(i)
        return info()
    # ---------------------------------------------------------------- the rites: Eleven Altars' panels (cast_rites.py's way)
    def solve(kind):
        t0 = time.time(); time.sleep(0.6)
        if kind == 'votive':
            for nm in T("() => [...document.querySelectorAll('#rite .hintrow img')].map(i => i.alt)"): m.pg.tap('#rite .board button.lamp:has(img[alt=\"%s\"])' % nm); time.sleep(0.3)
        elif kind == 'basin':
            for b in ['Fill the ewer', 'Ewer → cup', 'Empty the cup', 'Ewer → cup', 'Fill the ewer', 'Ewer → cup', 'Ewer → basin']: m.pg.tap('#rite .act button:text-is("%s")' % b); time.sleep(0.25)
        elif kind == 'loom':
            want = T("() => [...document.querySelectorAll('#rite .hintrow i')].map(i => getComputedStyle(i).backgroundColor)")
            for _ in range(12):
                cur = T("() => [...document.querySelectorAll('#rite .board i.silk')].map(i => i.style.background.match(/rgb\\([^)]*\\)/)[0])")
                if cur == want: break
                for j in range(3):
                    if want.index(cur[j]) > want.index(cur[j + 1]): m.pg.tap('#rite .board button.swap >> nth=%d' % j); time.sleep(0.25); break
        elif kind == 'orrery':
            for k in range(3):
                for _ in range(8):
                    v = T("""(k) => { const c = [...document.querySelectorAll('#rite .board svg')][k].querySelectorAll('circle')[2], x = +c.getAttribute('cx') - 40, y = +c.getAttribute('cy') - 40;
                      return ((Math.round((Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2) * 8) % 8) + 8) % 8; }""", k)
                    if v == 0: break
                    m.pg.tap('#rite .board > div >> nth=%d >> button' % k); time.sleep(0.2)
        m.pg.wait_for_selector('#rite.gone', state='attached', timeout=20000); frames(4)
        res['puzzles'].append({'rite': kind, 'seconds': round(time.time() - t0, 1)})
    RITE = {'votive': 'Borrowed Flame Altar', 'basin': 'Glasswater Altar', 'loom': "Weaver's Altar", 'orrery': 'Star Orrery Altar'}
    FRONT = '''([name, d]) => { const M = __M(), a = M.marks.altars.find(a => a.name === name), x = a.x + Math.sin(a.rot) * d, z = a.z + Math.cos(a.rot) * d; M.park(x, z, Math.atan2(a.x - x, a.z - z)); }'''
    def do_rite(kind):
        travel('to the %s' % RITE[kind], FRONT, [RITE[kind], 3.0])
        i = run_lessons(until=lambda i: i['rite'])
        if not i['rite']:
            if info()['prompt'] == 'Begin the rite': tap_sel('#gAct'); frames(3)        # (the prompt button: taught once, by the rite lesson)
        try: m.pg.wait_for_selector('#rite:not(.gone)', timeout=8000)
        except Exception: check('the %s rite opened' % kind, False, info()); return
        solve(kind); run_lessons()
    class O: pass
    o = O()
    for k, v in list(locals().items()):
        if callable(v) or k in ('touches', 'seen_first'): setattr(o, k, v)
    o.T = T
    return o
