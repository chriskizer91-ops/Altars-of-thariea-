from mods import *
# ---- the six bell towers: his own profile (makeBelfry), one quarter with four turns of it
ROOT='bell tower'
def bell():
    i0=293; W=[insts(M[i0+5*j])[0] for j in range(6)]; W0=W[[k for k in range(6) if abs(W[k][1,1]-121/92)<.02][0]]
    s=np.linalg.norm(W0[:3,:3],axis=0); S=np.diag([*s,1.]); f=tau/8; Q=[S@rotY(j*tau/4)@np.linalg.inv(S) for j in range(4)]; cp=np.cos(f/2); P=[]
    sc=lambda p:p  # patches are made in his tower units, then scaled
    def L(rows,n,ph,fac,cr=35,**k):
        for q in lathe(rows,n,ph,fac,crease=cr,**k): P.append(q)
    W8=dict(ci=.25,copies=Q)
    ph=-np.pi/8
    L([(0,6.14),(.85,6.14)],8,ph,[0,1],co=.05,keep=2,**W8); L([(.85,6.14),(1.13,5.82),(1.4,5.82),(2.42,5.45)],8,ph,[0,1],70,co=.06,keep=1,**W8)
    def storey(a,b,r): L([(a,r),(b,r)],8,ph,[0,1],co=.55,keep=2,dens=1.25,**W8)
    storey(2.42,18.71,5.45);storey(20.34,32.54,5.03);storey(34.17,44.79,4.72);storey(46.66,58.33,4.12)
    def cor(y,r,a,b): L([(y,a),(y+.44,r-.25),(y+.8,r),(y+.95,r),(y+1.45,r-.34),(y+1.63,b)],8,ph,[0,1],70,co=.08,keep=1,**W8)
    cor(18.71,6.18,5.45,5.03);cor(32.54,5.79,5.03,4.72);cor(44.79,5.93,4.72,5.56); L([(46.42,5.56),(46.6,5.62),(46.66,4.1)],8,ph,[0,1],60,co=.1,maxlod=1,**W8)
    L([(58.33,4.12),(58.78,4.70),(59.3,5.1),(59.78,5.80),(60,5.82)],8,ph,[0,1],70,co=.1,keep=1,**W8)
    h=25.5;r0=5.72;rad=lambda t,r0=r0:r0*(.053+.27*(1-t)+.677*(1-t)**2.24)
    L([(60,5.82)]+[(60+h*t,rad(t)+.07) for t in(.0,.05,.1,.2,.3,.42,.56,.72,.86,1)],8,ph,[0,1],60,co=.2,keep=2,**W8)
    def pier8(rows,a,**k):
        g=[]
        for y,z,w,t in rows:
            q=w*.5;v=t*.5; g.append([(-q,y,z-v),(-q,y,z+v*.65),(-q*.72,y,z+v),(q*.72,y,z+v),(q,y,z+v*.65),(q,y,z-v)])
        g=ap(rotY(a),np.array(g).reshape(-1,3)).reshape(len(rows),6,3); return Patch(g,**k)
    R1=[(0,5.38,2.1,2.8),(2,5.38,2.1,2.8),(3,5.48,1.60,1.96),(3.29,5.48,1.63,2.05),(3.55,5.48,1.35,1.81),(17.85,5.37,1.17,1.27),(18.65,5.09,1.63,1.92),(20.65,5.04,1.28,1.5),(31.51,4.92,1.04,1.24),(32.49,4.94,1.62,1.69),(34.46,4.73,1.02,1.01),(43.39,4.68,.81,.97),(45.72,4.52,1.49,2.02)]
    for j in(0,1):
        a=(j+.5)*f
        P.append(pier8(R1[:6],a,co=.30,ci=.2,copies=Q,keep=1,dens=1.1,ctol=1.6)); P.append(pier8(R1[5:],a,co=.30,ci=.2,copies=Q,keep=1,dens=1.1,ctol=1.6))
        c=(np.sin(a)*4.07,np.cos(a)*4.07); P+=[p for p in prism(46.4,58.5,.43,.34,6,c,co=.3,ci=.1,copies=Q,maxlod=1)]
        d=np.array([np.sin(a),0,np.cos(a)])
        for y,r in((19.6,5.88),(33.2,5.58),(45.69,5.69),(59.4,5.32)):
            if j==0 and 28<y<60: continue
            pt=np.array([d*(r-.69)+[0,y-.83,0],d*(r+.32)+[0,y+.14,0],d*(r+.79)+[0,y+.58,0],d*(r+1.12)+[0,y+1.7,0]]); P.append(round_tube(pt,[.46,.32,.155,.01],4,co=.12,ci=.1,copies=Q,maxlod=0))
    for j in(0,1):
        a=j*f; Ra=rotY(a); z=5.48*cp
        P.append(tube_flat(ap(Ra,np.array([[-2.2,47.84,z+.08],[2.2,47.84,z+.08],[2.2,48.0,z+.08],[-2.2,48.0,z+.08]])),co=.06,ci=.2,copies=Q,maxlod=1))
        P.append(tube_flat(ap(Ra,np.array([[2.2,47.84,z-.14],[-2.2,47.84,z-.14],[-2.2,48.0,z-.14],[2.2,48.0,z-.14]])),co=.06,ci=.2,copies=Q,maxlod=0))
        for k in range(-3,4):
            q=ap(Ra,np.array([[k*.478,46.55,z],[k*.478,47.89,z]])); P.append(round_tube(q,[.08,.08],3,co=.06,ci=.08,copies=Q,maxlod=0,ctol=0))
    # a hanging corner turret
    a0=.5*f; c=np.array([np.sin(a0),0,np.cos(a0)])*5.95; X0=mat(c)@rotY(a0)
    rows=[(28.95,.05),(31.45,.75),(32.01,.86),(34.4,1.64),(34.55,1.73),(35.3,1.36)]
    def T6(rows,**k):
        a=-np.pi/6+np.arange(6)*tau/6; g=np.array([[ (r*np.sin(t),y,r*np.cos(t)) for t in a] for y,r in rows]); P.append(tube(ap(X0,g.reshape(-1,3)).reshape(g.shape),copies=Q,minseg=4,**k))
    T6(rows,co=.05,ci=.12,keep=2);T6([(35.2,1.38),(43.97,1.38)],co=.33,ci=.1,keep=2,dens=1.4);T6([(43.95,1.36),(44.5,1.72),(44.79,1.74),(45.55,1.35)],co=.05,ci=.12,keep=1);T6([(45.5,1.37),(51.9,1.37)],co=.33,ci=.1,keep=2,dens=1.4)
    r2=lambda t:rad(t,1.84)+.05
    T6([(51.87,1.34),(52.46,1.82),(52.72,1.93)]+[(52.7+13.55*t,r2(t)) for t in(0,.12,.28,.5,.75,1)]+[(66.7,.25),(66.95,.32),(67.4,.16),(69.1,.01)],co=.1,ci=.1,keep=2)
    # top
    P.append(tube(np.array([[ (r*np.sin(j*tau/6),y,r*np.cos(j*tau/6)) for j in range(6)] for y,r in((85.2,.35),(85.9,.62),(86.4,.3),(87.4,.22),(88.2,.5),(89.55,.12),(92,.01))]),co=.1,ci=.2,keep=1,copies=[S@np.linalg.inv(S)]))
    for p in [round_tube(np.array([[0,86.03,0],[0,87.19,.98],[0,88.82,1.29]]),[.195,.116,.01],3,co=.05,ci=.06,copies=Q,maxlod=0)]: P.append(p)
    out=[]
    for p in P:   # his units of the tower -> world units of this one tower
        n=nz(p.N.reshape(-1,3)/s).reshape(p.N.shape)
        if isinstance(p,Mesh): q=p;q.P=q.P*s;q.N=n
        else:
            q=Patch(p.P*s,n,co=p.co*s[0],ci=p.ci*s[0],dens=p.dens,closed=p.closed,copies=p.copies,keep=p.keep,maxlod=p.maxlod,minseg=p.minseg,ctol=p.ctol,thick=None if p.thick is None else p.thick*s[0])
        out.append(q)
    X=S@np.linalg.inv(W0); b=[k for k in range(6) if W[k] is W0][0]
    mod('bell',[(i0+5*b+j,[0],X) for j in range(5)],out,np.array(W)@np.linalg.inv(S),tol=(.14,.6,2.2))
