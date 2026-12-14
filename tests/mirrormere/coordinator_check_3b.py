"""The coordinator's own check of Mirrormere step 3 stage B (Dec 13), Laptop setting first (1280 x 720).
Things the helper's play-through did not do, each by the page's own keys, mouse or touch:
  keys    a fresh player: F casts at once, V picks the next spell, a mouse click opens the chooser and picks Moonstep;
          Reedbreath is not offered before the rite; Moonstep from ANOTHER shore (the standing stones' side): where it
          runs out, what the page says, and that she swims on to the island.
  rite    the rite by the mouse: E opens it, W and F do nothing while it is open, one Turn then "Leave the rite" (what is
          kept), a wrong answer, then the answer; XP, both witches' spells; the page opened again keeps it.
  dive    Reedbreath where it should do nothing (dry land), then over the drowned village: seconds to the bed, Kore
          beside her, Space rises, the Io button and Talk under the water, breath running out, and the page opened again
          in the middle of a dive.
  look    pictures a player's own camera gives under the water (not a picture's camera): sinking, the bed, toward the
          village from 30 m, toward the island, straight up, and the camera crossing the surface.
  phone   Phone setting (412 x 915, touch): tap the chooser, tap a spell, tap Cast; the rite's panel by taps.
    python3 -I tests/mirrormere/coordinator_check_3b.py keys|rite|dive|look|phone
Results are added to tests/mirrormere/results-coordinator-check-3b.json; pictures go to ALTARS_SCRATCH."""
import json, math, os, re, sys
sys.dont_write_bytecode = True
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
import drive
from drive import Mere
WALK = re.search(r"WALK = r'''(.*?)'''", open(os.path.join(T, 'kore_swim.py')).read(), re.S).group(1)
LIB = re.search(r"LIB = r'''(.*?)'''", open(os.path.join(T, 'growth.py')).read(), re.S).group(1)
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/session-dec13/3b/'); os.makedirs(OUT, exist_ok=True)
RES = os.path.join(T, 'results-coordinator-check-3b%s.json' % os.environ.get('ALTARS_RES_TAG', ''))      # a later pass sets ALTARS_RES_TAG=-look4 to keep this step's results as they are
R = json.load(open(RES)) if os.path.exists(RES) else {}
PART = sys.argv[1] if len(sys.argv) > 1 else 'keys'
MORE = r'''
window.__K = {
  S() { const M = __M(), G = M.growth, C = M.cast, p = M.player, a = M.ally, W = M.world, s = C.summary(), wl = W.wlAt(p.pos.x, p.pos.z);
    return { who: s.who, chosen: s.chosen, list: s.list, kore: s.kore, moon: s.moon, breath: s.breath, sink: s.sink, under: s.under, rite: s.rite, level: G.st.level, xp: G.st.xp,
      at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)], feet_over_water_m: +(p.pos.y - wl).toFixed(2), feet_over_bed_m: +(p.pos.y - W.h(p.pos.x, p.pos.z)).toFixed(2), water_deep_m: +(wl - W.h(p.pos.x, p.pos.z)).toFixed(1),
      kore_m: +Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z).toFixed(1), kore_height_from_her_m: +(a.pos.y - p.pos.y).toFixed(2),
      prompt: G.ui.promptLabel, toast: (document.getElementById('toast') || {}).innerText || '', casts: s.events.filter(e => e.id).map(e => e.id), ev: (G.evLog || []).map(e => e.n).slice(-25) }; },
  run(s) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < Math.round(s * 30); i++) M.frame(1 / 30); M.S.noDraw = false; },
  // every line the page says while 'fn' runs
  said: [],
  hear() { const G = __M().growth, say = G.say.bind(G); __K.said = []; G.say = (m, ms) => { __K.said.push(m); return say(m, ms); }; },
  P() { const P = __M().marks.P, o = {}; for (const k of Object.keys(P)) { const v = P[k]; if (v && typeof v.x === 'number') o[k] = { x: +v.x.toFixed(1), z: +v.z.toFixed(1), yaw: v.yaw }; } return o; },
  // the water's edge on the line from a to b: the last dry spot before deep water
  edge(ax, az, bx, bz) { const W = __M().world, d = Math.hypot(bx - ax, bz - az); let last = [ax, az];
    for (let s = 0; s < d; s += 0.5) { const x = ax + (bx - ax) * s / d, z = az + (bz - az) * s / d; if (W.h(x, z) < W.wlAt(x, z) - 0.9) return { x: last[0], z: last[1], to_b_m: +(d - s).toFixed(0) }; if (W.h(x, z) > W.wlAt(x, z)) last = [x, z]; } return null; },
  // W held toward a spot by the game's own moving, recording her feet
  go(x, z, maxS, stopAt = 3) { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, onWater = 0, swam = 0, reached = false, fadedAt = null, moon0 = M.cast.field.moon;
    while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < stopAt) { reached = true; break; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
      const wl = W.wlAt(p.pos.x, p.pos.z), deep = W.h(p.pos.x, p.pos.z) < wl - 0.9; if (deep && p.pos.y > wl - 0.1) onWater += 1 / 30; if (deep && p.pos.y < wl - 0.5) swam += 1 / 30;
      if (moon0 > 0 && M.cast.field.moon <= 0 && fadedAt == null) fadedAt = { after_s: +t.toFixed(1), left_to_go_m: +d.toFixed(0), over_water_deep_m: +(wl - W.h(p.pos.x, p.pos.z)).toFixed(1) }; }
    M.input.keys = {}; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.S.noDraw = false;
    return { reached, seconds: +t.toFixed(1), on_the_water_s: +onWater.toFixed(1), swimming_s: +swam.toFixed(1), moonstep_faded: fadedAt }; },
};'''
def shot(m, name, settle=4):
    m.step(settle); m.pg.screenshot(path=OUT + name, type='jpeg', quality=88, timeout=180000); print('shot', name, flush=True)
