"""fights_page.py: Bogmire Fen, step 4, in the real page (headless Chrome, software drawing). One setting a run, so each run
stays under ten minutes in the shared browser:
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/bogmire/fights_page.py laptop
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/bogmire/fights_page.py phone
(Mirrormere's tests/mirrormere/fights_page.py, for the fen.) What it does, every choice a tap (or a click) on the fight's own menu:
  1. the animals: how many, Old Gulp on the peat island, cursed; the Lantern Choir asleep over the black water
  2. a random fight (snarls, or a pole-walker near water), staged where she stands, played to the end; back to the same spot
  3. Old Gulp calmed: the Choir wakes; at level 7 on the island near it, "How hard?" shows (picture); Medium; the Choir
     cut loose in three parts by taps (Blade at the lamp-strings, spells at the spokes, a great ritual at the heart, a heal
     when light is low); the great altar asks for the Choir before, and not after; the web over the dark heart falls
Writes tests/bogmire/results-fights-page-<setting>.json and pictures /home/claude/work/bogmire/shots/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Fen, Checks, results, OUT
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
size = (412, 915) if PHONE else (1280, 720)
check = Checks(); t0 = time.time()
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  if (p && p.how === 'blade') return 'blade';
  if (live[0] && live[0].frayed) return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""
shots = []

with Fen(SET, size, touch=PHONE, mobile=PHONE, extra='&creatures&fights') as m:
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if PHONE else m.pg.click
    print('loaded', round(m.load), 's', flush=True)
    def shot(n, settle=3):
        T(QUIET); r = m.shot('fight-%s-%s.jpg' % (SET, n), settle); shots.append('fight-%s-%s.jpg' % (SET, n)); print('shot', n, r, round(time.time() - t0), 's', flush=True)
    def play(tag=None, limit=700, want=('hurt', 'part', 'great', 'cut')):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    pick = T(CHOOSE)
                    if tag and 'menu' not in seen: seen.add('menu'); shot(tag + '-menu', 2)
                    tap('#ffMenu button[data-sp="%s"]' % pick); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if tag and ev and ev['what'] in want and ev['what'] not in seen and len(seen) < 3:
                    seen.add(ev['what']); T(RUN, 8); shot(tag + '-' + ev['what'], 2)
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals, Old Gulp, the Choir asleep
    b = T("() => __M().beasts().summary()")
    check(SET + ': the fen\'s animals are on the land (bitterns, toads, eels, marsh lanterns, voles), most of them cursed', b and b['total'] >= 20 and b['cursed'] >= 10, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    kinds = sorted(set(c['sp'] for c in b['list'])) if b else []
    check(SET + ': every fen kind is there, and no bogcap (left out: M7 models)', set(kinds) >= {'bittern', 'toad', 'eel', 'marshlantern', 'vole', 'oldgulp'} and 'bogcap' not in kinds, kinds)
    check(SET + ': Old Gulp sits on the peat island, cursed', b and b['gulp'] and b['gulp']['cursed'], b and b['gulp'])
    ch = T(SUM)['choir']
    check(SET + ': the Lantern Choir hangs asleep over the black water', ch and ch['state'] == 'hang', ch)
    T("() => { const M = __M(); M.beasts().noAllyHelp = true; for (const c of M.beasts().C.list) if (c.cursed && !c.great) M.beasts().C.setFree(c, true); }")      # (no animals in the way of these tests)
    # ---------------------------------------------------------------- 2. a random fight
    land = T("""() => { const W = __M().world, H = W.sites2.heart, S = W.SPAWN; let best = null;
      for (let r = 160; r < 700; r += 20) for (let a = 0; a < 6.28; a += 0.25) { const x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r;
        if (W.h(x, z) > W.wlAt(x, z) + 0.6 && W.wallDist(x, z) > 60 && Math.hypot(x - S.x, z - S.z) > 60) { best = [x, z]; break; } if (best) break; } return best; }""")
    check(SET + ': open dry ground found for the random fight', land is not None, land)
    T("([x, z]) => { const M = __M(), F = M.fight(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; F.start(F.pickKind(M.player), {}); }", land)
    time.sleep(0.5); T(RUN, 30)
    before = land
    s = T(SUM)
    check(SET + ': a random fight opens (snarls, or a pole-walker by the water)', s['open'] and s['kind'] in ('snarls', 'walker'), {'kind': s['kind'], 'foes': [f['key'] for f in s['foes']]})
    shot('1-random')
    s, taps = play('1')
    after = T("() => { const p = __M().player.pos; return [p.x, p.z]; }")
    check(SET + ': it ends, and she is back where she stood', s['result'] in ('won', 'fled', 'lost') and (s['result'] == 'lost' or ((after[0] - before[0]) ** 2 + (after[1] - before[1]) ** 2) ** 0.5 < 2), {'result': s['result'], 'taps': taps, 'after': after})
    # ---------------------------------------------------------------- 3. Old Gulp calmed, the Choir wakes, the gate
    T("() => { const G = __M().growth; for (let i = 0; i < 3 && G.st.level < 7; i++) G.quickLevel(); }")
    lv = T("() => __M().growth.st.level")
    g0 = T("() => __M().growth.greatState()")
    check(SET + ': at level 7 the great altar asks for the Lantern Choir first', lv == 7 and any(x['what'] == 'choir' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    T("() => { const M = __M(), B = M.beasts(), g = B.gulp; B.onFree(B.C.hit(g, 99999, M.player.target), g, M.player); }")
    time.sleep(5.6); T(RUN, 100)
    ch = T(SUM)['choir']
    check(SET + ': Old Gulp calmed: the Choir wakes and waits over the water', ch['state'] == 'awake' and T("() => !__M().beasts().gulp.cursed"), ch)
    spot = T("() => { const W = __M().world, H = W.sites2.heart, C = W.sites2.choir, d = Math.hypot(C.x - H.x, C.z - H.z); return [H.x + (C.x - H.x) / d * 16, H.z + (C.z - H.z) / d * 16, Math.atan2(C.x - H.x, C.z - H.z)]; }")
    T("([x, z, y]) => { const M = __M(); M.park(x, z, y); for (const w of [M.player, M.ally]) w.light = 100; }", spot)
    for k in range(40):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(SET + ': on the peat island near it, "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['choir'])
    shot('2-how-hard')
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 30)
    s = T(SUM)
    check(SET + ': Medium: the gate opens, the Lantern Choir alone, its lamp-strings first', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'choir' and s['foes'][0]['part'] == 'rim', s)
    shot('3-choir')
    s, taps = play('4', limit=1400)
    cut = T("() => __M().growth.choirCut")
    check(SET + ': Medium won by taps (the Choir cut loose), or lost and it hangs back', cut or s['choir']['state'] == 'awake', {'result': s['result'], 'choir': s['choir'], 'cut': cut, 'taps': taps})
    if cut:
        T(RUN, 60)
        g1 = T("() => __M().growth.greatState()")
        check(SET + ': after it, the great altar no longer asks for the Choir', not any(x['what'] == 'choir' for x in g1['missing']), g1['missing'])
        check(SET + ': Medium is kept for the journey; the web over the dark heart has fallen', T("() => __M().growth.bosses.choir") == 'medium' and T("() => __M().marks.heart.web") is False, T("() => ({ b: __M().growth.bosses, web: __M().marks.heart.web })"))
        H = T("() => { const H = __M().world.sites2.heart; return [H.x, H.z]; }")
        T(RUN, 300); m.free([H[0] + 70, 30, H[1] + 70], [H[0], 2, H[1]]); shot('5-heart-after', 3); m.nofree()
    check(SET + ': no page errors', not m.errors, m.errors[:5])
    out = check.out(); out['shots'] = shots; out['load'] = round(m.load); out['took'] = round(time.time() - t0); out['errors'] = m.errors[:10]
    results('fights-page-' + SET, out)
print(check.out()['passed'], 'of', check.out()['of'], 'took', round(time.time() - t0), 's')