def tube_flat(q,**k): return quad(q[0],q[1],q[2],q[3],**k)
bell()
def rotZ(b): m=np.eye(4); m[:2,:2]=[[np.cos(b),np.sin(b)],[-np.sin(b),np.cos(b)]]; return m
# ---- the great rose window
def ring(R,w,z,n=44,m=6,c=(0,42.42),**k):
    a=np.arange(n)*tau/n; b=np.arange(m)*tau/m+.01; G=np.array([[((R+w*np.cos(t))*np.sin(x),(R+w*np.cos(t))*np.cos(x),w*np.sin(t)) for t in b] for x in a])+np.array([c[0],c[1],z]); return tube(G,True,**k)
c=np.array([0,42.42,0]); P=[]
hoops=[(12,.65),(11.35,.61)]
P.append(ring(12,.66,27.3,co=.04,ci=.1,dens=.9,keep=1,ctol=2)); P.append(ring(11.35,.62,27.3,co=.04,ci=.1,dens=.9,maxlod=0,ctol=2))
a=np.arange(48)*tau/48; R=11.6; V=np.concatenate([[[0,0,0]],np.stack([R*np.sin(a),R*np.cos(a),0*a],1)])+[0,42.42,26.82]
F=[(0,1+(j+1)%48,1+j) for j in range(48)]; F1=[(0,1+(j+3)%48,1+j) for j in range(0,48,3)]
P.append(Mesh(V,np.tile([0,0,1.],(49,1)),np.stack([V[:,0],-V[:,1]],1),F,co=1.3,ci=.4,dens=1.25,lods=[F1,F1]))
def spear(p,x,y,z,a,**k):
    """front half of his eight-sided gem"""
    o=np.array([[0,-y,0],[x,0,0],[0,y,0],[-x,0,0],[0,0,z]]); r=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1.]]); o=o@r.T+p; out=[]
    for i,j in((0,1),(1,2),(2,3),(3,0)):
        v=o[[i,j,4]];n=nz(np.cross(v[1]-v[0],v[2]-v[0]));e=nz(v[1]-v[0]);u=np.cross(n,e);out.append(Mesh(v,np.tile(n,(3,1)),np.stack([v@e,-(v@u)],1),[(0,1,2)],**k))
    return out
