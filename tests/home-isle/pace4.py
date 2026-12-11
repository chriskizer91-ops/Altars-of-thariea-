"""pace4.py: Home Isle step 4, part 5: the pace model again, now with the animals, the random staged fights and the
Blight Wraith in (tests/home-isle/pace_policy.js, with the island's real places, animals and rules read from the page).
  - the shortest path: the standard player (pace_policy.js) goes to the great altar as soon as the bar stops at level 3
    and the central rites and the wraith are done; she calms the cursed animals she meets (those within 25 m of her way)
  - everything: every place, every cursed animal, then the great altar
  - the random fights: the page's own rule (fights.json encounter), as an expected count along her way
Run for the bars as they stand and for candidate bars (tried in the page's own copy of the rules only), and prints the
table. Writes tests/home-isle/results-pace-step4.json.
  python3 -I tests/home-isle/pace4.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
POLICY = open(os.path.join(HERE, 'pace_policy.js')).read()
FIGHTS = json.load(open(os.path.join(REPO, 'game', 'home-isle', 'fights.json')))
STOPS = r'''(N) => { const M = __M(), G = M.growth, W = M.world, sp = W.SPAWN, out = [];
  for (const a of M.marks.altars) { const r = G.riteOf(a); out.push({ kind: r ? 'rite' : 'shrine', rite: r, name: a.name.replace(/ Altar$/, ' shrine'), x: a.x, z: a.z, y: a.y }); }
  for (const p of G.places) out.push({ kind: 'landmark', name: p.name, x: p.x, z: p.z, y: p.above ? p.gy + (M.marks.msFoot || 0) - 20 : W.h(p.x, p.z) });
  for (const s of G.sites) if (s.kind === 'lesser') out.push({ kind: 'camp', name: 'camp altar ' + s.id.replace('home-lesser-', ''), id: s.id, x: s.x, z: s.z, y: s.y, waiting: s.waiting.map(f => f.id) });
  for (const f of G.finds) if (!f.site) out.push({ kind: 'find', name: f.name + ' (' + f.at + ')', id: f.id, gear: f.kind === 'gear', x: f.x, z: f.z, y: f.y });
  for (const c of M.beasts().C.list) if (c.cursed) out.push({ kind: 'beast', name: c.name || c.sp, sp: c.sp, x: c.x ?? c.pos.x, z: c.z ?? c.pos.z, y: W.h(c.x ?? c.pos.x, c.z ?? c.pos.z) });
  const wr = M.fight().wraith; out.push({ kind: 'wraith', name: 'the Blight Wraith', x: wr.x, z: wr.z, y: W.h(wr.x, wr.z) });
  out.push({ kind: 'great', name: 'the great altar', x: G.great.x, z: G.great.z, y: G.great.y });
  const e = G.edge, k = (e.r + 4) / e.r; out.push({ kind: 'exit', name: 'out over the north-east edge', x: e.x * k, z: e.z * k, y: 0 });
  const zones = [{ x: sp.x, z: sp.z, r: N.start }];
  for (const s of G.sites) zones.push({ x: s.x, z: s.z, r: s.kind === 'great' ? N.greatAltar : N.campAltar });
  for (const a of M.marks.altars) zones.push({ x: a.x, z: a.z, r: N.shrine });
  zones.push({ x: wr.x, z: wr.z, r: N.wraith });
  return { stops: out, start: { x: sp.x, z: sp.z, y: W.h(sp.x, sp.z) }, zones, bars: G.R.D.levels.bars, beasts: M.beasts().C.list.filter(c => c.cursed).length, all: M.beasts().C.list.length }; }'''
E = FIGHTS['encounter']
packAvg = sum(n * p for n, p in E['packs'])
res = {'runs': {}}
CANDIDATES = [None, {'2': 60, '3': 120}, {'2': 100, '3': 200}, {'2': 120, '3': 240}, {'2': 140, '3': 280}, {'2': 160, '3': 320}]
RATES = [(E['perMetre'], E['calm'])] + [tuple(map(float, r.split(':'))) for r in os.environ.get('PACE_RATES', '').split(',') if r]      # (what-ifs: perMetre:calm)
with Isle('phone', (412, 915), extra='&fresh&creatures&fights') as m:
    NN = {k: E['notNear'][k] for k in ('start', 'campAltar', 'shrine', 'greatAltar')}; NN['wraith'] = FIGHTS['wraith']['rise'] + 20
    if os.environ.get('PACE_ZONES'): NN.update(json.loads(os.environ['PACE_ZONES']))
    res['zones'] = NN
    got = m.js(STOPS, NN)
    res['bars0'] = got['bars']; res['animals'] = {'cursed': got['beasts'], 'all': got['all']}
    fights = {'perMetre': E['perMetre'], 'calm': E['calm'], 'calm0': E['calm0'], 'packAvg': packAvg, 'notNear': [{'x': z['x'], 'z': z['z'], 'r': z['r']} for z in got['zones']]}
    m.js('(src) => { (0, eval)(src); }', POLICY)
    for (rate, calm) in RATES:
     fights['perMetre'] = rate; fights['calm'] = calm
     for bars in (CANDIDATES if rate == E['perMetre'] and calm == E['calm'] else [b for b in CANDIDATES if b] ):
         tag = ('as now %s' % json.dumps({k: v for k, v in got['bars'].items() if not k.startswith('_')}) if bars is None else json.dumps(bars)) + ' rate %g calm %d' % (rate, calm)
         if bars: m.js('(b) => { const L = __M().growth.R.D.levels; if (!window.__bars0) window.__bars0 = { ...L.bars }; Object.assign(L.bars, b); }', bars)
         run = {}
         for kind, ev in (('shortest', False), ('everything', True)):
             r = m.js('([stops, start, ev, F4]) => { const G = __M().growth; return pacePath(G.A, G.R, stops, start, { everything: ev, riteGives: G.riteGives(), meet: 25, fights: F4 }); }', [got['stops'], got['start'], ev, fights])
             run[kind] = {k: r.get(k) for k in ('minutes', 'metres', 'fights', 'snarls', 'calmed', 'xp', 'level', 'l2At', 'l3At', 'l3Share', 'greatAt', 'sets', 'left')}
             run[kind]['rows'] = r['rows']
         res['runs'][tag] = run
         s, e = run['shortest'], run['everything']
         print('%-34s shortest %5.1f min (L2 at %s, L3 at %s = after %s of the places; %d fights, %d calmed, great at %s)  everything %5.1f min (L3 at %s; %d fights, %d calmed)' % (
             tag, s['minutes'], s['l2At'], s['l3At'], s['l3Share'], s['fights'], s['calmed'], (s['greatAt'] or {}).get('minute'), e['minutes'], e['l3At'], e['fights'], e['calmed']), flush=True)
    m.js('() => { if (window.__bars0) Object.assign(__M().growth.R.D.levels.bars, window.__bars0); }')
    res['secs'] = m.js('() => PACE_SECS')
    # (Dec 11: what the virtual play testers' kits are made from: the island's stops and what each rite gives)
    res['forKits'] = {'stops': got['stops'], 'start': got['start'], 'riteGives': m.js('() => __M().growth.riteGives()'), 'fights': fights}
    res['errors'] = [x for x in m.errors if 'accounts.google' not in x] + m.requests
json.dump(res, open(os.path.join(HERE, 'results-pace-step4.json'), 'w'), indent=1)
print('errors', res['errors'][:3])