def K(m): return m.js('() => __K.S()')
def run(m, s): m.js('([s]) => __K.run(s)', [s])
def save():
    json.dump(R, open(RES, 'w'), indent=1)

if PART == 'keys':
    with Mere('laptop', (1280, 720), extra='&fresh') as m:
        m.js(LIB); m.js(MORE); m.js('() => __K.hear()'); r = {'load_s': round(m.load, 1)}
        s0 = K(m); r['arrives'] = {'level': s0['level'], 'xp': s0['xp'], 'chosen': s0['chosen'], 'io_can_cast': s0['list'], 'kore_can_cast': s0['kore']}
        r['reedbreath_offered_before_the_rite'] = 'reedbreath' in s0['list'] or 'reedbreath' in s0['kore']
        m.pg.keyboard.press('f'); run(m, 0.5); s1 = K(m); r['F_at_once'] = {'cast': s1['casts'][-1:] , 'says': m.js('() => __K.said.slice(-1)')}
        shot(m, 'keys-01-first-F.jpg')
        m.pg.keyboard.press('v'); run(m, 0.2); r['V_next'] = {'from': s0['chosen'], 'to': K(m)['chosen']}
        m.pg.keyboard.press('3'); run(m, 0.2); r['key_3'] = {'third_in_list': s0['list'][2], 'chosen': K(m)['chosen']}
        m.pg.click('#castKeys'); m.step(2)
        r['chooser_by_mouse'] = m.js("() => [...document.querySelectorAll('#spellList [data-sp]')].map(b => b.innerText.replace(/\\n/g, ' · '))")
        box = m.js("() => { const e = document.getElementById('spellList'); if (!e) return null; const b = e.getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom), scrolls: e.scrollHeight > e.clientHeight + 2 }; }")
        r['chooser_box'] = box; shot(m, 'keys-02-chooser.jpg', 2)
        m.pg.click('#spellList [data-sp="moonstep"]'); m.step(2); r['picked_by_mouse'] = K(m)['chosen']
        # Moonstep from the standing stones' shore to the island
        P = m.js('() => __K.P()'); r['places'] = {k: P[k] for k in ('stones', 'island') if k in P}
        st, isl = P['stones'], P['island']
        e = m.js('([a, b, c, d]) => __K.edge(a, b, c, d)', [st['x'], st['z'], isl['x'], isl['z']])
        m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [e['x'], e['z'], math.atan2(isl['x'] - e['x'], isl['z'] - e['z'])]); run(m, 1)
        m.js('() => { __K.said = []; }'); m.pg.keyboard.press('f'); run(m, 0.3); a = K(m)
        g = m.js('([x, z]) => __K.go(x, z, 60)', [isl['x'], isl['z']]); b = K(m)
        r['moonstep_from_the_stones_shore'] = {'water_edge_to_island_m': e['to_b_m'], 'moonstep_s_at_cast': a['moon'], 'walk': g, 'then': {'feet_over_water_m': b['feet_over_water_m'], 'kore_m': b['kore_m']}, 'said': m.js('() => __K.said.slice()')}
        shot(m, 'keys-03-after-moonstep-faded.jpg')
        print(json.dumps(r['moonstep_from_the_stones_shore']), flush=True)
        if not g['reached']:
            m.js('() => { __K.said = []; }'); m.pg.keyboard.press('f'); run(m, 0.3); r['F_again_while_swimming'] = {'moon': K(m)['moon'], 'said': m.js('() => __K.said.slice()')}
            w = m.js(WALK, [isl['x'], isl['z'], 150]); w.pop('samples', None); r['swims_on_to_the_island'] = {'reached': w['reached'], 'seconds': w['seconds'], 'kore_m_at_the_end': w['koreGapEnd']}
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['keys'] = r; save(); print(json.dumps(r, indent=1)[:3000])

