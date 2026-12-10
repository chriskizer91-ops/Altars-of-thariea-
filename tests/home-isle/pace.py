"""pace.py: Home Isle step 3b (stage A): the standard path from the start to lighting the great altar and leaving, worked
out with the island's real places (read from the page) and the rules themselves (the page's own copy), by
tests/home-isle/pace_policy.js. Nothing is tuned: it reports what the data gives.
  python3 -I tests/home-isle/pace.py
Writes tests/home-isle/results-pace-step3c.json (stage B: with the six rites) and prints the pace table."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
POLICY = open(os.path.join(HERE, 'pace_policy.js')).read()
STOPS = r'''() => { const M = __M(), G = M.growth, W = M.world, sp = W.SPAWN, out = [];
  for (const a of M.marks.altars) { const r = G.riteOf(a); out.push({ kind: r ? 'rite' : 'shrine', rite: r, name: a.name.replace(/ Altar$/, ' shrine'), x: a.x, z: a.z, y: a.y }); }
  for (const p of G.places) out.push({ kind: 'landmark', name: p.name, x: p.x, z: p.z, y: p.above ? p.gy + (M.marks.msFoot || 0) - 20 : W.h(p.x, p.z) });
  for (const s of G.sites) if (s.kind === 'lesser') out.push({ kind: 'camp', name: 'camp altar ' + s.id.replace('home-lesser-', ''), id: s.id, x: s.x, z: s.z, y: s.y, waiting: s.waiting.map(f => f.id) });
  for (const f of G.finds) if (!f.site) out.push({ kind: 'find', name: f.name + ' (' + f.at + ')', id: f.id, gear: f.kind === 'gear', x: f.x, z: f.z, y: f.y });
  out.push({ kind: 'great', name: 'the great altar', x: G.great.x, z: G.great.z, y: G.great.y });
  const e = G.edge, k = (e.r + 4) / e.r; out.push({ kind: 'exit', name: 'out over the north-east edge', x: e.x * k, z: e.z * k, y: 0 });
  return { stops: out, start: { x: sp.x, z: sp.z, y: W.h(sp.x, sp.z) } }; }'''
with Isle('phone', (412, 915), extra='&fresh') as m:
    got = m.js(STOPS)
    m.js('(src) => { (0, eval)(src); }', POLICY)
    res = m.js('([stops, start]) => { const G = __M().growth; return pacePath(G.A, G.R, stops, start, { riteGives: G.riteGives() }); }', [got['stops'], got['start']])
    res['everything'] = m.js('([stops, start]) => { const G = __M().growth; return pacePath(G.A, G.R, stops, start, { everything: true, riteGives: G.riteGives() }); }', [got['stops'], got['start']])
    res['alt'] = {}
    for name, cen in (('briar bell', ['bell', 'orrery', 'votive']), ('glasswater', ['basin', 'orrery', 'votive'])):
        r = m.js('([stops, start, cen]) => { const G = __M().growth; return pacePath(G.A, G.R, stops, start, { riteGives: G.riteGives(), central: cen }); }', [got['stops'], got['start'], cen])
        res['alt'][name] = {'central': cen, 'greatAt': r.get('greatAt'), 'minutes': r['minutes'], 'metres': r['metres'], 'order': [x['name'] for x in r['rows'] if x['kind'] == 'rite']}
        print('central', name, res['alt'][name])
    res['secs'] = m.js('() => PACE_SECS')
    res['errors'] = m.errors + m.requests
res['counts'] = {k: sum(1 for s in got['stops'] if s['kind'] == k) for k in ('shrine', 'rite', 'landmark', 'camp', 'find')}
json.dump(res, open(os.path.join(HERE, 'results-pace-step3d.json'), 'w'), indent=1)
for r in res['rows']:
    print('%2d %5.1f min %3d XP L%d %-32s %s | altar: %s +%d candles%s' % (r['n'], r['minute'], r['xp'], r['level'], r['name'][:32], '; '.join(r['did']), ', '.join(r['altar']) or '-', r['candles'], ('  ** ' + r['set']['line']) if r['set'] else ''))
e = res['everything']
for r in e['rows']:
    print('E%2d %5.1f min %3d XP L%d %-32s %s | altar: %s +%d candles%s' % (r['n'], r['minute'], r['xp'], r['level'], r['name'][:32], '; '.join(r['did']), ', '.join(r['altar']) or '-', r['candles'], ('  ** ' + r['set']['line']) if r['set'] else ''))
print('EVERYTHING minutes', e['minutes'], 'metres', e['metres'], 'sets', e['sets'], 'great at', e.get('greatAt'))
print('minutes', res['minutes'], 'metres', res['metres'], 'sets', res['sets'], 'great at', res.get('greatAt'), 'not visited', res['left'], 'errors', res['errors'][:3])
