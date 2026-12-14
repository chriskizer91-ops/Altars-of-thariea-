"""lessons_home.py: Mirrormere, step 3 stage C (Dec 13): a player coming from Home Isle, and older saves. Laptop setting.
  1. A browser that holds a Home Isle save with Home Isle's lessons done (the shape Home Isle's page saves; key
     altars-of-thariea.home-isle.3b): Mirrormere opened fresh does not teach those again (walking, Jump, Dash, the two
     witches, Gear, the chooser, Moonstep's cast, ...), and still teaches Mirrormere's own ("Your altar came with you",
     first and full form, swimming, Moonstep on the lake). Two Home Isle lessons left undone there are still to teach here.
  2. The same browser, opened with ?lessons=new: taught as a brand-new player (walking first).
  3. A Home Isle save from before Home Isle had lessons: walking, Jump, Dash and the two witches counted as known.
  4. A Mirrormere save from before the lessons (stages A and B, look pass 4: no lessons in it): what it shows was done is
     not taught again; what it does not show is.
Writes tests/mirrormere/results-lessons-home.json (ALTARS_RES_TAG adds to the name)."""
import json, math, os, re, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere, PAGE
from lessons_follow import follower, RUN
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
HOME = json.load(open(os.path.join(REPO, 'game', 'home-isle', 'lessons.json')))['lessons']
HKEY, MKEY = 'altars-of-thariea.home-isle.3b', 'altars-of-thariea.mirrormere.3a'
LIB = re.search(r"LIB = r'''(.*?)'''", open(os.path.join(HERE, 'growth.py')).read(), re.S).group(1)
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got, default=str)[:500], flush=True)
# a Home Isle save as Home Isle's page writes it after leaving by the shortest way, with its lessons part (isle_lessons.js
# save(): done, met, skipped, si). Every Home Isle lesson done except two met nowhere on the shortest way: 'fell', 'weave'
LEFT = ['fell', 'weave']
done = {l['id']: 1 for l in HOME if l['id'] not in LEFT}
HSAVE = {'v': 1, 'when': 0, 'rules': {}, 'lessons': {'done': done, 'met': list(done), 'skipped': [], 'si': {}}}
SH = os.path.join('/home/claude/work/mirrormere-3c', 'home-shots'); os.makedirs(SH, exist_ok=True)
def reopen(m, extra):
    m.pg.goto('file://' + PAGE + '?test&preset=laptop' + extra, timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); m.js(LIB); m.js(RUN, 60)
