import numpy as np
from tubes import *
nz=lambda a:a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
def mat(t=(0,0,0),ry=0,s=(1,1,1)):
    c,q=np.cos(ry),np.sin(ry);m=np.eye(4);m[:3,:3]=np.array([[c,0,q],[0,1,0],[-q,0,c]])*np.array(s);m[:3,3]=t;return m
class Patch:
    """a grid of points (rows x cols) with its own rectangle of texture; units: his world units"""
    def __init__(s,P,N=None,uv=None,co=.06,ci=.12,dens=1.,name='',closed=False,flat=False,keep=0,copies=None,pin=False,thick=None,maxlod=2,minseg=3,ctol=1.):
        s.P=np.asarray(P,float); r,c=s.P.shape[:2]; s.co=co;s.ci=ci;s.dens=dens;s.name=name;s.closed=closed;s.copies=copies or [np.eye(4)];s.keep=keep;s.pin=pin;s.maxlod=maxlod;s.minseg=minseg;s.thick=thick;s.ctol=ctol
        if N is None:
            if flat:
                n=nz(np.cross(s.P[-1,-1]-s.P[0,0],s.P[-1,0]-s.P[0,-1])); N=np.tile(n,(r,c,1))
            else: N=s.gridn()
        s.N=np.asarray(N,float)
        if uv is None:
            dv=np.linalg.norm(np.diff(s.P,axis=0),axis=2).mean(1) if r>1 else np.zeros(0); du=np.linalg.norm(np.diff(s.P,axis=1),axis=2).max(0)
            uv=np.zeros((r,c,2)); uv[:,:,0]=np.concatenate([[0],np.cumsum(du)])[None]; uv[:,:,1]=(np.concatenate([[0],np.cumsum(dv)])[::-1]*1. if r>1 else np.zeros(1))[:,None]
            uv[:,:,1]-=uv[:,:,1].min()
        s.uv=uv; s.size=uv.reshape(-1,2).max(0)-uv.reshape(-1,2).min(0); s.uv=uv-uv.reshape(-1,2).min(0); s.cull={}
        s.rows=[np.arange(r)]*3; s.cols=[np.arange(c)]*3; s.off=None
    def gridn(s):
        P=s.P; a=np.gradient(P,axis=0) if P.shape[0]>1 else 0; 
        if s.closed:
            Q=np.concatenate([P[:,-2:-1],P,P[:,1:2]],1); b=(Q[:,2:]-Q[:,:-2])
        else: b=np.gradient(P,axis=1)
        return nz(np.cross(b,a))
    def lod(s,tols,minthick=(0,.5,.9)):
        """thin the rows and columns to a tolerance (his units) for each level"""
        d=np.linalg.norm(s.P.reshape(-1,3).max(0)-s.P.reshape(-1,3).min(0))
        for l,t in enumerate(tols):
            if s.pin and (l==0 or (l==1 and getattr(s,'keepall',False))): continue
            if l>s.maxlod or (l>0 and not s.keep>=l and ((s.thick is not None and s.thick<t*minthick[l]) or d<t*3)): s.rows[l]=None;continue
            s.rows[l]=thin(s.P,t,2,s.uv[:,0,1],(.45,.28,.18)[l])
            k=(s.minseg if l==0 else min(3,s.minseg)); c=thin(s.P[s.rows[l]].transpose(1,0,2),t*s.ctol,k+1 if s.closed else 2)
            if s.closed and len(c)==k+1: c=np.unique(np.round(np.linspace(0,s.P.shape[1]-1,k+1)).astype(int))
            s.cols[l]=c
    def tris(s,l):
        """-> P,N,uv(units),F for level l, culled faces left out"""
        if s.rows[l] is None: return None
        r,c=s.rows[l],s.cols[l]; ix=np.ix_(r,c); P=s.P[ix].reshape(-1,3);N=s.N[ix].reshape(-1,3);U=s.uv[ix].reshape(-1,2);n=len(c);F=[]
        for i in range(len(r)-1):
            for j in range(n-1):
                a=i*n+j;b=a+1;d=a+n;e=d+1; q=[(a,b,e),(a,e,d)]
                if np.linalg.norm(P[a]-P[e])>np.linalg.norm(P[b]-P[d])*1.0001: q=[(a,b,d),(b,e,d)]
                F+=q
        F=np.array(F).reshape(-1,3)
        A=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); F=F[A>1e-7]
        if l in s.cull: F=F[s.cull[l]]
        return P,N,U,F
