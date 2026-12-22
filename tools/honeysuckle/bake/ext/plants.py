import pickle,sys
import exp
from vines import *
from scipy.spatial import cKDTree
rng=np.random.default_rng(12)
# ---------------- laurel leaves
def laurel(n=512):
    v,x=np.mgrid[0:n,0:n]/n; u=x-.5; w=np.abs(u); rib=10*v-5.4*w**.84-.42*np.sin(11*v+2*w)+(u>0)*.54; side=np.maximum(0,np.cos(rib*6.283))**9*(.84-.9*w); vein=1/(1+u*u*11600)
    f=.66+.18*np.sin(np.pi*v)+.09*np.sin(u*8)+.1*side+.35*vein+.11*rng.random((n,n))-.12*w+.043*np.sin(rib*6.283)+.023*np.cos(u*213+v*171)
    h=.10*side+.16*vein+.043*np.sin(rib*6.283); return np.stack([113*f+vein*35,143*f+side*12,64*f],2)/255,h
col,h=laurel(); mc=np.array([.5972,.7758,.5333]); L=np.where(col<=.04045,col/12.92,((col+.055)/1.055)**2.4)*mc*1.55
gy,gx=np.gradient(h*22.); nr=nz(np.stack([-gx,gy,np.ones_like(gx)],2))
Image.fromarray(u8(srgb(L))).save('out/leaves_col.png');Image.fromarray(u8(nr*.5+.5)).save('out/leaves_nrm.png');Image.fromarray(u8(np.stack([np.ones_like(h),np.full_like(h,.58)-.2*np.clip(h,0,1),np.zeros_like(h)],2))).save('out/leaves_orm.png'); print('leaf',L.mean((0,1)))
def blade(ts,cols=(-1,0,1),fat=1.06):
    P=[];U_=[];rows=[]
    for t in ts:
        w=.006+.379*np.sin(t*np.pi)**.81*(.82+t*.33) if 0<t<1 else .006; r=[]
        for a in ([0] if t in(0,1) else cols):
            q=w*fat; P.append((q*a+.068*np.sin(t*np.pi),t*1.31-.122*abs(a)*w,(.23-.28*abs(a)+.063*a*np.sin(9*t))*np.sin(t*np.pi)-.13*t*t)); U_.append(((a+1)/2,t)); r.append(len(P)-1)
        rows.append(r)
    F=[]
    for A,B in zip(rows[:-1],rows[1:]):
        if len(A)==1: F+=[(A[0],B[k],B[k+1]) for k in range(len(B)-1)]   # facing his front (+z)
        elif len(B)==1: F+=[(A[k],A[k+1],B[0]) for k in range(len(A)-1)]
        else:
            for k in range(len(A)-1): F+=[(A[k],A[k+1],B[k]),(A[k+1],B[k+1],B[k])]
    P=np.array(P);F=np.array(F)
    if np.cross(P[F[0][1]]-P[F[0][0]],P[F[0][2]]-P[F[0][0]])[2]<0: F=F[:,[0,2,1]]
    n=np.zeros_like(P);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3): np.add.at(n,F[:,k],fn)
    return P,nz(n),np.array(U_),F
W=insts(M[424]); ic=arr(*M[424]['icol']).reshape(-1,3); p=W[:,:3,3]
vt=np.concatenate([geo(M[i]['geo'])['position'][::7].astype(float)@insts(M[i])[0][:3,:3].T+insts(M[i])[0][:3,3] for i in(421,422,423)]); d,_=cKDTree(vt).query(p); size=np.linalg.norm(W[:,:3,1],axis=1)
keep=(d<size*1.2+1.2)&(p[:,1]>-.6)&(np.hypot(p[:,0],p[:,2])<104); verge=(~keep).sum(); print('leaves kept',keep.sum(),'left to the verge',verge)
# shade each leaf by where it sits
H=High([(i,None,None) for i,m in enumerate(M) if m['group'] in('core','outside') and 'rocks' not in '/'.join(m['path']) and 'Laurel' not in m['name'] and not 393<=i<=420])
def openness(P,far=9.,n=40):
    g=nz(np.random.default_rng(1).normal(size=(n,3))); g[:,1]=np.abs(g[:,1])*.9; o=np.zeros(len(P))
    for h_ in g: pd,_,_,t_=H.rt.hit(P,np.broadcast_to(h_,P.shape).copy()); o+=np.where((pd>=0)&(t_<far),t_/far*.6,1)
    return o/n
