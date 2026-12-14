"""play.py (Northwood, Dec 14, 2026; made from tests/mirrormere/growth.py and cast_3b.py's way): the growing, the Owl's Rite
and Owl's Eye in the real page, on the laptop setting (mouse and keys) and the phone setting (touch), as a player does
them: the first camp altar raised and the altar set there (the page's own action button); the great altar's words; the
rite opened at the perch, one wrong answer, then both songs answered by tapping the real tine buttons in the order the owl
called (read from the panel's marks, as a player watching would); Owl's Eye chosen and cast with the Cast button (F on the
laptop), a picture before and while it lasts and their brightness; the great altar lit (level 11), the way on, the end
card. Pictures go to docs/northwood/pictures/, numbers to tests/northwood/results-play-<setting>.json.
NOT RUN YET (no browser that draws 3D here on Dec 14). The same walk-through runs in node now: tests/northwood/play_test.mjs.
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
        g = lambda code: m.js('() => { const M = __M(), G = M.growth, C = M.cast; return ' + code + '; }')
        R['arrive'] = g('({ level: G.st.level, xp: G.st.xp, problems: G.arriveProblems, stopped: G.A.barOf(G.st).stopped })')
        c1 = g("G.sites.find(o => o.kind === 'lesser' && o.n === 1)" + ".x !== undefined ? (o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'lesser' && o.n === 1)) : null")
        m.park(c1['x'] + 1.5, c1['z'] + 1.5, 0); m.step(8)
        R['camp_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(40)
        R['camp_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(70)
        m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }"); m.step(6)
        R['set_at'] = g('(G.A.setAltar(G.st) || {}).at')
        ga = g("(o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'great'))"); pe = g('({ x: C.rite.at.x, z: C.rite.at.z })')
        dx, dz = ga['x'] - pe['x'], ga['z'] - pe['z']; l = math.hypot(dx, dz)
        m.park(ga['x'] + dx / l * 4, ga['z'] + dz / l * 4, math.atan2(-dx, -dz)); m.step(8)
        R['great_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(10); R['great_line'] = g('G.greatLine()')
        m.shot(os.path.join(OUT, f'{name}-great-unlit.jpg'))
        m.park(pe['x'] + 2, pe['z'] + 2, math.atan2(-2, -2)); m.step(8)
        R['perch_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(4)
        m.shot(os.path.join(OUT, f'{name}-rite-open.jpg'), settle=2)
        def wait_turn():
            for _ in range(400):
                s = m.js('() => __M().cast.rite.summary()'); m.step(1)
                if not s['busy'] or s['solved']: return s
                time.sleep(0.05)
            return s
        s = wait_turn(); R['songs'] = m.js('() => __M().cast.rite.songs')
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
        m.park(ga['x'] + dx / l * 4, ga['z'] + dz / l * 4, math.atan2(-dx, -dz)); m.step(8)
        R['great_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(200)
        m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }"); m.step(6)
        R['lit'] = g('({ level: G.st.level, great: G.st.great.northwood, eased: G.eased, edge: G.edge && { x: Math.round(G.edge.x), z: Math.round(G.edge.z) } })')
        m.shot(os.path.join(OUT, f'{name}-great-lit.jpg'))
        R['errors'] = m.errors[:10]
        R['pass'] = R['set_at'] == g("G.sites.find(o => o.kind === 'lesser' && o.n === 1).id") and R['rite']['solved'] and all(R['learned']) and R['lit']['level'] == 11 and not R['errors']
    print(name, json.dumps(R)[:1500], flush=True)
    json.dump(R, open(os.path.join(HERE, f'results-play-{name}.json'), 'w'), indent=1)
