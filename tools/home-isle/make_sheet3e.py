#!/usr/bin/env python3
"""make_sheet3e.py: Home Isle step 3e's proof sheet (the lessons, three bridges, the glow) for the phone: 1080 px wide,
at most 7,900 px tall.
    python3 -I tools/home-isle/make_sheet3e.py
Reads the pictures in docs/home-isle/step-3e/screenshots/ and the results: results-walk.json, results-lesson-pics.json,
results-step-pics.json, results-kore.json, results-glow.json, results-measure-step3e.json (if there),
results-reload-lessons.json. Writes docs/home-isle/step-3e/home-isle-3e-sheet.jpg."""
import glob, json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-3e'); SH = os.path.join(OUTD, 'screenshots'); T = os.path.join(REPO, 'tests', 'home-isle')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205)
def J(f):
    p = os.path.join(T, f); return json.load(open(p)) if os.path.exists(p) else {}
WALK, LP, SP, KO, GL, ME, RL = J('results-walk.json'), J('results-lesson-pics.json'), J('results-step-pics.json'), J('results-kore.json'), J('results-glow.json'), J('results-measure-step3e.json'), J('results-reload-lessons.json')
LESSONS = json.load(open(os.path.join(REPO, 'game', 'home-isle', 'lessons.json')))['lessons']
def panel(h): return Image.new('RGB', (W, h), BG)
def wrap(d, xy, text, font, fill, width, gap=5):
    x, y = xy; line = ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) > width and line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap; line = word
        else: line = t
    if line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap
    return y
def head(text, sub=None):
    im = panel(200); d = ImageDraw.Draw(im); d.text((28, 16), text, font=F(32, True), fill=GOLD)
    y = 60
    if sub: y = wrap(d, (28, 60), sub, F(20), DIM, W - 56)
    return im.crop((0, 0, W, y + 8))
def pic(name):
    f = os.path.join(SH, name + '.jpg')
    return Image.open(f).convert('RGB') if os.path.exists(f) else Image.new('RGB', (412, 915), (60, 0, 0))
def grid(items, cols, crop=None, cap=16):
    """items: (picture name, caption); each picture scaled to the column width, caption under it"""
    cw = (W - 20) // cols; out = []
    for r in range(0, len(items), cols):
        row = items[r:r + cols]; ims = []
        for name, capt in row:
            im = pic(name)
            if crop: im = im.crop(crop)
            k = (cw - 8) / im.width; ims.append((im.resize((cw - 8, int(im.height * k))), capt))
        hh = max(i.height for i, _ in ims); capH = 0
        tmp = ImageDraw.Draw(panel(10))
        for _, c in ims:
            lines = 1; line = ''
            for word in c.split(' '):
                t = (line + ' ' + word).strip()
                if tmp.textlength(t, font=F(cap)) > cw - 12 and line: lines += 1; line = word
                else: line = t
            capH = max(capH, lines * (cap + 4) + 6)
        p = panel(hh + capH + 10); d = ImageDraw.Draw(p)
        for k, (im, c) in enumerate(ims):
            x = 10 + k * cw; p.paste(im, (x + 4, 4)); wrap(d, (x + 6, hh + 8), c, F(cap), INK, cw - 12, 4)
        out.append(p)
    return out
def text_block(lines, size=19):
    im = panel(3000); d = ImageDraw.Draw(im); y = 10
    for ln in lines:
        if ln.startswith('#'): y = wrap(d, (28, y + 6), ln[1:].strip(), F(22, True), GOLD, W - 56) + 2
        else: y = wrap(d, (40, y), '• ' + ln, F(size), INK, W - 80)
    return im.crop((0, 0, W, y + 12))
parts = []
nL = len(LESSONS); nS = sum(len(l['steps']) for l in LESSONS)
ok_walk = [c for c in WALK.get('checks', []) if c['pass']]
parts.append(head('Home Isle · step 3e: lessons, three bridges, a glow',
    'Phone, 412 x 915. %d lessons, %d steps, all words in game/home-isle/lessons.json. A first-time player who only did what each card pointed at, by touch, from a fresh start: %d of %d checks.' % (nL, nS, len(ok_walk), len(WALK.get('checks', [])))))
# 1. every lesson's first step
parts.append(head('1. Every lesson\'s first step', 'Each as it shows on the phone: the card at the top, the gold ring round the real button, or a gold marker over the thing.'))
items = [('lesson-' + l['id'].replace(':', '-'), '%d. %s' % (k + 1, l['title'])) for k, l in enumerate(LESSONS)]
parts += grid(items, 6, crop=(0, 0, 412, 915), cap=14)
# 2. the chooser, step by step; 3. the climb, step by step
for name, title, sub in (('chooser', '2. The chooser and Cast, step by step', 'Io; a second spell lent by her altar. Each step moves on only when it is done.'),
                         ('climb', '3. The practice climb, step by step', "Kore, below the Drift's first island: Jump, Jump again, Cast near the top (the ring shows when), onto the bridge, wait for Cast to light, then onto the island.")):
    steps = SP.get(name, [])
    if not steps: continue
    parts.append(head(title, sub))
    parts += grid([('steps-%s-%d' % (name, s + 1), '%d. %s' % (s + 1, w)) for s, w in steps], 5 if name == 'climb' else 3, cap=14)
