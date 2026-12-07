# First trim pass (Dec 7 2026, after Christopher's answers): joins near-doubles and sets pieces aside, leaning on what is
# already modeled. Adds two columns to five tables: "Verdict (suggested)" and "Why". Reads out/catalog.json, writes out2/.
import json, csv, os, sys
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
c = json.load(open(SRC))
G, A, SP, U, K, W, L, Q = (c[k] for k in ['1-gear', '2-altar-items', '3-spells', '4-things-you-use-up', '5-key-items', '6-weaving', '7-lore-to-find', '8-open-questions'])
teacher = {s['Name']: s['Suggested teacher in the new game'] for s in SP}
def put(row, verdict, why):   # verdict and why go right after the name
    items = list(row.items()); row.clear(); row[items[0][0]] = items[0][1]
    row['Verdict (suggested)'] = verdict; row['Why'] = why
    for k, v in items[1:]: row[k] = v

# ---- his Dec 7 answers change some rows first ----
for g in G:
    if g['Source'].startswith('Cast'):
        g['3D model in Eleven Altars'] = 'yes (Cast of Five)'
    if 'staff' in g['Name'].lower():
        g['Kind in the new game (suggested)'] = 'Blade slot (a staff)'; g['Notes'] = 'You said: Io gets staffs and knives.'
for g in G: g['3D model'] = g.pop('3D model in Eleven Altars')
for g in G: g['Kind in the new game'] = g.pop('Kind in the new game (suggested)')
for a in A: a['This group teaches'] = a.pop('Suggested: this group teaches')
for s in SP: s['Teacher in the new game'] = s.pop('Suggested teacher in the new game')

# ---- gear ----
REHOME = {'Chapel Hood': ('Bell Bangle', 'Bellringer'), 'Owl-Feather Hat': ('Silver Thimble', 'Eager Hands'), 'Wheat-Plait Bangle': ('Moth Brooch', 'Second Wind')}
JOIN_G = {'Herb Boline': 'Crescent Herb Knife', 'Rusted Sickle': 'Moon Sickle', 'Last Act': 'Hollow Scythe'}
COF_KEEP_SPELLS = {'Bell Bangle': 'Bellringer', 'Silver Thimble': 'Eager Hands', 'Moth Brooch': 'Second Wind'}
for g in G:
    n, src, kind, old = g['Name'], g['Source'], g['Kind in the new game'], g['Kind in Eleven Altars']
    spells = [t.strip() for t in g['Teaches'].split(',') if t.strip() and '(' not in t and ')' not in t and not t.startswith('nothing')]
    worn = [t for t in spells if teacher.get(t, '').startswith(('A small wearable', 'A blade'))]
    built, model = g['Rules built and tested'] == 'yes', g['3D model'].startswith('yes')
    if kind.startswith('Costume'): v, w = 'Not gear (costume)', 'Her costume is fixed. What it taught is suggested as always known.'
    elif kind == 'Not in this game': v, w = 'Set aside', 'Made for a hero who is not playable here.'
    elif n in JOIN_G:
        v, w = f'Joined with {JOIN_G[n]}', ('Both are her starting blade. One piece: Eleven Altars\' tested rules, and two models to choose from.' if n != 'Last Act'
                                           else "Both are Kore's last scythe (Last Act; Final Bow). One piece: this model is already made.")
    elif n == 'Hollow Scythe': v, w = 'Keep', "Kore's last blade. Cast of Five's Last Act model can stand for it."
    elif src.startswith('Cast'):
        if n in COF_KEEP_SPELLS: v, w = 'Keep', f'Already modeled. Suggested to teach {COF_KEEP_SPELLS[n]}, which has rules in Eleven Altars.'
        else: v, w = 'Keep, needs spells', 'Already modeled. The spells named on it have no rules, so it takes spells from the kept list in the balance pass.'
    elif n == 'Ash Cloak': v, w = 'Set aside', 'Teaches nothing, has no model, and robes are no longer worn.'
    elif old in ('hat', 'robe'):
        if n in REHOME: v, w = 'Set aside', f'{REHOME[n][1]} moves to {REHOME[n][0]}, which is already modeled.'
        elif built and worn: v, w = 'Keep, needs a model', f"Rules are built. Its model is a trim on the old {old}, so the {kind.lower()} needs a small new model."
        elif worn: v, w = 'Keep, needs a model', f"Teaches {', '.join(worn)}, which something worn should teach."
        else: v, w = 'Set aside', f"Was a {old}, which is no longer worn. Its spell moves to an altar item of its land."
    elif old == 'blade': v, w = ('Keep', 'Built, tested and modeled.') if built and model else ('Keep, needs a model', "Each land's blade is the spine of the fighting. Not modeled yet.")
    else:  # bangles and charms
        if n in REHOME: v, w = 'Set aside', f'{REHOME[n][1]} moves to {REHOME[n][0]}, which is already modeled.'
        elif built and model: v, w = 'Keep', 'Built, tested and modeled.'
        elif worn: v, w = 'Keep, needs a model', f"Teaches {', '.join(worn)}, which something worn should teach."
        else: v, w = 'Set aside', 'Not modeled, and its spell is one that an altar item teaches under your group rule.'
    put(g, v, w)

