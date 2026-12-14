"""kore_swim.py: Mirrormere step 3 stage A. Kore keeps up at the water (the coordinator's step 1 check found her left on
the shore when Io swam off, and 34 to 40 m behind at the end of 3 of 16 crossings: docs/mirrormere/step-1/REPORT.md).
The same 16 crossings as tests/mirrormere/coordinator_check.py (from the drowned island to dry ground 12 m or more from
the water, every 22.5 degrees, by the game's own moving with Jump tapped at deep water, as checks.py's walker does), with
Kore following by the page's own follower; and the start-to-island swim, with where Kore is 14 s after Io swims off.
On the Phone setting (412 x 915, touch), as the coordinator's check was. Pass: Kore within 16 m of Io at the end of every
crossing (the coordinator's 13 good crossings ended 3 to 16 m behind), never more than 30 m behind once Io has been
swimming 6 s, and in the water (not on the shore) 14 s after Io swam off.
  python3 -I tests/mirrormere/kore_swim.py      writes tests/mirrormere/results-kore-swim-3b.json (stage A's run: -3a)"""
import json, math, os, re, sys
sys.dont_write_bytecode = True
T = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, T)
from drive import Mere
OUT = os.path.join(T, 'results-kore-swim%s.json' % os.environ.get('ALTARS_RES_TAG', '-3b'))      # (look pass 4: ALTARS_RES_TAG)      # (stage B: stage A's -3a file is left as it was)
# checks.py's walker, with Kore's distance measured every step
WALK = r'''([tx, tz, maxS]) => { const M = __M(), p = M.player, a = M.ally, W = M.world; M.S.noDraw = true; let t = 0, hopT = 0, hops = 0, swam = 0, swimFrom = null, worst = 0, worstAfter6 = 0, samples = [];
  const recent = [], deep = (x, z) => W.h(x, z) < W.wlAt(x, z) - 0.9;
  let reached = false;
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < 4) { reached = true; break; }
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) { hopT = 3; hops++; }
    M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
    const sw = deep(p.pos.x, p.pos.z); if (sw) { swam += 1 / 30; if (swimFrom == null) swimFrom = t; }
    const gap = Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z); worst = Math.max(worst, gap); if (swimFrom != null && t - swimFrom > 6) worstAfter6 = Math.max(worstAfter6, gap);
    if (Math.round(t * 30) % 30 === 0) samples.push([+t.toFixed(0), +gap.toFixed(1), deep(a.pos.x, a.pos.z) ? 'swimming' : a.ground ? 'on land' : 'in the air']); }
  M.input.keys = {}; M.input.jump = false;
  for (let i = 0; i < 90; i++) M.frame(1 / 30);      // 3 s more standing, as a player stops
  M.S.noDraw = false;
  return { reached, seconds: +t.toFixed(1), jumps: hops, swimSeconds: +swam.toFixed(1), koreGapEnd: +Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z).toFixed(1), koreGapWorst: +worst.toFixed(1), koreGapWorstAfter6sSwimming: +worstAfter6.toFixed(1), koreHops: a.hops || 0, samples }; }'''
