# Builds the Altars of Thariea item catalog (first draft, Dec 7 2026) from the four sources Christopher named.
# Reads only. Usage: python3 -I build.py EA_REPO COF_REPO OUT_DIR
import sys, json, csv, re, os

EA, COF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
D = EA + '/game/src/rules/data/'
gear = {k: v for k, v in json.load(open(D + 'gear.json')).items() if k != '_about'}
abil = {k: v for k, v in json.load(open(D + 'abilities.json')).items() if k != '_about'}
recipes = {k: v for k, v in json.load(open(D + 'recipes.json')).items() if k != '_about'}
pieces = {k: v for k, v in json.load(open(D + 'altar-pieces.json')).items() if k != '_about'}
lore = open(EA + '/docs/lore/4-things-to-find.md').read().split('\n')
gear_src = ''.join(open(os.path.join(dp, f), errors='ignore').read() for dp, _, fs in os.walk(EA + '/game/src/gear') for f in fs if f.endswith('.js'))
gear_src += ''.join(open(os.path.join(dp, f), errors='ignore').read() for dp, _, fs in os.walk(EA + '/game/src/blades') for f in fs if f.endswith('.js'))

def table_after(prefix):
    """Rows (lists of cells) of the first markdown table after the line starting with `prefix`."""
    i = next(n for n, l in enumerate(lore) if l.startswith(prefix))
    while not lore[i].startswith('|'): i += 1
    rows = []
    while i < len(lore) and lore[i].startswith('|'):
        cells = [c.strip() for c in lore[i].strip().strip('|').split('|')]
        if not set(''.join(cells)) <= set('-: '): rows.append(cells)
        i += 1
    return rows[1:]

ab_name = {v['name']: k for k, v in abil.items()}
gear_by_name = {v['name']: (k, v) for k, v in gear.items()}
def stat_text(v):
    out = []
    if v.get('attack'): out.append(f"attack {v['attack']}" + (f" ({v['element']})" if v.get('element') else ''))
    out += [f"{k} +{n}" for k, n in v.get('stats', {}).items()]
    out += [f"{k} {', '.join(e)}" for k, e in v.get('elements', {}).items()]
    if v.get('sleeping'): out.append(f"sleeping: {v['sleeping']['status']}")
    return '; '.join(out)

NEWKIND = {'blade': 'Blade', 'bangle': 'Bangle', 'charm': 'Charm', 'hat': 'Necklace', 'robe': 'Ring'}
COSTUME = {'Wide-Brim Hat', 'Mourning Veil', 'Crimson Robe', 'Motley'}
LANDS = ['Home Isle', 'Mirrormere', 'Bogmire', 'Heartwood', 'Northwood', 'Harvest Downs', 'Stormwall', 'Frostcrown', 'Red Mesas', 'Glass Desert', 'Heartisle']
def land_of(where):
    for L in LANDS:
        if L.lower() in where.lower(): return 'Bogmire Fen' if L == 'Bogmire' else L
    return ''

# ---------------- 1. Gear (wearables) ----------------
G = []
def add_gear(name, slot, who, teaches, where, src, land, woven=''):
    name = re.sub(r'\s*\((rules|new)(, woven)?\)', '', name).replace(' (trim)', '').strip()
    slot = slot.lower()
    k = gear_by_name.get(name)
    costume = name in COSTUME
    kind = 'Costume (fixed)' if costume else NEWKIND.get(slot, slot)
    note = ''
    if costume: note = 'Part of her costume, which no longer changes. What it teaches needs a new home.'
    elif slot == 'hat': note = 'Was a hat piece. You chose: becomes a charm or bangle. Suggested: a necklace. New name is your call.'
    elif slot == 'robe': note = 'Was a robe. You chose: becomes a charm or bangle. Suggested: a ring. New name is your call.'
    G.append({'Name': name, 'Kind in the new game (suggested)': kind, 'Kind in Eleven Altars': slot, 'For': who,
              'Teaches': teaches, 'Strength while worn': stat_text(k[1]) if k else '',
              'Bonus when laid on an altar': '; '.join(f'{a} +{b}' for a, b in k[1]['offering'].items()) if k else '',
              'Land': land, 'Where it is found': where, 'Woven from': woven, 'Source': src,
              'Rules built and tested': 'yes' if k else 'no', '3D model in Eleven Altars': 'yes' if k and (k[0] in gear_src or name in gear_src) else ('no' if k else ''),
              'Picture': '', 'What it says': k[1]['text'] if k else '', 'Notes': note})

