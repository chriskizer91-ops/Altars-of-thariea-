import numpy as np
from lib import *; from low import *; from tubes import *
nzz=nz
tau=2*np.pi
def frame(i,k=0,s=None):
    """scale-only frame of a module: S, and what brings his world instance k there"""
    W=insts(M[i])[k]; s=np.linalg.norm(W[:3,:3],axis=0) if s is None else np.asarray(s,float); S=np.diag([*s,1.]); return S,S@np.linalg.inv(W)
def places(ids_,S):
    return np.concatenate([insts(M[i]) for i in ids_])@np.linalg.inv(S)
_f={}
def fits(i,raw=False):
    if i not in _f:
        g=geo(M[i]['geo']);_f[i]=fitgeo(g,raw)
    return _f[i]
def ap(X,v): return v@X[:3,:3].T+X[:3,3]
def auto(i,X,minr=0,maxr=9e9,sel=None,capr=9e9,boxes=None,boxmin=0,raw=False,**k):
    """his tubes and boxes of mesh i (geometry frame -> X) as patches; minr/maxr on the mean radius after X"""
    out=[]; s=np.cbrt(abs(np.linalg.det(X[:3,:3])))
    for n,(t,vv,ff,_) in enumerate(fits(i,raw)):
        if sel is not None and not sel(vv): continue
        if t[0]=='tube':
            r=t[2].mean()*s
            if not minr<=r<=maxr: continue
            G=ap(X,t[5].reshape(-1,3)).reshape(t[5].shape); out.append(tube(G,t[4],**k))
            if not t[4]:
                for e,o in ((0,1),(-1,-2)):
                    if t[2][e]*s>=capr: out.append(cap(G[e],G[e].mean(0)-G[o].mean(0),**{a:b for a,b in k.items() if a in('co','ci','dens','copies','name')}))
        elif t[0]=='box' and boxes is not None:
            b=boxfit(ap(X,vv))
            if b is None or b[1].min()<boxmin: continue
            out+=box(*b,faces=boxes,**k)
    return out
def pane(i,X,**k):
    """a flat plate of his (glass): its front outline, kept as it is"""
    g=geo(M[i]['geo']);v=ap(X,g['position'].astype(float)); F=g['idx']; n=nzz(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])).sum(0)
    if n[2]<0: F=F[:,[0,2,1]]
    return Mesh(v,np.tile([0,0,1.],(len(v),1)),np.stack([v[:,0],-v[:,1]],1),F,**k)
def rotY(a): return mat(ry=a)
def prism(y0,y1,r0,r1,n,c=(0,0),phase=0,capt=False,capb=False,**k):
    a=phase+np.arange(n)*tau/n; ring=lambda y,r:np.stack([c[0]+r*np.sin(a),np.full(n,y),c[1]+r*np.cos(a)],1); G=np.array([ring(y0,r0),ring(y1,r1)]); o=[tube(G,**k)]; kk={a:b for a,b in k.items() if a in('co','ci','dens','copies','name')}
    if capt:o.append(cap(G[1],(0,1,0),**kk))
    if capb:o.append(cap(G[0],(0,-1,0),**kk))
    return o
MODS={}
def mod(name,high,patches,inst,tol=(.03,.14,.7),ctx=(),**k): MODS[name]=dict(high=high,patches=patches,inst=inst,tol=tol,ctx=ctx,**k)
def plane(z,s=40):
    v=np.array([[x,y,q] for q in(z,z-60) for y in(-s,s) for x in(-s,s)],float); return (v,[(0,1,2),(1,3,2),(4,5,6),(5,7,6),(0,1,4),(1,5,4),(2,3,6),(3,7,6),(0,2,4),(2,6,4),(1,3,5),(3,7,5)])
