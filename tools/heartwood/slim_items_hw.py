"""slim_items_hw.py: the Heartwood, step 3 (Dec 14, 2026; copied from tools/mirrormere/slim_items_mere.py). The page's copies of Christopher's item models that the Heartwood shows,
packed small by Home Isle's own packer (tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two
pictures at 512 px):
  - the four Home Isle altar pieces a player can still carry here (assets/3d/items-01-17/02-Home-altar: little crescent knives,
    brass crescents, briar crowns, lilac blossom; the drip candles are his candle models, packed by slim_candles.py)
  - the Acorn Knife and the Oakleaf Ring (assets/3d/items-01-17/01-Worn-pieces/02-acorn-knife.glb, 12-oakleaf-ring.glb),
    found in the Heartwood (the hollow giant, the green lake)
  - the Bell Bangle, found by the ruined chapel: his Cast of Five model (its repo, assets/3d/items/wearable-gear, read only),
    whose normals are worked out from its faces first, as Bogmire's slim_items_bog.py does for its Cast of Five weapons
Writes /home/claude/work/heartwood/gen/items_hw.js ({ '<id>': packed piece }), read by game/shared/items3d.js in
the Heartwood's page (tools/heartwood/plugin.mjs points its './items_home.js' here). The originals are never changed.
    python3 -I tools/heartwood/slim_items_hw.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/heartwood/gen/items_hw.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
FILES = ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb', '02-Home-altar/15-briar-crowns.glb',
         '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/02-acorn-knife.glb', '01-Worn-pieces/12-oakleaf-ring.glb']
CAST = '/home/claude/the-cast-of-five-on-thariea-/assets/3d/items/wearable-gear'
FILES = [os.path.join(ITEMS, f) for f in FILES] + [os.path.join(CAST, 'Bell-Bangle.glb')]


def pack_any(path):
    """(copied from tools/bogmire/slim_items_bog.py) Home Isle's pack(); a model with no normals gets them worked out from its
    faces first (each point: the sum of its faces' normals), then is packed the same way."""
    j, view, acc = SI.read(path)
    at = j['meshes'][0]['primitives'][0]['attributes']
    if 'NORMAL' in at: return SI.pack(path)
    import numpy as np
    read0 = SI.read
    def read_with_normals(pth):
        j2, view2, acc2 = read0(pth)
        prim = j2['meshes'][0]['primitives'][0]; P = acc2(prim['attributes']['POSITION']).astype(np.float64); I = acc2(prim['indices']).ravel().reshape(-1, 3)
        fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P)
        for k in range(3): np.add.at(N, I[:, k], fn)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
        j2['accessors'].append({'_n': True}); key = len(j2['accessors']) - 1; prim['attributes']['NORMAL'] = key
        def acc3(i): return N.astype(np.float32) if i == key else acc2(i)
        return j2, view2, acc3
    SI.read = read_with_normals
    try: return SI.pack(path)
    finally: SI.read = read0

if __name__ == '__main__':
    res = {}
    for f in FILES:
        p = pack_any(f); res[os.path.basename(f)[:-4]] = p
        print('%-28s %6.0f KB in the page, %d triangles' % (os.path.basename(f), len(json.dumps(p)) / 1024, p['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/heartwood/slim_items_hw.py from his item models. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