R = {'checks': []}
def check(name, ok, got=None):
    R['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
old = json.load(open(os.path.join(T, 'results-coordinator-check.json')))
with Mere('phone', (412, 915), touch=True, mobile=True, extra='&fresh') as m:
    R['load_s'] = round(m.load, 1)
    sx, sz, syaw, ix, iz = m.js('() => { const W = __M().world, S = W.SPAWN, I = W.island; return [S.x, S.z, S.yaw, I.x, I.z]; }')
    # the start to the island: where Kore is 14 s after Io swims off
    m.park(sx, sz, math.atan2(ix - sx, iz - sz))
    r = m.js(WALK, [ix, iz, 120]); R['start_to_island'] = r
    at14 = None
    swim_from = None
    # the samples are once a second; find Io's first second swimming from the run's swimSeconds and seconds
    first_swim_s = r['seconds'] - r['swimSeconds'] if r['swimSeconds'] else None
    if first_swim_s is not None:
        want = round(first_swim_s + 14)
        at14 = next((s for s in r['samples'] if s[0] >= want), r['samples'][-1] if r['samples'] else None)
    R['start_to_island']['kore_14s_after_io_swam_off'] = at14
    print('start->island', {k: v for k, v in r.items() if k != 'samples'}, 'at 14 s:', at14, flush=True)
    check('start to the island: reached', r['reached'], r['seconds'])
    check('14 s after Io swims off, Kore is in the water, not on the shore (step 1: still on the shore)', bool(at14) and at14[2] != 'on land', at14)
    check('start to the island: Kore within 16 m of Io at the end', r['koreGapEnd'] <= 16, r['koreGapEnd'])
    # the 16 crossings
    outs = []
    for k in range(16):
        a = k * math.pi / 8
        tgt = m.js('''([ix, iz, a]) => { const W = __M().world; for (let r = 10; r < 700; r += 2) { const x = ix + Math.sin(a) * r, z = iz + Math.cos(a) * r; if (W.wallDist(x, z) < 45) return null; if (W.shoreAt(x, z) >= 12 && W.h(x, z) > W.wlAt(x, z)) return [x, z, r]; } return null; }''', [ix, iz, a])
        if not tgt: outs.append({'deg': round(math.degrees(a)), 'target': None}); continue
        m.park(ix, iz, a)
        r = m.js(WALK, [tgt[0], tgt[1], 150])
        prev = next((o for o in old['out_of_the_lake'] if o['deg'] == round(math.degrees(a))), {})
        o = {'deg': round(math.degrees(a)), 'dist_m': round(tgt[2]), 'reached': r['reached'], 'seconds': r['seconds'], 'swim_s': r['swimSeconds'], 'jumps': r['jumps'], 'kore_gap_end_m': r['koreGapEnd'], 'kore_gap_worst_m': r['koreGapWorst'],
             'kore_gap_worst_after_6s_swimming_m': r['koreGapWorstAfter6sSwimming'], 'kore_hops_so_far': r['koreHops'], 'step1_kore_gap_end_m': prev.get('kore_gap_m'), 'kore_each_second': r['samples']}
        outs.append(o); print('crossing', {k: v for k, v in o.items() if k != 'kore_each_second'}, flush=True)
    R['crossings'] = outs
    done = [o for o in outs if o.get('reached') is not None]
    check('16 crossings made', len(done) == 16, len(done))
    check('every crossing reached dry ground', all(o['reached'] for o in done), [o['deg'] for o in done if not o['reached']])
    check('Kore within 16 m of Io at the end of every crossing (step 1: 34 to 40 m in 3 of 16)', all(o['kore_gap_end_m'] <= 16 for o in done), [(o['deg'], o['kore_gap_end_m']) for o in done])
    check('Kore never more than 30 m behind once Io has swum 6 s', all(o['kore_gap_worst_after_6s_swimming_m'] <= 30 for o in done), [(o['deg'], o['kore_gap_worst_after_6s_swimming_m']) for o in done])
    R['kore_gap_end'] = {'now_max': max(o['kore_gap_end_m'] for o in done), 'now_mean': round(sum(o['kore_gap_end_m'] for o in done) / len(done), 1),
                         'step1_max': max(o['step1_kore_gap_end_m'] for o in done if o['step1_kore_gap_end_m'] is not None), 'step1_over_30': sum(1 for o in done if (o['step1_kore_gap_end_m'] or 0) > 30), 'now_over_30': sum(1 for o in done if o['kore_gap_end_m'] > 30)}
    # a picture: Kore swimming beside Io, out from the start
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests to the internet', not m.requests, m.requests[:3])
R['passed'] = sum(c['pass'] for c in R['checks']); R['of'] = len(R['checks'])
json.dump(R, open(OUT, 'w'), indent=1)
print('passed', R['passed'], 'of', R['of'], R['kore_gap_end'])
