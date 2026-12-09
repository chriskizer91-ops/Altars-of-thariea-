"""Write assets/3d/candles/manifest.json from the numbers candles.py saved (same form as items-01-17/manifest.json).
Every size, the great-altar size and the choices of rope, bow and charm are PROPOSALS for Christopher to confirm.

Run after candles.py:   python3 -I make_manifest.py
"""
import sys as _s; _s.dont_write_bytecode = True  # never leave caches in his other tool folders
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, "assets", "3d", "candles")
WORK = "/home/claude/work/candles-model"
GREAT = 3.0
ORIGIN = "centre of the footprint, standing on the altar top or ground (y = 0); the side his picture shows faces +Z"
MADE = {
    "drip-candle-1": "the tall candle (back left) of his picture 'Drip candles in lilac wax'",
    "drip-candles-2": "the tall and the middle candle of his picture, standing as painted",
    "drip-candles-3": "all three candles of his picture; the same shape as items-01-17/02-Home-altar/16-drip-candles-in-lilac-wax.glb",
}

items = []
for i in ["drip-candle-1", "drip-candles-2", "drip-candles-3"]:
    s = json.load(open(os.path.join(WORK, i + ".json")))
    h = s["size_m"][1]
    waxs = ", ".join(f"{k} {v*100:.1f} cm" for k, v in s["wax_heights_m"].items())
    items.append(dict(
        id=i, name=s["name"], group="altar", file=s["file"],
        sculpt_triangles=s["sculpt_triangles"], triangles=s["triangles"], kb=s["kb"], size_m=s["size_m"],
        pic_view=dict(tilt=13.5, yaw=0.0), kind="altar candles", group_label="Altar", candles=s["candles"],
        origin=ORIGIN,
        size_note=(f"{h*100:.1f} cm to the top of the flame; wax: {waxs} (proposal: the tall candle is 20 cm of wax, as in "
                   f"the group model). Great altar: the same model x{GREAT:g}, {h*GREAT*100:.1f} cm to the flame tip (proposal)."),
        great_altar_scale=GREAT, made_from=MADE[i], keeps=s["keeps"],
        nodes=dict(wax="wax, wicks and any rope, bow, sprig or charm (material 'wax': colour, normal map, glow picture as emissive)",
                   flames=[f["node"] for f in s["flames"]]),
        flames=s["flames"],
        owner=None, proposal=True, bounds_m=s["bounds_m"],
    ))
json.dump(items, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
print("wrote", os.path.join(OUT, "manifest.json"), len(items), "models")
