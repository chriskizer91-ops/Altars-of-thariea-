"""fight_view.py: Home Isle, step 4 mend (Dec 11): in every staged fight, both witches and every foe are in view in the wide
shot and while her menu is open, and the caster and her target are in view as she casts, measured (not judged by eye).

How it is measured, for each one who must be seen (a witch, a snarl, the wraith), from the very camera the player sees by:
  she is painted one flat colour (a witch: her body; Kore's outer cloth, which the graphics card works out, is left
  out while she is measured), then 1. the picture is drawn as it is (her colour shows only where nothing stands in
  front of her); 2. drawn with only her (how many pixels she would cover if nothing stood in front); 3. drawn with only
  her and the camera's view twice as wide (how much of her lies inside the real picture's edges).
  Seen = her colour in 1, outside the fight's own bars and menu / her pixels in 2. In frame = her pixels inside / all in 3.
  Passes when everyone who must be seen is at least 50% seen and 95% in frame.
Places: the coordinator's spot (-60, 20), the island's thickest woods (counted: most trees within 9 m), the foot of six
landmarks (facing toward and away from them) and the Blight Wraith: 15 fights. Phone setting, 412 x 915.
Writes results-fight-view.json and pictures (docs/home-isle/step-4/screenshots/view-*.jpg)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.abspath(os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'))
NEED_SEEN, NEED_FRAME = 0.5, 0.95

MEASURE = r"""(names) => {
  const M = __M(), F = M.fight(), R = M.renderer, S = M.scene, cam = M.camera, THREE = window.THREE_FOR_TESTS;
  const w = Math.round(innerWidth / 2), h = Math.round(innerHeight / 2);
  const rt = window.__rt || (window.__rt = new THREE.WebGLRenderTarget(w, h));
  const flat = window.__flat || (window.__flat = new THREE.MeshBasicMaterial({ color: 0x00ff00, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  const read = () => { const b = new Uint8Array(w * h * 4); R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(S, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, b); R.setRenderTarget(null); return b; };
  const isFlat = (b, i) => b[i + 1] > 245 && b[i] < 10 && b[i + 2] < 10;
  // a witch: her body (her root). Kore's outer cloth is worked out on the graphics card from her body, so it cannot be painted one
  // flat colour; it is left out of her own measuring (hidden while she is measured), and counts as part of her, not as cover
  const own = {}, who = { io: [F.heroes[0].w.m.root], kore: [F.heroes[1].w.m.root] }; own.io = F.heroes[0].w.m.fx; own.kore = F.heroes[1].w.m.fx; F.foes.forEach((u, i) => who['foe' + i] = [u.obj]);
  const ui = ['ffFoes', 'ffParty', 'ffMenu', 'lesson'].map(id => document.getElementById(id)).filter(e => e && !e.classList.contains('gone') && e.offsetParent !== null).map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
  const under = (x, y) => { const X = x * 2, Y = (h - 1 - y) * 2; return ui.some(r => X >= r.left && X <= r.right && Y >= r.top && Y <= r.bottom); };
  cam.updateMatrixWorld(); const out = {};
  for (const n of names) {
    const o = who[n]; if (!o) { out[n] = null; continue; }
    // that one in one flat colour: (A) in the picture as it is; (C) alone; (Z) alone, with the camera pulled out to twice the view
    const swap = []; for (const oo of o) oo.traverse(c => { if (c.isMesh && !c.isSprite) { swap.push([c, c.material]); c.material = flat; } else if ((c.isPoints || c.isSprite || c.isLine) && c.visible) { swap.push([c, null]); c.visible = false; } });
    const fx = own[n], fxWas = fx ? fx.visible : null; if (fx) fx.visible = false;
    const A = read();
    const keep = S.children.map(c => c.visible); S.children.forEach(c => { c.visible = o.includes(c); }); const C = read();
    const z0 = cam.zoom; cam.zoom = z0 / 2; cam.updateProjectionMatrix(); const Z = read(); cam.zoom = z0; cam.updateProjectionMatrix();
    S.children.forEach((c, i) => { c.visible = keep[i]; }); for (const [c, m] of swap) { if (m) c.material = m; else c.visible = true; } if (fx) fx.visible = fxWas;
    let px = 0, seen = 0, ui0 = 0, zt = 0, zin = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4;
      if (isFlat(C, i)) px++;
      if (isFlat(A, i)) { if (under(x, y)) ui0++; else seen++; }
      if (isFlat(Z, i)) { zt++; if (x >= w / 4 && x < w * 3 / 4 && y >= h / 4 && y < h * 3 / 4) zin++; } }
    out[n] = { px, seen: px ? +(seen / px).toFixed(3) : 0, underUI: px ? +(ui0 / px).toFixed(3) : 0, inFrame: zt ? +(zin / zt).toFixed(3) : 0 };
  }
  return out;
}"""

out = {'places': [], 'fails': []}
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    if not T("() => !!window.THREE_FOR_TESTS"):
        print('the page does not hand THREE to tests'); sys.exit(1)
    m.step(5)
    # the thickest woods: the four spots with the most trees within 9 m, 50 m apart, away from the camp altars
    woods = T("""() => { const M = __M(), W = M.world, tall = Object.values(W.kinds).filter(k => k.h >= 5), sites = M.growth.sites, out = [];
      for (let x = -260; x <= 260; x += 6) for (let z = -260; z <= 260; z += 6) {
        if (W.h(x, z) < W.wlAt(x, z) + 0.5 || W.edgeAt(x, z) > 0.9 || sites.some(s => Math.hypot(s.x - x, s.z - z) < 50) || M.marks.list.some(i => Math.hypot(i.x - x, i.z - z) < i.r + 4)) continue;
        let n = 0; for (const k of tall) { const P = k.pos; for (let i = 0; i < P.length; i += 4) if (Math.abs(P[i] - x) < 9 && Math.abs(P[i + 2] - z) < 9 && Math.hypot(P[i] - x, P[i + 2] - z) < 9) n++; }
        out.push([n, x, z]); }
      out.sort((a, b) => b[0] - a[0]); const pick = []; for (const o of out) { if (pick.every(p => Math.hypot(p[1] - o[1], p[2] - o[2]) > 50)) pick.push(o); if (pick.length >= 4) break; } return pick; }""")
    places = [{'name': "the coordinator's spot, facing north", 'x': -60, 'z': 20, 'yaw': 0, 'pack': 2},
              {'name': "the coordinator's spot, facing east", 'x': -60, 'z': 20, 'yaw': 1.57, 'pack': 3}]
    for i, (n, x, z) in enumerate(woods):
        places.append({'name': 'thick wood %d (%d trees within 9 m)' % (i + 1, n), 'x': x, 'z': z, 'yaw': i * 1.3, 'pack': 3 if i % 2 == 0 else 2})
    for k, (lm, toward) in enumerate([('Windneedle', True), ('Moonstair', False), ('Elderhollow', True), ('Hidden Library', False), ('Starfall Observatory', True), ('Sky Garden', False)]):
        it = T("(n) => { const i = __M().marks.list.find(o => o.name === n); return [i.x, i.z, i.r]; }", lm)
        import math
        a = k * 1.1; x, z = it[0] + math.sin(a) * (it[2] + 3), it[1] + math.cos(a) * (it[2] + 3)
        yaw = math.atan2(it[0] - x, it[1] - z) if toward else math.atan2(x - it[0], z - it[1])
        places.append({'name': 'foot of %s, facing %s it' % (lm, 'toward' if toward else 'away from'), 'x': x, 'z': z, 'yaw': yaw, 'pack': 2 + k % 2})
    places.append({'name': 'the Blight Wraith', 'wraith': True})
    for n, pl in enumerate(places):
        t0 = time.time()
        if pl.get('wraith'):
            T("() => { const M = __M(), F = M.fight(), w = F.wraith; F.fast = true; M.park(w.x + 16, w.z + 4, -1.3); F.start('wraith'); }")
        else:
            T("([x, z, y, k]) => { const M = __M(), F = M.fight(); F.fast = true; M.park(x, z, y); F.start('snarls', { pack: k }); }", [pl['x'], pl['z'], pl['yaw'], pl['pack']])
        time.sleep(0.4); m.step(4); time.sleep(0.3); m.step(4)
        info = T("() => { const F = __M().fight(); return { open: F.open, ready: F.ready, chose: F.stage && F.stage.chose, foes: F.foes.length }; }")
        foes = ['foe%d' % i for i in range(info['foes'])]
        row = {'place': pl['name'], 'at': [round(pl.get('x', 0)), round(pl.get('z', 0))], 'chose': info['chose'], 'shots': {}}
        # 1. the wide shot
        T("() => { const F = __M().fight(); F.camFocus = { wide: true, t: 0, len: 99 }; F.snapCam = true; }"); m.step(2)
        row['shots']['wide'] = T(MEASURE, ['io', 'kore'] + foes)
        m.pg.screenshot(path=os.path.join(SH, 'view-%02d-wide.jpg' % n), type='jpeg', quality=84)
        # 2. her menu open (Io's): the stage above it
        T("() => { const F = __M().fight(); F.openMenu(F.heroes[0]); F.snapCam = true; }"); m.step(2)
        row['shots']['menu'] = T(MEASURE, ['io', 'kore'] + foes)
        if n in (0, 2, 12, 14): m.pg.screenshot(path=os.path.join(SH, 'view-%02d-menu.jpg' % n), type='jpeg', quality=84)
        T("() => { const F = __M().fight(); F.el.menu.classList.add('gone'); F.menuFor = null; }")
        # 3. as she casts: Io at the first foe, Kore at the last (and Io at the middle one of three)
        pairs = [(0, 0), (1, len(foes) - 1)] + ([(0, 1)] if len(foes) == 3 else [])
        for (i, j) in pairs:
            T("([i, j]) => { const F = __M().fight(); F.camFocus = { w: F.heroes[i].w, t: 0, len: 99, foe: F.foes[j] }; F.snapCam = true; }", [i, j]); m.step(2)
            row['shots']['cast %s at foe%d' % (['io', 'kore'][i], j)] = T(MEASURE, [['io', 'kore'][i], 'foe%d' % j])
            if n in (0, 2, 12, 14) and (i, j) == (1, len(foes) - 1): m.pg.screenshot(path=os.path.join(SH, 'view-%02d-cast-kore.jpg' % n), type='jpeg', quality=84)
            if n in (0, 2, 12, 14) and (i, j) == (0, 0): m.pg.screenshot(path=os.path.join(SH, 'view-%02d-cast-io.jpg' % n), type='jpeg', quality=84)
        # all seen?
        worst = 1
        for sname, res in row['shots'].items():
            for who, r in res.items():
                if r is None: continue
                worst = min(worst, r['seen'])
                if r['seen'] < NEED_SEEN or r['inFrame'] < NEED_FRAME: out['fails'].append([pl['name'], sname, who, r])
        row['worstSeen'] = worst
        hidden = T("() => __M().fight().hider.count")
        row['hidden'] = hidden
        T("() => { const F = __M().fight(); F.over = { result: 'fled', t: 0 }; }"); time.sleep(0.3); m.step(3); time.sleep(0.3); m.step(3)
        back = T("() => { const M = __M(), F = M.fight(); return { open: F.open, hidden: F.hider.count }; }")
        row['after'] = back
        if pl.get('wraith'): T("() => { const F = __M().fight(); F.wraith.state = 'dormant'; F.wraith.m.root.visible = false; F.off = true; }")
        out['places'].append(row)
        print('%2d %-48s moved %s m, turned %s deg, hid %s, worst seen %.2f, %.0f s' % (n, pl['name'][:48], info['chose']['moved'], info['chose']['turn'], hidden, worst, time.time() - t0), flush=True)
        json.dump(out, open(os.path.join(HERE, 'results-fight-view.json'), 'w'), indent=1)
    out['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]
    out['requests'] = len(m.requests)
json.dump(out, open(os.path.join(HERE, 'results-fight-view.json'), 'w'), indent=1)
checks = [('%d fights staged; in every shot everyone who must be seen is at least %d%% seen and %d%% in frame' % (len(out['places']), NEED_SEEN * 100, NEED_FRAME * 100), not out['fails']),
          ('the hidden trees come back after each fight', all(p['after']['hidden'] == 0 for p in out['places'])),
          ('no page errors, 0 internet requests', not out['errors'] and out['requests'] == 0)]
for c, ok in checks: print(('PASS ' if ok else 'FAIL ') + c)
for f in out['fails'][:20]: print('  ', f)
print('%d of %d checks pass' % (sum(ok for _, ok in checks), len(checks)))
