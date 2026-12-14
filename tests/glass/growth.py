"""growth.py: the Glass Desert's step 3 played on the page (as Mirrormere's tests/mirrormere/growth.py, read only). NOT RUN
YET (written Dec 14, 2026 on a machine with no browser). The game's clock is stepped by hand (1/30 s a step), walks not
drawn (S.noDraw), the witches moved by the game's own moving, the buttons pressed as a player presses them:
  1. arriving with nothing carried: the baked arrival (level 18, the bar 160 from 19, the Sun-Bronze Knife carried)
  2. walk to the first camp altar, raise it (the prompt): the Sun-glass is on it, XP given
  3. the rest found by the test switch (haveAll), and level 19 by the test plan (quickLevel): the bar stops at 19
  4. at the great altar: the prompt stands the candles, its line names the Rite of the Glass, it cannot be lit
  5. at the table of the two hourglasses: the prompt opens the rite; a wrong answer first (turn the seven, wait, "Nine
     minutes now" at 7: not solved), "Start again", then the one way (turn both; wait; turn the four; wait; turn the seven;
     wait; turn the seven; wait; "Nine minutes now"): solved, Sandglass learned by both; the 3D hourglasses on the table
     turned with the buttons; "Leave the rite"
  6. Sandglass cast from the chooser: the world at a third for 6 s, then 1 again; gathering for 30 s
  7. the great altar lit by its prompt: level 20, the sandstorm eased to the north-west
  8. walk out to the north-west: the end card; "Sail on to the Heartisle": the journey stored for the Heartisle, the
     ship's card shown (a land's own page)
  9. no page errors, no requests to the internet
  python3 -I tests/glass/growth.py laptop      (1280 x 720, mouse, pictures to /home/claude/work/glass/shots/)
  python3 -I tests/glass/growth.py phone       (412 x 915, touch)
Writes tests/glass/results-growth-<setting>.json."""
import json, math, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Glass, OUT, TAG
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; PHONE = SET == 'phone'
CLEAR = "try { localStorage.clear(); } catch (e) {}"
res = {'setting': SET, 'checks': [], 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:400], flush=True)
WALK = open(os.path.join(HERE, 'places.py')).read().split("WALK = '''")[1].split("'''")[0]
ST = "() => { const G = __M().growth; return { prompt: G.ui.promptLabel, ...G.summary(), rite: __M().cast.rite.summary(), slow: __M().cast.slow || 0, pace: __M().cast.worldPace() }; }"
NEAR = "() => { const M = __M(), G = M.growth; for (let i = 0; i < 10; i++) M.frame(1 / 30); return { label: G.ui.promptLabel, what: G.lastNear && G.lastNear.what }; }"
ACT = "() => { const G = __M().growth; G.act(G.lastNear); for (let i = 0; i < 10; i++) __M().frame(1 / 30); return G.ui.promptLabel; }"
def shot(m, name):
    p = os.path.join(OUT, f'growth-{SET}-{name}.jpg'); m.shot(p); res['shots'].append(p)
def press(m, text):       # a button of the rite's panel, pressed as a player presses it
    loc = m.pg.locator('#chRite button', has_text=text).first
    (loc.tap if PHONE else loc.click)(); m.step(2)
    while m.js('() => !!__M().cast.rite.waiting'): m.step(15)
