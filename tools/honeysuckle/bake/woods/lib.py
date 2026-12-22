import json,numpy as np
D='/home/claude/work/honeytower/'
J=json.load(open(D+'xw/tower.json')); B=np.memmap(D+'xw/tower.bin',mode='r')
T={'Float32Array':np.float32,'Uint32Array':np.uint32,'Uint16Array':np.uint16,'Uint8Array':np.uint8}
def arr(r):
    d=T[r[2]]; return np.frombuffer(B[r[0]:r[0]+r[1]*np.dtype(d).itemsize].tobytes(),d)
G={g['id']:g for g in J['geos']}
def geo(i):
    g=G[i]; o={k:arr(v).reshape(-1,v[3]).astype(np.float32) for k,v in g['attrs'].items()}
    o['idx']=arr(g['index']).reshape(-1,3).astype(np.int64) if g.get('index') else np.arange(len(o['position'])).reshape(-1,3)
    return o
M=J['meshes']
def mats(mi):
    m=M[mi]; W=np.array(m['world']).reshape(4,4).T
    if not m.get('inst'): return W[None]
    I=arr(m['inst']).reshape(-1,4,4).transpose(0,2,1); return W@I
def find(name): return [i for i,m in enumerate(M) if m['name']==name]
