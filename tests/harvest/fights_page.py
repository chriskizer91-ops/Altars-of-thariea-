"""fights_page.py (Harvest Downs, step 4, Dec 14, 2026, wave 2; made from tests/mirrormere/fights_page.py): the animals and
the fights in the real page, one setting a run (so a run stays under ten minutes in the shared browser):
    flock /home/claude/work/browser/chrome.lock python3 -I tests/harvest/fights_page.py laptop
    flock /home/claude/work/browser/chrome.lock python3 -I tests/harvest/fights_page.py phone
On the Phone setting (412 x 915, touch; every choice is a tap on the fight's own menu) or the Laptop setting (1280 x 720):
  1. the animals: crows in the stubble, swarms of harvest mice in the corn and wheat, the Chalk Mare on her skyline
     (pictures of a flock and of her); none drawn inside a fight
  2. a scarecrow in its field, standing still on its pole while the camera is on it (picture)
  3. a random fight (two snarls), played by taps to the end (pictures: the stage, her menu)
  4. the Gleaner at level 12: near the uncut field it turns and "How hard?" shows (picture); Medium; the fight played by
     taps (Blade at its threads, spells at its heart, a great ritual at its husk, a heal when light is low; pictures: the
     stage, her menu, its reap, a part cut); the great altar asks for it before and not after
Writes tests/harvest/results-fights-page-<setting>.json and pictures docs/harvest/pictures/fight-<setting>-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
res = {'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M'), 'setting': NAME}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } const l = document.getElementById('lesson'); if (l) l.classList.add('gone'); }"
SUM = "() => __M().fight().summary()"
# what she taps: a heal when light is low, Blade at a part that takes Blade, a great ritual at a part that takes one, a
# Blade at a frayed leg, else the spell with the biggest number on its card (the 'cards' play tester)
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), p = live[0] && C.part(live[0]);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D;
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  if (p && p.how === 'blade') return 'blade';
  if (live[0] && live[0].frayed) return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    pics = []
    def shot(n, settle=2):
        for _ in range(40):      # (the iris that opens a fight is timed in real seconds; wait till it has opened)
            if T("() => { const v = document.getElementById('iris'); return !v || v.classList.contains('gone') || !v.classList.contains('closed'); }"): break
            time.sleep(0.5)
        T(QUIET); m.step(settle); time.sleep(0.2); p = os.path.join(OUT, 'fight-%s-%s.jpg' % (name, n)); m.pg.screenshot(path=p, type='jpeg', quality=85); pics.append(os.path.basename(p))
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
                key = ev and ('reap' if ev['what'] == 'foeAct' and ev.get('sweep') else ev['what'])
                if shots and key in want and key not in seen: seen.add(key); T(RUN, 8); shot(shots + '-' + key)
            if k % 25 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals
    b = T("() => __M().beasts().summary()")
    kinds = {}
    for c in (b or {}).get('list', []): kinds[c['sp']] = kinds.get(c['sp'], 0) + 1
    check(name + ': the downs\' animals are on the land (crows in flocks, swarms of harvest mice, the Chalk Mare)', b and kinds.get('crow', 0) >= 8 and kinds.get('harvestmice', 0) >= 4 and kinds.get('chalkmare') == 1, kinds)
    check(name + ': the Chalk Mare is on her skyline, cursed', b and b['mare'] and b['mare']['cursed'], b and b['mare'])
    fl = T("() => { const B = __M().beasts(), f = B.sites.flocks[0]; return f && [f.x, f.z]; }")
    if fl:
        m.park(fl[0] - 6, fl[1] - 1, 1.4, pitch=0.18, dist=3.5); T(RUN, 40); shot('crows', 4)
        check(name + ': near a flock the crows are built and drawn', T("() => __M().beasts().summary().drawn") > 0, T("() => __M().beasts().summary()")['built'])
    sw = T("() => { const B = __M().beasts(), f = B.sites.swarms[0]; return f && [f.x, f.z]; }")
    if sw:
        m.park(sw[0] - 3, sw[1] - 1, 1.25, pitch=0.3, dist=3.0); T(RUN, 60); shot('mice', 4)
        check(name + ': near a swarm of harvest mice it is built (made ahead, seven mice)', T("() => __M().beasts().C.list.some(c => c.sp === 'harvestmice' && c.model)"), T("() => { const B = __M().beasts(); return { pool: B.pool.length, err: B.poolError || null }; }"))
    mr = T("() => { const q = __M().beasts().mare; return q && [q.x, q.z]; }")
    if mr:
        m.park(mr[0] - 22, mr[1] - 6, 1.3, pitch=0.1); T("() => { __M().beasts().noAllyHelp = true; }"); T(RUN, 30); shot('chalk-mare', 4)
    T("() => { const M = __M(); M.beasts().noAllyHelp = true; for (const c of M.beasts().C.list) c.cursed && !c.great && M.beasts().C.setFree(c, true); const q = M.beasts().mare; if (q) { q.state = 'wander'; q.tgt = null; } }")      # (no animals in the way of the fights)
    # ---------------------------------------------------------------- 2. a scarecrow in its field
    sc = T("() => { const s = __M().fight().scarecrows.find(s => s.model && !s.down); return s && [s.x, s.z]; }")
    if sc:
        T("() => { for (const s of __M().fight().scarecrows) s.coolT = 1e9; }")      # (they stay put for the pictures)
        import math
        m.park(sc[0] - 14, sc[1] - 4, math.atan2(14, 4), pitch=0.12); T(RUN, 30); shot('scarecrow', 4)
        s0 = T(SUM)['scarecrows'][0]
        check(name + ': a scarecrow stands in its field, still on its pole while watched', s0['made'] and s0['move'] in ('still', 'idle'), s0)
    # ---------------------------------------------------------------- 3. a random fight: two snarls
    land = T("() => { const W = __M().world, P = W.places, S = __M().beasts().sites.flocks; const f = S[S.length - 1] || P.start; return [f.x + 12, f.z + 12]; }")
    T("([x, z]) => { const M = __M(); M.park(x, z, 0); for (const w of [M.player, M.ally]) w.light = 100; M.fight().start('snarls', { pack: 2 }); }", land); time.sleep(0.8); T(RUN, 20)
    s = T(SUM)
    check(name + ': a random fight opens: two snarls on the stage', s['open'] and s['kind'] == 'snarls' and len(s['foes']) == 2, s)
    shot('1-stage')
    b2 = T("() => __M().beasts().summary()")
    s, taps = play(shots='1')
    check(name + ': it ends (won, fled or lost) and the world runs again', s['result'] in ('won', 'fled', 'lost') and not s['open'], {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 4. the Gleaner
    lv = T("() => { const G = __M().growth; if (G.st.level < 12) G.quickLevel(); return G.st.level; }")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 12 the great altar asks for the Gleaner', lv == 12 and any(x['what'] == 'gleaner' for x in g0['missing']), {'level': lv, 'missing': g0['missing']})
    at = T("() => { const F = __M().fight(), u = F.uncut, t = F.toward, d = Math.hypot(t.x - u.x, t.z - u.z); return [u.x + (t.x - u.x) / d * 24, u.z + (t.z - u.z) / d * 24, Math.atan2(u.x - t.x, u.z - t.z)]; }")
    T("([x, z, y]) => { const M = __M(); M.park(x, z, y); for (const w of [M.player, M.ally]) w.light = 100; }", at)
    for k in range(40):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
    check(name + ': near the uncut field the Gleaner turns, and "How hard?" shows', T("() => __M().fight().picking"), T(SUM)['gleaner'])
    shot('2-how-hard')
    card = T("() => document.getElementById('bossPick').innerText")
    check(name + ': the card offers Easy, Medium, Hard, Crazy and Not yet', all(w in card for w in ('Easy', 'Medium', 'Hard', 'Crazy', 'Not yet')), card[:200])
    tap('#bossPick button[data-b="medium"]'); time.sleep(0.8); T(RUN, 20)
    s = T(SUM)
    check(name + ': Medium: the Gleaner fight opens in the uncut field', s['open'] and s['gate'] and s['gate']['setting'] == 'medium' and s['foes'] and s['foes'][0]['key'] == 'gleaner', s)
    near = T("() => { const M = __M(), B = M.beasts(), p = M.player.pos, r = 25; return B.C.list.filter(c => c.root && c.root.visible && Math.hypot(c.x - p.x, c.z - p.z) < r).map(c => c.sp); }")
    check(name + ': no animal is drawn on or near the fight\'s stage', near == [], near)
    shot('3-gleaner')
    s, taps = play(shots='3', limit=1400, want=('reap', 'part'))
    won = T("() => __M().growth.gleanerBeaten")
    check(name + ': Medium played by taps: won (the Gleaner cut loose) or lost (it stands still again)', s['result'] in ('won', 'lost') and (won == (s['result'] == 'won')), {'result': s['result'], 'taps': taps, 'beaten': won})
    if won:
        T(RUN, 150); shot('4-after', 4)      # (its cutloose in the world takes 3.4 s)
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the Gleaner; Medium is kept for the journey', not any(x['what'] == 'gleaner' for x in g1['missing']) and T("() => __M().growth.bosses.gleaner") == 'medium', g1['missing'])
        check(name + ': every scarecrow in the fields has fallen', all(x['down'] for x in T(SUM)['scarecrows']), T(SUM)['scarecrows'])
    res['tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res['pictures'] = pics
    res['errors'] = m.errors[:10]
    check(name + ': no page errors', not m.errors, m.errors[:5])

size, touch = {'phone': ((412, 915), True), 'laptop': ((1280, 720), False)}[NAME]
with Mere(NAME, size, touch=touch, mobile=touch, extra='&creatures&fights') as m: run(m, NAME, touch)
res['pass'] = all(c['pass'] for c in res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-fights-page-%s.json' % NAME), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']))