if PART == 'rite':
    with Mere('laptop', (1280, 720), extra='&fresh') as m:
        m.js(LIB); m.js(MORE); m.js('() => __K.hear()'); r = {}
        P = m.js('() => __K.P()'); st = P['stones']; yaw = st.get('yaw') or 0
        m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [st['x'] + math.sin(yaw) * 14, st['z'] + math.cos(yaw) * 14, yaw + math.pi]); run(m, 1)
        far = K(m); r['14_m_off'] = {'prompt': far['prompt']}
        left = m.js('([x, z]) => __G.approach(x, z, 5.5, 12)', [st['x'], st['z']]); run(m, 0.5); near = K(m)
        r['walked_up'] = {'m_from_the_stones': left, 'prompt': near['prompt'], 'said': m.js('() => __K.said.slice()')}; shot(m, 'rite-01-prompt.jpg')
        xp0 = near['xp']; m.pg.keyboard.press('e'); run(m, 0.3); m.step(3)
        op = K(m); r['E_opens'] = op['rite']['open']
        # W and F while the panel is open
        at0 = op['at']; n0 = len(op['casts']); m.pg.keyboard.down('w'); run(m, 1.5); m.pg.keyboard.up('w'); m.pg.keyboard.press('f'); run(m, 0.3); k = K(m)
        r['while_open'] = {'W_moved_her_m': round(math.hypot(k['at'][0] - at0[0], k['at'][1] - at0[1]), 2), 'F_cast_something': len(k['casts']) > n0, 'buttons_hidden': m.js("() => !!document.querySelector('#hud.gone')")}
        turns = lambda: m.pg.locator('#chRite .board button')
        r['turn_buttons'] = turns().count(); status = lambda: m.js("() => document.querySelector('#chRite .status').textContent")
        pb = m.js("() => { const b = document.getElementById('chRite').getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom) }; }"); r['panel_box'] = pb
        f0 = op['rite']['faces']; turns().nth(0).click(); run(m, 1.2); m.step(2); f1 = K(m)['rite']['faces']; r['one_turn'] = {'faces_before': f0, 'faces_after': f1, 'panel_says': status()}
        shot(m, 'rite-02-one-turn.jpg', 2)
        m.pg.click('#chRite .leave'); run(m, 0.5); lv = K(m); r['leave'] = {'open': lv['rite']['open'], 'faces_kept': lv['rite']['faces'], 'prompt': lv['prompt'], 'xp_change': lv['xp'] - xp0, 'buttons_back': m.js("() => !document.querySelector('#hud.gone')")}
        shot(m, 'rite-03-after-leaving.jpg')
        m.pg.keyboard.press('e'); run(m, 0.3); m.step(2); again = K(m); r['opened_again_faces'] = again['rite']['faces']
        # a wrong answer: every stone one turn past where it stands (not the answer), then on to the answer
        want = again['rite']['solvedFaces']; clicks = 0
        for i in range(3):
            while K(m)['rite']['faces'][i] != want[i] and clicks < 14:
                turns().nth(i).click(); run(m, 0.8); clicks += 1
                if i < 2 or K(m)['rite']['faces'][i] != want[i]: r.setdefault('panel_lines_on_the_way', []).append(status())
        m.step(2); sv = K(m); r['answer'] = {'clicks': clicks, 'faces': sv['rite']['faces'], 'answered': sv['rite']['answered'], 'solved': sv['rite']['solved'], 'panel_says': status(), 'xp_change': sv['xp'] - xp0}
        shot(m, 'rite-04-answered-panel.jpg', 2)
        m.pg.wait_for_timeout(3200); run(m, 1.0); cl = K(m)     # the panel closes by itself 2.6 s later (a real clock)
        r['closes_by_itself'] = not cl['rite']['open']; r['after'] = {'io_has_reedbreath': 'reedbreath' in cl['list'], 'kore_has_reedbreath': 'reedbreath' in cl['kore'], 'chosen': cl['chosen'], 'prompt': cl['prompt'], 'said': m.js('() => __K.said.slice(-4)')}
        run(m, 2); shot(m, 'rite-05-after.jpg')
        m.pg.keyboard.press('e'); run(m, 0.3); r['E_after_it_is_answered_opens_it'] = K(m)['rite']['open']
        pg2 = m.pg.context.new_page(); errs = []; pg2.on('pageerror', lambda e: errs.append(str(e)))
        pg2.goto('file://' + drive.PAGE + '?test&preset=laptop', timeout=600000); pg2.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
        r['page_opened_again'] = pg2.evaluate("() => { const M = __M(), G = M.growth, s = M.cast.summary(); return { rite_done: G.st.rites.includes('stillmere'), io: s.io.includes('reedbreath'), kore: s.kore.includes('reedbreath'), faces: s.rite.faces, xp: G.st.xp }; }"); r['errors_2'] = errs[:5]
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['rite'] = r; save(); print(json.dumps(r, indent=1)[:4000])

