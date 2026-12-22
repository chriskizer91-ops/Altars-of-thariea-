import sys,time; from solids import *; from crown import crown,finish
def bone(i): return recover(i)
def occl(name,r,extra=None):
    gs=[x for x in his(name) if J['mats'][x[0]]['name'] not in('blossomCore','Springwood','Fir and redwood sprays','Canopy oak sprays')]
    P=np.concatenate([x[1]['position'] for x in gs]); I=[];o=0
    for x in gs: I.append(x[1]['idx']+o); o+=len(x[1]['position'])
    lo,hi=P.min(0),P.max(0); R=np.ptp(P,0).max(); g=np.array([[-R,.45,-R],[R,.45,-R],[R,.45,R],[-R,.45,R]]); I.append(np.array([[0,1,2],[0,2,3]])+o)
    return dict(mesh=trimesh.Trimesh(np.concatenate([P,g]),np.concatenate(I),process=False),r=r)
def compsplit(g):
    cs=comps(g['position'],g['idx']); P=g['position']; q,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.reshape(-1); l=np.full(len(q),-1)
    for k,c in enumerate(cs): l[inv[c]]=k
    tl=l[inv][g['idx'][:,0]]; n=np.bincount(tl); return [sub(g,tl==k) for k in np.argsort(-n)]
def keeph(g,lo=-9e9,hi=9e9):
    y=g['position'][g['idx']][...,1]; return sub(g,(y.max(1)>lo)&(y.min(1)<hi))