P+=spear(np.array([0,42.42,28]),2,4,1,0,co=.08,ci=.2,dens=1.1,maxlod=1)
P0=spear(np.array([0,0,0]),1.06,4.11,.51,0,co=.12,ci=.2,dens=1.1,maxlod=0)
for j in range(20):
    a=j*tau/20; r=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1.]]); p=np.array([6.05*np.sin(a),6.05*np.cos(a)+42.42,27.])
    if j<2:
        for q in P0:
            v=q.P@r.T+p; m=Mesh(v,q.N@r.T,q.uv,q.Fl[0],co=.3,ci=.2,dens=1.1,maxlod=0); m.copies=[ (lambda b:mat((0,42.42,0))@rotZ(b)@mat((0,-42.42,0)))(k*tau/10) for k in range(10)]; P.append(m)

c3=np.array([0,42.42,27])
c0_=np.array([0,42.42,0]); pz=lambda a,r,z:c0_+np.array([np.sin(a)*r,np.cos(a)*r,z]); C20z=[mat((0,42.42,0))@rotZ(k*tau/20)@mat((0,-42.42,0)) for k in range(20)]
P.append(round_tube(np.array([pz(.0,1.2,27.68),pz(0,10,27.68)]),.12,3,co=.04,ci=.08,copies=C20z,maxlod=0,dens=1.))
P.append(round_tube(np.array([pz(0,8.91,27.9),pz(tau*.3,8.91,27.9)]),.1,3,co=.04,ci=.08,copies=C20z[::2],maxlod=0,dens=1.))
for R_,w_ in((3.64,.085),(6.23,.09)): P.append(ring(R_,w_,27.3,n=40,m=3,co=.04,ci=.1,maxlod=0,dens=1.,ctol=2))
_a=np.arange(6)*tau/6; _b=np.array([[(q*np.sin(x),q*np.cos(x),z_) for x in _a] for z_,q in((.0,.41),(.24,.34),(.38,.01))])+pz(0,9.8,27.68); P.append(tube(_b,co=.05,ci=.08,copies=C20z,maxlod=1,dens=1.2,minseg=4))
_a=np.arange(10)*tau/10; _c=pz(0,9.8,27.65); _b=np.array([[_c+np.array([np.sin(x)*(.81+.1*np.cos(t)),np.cos(x)*(.81+.1*np.cos(t)),.1*np.sin(t)]) for t in np.arange(3)*tau/3+.01] for x in _a]); P.append(tube(_b,True,co=.04,ci=.08,copies=C20z,maxlod=0,dens=1.))
hi=[(359,[0,1],None),(360,[0,1],None),(361,None,None),(362,None,None)]+[(i,near(i,c3,12.6),None) for i in(363,364,365,366,367,368,358,355,353,357)]
hi=[h for h in hi if h[1] is None or h[1]]
mod('rose',hi,P,[np.eye(4)],tol=(.09,.3,1.),ctx=[(np.array([[-9,30,26.7],[9,30,26.7],[9,55,26.7],[-9,55,26.7]],float),[(0,1,2),(0,2,3)])])
