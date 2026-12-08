"""Make the proof sheet: for each item, his picture beside the game model drawn from the same
angle, then front, right side, back, top and three-quarter views, with the numbers.

Run:  python3 -I make_sheet.py out.jpg id [id ...]     (ids as in manifest.json)
Draws with render.py (one headless Chrome at a time).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render import render

REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, "assets", "3d", "items-01-17")
ART = os.path.join(REPO, "assets", "2d", "item-art-01-17")
TMP = "/home/claude/work/items17/sheet"
BG = (29, 22, 38); INK = (243, 232, 214); SOFT = (191, 174, 153); GOLD = (231, 185, 106)
PICVIEW = {"01-bog-oak-knife": dict(roll=35.62), "12-oakleaf-ring": dict(tilt=27.82),
           "16-drip-candles-in-lilac-wax": dict(tilt=13.5)}


def font(sz, bold=False):
    for f in (["/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"] if bold else []) + \
             ["/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


def bbox_of(im, bg, tol=18):
    a = np.asarray(im.convert("RGB")).astype(int)
    m = (np.abs(a - np.array(bg)).sum(-1) > tol)
    m = nd.binary_opening(m, iterations=1)
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def matched(pic, ren, size):
    """Scale and place the model render so the item fills the same box as in his picture."""
    pb = bbox_of(pic, (0, 0, 0), 30); rb = bbox_of(ren, BG)
    s = (pb[3] - pb[1]) / (rb[3] - rb[1])
    crop = ren.crop(rb).resize((max(1, round((rb[2] - rb[0]) * s)), max(1, round((rb[3] - rb[1]) * s))), Image.LANCZOS)
    out = Image.new("RGB", pic.size, BG)
    cx = (pb[0] + pb[2]) / 2 - crop.width / 2
    out.paste(crop, (round(cx), pb[1]))
    return out.resize((size, size), Image.LANCZOS)


def fit(im, size, margin=8):
    """Crop a view to the model and fit it to the tile, so thin or small views still show."""
    try:
        b = bbox_of(im, BG)
    except ValueError:
        return im.resize((size, size))
    c = im.crop(b); k = min((size - 2 * margin) / c.width, (size - 2 * margin) / c.height, 2.5)
    c = c.resize((max(1, int(c.width * k)), max(1, int(c.height * k))), Image.LANCZOS)
    out = Image.new("RGB", (size, size), BG); out.paste(c, ((size - c.width) // 2, (size - c.height) // 2))
    return out


def main():
    out = sys.argv[1]; ids = sys.argv[2:]
    if out.endswith("-sheet") or ids == ["--all"]:
        man_all = json.load(open(os.path.join(OUT, "manifest.json")))
        allids = [m["id"] for m in man_all]
        per = 6
        for k in range(0, len(allids), per):
            sys.argv = [sys.argv[0], f"{out}-{k // per + 1}.jpg"] + allids[k:k + per]
            main()
        return
    os.makedirs(TMP, exist_ok=True)
    man = {m["id"]: m for m in json.load(open(os.path.join(OUT, "manifest.json")))}
    W = 1080; blocks = []
    for i in ids:
        m = man[i]
        glb = os.path.join(OUT, m["file"])
        pre = os.path.join(TMP, i)
        pv = {k: v for k, v in (m.get("pic_view") or PICVIEW.get(i, {})).items() if k in ("roll", "tilt")}
        render(pre + "_p", glb, ["pic"], size=900, **pv)
        render(pre + "_v", glb, ["front", "right", "back", "top", "three"], size=420)
        pic = Image.open(os.path.join(ART, os.path.dirname(m["file"]), i + ".png")).convert("RGB")
        ren = Image.open(pre + "_p_pic.png").convert("RGB")
        left = pic.resize((530, 530), Image.LANCZOS)
        right = matched(pic, ren, 530)
        B = Image.new("RGB", (W, 60 + 530 + 34 + 210 + 34 + 92), BG)
        d = ImageDraw.Draw(B)
        d.text((12, 10), m["name"], font=font(30, True), fill=INK)
        d.text((W - 12, 18), "proposal sizes", font=font(16), fill=SOFT, anchor="ra")
        B.paste(left, (6, 60)); B.paste(right, (544, 60))
        d.text((12, 596), "His picture", font=font(18), fill=SOFT)
        d.text((550, 596), "Game model, same angle", font=font(18), fill=SOFT)
        names = ["front", "right", "back", "top", "three"]
        labels = ["front", "right side", "back", "end-on (from the tip)" if m["group"] == "blades" else "top", "three-quarter"]
        y0 = 630
        for k, (nm, lb) in enumerate(zip(names, labels)):
            im = fit(Image.open(f"{pre}_v_{nm}.png").convert("RGB"), 210)
            B.paste(im, (6 + k * 214, y0))
            d.text((6 + k * 214 + 105, y0 + 214), lb, font=font(16), fill=SOFT, anchor="ma")
        sz = m["size_m"]
        lines = [f"Sculpt {m['sculpt_triangles']:,} triangles  ->  game model {m['triangles']:,} triangles   "
                 f"File {m['kb']:,} KB",
                 f"Size {sz[0]*100:.1f} x {sz[1]*100:.1f} x {sz[2]*100:.1f} cm (wide x tall x deep).  {m.get('size_note','')}"]
        d.text((12, y0 + 246), lines[0], font=font(18), fill=GOLD)
        import textwrap
        for k, ln in enumerate(textwrap.wrap(lines[1], 118)[:3]):
            d.text((12, y0 + 274 + 20 * k), ln, font=font(15), fill=INK)
        blocks.append(B)
    head = Image.new("RGB", (W, 110), BG); d = ImageDraw.Draw(head)
    d.text((12, 14), "Altars of Thariea  -  new item models", font=font(34, True), fill=INK)
    d.text((12, 64), ("Pilot: one knife, one ring, one altar group. " if "pilot" in out else "") +
           "Left: his picture. Right: the game model from the same angle.", font=font(18), fill=SOFT)
    H = head.height + sum(b.height + 16 for b in blocks)
    S = Image.new("RGB", (W, H), BG); S.paste(head, (0, 0)); y = head.height
    for b in blocks:
        S.paste(b, (0, y)); y += b.height + 16
        ImageDraw.Draw(S).line([(12, y - 8), (W - 12, y - 8)], fill=(74, 60, 90), width=2)
    assert S.height <= 7900
    S.save(out, quality=88)
    print(out, S.size)


if __name__ == "__main__":
    main()
