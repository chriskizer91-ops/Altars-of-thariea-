"""fights_page.py: Northwood, step 4, in the real page (written Dec 14, 2026; copied from Mirrormere's tests/mirrormere/fights_page.py).
One setting a run (so each locked run stays under about 10 minutes):
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/northwood/fights_page.py phone
    flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/northwood/fights_page.py laptop
What it does, on the Phone setting by taps on the fight's own menu, on the Laptop setting by clicks:
  1. the animals: how many, how many cursed, the Nightwing at the falls
  2. a random fight from walking (snarls; its rate raised for the test), played to the end, back to the same spot
  3. Gate 2 at level 10: the Bare Crown rises at its spot in the ring; "How hard?" (picture); Not yet; then Medium:
     the wolf pack, the lynx, the Bare Crown, played by taps (Blade at a blade part, a great ritual at the heart,
     a heal when light is low, otherwise the biggest spell); the great altar stops asking for it once it is cut
  4. triangles in a fight; no page errors
Writes tests/northwood/results-fights-page-<setting>.json and pictures docs/northwood/pictures/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
WANT = sys.argv[1] if sys.argv[1:] else 'phone'
res = {'setting': WANT, 'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); if (G.toastQ) G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.w.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""


def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    def shot(n):
        T(QUIET); m.step(2); time.sleep(0.2); p = os.path.join(OUT, 'fight-%s-%s.jpg' % (name, n))
        m.pg.screenshot(path=p, type='jpeg', quality=85, timeout=180000); res['shots'].append(os.path.basename(p))
    tris = []
    def play(shots=None, limit=1400, want=('hurt', 'cut', 'part', 'fade'), stage=None):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if stage is not None and s['gate'] and s['gate']['i'] != stage: return s, taps      # (the gate stays open from stage to stage)
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    pick = T(CHOOSE)
                    if shots and 'menu' not in seen: seen.add('menu'); shot(shots + '-menu-' + s['menu'])
                    sel = '#ffMenu button[data-sp="%s"]' % pick
                    if not T("(s) => !!document.querySelector(s)", sel): sel = '#ffMenu button[data-sp]'
                    tap(sel); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in want and ev['what'] not in seen: seen.add(ev['what']); T(RUN, 10); shot(shots + '-' + ev['what'])
            if k % 40 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals and the Nightwing
    b = T("() => __M().beasts().summary()")
    check(name + ": Northwood's animals are on the land (pine wolves, lynx, ravens, boar, martens), most of them cursed", b and b['total'] >= 15 and b['cursed'] >= 10, {k: b[k] for k in ('total', 'cursed', 'built')} if b else b)
    check(name + ': the Nightwing is at the falls, cursed', b and b['nightwing'] and b['nightwing']['cursed'], b and b['nightwing'])
    res[name + '-beasts'] = {k: b[k] for k in ('total', 'cursed', 'built', 'drawn')} if b else None
    T("() => { const M = __M(), B = M.beasts(); B.noAllyHelp = true; for (const c of B.C.list) c.cursed && !c.great && B.C.setFree(c, true); }")      # (no animals in the way of these tests)
    # ---------------------------------------------------------------- 2. a random fight from walking
    land = T("""() => { const M = __M(), G = M.growth, L = G.L, W = M.world, c = L.clearings[0];
      for (let r = 30; r < 300; r += 10) for (let a = 0; a < 6.28; a += 0.4) { const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
        if (Math.hypot(x - L.crown.x, z - L.crown.z) > 120 && (!W.slopeAt || W.slopeAt(x, z) < 0.4) && (!W.wlAt || W.h(x, z) > W.wlAt(x, z) + 1)) return [x, z]; } return [c.x + 40, c.z]; }""")
    T("([x, z]) => { const M = __M(), F = M.fight(); F.noRandom = false; F.rateK = 40; F.E.calm = 0; M.park(x, z, 0); }", land)
    before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    for k in range(200):
        T("() => { const M = __M(); M.input.keys = { KeyW: true }; M.S.camYaw += 0.01; }"); T(RUN, 6)
        if T("() => __M().fight().open"): break
        before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    T("() => { __M().input.keys = {}; __M().fight().noRandom = true; }")
    s = T(SUM)
    check(name + ': walking, a random fight comes (snarls)', s['open'] and s['kind'] == 'snarls', s['E'])
    T(RUN, 20); shot('1-snarls')
    s, taps = play(shots='1', want=('hurt', 'cut'))
    after = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    check(name + ': it ends and she is back where she was', s['result'] in ('won', 'fled', 'lost') and before and (s['result'] == 'lost' or sum((a - b) ** 2 for a, b in zip(after, before)) ** 0.5 < 1.5), {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 3. Gate 2
    T("() => { const G = __M().growth; for (let i = 0; i < 12 && G.st.level < 10; i++) G.quickLevel(); }")
    lv = T("() => __M().growth.st.level")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 10 the great altar asks for the Bare Crown first', lv >= 10 and any(x['what'] == 'bareCrown' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    NEAR = "() => { const M = __M(), L = M.growth.L, c = L.crown, a = L.great, dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz); M.park(c.x - dx / l * 6, c.z - dz / l * 6, Math.atan2(-dx, -dz)); for (const w of [M.player, M.ally]) w.light = 100; }"
    T(NEAR)
    for k in range(80):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(name + ': near the ring the Bare Crown rises, and "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['crown'])
    T(RUN, 2); shot('2-how-hard')
    tap('#bossPick button.not'); T(RUN, 6)
    check(name + ': Not yet: it fades back into the dark', not T("() => __M().fight().open") and T(SUM)['crown']['spent'], T(SUM)['crown'])
    T("() => { const M = __M(), c = M.growth.L.crown; M.park(c.x + 170, c.z, 0); }"); T(RUN, 6)
    T(NEAR)
    for k in range(80):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.6); T(RUN, 20)
    def foes_in(secs=40):      # (a stage's animals are made in real time: wait for them)
        t = time.time()
        while time.time() - t < secs:
            k = T(SUM)
            if not k['open'] or k['foes']: return k
            T(RUN, 4); time.sleep(0.3)
        return T(SUM)
    s = foes_in()
    check(name + ': Medium: the gate opens with the wolf pack', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and all(f['key'] == 'pineWolf' for f in s['foes']) and len(s['foes']) == 3, s)
    shot('3-gate-wolves')
    stages = []
    for i in range(3):
        k = foes_in()
        if not k['open']: break
        stages.append(k['foes'][0]['key'] if k['foes'] else None)
        if k['foes'] and k['foes'][0]['key'] == 'lynx': T(RUN, 10); shot('4-lynx')
        if k['foes'] and k['foes'][0]['key'] == 'bareCrown': T(RUN, 10); shot('5-bare-crown')
        s, taps = play(shots='gate%d' % i if i == 2 else None, limit=1600, stage=k['gate']['i'] if k['gate'] else None)
        if s['open'] and s['gate'] and s['gate']['i'] == (k['gate'] or {}).get('i'): break      # (stuck on a stage: the checks below say so)
        T(RUN, 10)
    s = T(SUM)
    check(name + ': the gate\'s stages in order (wolves, lynx, the Bare Crown)', stages == ['pineWolf', 'lynx', 'bareCrown'][:len(stages)] and len(stages) >= 1, stages)
    cut = T("() => __M().growth.bareCrownCut")
    check(name + ': Medium won by taps (the Bare Crown cut), or lost and it faded back', cut or (s['crown'] and s['crown']['spent']), {'result': s['result'], 'crown': s['crown'], 'cut': cut, 'stages': stages})
    res[name + '-gate'] = {'result': s['result'], 'stages': stages, 'cut': cut}
    if cut:
        T(RUN, 40); shot('6-after')
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the Bare Crown', not any(x['what'] == 'bareCrown' for x in g1['missing']), g1['missing'])
        check(name + ': Medium is kept for the journey', T("() => __M().growth.bosses.bareCrown") == 'medium')
    res[name + '-tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res[name + '-errors'] = m.errors[:10]
    check(name + ': no page errors', not m.errors, m.errors[:5])

t0 = time.time()
if WANT == 'phone':
    with Mere('phone', (412, 915), touch=True, mobile=True, extra='&fresh&creatures&fights') as m: res['load'] = round(m.load, 1); run(m, 'phone', True)
else:
    with Mere('laptop', (960, 540), extra='&fresh&creatures&fights') as m: res['load'] = round(m.load, 1); run(m, 'laptop', False)
res['seconds'] = round(time.time() - t0)
json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % WANT), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']), 'in', res['seconds'], 's')
