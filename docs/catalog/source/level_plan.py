"""Second pass of the catalog (Dec 8, 2026): spread the kept gear and spells across 20 levels and 11 lands.
Every line here is Claude's proposal, made by the rules Christopher chose; nothing is decided until he says so.
Run from docs/catalog:  python3 source/level_plan.py   (reads the CSVs here, writes 10-, 11-, 12-, 13- CSVs)."""
import csv, re
from collections import defaultdict, Counter
def L(p): return list(csv.DictReader(open(p, newline='')))
def W(p, head, rows):
    with open(p, 'w', newline='') as f:
        w = csv.writer(f, lineterminator='\r\n'); w.writerow(head); w.writerows(rows)

# the lands in the order of their rites; (first level, last level). Gates at 5, 10, 15, 20.
LANDS = [('Home Isle', 1, 3), ('Mirrormere', 4, 5), ('Bogmire Fen', 6, 7), ('Heartwood', 8, 9), ('Northwood', 10, 10),
         ('Harvest Downs', 11, 12), ('Stormwall', 13, 14), ('Frostcrown', 15, 15), ('Red Mesas', 16, 17), ('Glass Desert', 18, 19), ('Heartisle', 20, 20)]
LAND_OF = {lv: n for n, a, b in LANDS for lv in range(a, b + 1)}
RITE = {'Home Isle': "Home Isle's six rites", 'Mirrormere': 'The Rite of the Still Mere', 'Bogmire Fen': 'The Rite of the Rush-Lights', 'Heartwood': 'The Rite of the Rings',
        'Northwood': "The Owl's Rite", 'Harvest Downs': 'The Rite of the Last Sheaf', 'Stormwall': 'The Rite of the Lamp Room', 'Frostcrown': 'The Rite of the Frozen Rings',
        'Red Mesas': 'The Rite of Echoes', 'Glass Desert': 'The Rite of the Glass', 'Heartisle': 'The Rite of Ten Roots'}
