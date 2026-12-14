"""slim_items_storm.py: the Stormwall (copied from Mirrormere's slim_items_mere.py). The page's copies of Christopher's
item models that the Stormwall shows,
packed small by Home Isle's own packer (tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two
pictures at 512 px):
  - the four Home Isle altar pieces a player can carry here (assets/3d/items-01-17/02-Home-altar: little crescent knives,
    brass crescents, briar crowns, lilac blossom; the drip candles are his candle models, packed by slim_candles.py)
  - the Reed Necklace (Mirrormere's, carried here)
  - the Stormwall's two worn pieces: the Sea-Glass Knife (01-Worn-pieces/03-sea-glass-knife.glb), found at the wreck on
    the rocks, and the Gull-Wing Necklace (11-gull-wing-necklace.glb), found on the puffin ledge
Writes /home/claude/work/stormwall/gen/items_storm.js ({ '<id>': packed piece }), read by game/shared/items3d.js in the
Stormwall's page (its plugin points './items_home.js' here). The originals are never changed.
    python3 -I tools/stormwall/slim_items_storm.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/stormwall/gen/items_storm.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
FILES = ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb', '02-Home-altar/15-briar-crowns.glb',
         '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/10-reed-necklace.glb',
         '01-Worn-pieces/03-sea-glass-knife.glb', '01-Worn-pieces/11-gull-wing-necklace.glb']
if __name__ == '__main__':
    res = {}
    for f in FILES:
        p = SI.pack(os.path.join(ITEMS, f)); res[os.path.basename(f)[:-4]] = p
        print('%-28s %6.0f KB in the page, %d triangles' % (os.path.basename(f), len(json.dumps(p)) / 1024, p['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/stormwall/slim_items_storm.py from assets/3d/items-01-17. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
