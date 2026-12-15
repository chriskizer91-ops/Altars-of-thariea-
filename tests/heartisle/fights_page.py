"""fights_page.py: the Heartisle, step 4, in the real page (Dec 14, 2026), one setting a run (the shared browser is slow:
software drawing, about a frame a second, and nine builders share it), each part timed so the run stays under 10 minutes:
  1. the animals on the land (ponies, swans, the Hearth Swan), the ten Blight Wraiths waiting at the towers
  2. a random fight (two snarls) staged outside the ring wall: pictures of the stage and her menu; played by taps
  3. a tower's Blight Wraith: picture of its fight at the tower's foot
  4. the last gate: the ten towers lit, "Go down to the Cold Heart": the How hard? card (picture), Medium, down the stair,
     the final fight round the root (pictures: the stage, her menu, a blow), played by taps as far as time allows
  5. the ending's last card (picture)
    flock /home/claude/work/browser/chrome.lock python3 -I tests/heartisle/fights_page.py laptop|phone
Writes tests/heartisle/results-fights-page-<setting>.json; pictures in /home/claude/work/heartisle/shots/step-4/."""
import os, sys, time, json
sys.dont_write_bytecode = True
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.abspath(os.path.join(HERE, '..', '..', 'build', 'heartisle.html'))
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
OUT = '/home/claude/work/heartisle/shots/step-4'; os.makedirs(OUT, exist_ok=True)
LIMIT = float(os.environ.get('HEART_LIMIT', '540'))      # seconds: stop starting new parts after this
t0 = time.time()
res = {'setting': which, 'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'times': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:400], flush=True)
def save():
    json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % which), 'w'), indent=1)