def outw(W): return W[(W[:,:3,2]*W[:,:3,3]*[1,0,1]).sum(1)>0]   # his inner windows look into the rooms: not mine
# ---- windows
def lancet(ids,k=0,dens=1.):
    S,X=frame(ids[0],k); P=[pane(ids[0],S,co=.55*S[2,2],ci=.1,dens=dens*1.15,name='pane')]
    big=lambda vv:len(vv)==104
    P+=auto(ids[1],S,sel=big,co=.2,ci=.2,dens=dens,minseg=4,ctol=3,maxlod=1)
    P+=auto(ids[2],S,sel=big,co=.05,ci=.1,dens=dens,minseg=3,ctol=4,maxlod=0)
    P+=auto(ids[1],S,sel=lambda v:len(v)==8,boxes='xXZ',co=.22,ci=.1,dens=dens,maxlod=1)
    c=fits(ids[2]); B=[boxfit(ap(S,v)) for t,v,f,_ in c if t[0]=='box']; B=[b for b in B if b]
    sill=[b for b in B if b[1][0]>2*S[0,0]]; cp=[b for b in B if b[1][0]<1*S[0,0]]
    lo=min((b[0]-b[1]/2 for b in sill),key=lambda q:q[1]);hi=max((b[0]+b[1]/2 for b in sill),key=lambda q:q[1])
    P+=box((lo+hi)/2,hi-lo,faces='xXyYZ',co=.05,ci=.3,dens=dens,maxlod=1)
    for sx in(-1,1):
        q=[b for b in cp if b[0][0]*sx>0]; base=min(q,key=lambda b:b[0][1]); top=[b for b in q if b is not base]
        a=np.min([b[0]-b[1]/2 for b in top],0);b_=np.max([b[0]+b[1]/2 for b in top],0)
        P+=box(base[0],base[1],faces='xXYZ',co=.05,ci=.15,dens=dens,maxlod=0)+box((a+b_)/2,b_-a,faces='xXyYZ',co=.05,ci=.2,dens=dens,maxlod=1)
    return S,X,P
AMB=[0,1,2,3];VIO=[4,5,6,7]
S,X,P=lancet([0,1,2,3],0); mod('lancet',[(i,[0],X) for i in AMB],P,outw(places([0],S)),tol=(.09,.25,.7),ctx=[plane(0.0)])
S,X,P=lancet([4,5,6,7],0); mod('lancetv',[(i,[0],X) for i in VIO],P,outw(places([4],S)),tol=(.09,.25,.7),ctx=[plane(0.0)])
S,X,P=lancet([0,1,2,3],0); Wb=insts(M[323]); k=1 if np.linalg.norm(Wb[1][:3,1])>np.linalg.norm(Wb[0][:3,1]) else 0
_s=np.linalg.norm(Wb[:,:3,1],axis=1); k=int(np.argmin(_s)); Sb=np.diag([*np.linalg.norm(Wb[k][:3,:3],axis=0),1.]); Xb=Sb@np.linalg.inv(Wb[k])
def lancetb():
    Mm=M[323:327]; 
    global frame
    f0=frame; S0=Sb
    P=lancet_from(S0); return P
def lancet_from(S):
    f=globals()['frame']; globals()['frame']=lambda i,k=0,s=None:(S,None)
    try: return lancet([0,1,2,3])[2]
    finally: globals()['frame']=f
mod('lancetb',[(i,[k],Xb) for i in range(323,327)],lancet_from(Sb),places([323],Sb),tol=(.07,.25,.7),ctx=[plane(0.0)])
# ---- paired finials
S,X=frame(8); P=[]
P+=auto(8,S,boxes='xXZ',co=.12,ci=.1,sel=lambda v:len(v)==8)
P+=auto(8,S,sel=lambda v:len(v)==12,co=.12,ci=.1,minseg=4,maxlod=1)
P+=auto(9,S,sel=lambda v:len(v)==114,co=.03,ci=.1,maxlod=1,ctol=4)
P+=auto(10,S,sel=lambda v:len(v)==21,co=.05,ci=.1,ctol=3,maxlod=1)
for sx in(-1,1):
    for (a,b,r) in ((.18,.46,.37),(3.03,3.4,.41)): P+=[p for p in prism(a*S[1,1],b*S[1,1],r*S[0,0],r*S[0,0],6,(sx*1.9*S[0,0],.365*S[2,2]),maxlod=0,capt=1,co=.06,ci=.35)]