for r in table_after('### Home Isle'):
    woven = r[4] if '(rules, woven)' in r[0] else ''
    add_gear(r[0], r[1], r[2], r[3], '' if woven else r[4], "Eleven Altars (built)" if '(rules' in r[0] else "Eleven Altars (planned)", 'Home Isle', woven)
for r in table_after('### The ten regions'):
    built = re.sub(r' \(trim\)', '', r[0]) in gear_by_name
    add_gear(r[0], r[1], r[2], r[3], r[4], "Eleven Altars (built)" if built else "Eleven Altars (planned)", land_of(r[4]))
have = {g['Name'] for g in G}
for rid, r in recipes.items():       # woven pieces that exist in the rules but have no row yet
    k, v = r['makes'], gear[r['makes']]
    if v['name'] not in have:
        a, b = gear[r['a']], gear[r['b']]
        who = 'Kore' if 'cythe' in v['name'] or 'ickle' in v['name'] else 'Io'
        add_gear(v['name'], v['slot'], who, ', '.join(abil[x]['name'] for x in v['abilities']), '', 'Eleven Altars (built)', '', f"{a['name']} + {b['name']}")
for nm, slot, who, teaches, woven in [('Marsh Crown', 'hat', 'Io', 'Stillwater, Featherweight', 'Reed Hat + Rush Hat'),
                                      ('Squall Mantle', 'robe', 'both', 'Squall, Gale Ward', 'Storm Cloak + Harvest Robe')]:
    add_gear(nm, slot, who, teaches, '', 'Eleven Altars (planned)', '', woven)
assert all(v['name'] in {g['Name'] for g in G} for v in gear.values()), 'a built piece is missing'

# Cast of Five pictures: name, old slot, hero, teaches, where, kind for the new game, note
COF_GEAR = [
 ('Herb Boline', 'weapon', 'Io', 'Mend, Soothe', 'Start', 'Blade', ''),
 ('Thornwood Staff', 'weapon', 'Io', 'Cleanse, Regrow', 'Shop, first town', 'Blade?', 'A staff. In Eleven Altars Io carries knives. Your call whether staffs come in.'),
 ('Moonpetal Staff', 'weapon', 'Io', 'Mend All, Return', 'Freeing a great beast', 'Blade?', 'A staff. Same question.'),
 ('Rusted Sickle', 'weapon', 'Kore', 'Heckle, Bell Toll', 'Start', 'Blade', ''),
 ("Bellmaker's Sickle", 'weapon', 'Kore', 'Pratfall, Doom Rattle', 'Shop, second town', 'Blade', ''),
 ('Last Act', 'weapon', 'Kore', 'Grim Jest, Stand Fast', 'Story, late', 'Blade', 'A scythe.'),
 ('Wide-Brim Hat', 'head', 'Io', 'Moonwater', '', 'Costume (fixed)', 'Same piece as Eleven Altars\' Wide-Brim Hat. This row is the picture.'),
 ('Belled Cap', 'head', 'Kore', 'Thick Skin', '', 'Costume (fixed)', 'Her cap is part of her costume.'),
 ('Herbal Robe', 'body', 'Io', 'Gentle Hands', '', 'Costume (fixed)', 'Her robe is part of her costume.'),
 ('Motley Robe', 'body', 'Kore', 'Stand Fast', '', 'Costume (fixed)', 'Her motley is part of her costume.'),
 ('Bell Bangle', 'arm', 'Kore', 'Clear Head', '', 'Bangle', ''),
 ('Leather Bracers', 'arm', 'all', 'Guard Up', '', 'Bangle', ''),
 ('Moth Brooch', 'charm', 'Io', 'Second Wind', '', 'Charm', 'Second Wind is also in Eleven Altars\' plans (Wheat-Plait Bangle).'),
 ('Silver Thimble', 'charm', 'all', 'Lore Plus', '', 'Charm', 'Lore Plus is the same idea as Eleven Altars\' Eager Hands.'),
 ('Sapwood Staff', 'weapon (rewoven)', 'Io', 'Regrow, Bloom', 'Herb Boline + Thornwood Staff', 'Blade?', 'A staff.'),
 ("Jester's Hood", 'head (rewoven)', 'Kore', 'Applause Up, Clear Head', "Traveler's Hood + Belled Cap", 'Costume (fixed)?', 'A hood: would change her costume.'),
 ('Chiming Bracers', 'arm (rewoven)', 'all', 'Guard Up, Ring True', 'Leather Bracers + Bell Bangle', 'Bangle', ''),
 ('Harlequin Patchwork', 'body (rewoven)', 'Kore', 'Lucky Stitch, Stand Fast, Second Wind', 'Patchwork Dress + Motley Robe', 'Costume (fixed)?', 'A robe: would change her costume.'),
]
COF_OTHER = [("Wayfinder's Shortsword", 'Pip'), ('Compass Blade', 'Pip'), ('Meridian', 'Pip'), ("Tailor's Shears", 'Europa'), ('Silver Needle', 'Europa'), ("Fate's Spindle", 'Europa'),
             ("Hunter's Bow", 'Callisto'), ('Twin Knives', 'Callisto'), ('Moonstring Bow', 'Callisto'), ("Traveler's Hood", 'Pip, Europa, Callisto'), ('Leather Jerkin', 'Pip, Callisto'),
             ('Patchwork Dress', 'Europa'), ('Brass Compass', 'Pip'), ('Hawk Feather', 'Callisto'), ('Hawkstring', 'Callisto'), ('Crescent Compass', 'Pip')]
