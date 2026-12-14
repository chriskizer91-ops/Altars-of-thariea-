"""growth.py: Mirrormere step 3 stage A, checked on the page: the growing played through by the game's own moving (the
witches walk and swim every leg with the page's own movement, Jump tapped at deep water as a player would, as checks.py's
walker does) and the page's own buttons (the prompt, Gear, Your altar, the piece rows, Wear it, Done, Back to the lake):
arrive; raise the first camp altar; plan and set the altar with its piece; find every piece and place that can be reached
without breathing under water; stand the candles at the great altar at level 4; reach level 5; set the level 5 altar;
light the great altar; walk out where the wind has eased; then load the saved game in a fresh page, and forget it.
The game's clock is stepped by hand (1/30 s a step); the walks are not drawn (S.noDraw), the pictures are.
  python3 -I tests/mirrormere/growth.py laptop     (1280 x 720, mouse: the main run, with pictures)
  python3 -I tests/mirrormere/growth.py phone      (412 x 915, touch: the same walk, fewer pictures)
Stage B (Dec 13): the great altar now also asks for the Rite of the Still Mere (the coordinator's call). Only step 8
changed: back at the great altar at level 5, its prompt is "Stand your candles", its line names the rite and it cannot be
lit; the rite is then done with the test switch (growth.quickRites(), as solving it does: Reedbreath to both, the rite's
XP; the rite itself is played through by cast_3b.py), and the prompt says "Light the great altar". Pictures go to the work
folder (/home/claude/work/mirrormere-3b/growth-shots/), so stage A's pictures are left as they were.
Writes tests/mirrormere/results-growth-<setting>-3b.json (stage A's -3a files are left as they were)."""
import json, math, os, re, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SHOTS = os.environ.get('MERE_GROWTH_SHOTS', '/home/claude/work/mirrormere-3b/growth-shots'); os.makedirs(SHOTS, exist_ok=True)      # (stage B: not stage A's folder)
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
LV = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_levels.json')))
ARR = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json')))
L5 = 420 + LV['bars']['5']
WALK = re.search(r"WALK = r'''(.*?)'''", open(os.path.join(HERE, 'kore_swim.py')).read(), re.S).group(1)
LIB = r'''
window.__G = {
  run(n) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; },
  quiet() { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; },
  site: id => __M().growth.sites.find(s => s.id === id),
  find: id => __M().growth.finds.find(f => f.id === id),
  front(s, d) { return [s.x + Math.sin(s.rot) * d, s.z + Math.cos(s.rot) * d]; },
  face(x, z) { const M = __M(), p = M.player; M.S.camYaw = Math.atan2(x - p.pos.x, z - p.pos.z); p.yaw = M.S.camYaw; M.S.snap = true; },
  // the last few metres, by the game's own moving (the walker stops 4 m short): steer at the spot until within 'within' m
  approach(x, z, within = 0.8, maxS = 12) { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, best = 1e9, since = 0, side = 0, sideT = 0;
    while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < within) break;
      if (d < best - 0.05) { best = d; since = 0; } else since += 1 / 30;
      // held by something in the way (a bench, a beam): side-step left or right a moment, as a player would, then on again
      if (since > 0.5 && sideT <= 0) { side = side === 1 ? -1 : 1; sideT = 0.6; since = 0; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = sideT > 0 ? { [side > 0 ? 'KeyD' : 'KeyA']: true, KeyW: sideT < 0.3 } : { KeyW: true }; sideT -= 1 / 30;
      M.frame(1 / 30); t += 1 / 30; }
    M.input.keys = {}; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; return +Math.hypot(x - p.pos.x, z - p.pos.z).toFixed(2); },
  // a picture's camera: at 'dist' m and 'up' m over the spot, from the side nearest 'a0' whose line to the spot is clear of
  // the ground (the land is steep here: a fixed side can put the camera inside a bank)
  view(x, y, z, dist, up, a0, lookUp = 0.4) { const M = __M(), W = M.world; let best = null;
    for (let k = 0; k < 24; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12, cx = x + Math.sin(a) * dist, cz = z + Math.cos(a) * dist, cy = y + up;
      if (Math.max(W.h(cx, cz), W.wlAt(cx, cz)) > cy - 0.7) continue; let clear = true;
      for (let i = 1; i < 20 && clear; i++) { const t = i / 20, px = cx + (x - cx) * t, pz = cz + (z - cz) * t, py = cy + (y + lookUp - cy) * t; if (W.h(px, pz) > py - 0.15) clear = false; }
      if (clear) { best = [cx, cy, cz]; break; } }
    if (!best) best = [x + Math.sin(a0) * dist, y + up + 3, z + Math.cos(a0) * dist];
    M.S.freeCam = { pos: best, look: [x, y + lookUp, z] }; return best; },
  state() { const G = __M().growth; return { prompt: G.ui.promptLabel, gearMark: document.getElementById('bGear').classList.contains('ready'), ...G.summary() }; },
};'''
TOASTS = '''() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (m, ms) => { window.__toasts.push(m); t0(m, ms); }; }'''
res = {'setting': SET, 'checks': [], 'trail': [], 'shots': [], 'walks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:400], flush=True)

with Mere(SET, (412, 915) if PHONE else (1280, 720), touch=PHONE, mobile=PHONE, extra='&fresh') as m:
    res['load'] = round(m.load, 1)
    m.js(LIB); m.js(TOASTS)
    J = lambda code, *a: m.js(code, (a[0] if len(a) == 1 else list(a)) if a else None)
    n = [0]
    def shot(name, settle=4, always=False):
        if PHONE and not always: return None
        n[0] += 1; f = '%s-%02d-%s.jpg' % (SET, n[0], name); m.pg.screenshot  # (keep the name order)
        m.shot(os.path.join(SHOTS, f), settle); res['shots'].append(f); return f
    def still(name, always=False):
        if PHONE and not always: return None
        n[0] += 1; f = '%s-%02d-%s.jpg' % (SET, n[0], name); m.pg.screenshot(path=os.path.join(SHOTS, f), type='jpeg', quality=88, timeout=180000); res['shots'].append(f); return f
    def tap(sel):
        m.pg.wait_for_selector(sel, state='visible', timeout=20000)
        if PHONE: m.pg.tap(sel)
        else: m.pg.click(sel)
        time.sleep(0.2)
    def S(): return J('() => __G.state()')
    def prompt(): return J('() => __M().growth.ui.promptLabel')
    def toasts(): return J('() => [...window.__toasts, ...__M().growth.toastQ.map(q => q[0])]')      # (shown, and still waiting their turn)
    def log(did):
        s = S(); res['trail'].append({'did': did, 'xp': s['xp'], 'level': s['level'], 'played_s': round(s['played'], 1), 'set': s['set'], 'found': s['found'], 'taken': s['taken'], 'raised': s['raised']})
    def walk(x, z, what, maxS=200):
        r = m.js(WALK, [x, z, maxS]); r.pop('samples', None); r['what'] = what; res['walks'].append(r)
        J('() => __G.run(12)')
        print('walk', what, {k: r[k] for k in ('reached', 'seconds', 'swimSeconds', 'jumps', 'koreGapEnd')}, flush=True)
        return r
    def to_site(sid, d=2.2):
        x, z = J('([id, d]) => __G.front(__G.site(id), d)', sid, d)
        r = walk(x, z, sid)
        r['last_m'] = J('([x, z]) => __G.approach(x, z, 0.5)', x, z)
        if not r['reached'] or r['last_m'] > 1.5: J('([id, d]) => { const s = __G.site(id), [x, z] = __G.front(s, d); __M().park(x, z, Math.atan2(s.x - x, s.z - z)); __G.run(8); }', sid, d); r['parkedAfter'] = True
        J('(id) => { const s = __G.site(id); __G.face(s.x, s.z); __G.run(8); }', sid)
        return r
    def to_find(fid, via=()):
        x, z = J('(id) => { const f = __G.find(id); return [f.x, f.z]; }', fid)
        for (vx, vz, vn) in via: walk(vx, vz, 'on the way to %s: %s' % (fid, vn))
        r = walk(x, z, fid); r['last_m'] = J('([x, z]) => __G.approach(x, z, 0.9)', x, z); J('() => __G.run(8)'); return r
    def to_great(what):
        # the dais' centre stone and the broken pillars are solid: come round to the altar's front (it faces the standing
        # stones, through the ring's gap), by the side nearer to where she is
        g = J('''() => { const g = __M().growth.great, p = __M().player.pos; const px = Math.cos(g.rot), pz = -Math.sin(g.rot), side = ((p.x - g.x) * px + (p.z - g.z) * pz) >= 0 ? 1 : -1;
          return { a: [g.x + px * side * 13, g.z + pz * side * 13], b: [g.x + Math.sin(g.rot) * 10, g.z + Math.cos(g.rot) * 10], f: [g.x + Math.sin(g.rot) * 4.2, g.z + Math.cos(g.rot) * 4.2] }; }''')
        walk(g['a'][0], g['a'][1], what + ': beside the island'); walk(g['b'][0], g['b'][1], what + ': in front of it, through the gap in the pillars')
        r = walk(g['f'][0], g['f'][1], what, 150); J('([x, z]) => __G.approach(x, z, 1.0)', g['f'][0], g['f'][1]); return r
    def act(expect):
        p = prompt(); ok = p == expect
        if ok: tap('#gAct')
        J('() => __G.run(4)'); log(expect)
        return ok, p
    def done_card(timeout=30000):
        m.pg.wait_for_selector('#gb .grew', timeout=timeout); time.sleep(0.3)

    # ---------------------------------------------------------------- 1. arriving
    s = S(); A = ARR['summary']
    check('arrives at level %d with %d XP (Home Isle\'s shortest way, mere_arrive.json)' % (A['level'], A['xp']), s['level'] == A['level'] == 4 and s['xp'] == A['xp'], [s['level'], s['xp']])
    check('Home Isle\'s great altar is lit in the save; Mirrormere\'s is not', s['greatLit'].get('home') and not s['greatLit'].get('mirrormere'), s['greatLit'])
    check('the altar stands set (level 4: 6 pieces and 4 candles, a cluster of 3 and a single)', s['set'] and s['set']['level'] == 4 and len([p for p in s['set']['pieces'] if not p.startswith(('candle', 'drip'))]) == 6 and any(p.startswith('dripCandles') for p in s['set']['pieces']), s['set'])
    check('flames 12 each (4, plus 2 for each of 4 candles)', s['stats']['io']['flames'] == 12 and s['stats']['kore']['flames'] == 12, [s['stats']['io']['flames'], s['stats']['kore']['flames']])
    check('the three central rites are done (Glasswater, the Star Orrery, Borrowed Flame): Moonstep, Starfold, Lantern Sight hers for good', all(r in s['rites'] for r in ('basin', 'orrery', 'votive')) and all(a in s['learned']['io'] for a in ('moonstep', 'starfold', 'lanternSight')), s['rites'])
    check('the bar: level 4 to level 5 at %d XP (%d to go)' % (L5, L5 - A['xp']), s['bar']['to'] == L5 and not s['bar']['stopped'], s['bar'])
    check('Io knows Crescent Blades and Silverleaf Salve in their first form (Coven\'s, six-tenths)', 'crescentBlades' in s['firstForms']['io'] and 'silverleafSalve' in s['firstForms']['io'], s['firstForms'])
    J('() => __G.run(160)')
    tip = [t for t in toasts() if 'camp altar' in t and 'came with you' in t]
    check('the opening line, once: ' + (tip[0] if tip else '?'), len(tip) == 1, toasts())
    J('() => { __G.quiet(); __M().S.t = 1000; }'); shot('arriving', 6, always=True)

    # ---------------------------------------------------------------- 2. the first camp altar: asleep, raised
    c1 = J('() => { const s = __G.site("mirrormere-camp-1"), W = __M().world, sp = W.SPAWN; return { x: s.x, z: s.z, rot: s.rot, y: s.y, raised: s.raised, fromStart: Math.hypot(s.x - sp.x, s.z - sp.z) }; }')
    r = to_site('mirrormere-camp-1', 2.0)
    check('walked from the start to the first camp altar by the game\'s own moving: %.1f s' % r['seconds'], r['reached'], r)
    res['firstCamp'] = {**c1, 'walk_s': r['seconds']}
    check('it sleeps in the ground: prompt "Raise the camp altar"', prompt() == 'Raise the camp altar', prompt())
    J('(c) => { __G.view(c.x, c.y, c.z, 5.0, 2.6, c.rot + 1.4, 0.2); __G.quiet(); }', c1)
    shot('first-camp-asleep', 4); J('() => { __M().S.freeCam = null; __M().S.snap = true; }')
    xp0 = S()['xp']
    ok, p = act('Raise the camp altar'); J('() => __G.run(80)')
    s = S()
    check('raised: the Pearls waiting on it are given', s['held'].get('pearls') == 1, s['held'])
    check('raising it gives %d XP (lightAltar)' % 15, s['xp'] - xp0 == 15, [xp0, s['xp']])
    check('saved when raised', s['saves'] >= 1, s['saves'])
    check('then the prompt says "Rest" (the arriving altar is set and the plan is unchanged)', prompt() == 'Rest', prompt())
    J('(c) => { __G.view(c.x, c.y, c.z, 6.0, 2.4, c.rot + 0.4, 0.6); __G.quiet(); }', c1)
    shot('first-camp-raised', 4)
    J('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    # ---------------------------------------------------------------- 3. Gear, Your altar: the Pearls in place of a learned piece; set at camp
    tap('#bGear'); m.step(1); time.sleep(0.5)
    still('gear-level-4', always=True)
    gl = J("() => document.querySelector('.gr-lv').innerText")
    check('the Gear screen\'s level box: ' + gl.replace('\n', ' '), 'Level 4' in gl and ('%d XP more to level 5' % (L5 - S()['xp'])) in gl, gl)
    tap('[data-gv="open"]'); time.sleep(1.2)
    still('altar-view-level-4', always=True)
    learned_piece = J('() => { const G = __M().growth, s = G.st; return s.plan.pieces.find(id => G.A.pieceLearned(s, id)) || s.plan.pieces[0]; }')
    tap('#gv [data-v="toggle"][data-id="%s"]' % learned_piece); time.sleep(0.4)
    tap('#gv [data-v="toggle"][data-id="pearls"]'); time.sleep(0.6)
    s = S()
    check('in the altar view a learned piece (%s) comes off and the Pearls go on: 6 of 6 places' % learned_piece, 'pearls' in s['plan']['pieces'] and learned_piece not in s['plan']['pieces'] and len(s['plan']['pieces']) == 6, s['plan'])
    line = J("() => document.querySelector('#gv .st').innerText")
    check('the view says: ' + line, line.startswith('Changed here, not set yet'), line)
    still('altar-view-pearls')
    tap('#gv .top [data-v="back"]'); time.sleep(0.4); tap('.gr-x'); m.step(2)
    J('() => __G.run(8)')
    check('back at the camp altar the prompt says "Set my altar"', prompt() == 'Set my altar', prompt())
    tap('#gAct'); time.sleep(1.0); done_card(); m.step(3)
    still('set-card-pearls', always=True)
    tap('#gb [data-a="done"]'); m.step(3); log('set: the Pearls')
    s = S()
    check('set: the altar stands with the Pearls, at the first camp altar', s['set'] and 'pearls' in s['set']['pieces'] and s['set']['at'] == 'mirrormere-camp-1' and not s['differs'], s['set'])
    tl = {w: [x['name'] for x in s['teaching'][w] if x['from'] == 'altar'] for w in ('io', 'kore')}
    check('the Pearls teach at once: Crescent Blades (Io) and Undertow (both), "from the altar"', 'Crescent Blades' in tl['io'] and 'Undertow' in tl['io'] and 'Undertow' in tl['kore'], tl)
    check('Crescent Blades is in its full form at once (a set piece\'s spell can be used at once)', 'crescentBlades' not in s['firstForms']['io'], s['firstForms'])
    J('(c) => { __G.view(c.x, c.y, c.z, 3.9, 1.9, c.rot + 0.42, 0.55); __G.quiet(); }', c1)
    shot('first-camp-set', 5, always=True)
    J('(c) => { const x = c.x + Math.sin(c.rot) * 1.2, z = c.z + Math.cos(c.rot) * 1.2, y = __M().world.h(x, z); __G.view(x, y, z, 1.9, 0.9, c.rot + 0.5, 0.3); __G.quiet(); }', c1)
    shot('candles-cluster', 5)
    J('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    # ---------------------------------------------------------------- 4. the lodge, the Reed Necklace (wear it), the long jetties, the Water lilies
    sp = J('() => { const s = __M().world.SPAWN; return [s.x, s.z]; }')
    jr = J('() => __M().marks.P.jetties.map(j => [j.x, j.z])')
    fe = J('() => { const f = __G.find("reedNecklace"), a = 191 * Math.PI / 180; return [f.x + Math.sin(a) * 8, f.z + Math.cos(a) * 8]; }')
    r = to_find('reedNecklace', via=[(sp[0], sp[1], 'back down past the start'), (jr[0][0], jr[0][1], "the north jetty's root"), (fe[0], fe[1], "the lodge's fallen end, its way in (north of its middle)")])
    check('walked into the lodge to the Reed Necklace: %.1f s' % r['seconds'], r['reached'], r)
    check('the prompt: "Take the Reed Necklace"', prompt() == 'Take the Reed Necklace', [prompt(), J('() => { const G = __M().growth, f = __G.find("reedNecklace"), p = __M().player.pos; return [Math.hypot(p.x - f.x, p.z - f.z), p.y - f.y, G.label(G.nearest()), G.ui.building, G.ui.gear.isOpen(), __M().S.talking, __M().S.paused, G.taken.has(f), __M().S.frame]; }'), r])
    f = J('() => { const f = __G.find("reedNecklace"); return { x: f.x, y: f.y, z: f.z }; }')
    J('(f) => { const p = __M().player.pos; __G.view(f.x, f.y, f.z, 1.6, 1.3, Math.atan2(p.x - f.x, p.z - f.z) + 1.9, 0.05); __G.quiet(); }', f)
    shot('find-reed-necklace', 4, always=True)
    J('() => { __M().S.freeCam = null; __M().S.snap = true; }')
    act('Take the Reed Necklace')
    s = S(); check('taken: the Reed Necklace is in the bag', s['bag'].get('reedNecklace') == 1, s['bag'])
    check("the lodge and the long jetties were found on the way (+20 XP each)", "The moon-watchers' lodge" in s['found'] and 'The long jetties' in s['found'], s['found'])
    tap('#bGear'); m.step(1); time.sleep(0.4)
    tap('.gr-row[data-act="pick"][data-id="reedNecklace"]'); time.sleep(0.4)
    tap('[data-act="wear"]'); time.sleep(0.4)
    s = S(); check('worn by Io from the Gear screen (Wear it): Stillwater begins, from what she wears', s['worn']['io'].get('necklace') == 'reedNecklace' and any(x['id'] == 'stillwater' for x in s['teaching']['io']), [s['worn']['io'], [x['name'] for x in s['teaching']['io']]])
    tap('.gr-x'); m.step(2)
    c1p = J('() => { const s = __G.site("mirrormere-camp-1"); return [s.x, s.z]; }')
    r = to_find('waterLilies', via=[(fe[0], fe[1], "out by the lodge's fallen end"), (jr[0][0], jr[0][1], "the north jetty's root"), (c1p[0], c1p[1], 'up over the bluff by camp altar 1 (the lodge and its bank stand between the jetties)'), (jr[1][0], jr[1][1], "the south jetty's root")])
    check('walked out along the long jetty to its last post: %.1f s' % r['seconds'], r['reached'], r)
    check('the prompt: "Take the Water lilies"', prompt() == 'Take the Water lilies', prompt())
    act('Take the Water lilies')
    s = S(); check('taken: the Water lilies are carried', s['held'].get('waterLilies') == 1, s['held'])

    # ---------------------------------------------------------------- 5. the great altar at level 4: its five dark holders
    gi = J('() => { const g = __M().growth.great; return { x: g.x, z: g.z, y: g.y, rot: g.rot }; }')
    x, z = J('(g) => [g.x + Math.sin(g.rot) * 4.2, g.z + Math.cos(g.rot) * 4.2]', gi)
    r = to_great('the great altar (level 4)')
    check('swam to the drowned island (%.1f s, %.1f s swimming), Kore %.1f m behind at the end' % (r['seconds'], r['swimSeconds'], r['koreGapEnd']), r['reached'], r)
    J('(g) => { __G.face(g.x, g.z); __G.run(10); }', gi)
    check('at the great altar at level 4 the prompt says "Stand your candles"', prompt() == 'Stand your candles', prompt())
    J('(g) => { const M = __M(), c = Math.cos(g.rot), s = Math.sin(g.rot); M.S.freeCam = { pos: [g.x + s * 9.5 + c * 3, g.y + 3.4, g.z + c * 9.5 - s * 3], look: [g.x, g.y + 1.0, g.z] }; __G.quiet(); }', gi)
    shot('great-altar-dark-holders', 5, always=True)
    act('Stand your candles'); J('() => __G.run(6)')
    s = S(); gl = [t for t in toasts() if 'great altar stands dark' in t]
    check('four of its five holders take a candle; the line: ' + (gl[-1] if gl else '?'), s['great']['stood'] == 4 and gl and 'level 5' in gl[-1] and '1 holder stands empty' in gl[-1], [s['great'], gl[-1:]])
    shot('great-altar-four-candles', 5)
    J('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    # ---------------------------------------------------------------- 6. round the lake: every camp altar, place and piece that can be reached
    stops = J('''() => { const w = __M().growth.where(); return [...w.camps.filter(c => c.n > 1).map(c => ({ kind: 'camp', id: c.id, x: c.x, z: c.z })), ...w.places.filter(p => !p.under).map(p => ({ kind: 'place', id: p.name, x: p.x, z: p.z })), ...w.finds.filter(f => !f.site && !f.under).map(f => ({ kind: 'find', id: f.id, x: f.x, z: f.z }))]; }''')
    L5AT = {}; set5 = False
    def level5_check(q):
        s = S()
        if s['level'] >= 5 and not L5AT:
            L5AT.update({'after': q['id'], 'xp': s['xp'], 'played_s': round(s['played'], 1)})
            bs = [t for t in toasts() if t.startswith('Level 5.')]
            check('level 5 by the bar at %d XP, after %s; the line says the bar stops on Mirrormere' % (L5, q['id']), s['xp'] >= L5 and bs and 'stops here on Mirrormere' in bs[0], [s['xp'], bs[:1]])
    def nearest(left):
        p = J('() => { const p = __M().player.pos; return [p.x, p.z]; }')
        return min(left, key=lambda q: math.hypot(q['x'] - p[0], q['z'] - p[1]))
    fnd = S()['found']
    left = [q for q in stops if not (q['kind'] == 'find' and q['id'] in ('reedNecklace', 'waterLilies')) and not (q['kind'] == 'place' and q['id'] in fnd)]
    while left:
        q = nearest(left); left.remove(q)
        if q['kind'] == 'camp':
            r = to_site(q['id'], 2.4); ok, p = act('Raise the camp altar'); level5_check(q); J('() => __G.run(60)')
            check('%s: walked (%.0f s) and raised ("%s")%s' % (q['id'], r['seconds'], p, '' if r['reached'] else ' (the walker stopped short; the last metres by the test)'), ok, [r['reached'], p])
            s = S()
            if s['level'] >= 5 and not set5:
                # the level 5 altar: one more place (the Water lilies) and one more candle, set here
                tap('#bGear'); m.step(1); tap('[data-gv="open"]'); time.sleep(1.0)
                tap('#gv [data-v="toggle"][data-id="waterLilies"]'); time.sleep(0.5)
                still('altar-view-level-5')
                tap('#gv .top [data-v="back"]'); time.sleep(0.3); tap('.gr-x'); m.step(2); J('() => __G.run(8)')
                ok2, p2 = act('Set my altar'); done_card(); m.step(3); still('set-card-level-5'); tap('#gb [data-a="done"]'); m.step(3)
                s = S(); set5 = True
                cand = [x for x in s['set']['pieces'] if x.startswith(('candle', 'drip'))]
                check('level 5 set at %s: 7 pieces (the Water lilies added) and 5 candles as a cluster of 3 and a cluster of 2 (%s)' % (q['id'], ', '.join(cand)), s['set']['level'] == 5 and len(s['set']['pieces']) - len(cand) == 7 and 'waterLilies' in s['set']['pieces'] and sorted(cand) == ['candlePair@7', 'dripCandles@0'], s['set'])
                check('flames 14 each at level 5', s['stats']['io']['flames'] == 14, s['stats']['io']['flames'])
                J('(id) => { const c = __G.site(id); __G.view(c.x, c.y, c.z, 3.6, 1.7, c.rot + 0.5, 0.45); __G.quiet(); }', q['id'])
                shot('level-5-altar-clusters', 5, always=True); J('() => { __M().S.freeCam = null; __M().S.snap = true; }')
        elif q['kind'] == 'find':
            r = to_find(q['id']); nm = J('(id) => __G.find(id).name', q['id'])
            ok, p = act('Take the ' + nm); level5_check(q)
            check('%s: walked (%.0f s) and taken' % (nm, r['seconds']), ok, [r['reached'], p])
        else:
            r = walk(q['x'], q['z'], q['id']); level5_check(q)
            s = S(); check('%s: walked (%.0f s) and found' % (q['id'], r['seconds']), q['id'] in s['found'], [r['reached'], s['found']])
    res['level5_at'] = dict(L5AT)
    if S()['level'] >= 5 and not set5:      # (level 5 came after the last camp altar: back to the nearest raised one to set it)
        cid = J('() => { const G = __M().growth, p = __M().player.pos; return G.sites.filter(o => o.kind === "lesser").sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0].id; }')
        to_site(cid, 2.4); tap('#bGear'); m.step(1); tap('[data-gv="open"]'); time.sleep(1.0); tap('#gv [data-v="toggle"][data-id="waterLilies"]'); time.sleep(0.5)
        tap('#gv .top [data-v="back"]'); time.sleep(0.3); tap('.gr-x'); m.step(2); J('() => __G.run(8)'); act('Set my altar'); done_card(); tap('#gb [data-a="done"]'); m.step(3)
        s = S(); check('level 5 set at %s (after the last camp altar): 7 pieces and 5 candles' % cid, s['set']['level'] == 5, s['set'])
    s = S()
    check('all 7 camp altars raised', len(s['raised']) == 7, s['raised'])
    check('7 of the 8 places found (the drowned village waits for a witch under the water)', len(s['found']) == 7 and 'The drowned village' not in s['found'], s['found'])
    got = set(s['taken'])
    check('every piece and piece of gear that lies above the water was taken (Pearls, Water lilies, Reed Necklace, Heron-Bill Knife, Pearl-Shell Bangle)', {'pearls', 'waterLilies', 'reedNecklace', 'heronBillKnife', 'pearlShellBangle'} <= got and not ({'lilyPadJar', 'heronSkull'} & got), sorted(got))
    check('the bar stops at level 5 (%d XP kept at most)' % L5, s['level'] == 5 and s['bar']['stopped'] and s['xp'] == L5, [s['level'], s['xp'], s['bar']])
    gl = J("() => { __M().growth.openGear(); return document.querySelector('.gr-lv').innerText; }")
    check('Gear says: ' + gl.replace('\n', ' '), 'stops at level 5 on Mirrormere' in gl, gl); tap('.gr-x'); m.step(2)

    # ---------------------------------------------------------------- 7. under the water: placed, not yet reachable
    for fid in ('heronSkull', 'lilyPadJar'):
        r = to_find(fid)
        J('() => __G.run(30)'); s = S()
        hint = [t for t in toasts() if t.startswith('Something glints far down')]
        check('%s: swam over it (%.0f s); no prompt to take it, and the line "Something glints far down under the water..."' % (fid, r['seconds']), not prompt().startswith('Take') and hint and fid not in s['taken'], [prompt(), hint[-1:]])

    # ---------------------------------------------------------------- 8. the great altar at level 5: lit, level 6
    r = to_great('the great altar (level 5)'); J('(g) => { __G.face(g.x, g.z); __G.run(10); }', gi)
    # (stage B) the great altar asks for the Rite of the Still Mere: not lit until it is done
    ok, p = act('Stand your candles'); J('() => __G.run(6)')
    gl = [t for t in toasts() if 'great altar stands dark' in t]
    check('stage B: back at the great altar at level 5 (%.0f s) without the rite: "Stand your candles", and the line names the rite: %s' % (r['seconds'], gl[-1] if gl else '?'), ok and gl and gl[-1] == 'The great altar stands dark. Still to do: the Rite of the Still Mere.' and prompt() == 'The great altar', [p, gl[-1:], prompt()])
    J('() => { __M().growth.quickRites(); __G.run(10); }')      # (the rite done as solving it does: cast_3b.py plays the rite itself)
    s = S(); check('stage B: with the rite done (both witches learn Reedbreath) the prompt says "Light the great altar"', prompt() == 'Light the great altar' and 'stillmere' in s['rites'] and 'reedbreath' in s['learned']['io'] and 'reedbreath' in s['learned']['kore'], [prompt(), s['rites']])
    tap('#gAct'); time.sleep(0.4)
    m.pg.wait_for_function('() => !__M().growth.lighting', timeout=60000, polling=300)
    done_card(); J('() => { const g = __M().growth.great; g.lit.value = 1; __M().S.t = 1000; }'); m.step(4)
    still('great-altar-lit-card', always=True)
    tap('#gb [data-a="done"]'); m.step(3)
    s = S()
    check('lit: level 6, the first level of the next land; 8 places and 6 candles (two clusters of 3)', s['level'] == 6 and s['greatLit'].get('mirrormere') and s['set']['level'] == 6 and sorted(x for x in s['set']['pieces'] if x.startswith(('candle', 'drip'))) == ['dripCandles@0', 'dripCandles@7'], s['set'])
    check('flames 16 each at level 6', s['stats']['io']['flames'] == 16, s['stats']['io']['flames'])
    check('the wind has eased toward Bogmire Fen', s['eased'], s['eased'])
    J('(g) => { const M = __M(), c = Math.cos(g.rot), s = Math.sin(g.rot); M.S.freeCam = { pos: [g.x + s * 9.5 + c * 3, g.y + 3.4, g.z + c * 9.5 - s * 3], look: [g.x, g.y + 1.0, g.z] }; __G.quiet(); M.S.t = 1000; }', gi)
    shot('great-altar-lit', 8, always=True)
    J('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    # ---------------------------------------------------------------- 9. out where the wind has eased: the end card
    e = s['edge']
    k = (e['r'] + 30) / e['r']      # (edge.r is where the wind's hold begins, 12 m inside the wind's line: so 18 m past the line)
    ex, ez = e['from']['x'] + (e['x'] - e['from']['x']) * k, e['from']['z'] + (e['z'] - e['from']['z']) * k
    r = m.js(WALK, [ex, ez, 260]); r.pop('samples', None); res['walks'].append({**r, 'what': 'out over the eased rim'})
    J('() => __G.run(12)')
    endc = J("() => { const d = document.getElementById('gEnd'); return d ? d.innerText : null; }")
    check('walking out over the crater\'s east rim where the wind eased (%.0f s) ends the build with one card' % r['seconds'], bool(endc) and 'Mirrormere' in endc and 'as far as the build goes' in endc, endc)
    if endc: J('() => { ISLE.resume(); }'); m.step(4); J('() => { ISLE.pause(); }')      # (draw the rim behind the card: the walk out was not drawn)
    still('end-card', always=True)
    if endc: tap('#gEndBack'); m.step(3)
    s = S(); check('left: saved', s['left'] and s['saves'] >= 3, [s['left'], s['saves']])
    snap = J('() => JSON.parse(localStorage.getItem("altars-of-thariea.mirrormere.3a"))')
    check('the save has Home Isle\'s shape (v 1, rules, found, taken, raised, greatStood, eased, left, played, told, last, cast, lessons, beasts, wraith, bosses)', snap and snap['v'] == 1 and all(k in snap for k in ('rules', 'found', 'taken', 'kindled', 'raised', 'greatStood', 'eased', 'left', 'played', 'told', 'last', 'cast', 'castTold', 'lessons', 'beasts', 'wraith', 'bosses')), sorted(snap.keys()) if snap else None)
    final = S()
    res['final'] = {k: final[k] for k in ('level', 'xp', 'found', 'taken', 'raised', 'set', 'played', 'saves')}

    # ---------------------------------------------------------------- 10. loading: a fresh page with no switch reads the save
    m.pg.goto('file://' + os.path.join(REPO, 'build', 'mirrormere.html') + '?test&preset=' + SET, timeout=600000)
    m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); m.js(LIB); m.js(TOASTS)
    s = S()
    check('reopened: the saved game is loaded (level 6, the same XP, places, pieces, camp altars, altar)', s['loaded'] and s['level'] == final['level'] and s['xp'] == final['xp'] and sorted(s['found']) == sorted(final['found']) and sorted(s['taken']) == sorted(final['taken']) and sorted(s['raised']) == sorted(final['raised']) and s['set'] == final['set'], [s['loaded'], s['level'], s['xp']])
    J('() => __G.run(60)')
    check('it says "Welcome back. Level 6."', any(t.startswith('Welcome back. Level 6') for t in toasts()), toasts()[:3])
    check('the great altar stays lit and the wind stays eased', s['greatLit'].get('mirrormere') and s['eased'], [s['greatLit'], s['eased']])
    m.pg.goto('file://' + os.path.join(REPO, 'build', 'mirrormere.html') + '?test&fresh&preset=' + SET, timeout=600000)
    m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); m.js(LIB)
    s = S()
    check('?fresh forgets it: arriving again at level 4 with %d XP' % A['xp'], not s['loaded'] and s['level'] == 4 and s['xp'] == A['xp'] and not s['raised'], [s['loaded'], s['level'], s['xp']])
    res['errors'] = [x for x in m.errors][:10]; res['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests to the internet', not m.requests, m.requests[:3])
res['passed'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-growth-%s%s.json' % (SET, os.environ.get('ALTARS_RES_TAG', '-3b'))), 'w'), indent=1)      # (look pass 4: ALTARS_RES_TAG=-look4 keeps stage B's file as it is)
print('passed', res['passed'], 'of', res['of'])