LS = "() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, words: document.querySelector('#lesson p').textContent, done: { ...L.done }, met: [...L.met], log: L.log.slice(), fromHome: !!L.fromHome }; }"
with Mere('laptop', (1280, 720), extra='&fresh&lessons') as m:
    T = lambda c, a=None: m.js(c, a)
    # ---------------------------------------------------------------- 1. from Home Isle
    T("([k, v]) => { localStorage.setItem(k, JSON.stringify(v)); }", [HKEY, HSAVE])
    reopen(m, '&fresh&lessons')
    L = T(LS)
    check('1. a Home Isle save with its lessons done is found on arriving fresh (%d Home Isle lessons counted done)' % sum(1 for k in L['done'] if not k.startswith('mere:')), L['fromHome'] and all(L['done'].get(k) == 1 for k in ('move', 'jump', 'dash', 'swap', 'learning', 'chooser', 'rite:moonstep', 'great', 'take', 'wear', 'rest')), L)
    check('   the first card is Mirrormere\'s own: "%s"' % L['words'], L['cur'] == 'mere:arrive', L['cur'])
    check('   two Home Isle lessons not done there (%s) are still to teach here' % LEFT, not any(L['done'].get(k) for k in LEFT), {k: L['done'].get(k) for k in LEFT})
    res['fromHome'] = {'done': sorted(L['done'])}
    f = follower(m, {}, 'laptop', SH, check)
    m.js(LIB)
    f.run_lessons(400)
    # (she knows from Home Isle how to raise a camp altar and set a piece: the journey does it, then follows any card)
    print('  at the camp altar, the prompt:', T("() => __M().growth.ui.promptLabel"), T("() => { const s = __M().growth.sites.find(o => o.n === 1), p = __M().player.pos; return Math.hypot(s.x - p.x, s.z - p.z); }"), flush=True)
    if T("() => __M().growth.ui.promptLabel") != 'Raise the camp altar':
        c = T('() => { const s = __M().growth.sites.find(o => o.n === 1); return [s.x + Math.sin(s.rot) * 2.2, s.z + Math.cos(s.rot) * 2.2, s.x, s.z]; }')
        f.approach(c[0], c[1], 0.6); T('(c) => __G.face(c[2], c[3])', c); f.frames(8)
    if T("() => __M().growth.ui.promptLabel") == 'Raise the camp altar': f.key('KeyE'); f.frames(40)
    print('  after raising:', T("() => __M().growth.ui.promptLabel"), flush=True)
    f.key('KeyG'); time.sleep(0.3); f.press_sel('#gearView .gr-alt'); time.sleep(0.6)
    lp = T('() => { const G = __M().growth, s = G.st; return s.plan.pieces.find(id => G.A.pieceLearned(s, id)) || s.plan.pieces[0]; }')
    f.press_sel('#gv [data-v="toggle"][data-id="%s"]' % lp); f.press_sel('#gv [data-v="toggle"][data-id="pearls"]'); f.press_sel('#gv .top [data-v="back"]'); f.press_sel('.gr-x'); f.frames(6)
    if T("() => __M().growth.ui.promptLabel") == 'Set my altar': f.key('KeyE'); m.pg.wait_for_selector('#gb .grew', timeout=30000); time.sleep(0.3); f.press_sel('#gb [data-a="done"]'); f.frames(4)
    f.run_lessons(200)
    L = T(LS); s = T('() => __G.state()')
    shows = sorted({l['id'] for l in L['log'] if l['what'] == 'show'})
    steps = [(l['id'], l['step']) for l in L['log'] if l['what'] == 'show' and l['id'] == 'mere:arrive']
    check('   following the cards from there: the Pearls set (%s); shown: %s' % (s['set'] and s['set']['at'], shows), s['set'] and 'pearls' in s['set']['pieces'] and set(shows) <= {'mere:arrive', 'mere:fullForm'} and 'mere:fullForm' in shows, shows)
    check('   "Your altar came with you" showed only its Mirrormere step (walk to the camp altar near the landing); raising and setting are Home Isle\'s, known: %s' % steps, steps == [('mere:arrive', 0)], steps)
    # out to the water: swimming (Mirrormere's own) is taught; Moonstep's cast (Home Isle's) is not; Moonstep on the lake is
    e = T('''() => { const M = __M(), W = M.world, s = W.SPAWN, I = M.marks.P.island, L = Math.hypot(I.x - s.x, I.z - s.z);
      for (let t = 0; t < L; t += 0.5) { const x = s.x + (I.x - s.x) * t / L, z = s.z + (I.z - s.z) * t / L; if (W.h(x, z) < W.wlAt(x, z) - 0.9) return [s.x + (I.x - s.x) * (t - 3) / L, s.z + (I.z - s.z) * (t - 3) / L, I.x, I.z]; } }''')
    T('() => { const M = __M(), s = M.world.SPAWN; M.park(s.x, s.z, s.yaw); }'); T(RUN, 6)
    f.walk(e[0], e[1], "to the water's edge", 200, stop=False, within=1.5); f.run_lessons()
    T("() => { const C = __M().cast; C.pick('moonstep'); }"); f.key('KeyF')
    f.walk(e[2], e[3], 'out onto the water toward the island', 8, stop=False); f.run_lessons()
    f.walk(e[2], e[3], 'on toward the island', 60); f.run_lessons()
    f.walk(e[2], e[3], 'on toward the island', 60); f.run_lessons()
    f.walk(e[0], e[1], 'back out across the water toward the landing (Moonstep has run out: swimming)', 25, stop=True); f.run_lessons()
    L = T(LS); shows = sorted({l['id'] for l in L['log'] if l['what'] == 'show'})
    check('   at the water: "Moonstep on the lake" shown (Mirrormere\'s own), and Home Isle\'s Moonstep lesson not shown again: %s' % shows, 'mere:moonstep' in shows and 'rite:moonstep' not in shows, shows)
    check('   in deep water: "Swimming" shown (Mirrormere\'s own): %s' % ('mere:swim' in shows), 'mere:swim' in shows, shows)
    # ---------------------------------------------------------------- 2. ?lessons=new
    reopen(m, '&fresh&lessons=new')
    L = T(LS)
    check('2. the same browser with ?lessons=new: taught as a brand-new player (first card: %s, "%s")' % (L['cur'], L['words']), L['cur'] == 'move' and not L['fromHome'], L)
    # ---------------------------------------------------------------- 3. a Home Isle save from before its lessons
    T("([k, v]) => { localStorage.setItem(k, JSON.stringify(v)); }", [HKEY, {'v': 1, 'when': 0, 'rules': {}}])
    reopen(m, '&fresh&lessons')
    L = T(LS)
    check('3. a Home Isle save from before its lessons: walking, Jump, Dash and the two witches counted known (%s); first card: %s' % (sorted(L['done']), L['cur']), all(L['done'].get(k) for k in ('move', 'jump', 'dash', 'swap')) and L['cur'] == 'mere:arrive' and not L['done'].get('chooser'), L)
    # ---------------------------------------------------------------- 4. a Mirrormere save from before the lessons
    T("(k) => localStorage.removeItem(k)", HKEY)
    reopen(m, '&fresh')      # (lessons off, as stage B's page had none)
    T('''() => { const M = __M(), G = M.growth, s = G.sites.find(o => o.n === 1); s.raised = true; s.model.raise(1); for (const f of s.waiting) { G.taken.add(f); G.give(f); }
      const st = G.st, lp = st.plan.pieces.find(id => G.A.pieceLearned(st, id)); st.plan.pieces = st.plan.pieces.filter(id => id !== lp).concat(['pearls']); G.A.setPlan(st, s.id);
      M.cast.told['io:moonstep'] = 1; M.cast.told['io:crescentBlades:full'] = 1; G.told.island = 1; G.save('test'); }''')
    T("(k) => { const o = JSON.parse(localStorage.getItem(k)); delete o.lessons; localStorage.setItem(k, JSON.stringify(o)); }", MKEY)
    reopen(m, '&lessons')
    L = T(LS)
    old = [l for l in L['log'] if l['what'] == 'old save']
    d = L['done']
    check('4. a Mirrormere save from before the lessons (camp altar 1 raised, the Pearls set, Moonstep cast, out on the lake): counted done: %s' % sorted(d),
          all(d.get(k) for k in ('move', 'jump', 'dash', 'swap', 'mere:arrive', 'learning', 'chooser', 'mere:fullForm', 'rite:moonstep', 'mere:moonstep', 'mere:swim')) and not any(d.get(k) for k in ('mere:stones', 'mere:reedbreath', 'mere:dive', 'great', 'take', 'mere:village')), [old, d])
    check('   and nothing is shown at once that the save says was done (now: %s)' % L['cur'], L['cur'] not in ('move', 'jump', 'dash', 'swap', 'mere:arrive', 'learning', 'chooser'), L['cur'])
    res['errors'] = m.errors[:10]; res['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests from the page to the internet', not m.requests, m.requests[:3])
res['passed'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-lessons-home%s.json' % os.environ.get('ALTARS_RES_TAG', '')), 'w'), indent=1, default=str)
print('passed', res['passed'], 'of', res['of'])