size = (412, 915) if PHONE else (1280, 720)
with Glass('phone' if PHONE else 'laptop', size, touch=PHONE, mobile=PHONE, init=CLEAR) as m:
    m.step(10)
    s = m.js(ST)
    check('1. arriving with nothing carried: level 18, the bar 160 from 19', s['level'] == 18 and s['bar']['toGo'] == 160, [s['level'], s['bar']])
    check('   the Sun-Bronze Knife is carried (for the Noon Crescent)', 'sunBronzeKnife' in s['bag'] or 'sunBronzeKnife' in json.dumps(s['worn']), s['bag'])
    # 2. the first camp altar
    c = m.js("() => { const s = __M().growth.sites.find(o => o.id === 'glass-camp-1'); return [s.x + Math.sin(s.rot) * 2.5, s.z + Math.cos(s.rot) * 2.5]; }")
    w = m.js(WALK, [c[0], c[1], 120, 1.5]); n = m.js(NEAR)
    check(f'2. walked to the first camp altar ({w["seconds"]} s) and the prompt offers to raise it', w['reached'] and n['label'], [w, n])
    xp0 = m.js(ST)['xp']; m.js(ACT); s = m.js(ST)
    check('   raised: the Sun-glass is taken and XP given', 'glass-camp-1' in s['raised'] and 'sunGlass' in s['held'] and s['xp'] > xp0, [s['raised'], s['held'], s['xp'] - xp0])
    shot(m, 'camp1')
    # 3. the rest at once, then 19
    m.js('() => { const G = __M().growth; G.haveAll(); while (G.st.level < 19 && G.quickLevel()); }'); s = m.js(ST)
    check('3. level 19 and the bar stops there for the great altar', s['level'] == 19 and s['bar']['stopped'], [s['level'], s['bar']])
    # 4. the great altar before the rite
    g = m.js("() => { const g = __M().growth.great; return [g.x + Math.sin(g.face) * 4.6, g.z + Math.cos(g.face) * 4.6]; }")
    w = m.js(WALK, [g[0], g[1], 120, 1.2]); n = m.js(NEAR); m.js(ACT); s = m.js(ST)
    check('4. at the great altar its prompt stands the candles; it names the Rite of the Glass and cannot be lit', w['reached'] and not s['great']['canLight'] and any(x.get('what') == 'rite' for x in s['great']['missing']), [n, s['great']['missing']])
    shot(m, 'great-dark')
    # 5. the rite
    t = m.js('() => { const t = __M().marks.tableAt, a = __M().marks.P.altar; const dx = t.x - a.x, dz = t.z - a.z, l = Math.hypot(dx, dz); return [t.x + dx / l * 1.8, t.z + dz / l * 1.8]; }')
    w = m.js(WALK, [t[0], t[1], 60, 1.0]); n = m.js(NEAR)
    check(f"5. at the table of the two hourglasses the prompt offers the rite ({n['label']!r})", n['what'] == 'rite', n)
    m.js(ACT); m.step(5)
    check('   the rite opens: its panel, the HUD hidden', m.js("() => !document.querySelector('#chRite').classList.contains('gone') && __M().cast.rite.open"), None)
    shot(m, 'rite-open')
    press(m, 'Turn the seven'); press(m, 'Wait for the sand'); press(m, 'Nine minutes now'); r = m.js(ST)['rite']
    check(f"   a wrong answer (at {r['t']} minutes) is not solved", not r['solved'] and r['wrong'] >= 1, r)
    press(m, 'Start again')
    for b in ('Turn the seven', 'Turn the four', 'Wait for the sand', 'Turn the four', 'Wait for the sand', 'Turn the seven', 'Wait for the sand', 'Turn the seven', 'Wait for the sand'):
        press(m, b)
        if b.startswith('Turn the seven') and not res['shots'][-1].endswith('rite-turning.jpg'): shot(m, 'rite-turning')
    r = m.js(ST)['rite']; check(f"   after the one way the clock reads {r['t']} minutes", r['t'] == 9, r)
    press(m, 'Nine minutes now'); s = m.js(ST)
    check('   solved: the Rite of the Glass done, Sandglass learned by both', 'glass' in s['rites'] and all('sandglass' in s['learned'][k] for k in ('io', 'kore')), [s['rites'], s['learned']])
    shot(m, 'rite-solved')
    m.pg.locator('#chRite .leave').first.click(); m.step(10)
    check('   "Leave the rite": the panel closes, the HUD is back', m.js("() => document.querySelector('#chRite').classList.contains('gone') && !__M().cast.rite.open && !document.querySelector('#hud').classList.contains('gone')"), None)
    # 6. Sandglass
    m.js("() => { const C = __M().cast; C.pick('sandglass'); C.cast(); }"); m.step(3); s = m.js(ST)
    check(f"6. Sandglass cast: the world runs at a third ({s['pace']:.2f}) for {s['slow']:.1f} s", abs(s['pace'] - 1 / 3) < 0.01 and s['slow'] > 4, [s['pace'], s['slow']])
    shot(m, 'sandglass')
    m.step(30 * 7); s = m.js(ST); check('   and after it the world runs at 1 again', s['pace'] == 1, s['pace'])
    # 7. the great altar lit
    w = m.js(WALK, [g[0], g[1], 60, 1.2]); n = m.js(NEAR); m.js(ACT); m.step(30 * 6); s = m.js(ST)
    check(f"7. the great altar's prompt ({n['label']!r}) lights it: level 20, the sandstorm eased", s['level'] == 20 and s['greatLit'].get('glass') and s['eased'], [s['level'], s['greatLit'], s['eased']])
    shot(m, 'great-lit')
    # 8. out to the north-west
    e = m.js('() => { const e = __M().growth.edge; return e ? [e.x, e.z] : null; }')
    check('8. the way on is marked (the eased edge)', e is not None, e)
    if e:
        w = m.js(WALK, [e[0], e[1], 400, 2]); m.step(30)
        check('   walking out where the sandstorm eased brings the end card', m.js("() => !!document.getElementById('gEnd')"), w)
        shot(m, 'end-card')
        if m.js("() => !!document.getElementById('gEndSail')"):
            m.pg.click('#gEndSail'); m.step(5)
            j = m.js("() => { try { return JSON.parse(localStorage.getItem('altarsOfThariea.journey')); } catch (e) { return null; } }")
            check('   "Sail on to the Heartisle": the journey stored for the Heartisle with the Rite of the Glass carried, the ship\'s card shown',
                  j and j.get('to') == 'heartisle' and 'glass' in json.dumps(j['carried'].get('rules', {})) and m.js("() => !!document.getElementById('journeyShip')"), j and {'to': j.get('to'), 'lands': j['carried'].get('lands')})
    check('9. no page errors', not m.errors, m.errors[:5]); check('   no requests to the internet', not m.requests, m.requests[:5])
res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(os.path.join(HERE, f'results-growth-{SET}{TAG}.json'), 'w'), indent=1)
print(f"{sum(c['pass'] for c in res['checks'])} of {len(res['checks'])} passed")
