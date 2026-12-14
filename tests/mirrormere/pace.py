"""pace.py: Mirrormere step 3 stage A: how long level 5 takes, by Home Isle's pace model's way (tests/home-isle/
pace_policy.js: a player who goes to the nearest thing not yet done, runs at the page's 7 m/s, never stops to read or look;
the same seconds for each thing done: raise a camp altar 3 s, take a find 2 s, set the altar 9 s and 15 s for each piece
changed; light the great altar 12 s). Mirrormere's real stops are read from the page (every camp altar, place and find
above the water) and each leg's time is worked out on the land itself: 2 m at a time, 7 m/s on land, 4.2 m/s swimming
(the page's swimming speed, six-tenths), climbing at the same 7 m/s. Run for the bar as it stands and for others, from the
arriving state (436 XP), to see when level 5 comes and how much of the land is done by then.
  python3 -I tests/mirrormere/pace.py      writes tests/mirrormere/results-pace-3a.json"""
import json, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
LV = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_levels.json')))
ARR = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_arrive.json')))
SECS = {'raise': 3, 'take': 2, 'set': 9, 'perPiece': 15, 'great': 12, 'run': 7, 'swim': 4.2}
with Mere('phone', (412, 915), extra='&fresh') as m:
    r = m.js('''(K) => { const M = __M(), G = M.growth, W = M.world, w = G.where(), s = W.SPAWN, R = G.R.D.xp;
      const stops = [...w.camps.map(c => ({ kind: 'camp', name: c.id, x: c.x, z: c.z, xp: R.lightAltar, secs: K.raise })), ...w.places.filter(p => !p.under).map(p => ({ kind: 'place', name: p.name, x: p.x, z: p.z, xp: R.findPlace, secs: 0 })),
        ...w.finds.filter(f => !f.site && !f.under).map(f => ({ kind: 'find', name: f.name, x: f.x, z: f.z, xp: 0, secs: K.take }))];
      const cost = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 2)); let t = 0, prev = Math.max(W.h(a.x, a.z), W.wlAt(a.x, a.z) - 0.9), sw = 0;
        for (let k = 1; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, h = W.h(x, z), wl = W.wlAt(x, z), y = Math.max(h, wl - 0.9), swim = h < wl - 0.9;
          t += (L / n) / (swim ? K.swim : K.run) + Math.max(0, y - prev) / K.run; if (swim) sw += L / n; prev = y; } return { t, L, sw }; };
      return { stops, mat: stops.map(a => stops.map(b => cost(a, b).t)), fromStart: stops.map(b => cost({ x: s.x, z: s.z }, b).t), toGreat: stops.map(a => cost(a, w.great).t), greatToEdge: cost(w.great, w.edge) }; }''', SECS)
    where = m.js('() => { const M = __M(), w = M.growth.where(); return { ...w, start: { x: M.world.SPAWN.x, z: M.world.SPAWN.z }, island: { x: M.marks.P.island.x, z: M.marks.P.island.z }, firstCamp: M.marks.camps.spots[0].first, P: { lodge: M.marks.P.lodge, jetties: M.marks.P.jetties, landing: M.marks.P.landing, stones: M.marks.P.stones } }; }')
    errors = m.errors[:5]
S = r['stops']; n = len(S)
def run(bar, everything=False):
    left = set(range(n)); t = 0; xp = ARR['summary']['xp']; top = 420 + bar; cur = None; rows = []; level5 = None
    while left:
        if not everything and xp >= top: break
        c, j = min(((r['fromStart'][j] if cur is None else r['mat'][cur][j]), j) for j in left)
        left.remove(j); t += c + S[j]['secs']
        if S[j]['kind'] == 'camp' and cur is None: t += SECS['set'] + SECS['perPiece']      # the first camp altar: the Pearls set (one piece changed)
        xp = min(top, xp + S[j]['xp']); cur = j; rows.append({'minute': round(t / 60, 1), 'xp': xp, 'stop': S[j]['name'], 'kind': S[j]['kind']})
        if level5 is None and xp >= top: level5 = rows[-1]; t += SECS['set'] + SECS['perPiece']; rows[-1]['did'] = 'LEVEL 5; set there (one more piece)'
    great_min = round((t + r['toGreat'][cur] + SECS['great']) / 60, 1)
    end_min = round((t + r['toGreat'][cur] + SECS['great'] + r['greatToEdge']['t']) / 60, 1)
    xp_stops = [q for q in S if q['xp'] > 0]
    return {'bar': bar, 'level5': level5, 'stopsDone': len(rows), 'xpStopsDone': sum(1 for q in rows if q['kind'] != 'find'), 'xpStops': len(xp_stops), 'greatLitMinute': great_min, 'endMinute': end_min, 'rows': rows}
res = {'where': where, 'secs': SECS, 'arrivingXp': ARR['summary']['xp'], 'barNow': LV['bars']['5'], 'stops': S, 'stageAxp': sum(q['xp'] for q in S), 'runs': {}, 'errors': errors}
for bar in sorted({140, 160, 180, 200, 220, 240, LV['bars']['5']}):
    if bar <= res['stageAxp']: res['runs'][str(bar)] = run(bar)
res['everything'] = run(10 ** 6, True)
for k, v in res['runs'].items():
    print('bar %4s: level 5 at minute %s after %s (%d of %d XP stops), great altar lit at minute %s, out at minute %s' % (k, v['level5']['minute'], v['level5']['stop'], v['xpStopsDone'], v['xpStops'], v['greatLitMinute'], v['endMinute']))
print('everything above the water: %d stops in %s minutes; stage A holds %d XP' % (len(res['everything']['rows']), res['everything']['rows'][-1]['minute'], res['stageAxp']))
json.dump(res, open(os.path.join(HERE, 'results-pace-3a.json'), 'w'), indent=1)