# a woven piece whose parts are set aside or part of a costume goes with them
gv0 = {g['Name']: g['Verdict (suggested)'] for g in G}
for g in G:
    if g['Woven from'] and g['Source'].startswith('Eleven'):
        bad = [nm for nm, vv in gv0.items() if nm in g['Woven from'] and nm != g['Name'] and vv.startswith(('Set aside', 'Not gear'))]
        if bad:
            g['Verdict (suggested)'] = 'Set aside'; g['Why'] = f"Woven from {' and '.join(bad)}, which {'is' if len(bad) == 1 else 'are'} set aside or part of a costume."

for g in G:
    if g['Name'] == "Stargazer's Hat":
        g['Verdict (suggested)'] = 'Set aside'; g['Why'] = 'Woven from the Wide-Brim Hat (her costume) and the Owl-Feather Hat (set aside).'

# ---- spells ----
JOIN_S = {'Flame Bolt': 'Emberleaf', 'Nightbloom Briars': 'Rootsnare', 'Waxing Light': 'Moonwell'}
for s in SP:
    n = s['Name']
    if n in JOIN_S: v, w = f'Joined with {JOIN_S[n]}', "They do nearly the same thing. One spell: Coven's animation with Eleven Altars' tested rules. The name is your call."
    elif n in JOIN_S.values(): v, w = 'Keep', f"Built and tested. Joined with Coven's {[k for k, x in JOIN_S.items() if x == n][0]}, which brings its animation."
    elif n == 'Harvest Moon' and s['In Eleven Altars'] == 'planned': v, w = 'Later, needs a new name', "You chose Coven's Harvest Moon to keep the name. This planned blade art for Kore needs another."
    elif n == 'Harvest Moon': v, w = 'Keep', 'You chose this one to keep the name.'
    elif n == 'Envoi': v, w = 'Keep', 'You said: Envoi the Letter Wyrm is in, and Io has a powerful summon.'; s['Notes'] = ''
    elif n in ('Attack Taunt', 'Heal Taunt'): v, w = 'Open question', 'Turn-based moves. Suggested for staged boss fights only.'
    elif s['In Eleven Altars'] == 'built': v, w = 'Keep', 'Built and tested in Eleven Altars.' + (' Also animated in Coven.' if s['In Coven (animated on the detailed witch)'] else '')
    elif s['In Coven (animated on the detailed witch)']: v, w = 'Keep', 'Animated on the detailed witch in Coven. Needs rules for fighting in the world.'
    elif s['In Eleven Altars'] == 'planned': v, w = 'Later, with its land', 'Planned only: no rules built, no animation. Stays on the list and is made when its land is built.'
    elif n in ('Second Wind',): v, w = 'Keep', ''
    else: v, w = 'Set aside', 'Named on a Cast of Five piece only. No rules and no animation.'
    put(s, v, w)
# the Harvest Moon rows share a name: keep them apart
seen = 0
for s in SP:
    if s['Name'] == 'Harvest Moon':
        seen += 1
assert seen in (1, 2)