GAP = 'NEEDS A PIECE: this land has no named altar piece of this group yet'
# spell -> (level, teacher). Teacher follows the group rule; a blade art stays on its blade; a few stay on a small wearable.
T = {
 # Home Isle 1-3 (Eleven Altars' built workshop pieces are used as Home Isle's)
 'Emberleaf': (1, 'Crystal cluster'), 'Gale Knot': (1, 'Moonstones'), 'Long Reach': (2, 'Briar crowns'), 'Lunar Mend': (1, 'Lilac blossom'),
 'Rootsnare': (2, 'Bowl of moonstones'), 'Thorn Waltz': (2, 'Briar Sickle (blade)'), 'Hearthheart': (2, 'Galaxy pot'), "Moon's Tithe": (2, 'Brass crescents'), 'Bramble Cradle': (2, 'Leather Bracers (worn)'),
 'Tidewhisper': (3, 'Galaxy jar'), 'Waken the Blade': (3, 'Little crescent knives'), 'Last Laugh': (3, 'Splintered shards'), 'Evergreen': (3, 'Potion bottle'), 'Eager Hands': (3, 'Silver Thimble (worn)'),
 # Mirrormere 4-5
 'Crescent Cut': (4, 'Heron-Bill Knife (blade)'), 'Undertow': (4, 'Pearls'), 'Crescent Blades': (4, 'Pearls'), 'Stillwater': (4, 'Reed Necklace (worn)'),
 'Lamp-Keeper': (5, 'Lily-pad jar'), 'Tide Ward': (5, 'Heron skull'), 'Silverleaf Salve': (5, 'Water lilies'),
 # Bogmire Fen 6-7
 'Moth Feint': (6, 'Bog Oak Knife (blade)'), 'Steady Hands': (6, 'Eel-Skin Cord (worn)'), 'Foxfire Lure': (6, GAP),
 'Root Ward': (7, 'Toad skull'), 'Featherweight': (7, GAP), 'Thornwake': (7, 'Thornwood Staff (blade)'), 'Attack Taunt': (7, "Bellmaker's Sickle (blade)"), 'Heal Taunt': (7, "Bellmaker's Sickle (blade)"),
 # Heartwood 8-9
 'Bramblewhip': (8, GAP), 'Shepherd': (8, 'Oakleaf Ring (worn)'),
 'Oakheart': (9, 'Acorn Knife (blade)'), 'Bellringer': (9, 'Bell Bangle (worn)'), 'Rootbound Return': (9, 'Acorns and oak leaves'),
 # Northwood 10 (gate)
 'Reaping Arc': (10, "Wolf's-Tooth Scythe (blade)"), 'Hush': (10, 'Amber with a spark inside'), 'Kindred': (10, 'Antler Bangle (worn)'), 'Long Prayer': (10, GAP), 'Thread-Sight': (10, GAP), 'Hollow Ward': (10, 'Antler'),
 'Elderwood Guardian': (10, 'Elderwood Stag Spirit Bell (key item, the gate 2 reward)'),
 # Harvest Downs 11-12
 'Poppy Sleep': (11, GAP), 'Harvest Moon': (11, 'A star of plaited straw'), "Jester's Luck": (11, GAP),
 'Gale Ward': (12, GAP), 'Second Wind': (12, 'Moth Brooch (worn)'), 'Moonflower Garden': (12, 'Poppies and cornflowers'), 'Moonsteel': (12, 'Moonpetal Staff (blade)'),
 # Stormwall 13-14
 'Spindrift': (13, 'Sea-Glass Knife (blade)'), 'Squall': (13, GAP), 'Skylark': (13, 'Gull-Wing Necklace (worn)'),
 'Cling': (14, 'Ram skull'), 'Lantern Heart': (14, 'Sea thrift'), 'Moonlight': (14, 'A star of sea glass'),
 # Frostcrown 15 (gate)
 'Rimebite': (15, 'Rime crystals'), 'Toll': (15, 'Hoarfrost Bell (worn)'), 'Hearth-Warmth': (15, GAP), 'Echo': (15, 'White heather'), 'Ember Ward': (15, 'Ox skull with frost'),
 'Envoi': (15, 'Letter Wyrm Spirit Bell (key item, the gate 3 reward)'),
 # Red Mesas 16-17
 'Brass Flare': (16, 'Turquoise'), 'Hollowmark': (16, 'Turquoise'), 'Bright Tithe': (16, GAP),
 "Fate's Thread": (17, 'Cattle skull'), 'Moon Ward': (17, 'Cattle skull'),
 # Glass Desert 18-19
 'Shardstep': (18, 'Glass Knife (blade)'), 'Glasswind': (18, 'Sun-glass'), 'Starwise': (18, 'Astrolabe Bangle (worn)'),
 'Heat-Shimmer': (19, GAP), 'Quickening': (19, 'An astrolabe'),
 # Heartisle 20 (the last gate)
 'Heartfire Cut': (20, 'First Crescent (blade)'), 'Final Bow': (20, 'Hollow Scythe (blade)'), 'Unseen': (20, GAP), "Watcher's Grace": (20, GAP), 'Tenfold': (20, GAP), 'Half-Hour': (20, 'A ten-pointed gold star'),
}
# gear -> level it is found (its land; stronger pieces later in the land; woven pieces once both parts can be had)
G = {'Crescent Herb Knife': 1, 'Moon Sickle': 1, 'Rabbit\'s Tooth': 1, 'Ember Bangle': 2, 'Bone Bangle': 2, 'Moon Locket': 2, 'Leather Bracers': 2, 'Briar Sickle': 2, 'Moonsilver Knife': 3,
     'Silver Thimble': 3, 'Cinder Crescent': 3, 'Ossuary Scythe': 3, 'Heron-Bill Knife': 4, 'Reed Hat': 4, 'Pearl-Shell Bangle': 5, 'Tide Crescent': 5,
     'Bog Oak Knife': 6, 'Eel-Skin Cord': 6, 'Thornwood Staff': 7, "Bellmaker's Sickle": 7, 'Acorn Knife': 8, 'Oakleaf Robe': 8, 'Bell Bangle': 9, 'Sapwood Staff': 9, 'Chiming Bracers': 9,
     "Wolf's-Tooth Scythe": 10, 'Antler Bangle': 10, 'Antler Scythe': 10, "Reaper's Scythe": 11, 'Moth Brooch': 12, 'Moonpetal Staff': 12, 'Sea-Glass Knife': 13, 'Gull-Wing Hat': 13,
     'Frost Scythe': 15, 'Hoarfrost Bell': 15, 'Sun-Bronze Knife': 16, 'Glass Knife': 18, 'Astrolabe Bangle': 18, 'Noon Crescent': 19, 'First Crescent': 20, 'Hollow Scythe': 20}
NEWNAME = {'Reed Hat': 'Reed Necklace', 'Gull-Wing Hat': 'Gull-Wing Necklace', 'Oakleaf Robe': 'Oakleaf Ring'}

gear = L('1-gear.csv'); spells = L('3-spells.csv'); altar = L('2-altar-items.csv')
kept_gear = [r for r in gear if r['Verdict (suggested)'].startswith('Keep')]
live = [r for r in spells if r['Verdict (suggested)'].split(',')[0] in ('Keep', 'Later') or r['Verdict (suggested)'].startswith('Open')]
assert not [r['Name'] for r in kept_gear if r['Name'] not in G], [r['Name'] for r in kept_gear if r['Name'] not in G]
def flames(r):
    m = re.search(r'Passive \((\d+) flame', r['Kind']); return int(m.group(1)) if m else 0
