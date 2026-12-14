"""play.py (Frostcrown Peaks, Dec 14, 2026; made from tests/northwood/play.py, Mirrormere's growth.py before it): the
growing, the whiteout, the Rite of the Frozen Rings and Ember-in-Hand in the real page, on the laptop setting (mouse and
keys) and the phone setting (touch), as a player does them: the first camp altar raised and the altar set there (the
page's own action button); the whiteout at the wall, pictured, with its numbers (is the ground under her feet still
readable on the phone?); the great altar's words in the dome; the rite opened at the rings and answered by tapping the
real ring buttons in the plain way (each ring thawed then turned home, outer to inner: tests/frostcrown/rite_test.mjs);
Ember-in-Hand chosen and cast with the Cast button (F on the laptop) beside an ice wall and at the whiteout, pictured; the
great altar lit (level 16), the way on, the end card. Pictures go to docs/frostcrown/pictures/, numbers to
tests/frostcrown/results-play-<setting>.json.
The same walk-through runs in node too: tests/frostcrown/headless.mjs.
    python3 -I tests/frostcrown/play.py [laptop|phone]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
def bright(path): return round(ImageStat.Stat(Image.open(path).convert('L')).mean[0], 1)
def contrast(path): return round(ImageStat.Stat(Image.open(path).convert('L')).stddev[0], 1)      # how much the picture still shows (0: one flat colour)
def act(m, touch):
    if touch: m.pg.tap('#gAct')
    else: m.pg.keyboard.press('KeyE')
def cast(m, touch):
    if touch: m.pg.tap('#bCast')
    else: m.pg.keyboard.press('KeyF')
PLAIN = ['Outer ring'] * 4 + ['Middle ring'] * 3 + ['Inner ring'] * 3      # the plain way through the rite (10 presses)
ONLY = sys.argv[1] if len(sys.argv) > 1 else None      # (wave 2: one setting a run, so each run stays under 10 minutes)
for name, size, touch in (('laptop', (960, 540), False), ('phone', (412, 915), True)):
    if ONLY and name != ONLY: continue
    R = {'setting': name}
    with Mere(name, size, touch=touch, mobile=touch, extra='&fresh') as m:
        g = lambda code: m.js('() => { const M = __M(), G = M.growth, C = M.cast, E = M.edge, W = M.world; return ' + code + '; }')
        R['arrive'] = g('({ level: G.st.level, xp: G.st.xp, problems: G.arriveProblems, stopped: G.A.barOf(G.st).stopped })')
        # the first camp altar: raised, then the altar set there
        c1 = g("(o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'lesser' && o.n === 1))")
        m.park(c1['x'] + 1.5, c1['z'] + 1.5, 0); m.step(8)
        R['camp_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(40)
        R['camp_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(70)
        m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }"); m.step(6)
        R['set_at'] = g('(G.A.setAltar(G.st) || {}).at')
        # the whiteout at the wall, south of the landing: pictures looking out (into it) and back (the way back)
        sp = g("(() => { const L = W.P.landing; for (let r = 0; r < 400; r++) if (W.edgeD(L.x, L.z + r) > 0.95) return { x: L.x, z: L.z + r }; return null; })()")
        m.park(sp['x'], sp['z'], 0); m.step(30)
        m.shot(os.path.join(OUT, f'{name}-whiteout-out.jpg')); R['whiteout'] = g('E.numbers()')
        m.park(sp['x'], sp['z'], math.pi); m.step(10); m.shot(os.path.join(OUT, f'{name}-whiteout-back.jpg'))
        R['whiteout_pictures'] = {k: {'brightness': bright(os.path.join(OUT, f'{name}-whiteout-{k}.jpg')), 'contrast': contrast(os.path.join(OUT, f'{name}-whiteout-{k}.jpg'))} for k in ('out', 'back')}
        # the great altar, dark, in the observatory's dome
        ga = g("(o => ({ x: o.x, z: o.z }))(G.sites.find(o => o.kind === 'great'))"); face = g('M.marks.O.face')
        gx, gz = ga['x'] + math.sin(face) * 2.4, ga['z'] + math.cos(face) * 2.4
        m.park(gx, gz, face + math.pi); m.step(8)
        R['great_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(10); R['great_line'] = g('G.greatLine()')
        m.shot(os.path.join(OUT, f'{name}-great-unlit.jpg'))
        # the rite at the rings, through its own buttons
        ra = g('({ x: C.rite.at.x, z: C.rite.at.z })')
        m.park(ra['x'] + 1, ra['z'] + 1, math.atan2(-1, -1)); m.step(8)
        R['rings_label'] = g('G.label(G.lastNear)'); act(m, touch); m.step(4)
        m.shot(os.path.join(OUT, f'{name}-rite-open.jpg'), settle=2)
        for b in PLAIN:
            m.step(2); time.sleep(1.0)      # (the rings' own moves take a moment: the panel waits up to 0.95 s)
            loc = m.pg.locator('#chRite button', has_text=b)
            (loc.first.tap if touch else loc.first.click)()
        m.step(10); time.sleep(2); m.step(10)
        R['rite'] = m.js('() => __M().cast.rite.summary()'); R['learned'] = g("['io', 'kore'].map(k => G.st.witches[k].learned.includes('emberInHand'))")
        m.js("() => { const b = document.querySelector('#chRite .leave'); if (b) b.click(); }"); m.step(10)
        m.shot(os.path.join(OUT, f'{name}-rings-thawed.jpg'))
        # Ember-in-Hand beside an ice wall, then at the whiteout
        iw = g("(() => { const K = W.kinds.icewall, c = W.P.cave, L = W.P.landing; let b = null; K.items.forEach(it => { const d = Math.hypot(it[0] - L.x, it[2] - L.z); if (Math.hypot(it[0] - c.x, it[2] - c.z) > 20 && (!b || d < b.d)) b = { x: it[0], z: it[2], d }; }); return b; })()")
        m.park(iw['x'] + 3, iw['z'] + 3, math.atan2(-3, -3)); m.step(8); m.shot(os.path.join(OUT, f'{name}-icewall.jpg'))
        m.js("() => __M().cast.pick('emberInHand')"); cast(m, touch); m.step(45)
        m.shot(os.path.join(OUT, f'{name}-ember-melt.jpg')); R['ember'] = g('({ ember: C.ember, hold: E.hold, melted: C.melted })')
        m.park(sp['x'], sp['z'], 0); m.step(30); m.shot(os.path.join(OUT, f'{name}-ember-whiteout.jpg'))
        R['ember_whiteout'] = {**g('E.numbers()'), 'brightness': bright(os.path.join(OUT, f'{name}-ember-whiteout.jpg')), 'contrast': contrast(os.path.join(OUT, f'{name}-ember-whiteout.jpg'))}
        # step 4: the great altar asks the Rime Orrery cut loose first (frost_levels.json asks.rimeOrrery); no fights on this
        # run (the gate's own test is fights_page.py), so it is counted won here as frost_fight.js finish does
        R['great_asks_orrery'] = g("G.greatState().missing.map(x => x.what)")
        g("(G.rimeOrreryBeaten = true, G.bosses = { ...(G.bosses || {}), rimeOrrery: 'medium' }, true)")
        # the great altar lit: level 16, the way on, the end card
        m.park(gx, gz, face + math.pi); m.step(8)
        R['great_label_after'] = g('G.label(G.lastNear)'); act(m, touch); m.step(200)
        m.js("() => { const b = document.querySelector('#gb [data-a=done]'); if (b) b.click(); }"); m.step(6)
        R['lit'] = g('({ level: G.st.level, great: G.st.great.frostcrown, eased: G.eased, edge: G.edge && { x: Math.round(G.edge.x), z: Math.round(G.edge.z) } })')
        m.shot(os.path.join(OUT, f'{name}-great-lit.jpg'))
        e = g('G.edge'); k = (e['r'] - 15) / e['r']
        m.park(e['from']['x'] + (e['x'] - e['from']['x']) * k, e['from']['z'] + (e['z'] - e['from']['z']) * k, math.radians(180 - 153.3)); m.step(30)
        m.shot(os.path.join(OUT, f'{name}-way-on.jpg')); R['way_on'] = g('E.numbers()')
        k = (e['r'] + 40) / e['r']; m.park(e['from']['x'] + (e['x'] - e['from']['x']) * k, e['from']['z'] + (e['z'] - e['from']['z']) * k, 0); m.step(20)
        R['end_card'] = m.js("() => !!document.getElementById('gEnd')"); m.shot(os.path.join(OUT, f'{name}-end-card.jpg'))
        R['errors'] = m.errors[:10]
        R['pass'] = R['set_at'] == g("G.sites.find(o => o.kind === 'lesser' && o.n === 1).id") and R['rite']['solved'] and all(R['learned']) and R['ember']['melted'] > 0 and R['lit']['level'] == 16 and R['end_card'] and not R['errors']
    print(name, json.dumps(R)[:1500], flush=True)
    json.dump(R, open(os.path.join(HERE, f'results-play-{name}.json'), 'w'), indent=1)