# ---- things you use up ----
UV = {'Moonpetal': ('Keep', 'Works in Coven. Heals one.'), 'Herb Tea': ('Joined with Moonpetal', 'Same job. This picture and model can stand for it.'),
      'Lavender': ('Keep', 'Works in Coven. Heals both.'), 'White sage': ('Joined with Lavender', 'Does the same as Lavender.'),
      'Silver Mugwort': ('Keep', 'Works in Coven. Gives magic back.'), 'Moonwater Vial': ('Joined with Silver Mugwort', 'Same job. This picture and model can stand for it.'),
      'Ember-star Lily': ('Keep', 'Works in Coven. The only item that makes blows stronger.'), 'Nightrose': ('Keep', 'Works in Coven. Raises a fallen witch.'),
      'Moth Salve': ('Joined with Nightrose', 'Same job. This picture and model can stand for it.'), 'Hearty Broth': ('Keep', 'Already modeled. The big heal for one.'),
      'Ashroot': ('Open question', 'Cures Rot. Depends on which bad effects the game has.'), 'Bellwater': ('Open question', 'Cures Hush. Depends on which bad effects the game has.'),
      'Eyebright Drops': ('Open question', 'Cures Fog. Depends on which bad effects the game has.'), 'Cure-all Poultice': ('Keep', 'Already modeled. Cures every bad effect.'),
      'Ember Flask': ('Keep', "Already modeled. Matches Eleven Altars' Ember."), 'Tide Flask': ('Keep', "Already modeled. Matches Eleven Altars' Tide."),
      'Root Flask': ('Keep', "Already modeled. Matches Eleven Altars' Root."), 'Gale Flask': ('Keep', "Already modeled. Matches Eleven Altars' Gale."),
      'Smoke Pouch': ('Set aside', 'In the open world you can simply run, and bosses cannot be escaped.'),
      'Camp Blanket': ('Set aside', 'The witches rest at altars.')}
for u in U:
    if 'Cast' in u['Source']: u['3D model'] = 'yes (Cast of Five)'
    else: u['3D model'] = ''
    put(u, *UV[u['Name']])

# ---- key items ----
KV = {'Sunstone shards': ('Set aside', "Belongs to Coven's story, which is not used."), 'Lunara Spirit Bell': ('Keep', "Already modeled. Fits Io's Lunara."),
      'Elderwood Stag Spirit Bell': ('Keep', "Already modeled. Fits Io's Elderwood Guardian."), 'Letter Wyrm Spirit Bell': ('Keep', 'Already modeled. You said Envoi is in.'),
      'Letter Satchel': ('Keep', 'Already modeled. You said Envoi is in.'), "Shipwright's Seal": ('Keep', 'Already modeled. Fits airship travel with Noi.'),
      "Pip's Map": ('Open question', "Already modeled, but it is Pip's."), 'Treasure Map Scraps': ('Open question', 'Already modeled. A digging side game.'),
      'Tide Journal': ('Open question', 'Already modeled. No note says what it is for.'), 'Coin': ('Open question', 'Already modeled. Depends on shops.')}
for k in K:
    if 'Cast' in k['Source']: k['3D model'] = 'yes (Cast of Five)'
    else: k['3D model'] = 'built' if 'All built' in k['Notes'] else ''
    put(k, *KV.get(k['Name'], ('Keep', "Part of Eleven Altars' lore and mechanics, which carry over.")))

# ---- weaving ----
gv = {g['Name']: g['Verdict (suggested)'] for g in G}
for w_ in W:
    parts = [w_['Piece one'], w_['Piece two'], w_['Makes']]
    bad = [p for p in parts if gv.get(p, 'Set aside').startswith(('Set aside', 'Not gear'))]
    if bad: v, w = 'Set aside', f"Uses {', '.join(bad)}, which {'is' if len(bad) == 1 else 'are'} set aside or part of a costume."
    else: v, w = 'Keep', ('Built and tested.' if 'built' in w_['Source'] else 'All three pieces are kept.')
    put(w_, v, w)

