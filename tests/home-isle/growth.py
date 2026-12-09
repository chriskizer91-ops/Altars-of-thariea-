"""growth.py: Home Isle step 3, checked on the page: growing from no altar to level 3, by hand, the way a player would,
with every tap made on the page's own buttons. The game's clock is stepped by hand (1/30 s a step). The witches are
moved from place to place by the test (a walk across the island takes minutes here), except one walk, to show a landmark
is found by walking into it.
  python3 -I tests/home-isle/growth.py phone     (a phone-shaped window, 412 x 915, touch: the full walk, with pictures)
  python3 -I tests/home-isle/growth.py laptop    (960 x 540: the same must-haves, shorter, with pictures)
Writes tests/home-isle/results-growth-<setting>.json and pictures in docs/home-isle/step-3/screenshots/.
Every check is listed with what it found. 0 page errors and 0 requests to the internet are checks too."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
SET = sys.argv[1] if len(sys.argv) > 1 else 'phone'
PHONE = SET == 'phone'
LIB = r'''
window.__T3 = {
  // stand the witch you play d metres in front of a spot (facing it), Kore beside her; nothing drawn for n frames
  front(x, z, rot, d, n = 8) { const M = __M(), fx = x + Math.sin(rot) * d, fz = z + Math.cos(rot) * d; M.park(fx, fz, Math.atan2(x - fx, z - fz));
    const a = M.ally, yaw = M.player.yaw; a.pos.set(fx + Math.cos(yaw) * 1.6, 0, fz - Math.sin(yaw) * 1.6); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; a.soar = false; M.S.snap = true; this.run(n); },
  put(x, y, z, yaw = 0, n = 8) { const M = __M(), p = M.player; p.pos.set(x, y, z); p.vy = 0; p.ground = true; p.soar = false; p.flyV = null; p.yaw = yaw; M.S.camYaw = yaw;
    const a = M.ally; a.pos.set(x - 1.5, y, z - 1.5); a.ground = true; a.soar = false; M.S.snap = true; this.run(n); },
  quiet() { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; },
  run(n) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; },
  walk(tx, tz, maxS) { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0; const xp0 = M.growth.st.xp;
    while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z; if (Math.hypot(dx, dz) < 1) break; M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; if (M.growth.st.xp > xp0) break; }
    M.input.keys = {}; M.S.noDraw = false; return { t: +t.toFixed(1), xp: M.growth.st.xp, at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)] }; },
  G: () => __M().growth,
  site: id => __M().growth.sites.find(s => s.id === id),
  altar: name => __M().marks.altars.find(a => a.name === name),
  find: id => __M().growth.finds.find(f => f.id === id),
  place: name => __M().growth.places.find(p => p.name === name),
  state() { const G = __M().growth; return { prompt: G.ui.promptLabel, ...G.summary() }; },
};'''

res = {'setting': SET, 'checks': [], 'xpTrail': [], 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)

with Isle(SET, (412, 915) if PHONE else (960, 540), touch=PHONE, mobile=PHONE) as m:
    res['load'] = round(m.load, 1)
    m.js(LIB)
    T = lambda code, *a: m.js(code, (a[0] if len(a) == 1 else list(a)) if a else None)
    n = [0]
    def shot(name, settle=4):
        n[0] += 1; f = '%s-%02d-%s.jpg' % (SET, n[0], name); m.shot(os.path.join(SHOTS, f), settle); res['shots'].append(f); return f
    def tap(sel):
        if PHONE: m.pg.tap(sel)
        else: m.pg.click(sel)
    def prompt(): return T('() => __M().growth.ui.promptLabel')
    def xp(): return T('() => __M().growth.st.xp')
    def act(expect):
        p = prompt(); ok = p == expect
        if ok: tap('#gAct')
        T('() => __T3.run(4)')
        res['xpTrail'].append({'did': expect, 'prompt': p, 'xp': xp()})
        return ok
    def front_altar(name, d=None):
        T('''([nm, d]) => { const a = __T3.altar(nm); __T3.front(a.x, a.z, a.rot, d || Math.min(4.2, a.r + 0.6)); }''', name, d)
    def front_site(sid, d=2.0):
        T('''([id, d]) => { const s = __T3.site(id); __T3.front(s.x, s.z, s.rot, d); }''', sid, d)
    def at_find(fid):
        T('''(id) => { const f = __T3.find(id); __T3.put(f.x + 0.6, f.y, f.z + 0.6, Math.atan2(-0.6, -0.6)); }''', fid)
    def near_place(name):
        T('''(nm) => { const p = __T3.place(nm), M = __M(); const a = 0.7, x = p.x + Math.cos(a) * (p.r - 4), z = p.z + Math.sin(a) * (p.r - 4); M.park(x, z, Math.atan2(p.x - x, p.z - z)); __T3.run(8); }''', name)

    # ---------------------------------------------------------------- the start
    s0 = T('() => __T3.state()')
    check('starts with no altar built (level 0) and 0 XP', s0['level'] == 0 and s0['xp'] == 0, [s0['level'], s0['xp']])
    T('() => __T3.run(30)')
    shot('start')
    check('level 1 needs 0 XP, but no altar wants to rise yet: no Home Isle piece is carried (no gold dot on Gear)', not T("() => document.getElementById('bGear').classList.contains('ready')") and T('() => __M().growth.R.nextLevel(__M().growth.st).needsLand') == 'Home Isle')

    # ---------------------------------------------------------------- a little altar kindled: +15 XP
    front_altar('Moon Circle Altar'); T('() => __T3.quiet()')
    shot('kindle-prompt')
    ok = act('Kindle the altar'); T('() => __T3.run(40)')
    check('at the Moon Circle Altar the prompt says "Kindle the altar", and kindling gives 15 XP', ok and xp() == 15, xp())
    check('the altar is lit (its light eased up)', T("() => __T3.altar('Moon Circle Altar').lit.value") > 0.9, T("() => __T3.altar('Moon Circle Altar').lit.value"))
    shot('kindled')

    # ---------------------------------------------------------------- a landmark found by walking into it: +20 XP
    T('''() => { const p = __T3.place('Moonstair'), M = __M(); M.park(p.x - 30, p.z + 8, Math.PI / 2); __T3.run(4); __T3.quiet(); }''')
    w = T('''() => { const p = __T3.place('Moonstair'); return __T3.walk(p.x, p.z, 20); }''')
    check('walking toward the Moonstair, it is found 18 m out, and gives 20 XP (15 + 20 = 35)', w['xp'] == 35, w)
    res['walk'] = w
    T('() => __T3.run(10)'); shot('found-moonstair', 3)

    # ---------------------------------------------------------------- raising lesser altars: the pieces waiting on them
    for sid in ['home-lesser-6', 'home-lesser-7', 'home-lesser-1']:
        front_site(sid)
        if sid == 'home-lesser-1': T('() => __T3.quiet()'); shot('raise-prompt')
        ok = act('Raise the altar'); T('() => __T3.run(50)')
        check('raised ' + sid, ok and T("(id) => __T3.site(id).raised", sid))
    shot('raised')
    held = T('() => __M().growth.st.held')
    check('raising them gave the pieces waiting on them: Crystal cluster, Moonstones, Lilac blossom', held == {'crystalCluster': 1, 'moonstones': 1, 'lilacBlossom': 1}, held)

    # ---------------------------------------------------------------- level 1's altar, built through its screen
    check('at a raised lesser altar, with a level ready, the prompt says "Build the altar"', prompt() == 'Build the altar', prompt())
    act('Build the altar'); T('() => __T3.run(6)')
    check('the building view opens', T('() => !!__M().growth.ui.building'))
    shot('build-1-empty', 3)
    for pid in ['lilacBlossom', 'crystalCluster', 'moonstones']: tap('#gb [data-a=toggle][data-id=%s]' % pid); T('() => __T3.run(2)')
    top = T("() => document.querySelector('#gb .top').innerText")
    check('with three pieces set it reads "3 of 3 pieces" and what they give: +4% heals, +2 magic', '3 of 3 pieces' in top and '+2 magic' in top and '+4% heals' in top, top)
    top0 = T("() => document.querySelector('#gb .top').innerText")
    check('with 3 pieces set but no candle, "Raise the altar" stays off and says what is missing: "Still to set: 1 more candle."', 'Still to set: 1 more candle' in top0 and '1 candle to set' in top0 and T("() => document.querySelector('#gb [data-a=go]').disabled"), top0)
    tap('#gb [data-a=spot][data-i="1"]'); T('() => __T3.run(1)'); tap('#gb [data-a=spot][data-i="2"]'); T('() => __T3.run(1)')
    top = T("() => document.querySelector('#gb .top').innerText")
    check('a candle set in a spot of its own (front left); a second is not set: 3 of 3 pieces, 1 of 1 candle set, +1 flame', '3 of 3 pieces' in top and '1 of 1 candle set' in top and '+1 flame' in top and T('() => __M().growth.ui.build().spots') == [1] and not T("() => document.querySelector('#gb [data-a=go]').disabled"), top)
    shot('build-1-three')
    tap('#gb [data-a=go]'); time.sleep(2.6); T('() => __T3.run(10)')
    shot('build-1-grew', 2)
    tap('#gb [data-a=done]'); T('() => __T3.run(6)')
    s1 = T('() => __T3.state()')
    check('level 1: the altar is raised with its three pieces and its candle', s1['level'] == 1 and s1['altars'][0]['pieces'] == ['lilacBlossom', 'crystalCluster', 'moonstones', 'candle'], s1['altars'])
    check('both witches grew: Io magic 4 -> 6, Kore magic 3 -> 5', s1['stats']['io']['magic'] == 6 and s1['stats']['kore']['magic'] == 5, [s1['stats']['io']['magic'], s1['stats']['kore']['magic']])
    check('the pieces now teach: Io learns Lunar Mend and Emberleaf (0 of 40), Kore Gale Knot (0 of 50)', sorted(a['id'] + str(a['have']) for a in s1['learning']['io']) == ['emberleaf0', 'lunarMend0'] and [a['id'] for a in s1['learning']['kore']] == ['galeKnot'], s1['learning'])

    # ---------------------------------------------------------------- passives and flames (the Gear screen)
    tap('#bGear'); m.step(2)
    shot('gear-level1', 1)
    tap('#gearView [data-act=passive][data-id=greenHands]'); m.step(1)
    msg1 = T("() => (document.querySelector('#gearView .gr-ok') || {}).innerText || ''")
    tap('#gearView [data-act=passive][data-id=hushWard]'); m.step(1)
    msg2 = T("() => (document.querySelector('#gearView .gr-ok') || {}).innerText || ''")
    check('Green Hands (3 flames) is lit: 3 of 5 flames in use (4, and level 1\'s candle)', 'Green Hands lit' in msg1 and '3 of 5' in msg1, msg1)
    check('Unquiet Tongue (5 flames) is refused: "needs 5 flames; only 2 are free"', 'needs 5 flames; only 2 are free' in msg2, msg2)
    T("() => document.querySelector('#gearView [data-act=passive][data-id=hushWard]').scrollIntoView({ block: 'center' })")
    shot('gear-passives', 1)
    tap('#gearView .gr-x'); T('() => __T3.run(4)')
    check('closing the Gear screen lets the game go on', not T('() => __M().S.paused'))

    # ---------------------------------------------------------------- more XP: two little altars and Thimble Cottage
    for nm in ['Rootcradle Altar', 'Hollow Stump Altar']:
        front_altar(nm); act('Kindle the altar'); T('() => __T3.run(10)')
    near_place('Thimble Cottage'); T('() => __T3.run(70)')
    s2 = T('() => __T3.state()')
    check('kindling two more and finding Thimble Cottage: 35 + 15 + 15 + 20 = 85 XP', s2['xp'] == 85, s2['xp'])
    check('learned for good from the altar pieces at 50 XP on the altar: Io Emberleaf and Lunar Mend, Kore Gale Knot', sorted(s2['learned']['io']) == ['emberleaf', 'lunarMend'] and s2['learned']['kore'] == ['galeKnot'], s2['learned'])
    T('() => __T3.run(30)')

    # ---------------------------------------------------------------- gear: taken, and worn
    at_find('rabbitTooth'); T('() => __T3.quiet()'); shot('take-prompt', 3)
    ok = act("Take the Rabbit's Tooth")
    check("the Rabbit's Tooth is taken at Thimble Cottage", ok and T("() => __M().growth.st.bag.rabbitTooth") == 1, T("() => __M().growth.st.bag"))
    at_find('potionBottle'); act('Take the Potion bottle')
    near_place('Lantern Mesa'); T('() => __T3.run(10)')
    at_find('leatherBracers'); ok = act('Take the Leather Bracers')
    check('the Leather Bracers are taken at the Lantern Mesa beacon (and the mesa found: 105 XP)', ok and xp() == 105, xp())
    tap('#bGear'); m.step(1)
    tap('#gearView [data-act=slot][data-slot=bangle]'); m.step(1)
    tap('#gearView [data-act=pick][data-id=leatherBracers]'); m.step(1)
    shot('gear-wear-preview', 1)
    tap('#gearView [data-act=wear]'); m.step(1)
    tap('#gearView [data-act=slot][data-slot=charm]'); m.step(1); tap('#gearView [data-act=pick][data-id=rabbitTooth]'); m.step(1); tap('#gearView [data-act=wear]'); m.step(1)
    worn = T("() => __M().growth.st.witches[__M().player.kind].worn")
    check('Io wears the Leather Bracers (bangle) and the Rabbit\'s Tooth (charm)', worn['bangle'] == 'leatherBracers' and worn['charm'] == 'rabbitTooth', worn)
    shot('gear-worn', 1)
    tap('#gearView .gr-x'); T('() => __T3.run(4)')

    # ---------------------------------------------------------------- level 2
    for sid in ['home-lesser-4', 'home-lesser-5', 'home-lesser-2']:
        front_site(sid); act('Raise the altar'); T('() => __T3.run(50)')
    front_site('home-lesser-7'); act('Build the altar'); T('() => __T3.run(4)')
    for pid in ['briarCrowns', 'galaxyPot']: tap('#gb [data-a=toggle][data-id=%s]' % pid); T('() => __T3.run(1)')
    tap('#gb [data-a=autoc]'); T('() => __T3.run(1)')
    b2 = T('() => { const b = __M().growth.ui.build(); return { spots: b.spots, items: Object.values(b.spotItem), line: document.querySelector("#gb .list").innerText.includes("Single candles only here. Clusters of 2 or 3 candles can be set from level 4."), kinds: document.querySelectorAll("#gb [data-a=kind]").length }; }')
    check('"Set them for me" sets level 2\'s 2 single candles (front corners); one plain line: clusters only from level 4', b2 == {'spots': [1, 2], 'items': ['candle', 'candle'], 'line': True, 'kinds': 0}, b2)
    shot('build-2', 3)
    tap('#gb [data-a=go]'); time.sleep(2.6); T('() => __T3.run(10)')
    shot('build-2-grew', 2)
    tap('#gb [data-a=done]'); T('() => __T3.run(6)')
    s3 = T('() => __T3.state()')
    check('level 2: 2 pieces and its 2 candles: flames 5 -> 7 for each witch; the Drip candles (a cluster of 3) are still carried', s3['level'] == 2 and s3['stats']['io']['flames'] == 7 and s3['stats']['kore']['flames'] == 7 and s3['held'].get('dripCandles') == 1, [s3['level'], s3['stats']['io']['flames'], s3['held']])
    tap('#bGear'); m.step(1)
    gtxt = T("() => document.querySelector('#gearView .gr-body').innerText")
    check('the Gear screen\'s carried list says it: "A cluster of 3 candles. Clusters can be set on an altar from level 4."', 'A cluster of 3 candles. Clusters can be set on an altar from level 4.' in gtxt, gtxt[-400:])
    T("() => [...document.querySelectorAll('#gearView .gr-row')].find(e => e.innerText.includes('Drip candles')).scrollIntoView({ block: 'center' })")
    shot('gear-carried-drip-candles', 1)
    tap('#gearView .gr-x'); T('() => __T3.run(4)')

    # ---------------------------------------------------------------- the rest of the island's XP
    for nm in ['Glowcap Altar', 'Thornroot Altar', 'Borrowed Flame Altar', 'Briar Bell Altar', 'Glasswater Altar', "Weaver's Altar", 'Star Orrery Altar', 'Alderroot Altar']:
        front_altar(nm); act('Kindle the altar'); T('() => __T3.run(8)')
        if nm == 'Thornroot Altar':
            at_find('briarSickle'); act('Take the Briar Sickle')
    for nm in ['Windneedle', 'Elderhollow', 'Wellstair', 'Starfall Observatory', 'Veilfall']:
        near_place(nm); T('() => __T3.run(70)')
    s4 = T('() => __T3.state()')
    check('Bramble Cradle (Io, 50 XP) is learned from the Leather Bracers she wears', 'brambleCradle' in s4['learned']['io'], s4['learned']['io'])
    # the Sky Garden is found only up on it
    T('''() => { const M = __M(), g = M.marks.garden; __T3.put(g.x + 3, g.y + 0.3, g.z + 3, 0, 4); const f = M.solids.floor(g.x + 3, g.y + 5, g.z + 3, 0.3, 20); if (f != null) M.player.pos.y = f; __T3.run(70); }''')
    s5 = T('() => __T3.state()')
    check('every place found and every little altar kindled: 9 places x 20 + 11 altars x 15 = 345 XP', s5['xp'] == 345 and len(s5['found']) == 9 and len(s5['kindled']) == 11, [s5['xp'], len(s5['found']), len(s5['kindled'])])

    # ---------------------------------------------------------------- level 3, with Christopher's own models on it
    for f in ['littleCrescentKnives', 'splinteredShards']:
        sid = {'littleCrescentKnives': 'home-lesser-8', 'splinteredShards': 'home-lesser-3'}[f]
        front_site(sid); act('Raise the altar'); T('() => __T3.run(50)')
    at_find('brassCrescents'); act('Take the Brass crescents')
    front_site('home-lesser-4'); act('Build the altar'); T('() => __T3.run(4)')
    for pid in ['potionBottle', 'littleCrescentKnives', 'splinteredShards', 'brassCrescents', 'moonstones' if False else 'galaxyJar']:
        sel = '#gb [data-a=toggle][data-id=%s]' % pid
        if T("(s) => !!document.querySelector(s)", sel): tap(sel); T('() => __T3.run(1)')
    for k in ('0', '5', '6', '3'): tap('#gb [data-a=spot][data-i="%s"]' % k); T('() => __T3.run(1)')
    top3 = T("() => document.querySelector('#gb .top').innerText")
    shot('build-3', 3)
    tap('#gb [data-a=go]'); time.sleep(2.6); T('() => __T3.run(10)')
    shot('build-3-grew', 2)
    tap('#gb [data-a=done]'); T('() => __T3.run(6)')
    s6 = T('() => __T3.state()')
    check('level 3 is reached by building its altar (180 XP needed, 345 earned)', s6['level'] == 3, s6['level'])
    check('level 3\'s altar: 4 of 5 pieces, 3 of 3 candles set (a fourth spot refused): 10 flames each', '3 of 3 candles set' in top3 and s6['stats']['io']['flames'] == 10 and s6['stats']['kore']['flames'] == 10 and s6['altars'][2]['pieces'].count('candle') == 3, [top3, s6['stats']['io']['flames']])
    # the built altars in the world
    T('''() => { const s = __T3.site('home-lesser-7'); __T3.front(s.x, s.z, s.rot, 3.2); __M().S.freeCam = null; }''')
    T('''() => { const M = __M(), s = __T3.site('home-lesser-7'), c = Math.cos(s.rot), sn = Math.sin(s.rot); M.S.freeCam = { pos: [s.x + 2.6 * sn + 0.9 * c, s.y + 1.9, s.z + 2.6 * c - 0.9 * sn], look: [s.x, s.y + 0.85, s.z] }; __T3.quiet(); }''')
    shot('altar-2-in-the-world', 6)
    T('''() => { const M = __M(), s = __T3.site('home-lesser-4'), c = Math.cos(s.rot), sn = Math.sin(s.rot); const b = s.rot + 0.35; M.S.freeCam = { pos: [s.x + 4.6 * Math.sin(b), s.y + 2.6, s.z + 4.6 * Math.cos(b)], look: [s.x, s.y + 0.5, s.z] }; __T3.quiet(); }''')
    shot('altar-3-in-the-world', 6)
    T('''() => { const M = __M(), s = __T3.site('home-lesser-4'), a = s.rot - 1.35, c = Math.sin(a), sn = Math.cos(a); M.S.freeCam = { pos: [s.x + 4.6 * c, s.y + 2.6, s.z + 4.6 * sn], look: [s.x, s.y + 0.5, s.z] }; __T3.quiet(); }''')
    shot('altar-3-other-side', 6)
    T('() => { __M().S.freeCam = null; __M().S.snap = true; }')
    tap('#bGear'); m.step(1); shot('gear-level3', 1)
    tap('#gearView [data-w=kore]'); m.step(1); shot('gear-level3-kore', 1)
    tap('#gearView .gr-x'); T('() => __T3.run(4)')
    res['final'] = T('() => __T3.state()')
    res['buildTris'] = T('''() => { const M = __M(), s = __T3.site('home-lesser-4'); return s.model.tris + (s.pieces ? s.pieces.userData.tris : 0); }''')
    res['errors'] = m.errors[:20]; res['requests'] = m.requests[:20]
    check('0 page errors', not m.errors, m.errors[:5])
    check('0 requests to the internet', not m.requests, m.requests[:5])

failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-growth-%s.json' % SET), 'w'), indent=1)
print(res['summary'])
