"""slim_items_bog.py: Bogmire Fen, step 3. The page's copies of Christopher's item models that Bogmire Fen shows, packed
small by Home Isle's own packer (tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two pictures
at 512 px), as Mirrormere's slim_items_mere.py does:
  - the four Home Isle altar pieces a player can carry here (as Mirrormere's list)
  - the Reed Necklace (carried from Mirrormere)
  - Bogmire's own two worn pieces, his models: the Bog Oak Knife and the Eel-Skin Cord (assets/3d/items-01-17/01-Worn-pieces)
  - the two Cast of Five weapons the level plan gives at level 7 here: the Bellmaker's Sickle and the Thornwood Staff (his
    Cast of Five repo, assets/3d/items/weapons, read only)
Writes /home/claude/work/bogmire/gen/items_bog.js ({ '<id>': packed piece }), read by game/shared/items3d.js in Bogmire's
page (build.mjs points its './items_home.js' here). The originals are never changed.
    python3 -I tools/bogmire/slim_items_bog.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/bogmire/gen/items_bog.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
CAST = '/home/claude/the-cast-of-five-on-thariea-/assets/3d/items/weapons'
FILES = [os.path.join(ITEMS, f) for f in ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb',
         '02-Home-altar/15-briar-crowns.glb', '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/10-reed-necklace.glb',
         '01-Worn-pieces/01-bog-oak-knife.glb', '01-Worn-pieces/07-eel-skin-cord.glb']] + \
        [os.path.join(CAST, f) for f in ['Bellmakers-Sickle.glb', 'Thornwood-Staff.glb']]


def pack_any(path):
    """Home Isle's pack(); his Cast of Five weapons carry no normals (they are cut from his pictures), so for those the
    normals are worked out from the faces first (each point: the sum of its faces' normals), then packed the same way."""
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
        fh.write('// made by tools/bogmire/slim_items_bog.py from his item models. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
