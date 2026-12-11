"""growth.py: Home Isle step 3b (stage A), checked on the page: the whole way from the first camp altar to leaving Home
Isle, by hand, the way a player would, with every tap made on the page's own buttons (the prompt, Gear, Your altar, the
piece rows, Done, Back to the island). The game's clock is stepped by hand (1/30 s a step). The witches are moved from
place to place by the test (a walk across the island takes minutes here), except the last walk out over the edge.
  python3 -I tests/home-isle/growth.py phone     (a phone-shaped window, 412 x 915, touch, with pictures)
  python3 -I tests/home-isle/growth.py laptop    (960 x 540, mouse, the same walk)
Writes tests/home-isle/results-growth-<setting>-step3b.json and pictures in docs/home-isle/step-3b/screenshots/.
Every check is listed with what it found. 0 page errors and 0 requests to the internet are checks too."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
# (Dec 11: the bars grew from Eleven Altars' 60 and 120 to this game's own, read from levels.json; the walk below was
# written to 60 and 120 with only shrines, rites and landmarks. The XP the bars grew by is what the animals and the snarl
# fights now give on the way: it is added at two points as one plain amount (as the test panel's "+XP" does), so the walk's
# level 2 and level 3 still come on the same deeds as before.)
_B = json.load(open(os.path.join(HERE, '..', '..', 'game', 'shared', 'rules', 'levels.json')))['bars']
B2, B3 = _B['2'], _B['3']; TOP = B2 + B3; X2 = B2 - 70; X3 = B3 - 120
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3b', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
SET = sys.argv[1] if len(sys.argv) > 1 else 'phone'
PHONE = SET == 'phone'
LIB = r'''
window.__T3 = {
  front(x, z, rot, d, n = 8) { const M = __M(), fx = x + Math.sin(rot) * d, fz = z + Math.cos(rot) * d; M.park(fx, fz, Math.atan2(x - fx, z - fz));
    const a = M.ally, yaw = M.player.yaw; a.pos.set(fx + Math.cos(yaw) * 1.6, 0, fz - Math.sin(yaw) * 1.6); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; a.soar = false; M.S.snap = true; this.run(n); },
  put(x, y, z, yaw = 0, n = 8) { const M = __M(), p = M.player; p.pos.set(x, y, z); p.vy = 0; p.ground = true; p.soar = false; p.flyV = null; p.yaw = yaw; M.S.camYaw = yaw;
    const a = M.ally; a.pos.set(x - 1.5, y, z - 1.5); a.ground = true; a.soar = false; M.S.snap = true; this.run(n); },
  quiet() { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; },
  run(n) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; },
  site: id => __M().growth.sites.find(s => s.id === id),
  altar: name => __M().marks.altars.find(a => a.name === name),
  place: name => __M().growth.places.find(p => p.name === name),
  state() { const G = __M().growth; return { prompt: G.ui.promptLabel, gearMark: document.getElementById('bGear').classList.contains('ready'), ...G.summary() }; },
};'''
# every toast the page shows, in order
TOASTS = '''() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (m, ms) => { window.__toasts.push(m); t0(m, ms); }; }'''

res = {'setting': SET, 'checks': [], 'trail': [], 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)

with Isle(SET, (412, 915) if PHONE else (960, 540), touch=PHONE, mobile=PHONE, extra='&fresh') as m:
    res['load'] = round(m.load, 1)
    m.js(LIB); m.js(TOASTS)
    T = lambda code, *a: m.js(code, (a[0] if len(a) == 1 else list(a)) if a else None)
    n = [0]
    def shot(name, settle=4):
        n[0] += 1; f = '%s-%02d-%s.jpg' % (SET, n[0], name); m.shot(os.path.join(SHOTS, f), settle); res['shots'].append(f); return f
    def still(name):          # a picture of a screen over the paused game (nothing stepped)
        n[0] += 1; f = '%s-%02d-%s.jpg' % (SET, n[0], name); m.pg.screenshot(path=os.path.join(SHOTS, f), type='jpeg', quality=88); res['shots'].append(f); return f
    def tap(sel):
        m.pg.wait_for_selector(sel, state='visible', timeout=15000)
        if PHONE: m.pg.tap(sel)
        else: m.pg.click(sel)
        time.sleep(0.15)
    def S(): return T('() => __T3.state()')
    def prompt(): return T('() => __M().growth.ui.promptLabel')
    def toasts(): return T('() => window.__toasts.slice()')
    def log(did):
        s = S(); res['trail'].append({'did': did, 'xp': s['xp'], 'level': s['level'], 'played': round(s['played'], 1), 'set': s['set'], 'plan': s['plan'],
                                      'learned': s['learned'], 'teaching': {w: [[x['name'], x['have'], x['need'], x['from']] for x in s['teaching'][w]] for w in ('io', 'kore')}})
    def act(expect):
        p = prompt(); ok = p == expect
        if ok: tap('#gAct')
        T('() => __T3.run(4)'); log(expect)
        return ok
    def front_altar(name, d=None):
        T('''([nm, d]) => { const a = __T3.altar(nm); __T3.front(a.x, a.z, a.rot, d || Math.min(4.2, a.r + 0.6)); }''', name, d)
    def front_site(sid, d=2.0):
        T('''([id, d]) => { const s = __T3.site(id); __T3.front(s.x, s.z, s.rot, d); }''', sid, d)
    def near_place(name):
        T('''(nm) => { const p = __T3.place(nm), M = __M(); const a = 0.7, x = p.x + Math.cos(a) * (p.r - 4), z = p.z + Math.sin(a) * (p.r - 4); M.park(x, z, Math.atan2(p.x - x, p.z - z)); __T3.run(8); }''', name)
    def done_card(timeout=20000):
        m.pg.wait_for_selector('#gb .grew', timeout=timeout); time.sleep(0.2)
    def open_altar_view():
        tap('#bGear'); m.step(1); tap('[data-gv="open"]'); time.sleep(1.0)
    def close_view_and_gear():
        tap('#gv .top [data-v="back"]'); time.sleep(0.3); tap('.gr-x'); m.step(2)
    shrines = T("() => __M().marks.altars.filter(a => !__M().growth.riteOf(a)).map(a => a.name)")      # stage B: the five shrines with no rite (the six rites: cast_rites.py)

    # ---------------------------------------------------------------- the start, the opening tip
    s0 = S()
    check('starts at level 1 with 0 XP, no altar set, the plan holding level 1\'s one candle', s0['level'] == 1 and s0['xp'] == 0 and s0['set'] is None and len(s0['plan']['candles']) == 1, [s0['level'], s0['xp'], s0['plan']])
    T('() => __T3.run(150)')
    tip = [t for t in toasts() if 'Build your altar' in t]
    check('the opening tip, once: ' + (tip[0] if tip else '?'), len(tip) == 1, toasts())
    shot('opening-tip', 2)
    check('the Gear button carries the small mark (the altar is not set)', S()['gearMark'])
    # the north-east edge before the wind eases (for the before/after pictures)
    edge = S()['edge']
    # out on the water off the north-east shore, 30 m inside the wall, looking back at the shore
    T('''(e) => { const M = __M(), k = (e.r - 30) / e.r, x = e.x * k, z = e.z * k; __T3.put(x, Math.max(M.world.h(x, z), M.world.wlAt(x, z)), z, Math.atan2(-e.x, -e.z)); M.S.camPitch = 0.12; M.S.camDist = 7; }''', edge); T('() => __T3.quiet()')
    WIND = '''(e) => { const M = __M(), k = (e.r - 30) / e.r; return M.world.windAt(e.x * k, e.z * k).s; }'''
    wind_before = T(WIND, edge)
    T('() => { __M().S.t = 1000; __M().S.windTold = true; }'); m.step(20); shot('wind-before', 4)

    # ---------------------------------------------------------------- the first camp altar: raise it, the piece on it
    front_site('home-lesser-1'); T('() => __T3.quiet()')
    check('at the first camp altar the prompt says "Raise the camp altar"', prompt() == 'Raise the camp altar', prompt())
    act('Raise the camp altar'); T('() => __T3.run(200)')
    s = S(); check('raising it gives the Lilac blossom waiting on it', s['held'].get('lilacBlossom') == 1, s['held'])
    check('and says once that the altar is not built yet, with what to tap', any('not built yet' in t for t in toasts()), toasts()[-3:])
    check('then the prompt says "Set my altar"', prompt() == 'Set my altar', prompt())
    T('() => __T3.quiet()'); shot('camp-altar-raised', 3)

    # ---------------------------------------------------------------- planned in the menu
    open_altar_view()
    still('altar-view-empty')
    tap('#gv [data-v="toggle"][data-id="lilacBlossom"]'); time.sleep(0.8)
    s = S(); check('in the altar view (Gear, Your altar), tapping the Lilac blossom puts it in the plan', s['plan']['pieces'] == ['lilacBlossom'], s['plan'])
    line = T("() => document.querySelector('#gv .st').innerText")
    check('the view says: ' + line, line.startswith('Not set yet. Set it at a camp altar.'), line)
    still('altar-view-planned')
    close_view_and_gear()
    gl = T("() => { __M().growth.openGear(); return document.querySelector('.gr-alt').innerText; }")
    check('the Gear screen\'s altar button says it is not set yet: ' + gl.replace('\n', ' '), 'Not set yet. Set it at a camp altar.' in gl, gl)
    still('gear-not-set-yet'); tap('.gr-x'); m.step(2)

    # ---------------------------------------------------------------- set at camp
    front_site('home-lesser-1'); T('() => __T3.quiet()')
    check('at the camp altar the prompt says "Set my altar"', prompt() == 'Set my altar', prompt())
    tap('#gAct'); time.sleep(0.9); shot('setting', 1)
    done_card(); still('set-card')
    tap('#gb [data-a="done"]'); m.step(3); log('set: lilac blossom')
    s = S()
    check('set: the altar stands with the Lilac blossom and 1 candle', bool(s['set']) and s['set']['pieces'] == ['lilacBlossom', 'candle@0'] and not s['differs'], s['set'])
    check('flames 4 + 2 (one candle) = 6 for both', s['stats']['io']['flames'] == 6 and s['stats']['kore']['flames'] == 6, [s['stats']['io']['flames'], s['stats']['kore']['flames']])
    check('the Gear mark is gone once it is set', not s['gearMark'])
    check('saved when the altar was set', s['saves'] >= 1, s['saves'])
    tap('#bGear'); m.step(1)
    lrn = T("() => [...document.querySelectorAll('#gearView .gr-bar')].map(e => e.innerText.replace(/\\n/g, ' '))")
    check('Io\'s learning list shows Lunar Mend "from the altar": ' + '; '.join(lrn), any('Lunar Mend' in x and 'from the altar' in x for x in lrn), lrn)
    m.js("() => document.querySelector('#gearView .gr-bar').scrollIntoView({ block: 'center' })"); still('gear-learning-from-the-altar')
    av = T("() => __M().growth.R.available(__M().growth.st, 'io')")
    check('the spell counts as hers at once (Lunar Mend is among what Io can use now)', 'lunarMend' in av, av)
    tap('.gr-x'); m.step(2)
    T('() => __M().S.t = 1000'); T('() => __T3.quiet()')
    T('''(id) => { const s = __T3.site(id), M = __M(), c = Math.cos(s.rot), n = Math.sin(s.rot), y = s.y + s.model.top.y; M.S.freeCam = { pos: [s.x + n * 3.6 + c * 1.4, y + 0.9, s.z + c * 3.6 - n * 1.4], look: [s.x, y - 0.45, s.z] }; }''', 'home-lesser-1')
    T('() => { __M().S.hideWitches = true; }'); shot('camp-altar-set-few-metres', 6); T('() => { __M().S.hideWitches = false; }'); m.nofree()
    T('''() => { const s = __T3.site('home-lesser-1'), M = __M(), c = Math.cos(s.rot), n = Math.sin(s.rot), sp = M.growth.candleSpots(s)[0];
      const wx = s.x + sp.x * c + sp.z * n, wz = s.z - sp.x * n + sp.z * c, wy = s.y + sp.y; M.S.freeCam = { pos: [wx + n * 1.0 + c * 0.35, wy + 0.75, wz + c * 1.0 - n * 0.35], look: [wx, wy + 0.32, wz] }; }''')
    shot('candle-close-dusk', 6); m.nofree()

    # ---------------------------------------------------------------- XP until Lunar Mend is hers for good
    t_before = len(toasts())
    for nm in ('Thimble Cottage', 'Wellstair'):
        near_place(nm); T('() => __T3.run(70)'); log('found ' + nm)
    s = S()
    check('two landmarks (+20 XP each): Lunar Mend is Io\'s for good at 40 of 40 XP', 'lunarMend' in s['learned']['io'] and s['xp'] == 40, [s['learned'], s['xp']])
    T('() => __T3.run(300)')
    new = toasts()[t_before:]
    check('a plain line once: "Io has learned Lunar Mend for good."', sum('Io has learned Lunar Mend for good.' in t for t in new) == 1, new)
    check('and once: the Lilac blossom is learned, keep it for its strength or make room', sum('Lilac blossom: learned.' in t for t in new) == 1, new)
    open_altar_view()
    mark = T('''() => [...document.querySelectorAll('#gv .gr-row')].map(e => e.innerText.replace(/\\n/g, ' ')).filter(t => /Lilac/.test(t))''')
    check('the altar view marks it, its strength beside its teaching: ' + (mark[0] if mark else '?'), bool(mark) and 'Learned: keep it for its strength, or make room.' in mark[0] and 'Io: hers for good' in mark[0], mark)
    m.js("() => document.querySelector('#gv .lrn').scrollIntoView({ block: 'center' })"); still('altar-view-learned-mark')
    close_view_and_gear()

    # ---------------------------------------------------------------- another piece: take one off, put others on
    front_site('home-lesser-6'); act('Raise the camp altar'); T('() => __T3.run(50)')
    front_site('home-lesser-7'); act('Raise the camp altar'); T('() => __T3.run(50)')
    s = S(); check('two more camp altars raised: the Crystal cluster and the Moonstones carried', s['held'].get('crystalCluster') == 1 and s['held'].get('moonstones') == 1, s['held'])
    open_altar_view()
    tap('#gv [data-v="toggle"][data-id="lilacBlossom"]'); time.sleep(0.4)
    tap('#gv [data-v="toggle"][data-id="crystalCluster"]'); time.sleep(0.4)
    tap('#gv [data-v="toggle"][data-id="moonstones"]'); time.sleep(0.8)
    s = S(); check('took the Lilac blossom off, put the Crystal cluster and the Moonstones on (the plan)', sorted(s['plan']['pieces']) == ['crystalCluster', 'moonstones'], s['plan'])
    check('nothing is used up: the Lilac blossom is still carried', s['held'].get('lilacBlossom') == 1, s['held'])
    still('altar-view-swapped')
    close_view_and_gear()
    check('the Gear button carries the mark again (planned, not set)', S()['gearMark'])
    m.step(2); still('gear-button-mark')
    front_site('home-lesser-7'); T('() => __T3.quiet()'); tap('#gAct'); done_card(); tap('#gb [data-a="done"]'); m.step(3); log('set: crystal cluster, moonstones')
    s = S(); check('set at the Moonstones\' camp altar: Emberleaf (Io) and Gale Knot (Kore) learning from the altar',
                   any(x['id'] == 'emberleaf' and x['from'] == 'altar' for x in s['teaching']['io']) and any(x['id'] == 'galeKnot' and x['from'] == 'altar' for x in s['teaching']['kore']), s['teaching'])
    check('Lunar Mend stays hers for good with the Lilac blossom off the altar', 'lunarMend' in s['learned']['io'] and 'lunarMend' in T("() => __M().growth.R.available(__M().growth.st, 'io')"))

    # ---------------------------------------------------------------- level 2: its second candle
    if X2: T('(n) => __M().growth.deed(n, "the animals and fights on the way")', X2)
    for nm in shrines[:2]:
        front_altar(nm); act('Kindle the shrine'); T('() => __T3.run(10)')
    s = S(); check('two shrines kindled (+15 XP each; %d XP from the animals and fights before them): %d XP, level 2 on the spot' % (X2, 70 + X2), s['level'] == 2 and s['xp'] == 70 + X2, [s['level'], s['xp']])
    T('() => __T3.run(500)')      # (Dec 11: longer: the extra XP also teaches, so two "learned" lines wait before this one)
    check('a line: "Level 2. One more candle and one more place are yours..."', any(t.startswith('Level 2. One more candle') for t in toasts()), toasts()[-4:])
    check('the plan has its second candle; not set yet (the Gear mark)', len(s['plan']['candles']) == 2 and s['differs'] and S()['gearMark'], [s['plan'], s['differs']])
    check('it counts from the next set: still 6 flames until then', s['stats']['io']['flames'] == 6, s['stats']['io']['flames'])
    tap('#bGear'); m.step(1); still('gear-level-2'); tap('.gr-x'); m.step(2)
    front_site('home-lesser-7'); T('() => __T3.quiet()')
    check('at the camp altar: "Set my altar"', prompt() == 'Set my altar', prompt())
    tap('#gAct'); done_card(); still('set-card-level-2'); tap('#gb [data-a="done"]'); m.step(3); log('set: level 2, second candle')
    s = S(); check('set: 2 candles, flames 8', len([p for p in s['set']['pieces'] if p.startswith('candle')]) == 2 and s['stats']['io']['flames'] == 8, [s['set'], s['stats']['io']['flames']])
    T('() => __M().S.t = 1000'); T('() => __T3.quiet()')
    T('''(id) => { const s = __T3.site(id), M = __M(), c = Math.cos(s.rot), n = Math.sin(s.rot), y = s.y + s.model.top.y; M.S.freeCam = { pos: [s.x + n * 3.6 + c * 1.4, y + 0.9, s.z + c * 3.6 - n * 1.4], look: [s.x, y - 0.45, s.z] }; }''', 'home-lesser-7')
    T('() => { __M().S.hideWitches = true; }'); shot('camp-altar-level-2', 6); T('() => { __M().S.hideWitches = false; }'); m.nofree()

    # ---------------------------------------------------------------- the great altar at level 2: one holder empty
    T('''() => { const g = __M().growth.great; __T3.front(g.x, g.z, g.rot, 6.2); }'''); T('() => __T3.run(40)')
    check('at the great altar at level 2: "Stand your candles"', prompt() == 'Stand your candles', prompt())
    t_before = len(toasts()); act('Stand your candles'); T('() => __T3.run(120)')
    s = S(); line = [t for t in toasts()[t_before:] if 'great altar' in t]
    check('two candles stand in the holders, one holder empty', s['great']['stood'] == 2 and not s['great']['canLight'], s['great'])
    check('one line says what is missing: ' + (line[-1] if line else '?'), bool(line) and 'It asks for level 3. 1 holder stands empty.' in line[-1], line)
    T('() => __T3.quiet()')
    T('''() => { const g = __M().growth.great, c = Math.cos(g.rot), n = Math.sin(g.rot), M = __M(), y = g.y + g.model.floor.y; M.S.freeCam = { pos: [g.x + n * 8.5 + c * 1.5, y + 2.6, g.z + c * 8.5 - n * 1.5], look: [g.x + n * 2.6, y + 0.5, g.z + c * 2.6] }; M.S.hideWitches = true; }''')
    shot('great-altar-one-holder-empty', 6); T('() => { __M().S.hideWitches = false; }')
    T('''() => { const g = __M().growth.great, c = Math.cos(g.rot), n = Math.sin(g.rot), M = __M(); const hx = g.x + 3.0 * n, hz = g.z + 3.0 * c, y = g.y + g.model.floor.y; M.S.freeCam = { pos: [hx + n * 2.6 + c * 1.2, y + 1.5, hz + c * 2.6 - n * 1.2], look: [hx, y + 0.8, hz] }; }''')
    shot('great-altar-holders-close', 6); m.nofree()

    # ---------------------------------------------------------------- level 3: the bar stops
    for nm in shrines[2:5]:
        front_altar(nm); act('Kindle the shrine'); T('() => __T3.run(10)')
    s = S(); check('the other three shrines with no rite: %d XP, still level 2' % (115 + X2), s['level'] == 2 and s['xp'] == 115 + X2, [s['level'], s['xp']])
    near_place('Lantern Mesa'); T('() => __T3.run(70)'); log('found Lantern Mesa')
    near_place('Elderhollow'); T('() => __T3.run(70)'); log('found Elderhollow')
    s = S(); check('two landmarks: %d XP, still level 2' % (155 + X2), s['level'] == 2 and s['xp'] == 155 + X2, [s['level'], s['xp']])
    if X3: T('(n) => __M().growth.deed(n, "the animals and fights on the way")', X3)
    # stage B: the great altar's three rites, solved here by the rules' own steps (each is solved through its panel in cast_rites.py)
    T('''() => { const G = __M().growth; for (const k of ['basin', 'orrery', 'votive']) { const a = __M().marks.altars.find(a => a.spot.kind === k); a.kindled = true; G.st.rites = [...new Set([...(G.st.rites || []), k])];
      const id = Object.keys(G.R.D.abilities).find(i => G.R.D.abilities[i].rite === k); for (const w of ['io', 'kore']) if (!G.st.witches[w].learned.includes(id)) G.st.witches[w].learned.push(id); G.deed('solveRite', k); G.deed('lightAltar', a.name); } }''')
    s = S(); check('the three central rites (+45 XP each; %d more from the animals and fights before them): level 3, the bar stopped at %d' % (X3, TOP), s['level'] == 3 and s['xp'] == TOP, [s['level'], s['xp']])
    T('() => __T3.run(700)')
    check('a line: the bar stops at level 3, the great altar must be lit to grow', any('The bar stops here on Home Isle' in t for t in toasts()), toasts()[-3:])
    near_place('Moonstair'); T('() => __T3.run(70)'); log('found Moonstair (bar stopped)')
    s = S(); check('XP past the stop is not kept (still %d)' % TOP, s['xp'] == TOP and s['level'] == 3, s['xp'])
    tap('#bGear'); m.step(1); box = T("() => document.querySelector('#gearView .gr-lv').innerText.replace(/\\n/g, ' ')")
    check('the level box says: ' + box, 'the great altar must be lit to grow' in box, box); still('gear-bar-stopped'); tap('.gr-x'); m.step(2)
    front_site('home-lesser-7'); T('() => __T3.quiet()'); tap('#gAct'); done_card(); tap('#gb [data-a="done"]'); m.step(3); log('set: level 3, third candle')

    # ---------------------------------------------------------------- the great altar lit
    T('''() => { const g = __M().growth.great; __T3.front(g.x, g.z, g.rot, 6.2); }'''); T('() => __T3.run(20)')
    check('at level 3: "Light the great altar"', prompt() == 'Light the great altar', prompt())
    tap('#gAct'); time.sleep(1.5); T('() => __M().S.t = 1000'); shot('great-altar-lighting', 2)
    done_card(30000); still('great-altar-lit-card')
    tap('#gb [data-a="done"]'); m.step(3); log('great altar lit')
    s = S()
    check('level 4; the altar grew there and then: 4 candles set (a cluster of 3 and a single)', s['level'] == 4 and sorted(p for p in s['set']['pieces'] if p.startswith(('candle', 'drip'))) == ['candle@7', 'dripCandles@0'], s['set'])
    check('6 places at level 4; flames 12', s['check']['ok'] and s['stats']['io']['flames'] == 12, [s['check'], s['stats']['io']['flames']])
    check('the great altar is lit, and saved', s['great']['lit'] and s['saves'] >= 4, [s['great'], s['saves']])
    T('''() => { const g = __M().growth.great, v = g.view(); __M().S.freeCam = v; }'''); T('() => __T3.quiet()'); shot('great-altar-lit', 6)
    T('''() => { const g = __M().growth.great, c = Math.cos(g.rot), n = Math.sin(g.rot), M = __M(), y = g.y + g.model.top.y; M.S.freeCam = { pos: [g.x + n * 4.6 + c * 1.6, y + 1.3, g.z + c * 4.6 - n * 1.6], look: [g.x, y - 0.3, g.z] }; }''')
    shot('great-altar-level-4-altar', 6); m.nofree()
    check('the great altar works as a camp altar now: "Rest"', prompt() == 'Rest', prompt())
    open_altar_view(); still('altar-view-level-4'); close_view_and_gear()

    # ---------------------------------------------------------------- the wind eased, and leaving
    T('''(e) => { const M = __M(), k = (e.r - 30) / e.r, x = e.x * k, z = e.z * k; __T3.put(x, Math.max(M.world.h(x, z), M.world.wlAt(x, z)), z, Math.atan2(-e.x, -e.z)); M.S.camPitch = 0.12; M.S.camDist = 7; }''', edge); T('() => __T3.quiet()')
    wind_after = T(WIND, edge)
    check('the sea wind off the north-east shore (30 m inside the wall): %.2f before, %.2f after' % (wind_before, wind_after), wind_before > 0.2 and wind_after == 0, [wind_before, wind_after])
    sway = T('() => __M().U.uEdge.value.toArray()')
    check('the plants round the north-east shore: they move %.2f times as much as elsewhere, after' % (1 + sway[3]), abs(sway[3] - (-0.85)) < 1e-6, sway)
    T('() => { __M().S.t = 1000; }'); m.step(20); shot('wind-after', 4)
    walk = T('''(e) => { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0; const ex = e.x / e.r, ez = e.z / e.r;
      while (t < 60 && !document.getElementById('gEnd')) { M.S.camYaw = Math.atan2(ex, ez); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; }
      M.input.keys = {}; M.S.noDraw = false; return { t: +t.toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)], wall: +M.world.wallDist(p.pos.x, p.pos.z).toFixed(1) }; }''', edge)
    end = T("() => document.getElementById('gEnd') && document.getElementById('gEnd').innerText.replace(/\\n+/g, ' | ')")
    res['walkOut'] = walk
    check('walking out over the eased edge ends with one plain card: ' + str(end), bool(end) and 'This is as far as the build goes.' in end and 'Time played' in end, [walk, end])
    still('end-card')
    tap('#gEndBack'); m.step(3)
    check('"Back to the island" goes on playing', not T("() => !!document.getElementById('gEnd')") and not T('() => __M().S.paused'))
    s = S(); res['final'] = {k: s[k] for k in ('level', 'xp', 'played', 'saves', 'found', 'kindled', 'raised', 'set')}

    check('0 page errors', not m.errors, m.errors[:5])
    check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-growth-%s-step3b.json' % SET), 'w'), indent=1); print(res['summary'])
