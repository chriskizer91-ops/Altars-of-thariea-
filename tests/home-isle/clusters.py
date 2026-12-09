"""clusters.py: Home Isle step 3, follow-up 2 (Dec 9). Christopher: "I know the drip candle model is 3 candles. And you
can make a cluster of 2." Pictures and numbers for the candle pieces, made in the page with the test hooks:
  1. screenshots/candle-looks-beside-io.jpg: on the Starfall Observatory's floor beside Io, the single candle, the new
     cluster of 2 (Two candles), his Drip candles in lilac wax (3) and Eleven Altars' Three oath lamps (3), each labelled
     with how many candles it counts as
  2. screenshots/phone-cluster-of-2-at-a-lesser-altar.jpg: the cluster of 2 standing in a candle spot beside a lesser
     altar, a phone-shaped window (stood there by the test; it can't be set in play until level 4)
  3. the triangles of each candle piece
Writes tests/home-isle/results-clusters.json.   python3 -I tests/home-isle/clusters.py"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3', 'screenshots')
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
res = {}
with Isle('phone', (760, 560)) as m:
    d = m.js('''() => { const M = __M(), G = M.growth, s = G.sites[0], p = M.player, x0 = 172.0, z0 = -30.0, y0 = 13.17;
      M.park(x0, z0, Math.PI / 2); p.pos.y = y0; M.ally.pos.set(x0 - 40, M.world.h(x0 - 40, z0), z0); s.lit.value = 1; s.built = 1;
      const out = []; window.__C = [];
      ['candle', 'candlePair', 'dripCandles', 'oathLamps'].forEach((id, i) => { const o = G.pieceObject(id, s, i, false); o.obj.scale.setScalar(1);
        const x = x0 + (i % 2) * 0.35, z = z0 + 0.8 + i * 0.95; o.obj.position.set(x, y0, z); M.scene.add(o.obj); __C.push([o.obj, x, z]);
        out.push({ id, name: G.R.D.items[id].name, counts: G.R.D.items[id].count || 1, tris: o.tris }); });
      M.S.freeCam = { pos: [x0 + 4.4, y0 + 1.3, z0 + 1.9], look: [x0, y0 + 0.55, z0 + 1.7] }; const t = document.getElementById('toast'); t.style.transition = 'none'; t.style.display = 'none'; return out; }''')
    for i in range(6): m.js('() => { __M().growth.sites[0].lit.value = 1; __M().frame(1 / 30); }')
    f = os.path.join(SH, 'candle-looks-beside-io.jpg'); m.shot(f, 3)
    # where each stands on the screen, for its label
    pos = m.js('''() => { const M = __M(), v = new M.camera.position.constructor(); return __C.map(([o, x, z]) => { v.set(x, 13.17 + 0.45, z).project(M.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }); }''')
    im = Image.open(f).convert('RGB'); dr = ImageDraw.Draw(im)
    for k, ((x, y), it) in enumerate(zip(pos, d)):
        lab = '%s: %d' % (it['name'], it['counts']); yy = y - 30 - (k % 2) * 30
        w = dr.textlength(lab, font=F(15)); dr.rectangle([x - w / 2 - 5, yy - 11, x + w / 2 + 5, yy + 11], fill=(20, 12, 32))
        dr.text((x, yy), lab, font=F(15), fill=(255, 226, 160), anchor='mm'); dr.line([(x, yy + 11), (x, y + 6)], fill=(255, 226, 160), width=1)
    dr.rectangle([0, 520, 760, 560], fill=(20, 12, 32)); dr.text((380, 540), 'Each counts as that many of an altar\'s candles. Io beside them for scale.', font=F(16), fill=(236, 228, 244), anchor='mm')
    im.save(f, quality=88)
    res['pieces'] = d; res['errors'] = m.errors[:5]; res['requests'] = m.requests[:5]
with Isle('phone', (412, 915), touch=True, mobile=True) as m:
    t = m.js('''() => { const M = __M(), G = M.growth, s = G.sites.find(s => s.id === 'home-lesser-7'); s.raised = true; s.model.raise(1); s.built = 1;
      G.dress(s, { chosen: ['crystalCluster', 'moonstones'], spots: [1, 2], spotItem: { 1: 'candle', 2: 'candlePair' } });
      M.park(s.x + 9, s.z + 9, 0); const b = s.rot - 0.5; M.S.freeCam = { pos: [s.x + Math.sin(b) * 3.6, s.y + 1.9, s.z + Math.cos(b) * 3.6], look: [s.x, s.y + 0.45, s.z] };
      return { candles: s.candles.userData.tris, pieces: s.pieces.userData.tris }; }''')
    for i in range(6): m.js('() => __M().frame(1 / 30)')
    m.shot(os.path.join(SH, 'phone-cluster-of-2-at-a-lesser-altar.jpg'), 3)
    res['atAltar'] = t; res['errors2'] = m.errors[:5]; res['requests2'] = m.requests[:5]
json.dump(res, open(os.path.join(HERE, 'results-clusters.json'), 'w'), indent=1)
print(json.dumps(res))
