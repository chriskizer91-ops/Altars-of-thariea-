"""the parts that stand only once: masonry and gold under tiling pictures, colour and shade in the vertices; and the gate's leaves (baked)"""
from mods2 import *
import mods2
W0=np.eye(4); I4=[np.eye(4)]
U=[]   # (patch, tile, base colour)
MC=lambda i:np.array(T['mats'][M[i]['mats'][0]]['color']); nm=lambda i:T['mats'][M[i]['mats'][0]]['name']
KS,KG=.2,.9
def wallc(c): c=np.asarray(c,float);L=c@[.29,.62,.09];return (c*.67+L*np.array([1.015,.99,.945])*.33)*1.11
def put(ps,tile,col,vc=None):
    for p in (ps if isinstance(ps,list) else [ps]): p.tile=tile;p.base=np.asarray(col,float);p.vc=vc;U.append(p)
K1=dict(co=.05,ci=.1)
# --- the fourteen-sided foundation, drum on drum
order=[339,340,341,342,343,344,345,346,347,348,349,350]
for i in order:
    for w in insts(M[i]):
        g=geo(M[i]['geo'])['position']; r=np.linalg.norm(w[:3,0]);h=np.linalg.norm(w[:3,1]);y=w[1,3]; q=ap(w,g.astype(float)); yt,yb=q[:,1].max(),q[:,1].min(); ph=np.arctan2(*q[np.argmax(np.hypot(q[:,0],q[:,2]))][[0,2]])
        rt=np.hypot(*q[np.abs(q[:,1]-yt)<1e-3][:,[0,2]].T).max(); rb=np.hypot(*q[np.abs(q[:,1]-yb)<1e-3][:,[0,2]].T).max()
        n=nm(i); gold=n in('Old electrum','Verdigris'); c=MC(i)
        nr=int(np.clip(round((yt-yb)/3.5),1,9)); ys=np.linspace(yb,yt,nr+1); a=ph+np.arange(15)*tau/14
        for f in range(14):
            t=np.linspace(a[f],a[f+1],2); A=np.array([a[f],a[f+1]]); 
            c0=lambda y,r:np.array([[r*np.sin(x),y,r*np.cos(x)] for x in A]); P=np.array([c0(y,rb+(rt-rb)*(y-yb)/(yt-yb)) for y in ys])
            if nr>1: m=(P[:,0]+P[:,1])/2; P=np.stack([P[:,0],m,P[:,1]],1)
            put(Patch(P,flat=True,pin=nr>1,maxlod=2,keep=2 if yt-yb>.9 else 1,**K1),'gold' if gold else 'wall',c)
        for y,r_,s in((yt,rt,1),(yb,rb,-1)):
            ring=np.array([[r_*np.sin(x),y,r_*np.cos(x)] for x in a[:14]]); inner=ring*[.8,1,.8]
            for f in range(14):
                g_=(f+1)%14; o=[ring[f],ring[g_],inner[g_],inner[f]]; o=o if s>0 else [o[1],o[0],o[3],o[2]]; put(quad(*o,keep=1 if yt-yb>.9 or yt-yb<.3 else 0,**K1),'gold' if gold else 'wall',c)
# --- bridges, portal arches (his sweeps)
def sw(i,tile,col,sel=lambda P,k,n:True,**k):
    for (t,vv,ff,fi) in fits(i,True):
        if not sel(t[1],t[3],len(t[1])): continue
        g=geo(M[i]['geo']); vc=g['color'][np.unique(g['idx'][fi]),0].reshape(len(t[1]),t[3]); vc=np.concatenate([vc,vc[:,:1]],1)
        w=insts(M[i])[0]; p=tube(ap(w,t[5].reshape(-1,3)).reshape(t[5].shape),**{**K1,**k}); 
        if len(t[1])>1 and np.linalg.norm(p.P[0,0]-ap(w,t[5][0,0]))>1e-6: vc=vc[:,::-1]
        put(p,tile,col,vc)