def cof_pic(name):
    f = name.replace("'", '').replace(' ', '-') + '.png'
    for sub in ['weapons', 'wearable-gear', 'reweaving', 'consumables', 'key-items']:
        if os.path.exists(f'{COF}/assets/2d/{sub}/{f}'): return f'assets/2d/{sub}/{f}'
    return ''
for nm, slot, who, teaches, where, kind, note in COF_GEAR:
    woven = where if 'rewoven' in slot else ''
    G.append({'Name': nm, 'Kind in the new game (suggested)': kind, 'Kind in Eleven Altars': '', 'For': who, 'Teaches': teaches, 'Strength while worn': '',
              'Bonus when laid on an altar': '', 'Land': '', 'Where it is found': '' if woven else where, 'Woven from': woven, 'Source': 'Cast of Five (picture)',
              'Rules built and tested': 'no', '3D model in Eleven Altars': '', 'Picture': cof_pic(nm), 'What it says': '', 'Notes': note})
for nm, who in COF_OTHER:
    G.append({'Name': nm, 'Kind in the new game (suggested)': 'Not in this game', 'Kind in Eleven Altars': '', 'For': who, 'Teaches': '', 'Strength while worn': '',
              'Bonus when laid on an altar': '', 'Land': '', 'Where it is found': '', 'Woven from': '', 'Source': 'Cast of Five (picture)',
              'Rules built and tested': 'no', '3D model in Eleven Altars': '', 'Picture': cof_pic(nm), 'What it says': '',
              'Notes': f"Made for {who}. Only Io and Kore are playable, so it is listed and set aside."})

# ---------------- 2. Altar items ----------------
A = []
GROUP_GIVES = {}
for k, v in pieces.items(): GROUP_GIVES.setdefault(v['group'], []).append(f"{v['name']}: " + ', '.join(f'{a} +{b}' for a, b in v['gives'].items()))
TEACH = {'Candles': 'Nothing. Candles are the flames that switch passives on.', 'Jars and vessels': 'Passives about her light (health)',
         'Blades and thorns': 'Passives about her blade', 'Crystals': 'Element spells', 'Skulls and bones': 'Wards and other guarding passives',
         'Moon and star charms': 'Great rituals and Witching Hour passives', 'Herbs and flowers': 'Heals and healing passives'}
for r in table_after('| Kind (rules)'[:0] or '## Altar pieces, by kind'):
    group = r[0]
    growth = not group.lower().startswith('cloth')
    gname = group if growth else 'Cloth, books, bells, threads'
    gives = ' / '.join(GROUP_GIVES.get(next((g for g in GROUP_GIVES if g.lower() == group.lower()), ''), [])) if growth else 'Nothing (for looks)'
    def row(nm, land, built, src):
        A.append({'Name': nm[0].upper() + nm[1:], 'Group': gname, 'What the group gives': gives, 'Land': land, 'Built in Eleven Altars\' workshop': built,
                  'Source': src, 'Suggested: this group teaches': TEACH.get(gname, 'Nothing (for looks)'), 'Notes': ''})
    for nm in [x.strip() for x in r[2].split(',') if x.strip()]:
        row(nm.replace(' (stand-in)', ''), '', 'yes', 'Eleven Altars (built)')
        if '(stand-in)' in nm: A[-1]['Notes'] = 'A stand-in model.'
    for nm in [x.strip().rstrip('.') for x in re.split(r';|\. All from', r[3])[: len(r[3].split(';'))] if x.strip()]:
        m = re.match(r'^(.*?)\s*\(([^)]*)\)\s*$', nm)
        if m: nm2, where = m.group(1), m.group(2)
        else: nm2, where = nm, ''
        where = where.replace('home', 'Home Isle').replace('Harvest', 'Harvest Downs').replace('Harvest Downs Downs', 'Harvest Downs').replace('Bogmire', 'Bogmire Fen').replace("Chris's art", '').replace('the wayside altar art', '')
        row(nm2, where, 'no', 'Eleven Altars (planned look)')

