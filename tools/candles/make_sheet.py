"""candles-sheet.jpg: one proof picture for a phone (1080 wide). His picture beside each model from the same angle;
each model from front, side, back and three-quarter; the three at the same scale; true size and great-altar size
beside a 1.7 m figure outline; the flames lit at dusk; the numbers.

Run after candles.py:   python3 -I make_sheet.py
"""
import sys as _s; _s.dont_write_bytecode = True  # never leave caches in his other tool folders
import os, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render_candles import run

REPO = os.path.dirname(os.path.dirname(HERE))
A = os.path.join(REPO, "assets", "3d", "candles")
OLD = os.path.join(REPO, "assets", "3d", "items-01-17", "02-Home-altar", "16-drip-candles-in-lilac-wax.glb")
PIC = os.path.join(REPO, "assets", "2d", "item-art-01-17", "02-Home-altar", "16-drip-candles-in-lilac-wax.png")
WORK = "/home/claude/work/candles-model"
R = os.path.join(WORK, "sheet"); os.makedirs(R, exist_ok=True)
IDS = ["drip-candle-1", "drip-candles-2", "drip-candles-3"]
GREAT = 3.0                 # proposal: a great altar shows the same model 3 times as big
BG = (29, 22, 38); DUSK = "#151022"
W = 1080
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f_t, f_h, f_b, f_s = ImageFont.truetype(FB, 40), ImageFont.truetype(FB, 30), ImageFont.truetype(F, 25), ImageFont.truetype(F, 21)
INFO = {i: json.load(open(os.path.join(WORK, i + ".json"))) for i in IDS}
BR = json.load(open(os.path.join(WORK, "brightness.json")))
NAMES = {"drip-candle-1": "One candle", "drip-candles-2": "Two candles", "drip-candles-3": "Three candles"}
FROM = {"drip-candle-1": "the tall candle (back left in his picture). Bare wax.",
        "drip-candles-2": "the tall and the middle candle. The rope is kept.",
        "drip-candles-3": "all three, the same shape as before. Rope, bow, sprig, charm."}


def renders():
    jobs = []
    for i in IDS:
        g = os.path.join(A, i + ".glb")
        jobs.append(dict(glb=g, views=["pic", "front", "right", "back", "three"], out=f"{R}/{i}", opts=dict(size=540)))
        jobs.append(dict(glb=g, views=["front"], out=f"{R}/{i}_scale", opts=dict(size=720, fixed=[0, 0.14, 0, 0.15])))
        jobs.append(dict(glb=g, views=["pic"], out=f"{R}/{i}_dusk", opts=dict(size=360, light="page", halo=True, bg=DUSK,
                                                                               fixed=[0, 0.13, 0, 0.15])))
    jobs.append(dict(glb=OLD, views=["pic"], out=f"{R}/old_today", opts=dict(size=360, light="page", pagefix=False, bg=DUSK,
                                                                           fixed=[0, 0.13, 0, 0.15])))
    jobs.append(dict(glb=os.path.join(A, IDS[2] + ".glb"), views=["pic"], out=f"{R}/new_today",
                     opts=dict(size=360, light="page", pagefix=False, bg=DUSK, fixed=[0, 0.13, 0, 0.15])))
    jobs.append(dict(glb=os.path.join(A, IDS[2] + ".glb"), views=["pic"], out=f"{R}/new_fixed",
                     opts=dict(size=360, light="page", bg=DUSK, fixed=[0, 0.13, 0, 0.15])))
    P = [3.0, 1.5, 62]     # 3 m away, eyes at 1.5 m, the page's 62 degree view; the page's ground candle scale 1.5
    jobs.append(dict(glb=OLD, views=["front"], out=f"{R}/far_old", opts=dict(size=412, light="page", pagefix=False, bg=DUSK, scale=1.5, persp=P)))
    jobs.append(dict(glb=os.path.join(A, IDS[2] + ".glb"), views=["front"], out=f"{R}/far_new_nohalo",
                     opts=dict(size=412, light="page", bg=DUSK, scale=1.5, persp=P)))
    jobs.append(dict(glb=os.path.join(A, IDS[2] + ".glb"), views=["front"], out=f"{R}/far_new",
                     opts=dict(size=412, light="page", halo=True, haloK=8.0, bg=DUSK, scale=1.5, persp=P)))
    run(jobs)


