"""lessons_md.py: writes docs/home-isle/step-3e/lessons.md from game/home-isle/lessons.json: every lesson, what starts
it, and each step's words exactly as the card shows them on a phone (and on a laptop where they differ), what it
points at and what moves it on. Run: python3 tools/home-isle/lessons_md.py"""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = json.load(open(os.path.join(ROOT, 'game', 'home-isle', 'lessons.json')))
STEP = os.environ.get('LESSONS_STEP', 'step-4')
NEW4 = {'beast', 'thanks', 'blade', 'hurt', 'fight', 'fightTurn', 'wraith'}
if STEP == 'step-3e': D['lessons'] = [l for l in D['lessons'] if l['id'] not in NEW4]      # (step 3e's list, as it was handed back)
KEYS = {'#bJump': 'Space', '#bDash': 'Shift', '#bCast': 'F', '#bSpell': 'V', '#gAct': 'E', '#bGear': 'G', '#bSwap': 'Q'}
POINT = {'#bJump': 'the Jump button', '#bDash': 'the Dash button', '#bCast': 'the Cast button', '#bSpell': 'the chooser (the small button beside Cast)',
         '#gAct': 'the prompt button (Raise, Set my altar, Take, Kindle, Begin the rite, Rest)', '#bGear': 'the Gear button', '#bSwap': 'the Io / Kore button',
         'w:joy': 'a ring where the left thumb goes', 'w:look': 'a ring where the right thumb goes', 'w:camp': 'a marker over the nearest camp altar',
         'w:bridge': 'a marker over her bridge', 'w:drift1foot': "a marker on the practice spot below the Drift's first island", 'w:drift1': "a marker over the Drift's first island",
         'w:island': 'a marker over the highest island', 'w:shrine': 'a marker over the sleeping shrine'}
def point(p):
    if not p: return '(nothing: a step that only tells)'
    out = []
    for q in p.split('|'):
        if q in POINT: out.append(POINT[q])
        elif q.startswith('#gv'): out.append('in the altar view: ' + ('the piece rows' if 'toggle' in q else 'the Basket of yarn' if 'basketOfYarn' in q else 'Set my altar here' if 'set' in q else 'the little map of candle spots' if 'ring' in q else 'Back' if 'back' in q else q))
        elif q.startswith('#gb'): out.append('the Done button after setting')
        elif q.startswith('#gearView'): out.append('in Gear: ' + ('the level bar' if 'gr-lv' in q else 'Your altar' if 'gr-alt' in q else 'the close cross' if 'gr-x' in q else 'a place on her' if 'slot' in q else 'Wear it' if 'wear' in q else 'the thing to wear' if 'pick' in q else "a passive's switch" if 'gr-sw' in q else 'Weave two pieces into one' if 'toWeave' in q else q))
        elif q.startswith('#spellList'): out.append('in the chooser\'s list: ' + (q.split('data-sp=')[1].rstrip(']') if 'data-sp=' in q else 'the spells'))
        else: out.append(q)
    return ' (or, if that is not on screen, '.join(out) + ')' * (len(out) - 1)
TRIG = lambda t: ('a moment after the game begins' if t == 'start' else 'when the "%s" lesson is done or skipped' % t[6:] if t.startswith('after:')
                  else 'the first time this is true: ' + t[3:] if t.startswith('st:') else 'the first time this happens: ' + t[3:])
L = ['# Home Isle, %s: the lessons, as built' % STEP.replace('step-', 'step '), '',
     'Every lesson the page teaches, in order, with its words exactly as the card shows them on a phone. All of it comes from one data file, `game/home-isle/lessons.json`: change a word there and the game changes; no code needs touching. These are proposals: the words are the helper\'s, using Eleven Altars\', Coven\'s and your own names for things.', '',
     'How a lesson behaves: it starts by itself the first time its trigger happens; one shows at a time (others wait in line); each step is one sentence in a small card near the top of the screen, with a pulsing gold ring round the real button, or a gold marker over the thing in the world (an arrow at the screen\'s edge when it is off screen); a step moves on only when you do it (a step that only tells has a "Got it" button); a step about a place you are not at waits with no card and comes back when you are there; "Skip" ends the lesson. Each lesson is shown once and saved. Gear\'s first page ends with "How to play": every lesson met, each can be shown again. On a laptop the card names the key instead (Space, Shift, F, V, E, G, Q).', '',
     '%d lessons, %d steps.' % (len(D['lessons']), sum(len(l['steps']) for l in D['lessons'])), '']
for n, l in enumerate(D['lessons'], 1):
    L.append('## %d. %s' % (n, l['title'])); L.append('')
    L.append('- Starts: ' + TRIG(l['trigger']) + ('.' if not l.get('needs', 'move') or l['trigger'] == 'after:' + l.get('needs', 'move') else ', once the "%s" lesson is done.' % l.get('needs', 'move')))
    if l.get('doneIf'): L.append('- Not shown if already true when it would start: ' + l['doneIf'][3:] + '.')
    if l.get('oldSave'): L.append('- In a save from before the lessons, counted as done if: ' + l['oldSave'] + '.')
    L.append('')
    for k, s in enumerate(l['steps'], 1):
        words = s['say']
        last = (s.get('point') or '').split('|')[-1]
        lap = s.get('keys') or (words + ' (key: %s)' % KEYS[last] if last in KEYS else None)
        L.append('%d. "%s"' % (k, words))
        if lap and lap != words: L.append('   - Laptop: "%s"' % lap)
        L.append('   - Points at: ' + point(s.get('point')) + ('; and a marker: ' + point(s['point2']) if s.get('point2') else '') + ('; the ring shows only ' + {'air': 'while she is in the air', 'falling': 'while she is coming down', 'nearTop': 'near the top of a Moonleap'}[s['when']] if s.get('when') else ''))
        if s.get('where'): L.append('   - Waits (no card) until: ' + s['where'])
        if s.get('glance'): L.append('   - While it shows, the camera looks up at it from just behind her')
        L.append('   - Moves on when: ' + s['done'].replace('|', ' or ').replace('ev:', '').replace('st:', '') + (' (if instead: %s, back to step %d)' % (s['back']['if'][3:], s['back']['to'] + 1) if s.get('back') else ''))
    L.append('')
open(os.path.join(ROOT, 'docs', 'home-isle', STEP, 'lessons.md'), 'w').write('\n'.join(L) + '\n')
print('lessons.md: %d lessons, %d steps' % (len(D['lessons']), sum(len(l['steps']) for l in D['lessons'])))