def village(m):
    return m.js("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'heronSkull') || G.finds.find(f => /skull/i.test(f.id)); const P = __M().marks.P; return { skull: f ? { x: f.x, z: f.z } : null, village: P.village ? { x: P.village.x, z: P.village.z } : null }; }")

if PART == 'dive':
    with Mere('laptop', (1280, 720), extra='&fresh&level=6') as m:
        m.js(LIB); m.js(MORE); m.js('() => __K.hear()'); r = {}
        s0 = K(m); r['with_level_6_switch'] = {'io_has_reedbreath': 'reedbreath' in s0['list'], 'rite_solved': s0['rite']['solved']}
        m.js("() => __M().cast.pick('reedbreath')")
        # on dry land
        m.pg.keyboard.press('f'); run(m, 2); d = K(m); r['on_dry_land'] = {'breath_s': d['breath'], 'sink': d['sink'], 'feet_over_bed_m': d['feet_over_bed_m'], 'said': m.js('() => __K.said.slice()')}
        V = village(m); r['where'] = V; v = V['skull'] or V['village']
        # wait for it to gather, in the game's time, swimming out over the village meanwhile
        w = m.js(WALK, [v['x'], v['z'], 200]); w.pop('samples', None); r['swim_out'] = {'reached': w['reached'], 'seconds': w['seconds']}
        left = K(m)['breath']; cd = m.js("() => __M().cast.field.cd")
        run(m, 60); m.js('() => { __K.said = []; }')
        over = K(m); r['over_the_village'] = {'water_deep_m': over['water_deep_m'], 'feet_over_water_m': over['feet_over_water_m'], 'prompt': over['prompt'], 'toast': over['toast']}
        shot(m, 'dive-01-swimming-over.jpg')
        m.pg.keyboard.press('f'); t = 0; bed = None; pics = 0
        while t < 20:
            run(m, 0.5); t += 0.5; k = K(m)
            if pics < 3 and k['sink'] > (0.5, 3, 7)[pics]: shot(m, 'dive-02-sinking-%d.jpg' % pics, 1); pics += 1
            if k['feet_over_bed_m'] < 0.3 and k['sink'] > 1: bed = t; break
        k = K(m); r['sinks'] = {'seconds_to_the_bed': bed, 'breath_left_s': k['breath'], 'kore_m': k['kore_m'], 'kore_height_from_her_m': k['kore_height_from_her_m'], 'camera_under': k['under'], 'said': m.js('() => __K.said.slice()'), 'prompt': k['prompt']}
        shot(m, 'dive-03-on-the-bed.jpg'); print(json.dumps(r['sinks']), flush=True)
        # Space: she rises; let go: she sinks again
        y0 = k['feet_over_bed_m']; m.pg.keyboard.down('Space'); run(m, 3); up = K(m); m.pg.keyboard.up('Space'); run(m, 4); dn = K(m)
        r['space_held_3s'] = {'rose_m': round(up['feet_over_bed_m'] - y0, 2), 'feet_over_water_m': up['feet_over_water_m'], 'after_letting_go_4s_feet_over_bed_m': dn['feet_over_bed_m']}
        # the Io button under the water (swap who she plays), and Talk
        who0 = dn['who']; m.pg.click('#bSwap') if m.js("() => !!document.getElementById('bSwap')") else m.pg.keyboard.press('Tab'); run(m, 1.5); sw = K(m)
        r['swap_under_water'] = {'from': who0, 'to': sw['who'], 'feet_over_bed_m': sw['feet_over_bed_m'], 'kore_m': sw['kore_m'], 'her_list_has_reedbreath': 'reedbreath' in sw['list']}
        shot(m, 'dive-04-playing-the-other.jpg')
        if sw['who'] != who0: (m.pg.click('#bSwap') if m.js("() => !!document.getElementById('bSwap')") else m.pg.keyboard.press('Tab')); run(m, 1)
        m.pg.keyboard.press('t'); run(m, 1.5); m.step(2); r['talk_under_water'] = m.js('() => ({ talking: !!__M().S.talking })'); shot(m, 'dive-05-talk.jpg', 2)
        m.pg.keyboard.press('t'); run(m, 1); m.js('() => { if (__M().S.talking) document.getElementById("bTalk").click(); }'); run(m, 1)
        # breath runs out
        m.js('() => { __K.said = []; }'); b = K(m)['breath']; run(m, max(0, b - 2)); shot(m, 'dive-06-two-seconds-of-breath-left.jpg', 1)
        t = 0; upAt = None
        while t < 25:
            run(m, 0.5); t += 0.5; k = K(m)
            if k['breath'] <= 0 and k['sink'] <= 0.05: upAt = t; break
        k = K(m); r['breath_runs_out'] = {'back_at_swimming_depth_after_s': upAt, 'feet_over_water_m': k['feet_over_water_m'], 'kore_m': k['kore_m'], 'said': m.js('() => __K.said.slice()'), 'reedbreath_gathers_s': m.js("() => +(__M().cast.field.cd.reedbreath || 0).toFixed(0)")}
        shot(m, 'dive-07-back-up.jpg')
        m.js('() => { __K.said = []; }'); m.pg.keyboard.press('f'); run(m, 0.5); r['F_while_it_gathers'] = m.js('() => __K.said.slice()')
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['dive'] = r; save(); print(json.dumps(r, indent=1)[:5000])

