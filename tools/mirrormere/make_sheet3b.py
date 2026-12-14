#!/usr/bin/env python3
"""make_sheet3b.py: Mirrormere step 3 stage B's sheet, docs/mirrormere/step-3b/sheet.jpg (1080 wide, for the phone): the
pictures on the Laptop setting (1280 x 720) in the order a player meets them, two to a row with a caption each, then the
Phone setting's (412 x 915), four to a row. Pictures from docs/mirrormere/step-3b/screenshots/ (cast_3b.py's laptop-*.jpg,
shots_3b.py's shots-*.jpg).
    python3 -I tools/mirrormere/make_sheet3b.py"""
import os, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
D = os.path.join(REPO, 'docs', 'mirrormere', 'step-3b'); SH = os.path.join(D, 'screenshots')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W, PAD = 1080, 10
BG = (22, 14, 32); INK = (240, 232, 246); GOLD = (240, 201, 122); DIM = (190, 176, 208)
def find(prefix):
    for f in sorted(os.listdir(SH)):
        if f.startswith(prefix): return os.path.join(SH, f)
    return None
LAPTOP = [  # (file starts with, caption)
    ('laptop-01-', 'The chooser beside Cast: each spell and where it comes from'),
    ('shots-laptop-crescent-blades-first', 'Crescent Blades, first form: 3 moon blades'),
    ('shots-laptop-crescent-blades-full', 'Crescent Blades, full form (the Pearls set): 5'),
    ('shots-laptop-crescent-cut', 'Crescent Cut (the Heron-Bill Knife worn): a thrown crescent'),
    ('laptop-05-', 'Undertow: a bolt in the Tide colours'),
    ('shots-laptop-silverleaf', 'Silverleaf Salve, full form: two rings, silver leaves'),
    ('laptop-07-', 'Moonstep: walking on the Mirror toward the island'),
    ('laptop-08-', 'The great altar\'s line names the rite'),
    ('laptop-09-', 'Walking up to the standing stones: "Begin the rite"'),
    ('laptop-10-', 'The Rite of the Still Mere, unsolved'),
    ('laptop-11-', 'Solved: Reedbreath learned, both witches'),
    ('laptop-12-', 'The stones answered: their silver glows'),
    ('laptop-13-', 'Casting Reedbreath over the drowned village'),
    ('laptop-14-', 'Under 1: from the surface, looking down as she sinks'),
    ('laptop-15-', 'Under 2: sinking, the camera following'),
    ('laptop-16-', 'Under 3: on the lake bed, Kore beside her'),
    ('laptop-17-', 'Under 4: in the drowned village (houses, the chest)'),
    ('laptop-18-', '"Take the Heron skull" on the lake bed'),
    ('laptop-19-', 'The Heron skull taken'),
    ('shots-laptop-under-looking-up', 'Under 5: on the bed at the island\'s foot, looking up'),
    ('shots-laptop-under-pillar-foot', 'A broken pillar\'s foot from below (a picture\'s camera)'),
]
PHONE = [('shots-phone-chooser', 'The chooser'), ('shots-phone-crescent', 'Crescent Blades'), ('shots-phone-rite', 'The rite\'s panel'), ('shots-phone-under', 'In the drowned village')]

def main():
    tiles = []
    cw = (W - 3 * PAD) // 2; ch = int(cw * 720 / 1280); cap = 26
    for pre, txt in LAPTOP:
        p = find(pre)
        if p: tiles.append((Image.open(p).convert('RGB').resize((cw, ch), Image.LANCZOS), txt))
        else: print('missing', pre)
    pw = (W - 5 * PAD) // 4; ph = int(pw * 915 / 412)
    ptiles = []
    for pre, txt in PHONE:
        p = find(pre)
        if p: ptiles.append((Image.open(p).convert('RGB').resize((pw, ph), Image.LANCZOS), txt))
        else: print('missing', pre)
    head = 120; rows = (len(tiles) + 1) // 2
    H = head + rows * (ch + cap + PAD) + 50 + (ph + cap + PAD) + PAD
    out = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(out)
    dr.text((PAD + 4, 14), 'Mirrormere, step 3 stage B (Dec 13)', font=F(34, True), fill=GOLD)
    dr.text((PAD + 4, 60), 'Casting in the world, Moonstep on the lake, the Rite of the Still Mere,', font=F(20), fill=INK)
    dr.text((PAD + 4, 86), 'Reedbreath and the dive to the drowned village. Laptop setting (1280 x 720) first.', font=F(20), fill=INK)
    y = head
    for i, (im, txt) in enumerate(tiles):
        x = PAD + (i % 2) * (cw + PAD)
        if i and i % 2 == 0: y += ch + cap + PAD
        out.paste(im, (x, y)); dr.text((x + 4, y + ch + 4), txt, font=F(15), fill=DIM)
    y += ch + cap + PAD
    dr.text((PAD + 4, y + 10), 'Phone setting (412 x 915)', font=F(24, True), fill=GOLD); y += 50
    for i, (im, txt) in enumerate(ptiles):
        x = PAD + i * (pw + PAD); out.paste(im, (x, y)); dr.text((x + 4, y + ph + 4), txt, font=F(15), fill=DIM)
    out.save(os.path.join(D, 'sheet.jpg'), quality=86); print('sheet', out.size)

if __name__ == '__main__':
    main()