mod('finial',[(i,[0],X) for i in(8,9,10)],P,places([8],S),tol=(.09,.4,.7),ctx=[plane(-.02)])
# ---- hanging lanterns
S,X=frame(11,0,(2.,2.,2.)); X=S@np.linalg.inv(insts(M[11])[0]); s=2.
P=[]
a=np.arange(6)*tau/6; 
def lring(y,r,n=6,ph=0): a=ph+np.arange(n)*tau/n; return np.stack([r*np.sin(a),np.full(n,y),r*np.cos(a)],1)*s
P.append(tube(np.array([lring(-.37,.30),lring(.37,.30)]),co=.06,ci=.1,dens=1.6,keep=2,minseg=4))
P.append(tube(np.array([lring(.36,.40),lring(.72,.06)]),co=.05,ci=.1,dens=1.4,keep=2,minseg=4))
P.append(tube(np.array([lring(-.72,.05),lring(-.36,.36)]),co=.05,ci=.1,dens=1.2,keep=1,minseg=4))
for y in(.385,-.385): P.append(tube(np.array([lring(y-.05,.46,8),lring(y+.05,.46,8)]),co=.04,ci=.12,dens=1.4,maxlod=0))
P+=auto(11,S,sel=lambda v:len(v)==35,co=.03,ci=.05,dens=1.2,maxlod=0,ctol=5,minseg=2)
_w=places([11],S); _w=_w[np.hypot(_w[:,0,3],_w[:,2,3])>13.3]
mod('lantern',[(i,[0],X) for i in(11,12)],P,_w,tol=(.12,.35,.9))
# ---- ribbed piers
def pier(S,W,ids,k,name,ctx=()):
    rows=[(0,.78),(.31,.67),(.31,.69),(.47,.60),(.74,.60),(.76,.53),(4.66,.40),(4.68,.50),(4.98,.50),(5.0,.47),(5.19,.74),(5.40,.71),(5.41,.71),(6,.86)]
    ph=np.radians(-90); L=[]
    for f in range(10): pass
    G=np.array([[ (r*np.sin(ph+j*tau/10),y,r*np.cos(ph+j*tau/10)) for j in range(10)] for y,r in rows]); G=ap(S,G.reshape(-1,3)).reshape(G.shape)
    P=[tube(G,co=.14,ci=.16,dens=1.,keep=2,minseg=5,ctol=2.4,maxlod=1)]
    mod(name,[(i,[k],S@np.linalg.inv(insts(M[ids[0]])[k])) for i in ids],P,W,ctx=ctx,tol=(.10,.4,.9))