if PART == 'look':
    with Mere('laptop', (1280, 720), extra='&fresh&level=6') as m:
        m.js(LIB); m.js(MORE); r = {}
        P = m.js('() => __K.P()'); V = village(m); v = V['skull'] or V['village']; isl = P['island']
        def dive_at(x, z, yaw):
            m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); M.cast.field.cd.reedbreath = 0; M.cast.pick("reedbreath"); }', [x, z, yaw]); run(m, 1.5)
            m.pg.keyboard.press('f'); t = 0
            while t < 20:
                run(m, 0.5); t += 0.5; k = K(m)
                if k['feet_over_bed_m'] < 0.3 and k['sink'] > 1: break
            return K(m)
        def cam(yaw, pitch=None):
            m.js('([yaw, pitch]) => { const S = __M().S; S.camYaw = yaw; if (pitch != null) S.camPitch = pitch; S.snap = true; }', [yaw, pitch])
        # 30 m short of the village, looking at it
        dx, dz = v['x'] - isl['x'], v['z'] - isl['z']; d = math.hypot(dx, dz); ux, uz = dx / d, dz / d; yaw = math.atan2(ux, uz)
        k = dive_at(v['x'] - ux * 30, v['z'] - uz * 30, yaw); r['30_m_from_the_village'] = {'water_deep_m': k['water_deep_m'], 'camera_under': k['under']}
        cam(yaw); shot(m, 'look-01-village-from-30m.jpg')
        m.js('([x, z]) => __K.go(x, z, 8, 14)', [v['x'], v['z']]); cam(yaw); shot(m, 'look-02-village-from-15m.jpg')
        cam(yaw, -0.5); shot(m, 'look-03-looking-up.jpg'); cam(yaw, 0.9); shot(m, 'look-04-looking-down-on-her.jpg'); cam(yaw + math.pi, 0.22); shot(m, 'look-05-looking-back-to-the-island.jpg')
        cam(yaw + math.pi / 2, 0.1); shot(m, 'look-06-sideways.jpg')
        r['camera_pitch_values'] = m.js('() => ({ pitch: __M().S.camPitch, dist: __M().S.camDist })')
        # rising through the surface with Space held: a picture every half second
        cam(yaw, 0.22); m.pg.keyboard.down('Space'); seen = []
        for i in range(10):
            run(m, 0.5); k = K(m); c = m.js('() => { const M = __M(), c = M.camera.position; return +(c.y - M.world.wlAt(c.x, c.z)).toFixed(2); }'); seen.append({'feet_over_water_m': k['feet_over_water_m'], 'camera_over_water_m': c, 'under': k['under']})
            if -1.2 < c < 1.2: shot(m, 'look-07-crossing-%02d.jpg' % i, 1)
        m.pg.keyboard.up('Space'); r['rising'] = seen
        # at the island's foot
        e = m.js('([a, b, c, d]) => __K.edge(a, b, c, d)', [isl['x'], isl['z'], v['x'], v['z']])
        k = dive_at(isl['x'] + ux * 26, isl['z'] + uz * 26, yaw + math.pi); r['island_foot'] = {'water_deep_m': k['water_deep_m']}
        cam(yaw + math.pi, 0.05); shot(m, 'look-08-island-foot.jpg'); cam(yaw + math.pi, -0.45); shot(m, 'look-09-island-foot-looking-up.jpg')
        # from the bank: a witch under the water seen from above it (the camera above the surface)
        m.js('() => { __M().S.freeCam = null; }')
        k = K(m); p = k['at']; m.js('([x, z]) => { const M = __M(), W = M.world; M.S.freeCam = { pos: [x - 9, W.wlAt(x, z) + 5, z - 9], look: [x, W.wlAt(x, z) - 3, z] }; }', p); shot(m, 'look-10-seen-from-above.jpg'); m.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')
        r['errors'] = m.errors[:8]
        R['look'] = r; save(); print(json.dumps(r, indent=1)[:4000])

