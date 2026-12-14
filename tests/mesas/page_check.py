"""page_check.py: the Red Mesas' page, checked in a browser that draws 3D. NOT RUN YET: there is no such browser on the
machine this was written on (Dec 14, 2026); what could be checked without one is in the node tests (rules_test.mjs,
marks_test.mjs, play_test.mjs, lessons_test.mjs, journey_test.mjs). Run it where Chrome is (as Mirrormere's tests are):
  1. the page: errors, requests to the internet, load time, frames a second and triangles at the start (Laptop, then Phone)
  2. the start: both witches on the mesa top where Noi lands, facing the sun temple; the title card (Chapter IX)
  3. pictures of each place: the start, the great altar in the sun temple, the singing stones, the slot canyon, the dry
     falls, a cliff dwelling, the canyon walls at the edge (docs/mesas/pictures/)
  4. the Rite of Echoes opened at the stones (its panel and the stones above it: a picture), then closed
  5. Stonesong cast at a canyon wall (a picture of the ledges)
Writes tests/mesas/results-page.json.   python3 -I tests/mesas/page_check.py"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mesas, OUT
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)
R = {}
for preset, size, touch in (('laptop', (1280, 720), False), ('phone', (412, 915), True)):
    with Mesas(preset, size, touch=touch, mobile=touch, extra='&card') as m:
        r = R[preset] = {'load_s': round(m.load, 1), 'errors': list(m.errors), 'requests': list(m.requests)}
        r['start'] = m.js('''() => { const M = __M(), W = M.world, p = M.player, T = M.marks.P.temple;
          return { x: +p.pos.x.toFixed(1), z: +p.pos.z.toFixed(1), ground: +W.h(p.pos.x, p.pos.z).toFixed(1), on_ground: Math.abs(p.pos.y - W.h(p.pos.x, p.pos.z)) < 0.05,
            facing_temple_deg: Math.round(Math.abs(((Math.atan2(T.x - p.pos.x, T.z - p.pos.z) - p.yaw + 9.42) % 6.283) - 3.14) * 57.3), card: !!document.getElementById('chapterCard') }; }''')
        r['draw'] = m.shot(os.path.join(OUT, f'{preset}-start.jpg'), settle=20)
        if preset == 'laptop':
            spots = m.js('''() => { const P = __M().marks.P, d = P.dwellings[2]; return { altar: [P.altar.x, P.altar.z, P.altar.face], stones: [P.stones.x, P.stones.z, P.stones.yaw], slot: [P.slot.x, P.slot.z, P.slot.yaw], falls: [P.falls.foot.x, P.falls.foot.z, P.falls.yaw + Math.PI], dwelling: [d.x + Math.sin(d.rot) * 30, d.z + Math.cos(d.rot) * 30, d.rot + Math.PI] }; }''')
            for name, (x, z, yaw) in spots.items():
                bx, bz = x - math.sin(yaw) * 9, z - math.cos(yaw) * 9
                m.park(bx, bz, yaw, 0.18, 7); r['draw_' + name] = m.shot(os.path.join(OUT, f'laptop-{name}.jpg'), settle=12)
            # the Rite of Echoes: walk up to the stones and open it
            m.js('''() => { const M = __M(), S = M.marks.P.stones; M.park(S.x + Math.sin(S.yaw) * 3, S.z + Math.cos(S.yaw) * 3, S.yaw + Math.PI); }''')
            m.step(12); r['rite_prompt'] = m.js('() => __M().growth.label(__M().growth.nearest())')
            m.js('() => __M().growth.act(__M().growth.nearest())'); m.step(20)
            r['rite_open'] = m.js('() => __M().cast.rite.open'); m.shot(os.path.join(OUT, 'laptop-rite.jpg'), settle=6)
            m.js('() => { const c = __M().cast.rite; if (c.closePanel) c.closePanel(); }'); m.step(6)
        r['errors_end'] = list(m.errors)
        json.dump(R, open(os.path.join(HERE, 'results-page.json'), 'w'), indent=1)
        print(preset, json.dumps({k: v for k, v in r.items() if k in ('load_s', 'start', 'draw', 'errors_end')}), flush=True)
json.dump(R, open(os.path.join(HERE, 'results-page.json'), 'w'), indent=1)
