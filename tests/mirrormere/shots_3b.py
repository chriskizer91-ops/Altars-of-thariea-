"""shots_3b.py: Mirrormere step 3 stage B: the pictures cast_3b.py does not take, with the page's test switches (pictures
only; the play-through and its checks are cast_3b.py):
  laptop (1280 x 720): Crescent Blades in first form (3) and full form (5, the Pearls set: ?level=5), Crescent Cut (the
  Heron-Bill Knife worn), Silverleaf Salve in full form (the Water lilies set);
  phone (412 x 915, touch): the chooser open, Crescent Blades, the rite's panel, under the water in the drowned village.
    python3 -I tests/mirrormere/shots_3b.py laptop|phone     pictures in docs/mirrormere/step-3b/screenshots/ (shots-*.jpg),
                                                             tests/mirrormere/results-shots-3b.json"""
import json, math, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SHOTS = os.path.join(REPO, 'docs', 'mirrormere', 'step-3b', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; PH = SET == 'phone'
OUT = os.path.join(HERE, 'results-shots-3b.json'); R = json.load(open(OUT)) if os.path.exists(OUT) else {}
R[SET] = {'shots': [], 'notes': []}
QUIET = '() => { const G = __M().growth, t = document.getElementById("toast"); G.toastQ.length = 0; G.toastT = 0; t.style.transition = "none"; t.classList.remove("on"); void t.offsetWidth; t.style.transition = ""; }'
SIDE = '''([d, up, a, look]) => { const M = __M(), p = M.player.pos, y = M.player.yaw, ang = y + a; M.S.freeCam = { pos: [p.x + Math.sin(ang) * d, p.y + up, p.z + Math.cos(ang) * d], look: [p.x + Math.sin(y) * 1.2, p.y + look, p.z + Math.cos(y) * 1.2] }; }'''
SPOT = '''() => { const M = __M(), W = M.world, s = W.SPAWN, I = M.marks.P.island; M.park(s.x, s.z, Math.atan2(I.x - s.x, I.z - s.z), 0.25); M.S.noDraw = true; for (let i = 0; i < 20; i++) M.frame(1 / 30); M.S.noDraw = false; }'''
def run(extra, fn):
    with Mere(SET, (412, 915) if PH else (1280, 720), touch=PH, mobile=PH, extra=extra) as m:
        fn(m); R[SET]['errors'] = R[SET].get('errors', []) + m.errors[:3] + m.requests[:3]
def shot(m, name, settle=2):
    f = 'shots-%s-%s.jpg' % (SET, name); m.shot(os.path.join(SHOTS, f), settle); R[SET]['shots'].append(f); print('shot', f, flush=True)
def cast(m, sid, frames):
    r = m.js('([id, n]) => { const M = __M(), C = M.cast; C.pick(id); C.field.cd = {}; M.player.cd.cast = 0; const k = C.cast(); for (let i = 0; i < n; i++) M.frame(1 / 30); return [k, (C.fx.find(f => f.kind === "blades") || {}).n || null, C.form(M.player.kind, id)]; }', [sid, frames]); R[SET]['notes'].append({sid: r}); return r
if not PH:
    def a(m):
        m.js(SPOT); m.js(QUIET); cast(m, 'crescentBlades', 9); m.js(SIDE, [4.0, 1.5, 0.9, 1.25]); m.js(QUIET); shot(m, 'crescent-blades-first-form-3')
    run('&fresh', a)
    def b(m):
        m.js(SPOT); m.js('() => { const M = __M(), G = M.growth; G.st.witches.io.worn.blade = null; }')
        m.js('() => { const M = __M(), R = M.growth.R, s = M.growth.st; R.equip(s, "io", "heronBillKnife"); }')
        cast(m, 'crescentBlades', 9); m.js(SIDE, [4.0, 1.5, 0.9, 1.25]); m.js(QUIET); shot(m, 'crescent-blades-full-form-5')
        m.js('() => { __M().S.freeCam = null; __M().S.snap = true; for (let i = 0; i < 60; i++) __M().frame(1 / 30); }')
        m.js('() => { const M = __M(); M.S.camDist = 5.0; M.S.camPitch = 0.2; M.S.snap = true; }')
        cast(m, 'crescentCut', 3); m.js(QUIET); shot(m, 'crescent-cut', 1)      # (from behind her, the game's own camera: the crescent flies away from her face on)
        m.js('() => { const M = __M(); M.S.camDist = 6.5; M.S.camPitch = 0.22; M.S.snap = true; }')
        m.js('() => { __M().S.freeCam = null; __M().S.snap = true; for (let i = 0; i < 40; i++) __M().frame(1 / 30); }')
        m.js('() => { const M = __M(), G = M.growth, s = G.st; s.plan.pieces = [...s.plan.pieces.filter(p => p !== "brassCrescents"), "waterLilies"].slice(0, 7); G.A.setPlan(s, "mirrormere-camp-1"); }')
        cast(m, 'silverleafSalve', 10); m.js(SIDE, [4.6, 1.6, 0.8, 1.2]); m.js(QUIET); shot(m, 'silverleaf-salve-full-form')
    run('&level=5&have=all', b)
    def d(m):
        # the island's foot, under the water: Io dives where the bed falls away beyond a broken pillar and faces the island;
        # the game's own follow camera, pitched to look up (a player's view), then a picture's camera beside the pillar's foot
        f = m.js('''() => { const M = __M(), I = M.marks.P.island, W = M.world, a = I.face + Math.PI + (2 - 4) * 0.62, pr = I.r + 1.5; let r = pr + 3;
          for (; r < pr + 30; r += 0.5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (W.wlAt(x, z) - W.h(x, z) > 3.6) break; }
          return { x: I.x + Math.sin(a) * (r + 1), z: I.z + Math.cos(a) * (r + 1), yaw: a + Math.PI, px: I.x + Math.sin(a) * pr, pz: I.z + Math.cos(a) * pr, base: I.base, r: r + 1, pr }; }''')
        m.js('''(f) => { const M = __M(), W = M.world; M.growth.quickRites(); M.park(f.x, f.z, f.yaw, -0.3); M.S.camDist = 5; M.player.pos.y = W.wlAt(f.x, f.z) - 0.9; M.ally.pos.set(f.x + 1.5, W.wlAt(f.x, f.z) - 0.9, f.z + 1.5);
          M.S.noDraw = true; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.cast.pick("reedbreath"); M.cast.cast(); for (let i = 0; i < 110; i++) M.frame(1 / 30); M.S.camYaw = f.yaw; M.S.camPitch = -0.3; M.S.snap = true; M.S.noDraw = false; }''', f)
        m.js(QUIET); shot(m, 'under-looking-up-at-the-island', 3)
        R[SET]['islandFoot'] = {**f, 'under': m.js('() => __M().cast.dive.under'), 'y': m.js('() => __M().player.pos.y')}
        m.js('''(f) => { const M = __M(), W = M.world, a = Math.atan2(f.px - f.x, f.pz - f.z), x = f.px - Math.sin(a) * 4.5 + Math.cos(a) * 1.5, z = f.pz - Math.cos(a) * 4.5 - Math.sin(a) * 1.5;
          M.S.freeCam = { pos: [x, Math.max(W.h(x, z) + 0.6, f.base - 1.2), z], look: [f.px, f.base + 0.6, f.pz] }; }''', f)
        m.js(QUIET); shot(m, 'under-pillar-foot-close', 3)
    run('&fresh', d)
else:
    def c(m):
        m.js(SPOT); m.js(QUIET)
        m.pg.tap('#bSpell'); time.sleep(0.4); m.step(2); shot(m, 'chooser-open', 1)
        m.pg.tap('#spellList [data-sp="crescentBlades"]'); time.sleep(0.3)
        m.pg.tap('#bCast'); m.js('() => { for (let i = 0; i < 9; i++) __M().frame(1 / 30); }'); m.js(QUIET); shot(m, 'crescent-blades', 1)
        m.js('() => { __M().S.noDraw = true; for (let i = 0; i < 60; i++) __M().frame(1 / 30); __M().S.noDraw = false; }')
        st = m.js('() => { const P = __M().marks.P.stones; return P; }')
        m.js('([x, z, yaw]) => { const M = __M(); M.park(x + Math.sin(yaw) * 4, z + Math.cos(yaw) * 4, yaw + Math.PI); for (let i = 0; i < 10; i++) M.frame(1 / 30); }', [st['x'], st['z'], st['yaw']])
        m.pg.tap('#gAct'); time.sleep(0.4); m.step(4); m.js(QUIET); shot(m, 'rite-panel', 2)
        m.pg.click('#chRite .leave'); time.sleep(0.3); m.step(3)
        vx, vz = m.js('() => { const P = __M().marks.P; return [P.village.x, P.village.z]; }')
        m.js('''([x, z]) => { const M = __M(), W = M.world; M.growth.quickRites(); M.park(x, z, Math.PI / 2 - 0.1, 0.35); M.player.pos.y = W.wlAt(x, z) - 0.9; M.ally.pos.set(x - 2, W.wlAt(x, z) - 0.9, z + 2);
          M.S.noDraw = true; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.cast.pick("reedbreath"); M.player.cd.cast = 0; M.cast.cast(); for (let i = 0; i < 100; i++) M.frame(1 / 30); M.input.keys = { KeyW: true }; for (let i = 0; i < 70; i++) M.frame(1 / 30); M.input.keys = {}; for (let i = 0; i < 10; i++) M.frame(1 / 30); M.S.noDraw = false; }''', [vx - 16, vz + 2])
        m.js(QUIET); shot(m, 'under-water-in-the-village', 3)
        R[SET]['under'] = m.js('() => ({ under: __M().cast.dive.under, tris: __M().renderer.info.render.triangles, found: [...__M().growth.found] })')
    run('&fresh', c)
json.dump(R, open(OUT, 'w'), indent=1); print(SET, 'errors', R[SET].get('errors'))
