"""places.py (Harvest Downs, Dec 14, 2026; made from tests/northwood/places.py): a picture of each place, on the laptop
setting and the phone setting, with the witches standing there and the camera behind them looking toward the vale's
middle, and how bright each picture is. The places: the start (the fallow field), the great altar in the chalk horse's
eye, the three barrows, the ford, the uncut field, the brass scales in the great barn, each ruined farm and the windmill,
the Chalk Mare's skyline mark (step 4, empty), and every camp altar. For each: the mean brightness (0 to 255), how much
of the picture is near black (under 12), the triangles drawn, the frame time, the place's name the page gives, and how
high the witch stands over the ground and the water (she should stand on the ground, not under it or in the air).
Pictures go to docs/harvest/pictures/, numbers to tests/harvest/results-places.json.
NOT RUN YET (no browser that draws 3D here on Dec 14).
    node tools/harvest/build.mjs && python3 -I tests/harvest/places.py
What to look for: every picture shows the ground and the witches clearly; the chalk horse reads as a horse from the
great altar's down; the barrow doors sit in their mounds; the scales stand on the barn's floor; the farms are ruins."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True); R = {}
SPOTS = '''() => { const M = __M(), P = M.marks.P, W = M.world, a = M.marks.scalesAt;
  const s = [['start', P.start], ['great', P.great], ...(P.barrows || []).map((b, i) => ['barrow' + (i + 1), b]), ['ford', P.ford], ['uncut', P.uncut], ['mare', P.mare],
    ['scales', a && { x: a.x + Math.sin(a.yaw + Math.PI / 2) * 2.6, z: a.z + Math.cos(a.yaw + Math.PI / 2) * 2.6, look: a }],
    ...(W.sites || []).map((t, i) => ['farm' + (i + 1) + (t.kind ? '-' + t.kind : ''), t]), ...M.marks.camps.spots.map(c => [c.id, c])];
  return s.filter(([, p]) => p).map(([k, p]) => { const to = p.look || W.middle || { x: 0, z: 0 }, yaw = p.look ? Math.atan2(to.x - p.x, to.z - p.z) : Math.atan2(to.x - p.x, to.z - p.z);
    return { k, x: p.x, z: p.z, yaw, inside: !!p.look }; }); }'''
STAND = '''() => { const M = __M(), W = M.world, p = M.player.pos; return { where: W.place.where(W, p), over_ground: +(p.y - W.h(p.x, p.z)).toFixed(2), over_water: +(p.y - W.wlAt(p.x, p.z)).toFixed(2) }; }'''
def bright(path):
    im = Image.open(path).convert('L'); st = ImageStat.Stat(im); h = im.histogram(); n = sum(h)
    return {'mean': round(st.mean[0], 1), 'near_black': round(sum(h[:12]) / n, 3)}
PART = next((a for a in sys.argv[1:] if '/' in a), None)      # (wave 2: 'k/n' takes every n-th spot from the k-th, so each run stays under ten minutes)
ARGS = [a for a in sys.argv[1:] if '/' not in a]
SETS = [x for x in (('laptop', (960, 540), False), ('phone', (412, 915), True)) if not ARGS or x[0] in ARGS]      # (wave 2: one setting a run, so each run stays under ten minutes in the shared browser)
for name, size, touch in SETS:
    with Mere(name, size, touch=touch, mobile=touch) as m:
        R[name] = {}
        spots_all = m.js(SPOTS)
        if PART: k, n = map(int, PART.split('/')); spots_all = spots_all[k - 1::n]
        for s in spots_all:
            back = 0 if s['inside'] else 9 if s['k'] in ('great', 'mare') or s['k'].startswith('farm') else 4
            m.park(s['x'] - math.sin(s['yaw']) * back, s['z'] - math.cos(s['yaw']) * back, s['yaw'], dist=3.2 if s['inside'] else None)
            pic = os.path.join(OUT, f'{name}-{s["k"]}.jpg')
            t0 = time.time(); r = m.shot(pic, settle=7); ms = (time.time() - t0) / 7 * 1000
            R[name][s['k']] = {**bright(pic), **r, 'frame_ms_software': round(ms), **m.js(STAND)}
            print(name, s['k'], R[name][s['k']], flush=True)
        R[name]['errors'] = m.errors[:10]
spots = lambda n: {k: v for k, v in R[n].items() if k != 'errors'}
R['readable'] = {n: all(v['mean'] > 35 and v['near_black'] < 0.2 for v in spots(n).values()) for n in [x[0] for x in SETS]}
R['standing'] = {n: [k for k, v in spots(n).items() if abs(v['over_ground']) > 0.6 and v['over_water'] < 0] for n in [x[0] for x in SETS]}
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-places' + ('-' + '-'.join(a.replace('/', 'of') for a in sys.argv[1:]) if len(sys.argv) > 1 else '') + '.json'), 'w'), indent=1)
print('readable', R['readable'], 'not standing on the ground', R['standing'], flush=True)