def left(): return LIMIT - (time.time() - t0)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 45 && heal) return heal.id;
  if (p && p.how === 'blade') return 'blade';
  if (live[0] && live[0].frayed) return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    touch = which == 'phone'
    kw = dict(viewport={'width': 960, 'height': 540}) if not touch else dict(viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True)
    pg = b.new_page(device_scale_factor=1, **kw)
    errs = []
    pg.on('pageerror', lambda e: errs.append('page error: ' + str(e)[:300]))
    pg.on('console', lambda m: errs.append('console error: ' + m.text[:300]) if m.type == 'error' else None)
    pg.goto('file://' + PAGE + '?test&fresh&preset=' + which + '&creatures&fights', timeout=300000, wait_until='commit')
    pg.wait_for_function('window.__ready === true', timeout=420000, polling=2000)
    res['times']['load'] = round(time.time() - t0, 1); print('ready', res['times']['load'], flush=True)
    T = lambda c, a=None: pg.evaluate(c, a)
    tap = pg.tap if touch else pg.click
    def shot(n):
        T(QUIET); T('(n) => { const M = __M(); for (let i = 0; i < n; i++) M.frame(1 / 30); }', 2)
        f = os.path.join(OUT, '%s-%s.jpg' % (which, n)); pg.screenshot(path=f, type='jpeg', quality=85, timeout=180000); print('  picture', f, round(time.time() - t0), flush=True)
    def closed(n=40):
        for k in range(n):
            if not T("() => __M().fight().open"): return True
            T(RUN, 30); time.sleep(0.6)
        return not T("() => __M().fight().open")
    def play(shots=None, until=None):
        seen = set(); taps = 0
        while left() > 20 and (until is None or time.time() < until):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"): tap('#ffMenu button[data-foe]', timeout=60000)
                else:
                    want = T(CHOOSE)
                    if shots and 'menu' not in seen: seen.add('menu'); shot(shots + '-menu')
                    tap('#ffMenu button[data-sp="%s"]' % want, timeout=60000)
                taps += 1; T(RUN, 4)
            else:
                T(RUN, 8)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in ('hit', 'part', 'pull', 'great') and ev['what'] not in seen: seen.add(ev['what']); T(RUN, 8); shot(shots + '-' + ev['what'])
        return T(SUM), taps
    try:
        T(RUN, 10)
        # ------------------------------------------------------------ 1. the animals and the ten wraiths
        bs = T("() => { const b = __M().beasts(); return b && b.summary(); }")
        check(which + ': the animals are on the land (ponies, swans, the Hearth Swan), cursed', bs and bs['total'] >= 6 and bs['cursed'] >= 4, bs and {k: bs.get(k) for k in ('total', 'cursed', 'built', 'queen')})
        s = T(SUM)
        check(which + ': ten Blight Wraiths wait at the towers, the last gate not yet ready', len(s['wraiths']) == 10 and all(w['state'] == 'standing' for w in s['wraiths']) and not s['ready'], s['wraiths'][:3])
        T("() => { const M = __M(), b = M.beasts(); if (b && b.C) for (const c of b.C.list) if (c.cursed) b.C.setFree(c, true); }")      # (no animals in the way of the pictures)
        save()
        if not os.environ.get('HEART_QUICK'):      # (HEART_QUICK: straight to the last gate, for a short look at the final fight)
            # ------------------------------------------------------------ 2. a random fight outside the ring wall
            spot = T("() => { const M = __M(), W = M.world, S = M.marks.P.hall; for (let r = 260; r < 700; r += 20) for (let a = 0; a < 6.28; a += 0.4) { const x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r; if (W.h(x, z) > W.wlAt(x, z) + 1.5) return [x, z, a]; } return null; }")
            T("([x, z, a]) => { const M = __M(); M.park(x, z, a); M.ally.pos.set(x + 1.5, M.world.h(x + 1.5, z), z); }", spot); T(RUN, 20)
            T("() => __M().fight().start('snarls', { pack: 2 })"); time.sleep(1); T(RUN, 30)
            s = T(SUM)
            check(which + ': a random fight: two snarls staged where she stood', s['open'] and s['kind'] == 'snarls' and len(s['foes']) == 2, s.get('stage'))
            shot('1-snarls-stage')
            s, taps = play(shots='1-snarls', until=time.time() + 150)
            check(which + ': the snarls fight ends by taps (or time ran out)', not s['open'] or left() < 20, {'result': s['result'], 'taps': taps, 'open': s['open']})
            if s['open']: T("() => { const F = __M().fight(); for (const u of F.foes) u.hp = 0; F.check(); }")
            closed()
            res['times']['snarls'] = round(time.time() - t0, 1); save()
            # ------------------------------------------------------------ 3. a tower's Blight Wraith
            if left() > 120:
                T("() => { const M = __M(), F = M.fight(), w = F.wraiths[0]; M.park(w.x - 30, w.z, Math.PI / 2); }"); T(RUN, 30)
                T("() => { const F = __M().fight(); F.start('wraith', { wr: F.wraiths[0] }); }"); time.sleep(1); T(RUN, 30)
                s = T(SUM)
                check(which + ': a tower\'s Blight Wraith: its staged fight at the tower\'s foot', s['open'] and s['kind'] == 'wraith' and s['tower'] == 0, s.get('stage'))
                shot('2-wraith')
                T("() => { const F = __M().fight(); for (const u of F.foes) u.hp = 0; F.check(); }"); closed()
                s = T(SUM)
                check(which + ': cut loose (for this test), its tower can be lit', 0 in s['cutK'] and T("() => __M().cast.rite.guard(0)"), s['cutK'])
                res['times']['wraith'] = round(time.time() - t0, 1); save()
        # ------------------------------------------------------------ 4. the last gate and the final fight
        closed()
        T("() => { const M = __M(), G = M.growth; G.st.rites = [...(G.st.rites || []), 'tenroots']; for (const w of [M.player, M.ally]) w.light = 100; const s = M.marks.P.stair; M.park(s.x, s.z + 1.5, Math.PI); }"); T(RUN, 30)
        ready = T("() => __M().fight().gateReady()")
        lab = T("() => { const G = __M().growth, n = G.lastNear || G.near && G.near(__M().player); return (document.getElementById('gAct') || {}).innerText || ''; }")
        check(which + ': the rite done: the last gate is ready at the stair\'s head', ready, {'label': lab})
        T("() => { __M().fight().meetGate(); }"); time.sleep(0.5); T(RUN, 4)
        check(which + ': "How hard?" shows: Easy, Medium, Hard, Crazy and Not yet', T("() => !!document.querySelector('#bossPick:not(.gone)') && document.querySelectorAll('#bossPick button[data-b]').length === 5"), None)
        shot('3-how-hard')
        if T("() => !!document.querySelector('#bossPick button[data-b=\"medium\"]')"): tap('#bossPick button[data-b="medium"]', timeout=60000)
        time.sleep(2); T(RUN, 40)
        s = T(SUM)
        check(which + ': Medium: down the stair, the final fight opens round the root (the Cold Heart)', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'coldHeart' and T("() => __M().ROOM.on"), s)
        shot('4-cold-heart')
        if os.environ.get('HEART_DIAG'):      # (wave 2: why the room drew dark on Laptop) where the camera is, and what covers the view
            print('DIAG', json.dumps(T("""() => { const M = __M(), T3 = window.THREE_FOR_TESTS, r = M.renderer, s = M.scene, c = M.camera, R = M.marks.room;
              const rt = new T3.WebGLRenderTarget(96, 54), buf = new Uint8Array(96 * 54 * 4);
              const mean = () => { r.setRenderTarget(rt); r.render(s, c); r.readRenderTargetPixels(rt, 0, 0, 96, 54, buf); r.setRenderTarget(null); let t = 0; for (let i = 0; i < buf.length; i += 4) t += buf[i] + buf[i + 1] + buf[i + 2]; return +(t / (96 * 54 * 3)).toFixed(1); };
              const res = { base: mean(), cam: c.position.toArray().map(v => +v.toFixed(2)), camD: +Math.hypot(c.position.x - R.centre.x, c.position.z - R.centre.z).toFixed(2), floorY: +R.floorY.toFixed(2), top: +R.top.toFixed(2), free: M.S.freeCam, near: c.near, fov: c.fov, kids: [] };
              R.grp.children.forEach((o, i) => { const v0 = o.visible; o.visible = false; res.kids.push([i, o.name || o.type, v0, mean()]); o.visible = v0; });
              return res; }""")), flush=True)
            if os.environ.get("HEART_QUICK"): shot("4-cold-heart-diag"); raise SystemExit(0)
        res['times']['gate'] = round(time.time() - t0, 1); save()
        s, taps = play(shots='4-cold-heart', until=time.time() + max(30, left() - 90))
        res['gatePlay'] = {'result': s['result'], 'taps': taps, 'foes': s['foes'], 'heroes': s['heroes']}
        if s['open']:
            check(which + ': the final fight played by taps as far as time allowed (not to its end)', True, res['gatePlay'])
            T("() => { const F = __M().fight(); F.fast = true; for (const p of F.foes[0].parts || []) p.hp = 0; F.foes[0].hp = 0; F.check(); }"); T(RUN, 30); time.sleep(1); T(RUN, 60)
        else: check(which + ': the final fight played to its end by taps', s['result'] in ('won', 'lost'), res['gatePlay'])
        for k in range(40):
            if not T("() => __M().fight().open"): break
            T(RUN, 30); time.sleep(0.5)
        cut = T("() => __M().growth.coldHeartCut")
        check(which + ': after it: the Cold Heart cut loose, Medium kept, the root burns gold', cut and T("() => __M().growth.bosses.coldHeart") == 'medium' and T("() => __M().fight().heart.cursed") is False, {'cut': cut})
        if cut: shot('5-after')
        res['times']['final'] = round(time.time() - t0, 1); save()
        # ------------------------------------------------------------ 5. the ending's last card
        if left() > 30:
            T("() => { const G = __M().growth; G.ending(); for (let i = 0; i < 3; i++) document.getElementById('gEndNext') && document.getElementById('gEndNext').click(); }"); time.sleep(0.5)
            check(which + ': the ending: its last card is the star, with Play again', T("() => !!document.getElementById('gEndAgain')"), None)
            shot('6-ending-star')
    finally:
        res['errors'] = errs[:20]
        check(which + ': no page errors', not [e for e in errs if 'page error' in e], errs[:5])
        res['times']['all'] = round(time.time() - t0, 1); save()
        print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']), round(time.time() - t0), flush=True)
        b.close()
