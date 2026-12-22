import numpy as np, trimesh
from kit import anchors
from leafatlas import KB
TURN=2*np.pi; GA=2.39996323; UP=np.array([0,1.,0])
class Rnd:
    def __init__(s,f): s.f=np.int64(f)
    def __call__(s):
        s.f=(1664525*(int(s.f)&0xffffffff)+1013904223)&0xffffffff; return s.f/4294967296
pol=lambda a,r,y=0.:np.array([r*np.sin(a),y,r*np.cos(a)])
def rot(v,ax,t): ax=ax/np.linalg.norm(ax); return v*np.cos(t)+np.cross(ax,v)*np.sin(t)+ax*ax.dot(v)*(1-np.cos(t))
def nz(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
class Bin:
    def __init__(s): s.p=[];s.u=[];s.c=[];s.t=[];s.D=[];s.i=[];s.n=0
    def card(s,p,axis,side,bow,tile,tint,D,steps=2,taper=1.):
        drop=tile>=6; ui=tile%3; vi=tile//3
        for t in range(steps+1):
            f=t/steps; h=4*f*(1-f); core=p+axis*f+bow*h; l=.70+.38*f if drop else .34+.76*f
            for q in (-1,1):
                s.p.append(core+side*(q*.5*(1+(taper-1)*f))); s.c.append(tint*l); s.t.append(f); s.D.append(D)
                s.u.append(((ui*682+9+333+q*332.)/2048,(vi*682+9+(f if drop else 1-f)*665.)/2048))
            if t: k=s.n; s.i+=[(k-2,k-1,k),(k-1,k+1,k)]
            s.n+=2
    def dome(s,c,D,R,hgt,tile,tint,spin,n=2):
        '''a soft cap over the bunch, bent like a shallow bowl; n=2: 8 triangles, n=1: 2'''
        a=nz(np.cross(D,[.31,.2,.93])); b=np.cross(D,a); a,b=a*np.cos(spin)+b*np.sin(spin),b*np.cos(spin)-a*np.sin(spin); k=s.n; ui=tile%3; vi=tile//3
        for y in range(n+1):
            for x in range(n+1):
                u,v=x/n*2-1,y/n*2-1; r2=u*u+v*v; s.p.append(c+(a*u+b*v)*R+D*hgt*(1-r2*.95)); s.t.append(min(1,.35+.45*r2)); s.D.append(nz(D+(a*u+b*v)*.75)); s.c.append(tint*(1.06-.16*r2))
                s.u.append((((ui+.5)*682+1+u*333)/2048,((vi+.5)*682+1+v*333)/2048))
        if n==1:   # a four-sided tent: never seen as a line
            for f in range(4): s.p[k+f]=s.p[k+f]-D*hgt*.1
            s.p.append(c+D*hgt*1.25);s.t.append(.35);s.D.append(D);s.c.append(tint*1.06);s.u.append((((ui+.5)*682+1)/2048,((vi+.5)*682+1)/2048)); s.i+=[(k,k+4,k+1),(k+1,k+4,k+3),(k+3,k+4,k+2),(k+2,k+4,k)]; s.n+=5; return
        w=n+1
        for y in range(n):
            for x in range(n):
                q=k+y*w+x; f=(x+y)%2
                s.i+=[(q,q+w,q+1),(q+1,q+w,q+w+1)] if f else [(q,q+w,q+w+1),(q,q+w+1,q+1)]
        s.n+=w*w
    def arrays(s): return [np.array(x,float) for x in (s.p,s.u,s.c,s.t,s.D)]+[np.array(s.i,np.int64)]
def crown(i,lod,P=None):
    """his bunches of flowers, one by one with his own dice, fewer and fuller cards"""
    pt,dd,ao=anchors(i) if P is None else P; col=i in(0,12); B=Bin(); C0=pt.mean(0)-UP*(np.ptp(pt[:,1])*.3); CR=np.ptp(pt,axis=0)/2+dd.mean()
    for j in range(len(pt)):
        r=Rnd(354791+i*331+j*48619); d=dd[j]; s=d*(1.37 if i==12 else 1.21 if i==0 else 1.064); a=r()*TURN; rich=.63+.52*r(); coral=r(); l=rich*(.12+ao[j]); p0=pt[j]
        rotn=np.arctan2(p0[0],p0[2]); bloom=np.array([l*(.85+.33*coral),l*(.83+.18*r()),l*(1.23-.22*coral)]); start=p0-UP*.11*s
        n=12 if i==12 else 14 if i==0 else 11
        nf={0:6 if i==0 else 5,1:4}[lod]; grow=[1.1,1.34][lod]
        cc=C0; oD=nz(nz((p0-cc)/CR)*.8+UP*.55); g_=np.random.default_rng(j+5000*i); m_=g_.random()
        if lod==0: B.dome(start+oD*s*.16,oD,s*.66*g_.uniform(.9,1.12),s*.24,0 if m_<.62 else 1,bloom*1.04,g_.random()*6.28,2)
        for k in range(n):
            b=k*GA+a; el=1.28 if k==0 else -.49+r()*1.42; D=pol(b,np.cos(el),np.sin(el)); L=s*(.63+.55*r()); 
            edge=pol(b+1.57,L*(.77+.36*r())); edge=rot(edge,D,(r()-.5)*1.95); bend=pol(b+.7,s*(r()-.5)*.21,s*(.081+.14*r()))
            if k in(0,2,3,6): id=4+(r()>.5)
            elif k==1: id=2
            elif k==5: id=0
            else: q=r(); id=1 if q<.19 else (3 if r()<.69 else (5 if r()<.55 else 2))
            t1=r(); tint=bloom*(.85+.36*t1)*(.97+.23*D[1])
            if k>nf or (k==0 and lod==0) or (k==nf and lod==1): continue
            if k==0: D=nz(D+oD*.9); L*=.9
            m=np.random.default_rng(j*97+k).random(); tile={4:3,5:4}.get(id, 2 if (k==1 and m<.8) else 5 if m<.5 else 3 if m<.75 else 4)
            LL=max(L,s*.86)*grow
            B.card(start,D*LL,nz(edge)*max(np.linalg.norm(edge),.8*L)*grow*1.04,bend*1.25,tile,tint,D,2 if lod==0 and (i!=0 or k<4) else 1)
        w=.83 if i==2 else .89 if i==0 else .91 if i==12 else .59
        if r()>w and ao[j]<1.1: continue
        span=s*(2.79 if i==2 else 2.42 if i==0 else 1.89 if i==12 else 1.21)*(.28+.94*r()**1.5); nb=3+int(r()*(4 if col else 3)); ph=rotn+(r()-.5)*3.7
        for t in range(nb):
            phi=ph+t*GA; L=span*(.51+r()*.52); id=8 if t==0 or(col and t==1) else 7 if t in(1,2) else 6
            spread=s*(.92 if id==8 else .75 if id==7 else .20)*(.79+.48*r()); off=pol(phi,s*(.23+r()*.49),s*(r()-.46)*.29); tip=p0+off
            axis=pol(a,L*(r()-.42)*.168,-L); bow=pol(phi+1,L*.038,L*.019); edge=pol(phi+2.57,spread); tint=bloom*(.75+.49*r())
            if id==6:   # his single strands: here one more small curtain
                if lod or t>3: continue
                edge=pol(phi+2.57,s*.62); id=6
            if lod and t>1: continue
            D=nz(pol(phi,1.,.1)); g=1. if lod==0 else 1.25
            B.card(tip,axis,edge*g*1.08,bow,id,tint,D,2 if lod==0 else 1)
    return B
def finish(B,S,swf,occ=None,lod=0,aoR=None):
    """normals that roll over the whole crown, soft sky light, sway"""
    P,U,C,T,D,I=B.arrays(); lo,hi=np.percentile(P,[1,99],axis=0); c=(lo+hi)/2; c[1]=lo[1]+(hi[1]-lo[1])*.30; R=(hi-lo)/2; R[1]=(hi[1]-c[1])
    out=(P-c)/R; N=nz(nz(out)*.95+D*.55+UP*.38)
    mesh=occ if occ is not None else trimesh.Trimesh(P,I,process=False); aoR=aoR or .32*R.max()
    k=28; g=np.arange(k)+.5; ph=np.arccos(1-2*g/k*.92); th=np.pi*(1+5**.5)*g; dirs=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
    o=np.repeat(P+N*.02*aoR,k,0); dv=np.tile(dirs,(len(P),1)); jj=np.random.default_rng(1).normal(size=dv.shape)*.12; dv=nz(dv+jj)
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    sky=np.empty(len(o)); RI=RayMeshIntersector(mesh)
    for a in range(0,len(o),400000):
        q=slice(a,a+400000); loc,ri,_=RI.intersects_location(o[q]+dv[q]*.06*aoR,dv[q],multiple_hits=False); x=np.ones(len(o[q])); x[ri]=np.clip(np.linalg.norm(loc-o[q][ri],axis=1)/aoR,0,1); sky[q]=x
    w=np.maximum(0,(dv*np.repeat(N*.6+UP*.5,k,0)).sum(1))+.15; sky=(sky*w).reshape(-1,k).sum(1)/w.reshape(-1,k).sum(1)
    sh=(.99+.10*sky)*(1.07-.09*N[:,1]); hue=np.stack([.93+.07*sky,.88+.12*sky,1.04-.04*sky],1)
    C=C*sh[:,None]*hue*np.array([1.08,.97,.95])/KB; sw=np.clip(swf(P)+.55*T**1.3*np.where(U[:,1]>.66,1.,.7),0,1)
    return dict(position=P,normal=N,uv=U,color=np.column_stack([C.clip(0,1),sw])),I,sky
