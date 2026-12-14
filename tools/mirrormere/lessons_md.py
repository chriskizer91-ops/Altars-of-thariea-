"""lessons_md.py: Mirrormere, step 3 stage C: writes docs/mirrormere/step-3c/lessons.md, the plain list of every lesson on
Mirrormere's page for Christopher to read and mark up, from the data the page is built with (game/mirrormere/mere_lessons.json,
and Home Isle's game/home-isle/lessons.json for the lessons that carry across). Each step's words are given as the card shows
them on a phone and on a laptop; each sentence is marked Home Isle's (word for word) or NEW (a proposal).
    python3 -I tools/mirrormere/lessons_md.py"""
import json, os, sys
sys.dont_write_bytecode = True
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HOME = json.load(open(os.path.join(REPO, 'game', 'home-isle', 'lessons.json')))['lessons']
MERE = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_lessons.json')))['lessons']
OUT = os.path.join(REPO, 'docs', 'mirrormere', 'step-3c', 'lessons.md')
H = {l['id']: l for l in HOME}
HOME_SAYS = {}
for l in HOME:
    for i, s in enumerate(l['steps']): HOME_SAYS.setdefault(s['say'], (l['id'], i))
KEYS = {'#bJump': 'Space', '#bDash': 'Shift', '#bCast': 'F', '#bSpell': 'V', '#gAct': 'E', '#bGear': 'G', '#bSwap': 'Q'}
EV = {'moved': 'she walks', 'looked': 'the view is turned', 'jump': 'she jumps', 'moonleap': 'she Moonleaps', 'glide': 'she glides', 'dash': 'she dashes',
      'swap': 'the other witch is played', 'take': 'something is taken', 'takeGear': 'something to wear is taken', 'spellList': 'the chooser is opened', 'pick': 'a spell is picked',
      'castAny': 'any spell is cast', 'gear:slot': 'a place on her is tapped in Gear', 'gear:wear': '"Wear it" is tapped', 'rest': 'she rests', 'learned': 'a spell becomes hers for good',
      'level': 'a new level comes', 'barStop': 'the bar stops at level 5', 'windEdge': 'the wind at the crater\'s edge pushes her back', 'moonstepOnLake': 'Moonstep first holds her up over deep water',
      'moonstepEnd': 'Moonstep ends', 'greatStand': 'her candles are stood in the great altar\'s holders', 'greatLit': 'the great altar is lit', 'eased': 'she comes near the rim where the wind has eased',
      'stonesPrompt': 'she walks up to the standing stones', 'riteBegin': 'the rite\'s panel is opened', 'rite:stillmere': 'the Rite of the Still Mere is answered',
      'reedbreathOnLand': 'Reedbreath is cast where she is not swimming', 'bed': 'she reaches the lake bed', 'breathEnd': 'Reedbreath\'s breath runs out', 'surfaced': 'she is back up at the surface',
      'sink': 'she sinks', 'villageFound': 'the drowned village is found', 'glint': 'the line "Something glints far down under the water..." is said', 'fell': 'she falls far without gliding',
      'updraft': 'an updraft lifts her'}
ST = {'atCamp': 'she is at a camp altar', 'anyRaised': 'a camp altar is raised', 'campRaised': 'the camp altar is raised', 'pearlsHeld': 'she has the Pearls', 'gearOpen': 'Gear is open',
      'altarViewOpen': '"Your altar" is open', 'pearlsPlanned': 'the Pearls are on the altar\'s plan', 'playScreen': 'Gear is closed', 'setting': 'the altar is being set', 'pearlsSet': 'the altar stands set with the Pearls',
      'notSetting': 'the set card is closed', 'gearClosed': 'Gear is closed', 'isIo': 'Io is played', 'bladesFull': 'Crescent Blades is in its full form', 'nearFindLand': 'she stands at something to take (above the water)',
      'passiveListed': 'Gear lists a passive', 'weaveShown': 'Gear\'s "At the altar" page shows weaving', 'canRest': 'the prompt says Rest', 'swimming': 'she swims in deep water', 'atLakeEdge': 'she stands at the edge of deep water',
      'nearWater': 'she is at the water\'s edge', 'onWater': 'she walks on the water', 'nearGreat': 'she stands at the great altar', 'greatCanLight': 'the great altar can be lit already', 'riteDone': 'the rite is done',
      'nearStones': 'she is at the stones', 'overDeep': 'she swims over water at least 2.5 m deep', 'notUnder': 'she is back up', 'overVillage': 'she swims over the drowned village (not yet found)',
      'villageFound': 'the drowned village is found', 'hasReed': 'Reedbreath is known', 'diving': 'she is under the water', 'nearFindUnder': 'she is under the water at something to take', 'anyUnderTaken': 'something under the water has been taken',
      'greatLit': 'the great altar is lit', 'leftOnce': 'she has left over the rim', 'onBridge': 'she stands on a bridge', 'noBridge': 'no bridge stands', 'ground': 'she is on the ground', 'groundQuiet': 'she is back on the ground',
      'fallingFar': 'she falls fast from high up', 'planHasPiece': 'a piece is on the plan', 'anyMereSet': 'the altar was set at a Mirrormere camp altar', 'anyLearned': 'a spell is hers for good',
      'altarSet': 'the altar is set'}