W=W[keep];ic=ic[keep]; c=(W@np.array([0,.8,.1,1]))[:,:3]; op=openness(c); ic=ic*(.42+.58*op)[:,None]; cnt=(cKDTree(c).query_ball_point(c,1.6,return_length=True)); ic=ic*(1.05-.35*np.clip(cnt/14,0,1))[:,None]
o=np.argsort(c[:,1]); W,ic=W[o],ic[o]; Lp=[]
P,N,U_,F=blade((0,.3,.66,1)); Lp.append(part('leaves','leaves',P,N,U_,F,inst=exp.G(W),icol=ic,lod=0,side=2)); print('leaf tris',len(F),len(F)*len(W))
g_=rng.random(len(W)); s=np.linalg.norm(W[:,:3,1],axis=1); pr=g_/(s/s.mean()); q=np.sort(np.argsort(pr)[:len(W)//3]); W1=W[q].copy(); W1[:,:3,:3]*=1.5; P,N,U_,F=blade((0,.42,1)); Lp.append(part('leaves','leaves',P,N,U_,F,inst=exp.G(W1),icol=ic[q],lod=1,side=2)); print(len(F),len(F)*len(W1))
q=np.sort(np.argsort(pr)[:len(W)//9]); W2=W[q].copy(); W2[:,:3,:3]*=2.35; P,N,U_,F=blade((0,.45,1),(-1,1)); Lp.append(part('leaves','leaves',P,N,U_,F,inst=exp.G(W2),icol=ic[q],lod=2,side=2)); print(len(F),len(F)*len(W2))
pickle.dump(Lp,open('bk/parts_leaves.pkl','wb'))
# ---------------- the honeysuckle blooms
A=1024; col=np.zeros((A//2,A,4),np.float32); glow=np.zeros((A//2,A,3),np.float32); orm=np.tile(np.array([1,.7,0],np.float32),(A//2,A,1)); nrm=np.tile(np.array([0,0,1.],np.float32),(A//2,A,1)); col[...,3]=1
EM={0:(.0018,.0103,.0075),1:(.159,.007,.0144),2:(.4287,.1274,.0137),3:(.6867,.198,.0086)}
# four painted squares: leaf, tube, lip, stamen (left 256 columns two by two), the cards to the right
B=128
def sq(k): return (k%2)*B,(k//2)*B
yy,xx=np.mgrid[0:B,0:B]/B; u=np.abs(xx-.5)
leafp=.86+.10*np.sin(np.pi*yy)+.95*np.exp(-u*40)+.16*np.maximum(0,np.cos((yy*7-u*4.5)*6.283))**6
tubep=.90+.10*np.cos(xx*6.283*5)+.05*np.sin(yy*40)
lipp=1.02-.16*np.exp(-(u/.035)**2)*(1-yy)-.10*np.exp(-((u-.17)/.03)**2)*(1-yy)-.10*yy*np.exp(-((u-.32)/.05)**2)
for k,pt in enumerate((leafp,tubep,lipp,np.ones_like(u))):
    a,b=sq(k); col[b:b+B,a:a+B,:3]=np.clip(pt,0,1.35)[...,None]*np.array([(1,1,1),(1,.80,.72),(1,.95,.85),(1,1,1)][k])*.74; glow[b:b+B,a:a+B]=np.array(EM[k])*np.clip(pt,.4,1.3)[...,None]*(1.15 if k else 1)
KC=.74; KX=1.86
def cluster(v):
    b=393+4*v; gs=[geo(M[b+j]['geo']) for j in range(4)]; P=[];N=[];Uv=[];C=[];F=[]
    def add(pts,cols,faces,kind,uvs):
        o=len(P); a,b_=sq(kind); P.extend(pts); C.extend(np.asarray(cols)/KC); F.extend([(x+o,y+o,z+o) for x,y,z in faces]); Uv.extend([((a+3+q[0]*(B-6))/A,(b_+3+q[1]*(B-6))/(A//2)) for q in uvs])
    g=gs[0]; p=g['position'].astype(float);c=g['color'][:,:3].astype(float); f=g['idx']; cc=comps(p,f)
    for q in sorted(cc,key=lambda q:f[q].min()):
        ix=np.unique(f[q])
        if len(ix)==35 or (len(q)==48+0): # blade 7 rows x 5
            R=p[ix].reshape(7,5,3);K_=c[ix].reshape(7,5,3); pt=[R[0,2]]+[R[2,0],R[2,2],R[2,4]]+[R[4,0],R[4,2],R[4,4]]+[R[6,2]]; kc=[K_[0,2],K_[2,0],K_[2,2]*.85,K_[2,4],K_[4,0],K_[4,2]*.85,K_[4,4],K_[6,2]]
            add(pt,kc,[(0,1,2),(0,2,3),(1,4,5),(1,5,2),(2,5,6),(2,6,3),(4,7,5),(5,7,6)],0,[(.5,0),(0,.32),(.5,.32),(1,.32),(0,.78),(.5,.78),(1,.78),(.5,1)])
        elif len(ix)%6==0 and len(q)>60: # stem, six round
            R=p[ix].reshape(-1,6,3);K_=c[ix].reshape(-1,6,3); m=len(R); s_=[0,m//2,m-1]; pt=[R[i,j] for i in s_ for j in(0,2,4)];kc=[K_[i,j] for i in s_ for j in(0,2,4)]; fa=[]
            for i in range(2):
                for j in range(3): a_=i*3+j;b2=i*3+(j+1)%3; fa+=[(a_,b2,a_+3),(b2,b2+3,a_+3)]
            add(pt,kc,fa,0,[(.2,.5)]*9)
    g=gs[1];p=g['position'].astype(float);c=g['color'][:,:3].astype(float);f=g['idx']; ends=[]
    for q in sorted(comps(p,f),key=lambda q:f[q].min()):
        ix=np.unique(f[q])
        if len(ix)==60:
            R=p[ix].reshape(6,10,3);K_=c[ix].reshape(6,10,3); s_=[0,2,4,5] if 0 else [0,3,5]; js=[0,2,4,6,8]; pt=[R[i,j] for i in s_ for j in js+[0]];kc=[(K_[i,j]+K_[i,(j+1)%10])/2 for i in s_ for j in js+[0]]; fa=[]
            for i in range(len(s_)-1):
                for j in range(5): a_=i*6+j;b2=a_+1; fa+=[(a_,b2,a_+6),(b2,b2+6,a_+6)]
            add(pt,kc,fa,1,[(j/5,[0,.6,1][i]) for i in range(3) for j in range(6)])
        elif len(ix)==20:
            R=p[ix].reshape(4,5,3);K_=c[ix].reshape(4,5,3); pt=[R[0].mean(0)]+[R[2,j]*1.08-R[2].mean(0)*.08 for j in(0,2,3)]+[R[3].mean(0)];kc=[K_[0].mean(0)]+[K_[1,j]*1.1 for j in(0,2,3)]+[K_[3].mean(0)]
            add(pt,kc,[(0,1+(j+1)%3,1+j) for j in range(3)]+[(4,1+j,1+(j+1)%3) for j in range(3)],1,[(.5,0),(.1,.6),(.5,.6),(.9,.6),(.5,1)])
    g=gs[2];p=g['position'].astype(float);c=g['color'][:,:3].astype(float); n=len(p)//50
    for k in range(n):
        for j in range(5):
            # 3 base, 3, 3, tip  -> base two, middle three, tip
            R=p[k*50+j*10:k*50+j*10+10];K_=c[k*50+j*10:k*50+j*10+10]; mid=(R[3:6]*.35+R[6:9]*.65); pt=[R[0],R[2],mid[0]*1.0,mid[2]*1.0,R[9]]; km=(K_[3:6]+K_[6:9])/2; kc=[K_[0],K_[2],km[0],km[2],K_[9]]
            add(pt,kc,[(0,1,2),(1,3,2),(2,3,4)],2,[(.12,0),(.88,0),(0,.62),(1,.62),(.5,1)])
    g=gs[3];p=g['position'].astype(float);c=g['color'][:,:3].astype(float); m=len(p)//(9+6)
    for k in range(m):
        s_=p[k*15:k*15+9].reshape(3,3,3);an=p[k*15+9:k*15+15]; ks=c[k*15:k*15+9].reshape(3,3,3); a0,a1=s_[0].mean(0),s_[2].mean(0); t=nz(a1-a0); sd=nz(np.cross(t,[.3,.5,.8]))*.012*1.0
        tip=an[0]; tip=an[np.argmax(((an-a1)@t))]; bs=an[np.argmin(((an-a1)@t))]; r=.030
        add([a0-sd*.9,a0+sd*.9,a1],[ks[0].mean(0)]*2+[ks[2].mean(0)],[(0,1,2)],3,[(.5,.5)]*3); e=nz(np.cross(t,sd))*r*.5; cm=c[k*15+9:k*15+15].mean(0)
        add([a1+sd*2.2-t*.02,tip+t*.012,a1-sd*2.2-t*.02],[cm*1.1,cm*1.5,cm*1.1],[(0,1,2)],3,[(.5,.5)]*3)
    P=np.array(P);F=np.array(F);C=np.array(C);Uv=np.array(Uv); n=np.zeros_like(P); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3): np.add.at(n,F[:,k],fn)
    return P,nz(n),Uv,F,C
Wf=[insts(M[393+4*v]) for v in range(7)]; Fp=[]; HC=np.zeros(2)
sets={}; 
for ty,(v0,vs) in enumerate(((2,(0,2,4,6)),(3,(1,3,5)))):
    w=np.concatenate([Wf[v] for v in vs]); w=w[w[:,1,3]>.0]; w=w[np.argsort(w[:,1,3])]; sets[ty]=w
allw=np.concatenate([sets[0],sets[1]]); print('blooms',len(allw),'of',sum(len(w) for w in Wf))
from lib import meshview
def card(v,D_,Up,box_,S0):
    """his own cluster seen straight on -> colour, cover, light, bumps"""
    it=[meshview(393+4*v+j,0,local=True) for j in range(4)]; V=np.concatenate([a[0] for a in it]);Nn=np.concatenate([a[1] for a in it]); cc=np.concatenate([geo(M[393+4*v+j]['geo'])['color'][:,:3] for j in range(4)]).astype(float); k=np.concatenate([np.full(len(a[0]),j) for j,a in enumerate(it)]); ff=[];o=0
    for a in it: ff.append(a[3]+o);o+=len(a[0])
    ff=np.concatenate(ff); r=RT(V,ff); D_=nz(np.asarray(D_,float));R_=nz(np.cross(Up,D_));U2=np.cross(D_,R_); c0=(box_[0]+box_[1])/2; ss_=3; n=S0*ss_; q=(np.arange(n)+.5)/n*2-1; X,Y=np.meshgrid(q,-q); h=np.linalg.norm(box_[1]-box_[0])*.40; O=c0+R_*X.ravel()[:,None]*h+U2*Y.ravel()[:,None]*h+D_*6; pd,a,b,_=r.hit(O,np.broadcast_to(-D_,O.shape).copy()); ok=pd>=0; T3=ff[pd[ok]];a=a[ok][:,None];b=b[ok][:,None]; I=lambda z:z[T3[:,0]]*(1-a-b)+z[T3[:,1]]*a+z[T3[:,2]]*b
    c_=np.zeros((n*n,3));e_=np.zeros((n*n,3));m_=np.zeros((n*n,3));c_[ok]=I(cc);e_[ok]=np.array([EM[j] for j in range(4)])[k[T3[:,0]]]; nn=nz(I(Nn)); s=(nn@D_)<0;nn[s]*=-1; m_[ok]=np.stack([nn@R_,nn@U2,nn@D_],1); al=ok.astype(float)
    f=lambda z:z.reshape(S0,ss_,S0,ss_,-1).mean((1,3)); A_=f(al); w=np.maximum(A_,1e-3); return f(c_)/w,f(e_)/w,f(m_)/w,A_[...,0],(c0,R_*h,U2*h,D_)
S0=250; x0=2*B+4; cards=[]; col[:,2*B:,3]=0
for j,(v,D_,Up) in enumerate(((2,(0.15,.35,1),(0,1,0)),(3,(-.1,.35,1),(0,1,0)),(2,(1,.25,.3),(0,1,0)))):
    V=np.concatenate([meshview(393+4*v+q,0,local=True)[0] for q in range(4)]); c_,e_,m_,a_,fr=card(v,D_,Up,(V.min(0),V.max(0)),S0); X0=x0+(j%3)*(S0+4); Y0=3+(0)*(S0+4)
    from scipy import ndimage as nd_
    im=nd_.distance_transform_edt(a_<.02,return_indices=True)[1]; c_=c_[im[0],im[1]];e_=e_[im[0],im[1]];m_=m_[im[0],im[1]]
    X0=min(X0,A-S0-2); 
    sl=(slice(Y0,Y0+S0),slice(X0,X0+S0)); col[sl][...,:3]=c_*.86;a_[:3]=0;a_[-3:]=0;a_[:,:3]=0;a_[:,-3:]=0;col[sl][...,3]=np.clip(a_*1.35,0,1);glow[sl]=e_;nrm[sl]=nz(m_*[.7,.7,1]+[0,0,.25]); cards.append((X0,Y0,fr))
for ty,v0 in((0,2),(1,3)):
    P,N,Uv,F,C=cluster(v0); w=sets[ty]; t=rng.random((len(w),3))*.14+.93; t=t*(.55+.45*openness((w@np.array([0,1.2,.8,1]))[:,:3]))[:,None]; Fp.append(part('flowers','flowers',P,N,Uv,F,inst=exp.G(w),icol=t*KX,col=C/KX,lod=0,side=2)); print('cluster',v0,len(F),'x',len(w),'col max',C.max(0).round(2))
    P=[];N=[];Uv=[];F=[]
    for (X0,Y0,(c0,Rh,Uh,D_)) in (cards[ty],cards[2]):
        o=len(P); P+=[c0-Rh-Uh,c0+Rh-Uh,c0+Rh+Uh,c0-Rh+Uh]; N+=[nz(D_+np.array([0,.5,.3]))]*4; Uv+=[(X0/A,(Y0+S0)/(A//2)),((X0+S0)/A,(Y0+S0)/(A//2)),((X0+S0)/A,Y0/(A//2)),(X0/A,Y0/(A//2))]; F+=[(o,o+1,o+2),(o,o+2,o+3)]
    for l in(1,2): Fp.append(part('flowers','flowers',np.array(P),np.array(N),np.array(Uv),np.array(F),inst=exp.G(w),icol=t,lod=l,side=2,cut=.42))
Image.fromarray(np.concatenate([u8(srgb(np.clip(col[...,:3],0,1))),u8(col[...,3:])],2),'RGBA').save('out/flowers_col.png');Image.fromarray(u8(nrm*.5+.5)).save('out/flowers_nrm.png');Image.fromarray(u8(orm)).save('out/flowers_orm.png');Image.fromarray(u8(srgb(glow))).save('out/flowers_glow.png')
pickle.dump(Fp,open('bk/parts_flowers.pkl','wb')); pickle.dump(allw,open('bk/bloomw.pkl','wb'))