def text(d, xy, s, f, fill=(240, 232, 248)):
    d.text(xy, s, font=f, fill=fill)


def wrap(d, x, y, s, f, width, fill=(225, 215, 235), gap=6):
    words = s.split(); line = ""
    for w_ in words:
        t = (line + " " + w_).strip()
        if d.textlength(t, font=f) > width and line:
            d.text((x, y), line, font=f, fill=fill); y += f.size + gap; line = w_
        else:
            line = t
    if line:
        d.text((x, y), line, font=f, fill=fill); y += f.size + gap
    return y


def crop_sq(im, frac=0.86):
    w, h = im.size; s = int(w * frac); o = (w - s) // 2
    return im.crop((o, o, o + s, o + s))


def figure(d, x, base, hpx, col=(200, 200, 215)):
    """A plain 1.7 m standing figure outline: head, neck, body, arms, legs (metres scaled to hpx)."""
    u = hpx / 1.7
    P = lambda dx, h: (x + dx * u, base - h * u)
    r = 0.105
    d.ellipse([x - r * u, base - 1.70 * u, x + r * u, base - (1.70 - 2 * r) * u], outline=col, width=3)
    body = [P(-0.05, 1.49), P(-0.05, 1.45), P(-0.21, 1.42), P(-0.25, 1.36), P(-0.27, 0.86), P(-0.22, 0.86),
            P(-0.19, 1.25), P(-0.17, 0.95), P(-0.14, 0.02), P(-0.03, 0.02), P(0.0, 0.80), P(0.03, 0.02),
            P(0.14, 0.02), P(0.17, 0.95), P(0.19, 1.25), P(0.22, 0.86), P(0.27, 0.86), P(0.25, 1.36),
            P(0.21, 1.42), P(0.05, 1.45), P(0.05, 1.49)]
    d.line(body + [body[0]], fill=col, width=3, joint="curve")


