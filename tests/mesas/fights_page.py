"""fights_page.py: the Red Mesas, step 4, in the real page (Dec 14, 2026). Mirrormere's tests/mirrormere/fights_page.py
(read only) copied and changed for the mesas. One setting per run, to stay under the shared browser's ten minutes:
  flock /home/claude/work/browser/chrome.lock python3 -I tests/mesas/fights_page.py laptop
  flock /home/claude/work/browser/chrome.lock python3 -I tests/mesas/fights_page.py phone     (412 x 915, touch: every choice a tap)
  1. the animals: how many, how many cursed, Old Shellback on the plain, cursed
  2. a random fight (snarls, or a mirror husk near a cliff), played by taps on the fight's own menu to the end
  3. the gate at level 17: the Third Sun comes down near its spot; "How hard?" (a picture); Not yet; then Medium, played by
     taps (Blade at the threads, spells at the wrap, a great ritual at the disc, a heal when light is low); the great altar
     asks for the Third Sun before, and not after
  4. no page errors; triangles in a fight
Writes tests/mesas/results-fights-page-<setting>.json and pictures docs/mesas/pictures/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mesas, OUT
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
res = {'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'setting': NAME}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); if (G.toastQ) G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
# what she taps: a heal when light is low, Blade at a mirror husk's frayed leg, Blade at a part that takes Blade, a great ritual at a part that takes one, else the
# spell with the biggest number on its card (the 'cards' play tester)
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  const fr = live.find(u => u.frayed); if (fr) { window.__want = F.foes.indexOf(fr); return 'blade'; }
  window.__want = null;
  if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    def shot(n): T(QUIET); m.step(2); time.sleep(0.2); m.pg.screenshot(path=os.path.join(OUT, 'fight-%s-%s.jpg' % (name, n)), type='jpeg', quality=85, timeout=180000)
    tris = []
    def play(shots=None, limit=700):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    w = T("() => window.__want")
                    sel = '#ffMenu button[data-foe="%d"]' % w if w is not None and T("(w) => !!document.querySelector('#ffMenu button[data-foe=\"' + w + '\"]')", w) else '#ffMenu button[data-foe]'
                    tap(sel); taps += 1
                else:
                    want = T(CHOOSE)
                    if shots and 'menu' not in seen: seen.add('menu'); shot(shots + '-menu-' + s['menu'])
                    tap('#ffMenu button[data-sp="%s"]' % want); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in ('cut', 'pull', 'frayed') and ev['what'] not in seen: seen.add(ev['what']); T(RUN, 12); shot(shots + '-' + ev['what'])
            if k % 40 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals and Old Shellback
    b = T("() => __M().beasts().summary()")
    check(name + ': the mesas\' animals are on the land (jackrabbits, lizards, rattlesnakes, bighorn, vultures, forge-sparks), most cursed', b and b['total'] >= 20 and b['cursed'] >= 10, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    check(name + ': Old Shellback is on the plain, cursed', b and b['great'] and b['great']['cursed'], b and b['great'])
    T("() => { const M = __M(), B = M.beasts(); B.noAllyHelp = true; for (const c of B.C.list) if (c.cursed && !c.great) B.C.setFree(c, true); }")      # (no animals in the way of these tests)
    # ---------------------------------------------------------------- 2. a random fight, played by taps
    land = T("""() => { const M = __M(), W = M.world, P = M.marks.P, S = W.SPAWN, F = M.fight();
      for (let r = 120; r < 700; r += 20) for (let a = 0; a < 6.28; a += 0.3) { const x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r, w = { pos: { x, z } };
        if (W.wallDist(x, z) > 80 && Math.hypot(x - P.thirdSun.x, z - P.thirdSun.z) > 120 && Math.hypot(x - P.altar.x, z - P.altar.z) > 80 && F.nearCliff(w)) return [x, z]; } return null; }""")
    check(name + ': a spot near a cliff for a random fight', land is not None, land)
    T("([x, z]) => { const M = __M(), F = M.fight(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; F.start('husk', { keys: ['mirrorHusk', 'snarlMesa'] }); }", land); time.sleep(0.6); T(RUN, 20)
    s = T(SUM)
    check(name + ': a random fight: a mirror husk (near the cliff) with a snarl', s['open'] and s['kind'] == 'husk' and [f['key'] for f in s['foes']] == ['mirrorHusk', 'snarlMesa'], s)
    shot('1-stage')
    before = T("() => { const p = __M().player.pos; return [p.x, p.z]; }")
    s, taps = play(shots='1', limit=1400)
    check(name + ': it ends by taps (won, fled or lost)', s['result'] in ('won', 'fled', 'lost'), {'result': s['result'], 'taps': taps, 'open': s['open'], 'foes': s['foes'], 'heroes': s['heroes']})
    if s['open']: T("() => __M().fight().finish('fled')"); time.sleep(0.5); T(RUN, 10)      # (so the gate can still be checked)
    # ---------------------------------------------------------------- 3. the gate
    T("() => { const G = __M().growth; for (let i = 0; i < 4 && G.st.level < 17; i++) G.quickLevel(); }")
    lv = T("() => __M().growth.st.level")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 17 the great altar asks for the Third Sun first', lv == 17 and any(x['what'] == 'thirdSun' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    near = "() => { const M = __M(), P = M.marks.P, S = P.thirdSun, A = P.altar, d = Math.hypot(A.x - S.x, A.z - S.z); M.park(S.x + (A.x - S.x) / d * 30, S.z + (A.z - S.z) / d * 30, Math.atan2(S.x - A.x, S.z - A.z)); for (const w of [M.player, M.ally]) w.light = 100; }"
    T(near)
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(name + ': near its spot on the temple mesa the Third Sun comes down, and "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['sun'])
    shot('2-how-hard')
    tap('#bossPick button.not'); T(RUN, 6)
    check(name + ': Not yet: it goes back up', T(SUM)['sun']['state'] == 'waiting' and not T("() => __M().fight().open"), T(SUM)['sun'])
    T("() => { const M = __M(), S = M.marks.P.thirdSun, A = M.marks.P.altar, d = Math.hypot(A.x - S.x, A.z - S.z); M.park(S.x + (A.x - S.x) / d * 120, S.z + (A.z - S.z) / d * 120, 0); }"); T(RUN, 6)
    T(near)
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 20)
    s = T(SUM)
    check(name + ': Medium: the gate opens with the Third Sun', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'][0]['key'] == 'thirdSun', s)
    shot('3-third-sun')
    s, taps = play(shots='3', limit=1400)
    cut = T("() => __M().growth.thirdSunCut")
    check(name + ': Medium won by taps (the Third Sun cut loose), or lost and it went back up', cut or s['sun']['state'] == 'waiting', {'result': s['result'], 'sun': s['sun'], 'cut': cut, 'taps': taps})
    if cut:
        T(RUN, 60); T("() => { const M = __M(), S = M.marks.P.thirdSun, A = M.marks.P.altar, d = Math.hypot(A.x - S.x, A.z - S.z); M.park(S.x + (A.x - S.x) / d * 14, S.z + (A.z - S.z) / d * 14, Math.atan2(S.x - A.x, S.z - A.z)); }"); shot('4-after')
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the Third Sun', not any(x['what'] == 'thirdSun' for x in g1['missing']), g1['missing'])
        check(name + ': Medium is kept for the journey', T("() => __M().growth.bosses.thirdSun") == 'medium')
    res['tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res['errors'] = m.errors[:10]
    check(name + ': no page errors', not m.errors, m.errors[:5])

t0 = time.time()
touch = NAME == 'phone'
with Mesas(NAME, (412, 915) if touch else (1280, 720), touch=touch, mobile=touch, extra='&creatures&fights') as m:
    res['load_s'] = round(m.load, 1); run(m, NAME, touch)
res['seconds'] = round(time.time() - t0)
json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % NAME), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']), 'in', res['seconds'], 's')
