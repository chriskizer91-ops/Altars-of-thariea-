"""make_sheet3c.py: Mirrormere, step 3 stage C: docs/mirrormere/step-3c/sheet.jpg (1080 wide): every lesson card, Laptop first
(1280 x 720 pictures, two to a row), then the Phone (412 x 915, four to a row), in the order the lessons stand on the page;
then a few pictures from the play-throughs (no card while the rite's panel is open; Gear's "How to play").
    python3 -I tools/mirrormere/make_sheet3c.py"""
import json, os, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SH = os.path.join(REPO, 'docs', 'mirrormere', 'step-3c', 'screenshots')
OUT = os.path.join(REPO, 'docs', 'mirrormere', 'step-3c', 'sheet.jpg')
HOME = {l['id']: l for l in json.load(open(os.path.join(REPO, 'game', 'home-isle', 'lessons.json')))['lessons']}
ids, titles = [], {}
for e in json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_lessons.json')))['lessons']:
    i = e.get('from') or e['id']; ids.append(i); titles[i] = (HOME[e['from']]['title'] if 'from' in e else e['title'])
WIDTH = 1080
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
except Exception: F = FB = ImageFont.load_default()
blocks = []
def heading(t):
    im = Image.new('RGB', (WIDTH, 46), (20, 12, 30)); ImageDraw.Draw(im).text((12, 10), t, fill=(240, 201, 122), font=FB); blocks.append(im)
def grid(items, cols):
    w = WIDTH // cols
    for k in range(0, len(items), cols):
        row = items[k:k + cols]; ims = []
        for f, label in row:
            im = Image.open(f); h = int(im.height * w / im.width); ims.append((im.resize((w, h)), label))
        hh = max(i.height for i, _ in ims) + 26; R = Image.new('RGB', (WIDTH, hh), (10, 6, 16)); d = ImageDraw.Draw(R)
        for j, (im, label) in enumerate(ims): R.paste(im, (j * w, 26)); d.text((j * w + 6, 4), label, fill=(255, 236, 190), font=F)
        blocks.append(R)
for setting, cols in (('laptop', 2), ('phone', 4)):
    heading('%s: every lesson card (%s)' % (setting.capitalize(), '1280 x 720, keys and mouse' if setting == 'laptop' else '412 x 915, touch'))
    items = []
    for n, i in enumerate(ids, 1):
        f = os.path.join(SH, 'pic-%s-%s.jpg' % (setting, i.replace(':', '-')))
        if os.path.exists(f): items.append((f, '%d. %s' % (n, titles[i])))
    grid(items, cols)
heading('From the play-throughs')
extra = [(os.path.join(SH, f), t) for f, t in (('laptop-rite-panel-no-card.jpg', 'Laptop: the rite\'s panel, no card'), ('laptop-how-to-play.jpg', 'Laptop: Gear, How to play'))]
grid([x for x in extra if os.path.exists(x[0])], 2)
extra = [(os.path.join(SH, f), t) for f, t in (('phone-rite-panel-no-card.jpg', 'Phone: the rite, no card'), ('phone-how-to-play.jpg', 'Phone: How to play'), ('phone-mere-dive-0.jpg', 'Phone: under the water'), ('phone-mere-takeUnder-0.jpg', 'Phone: Take, under the water'))]
grid([x for x in extra if os.path.exists(x[0])], 4)
H = sum(b.height for b in blocks); sheet = Image.new('RGB', (WIDTH, H), (10, 6, 16)); y = 0
for b in blocks: sheet.paste(b, (0, y)); y += b.height
sheet.save(OUT, quality=84); print('wrote', OUT, sheet.size)
