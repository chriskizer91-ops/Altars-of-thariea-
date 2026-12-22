import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def weld(v,f,tol=6e-4):
    q=np.round(v/tol).astype(np.int64); u,i,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    F=inv[f]; ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]); return v[i],F[ok],ok,inv
def comps(v,f):
    """components of welded mesh: list of face index arrays"""
    n=len(v); e=np.concatenate([f[:,:2],f[:,1:]]); g=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)); k,l=connected_components(g,directed=False)
    fl=l[f[:,0]]; o=np.argsort(fl,kind='stable'); s=np.split(o,np.flatnonzero(np.diff(fl[o]))+1); return s
def sub(v,f):
    u,i=np.unique(f,return_inverse=True); return v[u],i.reshape(-1,3)