# ---------------- 3. Spells and abilities ----------------
KIND = {'spell': 'Spell', 'heal': 'Heal', 'great': 'Great ritual', 'blade': 'Blade art', 'action': 'Action', 'passive': 'Passive'}
S = {}
def who_txt(learn):
    return 'both' if set(learn) == {'io', 'kore'} else ('Io' if 'io' in learn else 'Kore')
taught_by = {}
for g in G:
    for t in [x.strip() for x in g['Teaches'].split(',')]:
        if t and not t.startswith('nothing') and '(' not in t and ')' not in t: taught_by.setdefault(t, []).append(g['Name'])
INNATE_WHO = {'starbolt': 'Io', 'moonwell': 'Io', 'lunara': 'Io', 'lunaraFullPrayer': 'Io', 'jestSparks': 'Kore', 'mirage': 'Kore', 'sealedFate': 'Kore', 'curtainCall': 'Kore'}
for k, v in abil.items():
    S[v['name']] = {'Name': v['name'], 'Who': INNATE_WHO.get(k) or who_txt(v['learn']), 'Kind': KIND[v['kind']] + (f" ({v['cost']} flames)" if v.get('cost') else ''),
                    'Element': v.get('element', ''), 'What it does': v['text'], 'In Coven (animated on the detailed witch)': '', 'In Eleven Altars': 'built',
                    'Always known': 'yes' if v.get('innate') else '', 'XP to learn': '' if v.get('innate') else ', '.join(f"{a.capitalize()} {b}" for a, b in v['learn'].items())}
for r in table_after('### New abilities'):
    nm = r[0]
    names = [f'{e} Ward' for e in ['Tide', 'Root', 'Gale', 'Ember', 'Hollow', 'Moon']] if nm.startswith('Tide / Root') else [nm]
    for n in names:
        if n in S: continue
        kind = r[1].replace('blade art', 'Blade art').replace('spell', 'Spell').replace('action', 'Action')
        m = re.match(r'passive \((\d+)( each)?\)', r[1])
        if m: kind = f'Passive ({m.group(1)} flames)'
        S[n] = {'Name': n, 'Who': r[3] if r[3] in ('Io', 'Kore') else 'both', 'Kind': kind, 'Element': r[2], 'What it does': (r[4] if len(names) == 1 else f'resists {n.split()[0]}'),
                'In Coven (animated on the detailed witch)': '', 'In Eleven Altars': 'planned', 'Always known': '', 'XP to learn': ''}