S,X=frame(15); pier(S,places([15],S),[15,16],0,'pier',ctx=[plane(-.35*2.04)])
W=insts(M[327]);S=np.diag([*np.linalg.norm(W[0][:3,:3],axis=0),1.]); pier(S,places([327],S),[327,328],0,'pierb',ctx=[plane(-.35*2.27)])
# ---- wing spires on the great columns
ks=np.linalg.norm(insts(M[32])[:,:3,0],axis=1); k=int(np.argmin(abs(ks-2.08))); S,X=frame(32,k); s=S[0,0]
ph=np.radians(-90); C10=[rotY(j*tau/10) for j in range(10)]
rows=[(0,2.70),(.58,2.72),(.60,2.76),(.88,2.34)]
P=lathe(np.array(rows)*s,10,ph,[0],crease=60,co=.05,ci=.1,copies=C10,keep=2)
P+=lathe(np.array([(.88,2.31),(4.38,2.13)])*s,10,ph,[0],co=.45*s,ci=.1,copies=C10,keep=2,dens=1.3)
P+=lathe(np.array([(4.36,2.26),(4.72,2.69),(4.73,2.79),(4.86,2.84),(4.93,3.30)])*s,10,ph,[0],crease=70,co=.05,ci=.12,copies=C10,keep=1)
P+=lathe(np.array([(4.86,3.30),(5.0,3.30),(5.64,2.76),(6.34,2.31),(7.04,1.91),(7.74,1.56),(8.44,1.23),(9.14,.95),(9.84,.70),(10.54,.49),(11.24,.33),(12.64,.13),(13.1,.09)])*s,10,ph,[0],crease=60,co=.16,ci=.1,copies=C10,keep=2)
P+=[p for p in auto(33,S,sel=lambda v:len(v)==12 and v[:,1].min()>4.8,co=.03,ci=.05,dens=.8,maxlod=0)]
g=[p for p in auto(33,S,sel=lambda v:len(v)==84,co=.03)] or prism(13.0*s,13.62*s,.2*s,.2*s,5,co=.12*s,ci=.2*s)
P+=prism(13.02*s,13.35*s,.12*s,.31*s,5,co=.05,ci=.2,maxlod=0)+prism(13.35*s,13.9*s,.31*s,.30*s,5,co=.1,ci=.2,keep=1)
G=np.array([[ (r*np.sin(j*tau/5),y,r*np.cos(j*tau/5)) for j in range(5)] for y,r in((13.8,.26),(14.4,.38),(15.1,.32),(15.78,.01))])*s; P.append(tube(G,co=.12,ci=.3,keep=1,dens=1.2))
mod('wing',[(i,[k],X) for i in range(32,39)],P,places([32],S),tol=(.09,.35,1.6))
# ---- clerestory roofs
S,X=frame(39); s=2.04; C20=[rotY(j*tau/20) for j in range(20)]
rows=[(-.52,11.22),(-.40,11.27),(-.30,11.40),(-.19,11.36),(-.05,10.62),(.12,10.40),(.5,9.72),(.85,9.18),(1.42,8.40)]
def sec(rows,n,f0,s,**k):
    a=(f0,f0+tau/n); return Patch(np.array([[ (r*np.sin(t),y,r*np.cos(t)) for t in(a[0],(a[0]+a[1])/2,a[1])] for y,r in rows])*s,copies=[rotY(j*tau/n) for j in range(n)],**k)
P=[sec(rows,20,np.radians(-99),s,co=.12,ci=.14,keep=2),sec([(1.42,8.39),(.95,8.46),(-.1,8.47)],20,np.radians(-99),s,co=.05,ci=1.2,dens=.6,keep=1),sec([(-.1,8.45),(-.52,11.22)],20,np.radians(-99),s,co=.06,ci=.7,dens=.5,keep=1)]
one=lambda v:abs(np.degrees(np.arctan2(v[:,0].mean(),v[:,2].mean()))+90)<3
rb=[p for p in auto(40,S,sel=lambda v:len(v)==102 and one(v),co=.03,ci=.05,copies=C20,ctol=3)]
for p in rb: p.maxlod=1
P+=rb+auto(41,S,sel=one,co=.03,ci=.05,copies=C20,minseg=4,ctol=4,maxlod=1)
mod('clere',[(i,[0],X) for i in(39,40,41)],P,places([39],S),tol=(.14,.4,.9))
# ---- stone cornice rings (ten flat sides)
S,X=frame(13); a=np.degrees(np.arctan2(-7.81,-2.54)) # the middle of one side
rows=[(-.70,8.34),(-.92,8.34),(-.92,8.44),(-.83,8.46),(-.82,8.62),(-.55,8.64),(-.52,8.70),(-.18,8.70),(-.10,8.84),(.04,8.84),(.04,8.3)]
rows=[(y,r/np.cos(np.pi/10)) for y,r in rows]
P=lathe(np.array(rows)*2.04,10,np.radians(a)-tau/20,[0],crease=100,co=.12,ci=.3,copies=C10,keep=2)
mod('cornice',[(i,[0],X) for i in(13,14)],P,places([13],S),tol=(.06,.25,1.2))
# ---- hanging harps
S,X=frame(52,0,(2.8,)*3); P=[]
P+=auto(52,S,sel=lambda v:len(v) in(85,),co=.02,ci=.04,dens=.9,maxlod=1); g=fits(52)
# the eight curved ribs: four came apart, the rest are one piece; draw the missing ones by turning the found
R4=[]
fd=[p for p in P]; 
def rib(a): 
    y=np.array([0,-.31,-.65,-1.01,-1.33,-1.8,-2.25]);r=np.array([.01,.14,.26,.345,.32,.24,.165]); return round_tube(np.stack([r*np.sin(a),y,r*np.cos(a)],1)*2.8,.02*2.8,3,co=.05,ci=.05,dens=.9,maxlod=0)
