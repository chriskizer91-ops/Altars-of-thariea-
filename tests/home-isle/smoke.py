"""smoke.py: loads the page, reads the land's numbers, takes a picture from the start and one from high above."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
S = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/home-isle/scratch/')      # where its three pictures go
with Isle('laptop', (960, 540)) as m:
    print('load', round(m.load, 1), 's')
    info = m.js('''() => { const M = __M(), W = M.world; return { N: W.N, sp: W.SPAWN, hsp: W.h(W.SPAWN.x, W.SPAWN.z), wl: W.wlAt(0,0), sea: W.seaLevel, stats: W.stats, trees: Object.fromEntries(Object.entries(W.kinds).map(([k,v])=>[k,v.items.length])), load: M.S.loadSeconds } }''')
    print(json.dumps(info)[:1500])
    m.step(5); m.shot(S + 'smoke-start.jpg')
    m.free([0, 420, 320], [0, 0, 0]); m.shot(S + 'smoke-above.jpg')
    m.free([0, 900, 1], [0, 0, 0]); m.shot(S + 'smoke-top.jpg')
    print('errors', m.errors[:10])
