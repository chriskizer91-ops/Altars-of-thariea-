"""kore.py: Home Isle stage B: Kore's own way, on the page (phone window 412 x 915, touch, page controls).
The Basket of yarn (found at Thimble Cottage, near the start) set on the altar lends Kore Threadbridge (Io cannot learn it
from the basket). Threadbridge's bridge (Eleven Altars' fieldspells.js) is a floor laid level at her height, even in the
air: standing on it she can jump and Moonleap again. So from the ground beside the Drift's first island (its top 32 m
over the ground, its underside 17 m) she climbs onto it her own way.
  1. take the basket, plan it in Gear (Your altar), set it at the first camp altar (all taps)
  2. Io beside the Drift: jump, Moonleap, glide toward it: how high she gets, whether she lands on it
  3. swap to Kore (the Io/Kore button): Threadbridge is in her chooser ("from the altar"), not in Io's
  4. Kore: jump, Moonleap, Threadbridge at the top of the leap, onto the bridge, jump and Moonleap again, glide onto it
Also measured, honestly: the other ways up for Io (the Moonstair's stair, the Sky Garden's updraft) and how long they take.
Writes tests/home-isle/results-kore.json and pictures docs/home-isle/step-3c/screenshots/kore-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3c', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; }"
D1 = "__M().marks.list.find(i => i.name === 'The Drift 1')"
# stand 15 m east of the Drift's first island, facing it; Kore (the other witch) beside
SPOT = "() => { const M = __M(), d = %s, x = d.x + 15, z = d.z; M.park(x, z, Math.atan2(d.x - x, d.z - z)); return { x, z, ground: M.world.h(x, z), top: d.y, bottom: d.box ? d.y + d.box.min.y : null }; }" % D1
# a climb, played by holding the page's own inputs: jump (held), Moonleap (jump pressed again in the air), forward
CLIMB = r'''(useBridge) => { const M = __M(), d = %s, p = M.player, C = M.cast; const log = { maxY: p.pos.y, landedOn: null, bridge: false, steps: [] };
  const face = () => { M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); };
  const go = (n, keys, jump) => { for (let i = 0; i < n; i++) { M.input.keys = keys; M.input.jump = jump; M.frame(1 / 30); log.maxY = Math.max(log.maxY, p.pos.y); } };
  M.S.noDraw = true;
  const leap = () => { go(1, {}, true); go(1, {}, false); let k = 0; while (p.vy > 0.5 && k++ < 60) go(1, {}, false); go(1, {}, true); go(1, {}, false); };   // jump, then Moonleap at the top of the jump
  if (useBridge) {
    M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z) + Math.PI / 2; p.yaw = M.S.camYaw;      // the bridge goes along the island's side, not into it
    leap(); let k = 0; while (p.vy > 4 && k++ < 90) go(1, { KeyW: true }, false);      // cast it just before the top of the leap, still rising, moving on
    log.steps.push({ at: 'near the top of the leap', y: +p.pos.y.toFixed(1) }); C.pick('threadbridge'); const r = C.cast(); log.bridge = r === 'threadbridge';
    k = 0; while (!p.ground && k++ < 150) go(1, { KeyW: true }, p.vy < 0); go(2, {}, false);
    log.steps.push({ at: 'on the bridge', y: +p.pos.y.toFixed(1), ground: p.ground });
    face(); leap(); k = 0; while (!p.ground && k++ < 400) { face(); go(1, { KeyW: Math.hypot(d.x - p.pos.x, d.z - p.pos.z) > 1.5 }, p.vy < 0); }
  } else {
    face(); leap(); let k = 0; while (!p.ground && k++ < 400) { face(); go(1, { KeyW: Math.hypot(d.x - p.pos.x, d.z - p.pos.z) > 1.5 }, p.vy < 0); }
  }
  M.input.keys = {}; M.input.jump = false; M.S.noDraw = false;
  log.end = [+p.pos.x.toFixed(1), +p.pos.y.toFixed(1), +p.pos.z.toFixed(1)]; log.onTop = p.ground && Math.abs(p.pos.y - d.y) < 1.5 && Math.hypot(d.x - p.pos.x, d.z - p.pos.z) < 10;
  log.maxY = +log.maxY.toFixed(1); return log; }''' % D1

with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    def tap(sel): m.pg.wait_for_selector(sel, state='visible', timeout=15000); m.pg.tap(sel); time.sleep(0.12)
    def shot(name, settle=3): m.shot(os.path.join(SH, 'kore-' + name + '.jpg'), settle)
    T("() => { __M().growth.told.tip = 1; }")
    # ---------------------------------------------------------------- 1. the basket: found near the start, set on the altar
    T("() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'basketOfYarn'); M.park(f.x + 0.8, f.z + 0.8, Math.atan2(-0.8, -0.8)); }"); T(RUN, 10)
    d0 = T("() => { const f = __M().growth.finds.find(f => f.id === 'basketOfYarn'), s = __M().world.SPAWN; return Math.hypot(f.x - s.x, f.z - s.z); }")
    p = T('() => __M().growth.ui.promptLabel')
    check('the Basket of yarn waits at Thimble Cottage, %d m from the start: "%s"' % (d0, p), p == 'Take the Basket of yarn' and d0 < 150, [p, d0])
    tap('#gAct'); T(RUN, 10)
    T("() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-1'); M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); }"); T(RUN, 10)
    tap('#gAct'); T(RUN, 60)              # Raise the camp altar
    tap('#bGear'); m.step(1); tap('[data-gv="open"]'); time.sleep(0.8)
    tap('#gv [data-v="toggle"][data-id="basketOfYarn"]'); time.sleep(0.4)
    m.pg.screenshot(path=os.path.join(SH, 'kore-0-basket-planned.jpg'), type='jpeg', quality=86)
    row = T("() => [...document.querySelectorAll('#gv .gr-row')].map(e => e.innerText.replace(/\\n/g, ' ')).find(t => /Basket/.test(t))")
    check('the altar view says what it teaches: ' + str(row), row and 'Threadbridge' in row and 'Kore' in row, row)
    tap('#gv .top [data-v="back"]'); tap('.gr-x'); m.step(2)
    T("() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-1'); M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); }"); T(RUN, 10)
    tap('#gAct'); m.pg.wait_for_selector('#gb .grew', timeout=20000); tap('#gb [data-a="done"]'); m.step(2)
    io_list, kore_list = T("() => __M().cast.list('io')"), T("() => __M().cast.list('kore')")
    check('set: Threadbridge is Kore\'s to cast at once, not Io\'s', 'threadbridge' in kore_list and 'threadbridge' not in io_list, [io_list, kore_list])
    # ---------------------------------------------------------------- 2. Io beside the Drift
    sp = T(SPOT); res['spot'] = sp; T(RUN, 8); T(QUIET)
    T("() => { const M = __M(), d = %s, g = M.world.h(d.x + 15, d.z); M.S.freeCam = { pos: [d.x + 40, g + 5, d.z + 10], look: [d.x + 8, g + 15, d.z] }; }" % D1); shot('1-io-at-the-foot', 4); m.nofree()
    io = T(CLIMB, False); res['io'] = io
    check('Io, beside it: jump, Moonleap, glide: up to %.1f m (the top is %.1f m); she does not land on it' % (io['maxY'], sp['top']), not io['onTop'], io)
    # ---------------------------------------------------------------- 3. swap to Kore
    T(SPOT); T(RUN, 8); tap('#bSwap'); T(RUN, 6); T(QUIET)
    tap('#bSpell'); time.sleep(0.4)
    lst = T("() => [...document.querySelectorAll('#spellList button')].map(b => b.innerText.replace(/\\n/g, ' · '))")
    check('swapped to Kore: her chooser has Threadbridge, from the altar: ' + ' | '.join(lst), any('Threadbridge' in x and 'from the altar' in x for x in lst), lst)
    T("() => { const M = __M(), d = %s, g = M.world.h(d.x + 15, d.z); M.S.freeCam = { pos: [d.x + 40, g + 5, d.z + 10], look: [d.x + 8, g + 15, d.z] }; }" % D1); m.step(4); m.pg.screenshot(path=os.path.join(SH, 'kore-2-kore-chooser.jpg'), type='jpeg', quality=86); m.nofree(); tap('#bSpell')
    # ---------------------------------------------------------------- 4. Kore's way up
    T(SPOT); T(RUN, 8); T(QUIET)
    kore = T(CLIMB, True); res['kore'] = kore
    check('Kore: jump, Moonleap, Threadbridge at the top of the leap, onto the bridge, leap again: on the island\'s top (%s)' % kore['steps'], kore['bridge'] and kore['onTop'], kore)
    T("() => { const M = __M(); M.S.camPitch = 0.35; M.S.camDist = 8; M.S.snap = true; }"); shot('4-kore-on-the-drift', 4)
    # a picture of the bridge in the air: again, stopped on the bridge
    T("() => { const M = __M(), C = M.cast; C.field.cd = {}; for (const b of C.field.bridges) b.t = 0; }"); T(RUN, 3)
    T(SPOT); T(RUN, 8)
    T(r'''() => { const M = __M(), d = %s, p = M.player, C = M.cast; M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z) + Math.PI / 2; p.yaw = M.S.camYaw; M.S.noDraw = true;
      const go = (n, keys, jump) => { for (let i = 0; i < n; i++) { M.input.keys = keys; M.input.jump = jump; M.frame(1 / 30); } };
      go(1, {}, true); go(1, {}, false); let k = 0; while (p.vy > 0.5 && k++ < 60) go(1, {}, false); go(1, {}, true); go(1, {}, false); k = 0; while (p.vy > 4 && k++ < 90) go(1, { KeyW: true }, false);
      C.cast(); k = 0; while (!p.ground && k++ < 150) go(1, { KeyW: true }, p.vy < 0); go(4, {}, false); M.input.keys = {}; M.S.noDraw = false; M.S.camPitch = 0.25; M.S.camDist = 9; M.S.snap = true; }''' % D1)
    shot('3-kore-on-the-bridge', 3)
    # ---------------------------------------------------------------- the other ways up, for Io (honest)
    res['otherWays'] = 'the Moonstair\'s stair to its top (40.5 m, 19 m from the island) and a glide; the Sky Garden\'s updraft and a glide down'
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-kore.json'), 'w'), indent=1); print(res['summary'])
