"""boss_lessons.py: Home Isle (Dec 11, the coordinator's check): a lesson from the world must not sit over the gate boss's
picker or its fight. A fresh game with the lessons on (Phone, 412 x 915, animals and fights on, level 3): the first
lesson ("Walking and looking") is still up when Io is put 55 m from the Blight Wraith and walks in. As it rises and the
picker opens, and through the fight, that card and its ring must be away (only the picker's and the fight's own lessons
may show); when the fight ends, the world lesson comes back. Writes results-boss-lessons.json and pictures
docs/home-isle/step-4/screenshots/boss-lessons-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.abspath(os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
res = {'checks': [], 'seen': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)
LOOK = """() => { const M = __M(), L = M.lessons, F = M.fight(), vis = id => { const e = document.getElementById(id); return !!e && !e.classList.contains('gone'); };
  return { cur: L.cur && L.cur.id, staged: !!(L.cur && L.cur.staged), card: vis('lesson'), ring: vis('lring'), words: vis('lesson') ? document.querySelector('#lesson p').textContent : null, picker: vis('bossPick'), open: F.open }; }"""
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&creatures&level=3&lessons&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 60)
    first = T(LOOK)
    check('the first world lesson is up: %s, "%s"' % (first['cur'], first['words']), first['card'] and not first['staged'], first)
    T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 55, w.z, -Math.PI / 2); M.input.keys = { KeyW: true }; }")
    bad = []; sawPicker = None
    for k in range(400):
        T(RUN, 3); s = T(LOOK)
        if s['picker'] or s['open']:
            res['seen'].append(s)
            if s['card'] and not s['staged']: bad.append(s)
            if s['ring'] and not s['staged']: bad.append(s)
            if s['picker'] and sawPicker is None:
                sawPicker = s; T("() => { __M().input.keys = {}; }"); T(RUN, 10); time.sleep(0.2); m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-lessons-picker.jpg'), type='jpeg', quality=86)
                s2 = T(LOOK); res['seen'].append(s2); res['atPicker'] = s2
                if s2['card'] and not s2['staged']: bad.append(s2)
                if T("() => !document.getElementById('lesson').classList.contains('gone') && __M().lessons.cur && __M().lessons.cur.id === 'bossPick'"):
                    c = T("() => { const r = document.querySelector('#lesson .lok').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }"); m.pg.touchscreen.tap(*c); T(RUN, 3)
                c = T("() => { const r = document.querySelector('#bossPick button[data-b=\"medium\"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }"); m.pg.touchscreen.tap(*c)
                time.sleep(0.5); T(RUN, 10); time.sleep(0.5)
            if s['open'] and k > 0 and len([x for x in res['seen'] if x['open']]) == 20:
                m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-lessons-fight.jpg'), type='jpeg', quality=86)
            if s['open'] and len([x for x in res['seen'] if x['open']]) > 60: break
    T("() => { __M().input.keys = {}; }")
    check('as the wraith rose the picker opened (%s), with the world lesson put away: no world card or ring over the picker or the fight in %d looks' % (bool(sawPicker), len(res['seen'])), sawPicker and not bad, bad[:3])
    shown = sorted(set(x['cur'] for x in res['seen'] if x['card']))
    check('the only lessons shown while it was open: %s (the picker\'s and the fight\'s own); at the picker: %s' % (shown, res.get('atPicker', {}).get('cur')), all(c in ('bossPick', 'wraith', 'fight') for c in shown) and res.get('atPicker', {}).get('cur') == 'bossPick', shown)
    T("() => { const F = __M().fight(), u = F.foes[0]; u.threadsLeft = 1; u.hp = 0.01; u.frayed = true; F.hurtFoe(u, 1, F.heroes[0].w, 'blade'); F.check(); }")
    for k in range(40):
        T(RUN, 10); time.sleep(0.05)
        if not T("() => __M().fight().open"): break
    time.sleep(0.6); T(RUN, 30)
    after = T(LOOK); m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-lessons-after.jpg'), type='jpeg', quality=86)
    check('when the fight ended, the world lesson came back: %s, "%s"' % (after['cur'], after['words']), after['card'] and after['cur'] == first['cur'], after)
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
    check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-boss-lessons.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
