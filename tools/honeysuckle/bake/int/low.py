from comp import *
import fast_simplification as fs
def ptri(P,V):
    """min distance of points P(n,3) to triangles V(m,3,3)"""
    V=V[np.linalg.norm(np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]),axis=1)>1e-10]
    if not len(V): return np.full(len(P),1e9)
    a,b,c=V[:,0],V[:,1],V[:,2]; out=np.full(len(P),1e9)
    ab,ac=b-a,c-a; d00=(ab*ab).sum(1);d01=(ab*ac).sum(1);d11=(ac*ac).sum(1);den=np.maximum(d00*d11-d01*d01,1e-18); N=np.cross(ab,ac); nl=np.linalg.norm(N,axis=1)+1e-15
    step=max(1,400000//max(1,len(V)))
    for i in range(0,len(P),step):
        p=P[i:i+step,None]; ap=p-a; d20=(ap*ab).sum(2);d21=(ap*ac).sum(2); v=(d11*d20-d01*d21)/den;w=(d00*d21-d01*d20)/den
        ins=(v>=0)&(w>=0)&(v+w<=1); best=np.where(ins,np.abs((ap*N).sum(2))/nl,1e9)
        for s,e in((a,b),(b,c),(c,a)):
            se=e-s; t=np.clip(((p-s)*se).sum(2)/np.maximum((se*se).sum(1),1e-18),0,1); q=s+t[...,None]*se; best=np.minimum(best,np.linalg.norm(p-q,axis=2))
        out[i:i+step]=best.min(1)
    return out
RNG=np.random.default_rng(5)
def samples(v,f,n=500):
    T_=v[f]; a=np.linalg.norm(np.cross(T_[:,1]-T_[:,0],T_[:,2]-T_[:,0]),axis=1); s=a.sum()
    if s<=0: return v
    k=RNG.choice(len(f),n,p=a/s); r=RNG.random((n,2)); m=r.sum(1)>1; r[m]=1-r[m]; q=T_[k,0]+r[:,:1]*(T_[k,1]-T_[k,0])+r[:,1:]*(T_[k,2]-T_[k,0])
    vs=v if len(v)<900 else v[RNG.choice(len(v),900,False)]
    return np.concatenate([q,vs])
def ladder(P):
    """list of (ntri, err, v, f) from fine to coarse"""
    v,f=weld(P); ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); f=f[ok]; out=[(len(f),0.,v,f)]
    if len(f)<=8: return out
    S=samples(v,f); ext=np.ptp(v,axis=0).max(); ctr=v.mean(0); sc=10/ext; last=len(f)
    a0=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1).sum()
    from bdec import bdecimate
    for r in (.8,.64,.5,.4,.32,.25,.19,.14,.1,.07,.05,.035,.025,.017):
        if len(f)*r<4: break
        v2,f2=bdecimate(v,f,r); f2=f2[(f2[:,0]!=f2[:,1])&(f2[:,1]!=f2[:,2])&(f2[:,0]!=f2[:,2])]
        if len(f2)<4: break
        a=np.linalg.norm(np.cross(v2[f2[:,1]]-v2[f2[:,0]],v2[f2[:,2]]-v2[f2[:,0]]),axis=1); 
        if len(f2)>=last: continue
        last=len(f2)
        if a.sum()<.5*a0: break
        e=ptri(S,v2[f2]).max(); out.append((len(f2),e,v2,f2))
        if e>.15*ext or e>.06: break
    return out
def pick(L,eps,rel=.07):
    ext=np.ptp(L[0][2],axis=0).max(); lim=min(eps,rel*ext); b=L[0]
    for l in L:
        if l[1]<=lim: b=l
    return b
