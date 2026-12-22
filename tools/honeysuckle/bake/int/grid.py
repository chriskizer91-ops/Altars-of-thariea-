"""recognise swept tubes and rings (bands of quads in order) and thin out their sides and sections"""
from low import *
def loops(P):
    v,f=weld(P); n=len(f)
    for s in range(3,min(200,n//2)+1):
        for ex in (0,2*s,2*(s-2),s,s-2):
            if (n-ex)<2*s*2 or (n-ex)%(2*s): continue
            for st in ({0} if ex==0 else {0,ex}):
                R=(n-ex)//(2*s)
                if st: F=f[st:]
                else: F=f[:n-ex] if ex else f
                g0=np.unique(F[:2*s])
                if len(g0)!=2*s: continue
                g1=np.unique(F[2*s:4*s]); 
                if len(g1)!=2*s or len(np.intersect1d(g0,g1))!=s: continue
                L=[];ok=True; sets=[np.unique(F[2*s*i:2*s*(i+1)]) for i in range(R)]
                if any(len(x)!=2*s for x in sets): continue
                sh=[np.intersect1d(sets[i],sets[i+1]) for i in range(R-1)]
                if any(len(x)!=s for x in sh): continue
                rows=[np.setdiff1d(sets[0],sh[0])]+sh+[np.setdiff1d(sets[-1],sh[-1])]
                if any(len(x)!=s for x in rows): continue
                closed=len(np.intersect1d(rows[0],rows[-1]))==s
                for i,r in enumerate(rows):
                    G_=F[2*s*min(i,R-1):2*s*(min(i,R-1)+1)]; m=np.isin(G_,r); adj={}
                    for t,mm in zip(G_,m):
                        if mm.sum()==2: a,b=t[mm]; adj.setdefault(a,[]).append(b); adj.setdefault(b,[]).append(a)
                    if len(adj)!=s or any(len(set(x))!=2 for x in adj.values()): ok=False;break
                    c=[r[0]]; p=None
                    while len(c)<s:
                        nx=[x for x in adj[c[-1]] if x!=p]; 
                        if not nx: break
                        p=c[-1]; c.append(nx[0])
                    if len(set(c))!=s: ok=False;break
                    c=np.array(c)
                    if L:
                        best=None; A=v[L[-1]]
                        for q in(c,c[::-1]):
                            for o in range(s):
                                d=((v[np.roll(q,o)]-A)**2).sum()
                                if best is None or d<best[0]: best=(d,np.roll(q,o))
                        c=best[1]
                    L.append(c)
                if ok: return v,f,np.array(L),closed,ex>0
    return None
def grid_low(P,lim):
    g=loops(P)
    if g is None: return None
    v,f,L,closed,cap=g; V=v[L]
    if V.shape[0]*V.shape[1]>40000: return None
    if closed: V=V[:-1]
    # the longer way round is the 'length'
    if closed and V.shape[0]<V.shape[1]: V=V.transpose(1,0,2)
    R,s=V.shape[:2]; S=samples(v,f,700); best=None; n0=len(f)
    def tri(rows,cols):
        W=V[np.ix_(rows,cols)]; r,c=W.shape[:2]; vv=W.reshape(-1,3); F=[]
        for i in range(r if closed else r-1):
            for j in range(c): a=i*c+j;b=i*c+(j+1)%c;d=((i+1)%r)*c+j;e=((i+1)%r)*c+(j+1)%c; F+=[(a,b,e),(a,e,d)]
        if cap and not closed:
            for i in range(1,c-1): F+=[(0,i,i+1),((r-1)*c,(r-1)*c+i+1,(r-1)*c+i)]
        return vv,np.array(F)
    for k in sorted({s,8,6,5,4,3}):
        if k>s or k<3: continue
        for c0 in ({0,(s//k)//2} if k<s else {0}):
            cols=np.unique(((np.arange(k)*s/k).astype(int)+c0)%s)
            if len(cols)<3: continue
            W=V[:,cols].reshape(R,-1)
            for tol in (lim*1.0,lim*.7,lim*.45,lim*.25,lim*.1,1e-5):
                keep={0,R-1} if not closed else {0,R//2}
                def dp(a,b,idx):
                    if b-a<2: return
                    t=np.arange(a+1,b); w=(t-a)/(b-a); q=W[idx(a)]*(1-w)[:,None]+W[idx(b)]*w[:,None]; d=np.sqrt(((W[idx(t)]-q)**2).reshape(len(t),-1,3).sum(2)).max(1); i=int(d.argmax())
                    if d[i]>tol: m=int(t[i]); keep.add(int(idx(m))); dp(a,m,idx); dp(m,b,idx)
                id_=lambda x:np.asarray(x)%R
                import sys; sys.setrecursionlimit(5000)
                if closed: dp(0,R//2,id_); dp(R//2,R,id_)
                else: dp(0,R-1,id_)
                rows=np.array(sorted(keep))
                if closed and len(rows)<3: continue
                nt=2*len(rows)*len(cols)
                if best and nt>=best[0]: continue
                vv,F=tri(rows,cols); e=ptri(S,vv[F]).max()
                if e<=lim: best=(len(F),e,vv,F); break
    if best is None: return None
    # facing: same volume sign as the source
    b=best; c=v.mean(0); vol=lambda v,f:(np.cross(v[f[:,0]]-c,v[f[:,1]]-c)*(v[f[:,2]]-c)).sum(); 
    from scipy.spatial import cKDTree
    n0_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n1=np.cross(b[2][b[3][:,1]]-b[2][b[3][:,0]],b[2][b[3][:,2]]-b[2][b[3][:,0]]); _,j=cKDTree(v[f].mean(1)).query(b[2][b[3]].mean(1)); 
    if ((n0_[j]*n1).sum(1)>0).mean()<.5: b=(b[0],b[1],b[2],b[3][:,::-1])
    return b
if __name__=='__main__':
    for ids in ((151,153),(142,),(77,60),(81,79),(193,194,210,214),(64,65,75,76),(161,159)):
        sp=Soup([(i,[0]) for i in ids]); lab=split(sp); seen=set()
        for c in range(lab.max()+1):
            k=np.where(lab==c)[0]; key=(sp.src[k[0]],len(k))
            if key in seen or len(k)<24: continue
            seen.add(key); t=time.time() if 0 else 0; g=grid_low(sp.P[k],.009); b=pick(ladder(sp.P[k]),.009,.14); print(*key,np.ptp(sp.P[k].reshape(-1,3),axis=0).round(2),'grid',None if g is None else (g[0],round(g[1]*1000,1)),'qem',b[0],round(b[1]*1000,1),flush=True)
