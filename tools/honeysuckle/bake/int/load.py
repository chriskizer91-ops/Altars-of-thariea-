import json,numpy as np
D='/home/claude/work/honeytower/x/'
T=json.load(open(D+'tower.json')); B=np.memmap(D+'tower.bin',dtype=np.uint8,mode='r')
G={g['id']:g for g in T['geos']}; M=T['mats']
DT={'Float32Array':np.float32,'Uint16Array':np.uint16,'Uint32Array':np.uint32,'Uint8Array':np.uint8,'Int8Array':np.int8,'Int16Array':np.int16,'Uint8ClampedArray':np.uint8}
def arr(o,l,t):
    d=DT[t]; return np.frombuffer(B[o:o+l*np.dtype(d).itemsize].tobytes(),d)
def geo(i):
    g=G[i]; o={k:arr(a[0],a[1],a[2]).reshape(-1,a[3]) for k,a in g['attrs'].items()}
    n=len(o['position']); o['index']=arr(*g['index']).astype(np.int64) if g.get('index') else np.arange(n)
    return o
def insts(m):
    if m.get('inst'): return arr(*m['inst']).reshape(-1,4,4).transpose(0,2,1)
    return np.eye(4,dtype=np.float32)[None]
S=np.diag([2.04]*3+[1.]);S[1,3]=65;Si=np.linalg.inv(S)
def world(m):
    W=Si@np.array(m['world'],float).reshape(4,4).T
    return np.einsum('ij,njk->nik',W,insts(m).astype(float))
def meshes(groups=('core','interior')):
    return [(i,m) for i,m in enumerate(T['meshes']) if m['group'] in groups]
def nm(m): return m['path'][-1]
