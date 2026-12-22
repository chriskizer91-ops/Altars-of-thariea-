"""Low meshes: decals, shape classes, simplification, tessellation, hidden-face removal. -> work/low.pkl"""
import pickle,time,sys,os
from low import *
from tr import *
from scipy.spatial import ConvexHull
def fl(i,k):  # instances of source mesh i standing on floor k
    y=world(ms[i])[:,1,3]; return (i,[j for j in range(len(y)) if 2.1+6*(k-1)<=y[j]<2.1+6*k])
def hullv(P):
    try: return ConvexHull(P,qhull_options='QJ')
    except Exception: return None
def orient(v,h):
    f=h.simplices.copy(); c=v.mean(0); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); s=(n*(v[f[:,0]]-c)).sum(1)<0; f[s]=f[s][:,::-1]; return f
def convex_low(P,lim,force=False):
    """few-point convex body for a (nearly) convex component"""
    v,f=weld(P); 
    if len(v)<5: return None
    h=hullv(v)
    if h is None: return None
    vol=abs((np.cross(v[f[:,0]],v[f[:,1]])*v[f[:,2]]).sum()/6 - 0); 
    a=v-v.mean(0); vol=abs((np.cross(a[f[:,0]],a[f[:,1]])*a[f[:,2]]).sum()/6)
    if not force and vol<.9*h.volume: return None
    hv=v[np.unique(h.simplices)]; ext=np.ptp(hv,axis=0).max(); 
    c=hv.mean(0); u,s,w=np.linalg.svd(hv-c,full_matrices=False); q=(hv-c)@w.T
    S=set()
    for ax in range(3): S|={int(q[:,ax].argmin()),int(q[:,ax].argmax())}
    S=list(S)
    for _ in range(60):
        hh=hullv(hv[S])
        if hh is None or len(S)<4:
            r=[i for i in range(len(hv)) if i not in S]
            if not r: return None
            d=np.linalg.norm(hv[r][:,None]-hv[S][None],axis=2).min(1); S.append(r[int(d.argmax())]); continue
        d=(hv@hh.equations[:,:3].T+hh.equations[:,3]).max(1); i=int(d.argmax())
        if d[i]<=lim: break
        S.append(i)
    p=hv[S]; hh=hullv(p); used=np.unique(hh.simplices); m=np.full(len(p),-1); m[used]=np.arange(len(used)); p=p[used]
    ff=m[hh.simplices]; c=p.mean(0); n=np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]]); s=(n*(p[ff[:,0]]-c)).sum(1)<0; ff[s]=ff[s][:,::-1]
    ff=ff[np.linalg.norm(np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]]),axis=1)>1e-9]
    k=min(1.08,(h.volume/max(hh.volume,1e-12))**(1/3)); p=c+(p-c)*(1+(k-1)*.7)
    return len(ff),lim,p,ff
def best_low(P,eps,rel):
    v0,f0=weld(P); ext=np.ptp(v0,axis=0).max(); lim=min(eps,rel*ext)
    b=pick(ladder(P),eps,rel); 
    if b[0]>8:
        c=convex_low(P,lim)
        if c is not None and c[0]<b[0]: b=c
    v,f=b[2],b[3]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); return v,f[ok],max(b[1],1e-4)
def tess(v,f,L,amin):
    v=[*map(np.array,v)]; f=[tuple(t) for t in f]
    for _ in range(8):
        V=np.array(v); F=np.array(f); T_=V[F]; a=np.linalg.norm(np.cross(T_[:,1]-T_[:,0],T_[:,2]-T_[:,0]),axis=1); ln=np.linalg.norm(T_-np.roll(T_,-1,1),axis=2); al=a[:,None]/np.maximum(ln,1e-9); el={}
        for t,i in zip(*np.where((ln>L)&(al>L*.45)|(ln>max(1.6,2.2*L))&(al>.012))): e=(int(F[t,i]),int(F[t,(i+1)%3])); el[(min(e),max(e))]=1
        if not el: break
        for e in el: el[e]=len(v); v.append((V[e[0]]+V[e[1]])/2)
        nf=[]
        for a_,b_,c_ in f:
            m=[el.get((min(x,y),max(x,y))) for x,y in((a_,b_),(b_,c_),(c_,a_))]; k=sum(x is not None for x in m)
            if k==0: nf.append((a_,b_,c_)); continue
            while (k==1 and m[0] is None) or (k==2 and m[2] is not None): a_,b_,c_=b_,c_,a_; m=[m[1],m[2],m[0]]
            if k==1: nf+= [(a_,m[0],c_),(m[0],b_,c_)]
            elif k==2: nf+=[(m[0],b_,m[1]),(a_,m[0],m[1]),(a_,m[1],c_)]
            else: nf+=[(a_,m[0],m[2]),(m[0],b_,m[1]),(m[2],m[1],c_),(m[0],m[1],m[2])]
        f=nf
    return np.array(v),np.array(f)
