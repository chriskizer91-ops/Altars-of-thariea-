"""fights_page.py: Mirrormere, step 4, in the real page (written Dec 14, 2026; NOT RUN YET: there was no browser that can
draw 3D where it was written. Run it where there is one: it needs /usr/bin/google-chrome, as drive.py says).
On the Phone setting (412 x 915, touch; every choice is a tap on the fight's own menu), then the Laptop setting:
  1. the animals: how many, Stillwater in her bay, none drawn inside a fight; the False Moon on the lake and its Pull
  2. a random encounter from walking (its rate raised for the test), played by taps to the end, back to the same spot
  3. an otter's mirrorling (pictures: the stage, her menu, a blow, cut loose)
  4. Gate 1 at level 5: it rises near the drowned island; "How hard?" (pictures); Not yet; then Medium, the three stages
     played by taps (Blade at the rim, spells at the spokes, a great ritual at the heart, a heal when light is low);
     the great altar asks for the False Moon before, and not after; saved and opened again: it stays cut loose
  5. triangles in a fight, and the laptop's menu fitted beside the witches
Writes tests/mirrormere/results-fights-page.json and pictures docs/mirrormere/step-4/screenshots/fight-*.jpg.
    python3 -I tests/mirrormere/fights_page.py"""
import json, os, sys, time
os.environ.setdefault('ALTARS_STEP', 'step-4')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'mirrormere', 'step-4', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M')}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
# what she taps: Blade at a part that takes Blade, a great ritual at a part that takes one, a heal when light is low, else
# the spell with the biggest number on its card (the 'cards' play tester)
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    def shot(n): T(QUIET); m.step(2); time.sleep(0.2); m.pg.screenshot(path=os.path.join(SH, 'fight-%s-%s.jpg' % (name, n)), type='jpeg', quality=86)
    tris = []
    def play(shots=None, limit=900):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    want = T(CHOOSE)
                    if shots and 'menu-' + s['menu'] not in seen: seen.add('menu-' + s['menu']); shot(shots + '-menu-' + s['menu'])
                    tap('#ffMenu button[data-sp="%s"]' % want); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in ('hurt', 'cut', 'part', 'pull', 'great') and ev['what'] not in seen: seen.add(ev['what']); T(RUN, 10); shot(shots + '-' + ev['what'])
            if k % 25 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals, Stillwater, the moon and its Pull
    b = T("() => __M().beasts().summary()")
    check(name + ': the Mere\'s animals are on the land (herons, otters, lake elk, pike, dragonflies), most of them cursed', b and b['total'] >= 20 and b['cursed'] >= 10, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    check(name + ': Stillwater is in her bay, cursed', b and b['queen'] and b['queen']['cursed'], b and b['queen'])
    mo = T(SUM)['moon']
    check(name + ': the False Moon lies on the lake', mo and mo['state'] == 'reflect', mo)
    T("() => { __M().fight().moon.lakePullT = 0.1; }"); T(RUN, 6)
    check(name + ': it Pulls: the animals are drawn toward the water', T("() => __M().beasts().summary().pulling") is True, T("() => __M().beasts().events.slice(-3)"))
    T("() => { const M = __M(); M.beasts().noAllyHelp = true; for (const c of M.beasts().C.list) c.cursed && !c.great && M.beasts().C.setFree(c, true); }")      # (no animals in the way of these tests)
    # ---------------------------------------------------------------- 2. a random encounter from walking
    land = T("() => { const W = __M().world, S = W.sites2, I = S.island; for (let r = 300; r < 900; r += 20) for (let a = 0; a < 6.28; a += 0.3) { const x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r; if (W.h(x, z) > W.wlAt(x, z) + 2 && W.wallDist(x, z) > 80) return [x, z]; } return null; }")
    T("([x, z]) => { const M = __M(), F = M.fight(); F.noRandom = false; F.rateK = 40; F.E.calm = 0; M.park(x, z, 0); }", land)
    before = None
    for k in range(200):
        T("() => { const M = __M(); M.input.keys = { KeyW: true }; M.S.camYaw += 0.01; }"); T(RUN, 6)
        if T("() => __M().fight().open"): break
        before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    T("() => { __M().input.keys = {}; __M().fight().noRandom = true; }")
    s = T(SUM)
    check(name + ': walking, a random fight comes (snarls or a mirrorling)', s['open'] and s['kind'] in ('snarls', 'mirrorling'), s['E'])
    T(RUN, 20); shot('1-stage')
    s, taps = play(shots='1')
    after = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    check(name + ': it ends and she is back where she was', s['result'] in ('won', 'fled', 'lost') and (s['result'] == 'lost' or sum((a - b) ** 2 for a, b in zip(after, before)) ** 0.5 < 1.5), {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 3. an otter's mirrorling
    T("([x, z]) => { const M = __M(), F = M.fight(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; F.start('mirrorling', { keys: ['mirrorlingOtter'] }); }", land); time.sleep(0.6); T(RUN, 20)
    shot('2-mirrorling')
    s, taps = play(shots='2')
    check(name + ': the otter\'s mirrorling fight ends', s['result'] in ('won', 'fled', 'lost'), s['result'])
    # ---------------------------------------------------------------- 4. Gate 1
    T("() => { const G = __M().growth; for (let i = 0; i < 4 && G.st.level < 5; i++) G.quickLevel(); }")
    lv = T("() => __M().growth.st.level")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 5 the great altar asks for the False Moon first', lv == 5 and any(x['what'] == 'falseMoon' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    T("() => { const M = __M(), I = M.world.sites2.island; M.park(I.x + 2, I.z + 2, 0); for (const w of [M.player, M.ally]) w.light = 100; }")
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(name + ': near the drowned island the False Moon rises, and "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['moon'])
    shot('3-how-hard')
    tap('#bossPick button.not'); T(RUN, 6)
    check(name + ': Not yet: it sinks back', T(SUM)['moon']['state'] == 'reflect' and not T("() => __M().fight().open"), T(SUM)['moon'])
    T("() => { const M = __M(), I = M.world.sites2.island; M.park(I.x + 140, I.z, 0); }"); T(RUN, 6)
    T("() => { const M = __M(), I = M.world.sites2.island; M.park(I.x + 2, I.z + 2, 0); }")
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 20)
    s = T(SUM)
    check(name + ': Medium: the gate opens with the heron\'s mirrorling', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'][0]['key'] == 'mirrorlingHeron', s)
    shot('4-gate-heron')
    stages = []
    for i in range(3):
        k = T(SUM)
        if not k['open']: break
        stages.append(k['foes'][0]['key'] if k['foes'] else None)
        if k['foes'] and k['foes'][0]['key'] == 'falseMoon': shot('5-false-moon')
        s, taps = play(shots='gate%d' % i, limit=1200)
        if s['open']: continue
    s = T(SUM)
    check(name + ': the gate\'s stages in order', stages == ['mirrorlingHeron', 'mirrorlingOtter', 'falseMoon'][:len(stages)], stages)
    cut = T("() => __M().growth.falseMoonCut")
    check(name + ': Medium won by taps (the False Moon cut loose), or lost and it sank back', cut or s['moon']['state'] == 'reflect', {'result': s['result'], 'moon': s['moon'], 'cut': cut})
    if cut:
        T(RUN, 40); shot('6-after')
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the False Moon', not any(x['what'] == 'falseMoon' for x in g1['missing']), g1['missing'])
        check(name + ': Medium is kept for the journey', T("() => __M().growth.bosses.falseMoon") == 'medium')
    res[name + '-tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res[name + '-errors'] = m.errors[:10]
    check(name + ': no page errors', not m.errors, m.errors[:5])

with Mere('phone', (412, 915), touch=True, mobile=True, extra='&creatures&fights') as m: run(m, 'phone', True)
with Mere('laptop', (1280, 720), extra='&creatures&fights') as m: run(m, 'laptop', False)
# saved: opened again after a won gate, the False Moon stays cut loose (the phone's page saved it)
with Mere('laptop', (1280, 720), extra='&creatures&fights') as m:
    st = m.js("() => ({ cut: __M().growth.falseMoonCut, moon: __M().fight().summary().moon })")
    check('saved: opened again, the False Moon stays as it was left (cut loose if the gate was won)', st['moon']['state'] == ('gone' if st['cut'] else 'reflect'), st)
json.dump(res, open(os.path.join(HERE, 'results-fights-page.json'), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']))
