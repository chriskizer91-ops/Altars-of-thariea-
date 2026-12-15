"""fights_page.py (the Stormwall, step 4, Dec 14, 2026, wave 2; made from Harvest Downs' tests/harvest/fights_page.py): the
animals and the fights in the real page, one setting a run (so a run stays under ten minutes in the shared browser):
    flock /home/claude/work/browser/chrome.lock python3 -I tests/stormwall/fights_page.py laptop
    flock /home/claude/work/browser/chrome.lock python3 -I tests/stormwall/fights_page.py phone
On the Phone setting (412 x 915, touch; every choice is a tap on the fight's own menu) or the Laptop setting (1280 x 720):
  1. the animals: gulls, puffins, sea eagles, seals, crabs, cliff goats, and Horncliff on his ledge, cursed (picture of him)
  2. a random fight (two snarls), played by taps to the end (pictures: the stage, her menu)
  3. an anchor husk on the cliff road, played by taps to the end (picture: the stage)
  4. the Wrecklight at level 14: on the lighthouse's roof it rises and "How hard?" shows (picture); Medium; the fight on
     the roof played by taps (Blade at the tower's threads, spells at the knot, a great ritual at the light, a heal when
     light is low; pictures: the stage, her menu, its sweep, a part cut); the great altar asks for it before and not after
Writes tests/stormwall/results-fights-page-<setting>.json and pictures in /home/claude/work/stormwall/shots/fight-<setting>-*.jpg."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Storm, SHOTS
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(SHOTS, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
res = {'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'setting': NAME}
T0 = time.time()
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:300], '(%d s)' % (time.time() - T0), flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } const l = document.getElementById('lesson'); if (l) l.classList.add('gone'); }"
SUM = "() => __M().fight().summary()"
# what she taps (a careful player, as fights_node.mjs): a heal when a witch is under 55 (the heal for both when both are
# low), Blade at a frayed leg or at a part that takes Blade, the great ritual at the light (while it gathers: a heal under
# 85, else Blade), else the spell with the biggest number on its card
CHOOSE = """() => { const M = __M(), F = M.fight(), cast = M.cast, G = M.growth; const C = F.core, h = C && C.menuFor; if (!h) return null; const ch = C.choices(cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const up = F.heroes.filter(x => !x.down), low = Math.min(...up.map(x => x.light)), D = G.R.D, has = id => ch.some(c => c.id === id);
  const heal = ['silverleafSalve', 'lunarMend', 'moonwell'].find(has), both = ['lunarMend', 'moonwell'].find(has);
  if (low < 55 && heal) return up.filter(x => x.light < 75).length > 1 && both ? both : heal;
  if (live[0] && live[0].frayed) return 'blade'; if (p && p.how === 'blade') return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; if (low < 85 && heal) return heal; return 'blade'; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    pics = []
    def shot(n, settle=2):
        T(QUIET); m.step(settle); time.sleep(0.2); p = os.path.join(SHOTS, 'fight-%s-%s.jpg' % (name, n)); m.pg.screenshot(path=p, type='jpeg', quality=85, timeout=180000); pics.append(os.path.basename(p))
    tris = []
    def play(shots=None, limit=700, want=('cut', 'part')):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    w = T(CHOOSE)
                    if shots and 'menu' not in seen: seen.add('menu'); shot(shots + '-menu')
                    tap('#ffMenu button[data-sp="%s"]' % w); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 6)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                key = ev and ('sweep' if ev['what'] == 'foeAct' and ev.get('sweep') else ev['what'])
                if shots and key in want and key not in seen: seen.add(key); T(RUN, 8); shot(shots + '-' + key)
            if k % 25 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals
    b = T("() => __M().beasts().summary()")
    kinds = {}
    for c in (b or {}).get('list', []): kinds[c['sp']] = kinds.get(c['sp'], 0) + 1
    check(name + ': the coast\'s animals are on the land (gulls, puffins, sea eagles, seals, crabs, cliff goats, Horncliff)', b and kinds.get('gull', 0) >= 6 and kinds.get('seal', 0) >= 1 and kinds.get('crab', 0) >= 1 and kinds.get('cliffgoat', 0) >= 1 and kinds.get('horncliff') == 1, kinds)
    check(name + ': Horncliff is on his ledge, cursed', b and b['horncliff'] and b['horncliff']['cursed'], b and b['horncliff'])
    hc = b and b['horncliff']
    if hc:
        T("() => { __M().beasts().noAllyHelp = true; }")
        m.park(hc['x'] - 16, hc['z'] - 8, math.atan2(16, 8), pitch=0.1)
        # (Io off to the side, out of the line from the camera to him: the first picture had her standing in front of him)
        T("([x, z]) => { const M = __M(), a = Math.atan2(16, 8), dx = Math.sin(a), dz = Math.cos(a); M.park(x + dx * 2 + dz * 5, z + dz * 2 - dx * 5, a, 0.1, M.ally); }", [hc['x'] - 16, hc['z'] - 8])
        T("() => { const M = __M(); M.park(M.player.pos.x, M.player.pos.z, M.player.yaw, 0.1); }")
        T(RUN, 40)
        # (the picture from a camera of its own, 9 m from him on the side the witches came from, a little above his ledge)
        hy = T("([x, z]) => __M().world.h(x, z)", [hc['x'], hc['z']]); d = math.hypot(16, 8)
        m.free([hc['x'] - 16 / d * 9, hy + 3.2, hc['z'] - 8 / d * 9], [hc['x'], hy + 1.1, hc['z']]); shot('horncliff', 4); m.nofree()
        check(name + ': near him Horncliff is built and drawn', T("() => __M().beasts().summary().drawn") > 0, T("() => __M().beasts().summary()")['built'])
    T("() => { const M = __M(), B = M.beasts(); B.noAllyHelp = true; for (const c of B.C.list) if (c.cursed && !c.great) B.C.setFree(c, true); }")      # (no animals in the way of the fights)
    # ---------------------------------------------------------------- 2. a random fight: two snarls, on the headland
    land = T("() => { const B = __M().beasts().C.list, g = B.find(c => c.sp === 'cliffgoat') || B[0]; return [g.x + 12, g.z + 12]; }")
    T("([x, z]) => { const M = __M(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; M.fight().start('snarls', { pack: 2 }); }", land); time.sleep(0.8); T(RUN, 20)
    s = T(SUM)
    check(name + ': a random fight opens: two snarls on the stage', s['open'] and s['kind'] == 'snarls' and len(s['foes']) == 2, s)
    shot('1-stage')
    s, taps = play(shots='1')
    check(name + ': it ends (won, fled or lost) and the world runs again', s['result'] in ('won', 'fled', 'lost') and not s['open'], {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 3. an anchor husk on the cliff road
    rd = T("() => { const p = __M().growth.L.road.pts, a = p[p.length >> 1], b = p[(p.length >> 1) + 1]; return [a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)]; }")
    T("([x, z, y]) => { const M = __M(); M.park(x, z, y); for (const w of [M.player, M.ally]) w.light = 100; M.fight().start('husk', { keys: ['anchorHusk'] }); }", rd); time.sleep(0.8); T(RUN, 20)
    s = T(SUM)
    check(name + ': on the cliff road: an anchor husk on its four legs of thread', s['open'] and s['foes'] and s['foes'][0]['key'] == 'anchorHusk' and s['foes'][0]['legs'] == 4, s)
    shot('2-husk')
    s, taps = play(shots='2', want=('thread',))
    check(name + ': the anchor husk fight ends and the world runs again', s['result'] in ('won', 'fled', 'lost') and not s['open'], {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 4. the Wrecklight on the lighthouse's roof
    lv = T("() => { const G = __M().growth; if (G.st.level < 14) G.quickLevel(); return G.st.level; }")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 14 the great altar asks for the Wrecklight', lv == 14 and any(x['what'] == 'wrecklight' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    rf = T("() => { const R = __M().marks.roof; return [R.x, R.y, R.z]; }")
    T("([x, y, z]) => { const M = __M(), p = M.player, a = M.ally; M.park(x + 4, z, -Math.PI / 2); p.pos.y = y + 0.05; p.ground = true; p.vy = 0; a.pos.set(x + 4.5, y + 0.05, z + 1.2); a.ground = true; a.vy = 0; for (const w of [p, a]) w.light = 100; M.S.snap = true; }", rf)
    for k in range(40):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(name + ': on the roof the Wrecklight rises (the rite\'s lens hidden), and "How hard?" shows', T("() => __M().fight().picking") and T(SUM)['wrecklight']['up'] and T(SUM)['wrecklight']['lensHidden'], T(SUM)['wrecklight'])
    shot('3-how-hard')
    card = T("() => document.getElementById('bossPick').innerText")
    check(name + ': the card offers Easy, Medium, Hard, Crazy and Not yet, and names the Wrecklight', all(w in card for w in ('Easy', 'Medium', 'Hard', 'Crazy', 'Not yet', 'Wrecklight')), card[:200])
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.8); T(RUN, 20)
    s = T(SUM)
    check(name + ': Medium: the Wrecklight fight opens on the roof (the witches on its floor)', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'wrecklight' and all(abs(h['y'] - rf[1]) < 0.1 for h in s['heroes']), s)
    check(name + ': no animal is drawn inside the fight', T("() => __M().beasts().C.list.filter(c => c.root && c.root.visible).length") == 0, None)
    shot('4-wrecklight')
    s, taps = play(shots='4', limit=1400, want=('sweep', 'part', 'cut'))
    won = T("() => __M().growth.wrecklightBeaten")
    check(name + ': Medium played by taps: won (the Wrecklight cut loose) or lost (it sinks back)', s['result'] in ('won', 'lost') and (won == (s['result'] == 'won')), {'result': s['result'], 'taps': taps, 'beaten': won})
    if won:
        T(RUN, 30); shot('5-light-out', 2)
        T(RUN, 120); shot('6-lens-back', 2)
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the Wrecklight; Medium is kept for the journey', not any(x['what'] == 'wrecklight' for x in g1['missing']) and T("() => __M().growth.bosses.wrecklight") == 'medium', g1['missing'])
        w = T(SUM)['wrecklight']
        check(name + ': its light out, it is gone and the rite\'s lens is back on the roof', not w['up'] and not w['lensHidden'], w)
    res['tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res['pictures'] = pics
    res['errors'] = m.errors[:10]
    res['load'] = round(m.load, 1)
    check(name + ': no page errors', not m.errors, m.errors[:5])

size, touch = {'phone': ((412, 915), True), 'laptop': ((1280, 720), False)}[NAME]
with Storm(NAME, size, touch=touch, mobile=touch, extra='&creatures&fights') as m: run(m, NAME, touch)
res['pass'] = all(c['pass'] for c in res['checks'])
res['seconds'] = round(time.time() - T0)
json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % NAME), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']))
