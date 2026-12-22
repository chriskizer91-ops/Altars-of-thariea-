import numpy as np
from comp import *
def mk(v,rings,k,closed):
    # order each ring by angle, aligned with the ring before
    P=np.array([v[r].mean(0) for r in rings]);R=np.array([np.linalg.norm(v[r]-q,axis=1).mean() for r,q in zip(rings,P)])
    m=len(P); G=np.zeros((m,k,3)); prev=None
    for i,r in enumerate(rings):
        d=(P[(i+1)%m]-P[i-1]) if closed else P[min(i+1,m-1)]-P[max(i-1,0)]
        q=v[r]-P[i]
        nn=np.linalg.svd(q)[2][2] if np.linalg.norm(q)>1e-6 else d
        if nn@d<0: nn=-nn
        if prev is None: x=q[0]-nn*(q[0]@nn)
        else: x=prev-nn*(prev@nn)
        x/=max(1e-9,np.linalg.norm(x)); y=np.cross(nn,x); a=np.arctan2(q@y,q@x); o=np.argsort((a+1e-3+np.pi/k)%(2*np.pi))
        G[i]=v[r][o]; prev=x
        if prev is not None and i>0:
            # best shift
            s=min(range(k),key=lambda s:((np.roll(G[i]-P[i],-s,0)-(G[i-1]-P[i-1]))**2).sum()); G[i]=np.roll(G[i],-s,0)
    return ('tube',P,R,k,closed,G)
def poles(v,f,n,nb,val):
    for p in list(np.argsort(-val,kind='stable')[:14])+list(np.argsort(val,kind='stable')[:14]):
        k=val[p]; dist=np.full(n,-1);dist[p]=0;fr=[p];L=0;rings=[]
        while fr:
            L+=1;nx=[]
            for a in fr:
                for b in nb[a]:
                    if dist[b]<0:dist[b]=L;nx.append(b)
            if nx:rings.append(nx)
            fr=nx
        if len(rings)>=3 and len(rings[-1])==1 and all(len(r)==k for r in rings[:-1]):
            return mk(v,rings[:-1],int(k),False)
    return None
def flatrings(G):
    for r in G:
        q=r-r.mean(0); s=np.linalg.svd(q)[1]
        if s[0]>1e-3 and s[2]>.25*s[1]: return False
    return True
def fit(v,f):
    """v,f: one welded component. -> ('box',) | ('tube',path,rad,rings,closed) | ('other',)"""
    n=len(v)
    if n==8 and len(f)==12: return ('box',)
    if n==6 and len(f)==8: return ('octa',)
    nb=[set() for _ in range(n)]
    for a,b,c in f: nb[a]|={b,c};nb[b]|={a,c};nb[c]|={a,b}
    val=np.array([len(x) for x in nb])
    if len(f)==2*n and (val==6).all():
        c=v.mean(0);u,s,w=np.linalg.svd(v-c,full_matrices=False); q=(v-c)@w.T; a=np.arctan2(q[:,1],q[:,0]); o=np.argsort(a); d=np.diff(a[o]); 
        k=np.concatenate([[0],np.flatnonzero(d>max(1e-3,d.max()*.3))+1,[n]]); g=[o[k[i]:k[i+1]] for i in range(len(k)-1)]
        if len(g)>1 and len(g[0])!=len(g[1]) and len(g[0])+len(g[-1])==len(g[1]): g[0]=np.concatenate([g[0],g[-1]]);g=g[:-1]
        if len({len(x) for x in g})==1 and len(g[0])>2:
            return mk(v,g,len(g[0]),True)
        return ('other',)
    N=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);N/=np.maximum(1e-12,np.linalg.norm(N,axis=1,keepdims=True))
    ed={}
    for i,t in enumerate(f):
        for a,b in ((0,1),(1,2),(2,0)): ed.setdefault((min(t[a],t[b]),max(t[a],t[b])),[]).append(i)
    best=None
    for thr in (.9995,.97,.88):
        if best: break
        if thr==.97:
            r=poles(v,f,n,nb,val)
            if r and flatrings(r[5]): return r
        lab=np.arange(len(f))
        def rt(i):
            while lab[i]!=i:lab[i]=lab[lab[i]];i=lab[i]
            return i
        for e in ed.values():
            if len(e)==2 and N[e[0]]@N[e[1]]>thr: lab[rt(e[0])]=rt(e[1])
        gr={}
        for i in range(len(f)): gr.setdefault(rt(i),[]).append(i)
        for g in sorted(gr.values(),key=lambda g:-len(g))[:12]:
            vs=set(f[g].ravel().tolist());k=len(vs)
            if k<3 or len(g)!=k-2: continue
            dist=np.full(n,-1);dist[list(vs)]=0;fr=list(vs);rings=[fr]
            while fr:
                nx=[]
                for a in fr:
                    for b in nb[a]:
                        if dist[b]<0:dist[b]=1;nx.append(b)
                if nx:rings.append(nx)
                fr=nx
            if len(rings)>1 and all(len(r)==k for r in rings) and (best is None or len(rings)>len(best) or k>len(best[0])): best=rings
    if best:
        return mk(v,best,len(best[0]),False)
    return ('other',)
def fitgeo(g,raw=False):
    v,f=g['position'].astype(float),g['idx']
    ids=np.arange(len(f))
    if not raw: v,f,ok,_=weld(v,f); ids=np.flatnonzero(ok)
    out=[]
    for c in comps(v,f):
        vv,ff=sub(v,f[c])
        if raw:
            k=int(ff[0][2]-ff[0][0]); assert len(vv)%k==0,(k,len(vv)); G=vv.reshape(-1,k,3); P=G.mean(1); out.append((('tube',P,np.linalg.norm(G-P[:,None],axis=2).mean(1),k,False,G),vv,ff,ids[c])); continue
        out.append((fit(vv,ff),vv,ff,ids[c]))
    return out
