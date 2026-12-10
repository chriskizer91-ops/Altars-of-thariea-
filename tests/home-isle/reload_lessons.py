"""reload_lessons.py: Home Isle, step 3e: the lessons and saving, on the Phone setting.
  1. a lesson done is not shown again after the page is opened again; Gear's How to play still lists it
  2. a save from before the lessons (stage A, stage B, step 3d: the same save with no lessons in it) opens without
     teaching again what the save shows was done; what was not done is still taught
Writes tests/home-isle/results-reload-lessons.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
HERE = os.path.dirname(os.path.abspath(__file__))
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
KEY = 'altars-of-thariea.home-isle.3b'
def reopen(m, extra):
    m.pg.goto('file://' + PAGE + '?test&preset=phone' + extra, timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    m.js(RUN, 60)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 60)
    check('fresh: the first lesson shows ("%s")' % T("() => document.querySelector('#lesson p').textContent"), T("() => __M().lessons.cur && __M().lessons.cur.id") == 'move')
    # walk and look (as the card says): the 'move' lesson done, saved
    T("() => { const M = __M(); M.input.keys = { KeyW: true }; }"); T(RUN, 30); T("() => { const M = __M(); M.input.keys = {}; M.S.camYaw += 1.2; }"); T(RUN, 10)
    done = T("() => __M().lessons.done"); check('walking and looking: the first lesson done (%s), the next one showing ("%s")' % (list(done), T("() => document.querySelector('#lesson p').textContent")), done.get('move') == 1, done)
    saved = T("(k) => JSON.parse(localStorage.getItem(k) || 'null')", KEY)
    check('the save holds the lessons: %s' % (saved and saved.get('lessons')), bool(saved and saved.get('lessons') and saved['lessons']['done'].get('move')), saved and saved.get('lessons'))
    reopen(m, '&lessons')
    L = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, done: L.done, met: L.met }; }")
    check('opened again: walking and looking not shown again (now showing: %s)' % L['cur'], L['cur'] != 'move' and L['done'].get('move') == 1, L)
    T("() => __M().growth.openGear()"); T(RUN, 2)
    how = T("() => [...document.querySelectorAll('#howList [data-how]')].map(b => b.dataset.how)")
    check('How to play lists it: %s' % how, 'move' in how, how)
    # ---------------------------------------------------------------- saves from before the lessons
    def old_save(name, js):
        reopen(m, '&lessons&fresh'); T("() => { const L = __M().lessons; L.on = false; }")
        T(js); T(RUN, 3); T("() => __M().growth.save('test')")
        T("(k) => { const o = JSON.parse(localStorage.getItem(k)); delete o.lessons; localStorage.setItem(k, JSON.stringify(o)); }", KEY)
        reopen(m, '&lessons')
        L = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, done: Object.keys(L.done), q: L.queue, log: L.log.filter(l => l.what === 'old save') }; }")
        res[name] = L; return L
    SITE = "const G = M.growth, s = G.sites[0]; s.raised = true; s.model.raise(1); for (const f of s.waiting) { G.taken.add(f); G.give(f); } G.st.plan.pieces = Object.keys(G.st.held).filter(id => G.st.held[id] > 0 && !G.A.isCandle(id)).slice(0, 3); G.A.setPlan(G.st, s.id);"
    A = old_save('stageA', "() => { const M = __M(); " + SITE + " const a = M.marks.altars.find(a => !M.growth.riteOf(a)); a.kindled = true; }")
    check('a stage A save (altar set, a shrine kindled; nothing cast): opens on %s; counted done: %s' % (A['cur'], A['done']), all(x in A['done'] for x in ('move', 'jump', 'dash', 'swap', 'altar', 'learning', 'shrine', 'take')) and 'chooser' not in A['done'] and 'basket' not in A['done'], A)
    B = old_save('stageB', "() => { const M = __M(); " + SITE + " G.st.rites = ['votive', 'loom']; G.st.held.basketOfYarn = 1; for (const w of ['io', 'kore']) G.st.witches[w].learned.push('lanternSight'); M.cast.told['io:starbolt'] = 1; M.cast.told['io:lanternSight'] = 1; for (const a of M.marks.altars) if (['votive', 'loom'].includes(a.spot.kind)) a.kindled = true; }")
    check('a stage B save (two rites, Starbolt and Lantern Sight cast, the basket held but not set): counted done: %s; still to teach includes the basket' % B['done'], all(x in B['done'] for x in ('chooser', 'castShrine', 'rite', 'rite:lanternSight')) and 'basket' not in B['done'] and 'climb' not in B['done'], B)
    D = old_save('step3d', "() => { const M = __M(); " + SITE + " G.st.rites = ['loom']; G.st.held.basketOfYarn = 1; G.st.plan.pieces = ['basketOfYarn']; G.A.setPlan(G.st, G.sites[0].id); M.cast.told['kore:threadbridge'] = 1; M.cast.told['io:starbolt'] = 1; }")
    check('a step 3d save (the basket set, Kore has cast her bridge; the island not reached): counted done: %s; the climb and the island still to teach' % D['done'], 'basket' in D['done'] and 'climb' not in D['done'] and 'island' not in D['done'], D)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-reload-lessons.json'), 'w'), indent=1); print(res['summary'])
