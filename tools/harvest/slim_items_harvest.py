"""slim_items_harvest.py: Harvest Downs step 3. The page's copies of Christopher's item models that Harvest Downs shows,
packed small by Home Isle's own packer (tools/home-isle/slim_items.py pack(), used unchanged: every point kept, the two
pictures at 384 px here, set from this file), as Mirrormere's slim_items_mere.py does:
  - the four Home Isle altar pieces a player carries here (assets/3d/items-01-17/02-Home-altar: little crescent knives,
    brass crescents, briar crowns, lilac blossom; the drip candles are his candle models, packed by slim_candles.py)
  - the Reaper's Scythe (assets/3d/items-01-17/01-Worn-pieces/05-reapers-scythe.glb), shown where it waits in the uncut
    field (harvest_finds.json)
Writes /home/claude/work/harvest/gen/items_harvest.js ({ '<id>': packed piece }), read by game/shared/items3d.js in
Harvest Downs' page (tools/harvest/plugin.mjs points its './items_home.js' here). The originals are never changed.
    python3 -I tools/harvest/slim_items_harvest.py [out.js]"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True      # (loading Home Isle's packer must not leave a __pycache__ folder in the repo)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('slim_items', os.path.join(REPO, 'tools', 'home-isle', 'slim_items.py'))
SI = importlib.util.module_from_spec(spec); spec.loader.exec_module(SI)
# (Harvest Downs) the pictures at 384 px, not Home Isle's 512: the page must stay under about 26 MB with the farm kit's
# barn, ruined house and windmill in it; a piece on an altar is about 20 cm across, so 384 is still finer than the phone shows
SI.SIZE = 384
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/harvest/gen/items_harvest.js'
ITEMS = os.path.join(REPO, 'assets', '3d', 'items-01-17')
FILES = ['02-Home-altar/13-little-crescent-knives.glb', '02-Home-altar/14-brass-crescents.glb', '02-Home-altar/15-briar-crowns.glb',
         '02-Home-altar/17-lilac-blossom.glb', '01-Worn-pieces/05-reapers-scythe.glb']
if __name__ == '__main__':
    res = {}
    for f in FILES:
        p = SI.pack(os.path.join(ITEMS, f)); res[os.path.basename(f)[:-4]] = p
        print('%-28s %6.0f KB in the page, %d triangles' % (os.path.basename(f), len(json.dumps(p)) / 1024, p['tris']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as fh:
        fh.write('// made by tools/harvest/slim_items_harvest.py from assets/3d/items-01-17. Do not edit.\n')
        fh.write('export default ' + json.dumps(res) + ';\n')
    print('wrote', OUT, round(os.path.getsize(OUT) / 1048576, 2), 'MB')
