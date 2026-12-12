#!/usr/bin/env python3
"""make_sheet4c.py: Home Isle step 4's third proof sheet (Dec 11): how hard the gate boss is (Christopher's four settings):
the picker on the phone at the first gate boss and with settings dimmed, a moment from each setting's fight, Gear's line,
and the virtual play testers' table for each setting. Writes docs/home-isle/step-4/home-isle-4c-sheet.jpg.
    python3 -I tools/home-isle/make_sheet4c.py"""
import json, os, types
HERE = os.path.dirname(os.path.abspath(__file__))
S4 = types.ModuleType('S4'); _src = open(os.path.join(HERE, 'make_sheet4.py')).read()
_src = _src[:_src.index('parts = []')]
S4.__dict__['__file__'] = os.path.join(HERE, 'make_sheet4.py'); exec(compile(_src, 'make_sheet4.py (its helpers only)', 'exec'), S4.__dict__)
from PIL import Image
REPO, OUTD, W = S4.REPO, S4.OUTD, S4.W
J = S4.J; BP = J('results-boss-pick.json')
BAL = json.load(open(os.path.join(REPO, 'docs', 'balance', 'home-isle.json')))
cnt = lambda R: '%d of %d' % (len([c for c in R.get('checks', []) if c['pass']]), len(R.get('checks', [])))
parts = [S4.head('Home Isle · How hard is the gate boss?', 'Christopher (Dec 11): four settings for each gate boss; pick at each; never harder than the lowest you beat one on. Phone, 412 x 915. Picker test by touch: %s. Balance targets: %d of %d met.' % (cnt(BP), len([v for v in BAL['verdicts'] if v['met']]), len(BAL['verdicts'])))]
parts.append(S4.head('The picker', 'Left: the first gate boss, all four open, Medium marked, and the first-time lesson card. Middle: an earlier gate boss beaten on Easy (pretended for the test): the others dimmed, saying why. Right: Gear, quietly, after it is beaten.'))
parts += S4.grid([('boss-picker-first', 'The first gate boss'), ('boss-picker-dimmed', 'Beaten on Easy before: only Easy'), ('boss-gear-line', "Gear's line")], 3, cap=14)
parts.append(S4.head('A moment from each setting'))
parts += S4.grid([('boss-fight-easy', 'Easy'), ('boss-fight-medium', 'Medium'), ('boss-fight-hard-laptop', 'Hard (laptop, key 3)'), ('boss-fight-crazy', 'Crazy')], 4, cap=14)
NM = {t: v['name'] for t, v in BAL['testers'].items()}
lines = ['# The Blight Wraith at each setting: the virtual play testers (200 fights each; wins, and how far down at worst when they win)']
for s in ('easy', 'medium', 'hard', 'crazy'):
    for kit in ('L3', 'L3best'):
        row = []
        for t in ('careful', 'cards', 'careless', 'random', 'masher'):
            c = next((c for c in BAL['cells'] if c['fight'] == 'wraith-' + s and c['kit'] == kit and c['tester'] == t), None)
            if c: row.append('%s %d%%%s' % (NM[t], round(100 * c['won'] / c['n']), (' (%d%% down)' % round(c['worstWon'])) if c['worstWon'] is not None else ''))
        lines.append('%s, %s kit: %s.' % (s.capitalize(), 'typical' if kit == 'L3' else 'best', '; '.join(row)))
parts.append(S4.text_block(lines, 16))
H = sum(p.height for p in parts); sheet = Image.new('RGB', (W, H), S4.BG); y = 0
for p in parts: sheet.paste(p, (0, y)); y += p.height
out = os.path.join(OUTD, 'home-isle-4c-sheet.jpg'); sheet.save(out, quality=84); print(out, sheet.size)
