import sys,time,pickle; from solids import *; from lamps import *
from bakebark import finish_atlas,ship
W=2048; BAND=0
P_=Atlas(W,BAND); OUT={}
def put(piece,lod,kind,**k): OUT.setdefault(piece,{}).setdefault(lod,[]).append(dict(kind=kind,**k))
AMB=None
SC={'crystals_b':(9.39,13.42,9.66),'crystals_c':(7.47,10.68,7.69)}
def scaled(g,s): g=dict(g); g['position']=(g['position']*s).astype(np.float32); g['normal']=nz(g['normal']/np.array(s)).astype(np.float32); return g
def occ_of(gs,r,ground=-1.):
    P=np.concatenate([g['position'] for g in gs]); I=[];o=0
    for g in gs: I.append(g['idx']+o); o+=len(g['position'])
    R=np.ptp(P,0).max()*1.5; q=np.array([[-R,ground,-R],[R,ground,-R],[R,ground,R],[-R,ground,R]]); I.append(np.array([[0,1,2],[0,2,3]])+o); return dict(mesh=trimesh.Trimesh(np.concatenate([P,q]),np.concatenate(I),process=False),r=r)
CR=[(12,12+k*300,700,280) for k in range(3)]     # three crystal pictures, 700 along by 280 round
ROAD=(734,14,1200,470)                              # the road seen from above: 21.6 x 8.12 of his units
RX=10.6; RZ=8.12
def road_uv(p): x0,y0,w,h=ROAD; return np.stack([(x0+(p[:,0]/RX*.5+.5)*w)/W,(y0+(p[:,2]/RZ+.5)*h)/W],1).astype(np.float32)
FREE0=[(0,0,720,920),(720,0,460,1006)]
def slab(Q):
    '''one paver: a level top, a rounded rim, its sides'''
    P=[];N=[];I=[]
    for x,y in ((.462,.5),(.497,.40),(.5,.10)):
        for a,b in ((-1,-1),(1,-1),(1,1),(-1,1)): P.append((a*x if x<.5 else a*.5,y,b*(.5-(.5-x)*1.6))); N.append((a*[.12,.6,1][len(P)//5 if 0 else (0 if y==.5 else 1 if y==.40 else 2)],[1,.8,.05][0 if y==.5 else 1 if y==.40 else 2],b*[.12,.6,1][0 if y==.5 else 1 if y==.40 else 2]))
    I=[(0,2,1),(0,3,2)]
    for r in (0,4):
        for k in range(4): a,b=r+k,r+(k+1)%4; I+=[(a,b,b+4),(a,b+4,a+4)]
    P=np.array(P)@Q[:3,:3].T+Q[:3,3]; return dict(position=P.astype(np.float32),normal=nz(np.array(N)).astype(np.float32),color=np.ones((12,3),np.float32),idx=np.array(I))
if __name__=='__main__':
    t0=time.time(); 
    # crystals
    H=dict(his('blight_crystals')); C=crystal_comps(H[8]); print('crystals',[len(c['idx']) for c in C])
    CX=[crystal_uv(c,CR[k%3],W) for k,c in enumerate(C)]
    for k,j in enumerate([k for k,c in enumerate(C) if len(c['idx'])==36][:3]):
        g=dict(crystal_uv(C[j],CR[k],W)); g['color']=np.tile(np.r_[CV],(len(g['position']),1)).astype(np.float32); P_.add(g,8,0)
    put('crystals_a',0,'cry',c=C); put('crystals_a',1,'cry',c=C[:11])
    for piece,name in [('crystals_b','Geode | amethyst'),('crystals_c','Geode | lilac quartz')]:
        s=SC[piece]; H={m:scaled(g,s) for m,g in his(name)}; oc=occ_of([H[3],H[6]],2.2,-.2)
        for lod,(d) in enumerate([36,16]):
            cs=compsplit(H[3]); ms=compsplit(H[6])
            if lod==0: a,b=H[3],join(ms[:9])
            else:
                a=join([simp(c,24) for c in cs[:11]]); b=join([simp(c,12) for c in ms[:7]])
                f=nz(fnorm(a['position'],a['idx'])); i=a['idx'].reshape(-1); a={**{k:v[i] for k,v in a.items() if k!='idx'},'idx':np.arange(len(i)).reshape(-1,3)}; a['normal']=np.repeat(f,3,0).astype(np.float32); a['normal']*=np.sign((a['normal']*(a['position']-a['position'].mean(0))).sum(1,keepdims=True)*0+1)
            put(piece,lod,'item',n=P_.add(a,3,d,oc,flat=True)); put(piece,lod,'item',n=P_.add(b,6,d*.8,oc,flat=True)); print(piece,lod,len(a['idx']),len(b['idx']))
    # mushrooms
    for piece,name,T in [('mushroom_a','giant_mushroom',[(940,560,420,36),(260,150,90,16)]),('mushroom_cluster','giant_mushroom_cluster',[(1050,560,540,60),(300,150,130,0)])]:
        H=dict(his(name)); oc=occ_of([g for m,g in H.items() if m!=10],7.,-.6)
        for lod,(tc,tg,ts,tr) in enumerate(T):
            d=[17,7][lod] if piece=='mushroom_a' else [16,7][lod]; n=0
            def parts(m,t):
                cs=compsplit(H[m]); tot=sum(len(c['idx']) for c in cs); return join([simp(c,max(10,t*len(c['idx'])/tot)) for c in cs])
            st=[c for c in compsplit(H[14])]; big=[c for c in st if len(c['idx'])>100]; ring=[c for c in st if len(c['idx'])<=100]
            for m,g in [(20,parts(20,tc)),(21,parts(21,tg)),(14,join([{k:v for k,v in stem(c,[14,7][lod] if len(big)==1 else [10,5][lod],[13,6][lod]).items()} for c in big]+([{k:v for k,v in c.items()} for c in ring] if tr else [])))]: put(piece,lod,'item',n=P_.add(g,m,d*(1 if m!=14 else .8),oc)); n+=len(g['idx'])
            print(piece,lod,n)
        if 8 in H: C=crystal_comps(H[8]); put(piece,0,'cry',c=C[:6]); put(piece,1,'cry',c=C[:3])
    # lamps: every shape gets one place in the picture, its copies share it
    PL,L=lamp_parts(); share={}
    def low(gid,m,lod):
        g=geo(gid); n=len(g['idx']); 
        if lod==0: t={68:180,77:20,78:80,79:110}.get(gid,n); return g if n<=t else simp(g,t)
        t={68:56,65:32,67:32,66:32,69:0,70:20,71:0,72:30,73:0,74:20,75:6,76:0,77:0,78:0,79:0,80:8,81:6,82:32}.get(gid,0)
        if gid==79: t=44
        if gid in(75,81): return prism(g)
        return None if t==0 else g if n<=t else simp(g,t)
    for piece,k in [('lamp_tall',0),('lamp_low',2)]:
        oc=None
        for lod in (0,1):
            n=0; bars=0; tor=0
            for m,gid,X in sorted(L[k],key=lambda q:(q[1],q[2][1,3])):
                X=X.copy(); X[0,3]-=PL[k,0]; X[2,3]-=PL[k,2]
                if (gid,lod) not in share:
                    g=low(gid,m,lod); 
                    if g is None: share[(gid,lod)]=None; continue
                    S=np.linalg.norm(X[:3,:3],axis=0); g=scaled(g,S); g['position']=g['position']+np.array([0,X[1,3],0],np.float32); g['color']=np.ones((len(g['position']),3),np.float32)
                    share[(gid,lod)]=(P_.add(g,m,[58,26][lod]*(1. if gid not in(75,76,77,81) else .8),oc),S,X[1,3])
                if share[(gid,lod)] is None: continue
                if gid==79 and lod==1:
                    tor+=1
                    if tor!=1: continue
                nn,S,y=share[(gid,lod)]; F=X@np.diag([1/S[0],1/S[1],1/S[2],1])@np.array([[1,0,0,0],[0,1,0,-y],[0,0,1,0],[0,0,0,1.]]); put(piece,lod,'item',n=nn,F=F); n+=len(P_.it[nn]['g']['idx'])
            print(piece,lod,n)
    # the road: four rows of pavers where it runs level and even, with its edging
    i=find('Road • basalt pavers')[0]; X=mats(i); ic=arr(M[i]['icol']).reshape(-1,3); z0=101.28; hi=[]; lo0=[]; lo1=[]
    pg=geo(63); up=np.ones(len(pg['idx']),bool)
    from collections import defaultdict
    ks=[k for k in range(len(X)) if z0-.5<X[k,2,3]<z0+3*2.03+.5]
    row=defaultdict(list); [row[round(X[k,2,3],1)].append(k) for k in ks]
    for r,(z,kk) in enumerate(sorted(row.items())):
        cx=X[kk,0,3].mean()
        for k in kk:
            Q=X[k].copy(); Q[0,3]-=cx; Q[2,3]=-RZ/2+RZ/4*(r+.5); Q[1,3]=X[k,1,3]*1.; g=dict(pg); g['position']=(pg['position']@Q[:3,:3].T+Q[:3,3]).astype(np.float32); g['normal']=nz(pg['normal']@np.linalg.inv(Q[:3,:3])).astype(np.float32); g['color']=np.tile(ic[k],(len(g['position']),1)).astype(np.float32); g['instanceColor']=g['color']; lc=dict(pg); lc['instanceColor']=g['color']; lc['wp']=g['position']; hi.append((27,g,lc,Q))
            f=nz(fnorm(g['position'],g['idx'])); t=sub(g,(g['position'][g['idx']][...,1].max(1)>.08)); lo0.append(slab(Q)); p=g['position']; a,b=p.min(0),p.max(0); y=b[1]
            pass
        if r==0: W0=max(abs(g['position'][:,0]).max() for _,g,*_r in hi)
    base=lambda y,w:dict(position=np.array([[-w,y,-RZ/2],[w,y,-RZ/2],[w,y,RZ/2],[-w,y,RZ/2]],np.float32),normal=np.tile([0,1,0],(4,1)).astype(np.float32),color=np.ones((4,3),np.float32),idx=np.array([[0,2,1],[0,3,2]]))
    lo0.append(base(.05,W0+.1)); lo1.append(base(.145,W0+.1)); ex={}
    for nm,m in [('Storm slate',28),('Engraved brass',29)]:
        for i in find(nm):
            if M[i]['geo']!=64: continue
            Y=mats(i); g0=geo(64)
            for r,z in enumerate(sorted(row)):
                kk=[k for k in range(len(Y)) if abs(Y[k,2,3]-z)<.3]; cx=X[row[z],0,3].mean()
                for k in kk:
                    Q=Y[k].copy(); s=np.sign(Q[0,3]-cx); Q[0,3]=s*abs(Y[kk,0,3]-cx).mean(); Q[2,3]=-RZ/2+RZ/4*(r+.5); g=dict(g0); g['position']=(g0['position']@Q[:3,:3].T+Q[:3,3]).astype(np.float32); g['normal']=nz(g0['normal']@np.linalg.inv(Q[:3,:3])).astype(np.float32); g['color']=np.ones((24,3),np.float32); lc=dict(g0); lc['wp']=g['position']; hi.append((m,g,lc,Q)); keep=g['normal'][g['idx'][:,0]][:,1]>-.5; keep&=np.abs(g['normal'][g['idx'][:,0]][:,2])<.5; t=sub(g,keep); lo0.append(t)
                    if r==0: ex[(m,s)]=[g['position'].min(0),g['position'].max(0)]
    print('road half width',W0,{k:[x.round(2).tolist() for x in v] for k,v in ex.items()})
    for (m,s),(a,b) in ex.items():
        a=a.copy();b=b.copy();a[2],b[2]=-RZ/2,RZ/2; y=b[1]; v=[];I=[]
        for f,(p,n) in enumerate([([[a[0],y,a[2]],[b[0],y,a[2]],[b[0],y,b[2]],[a[0],y,b[2]]],[0,1,0]),([[b[0],y,a[2]],[b[0],a[1],a[2]],[b[0],a[1],b[2]],[b[0],y,b[2]]],[1,0,0]),([[a[0],y,b[2]],[a[0],a[1],b[2]],[a[0],a[1],a[2]],[a[0],y,a[2]]],[-1,0,0])]):
            if m==29 and f: continue
            lo1.append(dict(position=np.array(p,np.float32),normal=np.tile(n,(4,1)).astype(np.float32),color=np.ones((4,3),np.float32),idx=np.array([[0,2,1],[0,3,2]])))
    OFF=np.array([0,0,z0+3.045]); wg=[]
    for m,g,*_r in hi: g=dict(g); g['position']=(g['position']+OFF).astype(np.float32); wg.append(g)
    oc=occ_of(wg,.8,-.06)
    for m,g,lc,Q in hi:
        n=g['normal'][g['idx']].mean(1); x=sub(lc,n[:,1]>.12); x['uv']=road_uv(x.pop('wp')); Q=Q.copy(); Q[:3,3]+=OFF; P_.add(x,m,0,oc,matrix=Q)
    for lod,l in enumerate((lo0,lo1)): g=join(l); g['uv']=road_uv(g['position']); g['color'][:]=1; put('pavers',lod,'mesh',g=g); print('pavers',lod,len(g['idx']))
    print('items',len(P_.it),round(time.time()-t0,1)); P_.hold=[(0,0,722,912),(720,0,1228,500)]; P_.mc=16.; P_.pack(); print(round(time.time()-t0,1)); pickle.dump((P_,OUT),open(W_+'prop.pkl','wb'))
