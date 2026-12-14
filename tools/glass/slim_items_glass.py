"""slim_items_glass.py: the Glass Desert, step 3 (copied from tools/mirrormere/slim_items_mere.py, which is not changed).
The page's copies of Christopher's item models that the desert shows, packed small by Home Isle's own packer
(tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two pictures at 512 px):
  - the four Home Isle altar pieces a player can carry here (assets/3d/items-01-17/02-Home-altar: little crescent knives,
    brass crescents, briar crowns, lilac blossom; the drip candles are his candle models, packed by slim_candles.py)
  - the Astrolabe Bangle (assets/3d/items-01-17/01-Worn-pieces/08-astrolabe-bangle.glb), shown where it waits at the dry oasis
Writes /home/claude/work/glass/gen/items_glass.js ({ '<id>': packed piece }), read by game/shared/items3d.js in the desert's
page (build.mjs points its './items_home.js' here). The originals are never changed.
    python3 -I tools/glass/slim_items_glass.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/glass/gen/items_glass.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
FILES = ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb', '02-Home-altar/15-briar-crowns.glb',
         '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/08-astrolabe-bangle.glb']
if __name__ == '__main__':
    res = {}
    for f in FILES:
        p = SI.pack(os.path.join(ITEMS, f)); res[os.path.basename(f)[:-4]] = p
        print('%-28s %6.0f KB in the page, %d triangles' % (os.path.basename(f), len(json.dumps(p)) / 1024, p['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/glass/slim_items_glass.py from assets/3d/items-01-17. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
