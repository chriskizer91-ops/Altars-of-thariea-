"""The coordinator's own check of Mirrormere step 3 stage A (Dec 13), Laptop setting (1280 x 720).
Things the helper's play-through did not look at:
 1. The card's view ("Your altar is set") at EVERY camp altar and at the great altar: the helper's picture of the level 5
    set card (laptop-14) was a black screen. Here every site is given the card's own camera and pictured, and how much of
    the picture is near black is counted.
 2. Kore in other water: Io jumps off the north jetty's end and swims to the island; where is Kore 10 s later and at the end.
 3. A fresh player's first minute, by key presses: hold forward to camp altar 1, press E (Raise), press G (Gear), and
    what the level line says.
 4. A saved game opens again in a new page (the same browser storage)."""
import json, math, os, re, sys, io
sys.dont_write_bytecode = True
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
import drive
from drive import Mere
from PIL import Image
WALK = re.search(r"WALK = r'''(.*?)'''", open(os.path.join(T, 'kore_swim.py')).read(), re.S).group(1)
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-3a/coordinator/'); os.makedirs(OUT, exist_ok=True)
R = {}
def dark_share(path):
    im = Image.open(path).convert('L').resize((160, 90)); px = list(im.getdata()); return round(sum(1 for v in px if v < 14) / len(px), 2)
import contextlib
ONLY34 = len(sys.argv) > 1 and sys.argv[1] == 'fresh'
if ONLY34: R = json.load(open(os.path.join(T, 'results-coordinator-check-3a.json')))
for _ in ([] if ONLY34 else [0]):
  with Mere('laptop', (1280, 720), extra='&have=all&level=5') as m:
      R['load_s'] = round(m.load, 1)
      sites = m.js('() => __M().growth.sites.map(s => ({ id: s.id, x: +s.x.toFixed(1), z: +s.z.toFixed(1), great: !!s.great }))')
      views = []
      for s in sites:
          m.js('''([id]) => { const M = __M(), G = M.growth, s = G.sites.find(q => q.id === id); G.witchesAt(s); M.S.freeCam = s.view(); M.S.snap = true; }''', [s['id']])
          m.step(4); p = OUT + 'card-view-%s.jpg' % s['id']; m.shot(p)
          cam = m.js('() => { const M = __M(), c = M.camera.position, W = M.world; return { above_ground_m: +(c.y - W.h(c.x, c.z)).toFixed(2), above_water_m: +(c.y - W.wlAt(c.x, c.z)).toFixed(2) }; }')
          views.append({'site': s['id'], 'near_black_share': dark_share(p), **cam}); print(views[-1], flush=True)
          m.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')
      R['card_views'] = views
      # 2. off the north jetty's end
      P = json.load(open(os.path.join(T, 'results-places-3a.json'))); jn = P['jetty_spots'][0]; isl = P['on_the_dais']['walk']['at']
      dx, dz = math.sin(jn['yaw']), math.cos(jn['yaw'])
      m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [jn['x'] + dx * 20, jn['z'] + dz * 20, jn['yaw']])
      r = m.js(WALK, [jn['x'] + dx * 45, jn['z'] + dz * 45, 10]); r.pop('samples', None)
      g10 = m.js('() => { const M = __M(), a = M.ally, W = M.world; return { kore_behind_m: +M.player.pos.distanceTo(a.pos).toFixed(1), kore_in_water: a.pos.y < W.wlAt(a.pos.x, a.pos.z) + 0.2 }; }')
      r2 = m.js(WALK, [isl[0], isl[1], 150]); r2.pop('samples', None)
      gend = m.js('() => { const M = __M(), a = M.ally; return { kore_behind_m: +M.player.pos.distanceTo(a.pos).toFixed(1), kore_on_ground: a.ground }; }')
      R['off_the_jetty'] = {'after_10s': g10, 'to_the_island': {'reached': r2['reached'], 'seconds': r2['seconds']}, 'at_the_end': gend}; print(R['off_the_jetty'], flush=True)
      m.step(4); m.shot(OUT + 'kore-at-the-island.jpg')
      R['errors_1'] = m.errors[:10]
# 3 and 4: a fresh player, by keys; then the same storage in a new page
def fresh_player():
    with Mere('laptop', (1280, 720), extra='&fresh') as m:
        st = m.js('() => { const G = __M().growth; return { level: G.st.level, xp: G.st.xp }; }')
        c1 = m.js('() => { const s = __M().growth.sites[0]; return [s.x + Math.sin(s.rot) * 2.2, s.z + Math.cos(s.rot) * 2.2, s.id, !!s.raised]; }')   # 2.2 m in front of camp altar 1
        r = m.js(WALK, [c1[0], c1[1], 60]); r.pop('samples', None)          # the walker stops 4 m short
        m.js('''([tx, tz]) => { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0; while (t < 6) { const dx = tx - p.pos.x, dz = tz - p.pos.z; if (Math.hypot(dx, dz) < 0.6) break; M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; } M.input.keys = {}; for (let i = 0; i < 20; i++) M.frame(1 / 30); M.S.noDraw = false; }''', [c1[0], c1[1]])   # the last steps, forward held
        m.step(3); label = m.js('() => __M().growth.ui.promptLabel'); m.shot(OUT + 'fresh-at-camp-1.jpg')
        m.pg.keyboard.press('e'); m.js('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 90; i++) M.frame(1 / 30); M.S.noDraw = false; }'); m.step(3)
        after = m.js("() => { const G = __M().growth; return { level: G.st.level, xp: G.st.xp, camp_altars_raised: G.sites.filter(s => s.kind !== 'great' && s.raised).length, prompt: G.ui.promptLabel }; }")
        m.pg.keyboard.press('g'); m.step(3); gear = m.js("() => { const e = document.querySelector('.gr-lv'); return e ? e.innerText.replace(/\\n/g, ' | ') : null; }"); m.shot(OUT + 'fresh-gear.jpg')
        R['fresh_player'] = {'arrives': st, 'camp_1_raised_before': c1[3], 'walk_to_camp_1': {'reached': r['reached'], 'seconds': r['seconds']}, 'prompt_there': label, 'after_pressing_E': after, 'gear_says': gear}
        print(R['fresh_player'], flush=True)
        R['saved_keys'] = m.js("() => Object.keys(localStorage).filter(k => k.includes('thariea'))")
        pg2 = m.pg.context.new_page(); errs = []; pg2.on('pageerror', lambda e: errs.append(str(e)))
        pg2.goto('file://' + drive.PAGE + '?test&preset=laptop', timeout=600000); pg2.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
        R['opened_again'] = pg2.evaluate("() => { const G = __M().growth; return { level: G.st.level, xp: G.st.xp, camp_altars_raised: G.sites.filter(s => s.kind !== 'great' && s.raised).length }; }"); R['errors_3'] = errs[:5]
        print(R['opened_again'], flush=True)
        R['errors_2'] = m.errors[:10]
fresh_player()
json.dump(R, open(os.path.join(T, 'results-coordinator-check-3a.json'), 'w'), indent=1)
print('done')
