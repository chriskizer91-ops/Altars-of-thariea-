# bones.py <land>/<key>: the old model's bones, box, triangles and materials
import json, sys, re
p = '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src/creatures2/%s.data.js' % sys.argv[1]
d = json.loads(open(p).read().partition('export default ')[2].strip().rstrip(';')); m = d['meta']
print('tris', m['tris'], 'source', m['hiTris'], 'atlas', m['atlas'], 'box', [round(x, 3) for x in m['box']], 'mats', [g['mat'] for g in m['groups']], 'MB %.2f' % (sum(len(v) for v in d.values() if isinstance(v, str)) / 1e6))
for b in m['bones']: print((b['name'], b['parent'], [round(x, 3) for x in b['head']]))
