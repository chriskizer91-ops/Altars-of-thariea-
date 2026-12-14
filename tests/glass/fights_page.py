"""fights_page.py: the Glass Desert, step 4, in the real page (Dec 14, 2026). Copied from Mirrormere's
tests/mirrormere/fights_page.py, shortened to fit one run of the shared browser (about 10 minutes): one setting a run.
    flock /home/claude/work/browser/chrome.lock python3 -I tests/glass/fights_page.py laptop    (or phone: 412 x 915, touch)
  1. the animals: how many, Old Sounding in the dunes; a picture of a cursed animal
  2. a random fight (two snarls), played by taps on the fight's own menu to the end, back to the same spot (pictures)
  3. the gate: level 19 and the Rite of the Glass (the test switches), near the Old Burn the Hourglass rises; "How hard?"
     (picture); Not yet: it sinks; back again, Medium; the fight played by taps (Blade at the roots, spells at the wrap, a
     great ritual at the bulb, Sandglass when the bars run slow, a heal when light is low) with pictures; the great altar
     asks for the Hourglass before, and not after
Writes tests/glass/results-fights-page-<setting>.json and pictures docs/glass/pictures/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Glass
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'glass', 'pictures'); os.makedirs(SH, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
res = {'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'setting': NAME}
T0 = time.time()
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, '(%ds)' % (time.time() - T0), flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } const l = document.getElementById('lesson'); if (l) l.classList.add('gone'); }"
SUM = "() => __M().fight().summary()"
# what she taps (the 'cards' play tester): a heal when light is low, Sandglass when the bars run slow or its bar says
# it Turns over next, Blade at a part
# that takes Blade, a great ritual at a part that takes one, else the spell with the biggest number on its card
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  const sand = ch.find(c => c.kind === 'time'), u = live[0], tn = u && u.spec.turnEvery && (u.turns + 1) % u.spec.turnEvery === 0; if (sand && (C.slowW || tn)) return sand.id;
  if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    tris = {}
    def shot(n):
        T(QUIET); r = m.step(2); time.sleep(0.2)
        m.pg.screenshot(path=os.path.join(SH, 'fight-%s-%s.jpg' % (NAME, n)), type='jpeg', quality=85, timeout=180000)
        tris[n] = r['tris']
    def play(shots=None, limit=900, want=('hurt', 'cut', 'part', 'great', 'turn', 'sandglass')):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    c = T(CHOOSE)
                    if shots and 'menu' not in seen: seen.add('menu'); shot(shots + '-menu')
                    tap('#ffMenu button[data-sp="%s"]' % c); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in want and ev['what'] not in seen and time.time() - T0 < 480: seen.add(ev['what']); T(RUN, 12); shot(shots + '-' + ev['what'])
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals
    b = T("() => __M().beasts().summary()")
    check('the desert\'s animals are on the land (fennecs, oryx, vipers, scorpions, moths), most of them cursed', b and b['total'] >= 15 and b['cursed'] >= 12, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    check('Old Sounding is in the open dunes, cursed', b and b['sounding'] and b['sounding']['cursed'], b and b['sounding'])
    one = T("() => { const M = __M(), C = M.beasts().C, p = M.player.pos; const c = C.list.filter(c => c.cursed && !c.great && c.S.ground !== 'fly').sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return c ? { sp: c.sp, x: c.x, z: c.z } : null; }")
    if one:
        T("(c) => { const M = __M(); M.beasts().noAllyHelp = true; M.park(c.x - 9, c.z, Math.PI / 2, 0.15); }", one); T(RUN, 30)
        T("(c) => { const M = __M(), a = M.beasts().C.list.find(k => k.sp === c.sp && Math.hypot(k.x - c.x, k.z - c.z) < 20); if (a) M.S.freeCam = { pos: [a.x + 3.2, a.y + 1.6, a.z + 3.2], look: [a.x, a.y + 0.3, a.z] }; }", one); T(RUN, 2)
        shot('0-animal-' + one['sp']); m.nofree()
        on = T("(c) => { const M = __M(), C = M.beasts().C, a = C.list.find(k => k.sp === c.sp && Math.hypot(k.x - c.x, k.z - c.z) < 20); return a && a.root ? { y: +(a.root.position.y - M.world.h(a.x, a.z)).toFixed(2), built: !!a.model } : null; }", one)
        check('a cursed ' + one['sp'] + ' is drawn on the sand (not floating, not sunk)', on and on['built'] and abs(on['y']) < 0.8, on)
    T("() => { const M = __M(); for (const c of M.beasts().C.list) c.cursed && !c.great && M.beasts().C.setFree(c, true); }")      # (no animals in the way of the fights)
    # ---------------------------------------------------------------- 2. a random fight: two snarls
    land = T("() => { const M = __M(), W = M.world, F = M.fight(), g = F.glassAt; for (let r = 200; r < 700; r += 20) for (let a = 0; a < 6.28; a += 0.3) { const x = W.SPAWN.x + Math.cos(a) * r, z = W.SPAWN.z + Math.sin(a) * r; if (W.wallDist(x, z) > 90 && Math.hypot(x - g.x, z - g.z) > 120 && F.allowedHere({ ground: true, pos: { x, z }, faint: 0 })) return [x, z]; } return null; }")
    check('open sand found for a random fight', land is not None, land)
    if land:
        T("([x, z]) => { const M = __M(); M.park(x, z, 0); }", land); T(RUN, 6)
        before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
        T("() => { __M().fight().start('snarls', { pack: 2 }); }"); time.sleep(0.5); T(RUN, 20)
        s = T(SUM)
        check('a random fight: two snarls, staged', s['open'] and len(s['foes']) == 2, s['foes'])
        shot('1-snarls')
        s, taps = play(shots='1')
        after = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
        check('it ends and she is back where she was', s['result'] in ('won', 'fled', 'lost') and (s['result'] == 'lost' or sum((a - b) ** 2 for a, b in zip(after, before)) ** 0.5 < 1.5), {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 3. the gate: the Hourglass
    T("() => { const G = __M().growth; for (let i = 0; i < 3 && G.st.level < 19; i++) G.quickLevel(); G.quickRites(); }")
    lv = T("() => [__M().growth.st.level, __M().growth.st.rites]")
    g0 = T("() => __M().growth.greatState()")
    check('at level 19 with the rite done, the great altar asks for the Hourglass first', lv[0] == 19 and 'glass' in lv[1] and any(x['what'] == 'hourglass' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    near = "() => { const M = __M(), F = M.fight(), g = F.glassAt, t = F.townAt, d = Math.hypot(t.x - g.x, t.z - g.z) || 1; M.park(g.x + (t.x - g.x) / d * 30, g.z + (t.z - g.z) / d * 30, Math.atan2(g.x - t.x, g.z - t.z)); for (const w of [M.player, M.ally]) w.light = 100; }"
    T(near)
    for k in range(80):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check('near the Old Burn\'s floor the Hourglass rises, and "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['glass'])
    LOOKGLASS = "() => { const M = __M(), F = M.fight(), g = F.glassAt, p = M.player.pos, d = Math.hypot(g.x - p.x, g.z - p.z) || 1, y = M.world.h(p.x, p.z); M.S.freeCam = { pos: [p.x - (g.x - p.x) / d * 6, y + 5, p.z - (g.z - p.z) / d * 6], look: [g.x, M.world.h(g.x, g.z) + 6, g.z] }; }"
    T(LOOKGLASS); shot('2-how-hard'); m.nofree()
    tap('#bossPick button.not'); T(RUN, 6)
    check('Not yet: it sinks back into the sand', T(SUM)['glass']['state'] == 'under' and not T("() => __M().fight().open"), T(SUM)['glass'])
    T("() => { const M = __M(), g = M.fight().glassAt; M.park(g.x + 120, g.z, 0); }"); T(RUN, 6); T(near)
    for k in range(80):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 20)
    s = T(SUM)
    check('Medium: the gate opens: the Hourglass, its roots in front', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'hourglass' and s['foes'][0]['part'] == 'roots', s)
    shot('3-hourglass')
    s, taps = play(shots='4', limit=1400)
    ev = T("() => __M().fight().events.map(e => e.what)")
    check('in the gate it Turned, and Sandglass was cast', 'turn' in ev and 'sandglass' in ev, {k: ev.count(k) for k in ('turn', 'slowed', 'turnHeld', 'sandglass', 'part')})
    cut = T("() => __M().growth.hourglassCut")
    check('Medium played by taps: the Hourglass cut loose, or lost and it sank back', cut or s['glass']['state'] == 'under', {'result': s['result'], 'glass': s['glass'], 'cut': cut, 'taps': taps})
    if cut:
        T(RUN, 60); T(near); T(RUN, 30); T(LOOKGLASS); shot('5-after'); m.nofree()
        g1 = T("() => __M().growth.greatState()")
        check('after it, the great altar no longer asks for the Hourglass', not any(x['what'] == 'hourglass' for x in g1['missing']), g1['missing'])
        check('Medium is kept for the journey', T("() => __M().growth.bosses.hourglass") == 'medium')
    res['tris'] = tris
    res['errors'] = m.errors[:10]
    check('no page errors', not m.errors, m.errors[:5])

if NAME == 'phone':
    with Glass('phone', (412, 915), touch=True, mobile=True, extra='&creatures&fights') as m: res['load'] = round(m.load); run(m, True)
else:
    with Glass('laptop', (1280, 720), extra='&creatures&fights') as m: res['load'] = round(m.load); run(m, False)
res['seconds'] = round(time.time() - T0)
json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % NAME), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']), 'in', res['seconds'], 's')
