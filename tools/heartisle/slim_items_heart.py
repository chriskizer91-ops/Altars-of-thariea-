"""slim_items_heart.py: the Heartisle, step 3. The page's copies of Christopher's item models that the Heartisle shows,
packed small by Home Isle's own packer (tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two
pictures at 512 px), as Mirrormere's slim_items_mere.py does:
  - the four Home Isle altar pieces a player carries (assets/3d/items-01-17/02-Home-altar) and the Reed Necklace
    (01-Worn-pieces/10-reed-necklace.glb), as on Mirrormere
  - the First Crescent (01-Worn-pieces/04-first-crescent.glb), found in the hall of hats and veils
  - the Hollow Scythe's stand-in: The Cast of Five's Last Act (assets/3d/items/weapons/Last-Act.glb in that repo, read
    only), as the catalog says ("Cast of Five's Last Act model can stand for it"), packed under the id 'last-act'
Writes /home/claude/work/heartisle/gen/items_heart.js ({ '<id>': packed piece }), read by game/shared/items3d.js in the
Heartisle's page (build.mjs points its './items_home.js' here). The originals are never changed.
    python3 -I tools/heartisle/slim_items_heart.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/heartisle/gen/items_heart.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
CAST = '/home/claude/the-cast-of-five-on-thariea-/assets/3d/items/weapons/Last-Act.glb'
FILES = [(os.path.join(ITEMS, f), os.path.basename(f)[:-4]) for f in
         ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb', '02-Home-altar/15-briar-crowns.glb',
          '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/10-reed-necklace.glb', '01-Worn-pieces/04-first-crescent.glb']] + [(CAST, 'last-act')]


def pack_any(path):
    """Home Isle's pack(), and for a model with no NORMAL (The Cast of Five's Last-Act.glb has none) the same packing
    with smooth normals worked out here (each corner's faces, weighted by their area). Home Isle's packer is not changed."""
    import numpy as np
    j, view, acc = SI.read(path)
    prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']
    if 'NORMAL' in at: return SI.pack(path)
    P = acc(at['POSITION']).astype(np.float64); I = acc(prim['indices']).ravel().astype(np.int64).reshape(-1, 3)
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, I[:, k], fn)
    real = SI.read
    def read2(_p):
        j2, view2, acc2 = real(_p)
        def acc3(i): return N.astype(np.float32) if i == 'computed' else acc2(i)
        j2['meshes'][0]['primitives'][0]['attributes']['NORMAL'] = 'computed'
        return j2, view2, acc3
    SI.read = read2
    try: out = SI.pack(path)
    finally: SI.read = real
    out['normals'] = 'worked out by slim_items_heart.py (the model has none)'
    return out


if __name__ == '__main__':
    res = {}
    for f, k in FILES:
        p = pack_any(f); res[k] = p
        print('%-28s %6.0f KB in the page, %d triangles' % (k, len(json.dumps(p)) / 1024, p['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/heartisle/slim_items_heart.py from assets/3d/items-01-17 and The Cast of Five\'s Last-Act.glb. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
