"""lesson_pics.py: Mirrormere, step 3 stage C (Dec 13): a picture of every lesson card on this page, each shown again the way
Gear's "How to play" shows it (its replay), with the witches put where the lesson belongs (at the camp altar, on the water,
under it, at the stones, ...). Checks on each card: it is the lesson asked for; its text is at least 13 px; it does not
cover the ring round its control, its marker in the world, the prompt button, either witch, or the standing stones; on the
Phone it keeps to the upper part of the screen (the lower part is the thumbs' and the witches').
  python3 -I tests/mirrormere/lesson_pics.py laptop|phone
Pictures docs/mirrormere/step-3c/screenshots/pic-<setting>-<lesson>.jpg (ALTARS_SHOTS for another folder); numbers in
tests/mirrormere/results-lesson-pics-<setting>.json."""
import json, math, os, re, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; PHONE = SET == 'phone'
W, H = (412, 915) if PHONE else (1280, 720)
SH = os.environ.get('ALTARS_SHOTS') or os.path.join(REPO, 'docs', 'mirrormere', 'step-3c', 'screenshots'); os.makedirs(SH, exist_ok=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }"
res = {'setting': SET, 'checks': [], 'lessons': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got, default=str)[:500], flush=True)
# where each lesson belongs (run before it is shown again)
FACE_I = "const I = M.marks.P.island;"
SITE1 = "const G = M.growth, s = G.sites.find(o => o.n === 1), sx = s.x + Math.sin(s.rot) * 2.2, sz = s.z + Math.cos(s.rot) * 2.2;"
EDGE = """const W = M.world, s = W.SPAWN, I = M.marks.P.island, L = Math.hypot(I.x - s.x, I.z - s.z); let e = null; for (let t = 0; t < L; t += 0.5) { const x = s.x + (I.x - s.x) * t / L, z = s.z + (I.z - s.z) * t / L; if (W.h(x, z) < W.wlAt(x, z) - 0.9) { e = [s.x + (I.x - s.x) * (t - 3) / L, s.z + (I.z - s.z) * (t - 3) / L, t]; break; } }"""
WATER = """const W = M.world, s = W.SPAWN, I = M.marks.P.island, L = Math.hypot(I.x - s.x, I.z - s.z); let e = null; for (let t = 0; t < L; t += 0.5) { const x = s.x + (I.x - s.x) * t / L, z = s.z + (I.z - s.z) * t / L; if (W.wlAt(x, z) - W.h(x, z) > 3) { e = [x, z]; break; } }"""
GREAT = "const g = M.growth.great, x = g.x + Math.sin(g.rot) * 4.2, z = g.z + Math.cos(g.rot) * 4.2;"
STONES = "const P = M.marks.P.stones, x = P.x + Math.sin(P.yaw) * 4.5, z = P.z + Math.cos(P.yaw) * 4.5;"
VILL = "const v = M.marks.P.village;"
SET_AT = {
  'mere:arrive': "() => { const M = __M(), s = M.world.SPAWN; M.park(s.x, s.z, s.yaw); }",
  'take': "() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'reedNecklace'); M.growth.taken.delete(f); const lo = M.marks.P.lodge; M.park(f.x + Math.sin(lo.yaw || 0) * 1.0, f.z + Math.cos(lo.yaw || 0) * 1.0, Math.atan2(-Math.sin(lo.yaw || 0), -Math.cos(lo.yaw || 0))); }",
  'rest': "() => { const M = __M(); " + SITE1 + " s.raised = true; s.model.raise(1); M.park(sx, sz, Math.atan2(s.x - sx, s.z - sz)); }",
  'passive': "() => { const M = __M(); M.growth.openGear(); }",
  'weave': "() => { const M = __M(); " + SITE1 + " M.park(sx, sz, Math.atan2(s.x - sx, s.z - sz)); M.growth.ui.gear.atAltar({ id: s.id, kind: s.kind, rested: true }); M.growth.p.pause(); M.growth.gearOpen = true; }",
  'mere:wind': "() => { const M = __M(), W = M.world, I = M.marks.P.island; let best = null; for (let a = 0; a < 6.28; a += 0.1) for (let r = 200; r < 700; r += 5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; const ws = W.windAt(x, z).s; if (ws > 0.2 && ws < 0.6 && W.h(x, z) > W.wlAt(x, z) + 1) { best = [x, z, a]; break; } if (best) break; } if (best) M.park(best[0], best[1], best[2] + Math.PI); }",
  'fell': "() => { const M = __M(), p = M.player; p.pos.y += 40; p.ground = false; p.vy = -9; p.airTop = p.pos.y + 12; }",
  'mere:swim': "() => { const M = __M(); " + WATER + " if (e) { M.park(e[0], e[1], Math.atan2(I.x - e[0], I.z - e[1])); M.player.pos.y = W.wlAt(e[0], e[1]) - 0.9; } }",
  'rite:moonstep': "() => { const M = __M(); " + EDGE + " if (e) M.park(e[0], e[1], Math.atan2(I.x - e[0], I.z - e[1])); }",
  'mere:moonstep': "() => { const M = __M(); " + WATER + " if (e) { M.park(e[0], e[1], Math.atan2(I.x - e[0], I.z - e[1])); M.cast.field.moon = 18; M.player.pos.y = W.wlAt(e[0], e[1]) + 0.02; } }",
  'great': "() => { const M = __M(); " + GREAT + " M.park(x, z, Math.atan2(g.x - x, g.z - z)); }",
  'mere:stillToDo': "() => { const M = __M(); " + GREAT + " M.park(x, z, Math.atan2(g.x - x, g.z - z)); }",
  'rite:lanternSight': "() => { const M = __M(); " + GREAT + " M.park(x, z, Math.atan2(g.x - x, g.z - z)); }",
  'mere:greatLit': "() => { const M = __M(); " + GREAT + " M.park(x, z, Math.atan2(g.x - x, g.z - z)); }",
  'mere:stones': "() => { const M = __M(); " + STONES + " M.park(x, z, Math.atan2(P.x - x, P.z - z)); }",
  'mere:reedbreath': "() => { const M = __M(); " + STONES + " M.park(x, z, Math.atan2(P.x - x, P.z - z)); }",
  'mere:reedLand': "() => { const M = __M(); " + STONES + " M.park(x, z, Math.atan2(P.x - x, P.z - z)); }",
  'mere:village': "() => { const M = __M(); " + VILL + " M.park(v.x - 14, v.z, Math.PI / 2); M.player.pos.y = M.world.wlAt(v.x, v.z) - 0.9; }",
  'mere:glint': "() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'lilyPadJar'); M.park(f.x + 3, f.z + 3, Math.atan2(-3, -3)); M.player.pos.y = M.world.wlAt(f.x, f.z) - 0.9; }",
  'mere:glintReed': "() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'lilyPadJar'); M.park(f.x + 3, f.z + 3, Math.atan2(-3, -3)); M.player.pos.y = M.world.wlAt(f.x, f.z) - 0.9; }",
  'mere:wayOut': "() => { const M = __M(), e = M.growth.edge, k = (e.r - 60) / e.r, x = e.from.x + (e.x - e.from.x) * k, z = e.from.z + (e.z - e.from.z) * k; M.park(x, z, Math.atan2(e.x - x, e.z - z)); }",
  'mere:bridge': "() => { const M = __M(); " + SITE1 + " if (M.player.kind !== 'kore') M.swap(); M.park(sx + 4, sz + 4, Math.atan2(s.x - sx, s.z - sz) + 1.5); M.cast.pick('threadbridge'); }",
}
# the dives: Reedbreath cast over the village, she sinks to the bed (both lessons under the water)
DIVE = "() => { const M = __M(), G = M.growth; G.quickRites(); if (M.player.kind !== 'io') M.swap(); const v = M.marks.P.village, f = G.finds.find(f => f.id === 'heronSkull'); G.taken.delete(f); M.park(v.x - 2, v.z + 1.5, Math.atan2(f.x - v.x + 2, f.z - v.z - 1.5)); M.player.pos.y = M.world.wlAt(v.x, v.z) - 0.9; M.cast.field.cd = {}; M.cast.pick('reedbreath'); M.cast.cast(); }"
FILL = {'learned': {'spell': 'Crescent Blades'}, 'mere:greatLit': {'places': 8, 'candles': 6}}
INFO = """(id) => { const L = __M().lessons, c = document.getElementById('lesson'), r = e => { if (!e || e.classList.contains('gone')) return null; const b = e.getBoundingClientRect(); if (b.width < 2) return null; return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const s = L.cur ? L.step() : null, tg = s ? L.target(s) : null, fs = [...c.querySelectorAll('p, .lh span, button')].map(e => parseFloat(getComputedStyle(e).fontSize));
  const g = document.getElementById('gAct'), screen = __M().growth.ui.gear.isOpen() || __M().growth.ui.viewing || __M().growth.ui.setting;
  return { cur: L.cur && L.cur.id, si: L.cur ? L.si[L.cur.id] || 0 : -1, words: c.querySelector('p').textContent, title: c.querySelector('.lh span').textContent, card: r(c), ring: r(document.getElementById('lring')), mark: r(document.getElementById('lmark')),
    target: tg ? tg.sel : null, minFont: Math.min(...fs), witches: screen ? [] : L.witchBoxes(), stones: L.stonesBox(), gAct: g && L.visible(g) ? r(g) : null, screen, lok: !c.querySelector('.lok').classList.contains('gone'), diving: __M().cast.diving() }; }"""
