"""fight_animals.py: Home Isle, step 4 (Dec 11, the coordinator's mend 2): the world's animals and a staged fight.
Three cursed animals are put right where a fight starts (on the witches' spot, chasing), then:
  1. the stage is chosen off their ground: no witch or foe stands within 6 m of a cursed animal
  2. while the fight is open they are held: they do not move, do not lunge (no 'hurt' from an animal), and none is
     drawn within 25 m of the stage
  3. when it ends: none is within 25 m of the witches, and for the 4 s of grace none chases or lunges
Done for a snarl fight and for the Blight Wraith. Phone, level 3. Writes results-fight-animals.json and pictures
docs/home-isle/step-4/screenshots/animals-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.abspath(os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
res = {'checks': [], 'fights': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)
PUT = r"""([x, z]) => { const M = __M(), B = M.beasts(), C = B.C, out = [];
  const cs = C.list.filter(c => c.cursed).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 3);
  cs.forEach((c, i) => { c.x = x + [2, -2, 0][i]; c.z = z + [1, 1, -2][i]; c.active = true; c.state = 'chase'; out.push(c.n); });
  return out; }"""
STATE = r"""(ns) => { const M = __M(), B = M.beasts(), F = M.fight(), c0 = F.stage ? F.stage.c0 : null, L = F.stage ? F.stage.L : null;
  const people = L ? [...L.heroes, ...L.foes] : [];
  return { open: F.open, an: ns.map(n => { const c = B.C.list[n]; return { n, x: +c.x.toFixed(2), z: +c.z.toFixed(2), state: c.state, shown: c.root.visible, dStage: c0 ? +Math.hypot(c.x - c0.x, c.z - c0.z).toFixed(1) : null, dPeople: people.length ? +Math.min(...people.map(p => Math.hypot(c.x - p.x, c.z - p.z))).toFixed(1) : null, dWitch: +Math.hypot(c.x - M.player.pos.x, c.z - M.player.pos.z).toFixed(1) }; }),
    hurts: B.events.filter(e => e.what === 'hurt').length, light: [M.player.light, M.ally.light], grace: B.graceT || 0,
    shownNearStage: c0 ? B.C.list.filter(c => c.active && c.root.visible && Math.hypot(c.x - c0.x, c.z - c0.z) < 25).length : null }; }"""
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&creatures&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    for kind in ('snarls', 'wraith'):
        if kind == 'snarls': at = [-60, 20]; T("() => { const M = __M(); M.park(-60, 20, 0); }")
        else:
            at = T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 16, w.z + 4, -1.3); return [w.x + 16, w.z + 4]; }")
        ns = T(PUT, at); T(RUN, 2)
        hurts0 = T("() => __M().beasts().events.filter(e => e.what === 'hurt').length")
        T("(k) => { const F = __M().fight(); F.fast = true; if (k === 'wraith') { F.wraith.state = 'dormant'; } F.start(k === 'wraith' ? 'wraith' : 'snarls', { pack: 2 }); }", kind)
        time.sleep(0.4); T(RUN, 4)
        s1 = T(STATE, ns)
        T(RUN, 90); s2 = T(STATE, ns)
        m.step(2); m.pg.screenshot(path=os.path.join(SH, 'animals-%s-fight.jpg' % kind), type='jpeg', quality=84)
        moved = max(abs(a['x'] - b['x']) + abs(a['z'] - b['z']) for a, b in zip(s1['an'], s2['an']))
        check('%s: the stage is chosen off their ground (nearest cursed animal to anyone on the stage: %s m; need 6)' % (kind, min(a['dPeople'] for a in s1['an'])), min(a['dPeople'] for a in s1['an']) >= 6, s1)
        check('%s: while it is open they are held (moved %.2f m in 3 s), none lunges (hurts %d -> %d), none drawn within 25 m of the stage (%s)' % (kind, moved, hurts0, s2['hurts'], s2['shownNearStage']), moved < 0.01 and s2['hurts'] == hurts0 and s2['shownNearStage'] == 0, [s1, s2])
        T("() => { const F = __M().fight(), u = F.foes; for (const f of u) { f.hp = 0; } F.check(); }")
        for k in range(30):
            T(RUN, 10); time.sleep(0.05)
            if not T("() => __M().fight().open"): break
        time.sleep(0.6); T(RUN, 2)
        s3 = T(STATE, ns)
        T(RUN, 110); s4 = T(STATE, ns)
        m.step(2); m.pg.screenshot(path=os.path.join(SH, 'animals-%s-after.jpg' % kind), type='jpeg', quality=84)
        check('%s: when it ends none is within 25 m of the witches (nearest %s m); in the 4 s of grace none lunges (hurts %d -> %d), light %s -> %s' % (kind, min(a['dWitch'] for a in s3['an']), s3['hurts'], s4['hurts'], s3['light'], s4['light']),
              min(a['dWitch'] for a in s3['an']) >= 24.9 and s4['hurts'] == s3['hurts'], [s3, s4])
        res['fights'][kind] = [s1, s2, s3, s4]
        if kind == 'wraith': T("() => { const F = __M().fight(); F.off = true; }")
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
    check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-fight-animals.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