class Mesh(Patch):
    """free triangles with their own flat layout (units), same interface; F for each level"""
    def __init__(s,P,N,uv,F,co=.06,ci=.12,dens=1.,name='',copies=None,lods=None,maxlod=2):
        s.P=np.asarray(P,float);s.N=np.asarray(N,float);uv=np.asarray(uv,float);s.uv=uv-uv.min(0);s.size=s.uv.max(0);s.co=co;s.ci=ci;s.dens=dens;s.name=name;s.copies=copies or [np.eye(4)]
        F=np.asarray(F).reshape(-1,3); s.Fl=[F]+([None if x is None else np.asarray(x).reshape(-1,3) for x in lods] if lods else [F,F]); s.cull={};s.maxlod=maxlod;s.off=None;s.thick=None;s.keep=2
    def lod(s,*a,**k): pass
    def tris(s,l):
        if l>s.maxlod or s.Fl[l] is None: return None
        F=s.Fl[l]
        if l in s.cull: F=F[s.cull[l]]
        return s.P,s.N,s.uv,F
def thin(P,tol,lo,par=None,sw=0.):
    """indices of the lines (axis 0) needed to stay inside tol"""
    n=len(P); keep=list(range(n))
    if n<=lo: return np.arange(n)
    def err(a,b,mids):
        A,B=P[a],P[b]; d=B-A; L=(d*d).sum(-1)+1e-12; e=0
        for m in mids:
            t=np.clip(((P[m]-A)*d).sum(-1)/L,0,1); e=max(e,np.sqrt((((A+d*t[...,None])-P[m])**2).sum(-1)).max())
            if par is not None and abs(par[b]-par[a])>1e-9: q=(par[m]-par[a])/(par[b]-par[a]); e=max(e,sw*np.sqrt((((A+d*q)-P[m])**2).sum(-1)).max())
        return e
    E={}
    while len(keep)>lo:
        best=(1e9,None)
        for i in range(1,len(keep)-1):
            k=(keep[i-1],keep[i+1])
            if k not in E: E[k]=err(k[0],k[1],range(k[0]+1,k[1]))
            if E[k]<best[0]: best=(E[k],i)
        if best[0]>tol: break
        keep.pop(best[1])
    return np.array(keep)
def tube(G,closed=False,**k):
    """G rings x n points (from his mesh, in order) -> smooth patch round it"""
    G=np.asarray(G); Q=np.concatenate([G,G[:,:1]],1)
    if closed: Q=np.concatenate([Q,Q[:1]],0)
    c=G.mean(1,keepdims=True); 
    if closed: c=np.concatenate([c,c[:1]],0)
    # outward?
    a=np.gradient(Q,axis=0); W=np.concatenate([Q[:,-2:-1],Q,Q[:,1:2]],1); b=W[:,2:]-W[:,:-2]
    if closed:
        W2=np.concatenate([Q[-2:-1],Q,Q[1:2]],0); a=W2[2:]-W2[:-2]
    N=nz(np.cross(b,a))
    if (N*(Q-c)).sum()<0: Q=Q[:,::-1];N=-N[:,::-1]
    k.setdefault('thick',float(np.linalg.norm(G-G.mean(1,keepdims=True),axis=2).mean()*2))
    return Patch(Q,N,closed=True,**k)
def round_tube(path,r,n=6,**k):
    path=np.asarray(path,float); r=np.broadcast_to(r,(len(path),)); d=nz(np.gradient(path,axis=0)); x=np.array([0,1.,0]) if abs(d[0][1])<.9 else np.array([1.,0,0]); G=[]
    for p,t,q in zip(path,d,r):
        x=nz(x-t*(x@t)); y=np.cross(t,x); a=np.arange(n)*2*np.pi/n; G.append(p+q*(np.cos(a)[:,None]*x+np.sin(a)[:,None]*y))
    return tube(np.array(G),**k)
def cap(ring,out,**k):
    """flat end of a ring of points"""
    ring=np.asarray(ring,float);c=ring.mean(0); n=nz(np.asarray(out,float)); x=nz(ring[0]-c-n*((ring[0]-c)@n));y=np.cross(n,x); uv=np.stack([(ring-c)@x,-((ring-c)@y)],1); a=(ring-c)@y;b=(ring-c)@x
    o=np.argsort(np.arctan2(a,b)); m=len(o); F=[(o[0],o[i],o[i+1]) for i in range(1,m-1)]
    return Mesh(ring,np.tile(n,(m,1)),uv,F,**k)