with Mere(SET, (W, H), touch=PHONE, mobile=PHONE, extra='&fresh&lessons') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 30)
    ids = T('() => __M().lessons.list.map(l => l.id)')
    T('() => { const L = __M().lessons; for (const l of L.list) L.done[l.id] = 1; L.cur = null; L.queue = []; }')      # (each is shown again on its own, as from How to play)
    res['count'] = len(ids)
    order = [i for i in ids if i not in ('mere:dive', 'mere:takeUnder')] + ['mere:dive', 'mere:takeUnder']
    for lid in order:
        T("() => { const M = __M(), G = M.growth; if (G.ui.viewing) G.ui.viewClose(); if (G.ui.setting) G.ui.setClose(); const x = document.querySelector('#gearView .gr-x'); if (G.ui.gear.isOpen() && x) x.click(); const s = document.getElementById('spellList'); if (s) s.remove(); M.S.freeCam = null; M.cast.field.moon = 0; if (M.player.kind !== 'io') M.swap(); }")
        T(RUN, 3)
        if lid == 'mere:dive':
            T(DIVE)
            for _ in range(30):
                T(RUN, 6)
                if T('() => __M().cast.dive.bed'): break
        elif lid == 'mere:takeUnder':
            T("() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'heronSkull'), p = M.player; p.pos.x = f.x + 0.9; p.pos.z = f.z + 0.6; M.S.camYaw = Math.atan2(-0.9, -0.6); }"); T(RUN, 8)
        elif lid in SET_AT: T(SET_AT[lid]); T(RUN, 8 if lid != 'fell' else 2)
        T("([id, fill]) => { const L = __M().lessons; L.cur = null; L.queue = []; if (fill) L.data[id] = fill; L.replay(id); }", [lid, FILL.get(lid)])
        if lid == 'passive': T("() => __M().growth.openGear()")
        if lid == 'weave': T(SET_AT['weave'])
        if lid == 'fell': T(SET_AT['fell'])
        T(RUN, 2 if lid == 'fell' else 3); T(QUIET); m.step(2)
        if lid == 'fell': T("() => { const p = __M().player; p.vy = -9; }")
        i = T(INFO, lid)
        f = os.path.join(SH, 'pic-%s-%s.jpg' % (SET, lid.replace(':', '-'))); m.pg.screenshot(path=f, type='jpeg', quality=86, timeout=180000)
        over = lambda a, b: a and b and a['x'] < b['x'] + b['w'] and b['x'] < a['x'] + a['w'] and a['y'] < b['y'] + b['h'] and b['y'] < a['y'] + a['h']
        cv = [n for n, r in (('ring', i['ring']), ('marker', i['mark']), ('prompt', i['gAct']), ('stones', i['stones'])) if over(i['card'], r)] + ['witch' for b in i['witches'] if over(i['card'], b) and b['h'] < H * 0.8]
        low = PHONE and not i['screen'] and i['card'] and i['card']['y'] + i['card']['h'] > H * 0.62
        T("(id) => { const L = __M().lessons; L.done[id] = 1; L.cur = null; L.queue = []; L.hide(); }", lid)      # (done again, so it does not come back)
        # (at the standing stones on a Phone there is no place clear of both the stones and the witches: the stones come first,
        # so there the card may stand over a witch; counted, and listed in the report)
        stonesFirst = PHONE and i['stones'] is not None and cv == ['witch']
        if stonesFirst: res.setdefault('overWitchAtStones', []).append(lid)
        res['lessons'][lid] = {**i, 'picture': os.path.basename(f), 'covers': cv, 'low': low, 'stonesFirst': stonesFirst}
        ok = i['cur'] == lid and i['card'] is not None and i['minFont'] >= 13 and (not cv or stonesFirst) and (not low or stonesFirst)
        check('%s: "%s" (smallest text %.0f px; ring on %s%s)' % (lid, i['words'], i['minFont'], i['target'] or ('a marker' if i['mark'] else 'nothing'), '' if not cv else ('; over a witch, to keep off the stones' if stonesFirst else '; COVERS ' + ', '.join(cv))), ok, {k: i[k] for k in ('cur', 'card', 'ring', 'mark', 'witches', 'stones', 'gAct', 'minFont')})
    check('every lesson on the page pictured (%d)' % len(res['lessons']), len(res['lessons']) == len(ids), sorted(set(ids) - set(res['lessons'])))
    # under the water: no Got it on the cards shown there
    uw = {k: v for k, v in res['lessons'].items() if v['diving']}
    check('under the water (%s): no "Got it" on those cards' % sorted(uw), uw and not any(v['lok'] for v in uw.values()), {k: v['lok'] for k, v in uw.items()})
    # the thinking time with a card up
    ms = T("""() => { const M = __M(), L = []; for (let k = 0; k < 120; k++) { const a = performance.now(); M.lessons.update(); L.push(performance.now() - a); } L.sort((a, b) => a - b); return { median: L[60], p95: L[114] }; }""")
    res['lessonsMs'] = ms
    check('the lessons\' own share of a frame with a card up: %.2f ms median (%.2f ms at the 95th)' % (ms['median'], ms['p95']), ms['median'] < 1.0, ms)
    res['errors'] = m.errors[:10]; res['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests from the page to the internet', not m.requests, m.requests[:3])
res['passed'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-lesson-pics-%s%s.json' % (SET, os.environ.get('ALTARS_RES_TAG', ''))), 'w'), indent=1, default=str)
print('passed', res['passed'], 'of', res['of'])
