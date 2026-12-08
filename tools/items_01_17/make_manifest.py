"""Write assets/3d/items-01-17/manifest.json from the numbers each item script saved.

Run after the item scripts:  python3 make_manifest.py
Every size and origin is a PROPOSAL for Christopher to confirm.
"""
import json, os, glob

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, "assets", "3d", "items-01-17")
STATS = "/home/claude/work/items17"

HELD = "middle of the grip (the grip point, 0,0,0); blade points up (+Y); the flat of the blade faces +Z"
LAID = "centre of the group's footprint, lying on the altar top (y = 0); the picture is the view from above, its top toward -Z"
EXTRA = {
    "01-bog-oak-knife": dict(owner="Io", kind="knife", group_label="Blades", origin=HELD + "; cutting edge toward +X",
                             grip_point=[0.0, 0.0, 0.0], size_note="31 cm tip to pommel (proposal; the brief asked 28 to 34 cm)."),
    "02-acorn-knife": dict(owner="Io", kind="knife", group_label="Blades", origin=HELD, grip_point=[0.0, 0.0, 0.0],
                           size_note="30 cm tip to acorn (proposal)."),
    "03-sea-glass-knife": dict(owner="Io", kind="knife", group_label="Blades", origin=HELD, grip_point=[0.0, 0.0, 0.0],
                               size_note="30 cm tip to shell (proposal)."),
    "04-first-crescent": dict(owner="Io", kind="sickle", group_label="Blades", origin=HELD + "; the blade curves toward +X",
                              grip_point=[0.0, 0.0, 0.0],
                              size_note="A one-hand sickle, 43 cm long with a 19 cm wide blade (proposal). The ten-pointed "
                                        "double-pentagram pommel is Claude's reading of the detail picture, not yet confirmed by Christopher."),
    "05-reapers-scythe": dict(owner="Kore", kind="scythe", group_label="Blades", origin=HELD.replace("middle of the grip", "lower hand on the staff, 37 cm above the foot"),
                              grip_point=[0.0, 0.0, 0.0],
                              size_note="A full two-hand scythe, 1.5 m from foot to blade, sized for a 1.7 m witch (proposal)."),
    "06-frost-scythe": dict(owner="Kore", kind="scythe", group_label="Blades", origin=HELD, grip_point=[0.0, 0.0, 0.0],
                            size_note="A hand scythe, 65 cm long, because the picture shows a short wrapped grip (about 28 cm), not a staff (proposal)."),
    "07-eel-skin-cord": dict(kind="bangle", group_label="Worn", origin="centre of the loop; lying flat (the wrist goes along Y); clasp toward +Z",
                             size_note="65 mm across the inside, to slip over a hand onto a wrist (proposal)."),
    "08-astrolabe-bangle": dict(kind="bangle", group_label="Worn", origin="centre of the loop; lying flat (the wrist goes along Y); sun-star toward +Z",
                                size_note="65 mm across the inside (proposal)."),
    "09-hoarfrost-bell": dict(kind="charm", group_label="Worn", origin="top of the cord loop, where it hangs from; the bell hangs below (-Y)",
                              size_note="Bell 3.5 cm across the mouth; 8 cm tall with its cord (proposal)."),
    "10-reed-necklace": dict(kind="necklace", group_label="Worn", origin="centre of the loop; the loop lies level as worn, pendant hanging at the front (+Z) straight down",
                             size_note="Loop 12 cm across the inside, to sit round a neck as a choker; the pendant hangs 6.5 cm below it (proposal)."),
    "11-gull-wing-necklace": dict(kind="necklace", group_label="Worn", origin="centre of the loop; the loop is tilted as worn (back high, front low), wings hanging at the front (+Z)",
                                  size_note="Loop about 14 cm across, to sit round a neck; wings 9 cm wide (proposal)."),
    "12-oakleaf-ring": dict(kind="ring", group_label="Worn", origin="centre of the loop; lying flat (the finger goes along Y); acorn toward +Z",
                            size_note="17.5 mm across the inside, about a US size 7 (proposal). The leaves stand about 4 mm above and below the 2.7 mm band, as painted."),
    "13-little-crescent-knives": dict(kind="altar group", group_label="Altar", origin=LAID,
                                      size_note="Three knives, each 17 cm without its charm, lying side by side; about 15 x 21 cm of the altar (proposal)."),
    "14-brass-crescents": dict(kind="altar group", group_label="Altar", origin=LAID,
                               size_note="Three brass crescents lying flat: 11, 7 and 5 cm tall, 6 mm thick (proposal)."),
    "15-briar-crowns": dict(kind="altar piece", group_label="Altar", origin="centre of the crown, lying on the altar top (y = 0); left blossoms toward -X",
                            size_note="A head-sized crown, about 28 cm across with its thorns, lying on the altar (proposal)."),
    "16-drip-candles-in-lilac-wax": dict(kind="altar group", group_label="Altar",
                                         origin="centre of the footprint, standing on the altar top (y = 0); the bow and charm face +Z",
                                         size_note="Tall candle 20 cm of wax; the group takes about 17 x 19 cm of the altar and is 24 cm to the top of the flame (proposal)."),
    "17-lilac-blossom": dict(kind="altar piece", group_label="Altar", origin=LAID,
                             size_note="A tied sprig 30 cm long, lying on the altar (proposal)."),
}
PICVIEW = {"01-bog-oak-knife": dict(roll=35.62), "12-oakleaf-ring": dict(tilt=27.82), "16-drip-candles-in-lilac-wax": dict(tilt=13.5)}


def glb_positions(path):
    import numpy as np, pygltflib
    g = pygltflib.GLTF2().load(path)
    acc = g.accessors[g.meshes[0].primitives[0].attributes.POSITION]
    bv = g.bufferViews[acc.bufferView]
    blob = g.binary_blob()
    return np.frombuffer(blob[bv.byteOffset:bv.byteOffset + bv.byteLength], np.float32).reshape(-1, 3)


def main():
    items = []
    for f in sorted(glob.glob(os.path.join(STATS, "*.json"))):
        d = json.load(open(f))
        if "id" not in d:
            continue
        d.update(EXTRA.get(d["id"], {}))
        d.setdefault("owner", None)
        d["pic_view"] = d.get("pic_view") or PICVIEW.get(d["id"], {})
        d["proposal"] = True
        d.pop("seconds", None)
        items.append(d)
    for d in items:
        V = glb_positions(os.path.join(OUT, d["file"]))
        d["bounds_m"] = [[round(float(x), 4) for x in V.min(0)], [round(float(x), 4) for x in V.max(0)]]
        if d["group"] == "blades":
            d["tip"] = [round(float(x), 4) for x in V[V[:, 1].argmax()]]
    json.dump(items, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
    print(len(items), "items in manifest")


if __name__ == "__main__":
    main()
