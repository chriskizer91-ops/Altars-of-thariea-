#!/usr/bin/env python3
"""make_sheet4.py: Home Isle step 4's proof sheet (part 1: the animals in the world) for the phone: 1080 px wide,
at most 7,900 px tall.
    python3 -I tools/home-isle/make_sheet3e.py
Reads the pictures in docs/home-isle/step-3e/screenshots/ and the results: results-walk.json, results-lesson-pics.json,
results-step-pics.json, results-kore.json, results-glow.json, results-measure-step3e.json (if there),
results-reload-lessons.json. Writes docs/home-isle/step-3e/home-isle-3e-sheet.jpg."""
import glob, json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-4'); SH = os.path.join(OUTD, 'screenshots'); T = os.path.join(REPO, 'tests', 'home-isle')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205)
def J(f):
    p = os.path.join(T, f); return json.load(open(p)) if os.path.exists(p) else {}
BE, BW, ME, BT, LP = J('results-beasts.json'), J('results-beasts-walk.json'), J('results-measure-step4.json'), J('results-beasts-time.json'), J('results-lesson-pics.json')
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
NAMES = {'hound': 'Thornhound', 'stag': 'Rot-Stag', 'stoat': 'Wickstoat', 'cap': 'Glowcap', 'moth': 'Gloam Moth'}
ok = [c for c in BE.get('checks', []) if c['pass']]
parts.append(head('Home Isle · step 4, part 1: the animals', 'Phone, 412 x 915, every tap on the page\'s own buttons. Eleven Altars\' home-valley five, calmed in real time, never killed. Test: %d of %d checks; first-time walk: %s.' % (len(ok), len(BE.get('checks', [])), BW.get('summary', '?'))))
parts.append(head('1. Each animal: cursed, then calmed', 'Above: it has seen Io (violet aura, sparks). Below: calmed, at its thank-you. Taps on Cast and Kore\'s help under each.'))
items = []
for sp in ('hound', 'stag', 'stoat', 'cap', 'moth'):
    b = BE.get('beasts', {}).get(sp, {}); items.append(('beast-%s-cursed' % sp, '%s, cursed' % NAMES[sp]))
for sp in ('hound', 'stag', 'stoat', 'cap', 'moth'):
    b = BE.get('beasts', {}).get(sp, {}); items.append(('beast-%s-freed' % sp, '%s calmed: %s taps on Cast, Kore %s bolts, %s s' % (NAMES[sp], b.get('casts'), b.get('boltsKore'), b.get('seconds'))))
parts += grid(items, 5, cap=14)
shots = BW.get('shots', [])
parts.append(head('2. A first calming, step by step', 'From a fresh start, a first-time player doing only what the card says (it moved to the Thornhound near the start once).'))
parts += grid([(f[:-4], '%d. %s' % (k + 1, w)) for k, (f, i, w) in enumerate(shots)], 3, cap=14)
parts.append(head('3. Blade, and the first and full forms', 'Blade: a gentle strike pushes it back. Bramble Cradle: a lunge sends back thorns, 20% in first form, 33% in full.'))
parts += grid([('beast-blade', 'Kore\'s Blade'), ('beast-thorns-first', 'Bramble Cradle, first form'), ('beast-thorns-full', 'Bramble Cradle, full form (Leather Bracers worn)')], 3, cap=14)
parts.append(head('4. The new lessons', 'Same card, ring and "moves on when done" as the earlier lessons.'))
parts += grid([('lesson-beast', 'A cursed animal'), ('lesson-thanks', 'Calmed'), ('lesson-blade', 'Blade'), ('lesson-hurt', 'Her light')], 4, cap=14)
lines = ['# Numbers']
ph = ME.get('phone', {}); hv = max((r for r in ph.get('rows', []) if isinstance(r, dict)), key=lambda r: r['tris'], default={})
lines.append('Phone, 120 views over the island with the animals on: heaviest %.2f M triangles (limit 2.1 M; 2.01 M before), mean %.2f M.' % (hv.get('tris', 0) / 1e6, ph.get('mean', 0) / 1e6))
pl = BE.get('placing', {}); lines.append('Animals on the island: %s, of them %s cursed; at most 5 awake at once on the Phone (each M7 animal 17,000 to 31,000 triangles).' % (pl.get('total'), pl.get('cursed')))
bt = BT.get('with animals', {}), BT.get('without', {})
if bt[0]: lines.append('Thinking a frame (this machine, software drawing, not the phone): %.1f ms with five animals awake, %.1f ms without. Real frames a second can only be read on the Pixel.' % (bt[0].get('thinkMs', 0), bt[1].get('thinkMs', 0)))
lines.append('Page: %.2f MB, one file, 0 internet requests (15.74 MB before: the four M7 animals add 3.7 MB).' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6))
f = BE.get('forms', {})
if f: lines.append('Bramble Cradle thorns: first form %s, full %s. Lunar Mend: heals %s first, %s full.' % (f['first']['thorns'] and f['first']['thorns']['k'], f['full']['thorns'] and f['full']['thorns']['k'], f['first']['mend'] and round(f['first']['mend']['heal']), f['full']['mend'] and round(f['full']['mend']['heal'])))
parts.append(text_block(lines))
H = sum(p.height for p in parts); sheet = Image.new('RGB', (W, H), BG); y = 0
for p in parts: sheet.paste(p, (0, y)); y += p.height
if H > 7900: sheet = sheet.crop((0, 0, W, 7900))
out = os.path.join(OUTD, 'home-isle-4-sheet.jpg'); sheet.save(out, quality=84); print(out, sheet.size, 'full height', H)