def ev_words(n):
    if n.startswith('cast:'): return n[5:] + ' is cast'
    if n.startswith('castAir:'): return n[8:] + ' is cast in the air'
    if n.startswith('pick:'): return n[5:] + ' is picked in the chooser'
    if n.startswith('rite:'): return EV.get(n, 'the rite ' + n[5:] + ' is answered')
    return EV.get(n, n)
def st_words(n):
    if n.startswith('inHand:'): return n[7:] + ' is the spell in her hand'
    return ST.get(n, n)
def cond(c):
    out = []
    for p in str(c).split('|'):
        if p == 'ok': out.append('"Got it" is tapped')
        elif p.startswith('ev:'): out.append(ev_words(p[3:]))
        elif p.startswith('st:'): out.append(st_words(p[3:]))
        elif p.startswith('done:'): out.append('the Home Isle lesson "%s" was done' % (H[p[5:]]['title'] if p[5:] in H else p[5:]))
    return ' or '.join(out)
def trig(t):
    out = []
    for p in str(t).split('|'):
        if p == 'start': out.append('the game begins')
        elif p.startswith('after:'): out.append('the lesson "%s" is done' % TITLES.get(p[6:], p[6:]))
        elif p.startswith('ev:'): out.append(ev_words(p[3:]))
        elif p.startswith('st:'): out.append(st_words(p[3:]))
    return ' or '.join(out)
def laptop(s):
    if s.get('keys'): return s['keys']
    pt = s.get('point') or ''
    last = pt.split('|')[-1]
    return s['say'] + (' (key: %s)' % KEYS[last] if last in KEYS else '')
def origin(say, l):
    if say in HOME_SAYS:
        hid, i = HOME_SAYS[say]; return "Home Isle's, word for word (its \"%s\" lesson, step %d)" % (H[hid]['title'], i + 1)
    return '**NEW** (a proposal)'
# the list as the page builds it (mere_lessons.js mereLessonList)
LIST = []
for e in MERE:
    if 'from' in e:
        l = json.loads(json.dumps(H[e['from']]))
        for k in ('trigger', 'needs', 'doneIf', 'oldSave', 'known', 'under', 'cut'):
            if k in e: l[k] = e[k]
        if 'only' in e: l['steps'] = [l['steps'][i] for i in e['only']]
        for i, o in (e.get('stepsOver') or {}).items(): l['steps'][int(i)].update(o)
        for i, o in (e.get('words') or {}).items():
            l['steps'][int(i)].update(o)
            if 'keys' not in o: l['steps'][int(i)].pop('keys', None)
        l['_from'] = e; LIST.append(l)
    else: LIST.append(dict(e))
TITLES = {l['id']: l['title'] for l in LIST}
lines = ['# Mirrormere: every lesson on the page (step 3 stage C, Dec 13, 2026)', '',
         'Christopher (Dec 10): "I do think the game should walk a player through with instructions, at least the first time you encounter a new mechanic or a new part of the game."', '',
         'This is the list for you to read and mark up. It is written from the very data the page is built with (`game/mirrormere/mere_lessons.json`), so what is here is what the cards say. Every sentence is marked either **Home Isle\'s, word for word** or **NEW** (a proposal: change any of them; the words live in that one file and can be changed without touching anything else).', '',
         'How the cards behave (the same as on Home Isle): one small card near the top, one sentence a step, a gold ring round the real button or a gold marker over the place in the world, a small Skip, and "Got it" only on a step that just tells. A step moves on when she does the thing. Each lesson shows once and is saved; Gear\'s first page ends with "How to play", which lists every lesson met and shows any of them again.', '',
         'On Mirrormere, too:', '',
         '- **Under the water** only two lessons can show ("Under the water" and "Taking a find under the water"): one short sentence a step, never "Got it". Every other card waits until she is back up, so a card never costs her her 40 seconds of breath.',
         '- **No card while the rite\'s panel is open**, and a card never stands over the three standing stones; it moves aside or below them.',
         '- **A card never stands over either witch** on the play screen; it moves to the side (on a laptop) or up.',
         '- **On a laptop** "Got it" also answers to Enter; with Gear open the card stands beside Gear\'s panel, not over its words.',
         '- **A player coming from Home Isle** (the same browser holds Home Isle\'s save with its lessons) is not taught Home Isle\'s lessons again. `?lessons=new` on the address forgets that, for testing as a brand-new player.', '',
         'On a phone the card shows the "phone" words; on a laptop the "laptop" words (Home Isle\'s rule: where no laptop words are written, the phone words with the key in brackets).', '']