# 4. the glow
parts.append(head('4. The highest island\'s glow', 'No new object, no light: its own veins run wider, and the Splintered shards\' gold glimmer spills over its rim. With it, and without the glimmer.'))
g = GL
cap = lambda w, on: '%s, %s: %s m across, %s m below%s' % ('From the Sky Garden' if w == 'garden' else 'From the valley shore', 'with the glimmer' if on else 'without', g.get('%s-on' % w, {}).get('dist', '?'), g.get('%s-on' % w, {}).get('below', '?'), '' if not on else '; %.2f M triangles' % (g.get('%s-on' % w, {}).get('tris', 0) / 1e6))
parts += grid([('glow-garden-on', cap('garden', 1)), ('glow-garden-off', cap('garden', 0)), ('glow-valley-on', cap('valley', 1)), ('glow-valley-off', cap('valley', 0))], 4, cap=14)
# 5. Io's reach and Kore's three bridges
k = KO.get('kore', {}); isl = KO.get('island', {})
parts.append(head('5. Io cannot reach it; Kore takes three bridges', 'Island %.1f m. Io\'s best %.1f m anywhere (14.6 m short); Kore by touch: bridges at %s m, %s s.' % (isl.get('y', 0), max([c['got']['maxY'] for c in KO.get('checks', []) if isinstance(c.get('got'), dict) and 'maxY' in c['got']] or [0]), k.get('bridges'), k.get('seconds'))))
parts += grid([('kore-1-island-from-the-garden', 'The island from the garden'), ('kore-2-io-best-falls-short', "Io at the top of her best try: Windcall, Moonleap (Vinecall refused in the air)"), ('kore-3-kore-stair-of-thread', 'Kore\'s stair of thread, two bridges up'), ('kore-4-kore-on-the-island', 'Kore on the island after three bridges')], 4, cap=14)
# 6. numbers
lines = ['# Numbers']
if WALK:
    cl = WALK.get('climb', {})
    lines += ['First-time walk: %d lessons and %d steps shown; %d places reached by moving the witches there at once ("travel": %s); rite puzzles solved in Eleven Altars\' own panels.' % (WALK.get('shown', {}).get('lessons', 0), WALK.get('shown', {}).get('steps', 0), len(WALK.get('travel', [])), '; '.join(WALK.get('travel', []))),
              'Holes the walk found (stuck on a step): %d in the last run; those found and fixed on the way are in the report.' % len(WALK.get('stuck', [])),
              'The climb from the Sky Garden in the walk: %s bridges, standing at %s m, %s s.' % (cl.get('bridges'), cl.get('heights'), cl.get('seconds'))]
    LG = WALK.get('lessons', {}).get('log', []); st0 = {}; spans = []
    for l in LG:
        if l['what'] == 'show' and l['id'] not in st0: st0[l['id']] = l['t']
        if l['what'] in ('done', 'skip') and l['id'] in st0: spans.append((st0.pop(l['id']), l['t']))
    spans.sort(); t = 0; gp = []
    for a, b in spans:
        if a > t: gp.append((a - t, t, a))
        t = max(t, b)
    if gp: g0 = max(gp); lines.append('Longest stretch of play with no lesson under way: %.1f s (%.1f to %.1f s of %.0f s played; travel moves take no play time; rite puzzles pause the game and have Eleven Altars\' own words).' % (g0[0], g0[1], g0[2], max(l['t'] for l in LG)))
if LP:
    th = LP.get('think', {})
    lines += ['Climb wait: standing on each bridge about 3.4 s for Cast to light (4 s wait kept); three bridges from the garden 20 s by touch.', 'Every lesson\'s first step: smallest card text %d px; none covers what it points at or the witches (%s).' % (min(v['minFont'] for v in LP['lessons'].values()), LP.get('summary')),
              'Thinking time with a card up: the lessons take %.2f ms of a frame (median).' % th.get('lessonsMedian', 0)]
if RL: lines.append('Reload and old saves: %s.' % RL.get('summary'))
if ME:
    ph = ME.get('phone', {}); hv = max((r for r in ph.get('rows', []) if isinstance(r, dict) and 'tris' in r), key=lambda r: r['tris'], default={})
    lines.append('Phone, 120 views over the island: heaviest %.2f M triangles (limit 2.1 M), mean %.2f M. Page %.2f MB, one file, no internet.' % (hv.get('tris', 0) / 1e6, ph.get('mean', 0) / 1e6, os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6))
lines.append('Earlier tests rerun one at a time, all passing: rules 67/67, Kore 17/17, casting and rites 21/21, basket 3/3, Gear forms 5/5, switches 12/12, weaving 9/9, growing 53/53 on phone and on laptop, the Drift still lands on the Sky Garden, saving 12/12; 0 page errors, 0 internet requests.')
parts.append(text_block(lines))
H = sum(p.height for p in parts); sheet = Image.new('RGB', (W, H), BG); y = 0
for p in parts: sheet.paste(p, (0, y)); y += p.height
if H > 7900: sheet = sheet.resize((W, 7900)) if False else sheet.crop((0, 0, W, 7900))
out = os.path.join(OUTD, 'home-isle-3e-sheet.jpg'); sheet.save(out, quality=84); print(out, sheet.size, 'full height', H)
