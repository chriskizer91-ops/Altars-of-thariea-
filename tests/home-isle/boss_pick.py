"""boss_pick.py: Home Isle (Dec 11): how hard the gate boss is, picked by the player (Christopher, Dec 11). By touch on the
Phone setting (412 x 915), and by keys on the laptop:
  1. the first gate boss: as the Blight Wraith rises, the card "How hard?" with four buttons, all open, Medium marked;
     the first time, a lesson card says the choice can go down later but not back up; text 13 px or more
  2. Medium tapped: the fight is on Medium; won, the setting is saved, survives a reload, and Gear shows it
  3. an earlier gate boss beaten on Easy (pretended: ?bossBeaten=easy): only Easy open; the others dimmed with why, and
     tapping one does nothing
  4. after a loss she picks again when she comes back
  5. on the laptop, keys 1 to 4 pick
Writes results-boss-pick.json and docs/home-isle/step-4/screenshots/boss-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.abspath(os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)
CARD = """() => { const e = document.getElementById('bossPick'); if (!e || e.classList.contains('gone')) return null; const r = e.getBoundingClientRect();
  return { rect: [r.top, r.bottom], buttons: [...e.querySelectorAll('button')].map(b => ({ id: b.dataset.b, dim: b.disabled, def: b.classList.contains('def'), text: b.innerText.replace(/\\s+/g, ' '), small: parseFloat(getComputedStyle(b.querySelector('small')).fontSize) })),
    lesson: (() => { const l = document.getElementById('lesson'); return l && !l.classList.contains('gone') ? { text: l.innerText.replace(/\\s+/g, ' '), rect: [l.getBoundingClientRect().top, l.getBoundingClientRect().bottom] } : null; })() }; }"""
def rise(T, m):
    T("() => { const M = __M(), w = M.fight().wraith; w.state = 'dormant'; w.beaten = false; for (const x of [M.player, M.ally]) { x.light = 100; x.faint = 0; } M.park(w.x + 36, w.z, -Math.PI / 2); }")
    for k in range(40):
        T(RUN, 10)
        if T(CARD): return True
    return False
def tap(m, T, sel):
    c = T("(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", sel)
    if c: m.pg.touchscreen.tap(*c)
    return c
def win(T):
    T("() => { const F = __M().fight(), u = F.foes[0]; u.threadsLeft = 1; u.hp = 0.01; u.frayed = true; F.hurtFoe(u, 1, F.heroes[0].w, 'blade'); F.check(); }")
    for k in range(40):
        T(RUN, 10); time.sleep(0.05)
        if not T("() => __M().fight().open"): break
    time.sleep(0.6); T(RUN, 10)
# ---------------------------------------------------------------- 1, 2, 4: a game that saves, the first gate boss
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&lessons&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    ids = json.load(open(os.path.join(HERE, '..', '..', 'game', 'home-isle', 'lessons.json')))['lessons']
    T("(ids) => { const L = __M().lessons; for (const id of ids) if (id !== 'bossPick') L.done[id] = 's'; L.cur = null; L.queue = []; }", [l['id'] for l in ids])      # (the other lessons are not this test's)
    shown = rise(T, m); T(RUN, 20); time.sleep(0.3)
    c = T(CARD); m.pg.screenshot(path=os.path.join(SH, 'boss-picker-first.jpg'), type='jpeg', quality=86)
    res['first'] = c
    check('the first gate boss: as it rises, "How hard?" with four buttons, all open, Medium marked: %s' % [(b['id'], 'dim' if b['dim'] else 'open', 'marked' if b['def'] else '') for b in (c or {}).get('buttons', [])],
          shown and c and [b['id'] for b in c['buttons']] == ['easy', 'medium', 'hard', 'crazy'] and not any(b['dim'] for b in c['buttons']) and [b['id'] for b in c['buttons'] if b['def']] == ['medium'], c)
    check('each with one plain line, text at least 13 px (%s px)' % sorted(set(b['small'] for b in c['buttons'])), c and all(b['small'] >= 13 and len(b['text']) > 10 for b in c['buttons']), c)
    les = c and c['lesson']
    check('the first time, a lesson card: "%s"; it does not lie over the picker' % (les and les['text'][:140]), les and 'never harder' in les['text'] and (les['rect'][1] <= c['rect'][0] or les['rect'][0] >= c['rect'][1]), les)
    check('no fight opens until she picks (%s)' % T("() => __M().fight().open"), not T("() => __M().fight().open"))
    if les: tap(m, T, '#lesson .lok'); T(RUN, 3)
    tap(m, T, '#bossPick button[data-b="medium"]'); time.sleep(0.4); T(RUN, 10); time.sleep(0.4); T(RUN, 10)
    st = T("() => { const F = __M().fight(); return { open: F.open, setting: F.setting, hit: F.core && F.core.boss && F.core.boss.hit }; }")
    check('Medium tapped: the fight opens on Medium (its blow %s)' % st['hit'], st['open'] and st['setting'] == 'medium', st)
    m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-fight-medium.jpg'), type='jpeg', quality=86)
    # 4. a loss, then back: she picks again
    T("() => { const F = __M().fight(); F.heroes.forEach(h => { h.w.light = 1; h.gauge = -99; }); F.foes[0].gauge = 1; }")
    for k in range(40):
        T(RUN, 20)
        if not T("() => __M().fight().open"): break
    time.sleep(0.8); T(RUN, 20)
    lost = T("() => __M().fight().result")
    T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 75, w.z, -Math.PI / 2); }"); T(RUN, 30)
    again = rise(T, m); c2 = T(CARD)
    check('lost (%s); back again it rises and she picks again, all four still open (the first gate boss): %s' % (lost, [b['id'] for b in (c2 or {}).get('buttons', []) if not b['dim']]), lost == 'lost' and again and c2 and not any(b['dim'] for b in c2['buttons']), c2)
    tap(m, T, '#bossPick button[data-b="medium"]'); time.sleep(0.4); T(RUN, 10); time.sleep(0.4); T(RUN, 10)
    win(T)
    saved = T("() => (JSON.parse(localStorage.getItem('altars-of-thariea.home-isle.3b') || '{}')).bosses")
    check('won on Medium: saved as %s' % saved, saved == {'wraith': 'medium'}, saved)
    m.pg.goto('file://' + PAGE + '?test&preset=phone&fights', timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    T(RUN, 5)
    tap(m, T, '#bGear'); time.sleep(0.6); T(RUN, 2)
    gl = T("() => { const e = document.querySelector('#gearView .gr-boss'); return e ? [e.innerText, parseFloat(getComputedStyle(e).fontSize)] : null; }")
    m.pg.screenshot(path=os.path.join(SH, 'boss-gear-line.jpg'), type='jpeg', quality=86)
    check('opened again: Gear shows, quietly, "%s" (%s px)' % (gl and gl[0], gl and gl[1]), gl and 'Blight Wraith: beaten on Medium' in gl[0] and gl[1] >= 13, gl)
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
# ---------------------------------------------------------------- 3: an earlier boss beaten on Easy
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3&bossBeaten=easy') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    rise(T, m); T(RUN, 10); time.sleep(0.3)
    c = T(CARD); m.pg.screenshot(path=os.path.join(SH, 'boss-picker-dimmed.jpg'), type='jpeg', quality=86)
    res['dimmed'] = c
    why = [b['text'] for b in (c or {}).get('buttons', []) if b['dim']]
    check('an earlier gate boss beaten on Easy: only Easy open; the others dimmed, each saying why ("%s")' % (why[0] if why else ''), c and [b['id'] for b in c['buttons'] if not b['dim']] == ['easy'] and len(why) == 3 and all('from then on, Easy only.' in w for w in why), c)
    tap(m, T, '#bossPick button[data-b="hard"]'); T(RUN, 10); time.sleep(0.3)
    check('tapping dimmed Hard does nothing (the card stays, no fight)', T(CARD) and not T("() => __M().fight().open"))
    tap(m, T, '#bossPick button[data-b="easy"]'); time.sleep(0.4); T(RUN, 10); time.sleep(0.4); T(RUN, 10)
    st = T("() => { const F = __M().fight(); return { open: F.open, setting: F.setting }; }")
    check('Easy tapped: the fight opens on Easy', st['open'] and st['setting'] == 'easy', st)
    m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-fight-easy.jpg'), type='jpeg', quality=86)
    res['errors'] += [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] += len(m.requests)
# ---------------------------------------------------------------- 5: the laptop, keys
with Isle('laptop', (960, 540), extra='&fights&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    rise(T, m); c = T(CARD)
    keys = [b['text'][-1] for b in (c or {}).get('buttons', [])] if c else []
    m.pg.keyboard.press('3'); time.sleep(0.4); T(RUN, 10); time.sleep(0.4); T(RUN, 10)
    st = T("() => { const F = __M().fight(); return { open: F.open, setting: F.setting }; }")
    check('laptop: the same card, keys shown (%s); key 3 picks Hard' % ([b['text'][:14] for b in c['buttons']] if c else None), c and st['open'] and st['setting'] == 'hard', st)
    m.step(2); m.pg.screenshot(path=os.path.join(SH, 'boss-fight-hard-laptop.jpg'), type='jpeg', quality=86)
    res['errors'] += [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] += len(m.requests)
check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-boss-pick.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