if PART == 'phone':
    with Mere('phone', (412, 915), extra='&fresh', touch=True, mobile=True) as m:
        m.js(LIB); m.js(MORE); m.js('() => __K.hear()'); r = {'load_s': round(m.load, 1)}
        shot(m, 'phone-01-start.jpg')
        r['buttons'] = m.js("() => [...document.querySelectorAll('#touch button, #hud button')].filter(b => b.offsetParent).map(b => { const q = b.getBoundingClientRect(); return { text: b.innerText.trim(), w: Math.round(q.width), h: Math.round(q.height), x: Math.round(q.left), y: Math.round(q.top) }; })")
        m.pg.tap('#bSpell'); m.step(2); r['chooser_by_tap'] = m.js("() => { const e = document.getElementById('spellList'); if (!e) return null; const b = e.getBoundingClientRect(); return { spells: e.querySelectorAll('[data-sp]').length, top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), scrolls: e.scrollHeight > e.clientHeight + 2, row_h: Math.round(e.querySelector('[data-sp]').getBoundingClientRect().height) }; }")
        shot(m, 'phone-02-chooser.jpg', 2)
        m.pg.tap('#spellList [data-sp="crescentBlades"]'); m.step(2); r['picked_by_tap'] = K(m)['chosen']
        m.pg.tap('#bCast'); run(m, 0.6); r['cast_by_tap'] = K(m)['casts'][-1:]; shot(m, 'phone-03-cast.jpg', 2)
        P = m.js('() => __K.P()'); st = P['stones']; yaw = st.get('yaw') or 0
        m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [st['x'] + math.sin(yaw) * 6, st['z'] + math.cos(yaw) * 6, yaw + math.pi]); run(m, 1.5); m.step(2)
        low = K(m); r['6_m_down_the_bank_on_the_lake_side'] = {'prompt': low['prompt'], 'her_feet_below_the_stones_m': m.js('() => { const M = __M(), a = M.marks.P.stones; return +(M.world.h(a.x, a.z) - M.player.pos.y).toFixed(1); }')}
        m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [st['x'] + math.sin(yaw) * 14, st['z'] + math.cos(yaw) * 14, yaw + math.pi]); run(m, 1)
        m.js('([x, z]) => __G.approach(x, z, 5.5, 12)', [st['x'], st['z']]); run(m, 6); m.step(2)
        r['prompt_at_the_stones'] = K(m)['prompt']; shot(m, 'phone-04-stones-prompt.jpg')
        m.pg.tap('#gAct'); run(m, 0.4); m.step(2)
        r['tap_on_the_prompt_opens_it'] = K(m)['rite']['open']
        if K(m)['rite']['open']:
            r['panel_box'] = m.js("() => { const b = document.getElementById('chRite').getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom) }; }")
            r['turn_button_px'] = m.js("() => { const b = document.querySelector('#chRite .board button').getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }")
            want = K(m)['rite']['solvedFaces']; taps = 0
            for i in range(3):
                while K(m)['rite']['faces'][i] != want[i] and taps < 14: m.pg.locator('#chRite .board button').nth(i).tap(); run(m, 0.8); taps += 1
            m.step(2); s = K(m); r['answered_by_taps'] = {'taps': taps, 'solved': s['rite']['solved']}; shot(m, 'phone-05-rite-answered.jpg', 2)
            m.pg.wait_for_timeout(3200); run(m, 6); shot(m, 'phone-06-after-the-rite.jpg')
            r['after'] = {'chosen': K(m)['chosen'], 'chooser_button_says': m.js("() => document.getElementById('bSpell').innerText")}
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['phone'] = r; save(); print(json.dumps(r, indent=1)[:4000])
print('done', PART)