def xp(r, lv):   # what Eleven Altars already set stays; the rest follow one simple line
    return r['XP to learn'] or f"{30 + 10 * lv} (suggested)"

rows = []; always = []
for r in live:
    n = r['Name']
    if n in T: lv, t = T[n]
    elif 'Always known' in r['Teacher in the new game'] or r['Always known'].startswith('yes'): always.append(n); lv, t = 0, 'Always known'
    else: raise SystemExit('unplaced: ' + n)
    rows.append((lv, n, r['Who'], r['Kind'], r['Element'], LAND_OF.get(lv, 'from the start'), t, '' if lv == 0 else xp(r, lv), flames(r) or '',
                 'yes' if r['In Coven (animated on the detailed witch)'] else '', 'yes' if r['In Eleven Altars'] else '',
                 'Open question: do Kore\'s taunts stay?' if 'Taunt' in n else ('Coven keeps this name; Kore\'s blade art from the Reaper\'s Scythe needs a new one' if n == 'Harvest Moon' else '')))
rows.sort(key=lambda x: (x[0], x[1]))
W('11-what-teaches-what.csv', ['Level', 'Spell or ability', 'Who', 'Kind', 'Element', 'Land', 'Taught by (proposal)', 'XP to learn', 'Flames it costs', 'Animated in Coven', 'Rules built in Eleven Altars', 'Notes'],
  [('from the start' if r[0] == 0 else r[0],) + r[1:] for r in rows])

teach_of = defaultdict(list)
for lv, n, *_rest in rows: teach_of[_rest[4].replace(' (blade)', '').replace(' (worn)', '')].append(n)
grows = []
for r in sorted(kept_gear, key=lambda r: (G[r['Name']], r['Name'])):
    n = r['Name']; nn = NEWNAME.get(n, n); t = teach_of.get(nn, [])
    woven = any(w['Makes'] == n for w in L('6-weaving.csv') if w['Verdict (suggested)'] == 'Keep')
    note = []
    if not t: note.append('Teaches nothing under the group rule (strength only)')
    if woven: note.append('Woven from two pieces')
    if r['Verdict (suggested)'] != 'Keep': note.append(r['Verdict (suggested)'].replace('Keep, ', ''))
    grows.append((G[n], nn, r['Kind in the new game'], r['For'], LAND_OF[G[n]], ', '.join(t), r['Strength while worn'], '; '.join(note)))
W('12-gear-by-level.csv', ['Level', 'Gear', 'Kind', 'For', 'Land', 'Teaches (proposal)', 'Strength while worn', 'Notes'], grows)

# Dec 9, 2026: candles stand beside the pieces and each level requires as many candles as its number (Christopher: "each level
# requires a candle. So level 1, you have 1 candle. Level 2, you have 2 single candles. Level 3, you have 3 single candles. Level 4,
# you get a cluster of 3 candles or a cluster of 2 candles. And then level 20 is 20 candles"). What a candle gives is still open
# ("I don't know what the candles will count as"); 1 flame a candle is the coordinator's proposal.
plan = []; cum_fl = 0; cum_candles = 0; START_FLAMES = 4
for lv in range(1, 21):
    land = LAND_OF[lv]; here = [r for r in rows if r[0] == lv]; cum_fl += sum(r[8] or 0 for r in here)
    a, b = [(x, y) for n, x, y in LANDS if n == land][0]
    gate = {5: 'Gate 1: two sub-bosses, then a boss', 10: 'Gate 2: two sub-bosses, then a boss', 15: 'Gate 3: two sub-bosses, then a boss', 20: 'The last gate: easy, medium, hard or crazy, then the final fight'}.get(lv, '')
    slots = lv + 2; cum_candles += lv
    how = f"{lv} single" + ('' if lv == 1 else 's') if lv < 4 else f"{lv}, in clusters of 2 or 3"
    plan.append((lv, land, RITE[land] if lv == b else '', slots, ', '.join(g[1] for g in grows if g[0] == lv), ', '.join(f"{r[1]} ({r[2]})" for r in here), len(here),
                 how, cum_fl, START_FLAMES + cum_candles, f"a named altar piece of {land}", gate))
W('10-level-plan.csv', ['Level', 'Land', 'Rite that closes the land', 'Pieces the altar holds', 'Gear found', 'Spells and abilities to learn', 'How many', 'Candles the altar requires', 'Flames all passives so far would cost', 'Flames from every candle so far (proposal: 4 to start, 1 a candle)', 'The altar needs', 'Gate'], plan)