# ---- pictures needed ----
P = []
for g in G:
    if g['Verdict (suggested)'] == 'Keep, needs a model':
        P.append({'Item': g['Name'], 'What it is': g['Kind in the new game'] + (f" for {g['For']}" if g['For'] != 'both' else ''), 'Land': g['Land'],
                  'When': 'With its land' if g['Land'] not in ('Home Isle', '') else 'Soon',
                  'What the picture should show': ('A ' + g['Kind in the new game'].lower() + ' in the style of your Cast of Five item pictures, alone on a plain background.')
                  + (f" Was the {g['Name']}; its new name is your call." if g['Kind in Eleven Altars'] in ('hat', 'robe') else ''), 'Teaches': g['Teaches']})
for a in A:
    if a["Built in Eleven Altars' workshop"] == 'no' and a['Group'] != 'Cloth, books, bells, threads':
        P.append({'Item': a['Name'], 'What it is': 'Altar item: ' + a['Group'].lower(), 'Land': a['Land'], 'When': 'With its land' if a['Land'] not in ('Home Isle', '') else 'Soon',
                  'What the picture should show': 'The piece alone on a plain background, as it would sit on an altar.', 'Teaches': a['This group teaches']})
for n, what in [('Lavender', 'Use-up item (herb)'), ('Ember-star Lily', 'Use-up item (herb)'), ('Moonpetal', 'Use-up item (herb)'), ('Silver Mugwort', 'Use-up item (herb)'), ('Nightrose', 'Use-up item (herb)')]:
    P.append({'Item': n, 'What it is': what, 'Land': '', 'When': 'Only if wanted', 'What the picture should show': "The herb as a bag icon. Coven already draws it growing on the land; three of the five have a Cast of Five stand-in.", 'Teaches': ''})
P.sort(key=lambda p: ({'Soon': 0, 'With its land': 1, 'Only if wanted': 2}[p['When']], p['Land'], p['What it is']))

# ---- open questions: his answers ----
ANS = {1: 'Answered Dec 7: "I accept you five suggested slots."', 2: 'Answered Dec 7: "I like the group rules for which altar items teach".',
       6: 'Answered Dec 7: "io gets staffs knives and kore get the scythes and knives."', 7: 'Answered Dec 7: "Let\'s use coven of the moonfaire Version of harvest Moon."',
       8: 'Answered Dec 7: "join the near items".', 9: 'Answered Dec 7: "Yes envoi the letter wyrm Is actually one of my favorite things".',
       13: 'Answered Dec 7: left to Claude\'s logic. See the Verdict column on Use-up items.', 14: 'Set aside in the trim, as listed.'}
for q in Q: q['Answer'] = ANS.get(q['#'], 'Still open')
extra = [("What is Eleven Altars' planned Harvest Moon blade art called now?", "Coven's Harvest Moon keeps the name.", 'Your call.'),
         ('Which bad effects does the game have?', 'Three Cast of Five cures (Ashroot, Bellwater, Eyebright Drops) cure Rot, Hush and Fog.', "Use Eleven Altars' own, and keep only the cures that match.")]
for q_, w_, s_ in extra: Q.append({'#': len(Q) + 1, 'Question': q_, 'Why it matters': w_, "Claude's suggestion (not a decision)": s_, 'Answer': 'Still open'})

TABS = [('1-gear', G), ('2-altar-items', A), ('3-spells', SP), ('4-things-you-use-up', U), ('5-key-items', K), ('6-weaving', W), ('7-lore-to-find', L), ('8-open-questions', Q), ('9-pictures-needed', P)]
for n, rows in TABS:
    with open(f'{OUT}/{n}.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
json.dump({n: rows for n, rows in TABS}, open(f'{OUT}/catalog.json', 'w'), indent=1)
from collections import Counter
def vc(rows): return dict(Counter(r['Verdict (suggested)'].split(' with ')[0] if r['Verdict (suggested)'].startswith('Joined') else r['Verdict (suggested)'] for r in rows))
print('gear', vc(G)); print('gear EA only', vc([g for g in G if g['Source'].startswith('Eleven')])); print('spells', vc(SP)); print('use-up', vc(U)); print('key', vc(K)); print('weaving', vc(W))
print('pictures', dict(Counter(p['When'] for p in P)), len(P))
print('gear needing a model:', [g['Name'] for g in G if g['Verdict (suggested)'] == 'Keep, needs a model'])
print('gear set aside (EA):', [g['Name'] for g in G if g['Verdict (suggested)'] == 'Set aside' and g['Source'].startswith('Eleven')])
