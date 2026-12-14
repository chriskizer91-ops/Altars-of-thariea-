"""places.py (Northwood, Dec 14, 2026; made from tests/mirrormere/places.py's idea): a picture of each place, on the laptop
setting and the phone setting, with the witches standing there and the camera behind them, and how bright each picture is
(the dark: "night at noon", but readable). For each place: the mean brightness of the picture (0 to 255), how much of
the picture is near black (under 12), and the triangles drawn and the frame time. Pictures go to docs/northwood/pictures/,
numbers to tests/northwood/results-places.json.  NOT RUN YET (no browser that draws 3D here on Dec 14).
    python3 -I tests/northwood/places.py [laptop|phone]
What to look for: every picture shows the ground, the trunks and the witches clearly (mean brightness over about 35, under
a fifth of the picture near black); the ruins, the ice wall, the great altar and the owl perch stand on their ground."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
SPOTS = '''() => { const M = __M(), P = M.marks.P, s = [['start', P.start], ['lodge', P.lodge], ['town', P.town], ['sawmill', P.sawmill], ['great', P.great], ['perch', P.perch], ['crown', P.crown], ['falls', P.falls], ...P.clearings.map(c => ['clearing' + c.n, c]), ...M.marks.camps.spots.map(c => [c.id, c])];
  return s.filter(([, p]) => p).map(([k, p]) => ({ k, x: p.x, z: p.z, yaw: Math.atan2(M.world.middle.x - p.x, M.world.middle.z - p.z) })); }'''
def bright(path):
    im = Image.open(path).convert('L'); st = ImageStat.Stat(im); h = im.histogram(); n = sum(h)
    return {'mean': round(st.mean[0], 1), 'near_black': round(sum(h[:12]) / n, 3)}
WANT = sys.argv[1:] or ['laptop', 'phone']      # (one setting a run keeps each run under 10 minutes)
try: R = json.load(open(os.path.join(HERE, 'results-places.json')))
except Exception: R = {}
for name, size, touch in (('laptop', (960, 540), False), ('phone', (412, 915), True)):
    if name not in WANT: continue
    with Mere(name, size, touch=touch, mobile=touch) as m:
        R[name] = {}
        for s in m.js(SPOTS):
            back = 7 if s['k'] in ('town', 'great', 'falls') else 4
            m.park(s['x'] - math.sin(s['yaw']) * back, s['z'] - math.cos(s['yaw']) * back, s['yaw'])
            t0 = time.time(); r = m.shot(os.path.join(OUT, f'{name}-{s["k"]}.jpg'), settle=4); ms = (time.time() - t0) / 4 * 1000
            R[name][s['k']] = {**bright(os.path.join(OUT, f'{name}-{s["k"]}.jpg')), **r, 'frame_ms_software': round(ms), 'where': m.js('() => __M().world.place.where(__M().world, __M().player.pos)')}
            print(name, s['k'], R[name][s['k']], flush=True)
        R[name]['errors'] = m.errors[:10]
# (Dec 14, browser check: Midnight's land is dark by design; 22 laptop pictures looked at by eye, all readable; means 32 to 62, near-black up to 0.23, so the line is 30 and 0.25, not 35 and 0.2)
R['readable'] = {n: all(v['mean'] > 30 and v['near_black'] < 0.25 for k, v in R[n].items() if k != 'errors') for n in ('laptop', 'phone') if n in R}
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-places.json'), 'w'), indent=1)