br=lambda P,k,n:abs(P[0][0])>12
sw(335,'stone',wallc(MC(335)),br,ctol=1.5,minseg=5);sw(337,'stone',wallc(MC(337)),br,ctol=1.5,minseg=5);sw(336,'gold',MC(336),br,ctol=3,maxlod=1)
sw(337,'stone',wallc(MC(337)),lambda P,k,n:k==10,ctol=1.,minseg=6);sw(336,'gold',MC(336),lambda P,k,n:k==10,ctol=2,minseg=4)
for x0_ in(4.32,3.8): sw(336,'gold',MC(336),lambda P,k,n:abs(abs(P[0][0])-x0_)<.03 and P[0][2]>28,ctol=.7,minseg=5,maxlod=2 if x0_>4 else 1)
# --- boxes and tubes of the architect
def longsteps(i,tile,sel,faces='YZ'):
    q_=np.array([0,.06,.5,.94,1])
    for w in insts(M[i]):
        c=w[:3,3]
        if not sel(c): continue
        h=np.linalg.norm(w[:3,:3],axis=0)/2; x=c[0]-h[0]+2*h[0]*q_
        for f in faces:
            a,b=((c[1]-h[1],c[2]+h[2]),(c[1]+h[1],c[2]+h[2])) if f=='Z' else ((c[1]+h[1],c[2]+h[2]),(c[1]+h[1],c[2]-h[2]))
            P_=np.array([[(X_,*a) for X_ in x],[(X_,*b) for X_ in x]]); p=Patch(P_,flat=True,pin=True,maxlod=1 if tile=='gold' else 2,**K1); p.keepall=True; put(p,tile,MC(i))
stair=lambda p:p[2]>30.6 and p[1]<7.4
def boxes(i,sel,faces='xXYyZ',tile='wall',col=None,**k):
    for w in insts(M[i]):
        if not sel(w[:3,3]): continue
        s=np.linalg.norm(w[:3,:3],axis=0); put(box(w[:3,3],s,w[:3,:3]/s,faces=faces,**{**K1,**k}),tile,MC(i) if col is None else col)
door=lambda p:abs(p[0])<4.5 and 6<p[1]<18.5 and p[2]>29.5
big=lambda p:abs(p[0])<.5 and p[2]>29.9 and p[1]<7.2
longsteps(351,'wall',big);longsteps(373,'wall',big);longsteps(372,'gold',big)
for i in(351,371,373): boxes(i,lambda p:not big(p) and not door(p) and not(i==371 and p[1]>15 and abs(p[0])<.1),faces='xXYyZz',keep=0 if i==351 else 1)
boxes(352,lambda p:not door(p),'xXYyZz','gold',maxlod=1); boxes(372,lambda p:not door(p) and p[2]<=29.96 and False,'xXYyZ','gold')
boxes(372,lambda p:not door(p) and not(p[1]<7.3 and abs(p[0])<.5),'xXYyZz','gold',maxlod=0)
def tubes(i,tile,sel=lambda p:True,n=None,**k):
    for w in insts(M[i]):
        if not sel(w[:3,3]): continue
        G=[t[5] for t,_,_,_ in fits(i) if t[0]=='tube'][0]; put(tube(ap(w,G.reshape(-1,3)).reshape(G.shape),**{**K1,**k}),tile,wallc(MC(i)) if tile=='stone' else MC(i))
def spikes(i,sel,nn=3,tile='gold',**k):
    for w in insts(M[i]):
        if not sel(w[:3,3]): continue
        g=np.array([[[1e-3*np.sin(x),-1,1e-3*np.cos(x)] for x in np.arange(nn)*tau/nn],[[np.sin(x),0,np.cos(x)] for x in np.arange(nn)*tau/nn],[[1e-3*np.sin(x),1,1e-3*np.cos(x)] for x in np.arange(nn)*tau/nn]]); put(tube(ap(w,g.reshape(-1,3)).reshape(g.shape),**{**K1,**k}),tile,MC(i))
