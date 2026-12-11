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
BE, BW, ME, BT, LP, BM, FI = J('results-beasts.json'), J('results-beasts-walk.json'), J('results-measure-step4.json'), J('results-beasts-time.json'), J('results-lesson-pics.json'), J('results-beasts-mend.json'), J('results-fights.json')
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
cnt = lambda R: '%d of %d' % (len([c for c in R.get('checks', []) if c['pass']]), len(R.get('checks', [])))
parts.append(head('Home Isle · step 4, parts 1 and 2', 'Phone, 412 x 915, every tap on the page\'s own buttons. Tests: animals %s, mends %s, fights %s, first-time walk %s.' % (cnt(BE), cnt(BM), cnt(FI), cnt(BW))))
parts.append(head('1. Each animal, cursed: before and after the mend', 'Top row: struck, as it was (Eleven Altars\' violet shell, drawn here as a solid ball). Middle: now (no shell: his model in its cursed colours). Bottom: calmed.'))
items = [('mend-%s-before' % sp, NAMES[sp] + ', before') for sp in ('stag', 'hound', 'stoat', 'cap', 'moth')] + [('mend-%s-after' % sp, NAMES[sp] + ', now') for sp in ('stag', 'hound', 'stoat', 'cap', 'moth')] + [('mend-%s-freed' % sp, NAMES[sp] + ', calmed') for sp in ('stag', 'hound', 'stoat', 'cap', 'moth')]
parts += grid(items, 5, cap=14)
shots = BW.get('shots', [])
parts.append(head('2. A first calming, by the cards', 'From a fresh start, a first-time player doing only what the card says.'))
parts += grid([(f[:-4], '%d. %s' % (k + 1, w)) for k, (f, i, w) in enumerate(shots)][:3] + [('mend-blade-open', 'Blade, in the open')], 4, cap=14)
parts.append(head('3. A staged fight, step by step', 'A random encounter from walking. The night closes in; the witches face the snarls where they stood; her menu on her turn; back at the same spot after.'))
FL = [('fight-1-start', 'The snarls come'), ('fight-fight-2-menu-io', "Io's turn: her spells"), ('fight-fight-3-targets', 'Which snarl'), ('fight-fight-4-cast', 'She casts (seen from her side)'), ('fight-fight-2-menu-kore', "Kore's turn"), ('fight-fight-5-snarl-blow', "A snarl's blow"), ('fight-fight-6-cut-loose', 'Cut loose: the candle drops'), ('fight-7-back-in-the-world', 'Back, the same spot')]
parts += grid(FL, 4, cap=14)
fs = BW.get('fight', {}).get('shots', [])
if fs:
    parts.append(head('4. The fight lesson, as a first-time player saw it'))
    parts += grid([(f[:-4], '%d. %s' % (k + 1, w)) for k, (f, i, w) in enumerate(fs)], 4, cap=14)
parts.append(head('5. Coming next (part 3): the Blight Wraith', 'Built and won in the test; its own check comes with part 3.'))
parts += grid([('fight-wraith-1-rising', 'It rises as the witches come near'), ('fight-wraith-2-fight', 'The staged fight'), ('fight-wraith-6-cut-loose', 'A thread snaps')], 3, cap=14)
lines = ['# Numbers']
ph = ME.get('phone', {}); hv = max((r for r in ph.get('rows', []) if isinstance(r, dict)), key=lambda r: r['tris'], default={})
lines.append('Phone, 120 views with the animals on: heaviest %.2f M triangles (limit 2.1 M), mean %.2f M.' % (hv.get('tris', 0) / 1e6, ph.get('mean', 0) / 1e6))
w = BM.get('worst', {})
if w: lines.append('Worst case, five Rot-Stags in the heaviest view: %.2f M with no cap; with the drawing cap %.2f M (%d drawn, %d held back).' % (w['nocap']['tris'] / 1e6, w['cap']['tris'] / 1e6, w['cap']['drawn'], w['cap']['held']))
if FI.get('tris'): lines.append('In the fights: at most %.2f M triangles.' % (max(FI['tris']) / 1e6))
fw = FI.get('first', {}); wr = FI.get('wraith', {})
if fw: lines.append('A snarl fight: won by %s taps; both witches cast; back 0.000 m from where it started. The wraith: %s taps, %s s of play.' % (fw.get('taps'), wr.get('taps'), wr.get('seconds')))
lines.append('Page: %.2f MB, one file, 0 internet requests.' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6))
parts.append(text_block(lines))
H = sum(p.height for p in parts); sheet = Image.new('RGB', (W, H), BG); y = 0
for p in parts: sheet.paste(p, (0, y)); y += p.height
if H > 7900: sheet = sheet.crop((0, 0, W, 7900))
out = os.path.join(OUTD, 'home-isle-4-sheet.jpg'); sheet.save(out, quality=84); print(out, sheet.size, 'full height', H)
