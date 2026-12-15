"""play.py (Northwood, Dec 14, 2026; made from tests/mirrormere/growth.py and cast_3b.py's way): the growing, the Owl's Rite
and Owl's Eye in the real page, on the laptop setting (mouse and keys) and the phone setting (touch), as a player does
them: the first camp altar raised and the altar set there (the page's own action button); the great altar's words; the
rite opened at the perch, one wrong answer, then both songs answered by tapping the real tine buttons in the order the owl
called (read from the panel's marks, as a player watching would); Owl's Eye chosen and cast with the Cast button (F on the
laptop), a picture before and while it lasts and their brightness; the great altar lit (level 11), the way on, the end
card. Pictures go to docs/northwood/pictures/, numbers to tests/northwood/results-play-<setting>.json.
Run in the test browser Dec 14 (steps without drawing; pictures draw 3 frames). The same walk-through runs in node: tests/northwood/play_test.mjs.
    python3 -I tests/northwood/play.py [laptop|phone]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
def bright(path): return round(ImageStat.Stat(Image.open(path).convert('L')).mean[0], 1)
def act(m, touch):
    if touch: m.pg.tap('#gAct')
    else: m.pg.keyboard.press('KeyE')
for name, size, touch in (('laptop', (960, 540), False), ('phone', (412, 915), True)):
    if sys.argv[1:] and name not in sys.argv[1:]: continue      # (one setting a run keeps each run under 10 minutes)
    R = {'setting': name}
    with Mere(name, size, touch=touch, mobile=touch, extra='&fresh') as m:
        m.step = lambda n=1, dt=1 / 30: m.js('([n, dt]) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(dt); M.S.noDraw = false; return true; }', [n, dt])      # (Dec 14 browser: steps without drawing; a picture draws its own frames)
        _shot = m.shot
        def shot(path, settle=3):
            r = m.js('(n) => { const M = __M(); for (let i = 0; i < n; i++) M.frame(1 / 30); return { tris: M.renderer.info.render.triangles, calls: M.renderer.info.render.calls }; }', settle)
            m.pg.screenshot(path=path, type='jpeg', quality=85, timeout=180000); return r
        m.shot = shot
        def until(cond, secs=12):      # (the page's panels wait in real time: step and wait until cond holds)
            t = time.time()
            while time.time() - t < secs:
                m.step(6)
                if m.js('() => { const M = __M(), G = M.growth, C = M.cast; return !!(' + cond + '); }'): return True
                time.sleep(0.25)
            return False
        def done_btn():
            until("document.querySelector('#gb [data-a=done]')", 10)
            m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }"); m.step(6)
        g = lambda code: m.js('() => { const M = __M(), G = M.growth, C = M.cast; return ' + code + '; }')
        R['arrive'] = g('({ level: G.st.level, xp: G.st.xp, problems: G.arriveProblems, stopped: G.A.barOf(G.st).stopped })')
        c1 = g("G.sites.find(o => o.kind === 'lesser' && o.n === 1)" + ".x !== undefined ? (o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'lesser' && o.n === 1)) : null")
        m.park(c1['x'] + 1.5, c1['z'] + 1.5, 0); m.step(8)
        R['camp_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(40)
        until('G.label(G.lastNear) === "Set my altar"', 8)
        R['camp_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(70)
        done_btn(); until('G.lastNear', 8)
        R['set_at'] = g('(G.A.setAltar(G.st) || {}).at')
        ga = g("(o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'great'))"); pe = g('({ x: C.rite.at.x, z: C.rite.at.z })')
        dx, dz = ga['x'] - pe['x'], ga['z'] - pe['z']; l = math.hypot(dx, dz)
        m.park(ga['x'] + dx / l * 4, ga['z'] + dz / l * 4, math.atan2(-dx, -dz)); m.step(8); until('G.lastNear', 8)
        R['great_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(10); R['great_line'] = g('G.greatLine()')
        m.shot(os.path.join(OUT, f'{name}-great-unlit.jpg'))
        m.park(pe['x'] + 2, pe['z'] + 2, math.atan2(-2, -2)); m.step(8); until('G.lastNear', 8)
        R['perch_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(4)
        m.shot(os.path.join(OUT, f'{name}-rite-open.jpg'), settle=2)
        def wait_turn():
            for _ in range(400):
                s = m.js('() => __M().cast.rite.summary()'); m.step(1)
                if s['solved'] or (s['song'] and not s['busy']): return s      # (the panel opens, then the owl calls after 0.6 s)
                time.sleep(0.05)
            return s
        R['perch_open'] = m.js('() => __M().cast.rite.open')
        R['why_no_prompt'] = g("({ talking: !!M.S.talking, fight: !!(G.fight && G.fight.open), gear: G.ui.gear.isOpen(), rite: C.rite.open, near: G.nearest() && G.nearest().what, hold: !!M.S.hold })")
        s = wait_turn()
        if not s['song']: print(name, 'the rite did not open', json.dumps(R)[:1500], m.errors[:5], flush=True); sys.exit(1)
        R['songs'] = m.js('() => __M().cast.rite.songs')
        wrong = 'short' if s['song'][0] == 'long' else 'long'
        (m.pg.tap if touch else m.pg.click)(f'#chRite [data-tine={wrong}]'); R['misses'] = m.js('() => __M().cast.rite.misses')
        for r in range(2):
            s = wait_turn()
            for k in list(s['song']):
                wait_turn(); (m.pg.tap if touch else m.pg.click)(f'#chRite [data-tine={k}]')
        m.step(10); time.sleep(3); m.step(10)
        R['rite'] = m.js('() => __M().cast.rite.summary()'); R['learned'] = g("['io', 'kore'].map(k => G.st.witches[k].learned.includes('owlsEye'))")
        m.shot(os.path.join(OUT, f'{name}-before-owlseye.jpg')); b0 = bright(os.path.join(OUT, f'{name}-before-owlseye.jpg'))
        if touch: m.pg.tap('#bCast')
        else: m.pg.keyboard.press('KeyF')
        m.step(60); m.shot(os.path.join(OUT, f'{name}-owlseye.jpg')); b1 = bright(os.path.join(OUT, f'{name}-owlseye.jpg'))
        R['owlseye'] = {'brightness_before': b0, 'brightness_during': b1, 'cast': m.js('() => __M().cast.summary().owl'), 'dark': m.js('() => __M().S.dark')}
        g('(G.bareCrownCut = true, G.bosses = { ...(G.bosses || {}), bareCrown: "medium" }, true)')      # (step 4: the great altar asks the Bare Crown first; its fight is fights_page.py's)
        until('!C.rite.open', 8)
        m.park(ga['x'] + dx / l * 4, ga['z'] + dz / l * 4, math.atan2(-dx, -dz)); m.step(8); until('G.lastNear', 8)
        R['great_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(20)
        until("document.querySelector('#gb [data-a=done]')", 25); done_btn()
        R['lit'] = g('({ level: G.st.level, great: G.st.great.northwood, eased: G.eased, edge: G.edge && { x: Math.round(G.edge.x), z: Math.round(G.edge.z) } })')
        m.shot(os.path.join(OUT, f'{name}-great-lit.jpg'))
        R['errors'] = m.errors[:10]
        R['pass'] = R['set_at'] == g("G.sites.find(o => o.kind === 'lesser' && o.n === 1).id") and R['rite']['solved'] and all(R['learned']) and R['lit']['level'] == 11 and not R['errors']
    print(name, json.dumps(R)[:1500], flush=True)
    json.dump(R, open(os.path.join(HERE, f'results-play-{name}.json'), 'w'), indent=1)
