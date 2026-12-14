"""lessons_walk.py: Mirrormere, step 3 stage C (Dec 13): the lessons, played through by a first-time player who does only
what each card says (lessons_follow.py), from a fresh page.
  python3 -I tests/mirrormere/lessons_walk.py laptop    the Laptop setting (1280 x 720, keys and mouse): from the start to
        the great altar lit and out over the eased rim; then the page opened again (no lesson again), Gear's "How to play"
        (it lists the lessons met and shows one again), and Skip.
  python3 -I tests/mirrormere/lessons_walk.py phone     the Phone setting (412 x 915, touch): the first minute and the first
        camp altar, Moonstep on the lake, the rite at the standing stones, and the Reedbreath dive to the drowned village.
Between lessons the player goes on with the land's journey (the next place) by the game's own moving; the walker stops as
soon as a new card shows, so each card is met where it appears. Pictures of each card step, the first time it shows:
docs/mirrormere/step-3c/screenshots/<setting>-<lesson>-<step>.jpg (ALTARS_SHOTS for another folder); results:
tests/mirrormere/results-lessons-walk-<setting>.json (ALTARS_RES_TAG adds to the name)."""
import json, math, os, re, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere, PAGE
from lessons_follow import follower, RUN
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; PHONE = SET == 'phone'
SH = os.environ.get('ALTARS_SHOTS') or os.path.join(REPO, 'docs', 'mirrormere', 'step-3c', 'screenshots'); os.makedirs(SH, exist_ok=True)
OUT = os.path.join(HERE, 'results-lessons-walk-%s%s.json' % (SET, os.environ.get('ALTARS_RES_TAG', '')))
LIB = re.search(r"LIB = r'''(.*?)'''", open(os.path.join(HERE, 'growth.py')).read(), re.S).group(1)
res = {'setting': SET, 'checks': [], 'stages': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got, default=str)[:600], flush=True)
def save_res():
    res['passed'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
    json.dump(res, open(OUT, 'w'), indent=1, default=str)
t_wall = time.time()
with Mere(SET, (412, 915) if PHONE else (1280, 720), touch=PHONE, mobile=PHONE, extra='&fresh&lessons') as m:
    res['load'] = round(m.load, 1)
    m.js(LIB)
    T = lambda c, a=None: m.js(c, a)
    f = follower(m, res, SET, SH, check)
    frames, run, walk, approach, info, press_sel, key = f.frames, f.run_lessons, f.walk, f.approach, f.info, f.press_sel, f.key
    T('''() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (m, ms) => { window.__toasts.push([+__M().S.t.toFixed(1), m]); t0(m, ms); }; }''')
    L = lambda: T("() => { const L = __M().lessons; return { done: { ...L.done }, met: [...L.met], skipped: [...L.skipped], log: L.log.slice() }; }")
    G = lambda: T('() => __G.state()')
    def stage(name):
        s = G(); res['stages'].append({'stage': name, 't': round(T('() => __M().S.t'), 1), 'wall': round(time.time() - t_wall), 'level': s['level'], 'xp': s['xp']}); print('== stage:', name, res['stages'][-1], flush=True); save_res()
    def done(lid): return L()['done'].get(lid)
    def close_all():
        T("() => { const M = __M(), G = M.growth; if (G.ui.viewing) G.ui.viewClose(); const s = document.getElementById('spellList'); if (s) s.remove(); }")
        if T("() => __M().growth.ui.gear.isOpen()"): press_sel('.gr-x'); frames(3)
        if T("() => __M().growth.ui.setting"): press_sel('#gb [data-a="done"]', 20); frames(3)
    def go(x, z, what, maxS=300, within=4):
        """the journey to a place: walk; whenever a card shows on the way, do what it says, then walk on"""
        for _ in range(12):
            if T("() => __M().cast.rite.open"): return {'reached': False, 'stopped': 'rite'}
            r = walk(x, z, what, maxS, within=within)
            run(); close_all()
            if r['reached'] or T("() => !!document.getElementById('gEnd')"): return r
            if not r['stopped']: return r
        return r
    def site_front(sid, d=2.2): return T('([id, d]) => { const s = __G.site(id); return [s.x + Math.sin(s.rot) * d, s.z + Math.cos(s.rot) * d]; }', [sid, d])
    def face(x, z): T('([x, z]) => __G.face(x, z)', [x, z]); frames(4)
    def to_site(sid):
        x, z = site_front(sid); go(x, z, sid); approach(x, z, 0.5)
        s = T('(id) => { const s = __G.site(id); return [s.x, s.z]; }', sid); face(*s); frames(6)
    def press_e():
        if PHONE: press_sel('#gAct')
        else: key('KeyE')
        frames(4)
    def to_great(what):
        g = T('''() => { const g = __M().growth.great, p = __M().player.pos; const px = Math.cos(g.rot), pz = -Math.sin(g.rot), side = ((p.x - g.x) * px + (p.z - g.z) * pz) >= 0 ? 1 : -1;
          return { a: [g.x + px * side * 13, g.z + pz * side * 13], b: [g.x + Math.sin(g.rot) * 10, g.z + Math.cos(g.rot) * 10], f: [g.x + Math.sin(g.rot) * 4.2, g.z + Math.cos(g.rot) * 4.2], g: [g.x, g.z] }; }''')
        go(g['a'][0], g['a'][1], what + ': beside the island'); go(g['b'][0], g['b'][1], what + ': in front'); go(g['f'][0], g['f'][1], what, 150)
        approach(g['f'][0], g['f'][1], 1.0); face(*g['g']); frames(8)
    def pick(sid):
        if not T("() => !!document.getElementById('spellList')"): press_sel('#bSpell' if PHONE else '#castKeys'); frames(2)
        press_sel('#spellList [data-sp="%s"]' % sid); frames(2)
    def cast_when_ready():
        for _ in range(80):
            if not T("() => __M().cast.cdLeft(__M().cast.current())"): break
            frames(30)
        if PHONE: press_sel('#bCast')
        else: key('KeyF')
        frames(4)
    def solve_rite():
        m.pg.wait_for_selector('#chRite:not(.gone)', timeout=20000); time.sleep(0.4); frames(2)
        for i in range(3):
            for k in range(2):
                sel = '#chRite .board > div:nth-child(%d) button' % (i + 1)
                if PHONE: m.pg.tap(sel)
                else: m.pg.click(sel)
                time.sleep(0.15); frames(2)
        frames(2); m.pg.wait_for_function("() => { const e = document.getElementById('chRite'); return !e || e.classList.contains('gone'); }", timeout=60000, polling=500); frames(6)

    frames(60)
    # ================================================================ 1. the first minute, the first camp altar, Gear, the chooser
    t0 = T('() => __M().S.t')
    run(900)
    s = G()
    check('1. from a fresh page, following only the cards: the Pearls set at camp altar 1 (%s)' % (s['set'] and s['set']['at']), s['set'] and 'pearls' in s['set']['pieces'] and s['set']['at'] == 'mirrormere-camp-1', s['set'])
    d = L()['done']
    check('   walking, Jump, Dash, the two witches, "Your altar came with you", Gear and the chooser were each taught and done: %s' % [k for k in ('move', 'jump', 'dash', 'swap', 'mere:arrive', 'learning', 'chooser', 'mere:fullForm') if d.get(k) == 1],
          all(d.get(k) == 1 for k in ('move', 'jump', 'dash', 'swap', 'mere:arrive', 'learning', 'chooser', 'mere:fullForm')), d)
    res['firstMinute'] = {'t': round(T('() => __M().S.t') - t0, 1), 'cards': len(res['cards'])}
    check('   the opening line ("Your altar came with you...") is not said as well (the first lesson says it)', not any('came with you. Raise' in x[1] for x in T('() => window.__toasts')), [x for x in T('() => window.__toasts') if 'came with' in x[1]])
    close_all(); stage('first minute and the first camp altar')

    if not PHONE:
        # ================================================================ 2. the lodge (the Reed Necklace: take, wear), the long jetty (the Water lilies)
        sp = T('() => { const s = __M().world.SPAWN; return [s.x, s.z]; }'); jr = T('() => __M().marks.P.jetties.map(j => [j.x, j.z])')
        fe = T('() => { const f = __G.find("reedNecklace"), a = 191 * Math.PI / 180; return [f.x + Math.sin(a) * 8, f.z + Math.cos(a) * 8]; }')
        nk = T('() => { const f = __G.find("reedNecklace"); return [f.x, f.z]; }')
        for (x, z, w) in [(sp[0], sp[1], 'back down past the start'), (jr[0][0], jr[0][1], "the north jetty's root"), (fe[0], fe[1], "the lodge's fallen end")]: go(x, z, w)
        go(nk[0], nk[1], 'the Reed Necklace', within=2); approach(nk[0], nk[1], 0.9); frames(8); run(); close_all()
        s = G(); d = L()['done']
        check('2. the Reed Necklace: "Things to find" taught at it (done: %s), and "Wearing things" (done: %s); worn by Io: %s' % (d.get('take'), d.get('wear'), s['worn']['io'].get('necklace')), d.get('take') == 1 and d.get('wear') == 1 and s['worn']['io'].get('necklace') == 'reedNecklace', [d, s['worn']['io']])
        c1 = site_front('mirrormere-camp-1', 0)
        for (x, z, w) in [(fe[0], fe[1], "out by the lodge's fallen end"), (jr[0][0], jr[0][1], "the north jetty's root"), (c1[0], c1[1], 'over the bluff by camp altar 1'), (jr[1][0], jr[1][1], "the south jetty's root")]: go(x, z, w)
        wl = T('() => { const f = __G.find("waterLilies"); return [f.x, f.z]; }'); go(wl[0], wl[1], 'the Water lilies', within=2); approach(wl[0], wl[1], 0.9); frames(8); run()
        if T("() => __M().growth.ui.promptLabel") == 'Take the Water lilies': press_e()
        run(); close_all(); stage('the lodge and the jetty')

    # ================================================================ 3. Moonstep on the lake, to the drowned island
    edge = T('''() => { const M = __M(), W = M.world, s = W.SPAWN, I = M.marks.P.island, L = Math.hypot(I.x - s.x, I.z - s.z);
      for (let t = 0; t < L; t += 0.5) { const x = s.x + (I.x - s.x) * t / L, z = s.z + (I.z - s.z) * t / L; if (W.h(x, z) < W.wlAt(x, z) - 0.9) return [s.x + (I.x - s.x) * (t - 3) / L, s.z + (I.z - s.z) * (t - 3) / L]; } }''')
    I = T('() => { const I = __M().marks.P.island; return [I.x, I.z, I.r]; }')
    if PHONE: T('() => { const M = __M(), s = M.world.SPAWN; M.park(s.x, s.z, s.yaw); }'); f.T(RUN, 6)
    else: go(*T('() => { const s = __M().world.SPAWN; return [s.x, s.z]; }'), 'back to the landing')
    for _ in range(6):
        r = walk(edge[0], edge[1], "to the water's edge on the line to the island", 200, within=1.5)
        if r['reached'] or done('rite:moonstep') or T("() => __M().lessons.cur && __M().lessons.cur.id === 'rite:moonstep'"): break
        run(); close_all()
    face(I[0], I[1]); frames(10)
    run(until=lambda i: i['id'] == 'rite:moonstep')
    i = info(); ms0 = [c for c in res['cards'] if c['id'] == 'rite:moonstep']
    check('3. at the water\'s edge, the Moonstep lesson (Home Isle\'s words): "%s"' % (ms0[0]['words'] if ms0 else i['words']), i['id'] == 'rite:moonstep' or done('rite:moonstep'), [i['id'], i['words'], L()['done']])
    run()
    near = [I[0] + (edge[0] - I[0]) / math.hypot(edge[0] - I[0], edge[1] - I[1]) * I[2], I[1] + (edge[1] - I[1]) / math.hypot(edge[0] - I[0], edge[1] - I[1]) * I[2]]
    go(near[0], near[1], 'straight out to the drowned island (on the water while Moonstep lasts, then swimming)', 120)
    d = L()['done']
    check('   walking on the water: "Moonstep on the lake" (22 s, it bears only her) shown and done (%s); on the way over the Lily-pad jar, "Something under the water" (%s)' % (d.get('mere:moonstep'), d.get('mere:glint')), d.get('mere:moonstep') == 1, d)
    stage('Moonstep to the island')

    if not PHONE:
        # ================================================================ 4. the great altar: what it asks; Lantern Sight
        to_great('the great altar'); run(); close_all()
        if T("() => __M().growth.ui.promptLabel") == 'Stand your candles': press_e(); run(); close_all()
        d = L()['done']
        check('4. the great altar: its lesson (%s), what it still asks (%s: "%s"), then Lantern Sight cast as its lesson says (%s)' % (d.get('great'), d.get('mere:stillToDo'), next((c['words'] for c in res['cards'] if c['id'] == 'mere:stillToDo'), '?'), d.get('rite:lanternSight')),
              d.get('great') == 1 and d.get('mere:stillToDo') == 1 and d.get('rite:lanternSight') == 1, d)
        stage('the great altar')

    # ================================================================ 5. the standing stones: the rite
    st = T('() => { const P = __M().marks.P.stones; return { x: P.x, z: P.z, yaw: P.yaw }; }')
    fx, fz = st['x'] + math.sin(st['yaw']) * 4.5, st['z'] + math.cos(st['yaw']) * 4.5
    if PHONE:      # (the phone run goes there from the island the quick way: swimming is the laptop's; the walker swims 300 m)
        res['travel'].append({'what': 'moved to 40 m in front of the standing stones (the phone run)'})
        T('([x, z, yaw]) => { const M = __M(); M.park(x + Math.sin(yaw) * 40, z + Math.cos(yaw) * 40, yaw + Math.PI); }', [st['x'], st['z'], st['yaw']]); frames(10); run()
    go(fx, fz, 'to the standing stones', 400, within=1.5); approach(fx, fz, 0.8); face(st['x'], st['z']); frames(10)
    i = run(until=lambda i: i['rite'])
    if not i['rite'] and T("() => __M().growth.ui.promptLabel") == 'Begin the rite': press_e()
    d = L()['done']; sw = d.get('mere:swim')
    check('5. at the stones: "The standing stones" taught before the panel (done: %s), and the panel opened by its Begin the rite' % d.get('mere:stones'), d.get('mere:stones') == 1 and T("() => __M().cast.rite.open"), [d, info()['prompt']])
    m.pg.wait_for_selector('#chRite:not(.gone)', timeout=20000); time.sleep(0.3); frames(3)
    cardUp = T("() => !document.getElementById('lesson').classList.contains('gone')")
    m.pg.screenshot(path=os.path.join(SH, '%s-rite-panel-no-card.jpg' % SET), type='jpeg', quality=86, timeout=180000)
    check('   no lesson card while the rite\'s panel is open', not cardUp, cardUp)
    solve_rite()
    check('   the rite answered with its Turn buttons: Reedbreath both witches\'', T("() => (__M().growth.st.rites || []).includes('stillmere')"), T("() => __M().growth.st.rites"))
    stage('the rite')

    # ================================================================ 6. Reedbreath: the mistake on the shore, then out over the village, the dive, the Heron skull
    run(until=lambda i: i['id'] == 'mere:reedbreath' and i['si'] == 1)
    i = info(); check('6. after the rite, "Reedbreath": "%s"' % i['words'], i['id'] == 'mere:reedbreath' and i['si'] == 1, [i['id'], i['si'], i['words']])
    # a player who tries the new spell at once, on the shore (the coordinator's check: its breath is spent for nothing there)
    if PHONE: press_sel('#bCast')
    else: key('KeyF')
    frames(6); i = info(); f.snap(i)
    check('   cast on the shore anyway: "Reedbreath on the shore" comes in first: "%s"' % i['words'], i['id'] == 'mere:reedLand', [i['id'], i['words']])
    # then the cards: Reedbreath's (out over the nearest deep water, then Cast) and the dive's (under the water). If she sinks
    # on the way while the shore cast's breath lasts, the dive's lesson comes first
    vg = T('() => { const v = __M().marks.P.village; return [v.x, v.z]; }')
    for _ in range(14):
        if done('mere:reedbreath') and done('mere:dive'): break
        i = run()
        if T("() => __M().cast.breathing()"):
            for _ in range(60):
                if not T("() => __M().cast.breathing()"): break
                frames(30); run()
            frames(90); continue
        if not i['id'] and not done('mere:reedbreath'):
            q = T("() => __M().lessons.point('deep')"); walk(q['x'], q['z'], 'to the nearest deep water', 60)
    d = L()['done']; dv = [c for c in res['cards'] if c['id'] == 'mere:reedbreath']
    check('   then as the cards say: out over deep water ("%s"), Cast there; "Under the water" walked through (Reedbreath %s, the dive %s)' % (dv[-1]['words'] if dv else '?', d.get('mere:reedbreath'), d.get('mere:dive')), d.get('mere:reedbreath') == 1 and d.get('mere:dive') == 1, [d, info()['p']])
    under_cards = [c for c in res['cards'] if c['diving'] or c['under']]
    check('   under the water only the short cards showed (%s), none asked for Got it' % sorted({c['id'] for c in under_cards}), all(c['id'] in ('mere:dive', 'mere:takeUnder') and not c['lok'] for c in under_cards), under_cards)
    stage('Reedbreath taught')
    # ---- the drowned village: swim over it ("The drowned village" card), dive (she knows how now), take the Heron skull
    if PHONE:
        res['travel'].append({'what': 'moved to 40 m west of the drowned village (the phone run)'})
        T('() => { const M = __M(), v = M.marks.P.village; M.park(v.x - 40, v.z + 4, Math.PI / 2); }'); frames(10)
    go(vg[0], vg[1], 'swim out over the drowned village', 400); run()
    if T("() => __M().cast.current()") != 'reedbreath': pick('reedbreath')
    cast_when_ready()
    for _ in range(40):
        if T("() => __M().cast.dive.bed"): break
        frames(10); run()
    sk = T('() => { const f = __G.find("heronSkull"); return [f.x, f.z]; }')
    a = approach(sk[0], sk[1], 1.2, 14); frames(8)
    i = run()
    if T("() => __M().growth.ui.promptLabel") == 'Take the Heron skull': press_e()
    s = G(); d = L()['done']
    check('   the drowned village: "The drowned village" at the surface (%s); found once down in it: %s; "Down here too, tap Take" (%s); the Heron skull taken: %s' % (d.get('mere:village'), 'The drowned village' in s['found'], d.get('mere:takeUnder'), 'heronSkull' in s['taken']),
          d.get('mere:village') == 1 and 'The drowned village' in s['found'] and d.get('mere:takeUnder') == 1 and 'heronSkull' in s['taken'], [d, s['found'], s['taken'], a])
    for _ in range(60):
        if not T("() => __M().cast.breathing()"): break
        frames(30)
    frames(120); run()
    under_cards = [c for c in res['cards'] if c['diving'] or c['under']]
    check('   still, under the water only the short cards (%s), none with Got it' % sorted({c['id'] for c in under_cards}), all(c['id'] in ('mere:dive', 'mere:takeUnder') and not c['lok'] for c in under_cards), under_cards)
    stage('Reedbreath and the drowned village')

    if not PHONE:
        # ================================================================ 7. the Lily-pad jar (the glint, with Reedbreath known)
        jar = T('() => { const f = __G.find("lilyPadJar"); return [f.x, f.z]; }')
        go(jar[0] - 4, jar[1] - 4, 'swim to the Lily-pad jar\'s water', 400, within=2)
        run()      # (the glint: "Reedbreath lets her reach it": pick it, then Cast when it lights)
        if not T("() => __M().cast.breathing()"):      # (the card was met elsewhere or skipped: the journey dives anyway)
            if T("() => __M().cast.current()") != 'reedbreath': pick('reedbreath')
            cast_when_ready()
        for _ in range(30):
            if T("() => __M().cast.dive.bed"): break
            frames(10); run()
        approach(jar[0], jar[1], 1.0, 14); frames(8); run()
        if T("() => __M().growth.ui.promptLabel") == 'Take the Lily-pad jar': press_e()
        s = G(); check('7. the Lily-pad jar: "Reedbreath lets her reach it" shown at the glint (%s); dived and taken: %s' % (done('mere:glintReed'), 'lilyPadJar' in s['taken']), 'lilyPadJar' in s['taken'], [L()['done'].get('mere:glintReed'), s['taken']])
        for _ in range(60):
            if not T("() => __M().cast.breathing()"): break
            frames(30)
        frames(60); run(); close_all(); stage('the Lily-pad jar')

        # ================================================================ 8. round the lake to level 5: camp altars and places, nearest first; the wind; a Moonleap with no glide; Starfold; Kore's bridge
        stops = T('''() => { const w = __M().growth.where(); return [...w.camps.filter(c => c.n > 1).map(c => ({ kind: 'camp', id: c.id, x: c.x, z: c.z })), ...w.places.filter(p => !p.under).map(p => ({ kind: 'place', id: p.name, x: p.x, z: p.z })), ...w.finds.filter(f => !f.site && !f.under && ['heronBillKnife', 'pearlShellBangle'].includes(f.id)).map(f => ({ kind: 'find', id: f.id, x: f.x, z: f.z }))]; }''')
        fnd = G()['found']; left = [q for q in stops if not (q['kind'] == 'place' and q['id'] in fnd)]
        extras = {'leap': False, 'starfold': False, 'bridge': False, 'wind': False}
        while left and G()['level'] < 5:
            p = T('() => { const p = __M().player.pos; return [p.x, p.z]; }')
            q = min(left, key=lambda q: math.hypot(q['x'] - p[0], q['z'] - p[1])); left.remove(q)
            if q['kind'] == 'camp':
                to_site(q['id']); run()
                if T("() => __M().growth.ui.promptLabel") == 'Raise the camp altar': press_e()
                frames(40); run(); close_all()
            elif q['kind'] == 'find':
                go(q['x'], q['z'], q['id'], within=2); approach(q['x'], q['z'], 0.9); frames(8); run()
                if T("() => __M().growth.ui.promptLabel").startswith('Take'): press_e()
                run(); close_all()
            else: go(q['x'], q['z'], q['id']); run(); close_all()
            if not extras['leap'] and q['kind'] == 'camp':      # a Moonleap for the view, and no glide on the way down
                m.pg.keyboard.down('Space'); frames(2); m.pg.keyboard.up('Space'); frames(8); key('Space', 2); extras['leap'] = True
                for _ in range(120):
                    frames(2); i = info()
                    if (i['id'] == 'fell' and i['card']) or i['p']['ground']: break
                run(); close_all()
            if not extras['starfold']: pick('starfold'); run(); extras['starfold'] = True; close_all()
            if not extras['bridge'] and q['kind'] == 'camp':      # Kore's bridge, tried once on the flat by a camp altar
                key('KeyQ'); frames(3); pick('threadbridge'); run(); extras['bridge'] = True
                if T("() => __M().player.kind") == 'kore': key('KeyQ'); frames(3)
                close_all()
            if not extras['wind'] and q['id'] == 'The east lookout':      # on up to the rim, where the wind holds them in
                ex = T('() => { const M = __M(), I = M.marks.P.island, p = M.player.pos, a = Math.atan2(p.x - I.x, p.z - I.z); return [p.x + Math.sin(a) * 120, p.z + Math.cos(a) * 120]; }')
                walk(ex[0], ex[1], 'on up to the rim beyond the east lookout', 40); run(); close_all(); extras['wind'] = True
        if not extras['wind']:      # up to the rim, where the wind holds them in (before the great altar is lit)
            ex = T('() => { const M = __M(), I = M.marks.P.island, p = M.player.pos, a = Math.atan2(p.x - I.x, p.z - I.z); return [p.x + Math.sin(a) * 300, p.z + Math.cos(a) * 300]; }')
            walk(ex[0], ex[1], 'up to the crater rim, away from the lake', 90); run(); close_all(); extras['wind'] = True
        s = G(); d = L()['done']
        check('8. level 5 round the lake (%d XP); "A new level" (%s) and "The bar stops" on Mirrormere (%s)' % (s['xp'], d.get('level'), d.get('mere:barStop')), s['level'] == 5 and d.get('level') == 1 and d.get('mere:barStop') == 1, [s['level'], s['xp'], d])
        res['extras'] = {k: L()['done'].get(v) for k, v in (('fell', 'fell'), ('starfold', 'rite:starfold'), ('bridge', 'mere:bridge'), ('wind', 'mere:wind'), ('learned', 'learned'), ('passive', 'passive'), ('weave', 'weave'), ('rest', 'rest'), ('swim', 'mere:swim'))}
        check('   met on the way: %s' % res['extras'], all(res['extras'][k] for k in ('fell', 'starfold', 'bridge', 'swim')), res['extras'])
        stage('level 5')

        # ================================================================ 9. the level 5 altar, then the great altar lit
        cid = T('() => { const G = __M().growth, p = __M().player.pos; return G.sites.filter(o => o.kind === "lesser" && o.raised).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0].id; }')
        to_site(cid); run()
        if T("() => __M().growth.ui.promptLabel") == 'Set my altar':
            press_e(); m.pg.wait_for_selector('#gb .grew', timeout=30000); time.sleep(0.3); run(); close_all()
        s = G(); check('9. the level 5 altar set at %s, as "A new level" said' % cid, s['set']['level'] == 5, s['set'])
        to_great('the great altar (level 5)'); run(); close_all()
        if T("() => __M().growth.ui.promptLabel") == 'Light the great altar':
            press_e(); m.pg.wait_for_function('() => !__M().growth.lighting', timeout=60000, polling=300)
            m.pg.wait_for_selector('#gb .grew', timeout=30000); time.sleep(0.3)
        run(); close_all()
        s = G(); d = L()['done']
        check('   the great altar lit: level %d; "The great altar lit" (%s: "%s")' % (s['level'], d.get('mere:greatLit'), ' / '.join(c['words'] for c in res['cards'] if c['id'] == 'mere:greatLit')), s['level'] == 6 and d.get('mere:greatLit') == 1, d)
        stage('the great altar lit')

        # ================================================================ 10. out where the wind has eased
        e = s['edge']; k = (e['r'] + 30) / e['r']
        ex, ez = e['from']['x'] + (e['x'] - e['from']['x']) * k, e['from']['z'] + (e['z'] - e['from']['z']) * k
        go(ex, ez, 'out over the eased rim', 400)
        for _ in range(10):
            if T("() => !!document.getElementById('gEnd')"): break
            walk(ex, ez, 'on out over the eased rim', 60, stop=False); run()
        check('10. out over the eased rim: "The way on" (%s), and the end card' % done('mere:wayOut'), done('mere:wayOut') == 1 and T("() => !!document.getElementById('gEnd')"), [L()['done'].get('mere:wayOut')])
        m.pg.screenshot(path=os.path.join(SH, '%s-end-card.jpg' % SET), type='jpeg', quality=86, timeout=180000)
        if T("() => !!document.getElementById('gEndBack')"): press_sel('#gEndBack'); frames(3)
        stage('out')

    # ================================================================ what the lessons did
    Ls = L(); res['lessons'] = Ls
    ids = T('() => __M().lessons.list.map(l => l.id)')
    shows = [l for l in Ls['log'] if l['what'] == 'show']
    starts = {}
    for l in Ls['log']:
        if l['what'] in ('done', 'skip'): starts.setdefault(l['id'], []).append(l['t'])
    res['shown'] = {'lessons': sorted({l['id'] for l in shows}), 'steps': len({(l['id'], l['step']) for l in shows}), 'cards': len(shows)}
    res['notMet'] = [i for i in ids if i not in Ls['met']]
    check('each lesson met was finished once only (%d lessons; finished twice: %s)' % (len(starts), {k: len(v) for k, v in starts.items() if len(v) > 1}), all(len(v) == 1 for v in starts.values()), starts)
    # at the right moment: a lesson started by something the player did starts at or after the first time it happened
    evl = T("() => (__M().growth.evLog || []).map(e => [e.n, e.t])"); firstEv = {}
    for n_, t_ in evl: firstEv.setdefault(n_, t_)
    lst = T('() => __M().lessons.list.map(l => [l.id, l.trigger])'); first = {}
    for l in Ls['log']:
        if l['what'] == 'start': first.setdefault(l['id'], l['t'])
    early = []
    for lid_, trig in lst:
        if lid_ not in first: continue
        tr = str(trig).split('|')
        if not all(t.startswith('ev:') for t in tr): continue
        evs = [t[3:] for t in tr if t[3:] in firstEv]
        if evs and first[lid_] + 0.11 < min(firstEv[e] for e in evs): early.append([lid_, first[lid_], {e: firstEv[e] for e in evs}])
    res['startTimes'] = first
    check('each lesson started by an event started at or after that event (%d checked; too early: %s)' % (sum(1 for lid_, trig in lst if lid_ in first and all(t.startswith('ev:') for t in str(trig).split('|')) and any(t[3:] in firstEv for t in str(trig).split('|'))), early), not early, early)
    check('the walk was not stuck anywhere (holes in the teaching: %d)' % len(res['stuck']), not res['stuck'], res['stuck'])
    check('no lesson was skipped by the walk', not Ls['skipped'], Ls['skipped'])
    saved = T("() => JSON.parse(localStorage.getItem('altars-of-thariea.mirrormere.3a') || 'null')")
    sd = (saved or {}).get('lessons') or {}
    check('every lesson done is in the save (%d of %d)' % (sum(1 for k in Ls['done'] if (sd.get('done') or {}).get(k)), len(Ls['done'])), all((sd.get('done') or {}).get(k) == v for k, v in Ls['done'].items()), [Ls['done'], sd.get('done')])
    five = [l for l in shows if l['t'] <= 300]
    res['first5min'] = {'cards': len(five), 'lessons': len({l['id'] for l in five}), 'ids': sorted({l['id'] for l in five})}
    # each card: not over the witches, the ring, the marker; on the phone not on the joystick side (the lower left)
    over = lambda a, b: a and b and a['l'] < b['l'] + b['w'] and b['l'] < a['l'] + a['w'] and a['t'] < b['t'] + b['h'] and b['t'] < a['t'] + a['h']
    bad = []
    for c in res['cards']:
        cb = c['card']; why = []
        if not cb: continue
        covered = c.get('screen')      # (Gear, the altar view or the set card covers the world: no witch to cover)
        for k in ('ring', 'mark'):
            r = c[k]
            if r and over(cb, {'l': r['l'], 't': r['t'], 'w': r['w'], 'h': r['h']}): why.append(k)
        for wv in ([] if covered else c['witches']):
            for pnt in wv:
                if pnt['front'] and cb['l'] <= pnt['x'] <= cb['l'] + cb['w'] and cb['t'] <= pnt['y'] <= cb['t'] + cb['h']: why.append('witch'); break
        st_ = c.get('stones')
        if st_ and over(cb, {'l': st_['x'], 't': st_['y'], 'w': st_['w'], 'h': st_['h']}): why.append('stones')
        if PHONE and cb['t'] + cb['h'] > 915 * 0.62: why.append('lower part (thumbs)')
        if PHONE and st_ and set(why) <= {'witch', 'lower part (thumbs)'} and why: res.setdefault('overWitchAtStones', []).append([c['id'], c['step']]); why = []      # (stones first)
        if why: bad.append({'id': c['id'], 'step': c['step'], 'why': sorted(set(why)), 'picture': c['picture']})
    res['cardsOver'] = bad
    check('no card covered a witch, the ring round its control, its marker or the standing stones%s (%d cards pictured)' % (', or the thumbs\' part of the screen' if PHONE else '', len(res['cards'])), not bad, bad)
    save_res()

    # ================================================================ opened again: no lesson again; How to play; Skip
    m.pg.goto('file://' + PAGE + '?test&preset=%s&lessons' % SET, timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); m.js(LIB)
    frames(300)
    L2 = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, shows: L.log.filter(l => l.what === 'show').map(l => l.id), done: Object.keys(L.done).length }; }")
    check('opened again (the save): no lesson card in the first 10 s of play (shown: %s; %d lessons remembered as done)' % (L2['shows'], L2['done']), not L2['shows'] and not L2['cur'], L2)
    T("() => __M().growth.openGear()"); frames(2); time.sleep(0.4)
    how = T("() => [...document.querySelectorAll('#howList [data-how]')].map(b => b.dataset.how)")
    T("() => { const l = document.getElementById('howList'); if (l) l.scrollIntoView({ block: 'start' }); }"); time.sleep(0.3)
    m.pg.screenshot(path=os.path.join(SH, '%s-how-to-play.jpg' % SET), type='jpeg', quality=86, timeout=180000)
    check('Gear\'s "How to play" lists the lessons met (%d of %d met)' % (len(how), len(Ls['met'])), set(how) == {i for i in Ls['met'] if i in ids} and len(how) > 0, [how, Ls['met']])
    pickId = 'mere:moonstep' if 'mere:moonstep' in how else how[0]
    loc = m.pg.locator('#howList [data-how="%s"]' % pickId)
    if PHONE: loc.tap()
    else: loc.click()
    frames(4)
    r1 = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, si: L.cur ? (L.si[L.cur.id] || 0) : -1, gear: __M().growth.ui.gear.isOpen(), words: document.querySelector('#lesson p').textContent, card: !document.getElementById('lesson').classList.contains('gone') }; }")
    check('tapping one there shows it again from its first step, and Gear closes ("%s")' % r1['words'], r1['cur'] == pickId and r1['si'] == 0 and not r1['gear'] and r1['card'], r1)
    m.step(2); m.pg.screenshot(path=os.path.join(SH, '%s-replayed.jpg' % SET), type='jpeg', quality=86, timeout=180000)
    press_sel('#lesson .lskip'); frames(3)
    r2 = T("(id) => { const L = __M().lessons, s = JSON.parse(localStorage.getItem('altars-of-thariea.mirrormere.3a')); return { cur: L.cur && L.cur.id, done: L.done[id], card: !document.getElementById('lesson').classList.contains('gone'), saved: s && s.lessons && s.lessons.done[id], skipped: L.skipped.includes(id) }; }", pickId)
    check('Skip ends it at once, and it is kept as seen (skipped) in the save', r2['cur'] != pickId and r2['done'] == 's' and r2['saved'] == 's' and r2['skipped'] and not r2['card'], r2)
    res['errors'] = m.errors[:10]; res['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests from the page to the internet', not m.requests, m.requests[:3])
res['wall_s'] = round(time.time() - t_wall)
save_res(); print('passed', res['passed'], 'of', res['of'])