# the findings
gaps = [(r[0], r[5], r[1], next(s['Teacher in the new game'] for s in live if s['Name'] == r[1])) for r in rows if r[6] == GAP]
who = Counter(r[2] for r in rows); none = [g[1] for g in grows if not g[5]]
used = {t for ts in [r[6] for r in rows] for t in [ts]}
free = [f"{a['Name']} ({a['Land']})" for a in altar if a['Land'] and a['Group'].split()[0] not in ('Candles', 'Cloth,') and a['Name'] not in used]
per_lv = Counter(r[0] for r in rows if r[0])
F = [
 ('Named altar pieces still needed', f"{len(gaps)} spells belong to a land that has no named altar piece of the right group: " + '; '.join(f"{g[2]} (level {g[0]}, {g[1]}, needs {g[3].replace('Altar: ', '')})" for g in gaps) + '.',
  'Name and picture a piece for each, or let a piece from an earlier land teach it. Your call: the names are lore.'),
 ('Gear that teaches nothing', f"Under the group rule (element spells moved to crystals, passives to their groups), {len(none)} of the {len(grows)} kept pieces of gear teach nothing and are strength only: " + ', '.join(none) + '.',
  'This follows from "altar items teach most". Either that is fine (gear is for strength), or each piece also keeps one spell it taught in Eleven Altars. Three already do here, where their land had no altar piece for it: the Acorn Knife (Oakheart), the Antler Bangle (Kindred) and the Sea-Glass Knife (Spindrift). Your call.'),
 ('Crowded levels', 'Levels with the most to learn: ' + ', '.join(f"level {l} ({LAND_OF[l]}): {c}" for l, c in per_lv.most_common(4)) + '. The one-level lands (Northwood, Frostcrown, Heartisle) are the crowded ones.',
  'Could give Northwood or Frostcrown a second level by taking one from a two-level land, or move a few pieces earlier.'),
 ('Learned too late to use', f"{per_lv[20]} things are learned at level 20, when the game is nearly over: " + ', '.join(r[1] for r in rows if r[0] == 20) + '.',
  'Could move Heartisle\'s passives to levels 18 and 19 and keep only the two blade arts for the end.'),
 ('Io and Kore', f"Io can learn or knows {who['Io']} things of her own, Kore {who['Kore']}, and {who['both']} are open to both.",
  'Kore has far fewer of her own. Coven gave her 5 moves against Io\'s 14. If that feels thin, some shared passives or new Kore spells could be hers alone.'),
 ('Kore\'s blades', 'Kore finds a new blade at levels ' + ', '.join(str(g[0]) for g in grows if g[3] == 'Kore' and g[2].startswith('Blade')) + '; Io at levels ' + ', '.join(str(g[0]) for g in grows if g[3] == 'Io' and g[2].startswith('Blade')) + '.',
  'Kore has nothing new between 15 and 20 (Red Mesas and the Glass Desert), where Io gets three.'),
 ('Flames', f"By level 20 all the passives together would cost {cum_fl} flames. Candles stand beside the pieces and each level requires as many as its number (your Dec 9 words: level 1 has 1 candle, level 3 has 3 singles, level 4 a cluster, level 20 has 20). At 1 flame a candle that is {START_FLAMES + cum_candles} flames by level 20, and 10 by level 3 against 35 to 38 of passives on Home Isle.",
  'What a candle gives is a proposal: you said you do not know yet what candles will count as. At 1 flame each the flames stay a little below what the passives cost at every level until the last few, so the player always chooses, and nearly everything can be lit only at the very end. Clusters of 2 and 3: Eleven Altars builds its candles one at a time in several heights (plus a tall drip candle with a small one beside it, and a group of five), so a cluster can be made today by standing singles together. Candle looks of your own design wait on your pictures.'),
 ('A level needs its land', "A level's altar needs a named altar piece of its own land standing on it (your yes on Dec 9). So Home Isle stops at level 3 however much XP is earned; level 4 waits for Mirrormere.",
  'XP earned past that still teaches what stands on the altars and is worn. Every land needs at least one named piece for each of its levels: see the first row.'),
 ('Altar pieces with nothing to teach yet', f"{len(free)} named pieces teach nothing in this plan: " + ', '.join(free) + '.',
  'They still give their group\'s strength. Some could take a spell from a crowded level.'),
 ('Always known', f"{len(always)} things are known from the start: " + ', '.join(always) + '.', 'As you decided for the costume skills; the rest were already "always known" in Eleven Altars.'),
 ('Crystal is money too', 'You said money crystal is the same crystal that sits on the altar (the orange amber one). In this plan crystals teach the element spells.',
  'So spending crystal at a shop and placing it on an altar pull against each other. Prices should be set with that in mind once the shops exist.'),
]
W('13-balance-notes.csv', ['What', 'What the plan shows', 'What could be done (proposal)'], F)
print(len(rows), 'spells placed;', len(grows), 'gear;', len(gaps), 'gaps;', len(none), 'blades teach nothing;', who, '; per level', dict(sorted(per_lv.items())), '; flames', cum_fl, '; free', len(free), '; always', len(always))
