"""fights_page.py: the Heartwood, step 4, in the real page (headless Chrome, software drawing). One setting a run, so each
run stays under ten minutes in the shared browser:
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/heartwood/fights_page.py laptop
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/heartwood/fights_page.py phone
(Bogmire's tests/bogmire/fights_page.py, for the wood.) What it does, every choice a tap (or a click) on the fight's own menu:
  1. the animals: how many, the Elder Hart by the bell, cursed; the Knell standing in its timbers, tolling
  2. a random fight (snarls in the wood, or a Rotwarden in the walled town), staged where she stands, played to the end
  3. the Elder Hart calmed; at level 9 by the bell, "How hard?" shows (picture); Medium; the Knell cut loose in three parts
     by taps (Blade at the roots, spells at the wrap, a great ritual at the heart, a heal when light is low); the great
     altar asks for the Knell before, and not after
Writes tests/heartwood/results-fights-page-<setting>.json and pictures /home/claude/work/heartwood/shots/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood, Checks, results, OUT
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
  if (live[0] && (live[0].frayed || live[0].key === 'rotwarden')) return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""
shots = []

with Wood(SET, size, touch=PHONE, mobile=PHONE, extra='&creatures&fights') as m:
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
    # ---------------------------------------------------------------- 1. the animals, the Elder Hart, the Knell tolling
    b = T("() => __M().beasts().summary()")
    check(SET + ': the wood\'s animals are on the land (deer, badgers, sapwights, the Elder Hart), most of them cursed', b and b['total'] >= 15 and b['cursed'] >= 8, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    kinds = sorted(set(c['sp'] for c in b['list'])) if b else []
    check(SET + ': the kinds kept (deer, badger, sapwight, Elder Hart); no owl, boar or marten (left out for the page size)', set(kinds) >= {'deerhind', 'deerstag', 'badger', 'sapwight', 'elderhart'} and not set(kinds) & {'owl', 'boar', 'marten', 'oldbadger'}, kinds)
    check(SET + ': the Elder Hart stands by the bell, cursed', b and b['hart'] and b['hart']['cursed'], b and b['hart'])
    k = T(SUM)['knell']
    check(SET + ': the Knell stands quiet in its timbers (toll)', k and k['state'] == 'toll', k)
    T("() => { const M = __M(); M.beasts().noAllyHelp = true; for (const c of M.beasts().C.list) if (c.cursed && !c.great) M.beasts().C.setFree(c, true); }")      # (no animals in the way of these tests)
    T(RUN, 30 * 40)
    k = T(SUM)['knell']
    check(SET + ': in 40 s it tolls by itself at least once', k['tolls'] >= 1, k)
    # ---------------------------------------------------------------- 2. a random fight, in the walled town (a Rotwarden, or snarls)
    land = T("""() => { const W = __M().world, T = W.sites2.town, Rg = W.sites2.ring, S = W.SPAWN; let best = null;
      for (let r = (T.r || 30) + 4; r < (T.r || 30) + 40 && !best; r += 3) for (let a = 0; a < 6.28; a += 0.2) { const x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r;
        if (W.h(x, z) > W.wlAt(x, z) + 0.6 && W.wallDist(x, z) > 60 && Math.hypot(x - S.x, z - S.z) > 60 && Math.hypot(x - Rg.x, z - Rg.z) > Rg.r + 20) { best = [x, z]; break; } } return best; }""")
    check(SET + ': open dry ground found just outside the walled town', land is not None, land)
    T("([x, z]) => { const M = __M(), F = M.fight(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; F.start('warden', { keys: F.wardenKeys() }); }", land)
    time.sleep(0.5); T(RUN, 30)
    before = land
    s = T(SUM)
    check(SET + ': a random fight by the town opens (a Rotwarden, maybe with a snarl)', s['open'] and s['kind'] == 'warden' and s['foes'] and s['foes'][0]['key'] == 'rotwarden', {'kind': s['kind'], 'foes': [f['key'] for f in s['foes']]})
    shot('1-random')
    s, taps = play('1')
    after = T("() => { const p = __M().player.pos; return [p.x, p.z]; }")
    check(SET + ': it ends, and she is back where she stood', s['result'] in ('won', 'fled', 'lost') and (s['result'] == 'lost' or ((after[0] - before[0]) ** 2 + (after[1] - before[1]) ** 2) ** 0.5 < 2), {'result': s['result'], 'taps': taps, 'after': after})
    # ---------------------------------------------------------------- 3. the Elder Hart calmed, the gate
    T("() => { const G = __M().growth; for (let i = 0; i < 3 && G.st.level < 9; i++) G.quickLevel(); }")
    lv = T("() => __M().growth.st.level")
    g0 = T("() => __M().growth.greatState()")
    check(SET + ': at level 9 the great altar asks for the Knell first', lv == 9 and any(x['what'] == 'knell' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    T("() => { const M = __M(), B = M.beasts(), g = B.hart; B.onFree(B.C.hit(g, 99999, M.player.target), g, M.player); }")
    time.sleep(5.6); T(RUN, 100)
    check(SET + ': the Elder Hart calmed', T("() => !__M().beasts().hart.cursed") and T(SUM)['hart'], T("() => __M().beasts().summary().hart"))
    spot = T("() => { const W = __M().world, K = W.sites2.knellSpot, Rg = W.sites2.ring; const a = Math.atan2(Rg.z - K.z, Rg.x - K.x) + Math.PI * 0.75; const x = K.x + Math.cos(a) * 18, z = K.z + Math.sin(a) * 18; return [x, z, Math.atan2(K.x - x, K.z - z)]; }")
    T("([x, z, y]) => { const M = __M(); M.park(x, z, y); for (const w of [M.player, M.ally]) w.light = 100; }", spot)
    for i in range(40):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(SET + ': by the bell, "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['knell'])
    shot('2-how-hard')
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 30)
    s = T(SUM)
    check(SET + ': Medium: the gate opens, the Knell alone, its roots first', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'knell' and s['foes'][0]['part'] == 'roots', s)
    wind = T("() => ({ s: +(__M().player.wind || 0).toFixed(2), wall: +__M().world.wallDist(__M().player.pos.x, __M().player.pos.z).toFixed(1) })")
    check(SET + ': no wind streaks over the witches while the fight holds the world', T("() => { const M = __M(), P = M.player, pp = M.growth.p.parts; let n = 0; M.S.noDraw = true; for (let i = 0; i < 30; i++) M.frame(1 / 30); M.S.noDraw = false; for (let i = 0; i < pp.n; i++) if (pp.life[i] > 0 && Math.hypot(pp.pos[i * 3] - P.pos.x, pp.pos[i * 3 + 2] - P.pos.z) < 1.5 && pp.pos[i * 3 + 1] > P.pos.y + 3) n++; return n; }") < 5, wind)
    shot('3-knell')
    s, taps = play('4', limit=1400)
    cut = T("() => __M().growth.knellCut")
    check(SET + ': Medium won by taps (the Knell cut loose), or lost and it stands tolling again', cut or s['knell']['state'] == 'toll', {'result': s['result'], 'knell': s['knell'], 'cut': cut, 'taps': taps})
    if cut:
        T(RUN, 150)
        g1 = T("() => __M().growth.greatState()")
        check(SET + ': after it, the great altar no longer asks for the Knell', not any(x['what'] == 'knell' for x in g1['missing']), g1['missing'])
        check(SET + ': Medium is kept for the journey; the Knell lies still (gone) and tolls no more', T("() => __M().growth.bosses.knell") == 'medium' and T(SUM)['knell']['state'] == 'gone', T("() => ({ b: __M().growth.bosses, k: __M().fight().summary().knell })"))
        K = T("() => { const K = __M().world.sites2.knellSpot; return [K.x, K.z]; }")
        hK = T("([x, z]) => __M().world.h(x, z)", K); m.free([K[0] + 22, hK + 14, K[1] + 22], [K[0], hK + 2, K[1]]); shot('5-belfry-after', 3); m.nofree()
    check(SET + ': no page errors', not m.errors, m.errors[:5])
    out = check.out(); out['shots'] = shots; out['load'] = round(m.load); out['took'] = round(time.time() - t0); out['errors'] = m.errors[:10]
    results('fights-page-' + SET, out)
print(check.out()['passed'], 'of', check.out()['of'], 'took', round(time.time() - t0), 's')