def quad(a,b,c,d,**k):
    """corners round it, counter-clockwise from outside: a b bottom, c d top (c over b)"""
    return Patch(np.array([[a,b],[d,c]],float),flat=True,**k)
def box(c,s,R=np.eye(3),faces='xXyYzZ',**k):
    c=np.asarray(c,float);h=np.asarray(s,float)/2;q=lambda *a:c+R@(np.array(a)*h); out=[]
    F={'Z':[(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],'z':[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],'X':[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],'x':[(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],'Y':[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],'y':[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]}
    for f in faces: out.append(quad(*[q(*a) for a in F[f]],thick=float(min(s)),**k))
    return out
def boxfit(vv):
    """his 8-corner box -> centre, size, rotation"""
    c=vv.mean(0);d=vv-c; o=vv[0]; e=vv-o; L=np.linalg.norm(e,axis=1); idx=np.argsort(L)[1:]
    ax=[]
    for i in idx:
        if len(ax)==3: break
        u=e[i]/L[i]
        if all(abs(u@a[0])<.05 for a in ax): ax.append((u,L[i]))
    if len(ax)<3: return None
    R=np.array([a[0] for a in ax]).T; S=np.array([a[1] for a in ax])
    # nearest to the axes
    p=[int(np.argmax(np.abs(R[:,j]))) for j in range(3)]
    if sorted(p)==[0,1,2]:
        o=np.argsort(p);R=R[:,o];S=S[o]
    R=R*np.sign([R[j,j] or 1 for j in range(3)])
    if np.linalg.det(R)<0: R[:,2]*=-1
    return c,S,R
def lathe(rows,n,phase,facets,crease=35,split=True,name='',**k):
    """rows [(y,r)]; flat facets as he has them, each with its own rectangle, broken where the profile turns sharply"""
    rows=np.array(rows,float);out=[]; a=np.arctan2(np.diff(rows[:,0]),np.diff(rows[:,1])); br=[0]
    for i in range(1,len(rows)-1):
        if abs(np.degrees((a[i]-a[i-1]+np.pi)%(2*np.pi)-np.pi))>crease: br.append(i)
    br.append(len(rows)-1)
    for f in facets:
        t0=phase+f*2*np.pi/n;t1=t0+2*np.pi/n
        for i,j in zip(br[:-1],br[1:]):
            q=rows[i:j+1]; P=np.stack([np.stack([q[:,1]*np.sin(t),q[:,0],q[:,1]*np.cos(t)],1) for t in (t0,t1)],1)
            kk=dict(k);out.append(Patch(P,flat=(j-i==1),name=name,**kk))
    return out
def cull(patches,l,ctx_extra=(),far=60,ndir=48,copies=True):
    """marks the triangles that no eye outside can see (his units)"""
    from rt import RT
    V=[];F=[];o=0
    for p in patches:
        t=p.tris(l)
        if t is None: continue
        for X in p.copies:
            V.append(t[0]@X[:3,:3].T+X[:3,3]);F.append(t[3]+o);o+=len(t[0])
    for v,f in ctx_extra: V.append(v);F.append(np.asarray(f)+o);o+=len(v)
    if not F: return
    rt=RT(np.concatenate(V),np.concatenate(F)); g=np.random.default_rng(1).normal(size=(ndir,3));g=nz(g)
    bc=np.array([[1/3,1/3,1/3],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.46,.46,.08],[.08,.46,.46],[.46,.08,.46]])
    for p in patches:
        t=p.tris(l)
        if t is None or not len(t[3]): continue
        P,N,U,f=t; vis=np.zeros(len(f),bool)
        tri=P[f];n=nz(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])); X=p.copies[0]
        n=nz(n@np.linalg.inv(X[:3,:3])*np.sign(np.linalg.det(X[:3,:3]))); tri=tri@X[:3,:3].T+X[:3,3]
        O=np.einsum('sk,fkc->fsc',bc,tri)+n[:,None]*2e-3; k=len(bc)
        d=np.broadcast_to(g,(len(f),k,ndir,3)).reshape(-1,3).copy(); nn=np.repeat(n,k*ndir,0); s=(d*nn).sum(1); d[s<0]*=-1; ok=np.abs(s)>.03
        r=rt.occ(np.repeat(O.reshape(-1,3),ndir,0),d,np.full(len(d),far)); vis=((r<0)&ok).reshape(len(f),-1).any(1)
        full=np.ones(len(p.rows[l])*0,bool) if False else None
        if l in p.cull:
            old=p.cull[l]; new=old.copy(); new[np.flatnonzero(old)]=vis; p.cull[l]=new
        else: p.cull[l]=vis