W=2048; BAND=640
A=Atlas(W,BAND); Y0=W-BAND+12
S_CL=A.strip(9,4.5,56.,12,Y0,1000,596)          # great limbs and roots of the colossus
S_LI=A.strip(18,.9,15.,1036,Y0,1000,320,u=dict())      # limbs of the wisteria trees
S_CE=A.strip(22,1.2,20.,1036,Y0+344,860,236)     # boughs of fir and oak
PATCH=(1916,Y0+344,120,236)                       # plain spots: white / cyan glow / violet glow / gold
def patch_uv(k,n): x,y,w,h=PATCH; return np.tile([(x+w/2)/W,(y+(k+.5)*h/4)/W],(n,1)).astype(np.float32)
OUT={}   # piece -> lod -> list of dict(kind,g or item index, sway)
def put(piece,lod,kind,**k): OUT.setdefault(piece,{}).setdefault(lod,[]).append(dict(kind=kind,**k))
if __name__=='__main__':
    t0=time.time(); SH={}
    for piece,name,i in [('wisteria_giant','blight_giant',1),('wisteria_weeping','blight_weeping',2),('snag','blight_snag',3)]:
        H=dict((m,g) for m,g in his(name)); bark=compsplit(H[18]); fl=H[19]; oc=occl(name,3.2); L=recover(i); sn=i==3
        for lod,(tf,tb,d) in enumerate([(1450,300,72),(300,90,17)] if not sn else [(330,110,22),(70,40,9)]):
            fc=[c for c in compsplit(fl)]; gs=[]
            for c in fc:
                m=len(c['idx']); 
                if lod==1 and m<120 or sn and m<100: continue
                a,b=[(8,10) if m>400 else (6,5) if m>120 else (4,3),(5,5) if m>400 else (4,3)][lod] if not sn else [(5,6) if m>400 else (3,3),(3,3)][lod]
                if sn and lod and m<400: continue
                gs.append(gridtube(c,a,b,d))
            FJ=join(gs); BJ=gridtube(None,*[(14,12),(8,6)][lod],d*.80,GC=bole_grid(bark[0])); print('flare',len(FJ['idx']))
            if i==1: SH[lod]=(A.add(FJ,19,d,oc),A.add(BJ,18,d,oc),len(FJ['position']),len(BJ['position'])); put(piece,lod,'item',n=SH[lod][0]); put(piece,lod,'item',n=SH[lod][1])
            elif i==2 and (len(FJ['position']),len(BJ['position']))==SH[lod][2:]:   # the same roots grown another way: they wear the giant's bark picture
                print('shared bark'); put(piece,lod,'item',n=SH[lod][0],G=FJ); put(piece,lod,'item',n=SH[lod][1],G=BJ)
            else: put(piece,lod,'item',n=A.add(FJ,19,d,oc)); put(piece,lod,'item',n=A.add(BJ,18,d,oc))
            rmin,tol,sd=([.13,.2,(8,6,4,3,3)],[.36,.4,(6,5,3,3,3)])[lod] if not sn else ([.1,.3,(6,4,3,3,3)],[.35,.45,(4,3,3,3,3)])[lod]
            q=[]; LL=L[1:]
            if sn:   # where two twigs share a ring that ring says nothing: leave it out
                LL=[]
                for c,r,l in L[1:]:
                    while len(r)>2 and r[0]>1.95*np.median(r[1:]): c,r=c[1:],r[1:]
                    if len(r)>=2 and np.linalg.norm(c[0]-c[-1])>1.2: LL.append((c,np.minimum(r,1.2),np.linalg.norm(c[0]-c[-1])))
            SL=sorted(LL,key=lambda x:-x[2]*x[1][0])
            for c,r,l in LL:
                if r[0]<rmin or (sn and l<1.2): continue
                c2,r2=thin(c,r,tol*(1 if r[0]>.45 else 1.8)); s=sd[0 if r[0]>.8 else 1 if r[0]>.45 else 2 if r[0]>.24 else 3 if r[0]>.13 else 4]; q.append(tube(c2,r2,s,S_LI))
            put(piece,lod,'mesh',g=join(q)); print(piece,lod,'limbs',len(q),sum(len(x['idx']) for x in q))
        q=[tube(*thin(L[0][0],L[0][1]*1.02,.5),5,S_LI)]+[tube(*thin(c,r,.4),3,S_LI) for c,r,l in (SL[:14] if sn else L[1:7])]; put(piece,2,'mesh',g=join(q)); print(piece,2,sum(len(x['idx']) for x in q))
        if sn:
            C=crystal_comps(H[8]); put(piece,0,'cry',c=C[:9]); put(piece,1,'cry',c=C[:3])
    # colossus
    H=dict((m,g) for m,g in his('blight_colossus')); L=recover(0); oc=occl('blight_colossus',26.); bark=compsplit(H[9]); p='wisteria_colossus'
    for lod,(tb,tr,d) in enumerate([(620,420,10),(160,110,4)]):
        put(p,lod,'item',n=A.add(simp(bark[0],tb),9,d,oc)); put(p,lod,'item',n=A.add(simp(H[7],tr),7,[3.2,1.5][lod],oc))
        q=[];rmin,tol,sd=[(.8,.9,(9,7,4,3,3)),(1.9,1.6,(6,5,3,3,3))][lod]
        for c,r,l in L[1:]:
            if r[0]<rmin or c[0][1]<79.99 and c[0][1]>79.9 and l<6: continue
            big=r[0]>2.2; c2,r2=thin(c,r,tol*(1 if big else 2.2)); s=sd[0 if r[0]>3 else 1 if r[0]>1.7 else 2 if r[0]>1 else 3 if r[0]>.7 else 4]; q.append(tube(c2,r2,s,S_CL if big else S_LI))
        put(p,lod,'mesh',g=join(q)); print(p,lod,'limbs',len(q),sum(len(x['idx']) for x in q))
        C=crystal_comps(H[8]); C=[c for c in C if c['position'][:,1].max()<79 or np.ptp(c['position'],0).max()>9]; put(p,lod,'cry',c=C[:[42,12][lod]]); print('crystals',len(C),[round(float(np.linalg.norm(np.ptp(c['position'],0)))) for c in C[:30]])
        v=[x for x in lines_of(H[11]) if np.ptp(x[0],0).max()>14]; q=[]
        for c,r,cl in v:
            c2,r2=thin(c,r*1.1,[.9,2.6][lod]); q.append(tube(c2,r2,[4,3][lod],S_LI,color=cl))
        put(p,lod,'plain',g=join(q),k=0,mat='vine'); print('vine',len(v),[round(float(r.max()),2) for _,r,_ in v][:12],sum(len(x['idx']) for x in q))
        if lod==0:
            put(p,lod,'plain',g=simp(H[12],260),k=3,mat='gold'); put(p,lod,'plain',g=simp(H[13],120),k=2,mat='rune')
            b=[x for x in compsplit(H[10])]; b.sort(key=lambda x:-np.ptp(x['position'],0).max()); q=[]
            for x in b[:64]:
                c=x['position'].mean(0); r=np.ptp(x['position'],0).max()*.75; o=trimesh.creation.icosahedron() if 0 else trimesh.Trimesh([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]],process=False); q.append(dict(position=(c+o.vertices*r).astype(np.float32),normal=np.asarray(o.vertices,np.float32),color=np.ones((6,3),np.float32),idx=np.asarray(o.faces)))
            put(p,lod,'plain',g=join(q),k=1,mat='bud')
            m=[x for x in compsplit(H[14])]; m.sort(key=lambda x:-np.ptp(x['position'],0).max()); q=[simp(x,16) for x in m[:40]]; put(p,lod,'plain',g=join(q),k=0,mat='flesh'); w_=compsplit(H[15]); w_.sort(key=lambda x:-np.ptp(x['position'],0).max()); q=[simp(x,8) for x in w_[:40]]; put(p,lod,'plain',g=join(q),k=2,mat='glowW')
    q=[tube(*thin(L[0][0],L[0][1],2.),6,S_CL)]+[tube(*thin(c,r,1.5),3,S_CL) for c,r,l in L[2:14:2]]+[tube(*thin(c,r,2.5),3,S_CL) for c,r,l in L[14:22]]; put(p,2,'mesh',g=join(q)); put(p,2,'cry',c=C[:4]); print(p,2,sum(len(x['idx']) for x in q))
    # fir and oak
    for piece,name,g0,g1,yc in [('fir','giant_redwood_far',85,46,17.),('oak','giant_oak_far',93,50,13.)]:
        a=compsplit(his(name,[g0])[0][1]); b=compsplit(his(name,[g1])[0][1]); oc=occl(name,3.)
        roots=lambda cs:[x for x in cs[1:] if x['position'][:,1].min()<-1.5]; limbs=lambda cs:[x for x in cs[1:] if x['position'][:,1].min()>=-1.5]
        ra,rb=roots(a),roots(b); print(piece,'roots',len(ra),len(rb),'limbs',len(limbs(a)),len(limbs(b)))
        top=lambda x:float(np.ptp(x['position'],0).max())
        for lod,(trunk,rt,d) in enumerate([(a[0],ra,19),(b[0],rb,8)]):
            put(piece,lod,'item',n=A.add(simp(keeph(trunk,lo=-.6,hi=yc),[300,80][lod]),22,d,oc))
            T=lines_of(trunk)[0]; k=T[0][:,1]>yc-3.; c,r=thin(T[0][k],T[1][k]*1.01,[.12,.4][lod]); q=[tube(c,r,[9,5][lod],S_CE)]
            for x in rt:
                for c,r,_ in lines_of(x): c,r=thin(c,r,[.12,.4][lod]); q.append(tube(c,r,[6,4][lod],S_CE))
            lm=sorted(limbs(a if lod==0 else b),key=lambda x:-top(x)); lm=[x for x in lm if top(x)>(6 if piece=='oak' else 99)][:[26,14][lod]]
            for x in lm:
                for c,r,_ in lines_of(x): c,r=thin(c,r,[.2,.5][lod]); q.append(tube(c,r,[5,3][lod],S_CE))
            put(piece,lod,'mesh',g=join(q)); print(piece,lod,'tubes',len(q),sum(len(x['idx']) for x in q))
        c=b[0]; ys=np.linspace(-.4,c['position'][:,1].max()*.97,4); cen=[];rad=[]
        for y in ys: k=np.abs(c['position'][:,1]-y)<max(6,np.abs(c['position'][:,1]-y).min()+.1); m=c['position'][k].mean(0); m[1]=y; cen.append(m); rad.append(np.hypot(*(c['position'][k]-m)[:,[0,2]].T).mean())
        put(piece,2,'mesh',g=tube(np.array(cen),np.array(rad),5,S_CE))
    print('items',len(A.it),sum(len(i['g']['idx']) for i in A.it),round(time.time()-t0,1),'s'); [print(k,i['mat'],len(i['g']['idx']),i['dens'],round(float(np.linalg.norm(fnorm(i['g']['position'],i['g']['idx']),axis=1).sum()/2*i['dens']**2/2048/1408),3)) for k,i in enumerate(A.it)]; A.pack(); pickle.dump((A,OUT),open(W_+'bark.pkl','wb')); print(round(time.time()-t0,1),'s')
