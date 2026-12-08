"""Write assets/3d/items-01-17/manifest.json from the numbers each item script saved.

Run after the item scripts:  python3 make_manifest.py
Every size and origin is a PROPOSAL for Christopher to confirm.
"""
import json, os, glob

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, "assets", "3d", "items-01-17")
STATS = "/home/claude/work/items17"

EXTRA = {
    "01-bog-oak-knife": dict(
        owner="Io", kind="knife", group_label="Blades",
        origin="middle of the grip; blade points up (+Y); the flat of the blade faces +Z, the cutting edge +X",
        grip_point=[0.0, 0.0, 0.0],
        size_note="31 cm tip to pommel (proposal; the brief asked 28 to 34 cm)."),
    "12-oakleaf-ring": dict(
        owner=None, kind="ring", group_label="Worn",
        origin="centre of the loop; the ring lies flat (finger goes along Y); the acorn faces +Z",
        size_note="17.5 mm across the inside, about a US size 7 (proposal). The leaves stand about 4 mm above "
                  "and below the 2.7 mm band, as painted."),
    "16-drip-candles-in-lilac-wax": dict(
        owner=None, kind="altar group", group_label="Altar",
        origin="centre of the footprint, standing on the altar top (y = 0); the bow and charm face +Z",
        size_note="Tall candle 20 cm of wax (proposal); the group takes about 17 x 19 cm of the altar and is 24 cm to the top of the flame."),
}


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
        d["proposal"] = True
        d.pop("seconds", None)
        items.append(d)
    for d in items:
        V = glb_positions(os.path.join(OUT, d["file"]))
        d["bounds_m"] = [[round(float(x), 4) for x in V.min(0)], [round(float(x), 4) for x in V.max(0)]]
        if d["kind"] == "knife":
            d["tip"] = [round(float(x), 4) for x in V[V[:, 1].argmax()]]
    json.dump(items, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
    print(len(items), "items in manifest")


if __name__ == "__main__":
    main()
