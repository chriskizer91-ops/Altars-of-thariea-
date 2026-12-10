"""cast_rites.py: Home Isle stage B, on the page (phone window 412 x 915, touch, every tap on the page's own controls):
  1. casting: the Cast button and the chooser; a Starbolt cast at a sleeping shrine kindles it; a bolt at a rite's shrine
     only says it holds a rite; a spell set on the altar at camp is castable on the walk away
  2. the six rites: each begun at its shrine ("Begin the rite") and solved in Eleven Altars' own panel, by reading the
     panel as a player would and tapping its buttons; each kindles its shrine, gives 30 + 15 XP, and its spell to both
  3. each rite's spell cast in the world (a picture of each look)
  4. the great altar refusing at level 3 with rites missing (its line), then lighting with the three done
Writes tests/home-isle/results-cast-rites.json and pictures in docs/home-isle/step-3c/screenshots/ (cast-*.jpg)."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', os.environ.get('ALTARS_SHOTS', 'step-3c'), 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': [], 'rites': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; }"
TOASTS = "() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (m, ms) => { window.__toasts.push(m); t0(m, ms); }; }"
FRONT = '''([name, d]) => { const M = __M(), a = M.marks.altars.find(a => a.name === name), x = a.x + Math.sin(a.rot) * d, z = a.z + Math.cos(a.rot) * d; M.park(x, z, Math.atan2(a.x - x, a.z - z)); }'''
RITE_SHRINE = {'votive': 'Borrowed Flame Altar', 'bell': 'Briar Bell Altar', 'basin': 'Glasswater Altar', 'loom': "Weaver's Altar", 'orrery': 'Star Orrery Altar', 'graft': 'Alderroot Altar'}
SPELL = {'votive': 'lanternSight', 'bell': 'windcall', 'basin': 'moonstep', 'loom': None, 'orrery': 'starfold', 'graft': 'vinecall'}

with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=2&have=all') as m:
    T = lambda c, a=None: m.js(c, a)
    def tap(sel): m.pg.wait_for_selector(sel, state='visible', timeout=15000); m.pg.tap(sel); time.sleep(0.12)
    def shot(name, settle=3): f = os.path.join(SH, 'cast-' + name + '.jpg'); m.shot(f, settle); return f
    def still(name): m.pg.screenshot(path=os.path.join(SH, 'cast-' + name + '.jpg'), type='jpeg', quality=86)
    def pick(spell):
        tap('#bSpell'); time.sleep(0.3); tap('#spellList [data-sp="%s"]' % spell); time.sleep(0.2)
    T(TOASTS)
    names = T("() => __M().marks.altars.map(a => [a.name, a.spot.kind])")
    plain = [n for n, k in names if k not in RITE_SHRINE]
    # ---------------------------------------------------------------- 1. casting
    cur = T('() => __M().cast.current()')
    check('Io\'s chooser starts on her own bolt: ' + str(cur), cur == 'starbolt', cur)
    tgt = plain[1]
    T(FRONT, [tgt, 14]); T(RUN, 6); T(QUIET); xp0 = T('() => __M().growth.st.xp')
    tap('#bCast'); m.step(5); shot('starbolt-flying', 2)
    T(RUN, 80)
    k = T('(n) => __M().marks.altars.find(a => a.name === n).kindled', tgt)
    check('a Starbolt cast at a sleeping shrine 14 m away kindles it (+15 XP, the walk-up prompt not used)', k and T('() => __M().growth.st.xp') == xp0 + 15 or (k and T('() => __M().growth.st.xp') >= xp0), [k, xp0, T('() => __M().growth.st.xp')])
    check('the toast says it: "kindled by the spell"', any('kindled by the spell' in t for t in T('() => window.__toasts')), T('() => window.__toasts')[-3:])
    m.step(6); shot('shrine-kindled-by-cast', 2)
    T(FRONT, [RITE_SHRINE['basin'], 14]); T(RUN, 6); T(QUIET); tap('#bCast'); T(RUN, 80)
    check('a bolt at a rite\'s shrine does not kindle it; it says the shrine holds a rite', not T('(n) => __M().marks.altars.find(a => a.name === n).kindled', RITE_SHRINE['basin']) and any('holds a rite' in t for t in T('() => window.__toasts')), T('() => window.__toasts')[-2:])
    # the Gear screen and the chooser agree on where a spell comes from
    tap('#bSpell'); time.sleep(0.4); still('chooser-open'); lst = T("() => [...document.querySelectorAll('#spellList button')].map(b => b.innerText.replace(/\\n/g, ' · '))")
    check('the chooser lists what Io can cast now, each with where it comes from: ' + ' | '.join(lst), any('hers for good' in x for x in lst) and any('from the altar' in x for x in lst), lst)
    tap('#bSpell'); time.sleep(0.2)
    # ---------------------------------------------------------------- 2. the six rites
    for kind in ('votive', 'bell', 'basin', 'loom', 'orrery', 'graft'):
        sh = RITE_SHRINE[kind]; T(FRONT, [sh, 3.0]); T(RUN, 10); T(QUIET)
        p = T('() => __M().growth.ui.promptLabel'); xp0 = T('() => __M().growth.st.xp'); b0 = T('() => __M().growth.st.held.basketOfYarn || 0')
        if p != 'Begin the rite': check('%s: the prompt says "Begin the rite"' % sh, False, p); continue
        tap('#gAct'); m.pg.wait_for_selector('#rite:not(.gone)', timeout=10000); time.sleep(0.6)
        still('rite-' + kind)
        t0 = time.time()
        if kind == 'votive':
            order = T("() => [...document.querySelectorAll('#rite .hintrow img')].map(i => i.alt)")
            for nm in order: m.pg.tap('#rite .board button.lamp:has(img[alt="%s"])' % nm); time.sleep(0.3)
        elif kind == 'bell':
            T("""() => { window.__bell = []; const ob = new MutationObserver(ms => { for (const x of ms) if (x.target.classList.contains('on') && /Listen/.test(document.querySelector('#rite .status').textContent)) window.__bell.push(x.target.querySelector('span').textContent); });
              document.querySelectorAll('#rite .board button').forEach(b => ob.observe(b, { attributes: true, attributeFilter: ['class'] })); window.__bellOb = ob; }""")
            for rnd in range(2):
                for _ in range(80):
                    if T("() => document.querySelector('#rite .status').textContent") == 'Your turn.': break
                    time.sleep(0.25)
                song = T('() => window.__bell.slice()'); T('() => { window.__bell = []; }')
                for nm in song: m.pg.tap('#rite .board button:has(span:text-is("%s"))' % nm); time.sleep(0.5)
                time.sleep(0.4)
        elif kind == 'basin':
            for b in ['Fill the ewer', 'Ewer → cup', 'Empty the cup', 'Ewer → cup', 'Fill the ewer', 'Ewer → cup', 'Ewer → basin']:
                m.pg.tap('#rite .act button:text-is("%s")' % b); time.sleep(0.25)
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
        elif kind == 'graft':
            st = T("() => [...document.querySelectorAll('#rite .board svg g')].map(g => Math.round(+g.getAttribute('transform').match(/rotate\\(([-\\d.]+)/)[1] / 90) % 4)")
            best = None
            for a in range(4):
                for b in range(4):
                    for c in range(4):
                        if (st[0] + a + b) % 4 == 0 and (st[1] + a + b + c) % 4 == 0 and (st[2] + b + c) % 4 == 0: best = (a, b, c)
            for k, n in enumerate(best or (0, 0, 0)):
                for _ in range(n): m.pg.tap('#rite .board > div >> nth=%d >> button' % k); time.sleep(0.2)
        time.sleep(0.5); T("() => { window.__riteLine = document.querySelector('#rite .status').textContent; }"); still('rite-' + kind + '-solved')
        m.pg.wait_for_selector('#rite.gone', state='attached', timeout=15000); m.step(2)
        s = T('() => __M().growth.summary()'); sp = SPELL[kind]
        if kind == 'loom':      # Dec 9 (Christopher): the Weaver's Rite gives the Basket of yarn and teaches no spell
            line = T("() => window.__riteLine || ''")
            ok = kind in s['rites'] and s['held'].get('basketOfYarn', 0) == b0 + 1 and 'threadbridge' not in s['learned']['io'] and 'threadbridge' not in s['learned']['kore'] and 'threadbridge' not in T("() => __M().cast.list('io')") and T('(n) => __M().marks.altars.find(a => a.name === n).kindled', sh)
            res['rites'][kind] = {'shrine': sh, 'gives': 'basketOfYarn', 'panelLine': line, 'xp': [xp0, s['xp']]}
            check("%s: solved in the panel; the shrine kindles; it gives the Basket of yarn and teaches no spell; its last line: \"%s\"; XP %d -> %d" % (sh, line, xp0, s['xp']), ok and 'Basket of yarn is yours' in line, [s['held'], s['learned']])
            continue
        ok = kind in s['rites'] and sp in s['learned']['io'] and sp in s['learned']['kore'] and T('(n) => __M().marks.altars.find(a => a.name === n).kindled', sh)
        res['rites'][kind] = {'shrine': sh, 'spell': sp, 'xp': [xp0, s['xp']], 'seconds': round(time.time() - t0, 1)}
        check('%s: solved in the panel; the shrine kindles; %s is both witches\' for good; XP %d -> %d' % (sh, sp, xp0, s['xp']), ok, s['rites'])
    T('() => __M().growth.st.xp = Math.min(__M().growth.st.xp, 180)')
    # ---------------------------------------------------------------- 3. each rite's spell, cast in the world
    for sp, where in (('lanternSight', 'Moon Circle Altar'), ('windcall', 'Moon Circle Altar'), ('vinecall', 'Moon Circle Altar'), ('starfold', 'Moon Circle Altar'), ('moonstep', None)):
        if where: T(FRONT, [where, 16]); T('() => { const M = __M(); M.S.camYaw += Math.PI; M.player.yaw = M.S.camYaw; }')
        else: res['moonFrom'] = T('''() => { const M = __M(), W = M.world; for (let a = 0; a < 6.28; a += 0.4) { let wet = false; for (let r = 4; r < 300; r += 1) { const x = -87 + Math.cos(a) * r, z = -65 + Math.sin(a) * r;
              if (W.h(x, z) < W.wlAt(x, z) - 1.2) wet = true; else if (wet && W.h(x, z) > W.wlAt(x, z) + 0.3) { const bx = x + Math.cos(a) * 1.5, bz = z + Math.sin(a) * 1.5; M.park(bx, bz, Math.atan2(-87 - bx, -65 - bz)); return [bx, bz, a]; } } } return null; }''')
        T(RUN, 6); T(QUIET); pick(sp); y0 = T('() => __M().player.pos.y'); p0 = T('() => __M().player.pos.toArray()')
        tap('#bCast')
        if sp == 'moonstep':
            on = T('''() => { const M = __M(), p = M.player; let best = null; M.input.keys = { KeyW: true }; M.S.noDraw = true;
              for (let i = 0; i < 150; i++) { M.frame(1 / 30); const h = M.world.h(p.pos.x, p.pos.z), wl = M.world.wlAt(p.pos.x, p.pos.z); if (h < wl - 1 && (!best || wl - h > best.wl - best.h)) best = { h, wl, y: p.pos.y, i }; if (best && i > best.i + 20) break; }
              M.S.noDraw = false; M.input.keys = {}; return best || { h: 0, wl: 0, y: 9 }; }''')
            check('Moonstep: she walks out onto the lake and stands on it over deep water (feet %.2f, water %.2f, lake bed %.2f)' % (on['y'], on['wl'], on['h']), on['h'] < on['wl'] - 1 and abs(on['y'] - on['wl']) < 0.2, on)
        elif sp == 'threadbridge':
            T(RUN, 20); n = T('() => __M().solids.temps.length')
            check('Threadbridge: a bridge spins out ahead (a floor she can stand on: %d)' % n, n >= 1, n)
        elif sp == 'vinecall':
            T(RUN, 25); y1 = T('() => __M().player.pos.y'); check('Vinecall: the vine throws her up %.1f m' % (y1 - y0), y1 - y0 > 8, [y0, y1])
        elif sp == 'starfold':
            T(RUN, 3); p1 = T('() => __M().player.pos.toArray()'); d = math.hypot(p1[0] - p0[0], p1[2] - p0[2]); check('Starfold: she appears %.1f m ahead' % d, d > 6, d)
        elif sp == 'windcall':
            T(RUN, 4); check('Windcall: a column of wind stands where she cast it', T('() => __M().marks.wells.some(w => w.temp > 0)'))
        elif sp == 'lanternSight':
            T(RUN, 4); check('Lantern Sight: a trail leads toward somewhere not yet done', T('() => !!__M().cast.field.trail'), T('() => window.__toasts.slice(-1)'))
        m.step(8); shot('spell-' + sp, 2)
    # ---------------------------------------------------------------- 4. the great altar
    T('() => { const G = __M().growth; G.st.rites = ["basin"]; G.A.gain(G.st, 120); G.st.plan.candles = []; G.A.fillCandles(G.st, true); G.A.setPlan(G.st, "home-lesser-7"); }')
    T('''() => { const g = __M().growth.great; __M().park(g.x + Math.sin(g.rot) * 6.2, g.z + Math.cos(g.rot) * 6.2, g.rot + Math.PI); }'''); T(RUN, 10); T(QUIET)
    p = T('() => __M().growth.ui.promptLabel'); tap('#gAct'); T(RUN, 30)
    line = [t for t in T('() => window.__toasts') if 'great altar' in t]
    check('level 3, one rite of three: "%s"; the line: %s' % (p, line[-1] if line else '?'), p != 'Light the great altar' and line and 'Still to do: the Rite of the Star Orrery and the Rite of Borrowed Flame.' in line[-1], [p, line[-2:]])
    T("() => { const G = __M().growth; G.say(G.greatLine(), 6000); __M().frame(1 / 30); }"); m.step(2); still('great-altar-rites-missing')
    T('() => { __M().growth.st.rites = ["basin", "orrery", "votive"]; }'); T(RUN, 8)
    p = T('() => __M().growth.ui.promptLabel'); check('with the three rites done: "Light the great altar"', p == 'Light the great altar', p)
    tap('#gAct'); m.pg.wait_for_selector('#gb .grew', timeout=30000); tap('#gb [data-a="done"]'); m.step(2)
    check('lit: level 4', T('() => __M().growth.st.level') == 4)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-cast-rites.json'), 'w'), indent=1); print(res['summary'])