def facets(i,sel,tile='gold'):
    for w in insts(M[i]):
        if not sel(w[:3,3]): continue
        for k in range(4):
            a,b=k*tau/4,(k+1)*tau/4; A,B=[(np.sin(x),0,np.cos(x)) for x in(a,b)]
            for s_ in(1,-1):
                q=ap(w,np.array([A,B,(B[0]*1e-3,s_,B[2]*1e-3),(A[0]*1e-3,s_,A[2]*1e-3)],float)); put(quad(*(q if s_>0 else [q[1],q[0],q[3],q[2]]),keep=2,**K1),tile,MC(i))
tubes(353,'gold',lambda p:p[1]>57 and p[2]<26 or p[1]>57,minseg=3,ctol=9,maxlod=1);tubes(354,'gold',minseg=3,ctol=9,maxlod=0)
spikes(355,lambda p:abs(p[1]-33)<2 and np.hypot(p[0],p[2])>20 and p[1]<34,3,maxlod=0)
tubes(356,'stone',keep=2,minseg=5);tubes(369,'stone',minseg=6,keep=1);facets(370,lambda p:p[1]>20)
for i in(391,392):
    t=fits(i)[0][0]
    for w in insts(M[i]):
        G=ap(w,t[5].reshape(-1,3)).reshape(t[5].shape); put(tube(G,True,minseg=3,maxlod=0,ctol=4,**K1),'gold',MC(i))
# --- the great columns, their gold rings, ribs and horns; the sky landing
Wc=insts(M[42])[0]; vcol=lambda i,fi:geo(M[i]['geo'])['color'][geo(M[i]['geo'])['idx'][fi].ravel()][:,:3].mean(0)
def core(i,tile,k_=None,sel=lambda t,v:True,**k):
    w=insts(M[i])[0]
    for t,v,f,fi in fits(i):
        if t[0]=='other' or not sel(t,ap(w,v)): continue
        c=vcol(i,fi)*(.80 if tile=='stone' else .8); tl=tile
        if tile=='stone' and c.max()>KS: tl='gold'
        if t[0]=='box':
            b=boxfit(ap(w,v)); put(box(*b,faces='xXyYZz',**{**K1,**k}),tl,c)
        else:
            G=ap(w,t[5].reshape(-1,3)).reshape(t[5].shape); L=np.linalg.norm(G[-1].mean(0)-G[0].mean(0)); kk={**K1,**k}
            if len(G)==2 and L>14: m=int(round(L/8)); G=np.array([G[0]+(G[1]-G[0])*q for q in np.linspace(0,1,m+1)]); kk['pin']=True
            p=tube(G,t[4],**kk); put(p,tl,c)
            if not t[4] and G[0].shape[0]>=8 and t[2][0]*2.04>2:
                for e,o in((0,1),(-1,-2)): put(cap(G[e],G[e].mean(0)-G[o].mean(0),**K1),tl,c)
core(42,'stone',sel=lambda t,v:t[3]==10,minseg=10,keep=2);core(42,'stone',sel=lambda t,v:t[3]==6,minseg=3,ctol=9,maxlod=1);core(42,'stone',sel=lambda t,v:t[3]==8,minseg=5,ctol=2,maxlod=1)
core(43,'gold',sel=lambda t,v:t[4],minseg=3,ctol=9,maxlod=1);core(43,'gold',sel=lambda t,v:not t[4],minseg=3,ctol=9,maxlod=0)
core(44,'stone',minseg=6,keep=2);core(45,'gold',sel=lambda t,v:t[4],minseg=3,ctol=3,keep=1);core(45,'gold',sel=lambda t,v:not t[4],minseg=3,ctol=3,maxlod=1)
for i in range(17,32): core(i,'stone',sel=lambda t,v:t[0]=='box' and np.hypot(*v.mean(0)[[0,2]])>16 and nm(i)=='matte' and np.ptp(v[:,1])>2,keep=2)
# the two dark horns behind the landing, and its ring floor
class Raw: pass
raws=[]
from dec import dec
for t,v,f,fi in fits(44):
    if t[0]!='other': continue
    w=insts(M[44])[0]; v=ap(w,v); c=vcol(44,fi)*.8
    if len(f)==692:
        for l,n in((0,150),(1,60),(2,24)): raws.append((dec(v,f,n),'stone',c,l,True))
    else:
        r=np.hypot(v[:,0],v[:,2]);y0,y1=v[:,1].min(),v[:,1].max()
        n=20; a=np.arange(n+1)*tau/n
        for ra,ya,rb,yb in((r.max(),y0,r.max(),y1),(r.max(),y1,r.min(),y1),(r.min(),y0,r.max(),y0)):
            G=np.array([[[q*np.sin(x),y,q*np.cos(x)] for x in a] for q,y in((ra,ya),(rb,yb))]); N=np.zeros_like(G); N[...,1]=np.sign(ya-y0+.01-(0 if ya!=y0 else 1)*(ra!=r.max()))
            if ra==rb: N=nz(G*[1,0,1])
            elif ya==y1: N[:]=[0,1,0]
            else: N[:]=[0,-1,0]
            p=Patch(G,N,keep=2,**K1); put(p,'stone',c)