n_home = n_new = 0
for k, l in enumerate(LIST, 1):
    kind = "Home Isle's lesson, brought across" if '_from' in l else "Mirrormere's own"
    lines += ['## %d. %s' % (k, l['title']), '']
    lines.append('- **Kind:** %s%s' % (kind, ' (its words changed in one step: see below)' if '_from' in l and l['_from'].get('words') else ''))
    lines.append('- **What starts it:** %s%s' % (trig(l['trigger']), (' (only once "%s" is done)' % TITLES.get(l['needs'], l['needs'])) if l.get('needs') else ''))
    if l.get('doneIf'): lines.append('- **Not shown if, when it would start,** %s' % cond(l['doneIf']))
    if l.get('known'): lines.append('- **Not shown to a player who did Home Isle\'s "%s" lesson**' % H[l['known']]['title'])
    if l.get('under'): lines.append('- **Shows under the water** (one short sentence a step, no "Got it")')
    if l.get('cut'): lines.append('- **Comes in before the card already showing** (that one comes back after)')
    lines += ['', '| Step | On a phone | On a laptop | What moves it on | Words |', '|---|---|---|---|---|']
    for i, s in enumerate(l['steps']):
        o = origin(s['say'], l)
        if '_from' in l and str(i) in (l['_from'].get('words') or {}):
            hs = H[l['_from']['from']]['steps'][(l['_from'].get('only') or list(range(99)))[i]]['say']; o = '**NEW** (a proposal; Home Isle\'s reads: "%s")' % hs
        if 'NEW' in o: n_new += 1
        else: n_home += 1
        extra = []
        if s.get('where'): extra.append('waits, with no card, until ' + st_words(s['where']))
        if s.get('skipIf'): extra.append('passed over if ' + cond(s['skipIf']))
        if s.get('point', '') in ('w:joy', 'w:look'): extra.append('on a phone, a marker where the thumb goes')
        elif s.get('point', '').startswith('w:'): extra.append('a marker over the place')
        mv = cond(s['done']) + ('; ' + '; '.join(extra) if extra else '')
        lap = laptop(s) if not s.get('keys') or s['keys'] != s['say'] else s['say']
        lines.append('| %d | %s | %s | %s | %s |' % (i + 1, s['say'].replace('|', '/'), lap.replace('|', '/'), mv, o))
    lines.append('')
lines += ['## Counts', '', '- %d lessons on the page: %d brought across from Home Isle, %d Mirrormere\'s own.' % (len(LIST), sum(1 for l in LIST if '_from' in l), sum(1 for l in LIST if '_from' not in l)),
          '- %d steps: %d with Home Isle\'s words (word for word), %d with NEW words (proposals).' % (n_home + n_new, n_home, n_new), '',
          '## Home Isle\'s lessons that are not on Mirrormere', '']
NOT = {'altar': 'Mirrormere\'s "Your altar came with you" takes its place: the altar is already set when they arrive; raising and setting are taught there in Home Isle\'s own words.',
       'shrine': 'no shrines on Mirrormere', 'castShrine': 'no shrines on Mirrormere', 'rite': 'it speaks of a shrine; Mirrormere\'s "The standing stones" takes its place',
       'barStop': 'it names Home Isle and level 3; Mirrormere\'s "The bar stops" says level 5 and the rite', 'updraft': 'no updraft wells on Mirrormere',
       'basket': 'the Basket of yarn\'s work is done: Threadbridge is Kore\'s for good when they arrive; its last two steps are Mirrormere\'s "Kore\'s bridge of thread"',
       'climb': 'the Drift is on Home Isle', 'island': 'the Drift\'s highest island is on Home Isle', 'rite:windcall': 'Windcall is not theirs on arriving', 'rite:vinecall': 'Vinecall is not theirs on arriving',
       'greatLit': 'its second step names Home Isle\'s north-east edge, and its first speaks of clusters that are not new here; Mirrormere\'s "The great altar lit" takes its place',
       'wind': 'it speaks of the sea and the island; Mirrormere\'s "The wind at the edge" takes its place', 'wayOut': 'it says to glide out over the sea; Mirrormere\'s "The way on" takes its place',
       'beast': 'no animals on Mirrormere until step 4', 'thanks': 'no animals until step 4', 'blade': 'no animals until step 4', 'hurt': 'no animals until step 4', 'fight': 'no fights until step 4',
       'wraith': 'the Blight Wraith is Home Isle\'s', 'bossPick': 'no gate boss on Mirrormere until step 4', 'wraithLost': 'the Blight Wraith is Home Isle\'s'}
carried = {l['_from']['from'] for l in LIST if '_from' in l}
for l in HOME:
    if l['id'] not in carried: lines.append('- **%s**: %s' % (l['title'], NOT.get(l['id'], '')))
lines.append('')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w').write('\n'.join(lines) + '\n')
print('wrote', OUT, len(LIST), 'lessons', n_home + n_new, 'steps', n_home, 'Home Isle', n_new, 'new')
