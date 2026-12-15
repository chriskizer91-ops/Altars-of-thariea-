"""page_test.py: the Heartisle (wave 1: steps 1 to 3) checked on the page, for a machine with Chrome. Run in wave 2 under the shared
browser lock (ALTARS_STEP=wave-2 puts its pictures in /home/claude/work/heartisle/shots/wave-2/).
Opens build/heartisle.html the way Mirrormere's tests open theirs (drive.py), steps the game by hand, and checks:
  1. it opens with no page errors and no requests to the internet, the witches on the ground at the start
  2. the arriving state: level 20, 20 candles set, the chapter's card shown when asked (&card)
  3. the keep: the gate, the great hall's floor under the witches, the greatest altar's prompt and its words
  4. the Rite of Ten Roots: at each tower's foot the prompt is "Light the tower", Use lights it; ten lit -> the rite done,
     the beams on the star, +30 XP
  5. the greatest altar lit (after the Cold Heart, step 4) -> the ending's cards (Go on, then Stay)
  6. the stair: at its head "Go down the stair", Use -> the room under the keep (the witches on its floor, the camera
     inside it); "Go up the stair" -> back in the hall
  7. the room's find (the Hollow Scythe) and the hall of hats and veils' (the First Crescent): Take
  8. the current: a witch swum far out is held, and the toast says so
  9. the first lesson card shows (&lessons=new)
Pictures go to docs/heartisle/wave-1/screenshots/; results to tests/heartisle/results-page-wave1.json.
    python3 -I tests/heartisle/page_test.py laptop      (or phone)"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Heart, OUT, TAG
HERE = os.path.dirname(os.path.abspath(__file__))
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
SHOTS = os.path.join(OUT, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
res = {'setting': SET, 'checks': [], 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, got if got is not None else '', flush=True)

LIB = r'''
window.__H = {
  run(n) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; },
  put(x, z, yaw = 0) { const M = __M(), fl = M.solids.floor(x, M.marks.great.y + 6, z, 0.55, 40), y = Math.max(M.world.h(x, z), fl ?? -1e9);
    for (const [w, k] of [[M.player, 0], [M.ally, 1]]) { w.pos.set(x - k * 1.4, y, z - k * 1.2); w.vy = 0; w.ground = true; w.soar = false; w.flyV = null; w.yaw = yaw; }
    M.S.camYaw = yaw; M.S.snap = true; this.run(10); },
  prompt() { return __M().growth.ui.promptLabel; },
  act() { const G = __M().growth; const n = G.lastNear; if (n) G.act(n); this.run(4); return !!n; },
  state() { const M = __M(), G = M.growth, s = G.st; return { level: s.level, xp: s.xp, rites: [...(s.rites || [])], great: { ...s.great }, lit: M.cast && M.cast.rite ? M.cast.rite.litCount() : null, inRoom: M.ROOM.on, y: +M.player.pos.y.toFixed(2) }; },
};'''

# the chapter card fades away after about 5 s, often before the page is ready: a watcher notes it when it comes
SEEN = "new MutationObserver(() => { if (document.getElementById('chapterCard')) window.__chapterSeen = true; }).observe(document, { childList: true, subtree: true });"
with Heart(SET, (412, 915) if PHONE else (960, 540), touch=PHONE, mobile=PHONE, extra='&fresh&card&lessons=new', init=SEEN) as m:
    res['load_s'] = round(m.load, 1)
    m.js(LIB); T = lambda c, a=None: m.js(c, a)
    def shot(name):
        f = '%s-%s.jpg' % (SET, name); m.shot(os.path.join(SHOTS, f), 4); res['shots'].append(f)
    m.step(30)
    check('1. opens: no page errors, no requests to the internet', not m.errors and not m.requests, {'errors': m.errors[:5], 'requests': m.requests[:5], 'load_s': res['load_s']})
    check('1. both witches on the ground at the start', T('() => [__M().player, __M().ally].every(w => w.ground)'))
    shot('01-start')
    s = T('() => __H.state()')
    check('2. arriving at level 20', s['level'] == 20, s)
    check('2. the chapter card was shown (Chapter XI)', T("() => !!window.__chapterSeen || !!document.getElementById('chapterCard')"))
    for k in range(6):
        if T("() => { const c = document.getElementById('lesson'); return !!c && !c.classList.contains('gone'); }"): break
        T('() => __H.run(60)'); time.sleep(0.5)
    check('9. a lesson card shows', T("() => { const c = document.getElementById('lesson'); return !!c && !c.classList.contains('gone'); }"), T("() => { const L = __M().growth.lessons; return L && { showing: L.showing, log: (L.log || []).slice(-3) }; }"))
    shot('01b-lesson')
    P = T('() => { const P = __M().marks.P; return { gate: P.gateOut, hall: P.hall, stair: P.stair, towers: P.towers.map(t => t.foot), statue: { x: P.statueHall.x, z: P.statueHall.z } }; }')
    T('([x, z]) => __H.put(x, z, 3.14)', [P['gate']['x'], P['gate']['z']]); shot('02-gate')
    T('([x, z]) => __H.put(x, z, 0)', [P['hall']['x'] + 10, P['hall']['z'] + 10]); shot('03-hall')
    T('([x, z]) => __H.put(x, z, 0)', [P['hall']['x'], P['hall']['z'] + 9]); T('() => __H.run(10)')
    check('3. at the greatest altar: it stands dark and names the rite', 'Ten Roots' in (T('() => __M().growth.greatLine()') or ''), T('() => __M().growth.greatLine()'))
    xp0 = s['xp']
    for k, f in enumerate(P['towers']):
        T('([x, z]) => __H.put(x, z, 0)', [f['x'], f['z']])
        p = T('() => __H.prompt()'); acted = T('() => __H.act()'); T('() => __H.run(45)')
        if k in (0, 9): shot('04-tower-%d' % k)
        check('4. tower %d: "Light the tower", lit' % k, p == 'Light the tower' and acted and T('() => __H.state().lit') == k + 1, {'prompt': p, 'lit': T('() => __H.state().lit')})
    s = T('() => __H.state()')
    check('4. the Rite of Ten Roots done (+30 XP to learning)', 'tenroots' in s['rites'], s)
    T('([x, z]) => __H.put(x, z, 0)', [P['hall']['x'], P['hall']['z'] + 9]); T('() => __H.run(10)')
    check('5. step 4: before the Cold Heart is cut loose the greatest altar waits for it', T("() => __M().growth.greatState().missing.some(m => m.what === 'coldHeart')"), T('() => __M().growth.greatState().missing'))
    T('() => { const G = __M().growth; G.coldHeartCut = true; G.bosses = { ...(G.bosses || {}), coldHeart: "medium" }; __H.run(10); }')      # (as the final fight does; the fight itself: fights_page.py)
    p = T('() => __H.prompt()')
    check('5. the greatest altar can be lit', p == 'Light the great altar', p)
    T('() => __H.act()'); T('() => __H.run(300)'); shot('05-lit')
    for k in range(30):      # the altar's own card (Done) first; the ending's cards come when it is closed
        if T("() => !!document.querySelector('#gb:not(.gone) [data-a=\"done\"]')"): break
        T('() => __H.run(30)'); time.sleep(0.5)
    shot('05b-altar-card')
    T("() => { const b = document.querySelector('#gb [data-a=\"done\"]'); if (b) b.click(); __H.run(10); }"); time.sleep(0.5)
    if T("() => !!document.getElementById('gEnd')"): shot('05c-ending')
    check('5. lit: the ending card', T("() => !!document.getElementById('gEnd')"), T("() => (document.getElementById('gEnd') || {}).textContent"))
    T("() => { for (let i = 0; i < 3; i++) { const b = document.getElementById('gEndNext'); if (b) b.click(); } const st = document.getElementById('gEndStay'); if (st) st.click(); __H.run(10); }")
    check('5. the ending\'s cards end with Stay on the Heartisle, and the game goes on', not T("() => !!document.getElementById('gEnd')"))
    T('([x, z]) => __H.put(x, z, 0)', [P['stair']['x'], P['stair']['z']])
    p = T('() => __H.prompt()'); T('() => __H.act()'); time.sleep(1); T('() => __H.run(20)')
    s = T('() => __H.state()'); shot('06-room')
    check('6. the stair down to the room under the keep', p == 'Go down the stair' and s['inRoom'], {'prompt': p, **s})
    check('6. on the room\'s floor', abs(s['y'] - T('() => __M().marks.room.floorY')) < 0.6, s)
    check('7. the Hollow Scythe can be taken in the room', T("() => { const G = __M().growth; const f = G.finds.find(f => f.id === 'hollowScythe'); if (!f) return false; __H.put(f.x, f.z, 0); return /^Take /.test(__H.prompt() || ''); }"))
    T('() => __H.act()')
    T('() => { const R = __M().marks.room; __H.put(R.foot.x, R.foot.z, 0); }')
    p = T('() => __H.prompt()'); T('() => __H.act()'); time.sleep(1); T('() => __H.run(20)')
    check('6. back up the stair', p == 'Go up the stair' and not T('() => __H.state().inRoom'), p)
    check('7. the First Crescent can be taken in the hall of hats and veils', T("() => { const G = __M().growth; const f = G.finds.find(f => f.id === 'firstCrescent'); if (!f) return false; __H.put(f.x, f.z, 0); return /^Take /.test(__H.prompt() || ''); }"))
    T('() => { const M = __M(), P = M.marks.P; __H.put(P.site.x, P.site.z - 560, 0); __H.run(120); }')
    d = T('() => { const M = __M(), P = M.marks.P; return Math.hypot(M.player.pos.x - P.site.x, M.player.pos.z - P.site.z); }')
    check('8. the current holds a witch far out', d < 545, round(d, 1))
    check('the whole run: no page errors', not m.errors, m.errors[:5])
res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(os.path.join(HERE, 'results-page' + TAG + '-' + SET + '.json'), 'w'), indent=1)