a=np.arange(21)*tau/20; put(Patch(np.stack([np.stack([17.0*np.sin(a),0*a+155.54,17.0*np.cos(a)],1),np.tile([0,155.54,0],(21,1))]),np.tile([0,1.,0],(2,21,1)),keep=2,**K1),'stone',np.array([.045,.036,.062])); U[-1].noao=True   # a plain lid under the sky landing's own floor, for when the rooms are not drawn
# --- the dark porch wall behind the door, with a real recess
x0,x1,yb,yt,zf=-8.,8.,6.25,24.85,29.69
def leafcurve(n=9):
    """his door frame's inner line, right half, foot to point"""
    t=[p for p in fits(336,True) if abs(p[0][1][0][0]-4.32)<.02]
    P=t[0][0][1]; i=np.unique(np.round(np.linspace(0,len(P)-1,n)).astype(int)); return P[i][:,:2]
try: LC=leafcurve()
except Exception: LC=np.array([[4.32,7],[4.32,13],[3.6,14.65],[1.9,16.6],[0,17.85]])
def curve(x0,n=10):
    t=[p for p in fits(336,True) if abs(p[0][1][0][0]-x0)<.02][0][0][1][:,:2]; k=thin(np.concatenate([t,0*t[:,:1]],1)[:,None],.05,2); return t[k]
Cin,Cout=curve(3.8),curve(4.32)
Cin=Cin.copy();Cin[-1,0]=0;Cout=Cout.copy();Cout[-1,0]=0; Cin[0,1]=Cout[0,1]=7.0
xb=basalt=MC(371)
# the porch wall: its face with the pointed opening, cheeks, top; behind the leaves a dark recess
rowsy=Cout[:,1]; z=zf
def strip(A,B,**k): return Patch(np.stack([np.asarray(A,float),np.asarray(B,float)],1),flat=True,**{**K1,**k})
e=lambda x,y,z:np.stack([np.broadcast_to(x,y.shape),y,np.broadcast_to(z,y.shape)],1)
put(strip(e(-8.,rowsy,z),e(-Cout[:,0],rowsy,z),keep=2),'wall',xb);put(strip(e(Cout[:,0],rowsy,z),e(8.,rowsy,z),keep=2),'wall',xb)
put(quad((-8,rowsy[-1],z),(8,rowsy[-1],z),(8,yt,z),(-8,yt,z),keep=2),'wall',xb)
for s in(-1,1): q=[(8*s,yb,29.69),(8*s,yb,25.1),(8*s,yt,25.1),(8*s,yt,29.69)]; put(quad(*(q if s>0 else [q[1],q[0],q[3],q[2]])),'wall',xb)
put(quad((-8,yt,29.69),(8,yt,29.69),(8,yt,25.1),(-8,yt,25.1)),'wall',xb)
zr=26.2
for s in(-1,1):
    a_=e(s*Cout[:,0],rowsy,z);b_=e(s*Cout[:,0],rowsy,zr); A,B=(b_,a_) if s<0 else (a_,b_); P_=np.stack([A,B],1); n=np.gradient(Cout,axis=0); nn=nz(np.stack([-n[:,1]*s,n[:,0]*0-np.abs(n[:,0]),0*n[:,0]],1)); put(Patch(P_[:, ::1] if 0 else P_,np.repeat(nn[:,None],2,1),**K1),'wall',xb*.6)
