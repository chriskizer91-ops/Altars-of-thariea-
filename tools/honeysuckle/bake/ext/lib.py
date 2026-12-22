import json,numpy as np
R='/home/claude/work/honeytower/'
S=1/2.04
T=json.load(open(R+'x/tower.json')); B=np.memmap(R+'x/tower.bin',dtype=np.uint8,mode='r')
G={g['id']:g for g in T['geos']}
DT={'Float32Array':np.float32,'Uint16Array':np.uint16,'Uint32Array':np.uint32,'Uint8Array':np.uint8,'Int8Array':np.int8,'Int16Array':np.int16,'Uint8ClampedArray':np.uint8}
def arr(o,n,t):
    d=np.dtype(DT[t]); return np.frombuffer(B[o:o+n*d.itemsize].tobytes(),dtype=d)
_c={}
def geo(i):
    if i in _c: return _c[i]
    g=G[i]; r={}
    for k,a in g['attrs'].items():
        x=arr(a[0],a[1],a[2]).reshape(-1,a[3])
        r[k]=x
    r['idx']=arr(*g['index']).astype(np.int64).reshape(-1,3) if g.get('index') else np.arange(len(r['position'])).reshape(-1,3)
    _c[i]=r; return r
def insts(m):
    W=np.array(m['world'],float).reshape(4,4).T
    if m.get('inst'):
        I=arr(*m['inst']).reshape(-1,4,4).transpose(0,2,1).astype(float)
        return W[None]@I
    return W[None]
def short(m): return '/'.join(m['path'][1:]) if len(m['path'])>1 else m['name']
M=T['meshes']
def mcol(mat):
    m=T['mats'][mat]; e=np.array(m['emissive'])*m['ei']; return np.array(m['color']),e,m['vc'],m
def meshview(i,k=None,local=False):
    """his mesh i (instance k or all) as v,n,colour,f in his units"""
    m=M[i];g=geo(m['geo']);W=insts(m)
    if local: W=np.eye(4)[None]
    elif k is not None: W=W[k:k+1]
    p=g['position'].astype(float);n=g['normal'].astype(float);f=g['idx']
    col,em,vc,mm=mcol(m['mats'][0]); vcol=g['color'][:,:3].astype(float) if vc and 'color' in g else np.ones((len(p),3))
    ef=np.array(mm.get('emissionFactor') or [1,1,1]); c=vcol*col+ (vcol*em*ef if mm.get('emissionFactor') else em)*.5
    if mm.get('map') and not mm.get('emissionFactor'): c=c*{'basalt':.35,'gold':.8,'marble':.5,'ivory':.7}.get(mm['map'].split('-')[0],.6)
    V=[];N=[];F=[]
    for a,w in enumerate(W):
        V.append(p@w[:3,:3].T+w[:3,3]);nn=n@np.linalg.inv(w[:3,:3]);N.append(nn/np.maximum(1e-9,np.linalg.norm(nn,axis=1,keepdims=True)));F.append(f+a*len(p))
    return np.concatenate(V),np.concatenate(N),np.tile(c,(len(W),1)),np.concatenate(F)
