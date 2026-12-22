from src import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def weld(P,tol=2e-4):
    """P (T,3,3) -> verts, faces (positions welded)"""
    q=np.round(P.reshape(-1,3)/tol).astype(np.int64); u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True)
    # keep first-appearance order
    order=np.argsort(ix); rank=np.empty_like(order); rank[order]=np.arange(len(order))
    return P.reshape(-1,3)[ix[order]],rank[inv.reshape(-1)].reshape(-1,3)
def split(sp):
    """component label per triangle (connected by welded position and same material)"""
    lab=np.zeros(len(sp.P),int); base=0
    for key in np.unique(np.stack([sp.src,sp.ins],1),axis=0):
        k=np.where((sp.src==key[0])&(sp.ins==key[1]))[0]
        v,f=weld(sp.P[k]); n=len(v); g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n))
        c,l=connected_components(g,False); lt=l[f[:,0]]; _,lt=np.unique(lt,return_inverse=True); lab[k]=lt+base; base+=lt.max()+1
    return lab
def classes(sp,lab,smin=.62,smax=1.6):
    """affine shape classes. -> list of dict(rep comp, members:[(comp, A 3x4, colour ratio)])"""
    order=np.argsort(lab,kind='stable'); st=np.searchsorted(lab[order],np.arange(lab.max()+2)); out={}; res=[]
    comps=[]
    for c in range(lab.max()+1):
        k=order[st[c]:st[c+1]]; comps.append(k)
    for c,k in enumerate(comps):
        P=sp.P[k].reshape(-1,3); key=(sp.mat[k[0]],len(k)); mean=sp.C[k].reshape(-1,3).mean(0); hit=False
        H=np.c_[P,np.ones(len(P))]
        for cl in out.get(key,[]):
            X=cl['pinv']@P; r=np.abs(cl['H']@X-P).max(); 
            ext=np.ptp(P,axis=0).max()
            if r>max(2e-4,.004*ext): continue
            A=X.T; sv=np.linalg.svd(A[:,:3],compute_uv=0)
            if cl['rank']>=3 and (sv.min()<smin or sv.max()>smax): continue
            if cl['rank']<3 and sv[1]<smin or sv[0]>smax: continue
            rat=(mean+1e-4)/(cl['mean']+1e-4)
            if rat.max()/max(rat.min(),1e-6)>1.6 or rat.max()>2.5 or rat.min()<.4: continue
            cl['m'].append((c,A,rat)); hit=True; break
        if not hit:
            cl=dict(rep=c,H=H,pinv=np.linalg.pinv(H),rank=np.linalg.matrix_rank(P-P.mean(0),tol=1e-3),mean=mean,m=[(c,np.eye(3,4),np.ones(3))]); out.setdefault(key,[]).append(cl); res.append(cl)
    return comps,res