COVEN = [  # name, who, kind, element, what, joins (Eleven Altars name it is the same as), note
 ('Harvest Crescent', 'Io', 'Attack', '', "Her plain attack: the gold sickle's one wide cut.", '', ''),
 ('Flame Bolt', 'Io', 'Spell', 'fire', 'One bolt of fire at a foe.', '', 'Close to Emberleaf (Ember). Join them?'),
 ('Crescent Blades', 'Io', 'Spell', 'moon', 'Five moon blades at one foe.', '', ''),
 ('Nightbloom Briars', 'Io', 'Spell', '', 'Briars hold the foe (Bound).', '', 'Close to Rootsnare (Root). Join them?'),
 ('Lunar Mend', 'Io', 'Heal', '', 'Heals one witch.', '', ''),
 ('Waxing Light', 'Io', 'Heal', '', 'Heals both witches.', '', 'Close to Moonwell. Join them?'),
 ('Moonsteel', 'Io', 'Support', 'moon', "Kore's next blow lands with a moon edge.", '', ''),
 ('Harvest Moon', 'Io', 'Support', 'moon', "For Kore's next three moves every blow writes Fate on its foe.", '', "NAME CLASH: Eleven Altars plans a different Harvest Moon, a blade art for Kore. One needs a new name."),
 ('Thornwake', 'Io', 'Spell', '', 'Roots burst up round the foe and hold it.', '', ''),
 ('Silverleaf Salve', 'Io', 'Heal', '', 'A bigger heal for one, slower to cast.', '', ''),
 ('Moonflower Garden', 'Io', 'Heal', '', 'A bigger heal for both.', '', 'In the Dec 6 test the tall grass hid it.'),
 ('Rootbound Return', 'Io', 'Heal', '', 'A fallen witch gets up at 30%.', '', ''),
 ('Bramble Cradle', 'Io', 'Guard', '', 'Blows on her are halved and a third comes back as thorns.', '', ''),
 ('Elderwood Guardian', 'Io', 'Summon', 'moon', 'The stag of living wood charges and holds the foe. Once a fight.', '', 'Cast of Five has an Elderwood Stag Spirit Bell picture.'),
 ('Moonlight', 'Io', 'Trance', 'moon', "Her trance move: three moon blows; ends the trance.", '', "Eleven Altars' Witching Hour is the same idea as Coven's trance."),
 ('Lunara', 'Io', 'Summon', '', 'Lunara arrives for the party.', "Lunara's Answer", ''),
 ('Envoi', 'Io', 'Summon', '', 'Envoi the Letter Wyrm arrives.', '', "Envoi belongs to Coven's story. Your call whether the Letter Wyrm is in this world."),
 ('Gilded Rebuke', 'Kore', 'Attack', '', 'Her plain attack.', '', ''),
 ('Attack Taunt', 'Kore', 'Taunt', '', 'A blow, then she catches the next three blows aimed at the party.', '', "Eleven Altars: Kore 'draws foes onto herself' as a rule, not a move."),
 ('Heal Taunt', 'Kore', 'Taunt', '', 'Heals herself, then catches the next three blows.', '', ''),
 ('Sealed Fate', 'Kore', 'Fate', '', '', 'Sealed Fate', ''),
 ('Curtain Call', 'Kore', 'Fate', '', '', 'Curtain Call', ''),
]
for nm, who, kind, el, what, joins, note in COVEN:
    if joins:
        S[joins]['In Coven (animated on the detailed witch)'] = 'yes' + ('' if joins == nm else f' (as "{nm}")')
        S[joins]['_note'] = (note + ' ' if note else '') + 'In both games: joined into one row.'
    else:
        S[nm] = {'Name': nm, 'Who': who, 'Kind': kind, 'Element': el, 'What it does': what, 'In Coven (animated on the detailed witch)': 'yes', 'In Eleven Altars': '',
                 'Always known': '', 'XP to learn': '', '_note': note}
WARDS = {f'{e} Ward' for e in ['Tide', 'Root', 'Gale', 'Ember', 'Hollow', 'Moon']}
RULE = {'Jars and vessels': {'Evergreen', 'Second Wind', 'Lamp-Keeper', 'Hearth-Warmth', 'Featherweight'},
        'Blades and thorns': {'Waken the Blade', 'Long Reach', 'Last Laugh', 'Thread-Sight'},
        'Skulls and bones': WARDS | {"Watcher's Grace", 'Cling', 'Oakheart', 'Unquiet Tongue', 'Heat-Shimmer', "Jester's Luck", 'Unseen', "Fate's Thread"},
        'Moon and star charms': {"Moon's Tithe", 'Bright Tithe', 'Quickening', 'Half-Hour', 'Long Prayer', 'Kindred'},
        'Herbs and flowers': {'Green Hands', 'Echo', 'Lantern Heart'}, 'Crystals': {'Hearthheart', 'Tenfold'}}
def suggest(s):
    if s['Always known']: return 'Always known'
    k = s['Kind']
    if k in ('Attack',): return 'Always known (her plain attack)'
    if k == 'Blade art': return 'A blade (wearable)'
    for grp, names in RULE.items():
        if s['Name'] in names: return f'Altar: {grp.lower()}'
    if k in ('Spell',): return 'Altar: crystals'
    if k in ('Heal',): return 'Altar: herbs and flowers'
    if k in ('Great ritual', 'Summon', 'Trance', 'Fate'): return 'Altar: moon and star charms'
    return 'A small wearable (bangle, ring, charm, necklace)'