put(strip(e(-Cout[:,0],rowsy,zr),e(Cout[:,0],rowsy,zr)),'wall',xb*.35)
put(quad((-4.32,7.0,z+.4),(4.32,7.0,z+.4),(4.32,7.0,zr),(-4.32,7.0,zr)),'wall',MC(351)*.7)
# ---- baked: leaves, frame, the upper door
def xc(y): return np.interp(y,Cin[:,1],Cin[:,0])
def leaf(s):
    y=Cin[:,1];x=Cin[:,0]; zz=29.92; a=e(0.,y,zz);b=e(s*x,y,zz); A,B=(a,b) if s>0 else (b,a); P_=np.stack([A,B],1); u=np.stack([P_[...,0],-P_[...,1]],2); return Patch(P_,flat=True,uv=u,co=.8,ci=.35,dens=1.35,keep=2,name='leaf')
def band(s):
    out=[];y=Cout[:,1]; n=len(y); q=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(Cin)),Cin[:,0]);r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(Cin)),Cin[:,1])
    A=np.stack([s*(q-.12*(q>0)),r-.12*(q<=0),0*q+30.0],1);B=np.stack([s*(Cout[:,0]+.12*(q>0)),y+.14*(q<=0),0*q+30.0],1); 
    if s<0:A,B=B,A
    out.append(strip(A,B,co=.2,ci=.25,dens=1.4,keep=1)); 
    I=np.stack([s*(q-.12*(q>0)),r-.12*(q<=0),0*q+30.0],1);J=I*[1,1,0]+[0,0,29.7]; P_=np.stack([I,J],1) if s>0 else np.stack([J,I],1); d=np.gradient(I[:,:2],axis=0); nn=nz(np.stack([-np.abs(d[:,1])*s,-np.abs(d[:,0]),0*q],1)); out.append(Patch(P_,np.repeat(nn[:,None],2,1),co=.05,ci=.3,maxlod=1))
    I=np.stack([s*(Cout[:,0]+.12*(q>0)),y+.14*(q<=0),0*q+30.0],1);J=I*[1,1,0]+[0,0,29.7]; P_=np.stack([J,I],1) if s>0 else np.stack([I,J],1); d=np.gradient(I[:,:2],axis=0); nn=nz(np.stack([np.abs(d[:,1])*s,np.abs(d[:,0]),0*q],1)); out.append(Patch(P_,np.repeat(nn[:,None],2,1),co=.05,ci=.3,maxlod=1))
    return out
nearz=lambda i,f:[int(k) for k in range(M[i].get('n') or 1) if f(insts(M[i])[k][:3,3])]
D=lambda p:abs(p[0])<4.6 and 6.5<p[1]<18.6 and p[2]>29.6
dhi=[(336,None,None),(338,None,None)]+[(i,nearz(i,D),None) for i in(374,372,375,352,376,377,378,366,358,379)]; dhi=[h for h in dhi if h[1] is None or h[1]]
mod('door',dhi,[leaf(1),leaf(-1)],[np.eye(4)],tol=(.03,.2,1.))
D2=lambda p:abs(p[0])<4.6 and 69<p[1]<79 and 17<p[2]<19
uhi=[(i,nearz(i,D2),None) for i in(374,379,375)]; uhi=[h for h in uhi if h[1]]
mod('door2',uhi,[quad((-4.03,69.8,18.26),(4.03,69.8,18.26),(4.03,78.3,18.26),(-4.03,78.3,18.26),co=.4,ci=.7,dens=.8,keep=2)],[np.eye(4)])
MUL2=dict(door=1.5,door2=1.)
