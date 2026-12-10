"""save_load.py: Home Isle step 3b: saving and loading, on the page opened as a file (file://, as Christopher opens his
download). Phone setting, a phone-shaped window, touch; every tap on the page's own controls.
  1. A fresh game: raise the first camp altar, plan the altar in Gear, set it at the camp altar (saved), kindle a shrine
     (not a saving moment), Rest at the camp altar (saved). Close the page and open it again: level, XP, the set altar,
     the plan, what is carried, the camp altar raised, the shrine kindled, and the witches back at that camp altar.
  2. The browser refuses storage: the game still plays, and says once that progress will not be kept.
Writes tests/home-isle/results-save-step3b.json and pictures in docs/home-isle/step-3b/screenshots/ (save-test-*.jpg)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3b', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
FRONT = '''([id, d]) => { const M = __M(), s = M.growth.sites.find(s => s.id === id), fx = s.x + Math.sin(s.rot) * d, fz = s.z + Math.cos(s.rot) * d; M.park(fx, fz, Math.atan2(s.x - fx, s.z - fz)); M.S.noDraw = true; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; }'''
SUM = '''() => { const G = __M().growth, s = G.summary(), p = __M().player.pos; return { level: s.level, xp: s.xp, held: s.held, set: s.set, plan: s.plan, raised: s.raised, kindled: s.kindled, saves: s.saves, loaded: s.loaded, noSave: s.noSave, at: [p.x, p.z] }; }'''
errors = []
with Isle('phone', (412, 915), extra='&fresh', touch=True, mobile=True) as m:
    T = lambda c, a=None: m.js(c, a)
    def tap(sel): m.pg.wait_for_selector(sel, state='visible', timeout=15000); m.pg.tap(sel); time.sleep(0.15)
    check('opened as a file: ' + m.pg.url.split('?')[0][-40:], m.pg.url.startswith('file://'), m.pg.url)
    T(FRONT, ['home-lesser-1', 2.0]); tap('#gAct'); T(RUN, 60)
    tap('#bGear'); m.step(1); tap('[data-gv="open"]'); time.sleep(0.8); tap('#gv [data-v="toggle"][data-id="lilacBlossom"]'); time.sleep(0.4)
    tap('#gv .top [data-v="back"]'); tap('.gr-x'); m.step(2)
    T(FRONT, ['home-lesser-1', 2.0]); tap('#gAct'); m.pg.wait_for_selector('#gb .grew', timeout=20000); tap('#gb [data-a="done"]'); m.step(2)
    a = T('() => __M().marks.altars[0]'); T('''() => { const M = __M(), a = M.marks.altars[0]; M.park(a.x + Math.sin(a.rot) * 3, a.z + Math.cos(a.rot) * 3, a.rot + Math.PI); }'''); T(RUN, 8)
    tap('#gAct'); T(RUN, 10)
    T(FRONT, ['home-lesser-1', 2.0]); p = T('() => __M().growth.ui.promptLabel'); tap('#gAct'); m.step(1)
    if T('() => __M().growth.ui.gear.isOpen()'): tap('.gr-x'); m.step(1)
    before = T(SUM)
    check('before closing: level 1, 15 XP, the altar set with the Lilac blossom, saved twice (set, then Rest: "%s")' % p, before['xp'] == 15 and before['set'] and before['saves'] >= 2 and p == 'Rest', before)
    T('''() => { const M = __M(), G = M.growth; M.park(0, 0, 0); }''')      # she walks off somewhere before closing
    stored = T("() => localStorage.getItem('altars-of-thariea.home-isle.3b').length")
    res['savedCharacters'] = stored
    # close the page and open it again (a new page in the same browser, the same file)
    url = 'file://' + PAGE + '?test&preset=phone'
    m.pg.close(); m.pg = m.b.contexts[0].new_page(); m.pg.on('pageerror', lambda e: errors.append(str(e)))
    m.pg.goto(url, timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    T(RUN, 30)
    after = T(SUM)
    res['before'], res['after'] = before, after
    check('opened again: the same level, XP, carried pieces, set altar and plan', all(after[k] == before[k] for k in ('level', 'xp', 'held', 'set', 'plan')), [before, after])
    check('the camp altar stays raised and the shrine kindled', after['raised'] == before['raised'] and after['kindled'] == before['kindled'], [after['raised'], after['kindled']])
    s1 = T("() => { const s = __M().growth.sites.find(s => s.id === 'home-lesser-1'), p = __M().player.pos; return Math.hypot(p.x - s.x, p.z - s.z); }")
    check('the witches are back at the camp altar they last used (%.1f m from it)' % s1, s1 < 6, s1)
    check('the set altar stands on it again', T('() => __M().growth.summary().shownAt') == 'home-lesser-1' or (T(RUN, 31) or T('() => __M().growth.summary().shownAt') == 'home-lesser-1'))
    T('() => { __M().S.t = 1000; }'); m.step(4); m.pg.screenshot(path=os.path.join(SHOTS, 'save-test-reopened.jpg'), type='jpeg', quality=86)
    errors += m.errors + m.requests
# stage B: rites done, the chosen spell, and a stage A save (no rites, no chooser) must still load
with Isle('phone', (412, 915), extra='', touch=True, mobile=True) as m:
    T = lambda c, a=None: m.js(c, a)
    T('''() => { const M = __M(), G = M.growth; const a = M.marks.altars.find(a => a.spot.kind === 'bell'); a.kindled = true; G.st.rites = ['bell'];
      for (const w of ['io', 'kore']) G.st.witches[w].learned.push('windcall'); M.cast.pick('windcall'); G.save('test'); }''')
    m.pg.goto('file://' + PAGE + '?test&preset=phone'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); T(RUN, 10)
    b = T("() => ({ rites: __M().growth.st.rites, spell: __M().cast.current(), list: __M().cast.list('io'), kindled: __M().marks.altars.find(a => a.spot.kind === 'bell').kindled, prompt: null })")
    check('stage B saved and opened again: the rite done, its spell, the shrine kindled, the chosen spell (%s)' % b['spell'], b['rites'] == ['bell'] and 'windcall' in b['list'] and b['spell'] == 'windcall' and b['kindled'], b)
    # a stage B save in which the Weaver's Rite had taught Threadbridge to both (as stage B did)
    T('''() => { const G = __M().growth, o = G.snapshot(); o.rules.rites = ['bell', 'loom']; for (const w of ['io', 'kore']) o.rules.witches[w].learned.push('threadbridge'); delete o.rules.held.basketOfYarn;
      localStorage.setItem('altars-of-thariea.home-isle.3b', JSON.stringify(o)); }''')
    m.pg.goto('file://' + PAGE + '?test&preset=phone'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); T(RUN, 10)
    c = T("() => ({ io: __M().growth.st.witches.io.learned.includes('threadbridge'), kore: __M().growth.st.witches.kore.learned.includes('threadbridge'), basket: __M().growth.st.held.basketOfYarn || 0, ioList: __M().cast.list('io') })")
    check('a stage B save where the Weaver\'s Rite taught Threadbridge: Io loses it, Kore keeps it, the Basket of yarn is given (%s)' % c, not c['io'] and c['kore'] and c['basket'] == 1 and 'threadbridge' not in c['ioList'], c)
    # a stage A save: as stage A wrote it (no rites, no chooser)
    T('''() => { const G = __M().growth, o = G.snapshot(); delete o.cast; delete o.castTold; delete o.rules.rites; o.rules.level = 2; o.rules.xp = 70; localStorage.setItem('altars-of-thariea.home-isle.3b', JSON.stringify(o)); }''')
    m.pg.goto('file://' + PAGE + '?test&preset=phone'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); T(RUN, 10)
    a = T("() => ({ level: __M().growth.st.level, xp: __M().growth.st.xp, rites: __M().growth.st.rites, spell: __M().cast.current() })")
    check('a stage A save loads: level 2, 70 XP, no rites, the chooser on her bolt (%s)' % a, a['level'] == 2 and a['xp'] == 70 and a['rites'] == [] and a['spell'] == 'starbolt', a)
    errors += m.errors + m.requests
# the browser refuses storage
REFUSE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage refused (test)'); } });"
with Isle('phone', (412, 915), extra='', touch=True, mobile=True, init=REFUSE) as m:
    T = lambda c, a=None: m.js(c, a)
    T("() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (msg, ms) => { window.__toasts.push(msg); t0(msg, ms); }; }")
    T(RUN, 500)
    t = T('() => window.__toasts')
    said = [x for x in t if 'progress will not be kept' in x]
    check('storage refused: the game plays (%d frames) and says once: %s' % (500, said[0] if said else '?'), len(said) == 1 and T('() => __M().S.frame') >= 500, t)
    check('and nothing breaks when it tries to save', T("() => __M().growth.save('test')") is False and T('() => __M().growth.summary().noSave') is True)
    m.step(2); m.pg.screenshot(path=os.path.join(SHOTS, 'save-test-refused.jpg'), type='jpeg', quality=86)
    errors += [e for e in m.errors if 'storage refused (test)' not in e] + m.requests
check('0 page errors and 0 requests to the internet', not errors, errors[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-save-step3b.json'), 'w'), indent=1); print(res['summary'])