SP = []
for s in S.values():
    SP.append({**{k: v for k, v in s.items() if not k.startswith('_')}, 'Taught today by': '; '.join(taught_by.get(s['Name'], [])),
               'Suggested teacher in the new game': suggest(s), 'Notes': s.get('_note', '')})
known = set(S)
orphans = sorted({t for t in taught_by if t not in known})
for t in orphans:   # abilities named on Cast of Five gear that have no rules anywhere
    SP.append({'Name': t, 'Who': '', 'Kind': '', 'Element': '', 'What it does': '', 'In Coven (animated on the detailed witch)': '', 'In Eleven Altars': '', 'Always known': '', 'XP to learn': '',
               'Taught today by': '; '.join(taught_by[t]), 'Suggested teacher in the new game': '', 'Notes': 'Named on a Cast of Five piece only. No rules written anywhere.'})

# ---------------- 4. Things you use up ----------------
U = [{'Name': n, 'What it does': w, 'Price (coin)': p, 'Source': 'Coven (in the game, works in fights)', 'Picture': '', 'Notes': note} for n, w, p, note in [
  ('Moonpetal', 'Heals one witch', 40, ''), ('Lavender', 'Heals both witches', 60, ''), ('Silver Mugwort', "Gives Io back 40 magic", 50, ''),
  ('Ember-star Lily', 'The party hits a tenth harder', 30, ''), ('Nightrose', 'A fallen witch gets up at a quarter', 120, ''),
  ('White sage', 'Heals both witches (a stand-in effect)', 60, "Grows only on Coven's frozen land.")]]
for n, w, p, note in [('Herb Tea', '+150 health', 30, ''), ('Hearty Broth', '+500 health', 120, ''), ('Moth Salve', 'Brings back a fainted hero with a quarter of her health', 150, 'Same job as Nightrose.'),
                      ('Moonwater Vial', '+40 magic', 100, 'Same job as Silver Mugwort.'), ('Ashroot', 'Cures Rot', 40, ''), ('Bellwater', 'Cures Hush', 50, ''), ('Eyebright Drops', 'Cures Fog', 40, ''),
                      ('Cure-all Poultice', 'Cures every bad effect', 200, ''), ('Ember Flask', 'Throw it for Ember damage', 80, ''), ('Tide Flask', 'Throw it for Tide damage', 80, ''),
                      ('Root Flask', 'Throw it for Root damage', 80, ''), ('Gale Flask', 'Throw it for Gale damage', 80, ''), ('Smoke Pouch', 'Escape any fight except a boss', 60, ''),
                      ('Camp Blanket', 'Heals the whole party at a save spot', 300, 'Eleven Altars rests at altars, so this may not be needed.')]:
    U.append({'Name': n, 'What it does': w, 'Price (coin)': p, 'Source': 'Cast of Five (picture and rules note)', 'Picture': cof_pic(n), 'Notes': note})

# ---------------- 5. Key items ----------------
K = [{'Name': n, 'What it is for': w, 'Source': s, 'Picture': cof_pic(n) if 'Cast' in s else '', 'Notes': note} for n, w, s, note in [
  ("The First Coven's chart", 'The star floor of Chapter I: shows the ten watches and the heart', 'Eleven Altars (lore)', ''),
  ('Great altar stones (one in each land)', "The carving on each dais tells that altar's story, read in the Grimoire once lit", 'Eleven Altars (lore)', 'Eleven in all.'),
  ('Sunstone shards', "Coven's collected shards", 'Coven', "Belongs to Coven's story. Your call."),
  ('Lunara Spirit Bell', 'One bell for each prayer spirit Io has earned', 'Cast of Five (picture)', "Fits Io's Lunara."),
  ('Elderwood Stag Spirit Bell', 'One bell for each prayer spirit Io has earned', 'Cast of Five (picture)', "Fits Io's Elderwood Guardian."),
  ('Letter Wyrm Spirit Bell', 'One bell for each prayer spirit Io has earned', 'Cast of Five (picture)', "Envoi's bell. Depends on whether Envoi is in this world."),
  ("Shipwright's Seal", 'Opens the airship, which opens the world', 'Cast of Five (picture)', "Could fit airship travel with Noi. Your call."),
  ("Pip's Map", 'Fills in as you explore', 'Cast of Five (picture)', "Pip's. Not in this game unless renamed."),
  ('Letter Satchel', 'Mail carried by Envoi the Letter Wyrm', 'Cast of Five (picture)', 'Depends on Envoi.'),
  ('Treasure Map Scraps', 'Each scrap points to buried gear', 'Cast of Five (picture)', 'A digging side game. Your call.'),
  ('Tide Journal', '', 'Cast of Five (picture)', 'Picture only; no note says what it is for.'),
  ('Coin', 'Money', 'Cast of Five (picture)', 'Eleven Altars has no shops yet. Towns may bring them.')]]
