# (Dec 21, 2026) Who teaches what now that there are thirteen spells that grow (game/shared/rules/spells.json). Run once
# from the repo's top folder; it writes the pieces' 'teaches' and the gear's 'abilities' in the tables, and takes the
# spells and helpers that left out of the lands' own tables. Running it again changes nothing.
import json, re
R = 'game/shared/rules/'
LANDS = ['mirrormere/mere', 'bogmire/bog', 'heartwood/hw', 'northwood/north', 'harvest/harvest', 'stormwall/storm', 'frostcrown/frost', 'mesas/mesas', 'glass/glass', 'heartisle/heart']
ITEMS = dict(lilacBlossom='lunarMend2', potionBottle='evergreen', splinteredShards='lastLaugh', basketOfYarn='threadbridge',
    pearls='crescentBlades2', toadSkull='foxfireLure', acornsOakLeaves='lunarMend3', strawStar='harvestMoon', poppiesCornflowers='lunarMend4', flintBlades='jestersLuck',
    conch='galeKnot2', seaGlassStar='brambleCradle3', rimeCrystals='curtainCall', whiteHeather='echo', turquoise='crescentBlades3', cattleSkull='hollowmark',
    sunGlass='galeKnot3', tenPointedStar='jestSparks3', tenWickCandle='lunaraFullPrayer')
GEAR = dict(leatherBracers='brambleCradle2', briarSickle='thornWaltz', silverThimble='eagerHands', heronBillKnife='crescentCut', thornwoodStaff='thornwake2', bellmakersSickle='mirage2',
    bellBangle='jestSparks2', acornKnife='oakheart', antlerBangle='thornwake3', wolfToothScythe='reapingArc', mothBrooch='secondWind', gullWingNecklace='skylark', hoarfrostBell='envoi',
    glassKnife='shardstep', noonCrescent='shardstep', firstCrescent='heartfireCut', hollowScythe='finalBow')
seen = set()
def put(d, sec, key, want):
    for k, v in d.get(sec, {}).items():
        if not isinstance(v, dict): continue
        if k in want: v[key] = [want[k]]; seen.add(k)
        elif v.get(key): v[key] = []
def write(f, d):
    s = open(f).read(); m = re.search(r'\n( +)"', s); json.dump(d, open(f, 'w'), indent=len(m.group(1)) if m else 1, ensure_ascii=False); open(f, 'a').write('\n')
d = json.load(open(R + 'items.json')); put({'items': d}, 'items', 'teaches', ITEMS); write(R + 'items.json', d)
d = json.load(open(R + 'gear.json')); put({'gear': d}, 'gear', 'abilities', GEAR); write(R + 'gear.json', d)
for l in LANDS:
    f = 'game/%s_tables.json' % l; d = json.load(open(f)); put(d, 'items', 'teaches', ITEMS); put(d, 'gear', 'abilities', GEAR)
    d['abilities'] = {k: v for k, v in d['abilities'].items() if not isinstance(v, dict) or v.get('kind') == 'field'}
    write(f, d)
f = R + 'witches.json'; d = json.load(open(f))
d['io']['knows'] = ['crescentBlades', 'thornwake', 'lunarMend', 'brambleCradle', 'lunara', 'harvestCrescent', 'greenHands', 'hushWard']
d['kore']['knows'] = ['jestSparks', 'galeKnot', 'mirage', 'sealedFate', 'gildedRebuke', 'hushWard']
d['io']['witching']['change'] = {}; d['kore']['witching']['change'] = {}      # (the full prayer and Curtain Call are learned now)
json.dump(d, open(f, 'w'), indent=2, ensure_ascii=False); open(f, 'a').write('\n')
miss = (set(ITEMS) | set(GEAR)) - seen; print('not found:', miss or 'none')
