# listen.py <out.html> <title> <line under it> <id[:Calm,Driving]>...: one small page with the songs in it, to hear them on their own
import sys, os, json, base64; H = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('OUT', '/home/claude/work/played'); K = {s['id']: s for s in json.load(open(H + '/../songs.json'))}; L = []
AB = json.load(open(H + '/about.json'))
for a in sys.argv[4:]:
    i, _, m = a.partition(':'); J = json.load(open(f'{W}/{i}.json'))['song']; L.append(dict(id=i, name=K[i]['name'], about=AB.get(i) or K[i]['where'], once=bool(J.get('once')), loops=J['loops'], data=base64.b64encode(open(f'{W}/{i}.ogg', 'rb').read()).decode()))
    if m: L[-1]['modes'] = m.split(',')
t = open(H + '/listen.html').read().replace('__TITLE__', sys.argv[2]).replace('__SUB__', sys.argv[3]).replace('__SONGS__', json.dumps(L)); open(sys.argv[1], 'w').write(t); print(sys.argv[1], len(t))