for r in table_after('## Rite tools'):
    if r[1].startswith('the six'): r[1] = "Home Isle's six rites"
    K.append({'Name': r[1], 'What it is for': f"{r[0]}'s rite. Pieces: {r[2]}", 'Source': 'Eleven Altars (lore)', 'Picture': '', 'Notes': 'Puzzle pieces, not carried.' + (' All built.' if 'all built' in r[2] else '')})

# ---------------- 6. Weaving ----------------
W = []
for rid, r in recipes.items():
    m = gear[r['makes']]
    W.append({'Piece one': gear[r['a']]['name'], 'Piece two': gear[r['b']]['name'], 'Makes': m['name'], 'For': next(g['For'] for g in G if g['Name'] == m['name']),
              'Teaches': ', '.join(abil[x]['name'] for x in m['abilities']), 'Source': 'Eleven Altars (built and tested)', 'Notes': 'Both pieces were hats: the result is a necklace under your new rule.' if m['slot'] == 'hat' else ''})
W.append({'Piece one': 'Reed Hat', 'Piece two': 'Rush Hat', 'Makes': 'Marsh Crown', 'For': 'Io', 'Teaches': 'Stillwater, Featherweight', 'Source': 'Eleven Altars (planned)', 'Notes': 'All three were hat pieces.'})
W.append({'Piece one': 'Storm Cloak', 'Piece two': 'Harvest Robe', 'Makes': 'Squall Mantle', 'For': 'both', 'Teaches': 'Squall, Gale Ward', 'Source': 'Eleven Altars (planned)', 'Notes': 'All three were robes.'})
for a, b, m, who, t in [("Traveler's Hood", 'Belled Cap', "Jester's Hood", 'Kore, Europa', 'Applause Up, Clear Head'), ('Leather Bracers', 'Bell Bangle', 'Chiming Bracers', 'all', 'Guard Up, Ring True'),
                        ('Herb Boline', 'Thornwood Staff', 'Sapwood Staff', 'Io', 'Regrow, Bloom'), ("Hunter's Bow", 'Hawk Feather', 'Hawkstring', 'Callisto', 'First Strike, Long Shot'),
                        ('Compass Blade', 'Rusted Sickle', 'Crescent Compass', 'Pip', 'Ember Edge, Moon Edge'), ('Patchwork Dress', 'Motley Robe', 'Harlequin Patchwork', 'Europa, Kore', 'Lucky Stitch, Stand Fast, Second Wind')]:
    W.append({'Piece one': a, 'Piece two': b, 'Makes': m, 'For': who, 'Teaches': t, 'Source': 'Cast of Five (picture and rules note)',
              'Notes': '' if who in ('Io', 'all') else 'Uses pieces made for heroes who are not in this game.'})

# ---------------- 7. Lore to find ----------------
L = []
for r in table_after('## Lore to find'):
    for leaf in [x.strip() for x in r[1].split(';') if x.strip()]:
        L.append({'Land': r[0], 'Kind': 'Coven leaf (a loose page)', 'Name or first words': leaf, 'Source': 'Eleven Altars (lore proposal)'})
    if r[2] and '(none)' not in r[2]: L.append({'Land': r[0], 'Kind': 'Book', 'Name or first words': r[2].replace('*', ''), 'Source': 'Eleven Altars (lore proposal)'})
    L.append({'Land': r[0], 'Kind': 'Memory crystal', 'Name or first words': r[3], 'Source': 'Eleven Altars (lore proposal)'})