def main():
    if "--no-render" not in sys.argv:
        renders()
    blocks = []
    # ---- title
    im = Image.new("RGB", (W, 250), BG); d = ImageDraw.Draw(im)
    text(d, (40, 30), "Drip candles in lilac wax", f_t)
    y = wrap(d, 40, 90, "One, two and three candles, all cut from his one picture by the same method as his group "
             "model. Sculpts of 1.3 to 4.5 million triangles, baked onto small game models. Flames are their own "
             "parts and glow. Sizes are proposals.", f_b, W - 80)
    blocks.append(im.crop((0, 0, W, y + 20)))
    # ---- his picture beside each model, same angle
    pic = Image.open(PIC).convert("RGB")
    for i in IDS:
        im = Image.new("RGB", (W, 640), BG); d = ImageDraw.Draw(im)
        text(d, (40, 20), NAMES[i], f_h)
        wrap(d, 40, 62, "From " + FROM[i], f_s, W - 80)
        p = pic.resize((500, 500), Image.LANCZOS); im.paste(p, (30, 120))
        m = crop_sq(Image.open(f"{R}/{i}_pic.png"), 0.97).resize((500, 500), Image.LANCZOS); im.paste(m, (550, 120))
        text(d, (40, 600), "His picture", f_s, (190, 180, 205)); text(d, (560, 600), "The model, same angle", f_s, (190, 180, 205))
        blocks.append(im)
        # four views
        im = Image.new("RGB", (W, 330), BG); d = ImageDraw.Draw(im)
        for k, v in enumerate(["front", "right", "back", "three"]):
            m = crop_sq(Image.open(f"{R}/{i}_{v}.png"), 0.9).resize((262, 262), Image.LANCZOS)
            im.paste(m, (8 + k * 268, 10))
            lab = {"front": "Front", "right": "Side", "back": "Back", "three": "Three-quarter"}[v]
            text(d, (8 + k * 268 + 10, 282), lab, f_s, (190, 180, 205))
        blocks.append(im)
    # ---- the three at the same scale
    im = Image.new("RGB", (W, 470), BG); d = ImageDraw.Draw(im)
    text(d, (40, 20), "The three at the same scale", f_h)
    for k, i in enumerate(IDS):
        m = Image.open(f"{R}/{i}_scale_front.png").resize((350, 350), Image.LANCZOS)
        im.paste(m, (15 + k * 352, 70))
        hcm = INFO[i]["size_m"][1] * 100
        text(d, (30 + k * 352, 425), f"{NAMES[i]}: {hcm:.1f} cm", f_s, (210, 200, 225))
    blocks.append(im)
    # ---- true size and great-altar size beside a 1.7 m figure
    H2 = 780; base = 700; ppm = 330.0       # pixels per metre on this panel
    im = Image.new("RGB", (W, H2), BG); d = ImageDraw.Draw(im)
    text(d, (40, 20), f"True size and great-altar size (x{GREAT:g})", f_h)
    wrap(d, 40, 62, f"Beside a 1.7 m figure outline. Left of each pair: true size. Right: {GREAT:g} times bigger.", f_s, W - 80)
    figure(d, 100, base, 1.7 * ppm)
    text(d, (70, base + 12), "1.7 m", f_s, (200, 200, 215))
    src_ppm = 720 / 0.30                    # the scale renders: 0.30 m across 720 px, ground 0.29 m from the top
    x = 210
    for i in IDS:
        m = Image.open(f"{R}/{i}_scale_front.png").convert("RGB")
        x0 = x
        for k in (1.0, GREAT):
            s_ = ppm * k / src_ppm
            n = max(1, int(round(720 * s_)))
            mm = m.resize((n, n), Image.LANCZOS)
            a_ = np.asarray(mm).astype(int)
            mask = Image.fromarray(((np.abs(a_ - np.array(BG)).sum(-1) > 10) * 255).astype(np.uint8))
            wpx = INFO[i]["size_m"][0] * k * ppm
            xc = x + wpx / 2
            im.paste(mm, (int(round(xc - n / 2)), int(round(base - 720 * (0.29 / 0.30) * s_))), mask)
            x += wpx + 22
        lab = NAMES[i].split()[0]
        text(d, (int((x0 + x - 22) / 2 - d.textlength(lab, font=f_s) / 2), base + 12), lab, f_s, (210, 200, 225))
        x += 45
    d.line([(30, base), (W - 30, base)], fill=(120, 110, 140), width=2)
    blocks.append(im.crop((0, 0, W, base + 50)))
    # ---- dusk
    im = Image.new("RGB", (W, 900), BG); d = ImageDraw.Draw(im)
    text(d, (40, 20), "Flames lit at dusk", f_h)
    wrap(d, 40, 62, "The game's dusk light. Each flame with the soft halo a page can add. The wax glows from its "
         "own flames, as in his picture.", f_s, W - 80)
    for k, i in enumerate(IDS):
        im.paste(Image.open(f"{R}/{i}_dusk_pic.png"), ((W - 3 * 350) // 2 + k * 350 - 5, 130))
    text(d, (40, 510), "Why the old group looked dark in the game", f_h)
    for k, (n, lab) in enumerate([("old_today", "Old model, page today"), ("new_today", "New, page today"),
                                  ("new_fixed", "New, page shows glow")]):
        im.paste(Image.open(f"{R}/{n}_pic.png").resize((340, 340), Image.LANCZOS), (15 + k * 352, 555))
    blocks.append(im.crop((0, 0, W, 900)))
    im = Image.new("RGB", (W, 260), BG); d = ImageDraw.Draw(im)
    labs = ["Old, page today", "New, page today", "New, page shows glow"]
    vals = [BR["old_today"], BR["drip-candles-3_today"], BR["drip-candles-3_fixed"]]
    for k in range(3):
        text(d, (25 + k * 352, 0), labs[k], f_s, (210, 200, 225))
        text(d, (25 + k * 352, 30), f"wax brightness {vals[k]:.0f}", f_s, (240, 220, 160))
    y = wrap(d, 40, 80, f"Wax brightness = the middle brightness of the wax, 0 (black) to 255 (white). His picture: "
             f"{BR['picture']:.0f}. In the game light the old model was {BR['old_today']:.0f}; the new one is "
             f"{BR['drip-candles-3_fixed']:.0f} once the page shows the glow picture.", f_s, W - 80)
    blocks.append(im.crop((0, 0, W, y + 20)))
    # ---- from 3 m, as on a phone
    im = Image.new("RGB", (W, 520), BG); d = ImageDraw.Draw(im)
    text(d, (40, 20), "From 3 metres, as on a phone", f_h)
    wrap(d, 40, 62, "The middle of a 412 px wide phone view, shown 2 times bigger. The group at the page's ground size (x1.5).",
         f_s, W - 80)
    for k, (n, lab) in enumerate([("far_old", "Old, page today"), ("far_new_nohalo", "New, glow shown"),
                                  ("far_new", "New, glow and halo")]):
        m = Image.open(f"{R}/{n}_front.png").crop((121, 121, 291, 291)).resize((340, 340), Image.NEAREST)
        im.paste(m, (15 + k * 352, 130))
        text(d, (25 + k * 352, 478), lab, f_s, (210, 200, 225))
    blocks.append(im)
    # ---- numbers
    rows = [("", "One", "Two", "Three")]
    rows.append(("Sculpt triangles", *[f"{INFO[i]['sculpt_triangles']:,}" for i in IDS]))
    rows.append(("Game triangles", *[f"{INFO[i]['triangles']:,}" for i in IDS]))
    rows.append(("  of which flames", *[f"{INFO[i]['triangles_flames']:,}" for i in IDS]))
    rows.append(("File size", *[f"{INFO[i]['kb']} KB" for i in IDS]))
    rows.append(("Height to flame tip", *[f"{INFO[i]['size_m'][1]*100:.1f} cm" for i in IDS]))
    rows.append(("Width x depth", *[f"{INFO[i]['size_m'][0]*100:.1f} x {INFO[i]['size_m'][2]*100:.1f} cm" for i in IDS]))
    rows.append(("Great altar (x3), tip", *[f"{INFO[i]['size_m'][1]*100*GREAT:.1f} cm" for i in IDS]))
    im = Image.new("RGB", (W, 70 + 46 * len(rows) + 120), BG); d = ImageDraw.Draw(im)
    text(d, (40, 20), "The numbers", f_h)
    cx = [40, 380, 610, 840]
    for r, row in enumerate(rows):
        for c, s in enumerate(row):
            text(d, (cx[c], 75 + r * 46), s, f_b if r else f_h, (240, 232, 248) if r else (240, 220, 160))
    y = 75 + len(rows) * 46 + 10
    y = wrap(d, 40, y, "Wax of the candles: tall 20.0 cm, middle 15.8 cm, short 12.2 cm (the tall one as before). "
             "Colour picture 1024 px, normal map 768 px, glow picture 512 px in each file.", f_s, W - 80)
    blocks.append(im.crop((0, 0, W, y + 20)))
    Ht = sum(b.size[1] for b in blocks)
    sheet = Image.new("RGB", (W, Ht), BG); y = 0
    for b in blocks:
        sheet.paste(b, (0, y)); y += b.size[1]
    out = os.path.join(A, "candles-sheet.jpg")
    sheet.save(out, quality=88)
    print(out, sheet.size, os.path.getsize(out) // 1024, "KB")


if __name__ == "__main__":
    main()