def decal(sp,lab,t,amax=.5):
    """root component of every component; small thin things lying within t of a bigger surface are painted onto it"""
    n=lab.max()+1; tr=Tracer(sp.P); order=np.argsort(lab,kind='stable'); st=np.searchsorted(lab[order],np.arange(n+1)); root=np.arange(n)
    area=np.linalg.norm(np.cross(sp.P[:,1]-sp.P[:,0],sp.P[:,2]-sp.P[:,0]),axis=1)/2; ca=np.bincount(lab,area)
    O=[];D=[];Cx=[];Tm=[]
    for c in range(n):
        k=order[st[c]:st[c+1]]; P=sp.P[k].reshape(-1,3); m=P.mean(0)
        if len(k)>200: continue
        w,V=np.linalg.eigh(np.cov((P-m).T)+np.eye(3)*1e-12); q=(P-m)@V; e=np.ptp(q,axis=0); ax=V[:,0]
        if e[0]>t or ca[c]>amax: continue
        j=RNG.integers(0,len(k),10); b=RNG.dirichlet([1,1,1],10); s=(sp.P[k[j]]*b[:,:,None]).sum(1)
        axes=[ax] if e[1]>1.6*t else [V[:,0],V[:,1]]+([V[:,2]] if e[2]<1.6*t else [])
        for a in axes:
            for sg in(1,-1): O.append(s+0*a);D.append(np.repeat((a*sg)[None],10,0));Cx.append(np.full(10,c));Tm.append(np.full(10,t))
    if not O: return root
    O=np.concatenate(O);D=np.concatenate(D);Cx=np.concatenate(Cx);Tm=np.concatenate(Tm); par=np.full(len(O),-1); act=np.arange(len(O)); o=O-D*1e-4; off=np.zeros(len(O))
    for _ in range(6):
        if not len(act): break
        h,z,_b=tr.hit(o[act],D[act]); off[act]+=z; ok=(h>=0)&(off[act]<=t); act=act[ok];h=h[ok]; own=(lab[h]==Cx[act])|(ca[lab[h]]<1.5*ca[Cx[act]]); par[act[~own]]=lab[h[~own]]; act=act[own]; o[act]=O[act]+D[act]*(off[act]+2e-4)[:,None]; off[act]+=2e-4
    par=par.reshape(-1,10); cx=Cx.reshape(-1,10)[:,0]
    for r,c in zip(par,cx):
        if root[c]!=c: continue
        g=r[r>=0]
        if len(g)>=6:
            u,cnt=np.unique(g,return_counts=True); b=u[cnt.argmax()]
            if cnt.max()>=5: root[c]=b
    for c in range(n):
        r=c;i=0
        while root[r]!=r and i<20: r=root[r];i+=1
        root[c]=r
    return root
