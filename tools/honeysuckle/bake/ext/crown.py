from mods import *
from dec import dec
import xatlas, os, pickle, sys
from bake import layout
CR={}   # part -> dict(high, patches, tol, c)
K=dict(co=.06,ci=.12)
def vnorm(v,f):
    n=np.zeros_like(v); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for k in range(3): np.add.at(n,f[:,k],fn)
    return nz(n)
def unwrap(v,f,tpu,pad=8):
    n=vnorm(v,f); at=xatlas.Atlas(); at.add_mesh(v.astype(np.float32),f.astype(np.uint32),n.astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=6.;co.normal_deviation_weight=1.6;co.roundness_weight=.05;co.straightness_weight=3; po=xatlas.PackOptions(); po.texels_per_unit=tpu; po.padding=pad; po.bilinear=True; po.rotate_charts=True; at.generate(co,po)
    vm,ix,uv=at[0]; uv=uv*[at.width,at.height]/tpu; print('unwrap',len(f),'charts',at.chart_count,at.width,at.height,'util',round(at.utilization,2) if hasattr(at,'utilization') else ''); return v[vm],n[vm],uv,ix.astype(np.int64)
w=insts(M[246])[0]; g=geo(239); cf='bk/skull.pkl'
if os.path.exists(cf): SK=pickle.load(open(cf,'rb'))
else:
    from scipy.sparse.csgraph import dijkstra
    from rt import RT
    v,f,_,_=weld(g['position'].astype(float),g['idx'],1e-4); cc=sorted(comps(v,f),key=len); v=ap(w,v); SK=dict(sk=[],horn=[])
    for (a,b),tpu in zip(pickle.load(open('bk/skmesh.pkl','rb')),(30,12,6)): SK['sk'].append(unwrap(a,b,tpu,8 if tpu>20 else 5))
    for c in cc[:-1]:
        a,b=sub(v,f[c]); n=len(a); e=np.concatenate([b[:,:2],b[:,1:],b[:,[2,0]]]); gr=coo_matrix((np.linalg.norm(a[e[:,0]]-a[e[:,1]],axis=1),(e[:,0],e[:,1])),shape=(n,n)); tip=np.argmax(a[:,1]); d=dijkstra(gr,directed=False,indices=tip)
        q=np.linspace(0,d.max()*.985,64); C=[a[tip]]+[a[np.abs(d-x)<max(.35,.012*d.max())].mean(0) for x in q[1:]]; C=np.array(C)
        for _ in range(2): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
        r=RT(a,b); t=nz(np.gradient(C,axis=0)); x=np.cross(t[-1],[0,0,1.]);G=[]
        for cn,tt in list(zip(C,t))[::-1]:
            x=nz(x-tt*(x@tt));y=np.cross(tt,x);an=np.arange(24)*tau/24; D=np.cos(an)[:,None]*x+np.sin(an)[:,None]*y; p,_,_,tf=r.hit(np.repeat(cn[None],24,0),D); h=np.where((p>=0)&(tf<9),tf,np.nan); h=np.where(np.isnan(h),np.nanmedian(h) if np.isfinite(h).any() else .05,h); G.append(cn+D*h[:,None])
        SK['horn'].append(np.array(G)[:-1])
    pickle.dump(SK,open(cf,'wb'))
P=[]
for l,(v,n,uv,f) in enumerate(SK['sk']):
    e=[None]*3; m=Mesh(v,n,uv,f,co=.5 if l==0 else .9+l*.6,ci=.8+l*.6,dens=(1.3,.42,.2)[l],name='skull'); m.Fl=[None]*3; m.Fl[l]=f; m.bakel=l; P.append(m)
for G in SK['horn']: P.append(tube(G,co=.5,ci=.6,dens=.85,keep=2,minseg=7,ctol=1.5,name='horn'))
SKI=[246]
# the forehead seal: a disc on its own slanted plane
W=insts(M[248])[0]; T0=[t for t,_,_,_ in fits(248) if t[0]=='tube' and t[4] and len(t[1])>60]; T0=sorted(T0,key=lambda t:np.linalg.norm(np.ptp(t[1],axis=0)))
R0=ap(W,T0[-1][1]); c=R0.mean(0); nn=np.linalg.svd(R0-c)[2][2]; nn=nn*np.sign(nn[2]); r0=np.linalg.norm(R0-c,axis=1).mean(); X_=np.array([1.,0,0]);Y_=np.cross(nn,X_); print('seal',c,nn,r0)
n=32;a=np.arange(n)*tau/n; V=np.concatenate([[c],c+r0*(np.cos(a)[:,None]*X_+np.sin(a)[:,None]*Y_)])
P.append(Mesh(V,np.tile(nn,(n+1,1)),np.stack([(V-c)@X_,-((V-c)@Y_)],1),[(0,1+i,1+(i+1)%n) for i in range(n)],co=1.3,ci=.6,dens=2.2,lods=[[(0,1+i,1+(i+4)%n) for i in range(0,n,4)]]*2,name='seal'))
P.append(tube(ap(W,T0[-1][5].reshape(-1,3)).reshape(T0[-1][5].shape),True,co=.12,ci=.2,dens=1.4,minseg=4,ctol=2,maxlod=1))
g_=geo(M[249]['geo']);
def ball(p,r,**k):
    r=np.broadcast_to(r,3); G=np.array([[[q*np.sin(x),y,q*np.cos(x)] for x in np.arange(6)*tau/6] for y,q in((-1,.01),(-.55,.84),(.45,.9),(1,.01))]); return tube(p+G*r,**{**K,**k})
eye=[ap(W,v).mean(0) for t,v,f,_ in fits(249) if len(f)>300 and not(t[0]=='tube' and t[4])]; P+=[ball(q,.95,dens=1.6,maxlod=1) for q in eye]
CROWN=[246]+list(range(247,260))+list(range(280,293))
# bindings on the inner horns
for i in range(252,260):
    w=insts(M[i])[0]; s=2.04
    if i in(252,256):
        P+=auto(i,w,sel=lambda v:np.linalg.norm(np.ptp(v,axis=0))>1.,minr=.055,**K,dens=1.1,minseg=4,ctol=3)
        for p in auto(i,w,sel=lambda v:np.linalg.norm(np.ptp(v,axis=0))>1.,maxr=.055,co=.05,ci=.08,dens=1.,minseg=3,ctol=9,maxlod=0): P.append(p)
    elif i in(254,255,258,259): P+=auto(i,w,**K,dens=1.3,minseg=4,ctol=2)
# the outer horns with their rings, chains and gems
def raws_(i,**k):
    out=[]
    for t,v,f,_ in fits(i,True): out.append(tube(ap(insts(M[i])[0],t[5].reshape(-1,3)).reshape(t[5].shape),**k))
    return out
P+=raws_(280,co=.75,ci=.5,dens=.62,keep=2,minseg=8,ctol=1.3)
P+=[p for p in raws_(282,co=.12,ci=.1,dens=1.2,minseg=5,ctol=2) if p.P.shape[0]<60]
def inst_t(i,G0,closed=False,**k):
    return [tube(ap(w,G0.reshape(-1,3)).reshape(G0.shape),closed,**k) for w in insts(M[i])]
for i,mx in((283,1),(284,0)): P+=inst_t(i,fits(i)[0][0][5],True,co=.12,ci=.3,dens=1.1,minseg=4,ctol=3,maxlod=mx)
def octa(i,n=4,**k):
    a=np.arange(n)*tau/n; G=np.array([[[1e-3*np.sin(x),-1,1e-3*np.cos(x)] for x in a],[[np.sin(x),0,np.cos(x)] for x in a],[[1e-3*np.sin(x),1,1e-3*np.cos(x)] for x in a]]); return inst_t(i,G,**k)
P+=octa(286,co=.05,ci=.1,maxlod=1);P+=octa(287,co=.05,ci=.1,maxlod=1,dens=1.4);P+=octa(291,co=.05,ci=.1,maxlod=1,dens=1.2)
P+=inst_t(288,[t[5] for t,_,_,_ in fits(288)][0],co=.03,ci=.05,minseg=3,ctol=9,maxlod=1)
for i in(289,290): P+=octa(i,4,co=.05,ci=.2,maxlod=0)
P+=inst_t(292,[t[5] for t,_,_,_ in fits(292)][0],co=.05,ci=.1,keep=1,dens=1.2)
CR['crown']=dict(high=[(i,None,None) for i in CROWN],patches=P,tol=(.09,.35,1.2),c=np.zeros(3))
# ---- the horned star (a fifth of it, turned five times) and the outer wheel (a tenth, turned ten times)
def rz(b,c): m=np.eye(4); m[:2,:2]=[[np.cos(b),np.sin(b)],[-np.sin(b),np.cos(b)]]; return mat(c)@m@mat(-c)
def blob(v,n=6,m=5,**k):
    """any closed lump of his -> rings along its long axis with its own widths"""
    c=(v.min(0)+v.max(0))/2; q=v-v.mean(0); u,s,W=np.linalg.svd(q,full_matrices=False); el=s[0]/max(1e-9,s[1])>1.25; E=W if el else np.array([[0,1.,0],[1,0,0],[0,0,1]]); E=E[[0,1,2]].copy(); 
    if np.linalg.det(np.array([E[1],E[0],E[2]]))<0: E[2]*=-1
    t=q@E.T; lo,hi_=t[:,0].min(),t[:,0].max(); st=np.linspace(lo,hi_,m); G=[]
    from scipy.spatial import ConvexHull
    H=ConvexHull(t); eq=H.equations
    for y in st:
        y=np.clip(y,lo+1e-3*(hi_-lo),hi_-1e-3*(hi_-lo)); a=np.arange(n)*tau/n; ring=[]
        # the hull's slice at y, seen from the axis' own middle
        cc=np.array([0,0.])
        for x in a:
            d=np.array([0,np.sin(x),np.cos(x)]); o=np.array([y,*cc]); nd=eq[:,:3]@d; no=eq[:,:3]@o+eq[:,3]; r=np.min(np.where(nd>1e-9,-no/np.maximum(nd,1e-9),1e9)); ring.append(o+d*max(1e-3,r))
        G.append(np.array(ring)@E+v.mean(0))
    return tube(np.array(G),**k)
def sector(ids,c,k,skip=(),**kw):
    cp=[rz(j*tau/k,c) for j in range(k)]; cand=[]; out=[]
    for i in ids:
        for w in insts(M[i]):
            for t,v,f,_ in fits(i,i==268):
                v=ap(w,v); q=v.mean(0)
                if np.hypot(q[0]-c[0],q[1]-c[1])<.5:
                    if t[0]=='tube' and t[4]:
                        G=ap(w,t[5].reshape(-1,3)).reshape(t[5].shape); m=len(G)//k; G=np.concatenate([G,G[:1]])[:m+1]; r=np.linalg.norm(G[0]-G[0].mean(0),axis=1).mean(); kk={**K,'copies':cp,**kw}
                        if r<.12: kk.update(maxlod=0)
                        elif r<.25: kk.update(maxlod=1)
                        out.append(tube(G,**{**kk,'minseg':4 if r>.2 else 3,'ctol':3,'co':.1}))
                    continue
                L=np.linalg.norm(np.ptp(v,axis=0))
                if L<.7 or (t[0]!='tube' and (len(f),len(v)) in skip): continue
                a=np.arctan2(q[0]-c[0],q[1]-c[1]); j=int(np.round(a/(tau/k))); 
                if a-j*tau/k<=-np.pi/k+.012: j-=1
                X=rz(-j*tau/k,c); cand.append((0 if t[0]=='tube' else 1 if t[0]=='box' else 2,i,X@w,t,ap(X,v),L))
    seen=[]; cand.sort(key=lambda x:x[0])
    for pr,i,w,t,v,L in cand:
        q=v.mean(0)
        if any(s[0]==i and np.linalg.norm(s[1]-q)<.35 and abs(s[2]-L)<.25*L for s in seen): continue
        seen.append((i,q,L)); kk={**K,'copies':cp,**kw}
        sm=np.sort(np.linalg.svd(v-q)[1])/np.sqrt(len(v))
        if t[0]=='tube' and len(t[1])>=2:
            G=ap(w,t[5].reshape(-1,3)).reshape(t[5].shape); r=np.linalg.norm(G-G.mean(1,keepdims=True),axis=2).mean(1).max()
            if r<.08: continue
            kk['maxlod']=0 if r<.24 or L<2.5 else 1 if r<.7 and L<30 else 2; out.append(tube(G,t[4],**{**kk,'minseg':4 if r>.35 else 3,'ctol':3 if r<.6 else 1.6}))
        elif t[0]=='octa':
            aa=np.arange(4)*tau/4; g4=np.array([[[1e-3*np.sin(x),-1,1e-3*np.cos(x)] for x in aa],[[np.sin(x),0,np.cos(x)] for x in aa],[[1e-3*np.sin(x),1,1e-3*np.cos(x)] for x in aa]]); G=ap(w,g4.reshape(-1,3)).reshape(g4.shape); kk['co']=.12; out.append(tube(G,**{**kk,'maxlod':2 if L>12 else 1,'minseg':4}))
        else:
            if sm[0]<.03: continue
            kk['maxlod']=0 if L<2.2 else 1; out.append(blob(v,**{**kk,'minseg':4,'ctol':2}))
    return out
cd=np.array([0,198.62,-10.163]);cw=np.array([0,198.62,-13.2])
def glyphs(c,k):
    out=[];cp=[rz(j*tau/k,c) for j in range(k)]
    for i in(261,262):
        g=geo(M[i]['geo']); v,f,_,_=weld(g['position'].astype(float),g['idx'],1e-4); w=insts(M[i])[0]
        for cc in comps(v,f):
            if len(cc)!=12: continue
            q=ap(w,sub(v,f[cc])[0]); m=q.mean(0); a=np.arctan2(m[0]-c[0],m[1]-c[1])
            if not -np.pi/k<a<=np.pi/k or len(q)!=8: continue
            b=boxfit(q)
            if b is None: continue
            out+=box(*b,faces='Zz',**{**K,'copies':cp,'maxlod':0,'dens':1.5})
    print('glyph faces',len(out)); return out
CR['dial']=dict(high=[(i,None,None) for i in range(260,268)],patches=sector(range(260,268),cd,5,skip=((108,56),(360,182),(12,8),(10,7),(14,9),(18,11)))+glyphs(cd,5),tol=(.09,.4,1.2),c=cd)
CR['wheel']=dict(high=[(i,None,None) for i in range(268,280)],patches=sector([i for i in range(268,280) if i not in(274,)],cw,10),tol=(.09,.4,1.2),c=cw)
def ready_crown(H=4096):
    for n,m in CR.items():
        for p in m['patches']: p.lod(m['tol'])
        for l in(0,1,2): cull([p for p in m['patches']],l,m.get('ctx',()))
    ps=[p for m in CR.values() for p in m['patches']]
    return layout(ps,4096,H,5)
if __name__=='__main__':
    ready_crown()
    for n,m in CR.items():
        print(n,[sum(len(p.tris(l)[3])*len(p.copies) for p in m['patches'] if p.tris(l) is not None) for l in(0,1,2)],len(m['patches']),int(sum(np.prod(p.size)*p.dens**2 for p in m['patches'])))
