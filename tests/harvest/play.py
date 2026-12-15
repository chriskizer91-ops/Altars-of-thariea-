"""play.py (Harvest Downs, Dec 14, 2026; made from tests/northwood/play.py): the growing, the Rite of the Last Sheaf,
Thistledown and the way on, in the real page, on the laptop setting (mouse and keys) and the phone setting (touch), as a
player does them:
  - arrival (level 11, the bar open); the first camp altar raised and the altar set there (the page's own action button,
    E on the laptop, then the build panel's Done)
  - the great altar's words before (level 12 and the Rite of the Last Sheaf)
  - the rite at the brass scales in the great barn: "Begin the rite", the panel's real weight buttons pressed (a wrong
    balance first, all three weights in the right pan, 7 against 13; then the 3 brought round to the left pan, 10 against
    10), the beam left to settle; Thistledown learned by both
  - Harvest Moon cast with the Cast button (F on the laptop), a picture before and while it lasts
  - Thistledown felt: a jump off the great altar's down holding jump, how fast she sinks and how far she goes
  - every place and camp altar visited (level 12), the great altar lit (level 13), the end card past the ford, and
    "Sail on to the Stormwall" (where the page goes and what the journey carries)
Pictures go to docs/harvest/pictures/, numbers to tests/harvest/results-play-<setting>.json.
NOT RUN YET (no browser that draws 3D here on Dec 14). The same walk-through runs in node now: tests/harvest/play_test.mjs.
    node tools/harvest/build.mjs && python3 -I tests/harvest/play.py"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
def bright(path): return round(ImageStat.Stat(Image.open(path).convert('L')).mean[0], 1)
def act(m, touch):
    if touch: m.pg.tap('#gAct')
    else: m.pg.keyboard.press('KeyE')
def done(m):
    m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }")
SETS = [x for x in (('laptop', (960, 540), False), ('phone', (412, 915), True)) if len(sys.argv) < 2 or x[0] in sys.argv[1:]]      # (wave 2: one setting a run, so each run stays under ten minutes in the shared browser; the steps between pictures are not drawn: Mere.quick)
for name, size, touch in SETS:
    R = {'setting': name}
    with Mere(name, size, touch=touch, mobile=touch, extra='&fresh') as m:
        g = lambda code: m.js('() => { const M = __M(), G = M.growth, C = M.cast, A = G.A; return ' + code + '; }')
        press = (lambda sel: m.pg.tap(sel)) if touch else (lambda sel: m.pg.click(sel))
        R['arrive'] = g('({ level: G.st.level, xp: G.st.xp, problems: G.arriveProblems, bar: A.barOf(G.st) })')
        # ---- the first camp altar: raise it, set the altar there
        c1 = g("(o => ({ x: o.x, z: o.z, id: o.id }))(G.sites.find(o => o.kind === 'lesser' && o.n === 1))")
        m.park(c1['x'] + 1.5, c1['z'] + 1.5, 0); m.quick(8)
        R['camp_label'] = g('G.label(G.lastNear)'); act(m, touch); m.quick(40)
        R['camp_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.quick(70)
        m.shot(os.path.join(OUT, f'{name}-set-altar.jpg'), settle=2)
        done(m); m.quick(6)
        R['set_at'] = g('(A.setAltar(G.st) || {}).at')
        # ---- the great altar before the rite
        ga = g("(o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'great'))")
        m.park(ga['x'] + 4, ga['z'], -math.pi / 2); m.quick(8)
        R['great_label'] = g('G.label(G.lastNear)'); act(m, touch); m.quick(10); R['great_line'] = g('G.greatLine()')
        m.shot(os.path.join(OUT, f'{name}-great-unlit.jpg'))
        # ---- the Rite of the Last Sheaf at the scales
        sc = g('({ x: C.rite.at.x, z: C.rite.at.z, yaw: C.rite.at.yaw })')
        side = sc['yaw'] + math.pi / 2
        m.park(sc['x'] + math.sin(side) * 1.6, sc['z'] + math.cos(side) * 1.6, side + math.pi); m.quick(8)
        R['scales_label'] = g('G.label(G.lastNear)'); act(m, touch); m.quick(4)
        R['panel_open'] = g('C.rite.open'); m.shot(os.path.join(OUT, f'{name}-rite-open.jpg'), settle=2)
        btn = lambda i: m.pg.locator('#chRite .act button').nth(i)
        R['buttons'] = m.js("() => [...document.querySelectorAll('#chRite .act button')].map(b => b.textContent)")
        for i in (0, 0, 1, 1, 2, 2): (btn(i).tap if touch else btn(i).click)()      # every weight to the right pan (home -> L -> R)
        m.quick(30)
        R['wrong'] = {**g('C.rite.summary()'), 'status': m.js("() => document.querySelector('#chRite .status').textContent")}
        m.shot(os.path.join(OUT, f'{name}-rite-wrong.jpg'), settle=2)
        for i in (1, 1): (btn(i).tap if touch else btn(i).click)()                   # the 3 round to the left pan (R -> home -> L)
        for _ in range(60):
            m.quick(10)
            if g('C.rite.solved'): break
        m.quick(10); time.sleep(3); m.quick(10)
        R['rite'] = g('C.rite.summary()'); R['learned'] = g("['io', 'kore'].map(k => G.st.witches[k].learned.includes('thistledown'))")
        R['xp_after_rite'] = g('G.st.xp')
        # ---- Harvest Moon
        m.park(ga['x'] + 30, ga['z'], -math.pi / 2); m.quick(4)
        g("(M.player.kind !== 'io' && M.swap(), true)"); g("(C.pick('harvestMoon'), M.player.cd.cast = 0, true)")
        m.shot(os.path.join(OUT, f'{name}-before-harvestmoon.jpg')); b0 = bright(os.path.join(OUT, f'{name}-before-harvestmoon.jpg'))
        if touch: m.pg.tap('#bCast')
        else: m.pg.keyboard.press('KeyF')
        m.quick(30); m.shot(os.path.join(OUT, f'{name}-harvestmoon.jpg')); b1 = bright(os.path.join(OUT, f'{name}-harvestmoon.jpg'))
        R['harvestmoon'] = {'brightness_before': b0, 'brightness_during': b1, 'cast': g("(G.evLog || []).map(e => e.n).includes('cast:harvestMoon')"), 'chosen': g('C.current()')}
        # ---- Thistledown: off the great altar's down, holding jump (laptop: the space bar and W; phone: the jump button)
        if not touch:
            m.park(ga['x'], ga['z'], math.atan2(-ga['x'], -ga['z'])); m.quick(6)
            p0 = g('({ x: M.player.pos.x, y: M.player.pos.y, z: M.player.pos.z })')
            m.pg.keyboard.down('KeyW'); m.pg.keyboard.down('Space')
            track = []
            for _ in range(12):
                m.quick(10); track.append(g('({ x: M.player.pos.x, y: M.player.pos.y, z: M.player.pos.z, vy: M.player.vy, ground: M.player.ground, soar: !!M.player.soar })'))
            m.pg.keyboard.up('Space'); m.pg.keyboard.up('KeyW')
            air = [t for t in track if not t['ground']]
            R['thistledown'] = {'gone_m': round(math.hypot(track[-1]['x'] - p0['x'], track[-1]['z'] - p0['z']), 1), 'dropped_m': round(p0['y'] - track[-1]['y'], 1),
                                'slowest_sink': round(min((t['vy'] for t in air), default=0), 2), 'frames_in_air': len(air) * 10,
                                'note': 'Thistledown should sink at about 1.1 m/s gliding (2.2 without), 1.4 soaring (2.4 without), and go 1.2 times as fast'}
        # ---- every place and camp altar: level 12
        g('(M.S.noDraw = true, G.places.forEach(p => { M.park(p.x, p.z, 0); for (let i = 0; i < 7; i++) M.frame(1 / 30); }), M.S.noDraw = false, true)')
        g("(M.S.noDraw = true, G.sites.filter(o => o.kind === 'lesser' && !o.raised).forEach(o => { M.park(o.x + 1.2, o.z + 1.2, 0); for (let i = 0; i < 7; i++) M.frame(1 / 30); if (G.lastNear && G.label(G.lastNear) === 'Raise the camp altar') G.act(G.lastNear); for (let i = 0; i < 7; i++) M.frame(1 / 30); }), M.S.noDraw = false, true)")
        R['level12'] = g("({ level: G.st.level, bar: A.barOf(G.st), canLight: G.greatState().canLight, missing: G.greatState().missing })")
        # ---- the great altar lit (step 4: it asks for the Gleaner first; beaten here as the fight would, tests/harvest/fights_page.py plays the fight itself)
        R['asks_gleaner'] = g("G.greatState().missing.map(m => m.what)")
        g("(G.gleanerBeaten = true, G.bosses = { ...(G.bosses || {}), gleaner: 'medium' }, true)")
        m.park(ga['x'] + 4, ga['z'], -math.pi / 2); m.quick(8)
        R['great_label_after'] = g('G.label(G.lastNear)'); act(m, touch)
        for _ in range(40):      # (the lighting waits in real time, 0.65 s a candle: let the clock run between the game's steps)
            m.quick(4); time.sleep(1)
            if g('!!G.st.great.harvest && !G.lighting') and m.js("() => !!document.querySelector('#gb [data-a=done]')"): break
        m.quick(10)
        done(m); m.quick(6)
        R['lit'] = g('({ level: G.st.level, great: G.st.great.harvest, eased: G.eased, edge: G.edge && { x: Math.round(G.edge.x), z: Math.round(G.edge.z) } })')
        m.shot(os.path.join(OUT, f'{name}-great-lit.jpg'))
        # ---- out over the ford: the end card, then sail on
        out = g("(() => { const e = G.edge, ux = (e.x - e.from.x) / e.r, uz = (e.z - e.from.z) / e.r; for (let r = e.r - 40; r < e.r + 300; r += 2) { const x = e.from.x + ux * r, z = e.from.z + uz * r; if (M.world.wallDist(x, z) < -6) return { x, z, yaw: Math.atan2(ux, uz) }; } return null; })()")
        if out:
            m.park(out['x'], out['z'], out['yaw']); m.quick(14)
        R['end_card'] = m.js("() => { const d = document.getElementById('gEnd'); return d ? d.innerText.slice(0, 400) : null; }")
        if R['end_card']:
            m.pg.screenshot(path=os.path.join(OUT, f'{name}-end-card.jpg'), type='jpeg', quality=88)
            press('#gEndSail'); time.sleep(4)
            R['sailed'] = {'url': m.pg.url, 'journey': m.js("() => { try { return JSON.parse(localStorage.getItem('altarsOfThariea.journey')); } catch (e) { return String(e); } }")}
        R['errors'] = m.errors[:10]
        R['pass'] = (R['set_at'] == c1['id'] and R['rite']['solved'] and all(R['learned']) and R['level12']['level'] == 12 and R['lit']['level'] == 13
                     and bool(R['end_card']) and not R['errors'])
    print(name, json.dumps(R)[:1800], flush=True)
    json.dump(R, open(os.path.join(HERE, f'results-play-{name}.json'), 'w'), indent=1, default=str)