def gclasses(sp,groups,smin=.6,smax=1.7):
    """groups: list of (tri idx all, tri idx root). affine classes over whole groups"""
    out={};res=[]
    for gi,(k,kr) in enumerate(groups):
        P=sp.P[k].reshape(-1,3); C=sp.C[k].reshape(-1,3); key=(tuple(sp.mat[k]) if len(k)<4000 else gi,len(k)); H=np.c_[P,np.ones(len(P))]; hit=False; ext=np.ptp(P,axis=0).max()
        for cl in out.get(key,[]):
            X=cl['pinv']@P; r=np.abs(cl['H']@X-P).max()
            if r>max(3e-4,.006*ext): continue
            A=X.T; sv=np.linalg.svd(A[:,:3],compute_uv=0)
            if (sv.min()<smin and cl['rank']>=3) or sv[1]<smin or sv[0]>smax: continue
            rat=(C.mean(0)+1e-3)/(cl['C'].mean(0)+1e-3)
            if rat.max()/rat.min()>1.7 or rat.max()>2.2 or rat.min()<.45: continue
            if (np.abs(cl['C']*rat-C)/(C+.03)).mean()>.13: continue
            if cl['rank']<3:  # flat: give the map a proper third axis
                U,s_,Vt=np.linalg.svd(A[:,:3]); n0=cl['n']; Pl=cl['H'][:,:3]; 
                L=A[:,:3]; m1=L@cl['t1'];m2=L@cl['t2']; nn=np.cross(m1,m2);nn/=np.linalg.norm(nn)+1e-12; L=np.outer(m1,cl['t1'])+np.outer(m2,cl['t2'])+np.outer(nn,n0); A=np.c_[L,P.mean(0)-L@Pl.mean(0)]
            cl['m'].append((A,rat,gi)); hit=True; break
        if not hit:
            U,s,Vt=np.linalg.svd(P-P.mean(0),full_matrices=False); rk=int((s>1e-3*max(s[0],1e-9)).sum())
            cl=dict(g=gi,H=H,C=C,pinv=np.linalg.pinv(H,rcond=1e-5),rank=rk,t1=Vt[0],t2=Vt[1],n=np.cross(Vt[0],Vt[1]),m=[(np.eye(3,4),np.ones(3),gi)]); out.setdefault(key,[]).append(cl); res.append(cl)
    return res
class Elem:
    """one source set turned into classes of low meshes"""
    def __init__(s,name,sp,eps=.005,rel=.08,dt=.006,L=.25,amin=.03,panels=(),over=None,dens=1.,damax=.5,hull=None):
        s.name=name;s.sp=sp;s.cl=[];s.dens=dens
        lab=split(sp); root=decal(sp,lab,dt,damax) if dt else np.arange(lab.max()+1); rl=root[lab]; order=np.argsort(rl,kind='stable'); st=np.searchsorted(rl[order],np.arange(lab.max()+2)); G_=[]
        for r in np.unique(rl):
            k=order[st[r]:st[r+1]]; G_.append((k,k[lab[k]==r]))
        for cl in gclasses(sp,G_):
            k,kr=G_[cl['g']]; e=eps;rr=rel
            P=sp.P[kr]; x_=np.ptp(P.reshape(-1,3),axis=0).max(); rr=.3 if x_<.05 else .22 if x_<.12 else .14 if x_<.35 else rel
            if M[sp.mat[kr[0]]]['name']=='cloth': e*=1.8 if x_<2 else .9
            if M[sp.mat[kr[0]]]['name']=='Stargold': e=.0022
            if M[sp.mat[kr[0]]]['name']=='': e*=.6
            fh=hull and hull(sp,kr)
            if fh: c=convex_low(P,min(e,rr*np.ptp(P.reshape(-1,3),axis=0).max()),True); v,f,er=c[2],c[3],c[1]+.01
            else: v,f,er=best_low(P,e,rr)
            ed=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); _,ec=np.unique(ed,axis=0,return_counts=True); op=(ec==1).sum()>.04*len(ec)+2
            v,f=tess(v,f,L,amin); s.cl.append(dict(open=bool(op),v=v,f=f,k=k,h=er*1.5+.002+(dt if len(k)>len(kr) else 0),m=cl['m'],proj=None))
    def panel(s,v,f,hi,h,d=None,L=None,dens=1.,n=1):
        """hand made low surface; hi: Soup painted on it by rays along d (or its normals)"""
        if L: v,f=tess(np.array(v,float),np.array(f),L,.01)
        b=len(s.sp.P); s.sp.cat(hi); s.cl.append(dict(v=np.array(v,float),f=np.array(f),k=np.arange(b,b+len(hi.P)),h=h,m=[(np.eye(3,4),np.ones(3),-1)],proj=d,dens=dens)); return s
    def tris(s): return sum(len(c['f'])*len(c['m']) for c in s.cl)
    def world(s): # low triangles of all members: P, (class, member, face)
        P=[];I=[]
        for ci,c in enumerate(s.cl):
            for mi,(A,r,g) in enumerate(c['m']):
                keep=c.get('keep'); 
                k=np.arange(len(c['f'])) if keep is None else np.where(keep[mi])[0]
                v=c['v']@A[:,:3].T+A[:,3]; F=c['f'][k]
                if np.linalg.det(A[:,:3])<0: F=F[:,::-1]
                P.append(v[F]); I.append(np.stack([np.full(len(k),ci),np.full(len(k),mi),k],1))
        return np.concatenate(P),np.concatenate(I)
