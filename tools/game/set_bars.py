# set_bars.py: write the whole game's one bar table (tools/game/bars.json) into every land's levels file, for the
# numbered levels from 4 up to that land's barStop. Notes (keys starting with _) are kept. Run from the repo.
import json, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T = {k: v for k, v in json.load(open(os.path.join(R, 'tools/game/bars.json'))).items() if not k.startswith('_')}
FILES = ['mirrormere/mere_levels.json', 'bogmire/bog_levels.json', 'heartwood/hw_levels.json', 'northwood/north_levels.json', 'harvest/harvest_levels.json', 'stormwall/storm_levels.json', 'frostcrown/frost_levels.json', 'mesas/mesas_levels.json', 'glass/glass_levels.json', 'heartisle/heart_levels.json']
for f in FILES:
    p = os.path.join(R, 'game', f); d = json.load(open(p)); b = d.get('bars', {}); stop = d.get('barStop')
    old = {k: v for k, v in b.items() if not k.startswith('_')}
    first = min(int(k) for k in old) if old else 4
    new = {k: v for k, v in b.items() if k.startswith('_')}
    for L in range(first, stop + 1): new[str(L)] = T[str(L)]
    new['_game'] = 'Dec 15: levels ' + str(first) + ' to ' + str(stop) + ' set from the whole game\'s one table (tools/game/bars.json).'
    changed = {k: (old.get(k), new[k]) for k in new if not k.startswith('_') and old.get(k) != new[k]}
    d['bars'] = dict(sorted(new.items(), key=lambda kv: (kv[0].startswith('_'), int(kv[0]) if kv[0].isdigit() else 0)))
    json.dump(d, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
    print(f, 'changed', changed)
