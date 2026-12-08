"""Quick check: his picture, the model from the picture's angle, and five more views in one image.
Run: python3 -I check.py <id> [size]"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render
from make_sheet import matched, ART, OUT
i = sys.argv[1]; S = "/home/claude/work/items17/scratch/"
d = json.load(open(f"/home/claude/work/items17/{i}.json"))
glb = os.path.join(OUT, d["file"]); pv = d.get("pic_view", {})
render(S + "ck_p", glb, ["pic"], size=700, **{k: v for k, v in pv.items() if k in ("roll", "tilt")})
render(S + "ck_v", glb, ["front", "right", "back", "top", "three"], size=400)
pic = Image.open(os.path.join(ART, os.path.dirname(d["file"]), i + ".png")).convert("RGB")
M = Image.new("RGB", (1800, 900), (29, 22, 38))
M.paste(pic.resize((450, 450)), (0, 0)); M.paste(matched(pic, Image.open(S + "ck_p_pic.png").convert("RGB"), 450), (450, 0))
for k, v in enumerate(["front", "right", "back", "top", "three"]):
    im = Image.open(S + f"ck_v_{v}.png").resize((360, 360))
    M.paste(im, ((k % 5) * 360, 470))
M.save(S + f"check_{i}.png"); print(S + f"check_{i}.png", d["triangles"], d["kb"], d["size_m"])