# ---------------- 8. Open questions ----------------
Q = [{'#': i + 1, 'Question': q, 'Why it matters': w, "Claude's suggestion (not a decision)": s} for i, (q, w, s) in enumerate([
 ('How many things does each witch wear at once?', "Eleven Altars' tested rules have five slots: blade, hat, robe, bangle, charm.",
  'Keep five: blade, bangle, ring, charm, necklace. Old hats become necklaces and old robes become rings, so the tested rules carry over with only the names changed.'),
 ('Which spells move from wearables onto altar items?', 'You chose "altar items teach most". Today every learned spell is taught by something worn, and altar pieces only add strength.',
  'By group, as in the Spells tab: crystals teach element spells, herbs teach heals, moon and star charms teach great rituals, skulls and bones teach wards, jars teach light passives, blades-and-thorns teach blade passives. Blades keep blade arts. Small wearables keep the rest.'),
 ("Do the named looks of altar pieces become the altar items that teach?", "Eleven Altars planned a look for each land (pearls in Mirrormere, amber in Northwood). Rules only count the kind.",
  "Yes: each land's named piece teaches that land's spell, so finding it matters."),
 ('What happens to what the costume pieces taught?', "Wide-Brim Hat taught Green Hands; Mourning Veil taught Unquiet Tongue. The costumes are now fixed.", 'Make both always known, since each witch always wears hers.'),
 ('New names for the old hats and robes?', 'About 30 pieces were hats or robes (Owl-Feather Hat, Moth-Wing Robe...). As necklaces and rings they need names. Lore is yours.',
  'Keep the first word or two (Owl-Feather Pendant, Moth-Wing Ring) unless you want otherwise.'),
 ('Do staffs come in for Io?', 'Cast of Five has three staff pictures for Io. In Eleven Altars she carries knives.', 'Your call.'),
 ('Which name keeps "Harvest Moon"?', "Coven's Io has a Harvest Moon spell; Eleven Altars plans a Harvest Moon blade art for Kore.", "Your call."),
 ('Join the near-doubles?', 'Flame Bolt and Emberleaf; Nightbloom Briars and Rootsnare; Waxing Light and Moonwell do nearly the same thing.',
  "Join each pair: use Coven's animation with Eleven Altars' tested rules."),
 ('Is Envoi the Letter Wyrm in this world?', "Io's Envoi summon, the Letter Wyrm bell and the Letter Satchel all hang on it. Coven's story is not being used.", 'Your call.'),
 ("Do Kore's two taunts come over?", "Coven's Attack Taunt and Heal Taunt are turn-based moves. In Eleven Altars she draws foes as a standing rule.", 'Keep them for the staged boss fights only.'),
 ('Levels: 20 now, but Eleven Altars planned about 45.', "Its level numbers per land and XP amounts were set for 45. Where items are found does not change.", 'Re-spread the eleven lands across 20 levels when balance work starts; gates at 5, 10, 15, 20.'),
 ('Shops and coin?', 'Cast of Five prices everything in coin. Eleven Altars has no shops. You now want some populated towns.', 'Your call.'),
 ('Which use-up items stay?', "Coven's six herbs work in its fights. Cast of Five has 14 pictures. Several do the same job.", 'One set: the herbs for healing, the flasks and cures from Cast of Five.'),
 ('Europa, Callisto and Pip pieces', '16 Cast of Five pieces were made for heroes who are not playable here.', 'Set aside, as listed. They could become things NPCs carry or sell.')])]

def write(name, rows):
    with open(f'{OUT}/{name}.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
TABS = [('1-gear', G), ('2-altar-items', A), ('3-spells', SP), ('4-things-you-use-up', U), ('5-key-items', K), ('6-weaving', W), ('7-lore-to-find', L), ('8-open-questions', Q)]
for n, rows in TABS: write(n, rows)
json.dump({n: rows for n, rows in TABS}, open(f'{OUT}/catalog.json', 'w'), indent=1)
from collections import Counter
print({n: len(r) for n, r in TABS})
print('gear by source', Counter(g['Source'] for g in G)); print('gear by new kind', Counter(g['Kind in the new game (suggested)'] for g in G))
print('built gear rows', sum(1 for g in G if g['Rules built and tested'] == 'yes'), 'of', len(gear), '| 3D models', sum(1 for g in G if g['3D model in Eleven Altars'] == 'yes'))
print('spells', Counter((s['In Eleven Altars'] or '-') + '/' + ('coven' if s['In Coven (animated on the detailed witch)'] else '-') for s in SP))
print('suggested teacher', Counter(s['Suggested teacher in the new game'] for s in SP))
print('altar groups', Counter(a['Group'] for a in A)); print('orphans', orphans)
print('no teacher today (not innate):', [s['Name'] for s in SP if not s['Taught today by'] and not s['Always known'] and s['In Eleven Altars']])
