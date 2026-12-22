import numpy as np, fast_simplification as fs
from comp import *
def dec(v,f,n,agg=5):
    if len(f)<=n: return v,f
    a,b=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(n),agg=agg)
    return a.astype(float),b.astype(np.int64)
def fnormals(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); return n/np.maximum(1e-12,np.linalg.norm(n,axis=1,keepdims=True))
def flatitem(v,f,col=(.6,.6,.6)):
    n=fnormals(v,f); return v[f].reshape(-1,3),np.repeat(n,3,0),np.array(col,float),np.arange(len(f)*3).reshape(-1,3)
