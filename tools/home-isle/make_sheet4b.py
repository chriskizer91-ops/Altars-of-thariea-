#!/usr/bin/env python3
"""make_sheet4b.py: Home Isle step 4's second proof sheet (Dec 11): the three mends from the coordinator's check of part 2
(the fight camera in a wood, the island's line over the first fight card, the snarl's stolen thing), part 3 (the Blight
Wraith's own check) and part 5 (pace and level bars), for the phone: 1080 px wide, at most 7,900 px tall.
    python3 -I tools/home-isle/make_sheet4b.py
Reads docs/home-isle/step-4/screenshots/ and the results: results-fight-view.json, results-wraith.json,
results-wraith-walk.json, results-beasts-walk.json, results-pace-step4.json, results-fight-tris.json.
Writes docs/home-isle/step-4/home-isle-4b-sheet.jpg."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import types
S4 = types.ModuleType('S4'); _src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_sheet4.py')).read()
_src = _src[:_src.index('parts = []')] + "cnt = lambda R: '%d of %d' % (len([c for c in R.get('checks', []) if c['pass']]), len(R.get('checks', [])))\n"
S4.__dict__['__file__'] = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_sheet4.py'); exec(compile(_src, 'make_sheet4.py (its helpers only)', 'exec'), S4.__dict__)      # (head, grid, text_block, panel: the part-2 sheet itself is left as it was)
REPO, OUTD, SH, T, W = S4.REPO, S4.OUTD, S4.SH, S4.T, S4.W
J = S4.J
FV, WR, WW, BW, PA, FT = J('results-fight-view.json'), J('results-wraith.json'), J('results-wraith-walk.json'), J('results-beasts-walk.json'), J('results-pace-step4.json'), J('results-fight-tris.json')
cnt = S4.cnt
parts = []
fv_ok = len(FV.get('places', [])) and not FV.get('fails')
parts.append(S4.head('Home Isle · step 4: the mends, part 3 and part 5', 'Phone, 412 x 915. Tests: fight camera %d fights, %s; wraith %s; first-time walk to the wraith %s; first-time calming and fight %s.' % (
    len(FV.get('places', [])), 'all seen' if fv_ok else '%d misses' % len(FV.get('fails', [])), cnt(WR), cnt(WW), cnt(BW))))
# ---------------------------------------------------------------- mend 1
parts.append(S4.head('1. The fight camera no longer ends up in a tree', 'Before: the coordinator\'s picture at (-60, 20): leaves fill the view, no snarl in sight, Io cut off. Now, at the same spot: the clearest ground within 20 m is chosen, every shot is fitted to the free part of the screen, and anything still in the way is hidden till the fight ends.'))
old = os.path.join(OUTD, 'coordinator-part2-check.jpg')
if os.path.exists(old):
    im = Image.open(old).convert('RGB'); q = im.width // 4
    for k, n in ((1, 'before-wide'), (2, 'before-cast')): im.crop((k * q, 0, (k + 1) * q, im.height)).save(os.path.join(SH, 'view-%s.jpg' % n), quality=88)
parts += S4.grid([('view-before-wide', 'Before: her menu, in the leaves'), ('view-before-cast', 'Before: Starbolt, which snarl?'), ('view-00-wide', 'Now: the wide shot'), ('view-00-menu', 'Now: her menu, the stage above it'), ('view-00-cast-io', 'Now: Io casts, from behind her shoulder'), ('view-00-cast-kore', 'Now: Kore casts')], 6, cap=13)
names = {p['place']: k for k, p in enumerate(FV.get('places', []))}
items = [('view-%02d-wide' % k, p['place'].replace(' (', ': ').replace(')', '')) for k, p in enumerate(FV.get('places', [])) if k >= 2][:10]
parts.append(S4.head('In the thickest woods and at the foot of landmarks', 'The wide shot at each place the test staged a fight (the woods: the four spots with the most trees within 9 m).'))
parts += S4.grid(items, 5, cap=13)
lines = ['# Measured, not judged by eye']
if FV.get('places'):
    n = 0; ms = 1; mf = 1
    for p in FV['places']:
        for s, r in p['shots'].items():
            for k, v in r.items():
                if v: n += 1; ms = min(ms, v['seen']); mf = min(mf, v['inFrame'])
    lines.append('%d fights at %d places; %d measurements: each witch and foe in the wide shot and with her menu open, and the caster and her target as she casts (Io at the first foe, Kore at the last, Io at the middle one of three).' % (len(FV['places']), len(FV['places']), n))
    lines.append('How: she is painted one flat colour and the picture drawn as the player sees it; her colour shows only where nothing stands in front of her. Seen = that, outside the fight\'s bars and menu, / what she covers with nothing in front.')
    lines.append('The least seen anyone was: %d%% (need 50%%). The least in frame: %d%% (need 95%%). Moved from where they stood: %s m (at most 20). Trees and rocks hidden for a fight: %s in all, all back after.' % (ms * 100, mf * 100, max(p['chose']['moved'] for p in FV['places']), sum(p['hidden'] for p in FV['places'])))
if FT.get('max'): lines.append('Triangles in a fight (Phone, 3 snarls at 5 places, the wide shot and as she casts; the wraith): at most %.2f M (limit 2.1 M).' % (FT['max'] / 1e6))
parts.append(S4.text_block(lines, 18))
# ---------------------------------------------------------------- mend 2 and 3
fs = BW.get('fight', {}).get('shots', [])
parts.append(S4.head('2. Nothing over the fight card · 3. The candle reads', 'Left: the first fight card, just after a calming (its "+10 XP" line now waits till the fight ends). Right: his drip candle held big in each snarl\'s knot, its flame out of the top: a knot of threads round a stolen thing.'))
parts += S4.grid(([(fs[0][0][:-4], 'The first fight card, nothing over it')] if fs else []) + [('view-02-cast-io', 'Three snarls, each round its candle'), ('view-04-menu' if os.path.exists(os.path.join(SH, 'view-04-menu.jpg')) else 'view-03-wide', 'In a wood')], 3, cap=14)
# ---------------------------------------------------------------- part 3
parts.append(S4.head('4. The Blight Wraith (part 3)', 'Where: the Ember Spire\'s place (Eleven Altars\' lore: Blight Wraiths guard the Spires), in the island\'s south-east, 120 m south of the great altar. It rises as the witches come within 40 m.'))
parts += S4.grid([('wraith-1-rising', 'It rises'), ('wraith-2-fight', 'The staged fight'), ('wraith-3-blow', 'Its blow'), ('wraith-4-cast', 'She casts'), ('wraith-5-after', 'Cut loose')], 5, cap=13)
ws = [s for s in WW.get('shots', []) if s[1] in ('great', 'rises', 'wraith', 'after')]
if ws:
    parts.append(S4.head('Reached by the cards: a first-time player', 'From the great altar, whose words say where it stands, to the fight, doing only what the cards say (on turns with no card: Blade, as the card says, or Lunar Mend when light is low).'))
    parts += S4.grid([(f[:-4], (w or t)[:150]) for f, t, w in ws][:5], 5, cap=12)
lines = ['# The wraith, measured']
for c in WR.get('checks', []): lines.append(c['name'][:230].replace(', a sweep % of each', '') + ('' if c['pass'] else '  (FAILED)'))
for c in WW.get('checks', [])[2:4]: lines.append('First-time walk: ' + c['name'][:200])
parts.append(S4.text_block(lines, 16))
# ---------------------------------------------------------------- Dec 11, second check: the hard fight, the animals, the dark
WB, FA, FD = J('results-wraith-balance.json'), J('results-fight-animals.json'), J('results-fight-dark.json')
if WB.get('log'):
    NM = {'starbolt': 'Starbolt', 'jestSparks': 'Jest Sparks', 'blade': 'Blade', 'lunarMend': 'Lunar Mend', 'brambleCradle': 'Bramble Cradle', 'mirage': 'Mirage'}
    lines = ['# The Blight Wraith, turn by turn, as a card-following player has it (wraith_balance.py)']
    for r in WB['log']:
        lines.append('Turn %d, %s: %s. Curse %d, threads %d%s; light Io %d, Kore %d (%.0f s in).' % (r['turn'], 'Io' if r['who'] == 'io' else 'Kore', NM.get(r['did'], r['did']), r['curse'], r['threads'], ', frayed' if r['frayed'] else '', r['light'][0], r['light'][1], r['t']))
    for pol, words in (('blade', 'Blade on every turn'), ('cards', 'As the cards say'), ('careless', 'Never heals, never guards')):
        rs = WB['runs'].get(pol, [])
        if rs: lines.append('%s: %s.' % (words, '; '.join('%s in %d turns, %.0f s, at worst %d%% down%s' % (x['result'], x['turns'], x['seconds'], x.get('worst', 0), ', %d heals, %d guards' % (x['heals'], x['guards']) if x['heals'] + x['guards'] else '') for x in rs)))
    parts.append(S4.text_block(lines, 15))
parts.append(S4.head('The animals stay out of a fight · the dark has a line', 'Cursed animals put on the fight\'s spot: the stage is chosen off their ground, they are held and not drawn near it, and after it ends they wait 25 m away for 4 s. The night closes over 0.3 s; while it is shut the foes\' line shows.'))
parts += S4.grid([('animals-wraith-fight', 'The wraith fight, animals held'), ('animals-wraith-after', 'After: none within 25 m'), ('dark-line', 'The dark, with its line')], 3, cap=14)
# ---------------------------------------------------------------- part 5
lines = ['# 5. Pace and level bars (tests/home-isle/pace4.py: the island\'s real places, animals and rules)']
for k, r in PA.get('runs', {}).items():
    if 'now' in k or '"2": 60,' in k:
        s, e = r['shortest'], r['everything']
        lines.append('%s: shortest %.1f min (level 3 at minute %s, after %d%% of the places; great altar lit at minute %s; %d fights, %d animals calmed). Everything: %.1f min (%d fights, %d calmed).' % (
            'Bars now, 140 and 280' if 'now' in k else 'The old bars, 60 and 120 (Eleven Altars\' own)', s['minutes'], s['l3At'], (s['l3Share'] or 0) * 100, (s['greatAt'] or {}).get('minute'), s['fights'], s['calmed'], e['minutes'], e['fights'], e['calmed']))
lines.append('His "about an hour": the model\'s player runs straight from place to place and never stops to read, look or get lost; the cards alone are 96 steps. Bars change when level 3 comes, not how long "everything" takes.')
parts.append(S4.text_block(lines, 17))
lines.append('Page: %.2f MB, one file, 0 internet requests.' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6))
parts[-1] = S4.text_block(lines, 17)
H = sum(p.height for p in parts); sheet = Image.new('RGB', (W, H), S4.BG); y = 0
for p in parts: sheet.paste(p, (0, y)); y += p.height
if H > 7900: sheet = sheet.crop((0, 0, W, 7900))
out = os.path.join(OUTD, 'home-isle-4b-sheet.jpg'); sheet.save(out, quality=84); print(out, sheet.size, 'full height', H)
