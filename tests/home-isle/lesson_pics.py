"""lesson_pics.py: Home Isle, step 3e: a picture of every lesson's first step, as a phone shows it (412 x 915), each
lesson shown again from Gear's "How to play" way (its replay), with the witches put where the lesson belongs. Checks on
each: the card's words are at least 13 px, the card does not cover the button or marker it points at, nor the
witches; the ring is round the right control. Pictures docs/home-isle/step-3e/screenshots/lesson-<id>.jpg; numbers in
tests/home-isle/results-lesson-pics.json. Also: Skip, How to play, and the thinking time with a card up."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', os.environ.get('ALTARS_SHOTS', 'step-4'), 'screenshots'); os.makedirs(SH, exist_ok=True)
LESSONS = json.load(open(os.path.join(HERE, '..', '..', 'game', 'home-isle', 'lessons.json')))['lessons']
res = {'checks': [], 'lessons': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }"
SITE = "const s = M.growth.sites.find(o => o.id === 'home-lesser-1'), sx = s.x + Math.sin(s.rot) * 2.4, sz = s.z + Math.cos(s.rot) * 2.4;"
# where each lesson belongs (JS run before it is shown again); none: where the walk left her, at the start
SET = {
  'altar': "() => { const M = __M(); M.park(10, 170, 3.6); }",
  'take': "() => { const M = __M(), G = M.growth, f = G.finds.find(f => !f.site && f.at !== 'The Drift 5'); G.taken.delete(f); M.park(f.x + 1.2, f.z + 1.2, Math.atan2(-1.2, -1.2)); }",
  'shrine': "() => { const M = __M(), a = M.marks.altars.find(a => !M.growth.riteOf(a)); a.kindled = false; const x = a.x + Math.sin(a.rot) * 2.5, z = a.z + Math.cos(a.rot) * 2.5; M.park(x, z, Math.atan2(a.x - x, a.z - z)); }",
  'castShrine': "() => { const M = __M(), a = M.marks.altars.find(a => !M.growth.riteOf(a)); a.kindled = false; const x = a.x + Math.sin(a.rot) * 20, z = a.z + Math.cos(a.rot) * 20; M.park(x, z, Math.atan2(a.x - x, a.z - z)); M.cast.pick('lunarMend'); }",
  'rite': "() => { const M = __M(), a = M.marks.altars.find(a => a.spot.kind === 'bell'); const x = a.x + Math.sin(a.rot) * 3, z = a.z + Math.cos(a.rot) * 3; M.park(x, z, Math.atan2(a.x - x, a.z - z)); }",
  'rest': "() => { const M = __M(); " + SITE + " M.park(sx, sz, Math.atan2(s.x - sx, s.z - sz)); }",
  'weave': "() => { const M = __M(); " + SITE + " M.park(sx, sz, Math.atan2(s.x - sx, s.z - sz)); }",
  'passive': "() => { const M = __M(); M.growth.openGear(); }",
  'updraft': "() => { const M = __M(), w = M.marks.wells.find(w => w.of === 'moonstair'); M.park(w.x + 0.3, w.z + 0.3, 0); }",
  'basket': "() => { const M = __M(); M.park(10, 170, 3.6); }",
  'climb': "() => { const M = __M(), f = M.lessons.point('drift1foot'); M.park(f.x, f.z, 0); }",
  'island': "() => { const M = __M(), g = M.marks.garden, d = M.marks.list.find(i => i.name === 'The Drift 5'), u = Math.atan2(d.x - g.x, d.z - g.z), x = g.x + Math.sin(u) * 15, z = g.z + Math.cos(u) * 15, p = M.player; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; M.S.camYaw = u; }",
  'great': "() => { const M = __M(), g = M.growth.great, x = g.x + Math.sin(g.rot) * 6, z = g.z + Math.cos(g.rot) * 6; M.park(x, z, Math.atan2(g.x - x, g.z - z)); }",
  'wind': "() => { const M = __M(), e = M.growth.edge.shore; M.park(e.x * 0.95, e.z * 0.95, Math.atan2(e.x, e.z)); }",
  'wayOut': "() => { const M = __M(), e = M.growth.edge.shore; M.park(e.x * 0.97, e.z * 0.97, Math.atan2(e.x, e.z)); }",
  'rite:moonstep': "() => { const M = __M(), a = M.marks.altars.find(a => a.spot.kind === 'basin'); M.park(a.x + 3, a.z + 3, 0); }",
  'fell': "() => { const M = __M(), p = M.player; p.pos.y += 40; p.ground = false; p.vy = -9; }",
}
NEAR = "() => { const M = __M(), B = M.beasts(), c = B.C.list.find(c => c.cursed && c.sp === 'hound'), x = c.x + %s, z = c.z; M.park(x, z, Math.atan2(c.x - x, c.z - z)); c.state = 'chase'; c.tgt = M.player.target; }"
SET.update({'fight': "() => { const M = __M(), F = M.fight(); F.fast = true; M.park(-60, 20, 0); F.start('snarls', { pack: 2 }); }", 'wraith': "() => { const M = __M(), F = M.fight(), w = F.wraith; F.fast = true; M.park(w.x + 15, w.z, -Math.PI / 2); F.start('wraith'); }", 'beast': NEAR % 14, 'thanks': NEAR % 14, 'blade': NEAR % 2.5, 'hurt': NEAR % 10})
SET['bossPick'] = "() => { const M = __M(), F = M.fight(), w = F.wraith; M.park(w.x + 15, w.z, -Math.PI / 2); F.pickBoss('wraith'); }"      # (Dec 11: the gate boss's picker, with its lesson beside it)
FILL = {'learned': {'spell': 'Lunar Mend'}, 'thanks': {'beast': 'Thornhound'}, 'greatLit': {'places': 6, 'candles': 4}}
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&level=2&have=all&creatures&fights') as m:
    T = lambda c, a=None: m.js(c, a)
    T("() => { const M = __M(), G = M.growth; for (const id of ['windcall', 'vinecall', 'moonstep', 'starfold', 'lanternSight']) for (const w of ['io', 'kore']) if (!G.st.witches[w].learned.includes(id)) G.st.witches[w].learned.push(id); }")
    T(RUN, 30)
    T("() => { const M = __M(), B = M.beasts(); if (B) B.noAllyHelp = true; for (const w of [M.player, M.ally]) w.invT = 1e9; }")      # (quiet pictures: Kore does not join in; no lunge lands)
    # every lesson, in order
    think = []
    for l in LESSONS:
        lid = l['id']
        T("() => { const M = __M(), G = M.growth; if (G.ui.viewing) G.ui.viewClose(); if (G.ui.setting) G.ui.setClose(); const x = document.querySelector('#gearView .gr-x'); if (G.ui.gear.isOpen() && x) x.click(); const s = document.getElementById('spellList'); if (s) s.remove(); M.S.freeCam = null; }")
        T("() => { const M = __M(), F = M.fight(), bp = document.getElementById('bossPick'); if (bp && !bp.classList.contains('gone')) { bp.classList.add('gone'); F.picking = false; M.S.hold = false; F.hud(true); } }")      # (a picker left open by the last lesson)
        if T("() => { const F = __M().fight(); return !!(F && F.open); }"): T("() => { const F = __M().fight(); F.over = { result: 'fled', t: 0 }; }"); time.sleep(0.4); T(RUN, 20); time.sleep(0.4); T("() => { const M = __M(); M.park(0, 175, Math.PI); M.fight().wraith.state = 'dormant'; M.fight().wraith.m.root.visible = false; }"); T(RUN, 5)      # (away from the wraith, so it does not rise again)
        T(RUN, 3)
        if lid in SET: T(SET[lid]); T(RUN, 6)
        if lid in ('fight', 'wraith'): time.sleep(0.6); T(RUN, 30)
        T("([id, fill]) => { const L = __M().lessons; L.cur = null; L.queue = []; if (fill) L.data[id] = fill; L.replay(id); }", [lid, FILL.get(lid)])
        if lid in ('weave',): T("() => { const M = __M(); M.growth.act(M.growth.nearest()); }"); T(RUN, 4)
        if lid in ('passive',): T("() => __M().growth.openGear()")
        T(RUN, 3); T(QUIET); m.step(2); time.sleep(0.3)
        info = T("""() => { const L = __M().lessons, c = document.getElementById('lesson'), r = e => { if (!e || e.classList.contains('gone')) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
          const s = L.cur ? L.step() : null, tg = s ? L.target(s) : null, fs = [...c.querySelectorAll('p, .lh span, button')].map(e => parseFloat(getComputedStyle(e).fontSize));
          const M = __M(), wv = [M.player, M.ally].map(w => { const v = w.pos.clone(); v.y += 1; v.project(M.camera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, front: v.z < 1 }; });
          return { cur: L.cur && L.cur.id, si: L.cur ? L.si[L.cur.id] || 0 : -1, words: c.querySelector('p').textContent, card: r(c), ring: r(document.getElementById('lring')), mark: r(document.getElementById('lmark')),
            target: tg ? tg.sel : null, minFont: Math.min(...fs), witches: wv }; }""")
        f = os.path.join(SH, 'lesson-%s.jpg' % lid.replace(':', '-')); m.pg.screenshot(path=f, type='jpeg', quality=86)
        card, ring, mark = info['card'], info['ring'], info['mark']
        over = lambda a, b: a and b and a['x'] < b['x'] + b['w'] and b['x'] < a['x'] + a['w'] and a['y'] < b['y'] + b['h'] and b['y'] < a['y'] + a['h']
        covers = [n for n, r in (('ring', ring), ('marker', mark)) if over(card, r)]
        wit = [w for w in info['witches'] if w['front'] and card and card['x'] <= w['x'] <= card['x'] + card['w'] and card['y'] <= w['y'] <= card['y'] + card['h']]
        res['lessons'][lid] = {**info, 'picture': os.path.basename(f), 'covers': covers, 'coversWitch': bool(wit)}
        ok = info['cur'] == lid and info['card'] is not None and info['minFont'] >= 13 and not covers and not wit
        sel = (l['steps'][0].get('point') or '')
        check('%s: first step shown ("%s"); smallest card text %.0f px; ring on %s; covers nothing it points at%s' % (lid, info['words'], info['minFont'], info['target'] or ('a marker' if mark else 'nothing (a step that only tells)'), '' if not covers else ' (covers ' + ', '.join(covers) + ')'), ok, info)
    # Skip; How to play; thinking time with a card up
    T("() => { const L = __M().lessons; L.cur = null; L.queue = []; L.replay('jump'); }"); T(RUN, 3)
    m.pg.tap('#lesson .lskip'); T(RUN, 2)
    check('Skip ends the lesson and marks it seen (skipped)', T("() => { const L = __M().lessons; return (!L.cur || L.cur.id !== 'jump') && L.done.jump === 's'; }"), T("() => __M().lessons.done.jump"))
    T("() => __M().growth.openGear()"); T(RUN, 2); time.sleep(0.4)
    how = T("() => [...document.querySelectorAll('#howList [data-how]')].map(b => b.querySelector('.n').textContent)")
    m.step(1); m.pg.screenshot(path=os.path.join(SH, 'how-to-play.jpg'), type='jpeg', quality=86)
    T("() => { const l = document.getElementById('howList'); if (l) l.scrollIntoView({ block: 'end' }); }"); time.sleep(0.3)
    m.pg.screenshot(path=os.path.join(SH, 'how-to-play-list.jpg'), type='jpeg', quality=86)
    check('Gear\'s first page lists How to play: %d lessons met' % len(how), len(how) >= len(LESSONS) - 1, how)
    m.pg.tap('#howList [data-how="chooser"]'); T(RUN, 3)
    check('tapping one shows it again (the chooser lesson, from its first step), and Gear closes', T("() => { const L = __M().lessons; return L.cur && L.cur.id === 'chooser' && (L.si.chooser || 0) === 0 && !__M().growth.ui.gear.isOpen(); }"), T("() => [__M().lessons.cur && __M().lessons.cur.id]"))
    ms = T("""() => { const M = __M(), t = []; for (let k = 0; k < 120; k++) { const a = performance.now(); M.frame(1 / 30); t.push(performance.now() - a); } t.sort((a, b) => a - b); const L = []; for (let k = 0; k < 120; k++) { const a = performance.now(); M.lessons.update(); L.push(performance.now() - a); } L.sort((a, b) => a - b);
      return { frameMedian: t[60], frame95: t[114], lessonsMedian: L[60], lessons95: L[114] }; }""")
    res['think'] = ms
    check('thinking time with a lesson card up: the whole frame %.1f ms (median, this machine draws in software), of which the lessons %.2f ms' % (ms['frameMedian'], ms['lessonsMedian']), ms['lessonsMedian'] < 1.0, ms)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-lesson-pics.json'), 'w'), indent=1); print(res['summary'])