ang=sorted(set(np.round(np.degrees(np.arctan2(p.P[p.P.shape[0]//2,:,0].mean(),p.P[p.P.shape[0]//2,:,2].mean()))) for p in fd)); P=[rib(np.radians(ang[0])+j*tau/6) for j in range(6)]
for y,r in((-1.01,.375),(-1.33,.335)): P.append(tube(np.array([lring(y-.035,r)*1.4,lring(y+.035,r)*1.4]),co=.04,ci=.06,keep=1))
P+=auto(52,S,sel=lambda v:len(v)==14,co=.03,ci=.05,maxlod=0,ctol=3)
P+=auto(54,S,co=.03,ci=.05,dens=1.3,keep=2,minseg=3)
P.append(tube(np.array([lring(-1.3,.30)*1.4,lring(-1.0,.33)*1.4,lring(-.31,.13)*1.4,lring(0,.01)*1.4]),co=.1,ci=.4,keep=2,dens=.8)); P[-1].only2=True
for q in P[6:]: q.maxlod=2 if q.P.shape[0]==3 else 0
mod('harp',[(i,[0],S@np.linalg.inv(insts(M[52])[0])) for i in(52,53,54)],P,places([52],S),tol=(.14,.3,.8))
# ---- gallery rail
S,X=frame(55); P=auto(55,S,co=.02,ci=.04,dens=1.3,maxlod=1)+auto(56,S,co=.03,ci=.05,dens=1.4,keep=1)
mod('gallery',[(i,[0],X) for i in(55,56)],P,places([55],S),tol=(.1,.4,1.))
# ---- gold ivy beside the windows
S,X=frame(49); P=auto(49,S,sel=lambda v:len(v)==65,co=.02,ci=.04,dens=1.1,minseg=2,ctol=5,maxlod=0)
for t,v,f,_ in fits(49):
    if len(f)==2:
        v=ap(S,v); n=nzz(np.cross(v[f[0][1]]-v[f[0][0]],v[f[0][2]]-v[f[0][0]])); x=nzz(v[f[0][1]]-v[f[0][0]]);y=np.cross(n,x); P.append(Mesh(v,np.tile(n,(len(v),1)),np.stack([v@x,-(v@y)],1),f,co=.03,ci=.05,maxlod=0))
P+=auto(49,S,sel=lambda v:len(v)==8,boxes='YZ',co=.05,ci=.05,maxlod=0)
for i in(50,51):
    for t,v,f,_ in fits(i):
        c=ap(S,v).mean(0); h=(ap(S,v).max(0)-ap(S,v).min(0))/2
        if c[1]<.3*2.04: h=np.array([.09,.075,.1])*2.04
        r=np.array([[-1,0,0],[0,-1,0],[1,0,0],[0,1,0]])*h; top=c+[0,0,h[2]]; V=np.array([*(c+r),top]); P.append(Mesh(V,nzz(np.array([*(r*[1,1,0]+[0,0,.03]),[0,0,1]])),np.stack([V[:,0]*1.2,-V[:,1]*1.2],1),[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],co=.06,ci=.1,dens=1.2,maxlod=0))
mod('ivy',[(i,[0],X) for i in(49,50,51)],P,places([49],S),tol=(.24,.3,9),ctx=[plane(.1)])
# ---- the gate's inner arches with their gold flower wheel
def near(i,c,r):
    W=insts(M[i]); g=geo(M[i]['geo'])['position']; q=ap_all(W,(g.min(0)+g.max(0))/2); return [int(k) for k in np.flatnonzero(np.linalg.norm(q-np.asarray(c),axis=1)<r)]
def ap_all(W,p): return np.einsum('nij,j->ni',W[:,:3,:3],p)+W[:,:3,3]
S,X=frame(329); 
P=auto(47,S,sel=lambda v:len(v) in(200,225) or len(v)>220,co=.03,ci=.05,dens=1.1)+auto(47,S,sel=lambda v:len(v) in(100,102,192,240),co=.03,ci=.04,dens=1.3,maxlod=1)
P+=auto(46,S,co=.12,ci=.05,minseg=4,sel=lambda v:v[:,1].max()>3); 
done=set()
for t,v,f,_ in fits(47):
    if len(v)==20:
        v=ap(S,v);c=v.mean(0);k=(round(c[0]*2),round(c[2]*2),c[1]>10)
        if k in done: continue
        done.add(k); same=[ap(S,u) for tt,u,ff,_ in fits(47) if len(u)==20 and abs(ap(S,u).mean(0)-c)[[0,2]].max()<.2 and (ap(S,u).mean(0)[1]>10)==k[2]]
        q=np.concatenate(same);r=(q[:,0].max()-q[:,0].min())/2; P+=prism(q[:,1].min(),q[:,1].max(),r,r,8,(c[0],c[2]),capt=1,capb=1,co=.05,ci=.2)
g=geo(M[48]['geo'])['position'].astype(float);c=ap(S,g).mean(0);P+=[p for p in [round_tube(np.array([[c[0],c[1],c[2]-.3],[c[0],c[1],c[2]],[c[0],c[1],c[2]+.35]]),[.38,.38,.05],8,co=.08,ci=.2,dens=1.5)]]
P+=auto(57,S,co=.02,ci=.04,dens=1.2)
mod('garch',[(i,[0],X) for i in(329,330,331,332,333,334)],P,places([46,329],S),tol=(.07,.2,.9))
# ---- gems in gold rings over the windows
S=np.eye(4); W=insts(M[357]); X=np.linalg.inv(W[0])@np.eye(4); X=np.diag([1.6,1.6,1.6,1])@X
c=ap_all(W[:1],np.zeros(3))[0]; ko=near(358,c,.5)
G=geo(M[357]['geo']); t=fits(357)[0][0]; T6=np.diag([1.6,1.6,1.6,1.]); P=[tube(ap(T6,t[5].reshape(-1,3)).reshape(t[5].shape),True,co=.03,ci=.05,dens=1.2,maxlod=0,minseg=3,ctol=3)]
o=np.array([[0,-1.49,0],[1.03,0,0],[0,1.49,0],[-1.03,0,0],[0,0,1.0]]); 
for a,b in((0,1),(1,2),(2,3),(3,0)):
    v=o[[a,b,4]]; n=nzz(np.cross(v[1]-v[0],v[2]-v[0])); x=nzz(v[1]-v[0]);y=np.cross(n,x); P.append(Mesh(v,np.tile(n,(3,1)),np.stack([v@x,-(v@y)],1),[(0,1,2)],co=.05,ci=.2,dens=1.))
mod('gemring',[(357,[0],X),(358,ko,X)],P,W@np.linalg.inv(np.diag([1.6,1.6,1.6,1.])),tol=(.1,.25,9),ctx=[plane(-.6)])
# ---- the stair lanterns
W=insts(M[380]); c0=W[0][:3,3]; X=mat(-c0); s=.87; cc=c0+[0,.9*s,0]
hi=[(i,near(i,cc,1.35*s),X) for i in range(380,391)]+[(375,near(375,cc,1.0),X),(370,near(370,c0+[0,2.054*s,0],.3),X)]; hi=[h for h in hi if h[1]]
rows=[(.20,.62),(.27,.62),(.33,.60),(.42,.46),(.50,.47),(.56,.53),(1.08,.52),(1.40,.45),(1.56,.47),(1.62,.47),(1.72,.27),(1.80,.25),(1.95,.09),(2.25,.01)]
P=[tube(np.array([[ (r*np.sin((j+.5)*tau/8),y,r*np.cos((j+.5)*tau/8)) for j in range(8)] for y,r in rows])*s,co=.05,ci=.22,dens=2.6,keep=2,minseg=5)]
mod('lamp',hi,P,[mat(w[:3,3]) for w in W],tol=(.015,.07,.4))
