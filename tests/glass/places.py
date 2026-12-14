"""places.py: the Glass Desert's places checked in the page, on the Laptop setting (Christopher: "our main focus is that it
runs smoothly and looks great on the laptop"), the game's clock stepped by hand (1/30 s a step), the walks not drawn
(S.noDraw), as Mirrormere's tests/mirrormere/places.py (read only). NOT RUN YET (written Dec 14, 2026 with no browser).
  1. each place can be walked to from the start (Noi's landing) by the game's own moving (W held toward it, Jump tapped
     where she stops), and she stands there on the ground: the caravan town's square, the great altar's dais, the rite's
     table of the two hourglasses, the glass fields, the buried caravan, the Old Burn's floor, the first camp altar
  2. a picture of each (to /home/claude/work/glass/shots/places-*.jpg) with its triangles and draw calls
  3. a ruin house's wall stops her (walking straight at it for 6 s)
  4. the sandstorm walks her back (walking out past the wall for 20 s: she never stands past it)
  5. no page errors, no requests to the internet
Writes tests/glass/results-places.json.     python3 -I tests/glass/places.py"""
import json, math, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Glass, OUT, TAG
HERE = os.path.dirname(os.path.abspath(__file__)); res = {'checks': [], 'walks': {}, 'shots': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:300], flush=True)
WALK = '''([tx, tz, maxS, near = 3]) => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, hops = 0, hopT = 0; const recent = [];
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < near) break;
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) { hopT = 3; hops++; }
    M.input.jump = hopT > 0; hopT--; M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; }
  M.input.keys = {}; M.input.jump = false; for (let i = 0; i < 20; i++) M.frame(1 / 30); M.S.noDraw = false;
  return { reached: Math.hypot(tx - p.pos.x, tz - p.pos.z) < near + 0.5, left_m: +Math.hypot(tx - p.pos.x, tz - p.pos.z).toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1), +p.pos.y.toFixed(2)],
    seconds: +t.toFixed(1), jumps: hops, standing: p.ground, ground: +W.h(p.pos.x, p.pos.z).toFixed(2), inside: W.wallDist(p.pos.x, p.pos.z) }; }'''
SPOTS = '''() => { const M = __M(), P = M.marks.P, G = M.growth, t = M.marks.tableAt, c = G.sites.find(s => s.id === 'glass-camp-1');
  return { town: [P.town.x, P.town.z], altar: [P.altar.x + Math.sin(P.altar.face) * 5, P.altar.z + Math.cos(P.altar.face) * 5], table: [t.x, t.z], fields: [P.fields.x, P.fields.z],
    buried: [P.buried.x, P.buried.z], burn: [P.burn.x, P.burn.z], camp1: [c.x + Math.sin(c.rot) * 3, c.z + Math.cos(c.rot) * 3], start: [M.marks.start.x, M.marks.start.z] }; }'''
with Glass('laptop', (1280, 720)) as m:
    m.step(10); S = m.js(SPOTS); res['spots'] = S
    for name in ('town', 'camp1', 'table', 'altar', 'fields', 'buried', 'burn'):
        st = S['start']; m.park(st[0], st[1], 0)        # (each walk from the landing, as a player arriving)
        x, z = S[name]; w = m.js(WALK, [x, z, 240]); res['walks'][name] = w; print(name, w, flush=True)
        check(f'{name}: walked to from the landing and standing on the ground ({w["seconds"]} s, {w["jumps"]} jumps)', w['reached'] and w['standing'] and abs(w['at'][2] - w['ground']) < 0.6, w)
        r = m.shot(os.path.join(OUT, f'places-{name}.jpg')); res['shots'][name] = r
    # 3. a ruin house's wall
    hs = m.js('() => { const M = __M(), R0 = M.world.ruins, T = M.marks.P.town; return R0 ? R0.houses.map(h => { const dx = h.x - T.x, dz = h.z - T.z, l = Math.hypot(dx, dz) || 1; return { back: [h.x + dx / l * 9, h.z + dz / l * 9], mid: [h.x, h.z] }; }) : []; }')
    if hs:      # from behind each house (its door faces the square), straight at its middle for 6 s
        stopped = 0
        for h in hs:
            m.park(h['back'][0], h['back'][1], 0); w = m.js(WALK, [h['mid'][0], h['mid'][1], 6, 0.5]); stopped += 0 if w['reached'] else 1
        check(f"the ruin houses' back walls stop her ({stopped} of {len(hs)} walked at from behind)", stopped == len(hs), stopped)
    else: check("the ruin houses' walls stop her (no world.ruins: look by hand)", False, None)
    # 4. the sandstorm
    st = S['start']; m.park(st[0], st[1], 0)
    w = m.js('() => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let worst = 1e9; for (let i = 0; i < 600; i++) { M.S.camYaw = Math.PI * 0.5; M.input.keys = { KeyW: true }; M.frame(1 / 30); worst = Math.min(worst, W.wallDist(p.pos.x, p.pos.z)); } M.input.keys = {}; M.S.noDraw = false; return worst; }')
    check(f'walking out into the sandstorm for 20 s she is walked back (deepest {w:.1f} m past the wall line)', w > -12, w)
    check('no page errors', not m.errors, m.errors[:5]); check('no requests to the internet', not m.requests, m.requests[:5])
res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(os.path.join(HERE, 'results-places' + TAG + '.json'), 'w'), indent=1)
print(f"{sum(c['pass'] for c in res['checks'])} of {len(res['checks'])} passed")
