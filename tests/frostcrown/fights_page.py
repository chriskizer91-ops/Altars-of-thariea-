"""fights_page.py (Frostcrown Peaks, step 4, Dec 14, 2026): the animals, a random staged fight and Gate 3 (the Rime Orrery)
in the real page, made from Mirrormere's tests/mirrormere/fights_page.py. One setting a run (each under 10 minutes):
    python3 -I tests/frostcrown/fights_page.py phone     (412 x 915, touch: every choice a tap on the fight's own menu)
    python3 -I tests/frostcrown/fights_page.py laptop    (960 x 540, mouse)
  1. the animals: how many, cursed; the Hoarmantle in the road; every awake animal standing on the snow (not floating, not sunk);
     pictures of a cursed animal and of the Hoarmantle
  2. a random encounter from walking (its rate raised for the test), played by taps to the end, back to the same spot
     (pictures: the stage, her menu, a blow, cut loose)
  3. a rime wraith at the crevasse bridges (picture: the stage)
  4. Gate 3 at level 15 with Ember-in-Hand (the rite done at once): near the ice town the Orrery comes down; "How hard?"
     (picture); Not yet; back again; Easy; the three stages played by taps (Ember-in-Hand at the frozen rings, Blade at the
     threads and a frayed thread, a great ritual at the brass sun, a heal when light is low): pictures of the Orrery's stage,
     her menu there and its Freeze; won: the great altar no longer asks for it, the Hoarfrost Bell lies by it
Writes tests/frostcrown/results-fights-<setting>.json and pictures docs/frostcrown/pictures/fight-<setting>-*.jpg."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'phone'
res = {'setting': NAME, 'checks': [], 'when': time.strftime('%Y-%m-%d %H:%M')}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:600], flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; if (t) { t.style.transition = 'none'; t.classList.remove('on'); } }"
SUM = "() => __M().fight().summary()"
# what she taps: Ember-in-Hand at the frozen rings, Blade at the threads or a frayed thread, a great ritual at the brass sun,
# a heal when light is low, Ember-in-Hand when a rime wraith hits hard and no warmth holds, else the spell with the biggest number
CHOOSE = """() => { const M = __M(), F = M.fight(), C = F.core, h = C && C.menuFor; if (!h) return null;
  const ch = C.choices(M.cast.list(h.kind), h.kind).filter(c => c.ok), live = F.foes.filter(u => u.hp > 0), u = live[0], p = u && C.part(u);
  const low = Math.min(...F.heroes.filter(x => !x.down).map(x => x.light)), D = M.growth.R.D, has = id => ch.some(c => c.id === id);
  const heal = ch.find(c => D.abilities[c.id] && D.abilities[c.id].kind === 'heal');
  if (low < 40 && heal) return heal.id;
  if (p && p.how === 'ember' && has('emberInHand')) return 'emberInHand';
  if (p && p.how === 'blade') return 'blade';
  if (u && u.frayed) return 'blade';
  if (p && p.how === 'great') { const g = ch.find(c => c.kind === 'great'); if (g) return g.id; }
  if (!C.ember && has('emberInHand') && h.kind === 'kore' && low < 85) return 'emberInHand';
  const sp = ch.filter(c => c.kind === 'spell').sort((a, b) => (b.power || 0) - (a.power || 0)); return sp.length ? sp[0].id : 'blade'; }"""

def run(m, name, touch):
    T = lambda c, a=None: m.js(c, a)
    tap = m.pg.tap if touch else m.pg.click
    def shot(n): T(QUIET); m.step(2); time.sleep(0.2); m.pg.screenshot(path=os.path.join(OUT, 'fight-%s-%s.jpg' % (name, n)), type='jpeg', quality=85, timeout=180000)
    tris = []
    def settle(want_open, secs=40):
        for k in range(int(secs / 0.25)):
            if T("() => { const F = __M().fight(); return F.open && F.ready; }" if want_open else "() => !__M().fight().open"): return True
            time.sleep(0.25); T(RUN, 2)
        return False
    DIAG = "() => { const M = __M(), F = M.fight(), G = M.growth, p = M.player.pos, t = M.world.P.town; return { open: F.open, ready: F.ready, picking: F.picking, hold: M.S.hold, off: !!F.off, spent: F.spent, left: !!G.left, d: Math.round(Math.hypot(p.x - t.x, p.z - t.z)), state: F.orreryState, why: F.notReady(), lesson: !!(G.lessons && G.lessons.cur), light: [M.player.light, M.ally.light], faint: [M.player.faint, M.ally.faint] }; }"
    def play(shots=None, limit=900, stage=None):
        seen = set(); taps = 0
        for k in range(limit):
            s = T(SUM)
            if not s['open']: return s, taps
            if stage and s['foes'] and s['foes'][0]['key'] != stage: return s, taps      # (the gate's next stage has come)
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"):
                    tap('#ffMenu button[data-foe]'); taps += 1
                else:
                    want = T(CHOOSE)
                    if shots and 'menu-' + s['menu'] not in seen: seen.add('menu-' + s['menu']); shot(shots + '-menu-' + s['menu'])
                    tap('#ffMenu button[data-sp="%s"]' % want); taps += 1
                T(RUN, 4)
            else:
                T(RUN, 8)
                ev = T("() => __M().fight().events.slice(-1)[0]")
                if shots and ev and ev['what'] in ('hurt', 'cut', 'part', 'pull', 'great', 'ember') and ev['what'] not in seen: seen.add(ev['what']); T(RUN, 10); shot(shots + '-' + ev['what'])
            if k % 25 == 0: m.step(1); tris.append(T("() => __M().renderer.info.render.triangles"))
        return T(SUM), taps
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. the animals and the Hoarmantle
    b = T("() => __M().beasts().summary()")
    check(name + ': the peaks\' animals are on the land (hares, lynx, goats, Wickstoats, the Hoarmantle), most of them cursed', b and b['total'] >= 20 and b['cursed'] >= 14, {k: b.get(k) for k in ('total', 'cursed', 'built', 'great')} if b else b)
    check(name + ': the Hoarmantle stands in the road, cursed', b and b.get('great') and b['great']['cursed'], b and b.get('great'))
    gr = T("() => { const M = __M(), C = M.beasts().C, W = M.world; return C.list.filter(c => c.active && c.root).map(c => ({ sp: c.sp, n: c.n, y: +c.root.position.y.toFixed(2), g: +W.h(c.x, c.z).toFixed(2) })); }")
    off = [c for c in gr if abs(c['y'] - c['g']) > 0.6]
    check(name + ': every awake animal stands on the snow (within 0.6 m of the ground: none floating, none sunk)', not off, off[:6])
    # a cursed goat, and the Hoarmantle, pictured by a camera set on their downhill side (so no slope hides them)
    for who, d, up, tall, n in (("c => c.cursed && !c.great && c.sp === 'snowgoat'", 7, 2.2, 0.8, 'animal'), ("c => c.great", 17, 5.5, 3.2, 'hoarmantle')):
        cam = T("""([d, up, tall]) => { const M = __M(), W = M.world, c = M.beasts().C.list.find(%s); if (!c) return null;
          M.beasts().noAllyHelp = true; for (const o of M.beasts().C.list) if (o.cursed) { o.tgt = null; o.cd = 30; }
          const x = c.root ? c.root.position.x : c.x, z = c.root ? c.root.position.z : c.z, g = W.h(x, z); let b = null;
          for (let a = 0; a < 6.28; a += 0.26) { const cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, h = W.h(cx, cz); if (W.wallDist(cx, cz) < 4) continue; if (!b || h < b.h) b = { cx, cz, h, a }; }
          if (!b) return null; const bx = x + Math.cos(b.a) * (d + 5), bz = z + Math.sin(b.a) * (d + 5);
          M.park(bx, bz, Math.atan2(x - bx, z - bz), 0.1);
          M.S.freeCam = { pos: [b.cx, Math.max(b.h + 1.7, g + up), b.cz], look: [x, g + tall, z] }; M.S.snap = true; return { x, z, g, cam: b }; }""" % who, [d, up, tall])
        if cam:
            m.step(4); shot('0-' + n); m.nofree()
    T("() => { const M = __M(); M.beasts().noAllyHelp = true; for (const c of M.beasts().C.list) c.cursed && !c.great && M.beasts().C.setFree(c, true); }")      # (no animals in the way of these tests)
    # ---------------------------------------------------------------- 2. a random encounter from walking
    land = T("() => { const M = __M(), W = M.world, P = W.P, T = P.town, L = P.landing; for (let r = 120; r < 700; r += 20) for (let a = 0; a < 6.28; a += 0.3) { const x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r; if (W.wallDist(x, z) > 120 && Math.hypot(x - T.x, z - T.z) > 140 && !M.fight().nearBridge({ pos: { x, z } }) && M.marks.list.every(o => Math.hypot(o.x - x, o.z - z) > 40)) return [x, z]; } return null; }")
    T("([x, z]) => { const M = __M(), F = M.fight(); F.noRandom = false; F.rateK = 40; F.E.calm = 0; M.park(x, z, 0); }", land)
    before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    for k in range(200):
        T("() => { const M = __M(); M.input.keys = { KeyW: true }; M.S.camYaw += 0.01; }"); T(RUN, 6)
        if T("() => __M().fight().open"): break
        before = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    T("() => { __M().input.keys = {}; __M().fight().noRandom = true; }")
    settle(True)
    s = T(SUM)
    check(name + ': walking, a random fight comes (snarls, away from the bridges), the whiteout held thin', s['open'] and s['kind'] == 'snarls' and T("() => __M().edge.capT") == 0.15, s['E'])
    T(RUN, 20); shot('1-stage')
    s, taps = play(shots='1')
    settle(False)
    after = T("() => { const p = __M().player.pos; return [p.x, p.y, p.z]; }")
    check(name + ': it ends and she is back where she was; the whiteout as it was', s['result'] in ('won', 'fled', 'lost') and (s['result'] == 'lost' or sum((a - b) ** 2 for a, b in zip(after, before)) ** 0.5 < 1.5) and T("() => __M().edge.capT") is None, {'result': s['result'], 'taps': taps})
    # ---------------------------------------------------------------- 3. a rime wraith at the crevasse bridges
    br = T("() => { const b = __M().marks.bridge; return b && [b.x, b.z]; }")
    T("([x, z]) => { const M = __M(), F = M.fight(); M.park(x + 14, z + 6, 0); for (const w of [M.player, M.ally]) w.light = 100; F.start('wraith', {}); }", br); settle(True); T(RUN, 30)
    s = T(SUM)
    check(name + ': at the crevasse bridges, a rime wraith (the stage chosen off the cracks)', s['open'] and s['foes'] and s['foes'][0]['key'] == 'rimeWraithBridge', s)
    shot('2-rime-wraith')
    T("() => { const F = __M().fight(); F.core.over = { result: 'fled', t: 0.05 }; }"); T(RUN, 4); settle(False); T(RUN, 30)
    # ---------------------------------------------------------------- 4. Gate 3
    T("() => { const G = __M().growth; G.quickRites(); }")
    g0 = T("() => __M().growth.greatState()")
    check(name + ': at level 15 with the rite done, the great altar asks for the Rime Orrery first', any(x['what'] == 'rimeOrrery' for x in g0['missing']), g0['missing'])
    tw = T("() => { const t = __M().world.P.town; return [t.x, t.z]; }")
    T("([x, z]) => { const M = __M(); M.park(x - 45, z, Math.PI / 2); for (const w of [M.player, M.ally]) w.light = 100; }", tw)
    settle(False)
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
        time.sleep(0.1)
    check(name + ': near the ice town the Rime Orrery comes down, and "How hard?" shows', T("() => __M().fight().picking"), T(DIAG))
    if not T("() => __M().fight().picking"):
        res[name + '-errors'] = m.errors[:10]; check(name + ': no page errors', not m.errors, m.errors[:5]); return
    shot('3-how-hard')
    tap('#bossPick button.not'); T(RUN, 6)
    check(name + ': Not yet: it rises back over the town', T(SUM)['orrery']['state'] == 'up' and not T("() => __M().fight().open"), T(SUM)['orrery'])
    T("([x, z]) => { const M = __M(); M.park(x - 140, z, 0); }", tw); T(RUN, 6)
    T("([x, z]) => { const M = __M(); M.park(x - 45, z, Math.PI / 2); }", tw)
    for k in range(60):
        T(RUN, 6)
        if T("() => __M().fight().picking"): break
        time.sleep(0.1)
    tap('#bossPick button[data-b="easy"]'); settle(True); T(RUN, 20)
    s = T(SUM)
    check(name + ': Easy: the gate opens in the town with a rime wraith', s['open'] and s['gate'] and s['gate']['setting'] == 'easy' and s['foes'][0]['key'] == 'rimeWraith', s)
    shot('4-gate-wraith')
    stages = []
    for i in range(3):
        k = T(SUM)
        if not k['open']: break
        stages.append(k['foes'][0]['key'] if k['foes'] else None)
        if k['foes'] and k['foes'][0]['key'] == 'rimeOrrery': T(RUN, 30); shot('5-rime-orrery')
        s, taps = play(shots='gate%d' % i, limit=1200, stage=stages[-1])
    s = T(SUM)
    check(name + ': the gate\'s stages in order', stages == ['rimeWraith', 'rimeWraithCrown', 'rimeOrrery'][:len(stages)], stages)
    cut = T("() => __M().growth.rimeOrreryBeaten")
    check(name + ': Easy won by taps (the Rime Orrery cut loose), or lost and it rose back', cut or s['orrery']['state'] == 'up', {'result': s['result'], 'orrery': s['orrery'], 'cut': cut})
    if cut:
        T(RUN, 40)
        fa = T("() => __M().fight().fallAt()")
        T("""([x, z]) => { const M = __M(), W = M.world, t = W.P.town, a = Math.atan2(t.z - z, t.x - x), cx = x + Math.cos(a) * 26, cz = z + Math.sin(a) * 26, g = W.h(x, z);
          M.park(x + Math.cos(a) * 15 + Math.sin(a) * 4, z + Math.sin(a) * 15 - Math.cos(a) * 4, a + Math.PI / 2, 0.15);
          M.S.freeCam = { pos: [cx, Math.max(W.h(cx, cz), g) + 11, cz], look: [x, g + 2, z] }; M.S.snap = true; }""", [fa['x'], fa['z']]); m.step(8); shot('6-fallen'); m.nofree()
        g1 = T("() => __M().growth.greatState()")
        check(name + ': after it, the great altar no longer asks for the Rime Orrery; Easy kept for the journey', not any(x['what'] == 'rimeOrrery' for x in g1['missing']) and T("() => __M().growth.bosses.rimeOrrery") == 'easy', g1['missing'])
        bell = T("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'hoarfrostBell'); return f && { shown: !!(f.obj && f.obj.visible), locked: G.locked(f), x: Math.round(f.x), z: Math.round(f.z) }; }")
        check(name + ': the Hoarfrost Bell now lies by the fallen Orrery, to be taken', bell and not bell['locked'], bell)
    res[name + '-tris'] = {'max': max(tris) if tris else None, 'n': len(tris)}
    res[name + '-errors'] = m.errors[:10]
    check(name + ': no page errors', not m.errors, m.errors[:5])

size, touch = ((412, 915), True) if NAME == 'phone' else ((960, 540), False)
t0 = time.time()
with Mere(NAME, size, touch=touch, mobile=touch, extra='&creatures&fights') as m:
    res['load_s'] = round(m.load, 1); run(m, NAME, touch)
res['seconds'] = round(time.time() - t0)
json.dump(res, open(os.path.join(HERE, 'results-fights-%s.json' % NAME), 'w'), indent=1)
print(sum(c['pass'] for c in res['checks']), 'of', len(res['checks']), res['seconds'], 's')
