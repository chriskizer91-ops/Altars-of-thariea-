import sys,time,pickle,base64,os; from trees import *; from crown import *; import crown as CW; from leafgreen import KG,BL,PT,HZ; from props import CR
A1,O1,HB=pickle.load(open(W_+'bark2.pkl','rb')); A2,O2,HP=pickle.load(open(W_+'prop2.pkl','rb')); W=2048
VS={'bark':1/HB,'prop':1/HP,'bloom':1.,'leaf':2048/1280}   # v stretch when a picture was cut shorter than wide
SCALE=dict(wisteria_giant=1.01,wisteria_weeping=1.13,wisteria_colossus=1.0,fir=1.37,oak=1.27,snag=1.05,mushroom_a=.44,mushroom_cluster=.51,crystals_a=.85,crystals_b=1.,crystals_c=1.,lamp_tall=1.,lamp_low=1.,pavers=1.,ferns=1.)
YOFF=dict(lamp_tall=0,lamp_low=0,pavers=0,ferns=0,crystals_b=-.9,crystals_c=-.9); PARTS=[]; META={}
smooth01=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def swayf(piece,g=None):
    f,r0,R=dict(wisteria_giant=(13.,2.,24.),wisteria_weeping=(13.,2.,24.),wisteria_colossus=(84.,12.,120.),snag=(18.,2.,26.),fir=(20.,3.5,34.),oak=(12.,2.,30.))[piece]
    if piece=='fir': return lambda P:.10*smooth01((P[:,1]-6)/66)+.22*smooth01((np.hypot(P[:,0],P[:,2])-2.)/16)
    return lambda P:.34*smooth01((np.hypot(P[:,0],P[:,2])-r0+.55*np.maximum(P[:,1]-f,0))/R)*(P[:,1]>f*.7)
def sky(P,N,mesh,r,k=20):
    R=RayMeshIntersector(mesh); rng=np.random.default_rng(2); v=nz(np.repeat(N,k,0)*1.03+nz(rng.normal(size=(len(P)*k,3)))); O=np.repeat(P+N*r*.015,k,0); t=np.ones(len(O)); loc,ri,_=R.intersects_location(O,v,multiple_hits=False); t[ri]=np.clip(np.linalg.norm(loc-O[ri],axis=1)/r,0,1)**.7; return t.reshape(-1,k).mean(1)
def emit(piece,lod,atlas,gs,**k):
    """gs: list of dict(position,normal,uv,color(4),idx) in his units -> one part in game metres"""
    if not gs: return
    P=np.concatenate([g['position'] for g in gs]).astype(float); N=nz(np.concatenate([g['normal'] for g in gs]).astype(float)); U=np.concatenate([g['uv'] for g in gs]).astype(float); C=np.concatenate([g['color'] for g in gs]).astype(float); I=[];o=0
    for g in gs: I.append(g['idx']+o); o+=len(g['position'])
    I=np.concatenate(I); s=SCALE[piece]; P=(P*s+[0,YOFF.get(piece,-.5),0])/2.04
    if piece=='pavers': P[:,2]*=4.0/np.ptp(P[:,2])   # exactly 4 m, so lengths meet
    if k.get('side')!=2:    # outside faces out
        f=fnorm(P,I); v=(f*(N[I[:,0]]+N[I[:,1]]+N[I[:,2]])).sum(1)
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        e=np.concatenate([I[:,:2],I[:,1:]]); _,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(P),)*2),directed=False); l=l[I[:,0]]; w=np.bincount(l,v,minlength=l.max()+1)[l]<0; I[w]=I[w][:,::-1]; bad=((v<0)&~w)|((v>0)&w); print(piece,lod,atlas,'turned',int(w.sum()),'folds left',int(bad.sum()),'of',len(I)) if bad.sum()>.03*len(I) else 0
    U=np.stack([U[:,0],U[:,1]*VS[atlas]],1); assert U.min()>-1e-3 and U.max()<1.001,(piece,lod,atlas,U.min(0),U.max(0)); U=U.clip(0,1)
    ok=np.linalg.norm(fnorm(P,I),axis=1)>1e-9; I=I[ok]
    PARTS.append(dict(name=f'{piece}_{atlas}_{lod}',piece=piece,atlas=atlas,lod=lod,P=P,N=N,U=U,C=C,I=I,**k))
def col(n,rgb=1.,a=0.): c=np.ones((n,4)); c[:,:3]=np.asarray(rgb).reshape(-1,1) if np.ndim(rgb)==1 and len(rgb)==n else rgb; c[:,3]=a; return c
def solids(piece,lod,O,A,crownmesh=None,r=6.):
    ents=O[piece][lod]; bark=[];prop=[]; sw=swayf(piece) if piece in('wisteria_giant','wisteria_weeping','wisteria_colossus','snag','fir','oak') else (lambda P:np.zeros(len(P))); home=bark if A is A1 else prop
    for e in ents:
        if e['kind']=='item':
            g=dict(A.it[e['n']]['g']); 
            if 'G' in e: g['position'],g['normal'],g['idx']=e['G']['position'],e['G']['normal'],e['G']['idx']
            if 'F' in e: F=e['F']; g['position']=g['position']@F[:3,:3].T+F[:3,3]; g['normal']=nz(g['normal']@np.linalg.inv(F[:3,:3]))
            home.append(dict(position=g['position'],normal=g['normal'],uv=g['uv'],idx=g['idx'],color=col(len(g['position']),1.,sw(g['position'].astype(float)))))
        elif e['kind']=='mesh':
            g=e['g']; q=np.ones(len(g['position'])) if crownmesh is None else .42+.62*sky(g['position'].astype(float),g['normal'].astype(float),crownmesh,r); home.append(dict(position=g['position'],normal=g['normal'],uv=g['uv'],idx=g['idx'],color=col(len(q),q.clip(0,1),sw(g['position'].astype(float)))))
            if piece=='wisteria_colossus': y=g['position'][:,1]; m=np.clip((14-y)/14,0,1)[:,None]*(.55+.45*np.sin(y*.9+g['position'][:,0]*.35)[:,None]**2); home[-1]['color'][:,:3]*=1-m*(1-np.array([.72,.98,.42]))
        elif e['kind']=='plain':
            g=e['g']; tone={'vine':.9,'gold':1.,'rune':1.,'bud':1.,'flesh':1.,'glowW':1.}[e['mat']]; c=col(len(g['position']),1.,sw(g['position'].astype(float)))
            if e['mat'] in('vine','gold','flesh'): c[:,:3]=(g['color'][:,:3]*tone).clip(0,1)
            bark.append(dict(position=g['position'],normal=g['normal'],uv=patch_uv(e['k'],len(g['position'])),idx=g['idx'],color=c))
        elif e['kind']=='cry':
            cs=[crystal_uv(c,CR[k%3],W) for k,c in enumerate(e['c'])]; j=join(cs); m=trimesh.Trimesh(np.concatenate([j['position'],[[-99,-.6,-99],[99,-.6,-99],[99,-.6,99],[-99,-.6,99]]]),np.concatenate([j['idx'],np.array([[0,1,2],[0,2,3]])+len(j['position'])]),process=False); q=sky(j['position'].astype(float),j['normal'].astype(float),m,.35*np.ptp(j['position'],0).max()); t=(j['color']/np.array(CV)); prop.append(dict(position=j['position'],normal=j['normal'],uv=j['uv'],idx=j['idx'],color=np.column_stack([(t*(.42+.62*q[:,None])*.92).clip(0,1),np.zeros(len(q))])))
    emit(piece,lod,'bark',bark); emit(piece,lod,'prop',prop); return bark
def clusters(i,K):
    p,d,ao=anchors(i); rng=np.random.default_rng(4); from scipy.cluster.vq import kmeans2; c,l=kmeans2(p*[1,1.25,1],K,seed=5,minit='++'); o=[(p[l==k].mean(0),d[l==k].mean(),ao[l==k].mean(),p[l==k].std(0)) for k in range(K) if (l==k).any()]; return o
def lod2crown(i,K,hang,sz):
    B=Bin(); o=clusters(i,K); allp=np.array([x[0] for x in o]); C0=allp.mean(0)-UP*np.ptp(allp[:,1])*.3; CR_=np.ptp(allp,axis=0)/2+3; rng=np.random.default_rng(9)
    for n,(c,d,ao,sd) in enumerate(o):
        s=(d*.95+np.hypot(sd[0],sd[2])*1.2)*sz; O=nz((c-C0)/CR_); t=np.array([.98,.92,1.10])*(.16+ao*.86)*rng.uniform(.8,1.14); a=rng.random()*6.28
        for k in range(3):
            ax=nz(pol(a+k*2.1,.9,[.55,.2,-.12][k])+O*.45); w=nz(np.cross(ax,nz(UP+rng.normal(size=3)*.45))); B.card(c-ax*s*.55,ax*s*1.75,w*s*1.75,UP*s*.0,[3,4,5][(n+k)%3],t*rng.uniform(.9,1.1),ax,1)
        L=hang*(.75+.5*rng.random())*s; b=rng.random()*6.28; B.card(c-UP*s*.05,-UP*L,pol(b,s*1.6),UP*0,[8,6,7][n%3],t*.95,pol(b+1.57,1.),1)
    return B
def leafcards(name,gid,piece,lod,scale=1.,uvbox=(0,0)):
    """his own sprays for fir and oak, light rolling over the whole crown"""
    g=his(name,[gid])[0][1]; P=g['position'].astype(float); U=g['uv']; I=g['idx']; C=g['color'][:,:3].astype(float); lo,hi=np.percentile(P,[1,99],axis=0); ax=np.array([P[:,0].mean(),0,P[:,2].mean()])
    if piece=='fir': rad=P-ax; rad[:,1]=0; N=nz(nz(rad)*.8+UP*.45+nz(g['normal'])*.30*np.sign((nz(g['normal'])*(rad+UP*2)).sum(1,keepdims=True)))
    else: c=(lo+hi)/2; c[1]=lo[1]+(hi[1]-lo[1])*.3; N=nz(nz((P-c)/((hi-lo)/2))*.9+UP*.4)
    sk=sky(P,N,trimesh.Trimesh(P,I,process=False),7. if piece=='fir' else 9.,24); C=C*np.array([1.05,1.,.90])/KG*((.32+.36*sk) if piece=='fir' else (.38+.38*sk))[:,None]; uv=np.stack([(uvbox[0]+U[:,0]*1024)/2048,(uvbox[1]+(1-U[:,1])*1024)/2048],1)
    cn=g.get('uv'); tip=np.clip(np.linalg.norm((P-ax)[:,[0,2]],axis=1)/18,0,1); return dict(position=P,normal=N,uv=uv,idx=I,color=np.column_stack([C.clip(0,1),np.clip(swayf(piece)(P)+.35*tip,0,1)]))
if __name__=='__main__':
    t0=time.time()
    for piece,i,name in [('wisteria_giant',1,'blight_giant'),('wisteria_weeping',2,'blight_weeping'),('wisteria_colossus',0,'blight_colossus')]:
        occ=None; big=i==0; aoR=None
        for lod in (0,1,2):
            B=crown(i,lod) if lod<2 else lod2crown(i,{1:34,2:40,0:104}[i],{1:.75,2:1.35,0:1.3}[i],{1:.98,2:.84,0:.97}[i])
            if lod==0:  # his loose sprigs of leaves along the boughs
                rng=np.random.default_rng(77+i); H=202 if big else 39; st=4 if big else 1; n=0
                for c,r,l in recover(i):
                    if c[-1][1]<.25*H or r[0]<.1*st or r[0]>1.2*st or l<3*st: continue
                    for _ in range(1):
                        k=rng.integers(1,len(c)); p=c[k]; a=rng.random()*6.28; s=(1.4+1.3*rng.random())*st; ax=nz(pol(a,1.,.25+rng.random()*.5)); B.card(p,ax*s,pol(a+1.57,s*.95),UP*.12*s,2 if rng.random()<.7 else 5,np.array([.80,.86,.86]),ax,2); n+=1
            a,I,sk=finish(B,1,swayf(piece),lod=lod); a['idx']=I; emit(piece,lod,'bloom',[a],side=2,cut=.3)
            if lod==0: cm=trimesh.Trimesh(np.concatenate([a['position']]),I,process=False)
            solids(piece,lod,O1,A1,cm if lod<2 else None,60. if big else 12.)
        print(piece,round(time.time()-t0,1),flush=True)
    s=[]
    B=Bin(); g=[x for x in his('blight_snag') if x[0]==16][0][1]; cs=compsplit(g); 
    for lod in (0,1,2): solids('snag',lod,O1,A1)
    rng=np.random.default_rng(3)
    for c in cs[::2][:26]: p=c['position'].astype(float); k=p[:2].mean(0); e=p[-2:].mean(0); w=p[1]-p[0]; B.card(k,(e-k)*1.15,nz(w)*np.linalg.norm(e-k)*1.0,UP*0,2 if rng.random()<.5 else 5,np.array([.8,.78,.95]),nz(e-k),1)
    a,I,_=finish(B,1,swayf('snag')); a['idx']=I; emit('snag',0,'bloom',[a],side=2,cut=.3)
    for piece,name,g0,g1,ub in [('fir','giant_redwood_far',86,47,(0,0)),('oak','giant_oak_far',94,51,(1024,0))]:
        for lod,gid in enumerate((g0,g1)):
            a=leafcards(name,gid,piece,lod,uvbox=ub); emit(piece,lod,'leaf',[a],side=2,cut=.3); cm=trimesh.Trimesh(a['position'],a['idx'],process=False) if lod==0 else cm; solids(piece,lod,O1,A1,cm,9.)
        # far
        a0=leafcards(name,g1,piece,1,uvbox=ub); P=a0['position']; B=Bin(); rng=np.random.default_rng(12); C0=a0['color'][:,:3]
        def fan(p,ax,w,tile,t,D,steps=1):
            k=B.n; x0,y0=ub[0]+(tile%2)*512,ub[1]+(tile//2)*512
            for f in (0,1):
                for q in (-1,1): B.p.append(p+ax*f+np.asarray(w)*q*.5); B.u.append(((x0+256+q*246)/2048,(y0+(1-f)*504+4)/2048)); B.c.append(t*(.7+.5*f)*CW.KB); B.t.append(f); B.D.append(D)
            B.i+=[(k,k+1,k+2),(k+1,k+3,k+2)]; B.n+=4
        if piece=='fir':
            from scipy.cluster.vq import kmeans2; cards=P; c,l=kmeans2(cards*[1,1.7,1],100,seed=3,minit='++'); trunkx=lambda y:P[np.abs(P[:,1]-y)<6].mean(0)*[1,0,1]
            for k in range(100):
                q=cards[l==k]
                if len(q)<3: continue
                m=q.mean(0); ax0=trunkx(m[1]); r=m-ax0; r[1]=0; R=np.linalg.norm(r)+1e-6; o=r/R; far=((q-ax0)@o).max(); near=0.; L=max(far-near,4.); dy=np.polyfit((q-ax0)@o,q[:,1],1)[0] if np.ptp((q-ax0)@o)>2 else -.2; dy=np.clip(dy,-.6,.25); st=ax0+o*near+UP*(m[1]-dy*(R-near)); t=np.percentile(C0[l==k],58,axis=0); w=nz(np.cross(o,UP)+UP*rng.normal()*.35); fan(st,(o+UP*dy)*L*1.06,w*L*1.25,k%4,t,nz(o+UP*.4))
            top=P[P[:,1].argmax()]; 
            for k in range(3): fan(top-UP*9.5,UP*10,pol(k*1.05,5.2),k,np.percentile(C0,60,axis=0),UP)
        else:
            from scipy.cluster.vq import kmeans2; cards=P.reshape(-1,3); c,l=kmeans2(cards,32,seed=3,minit='++'); mid=P.mean(0)-UP*5
            for k in range(32):
                q=cards[l==k]; 
                if len(q)<4: continue
                s=np.percentile(np.linalg.norm(q-c[k],axis=1),88)*1.04; t=np.percentile(C0[l==k],60,axis=0); D=nz(c[k]-mid); a_=rng.random()*6.28
                for z in range(3):
                    if z<3: o=nz(pol(a_+z*2.1,1.,[.7,.1,-.2][z])+D*.5); w0=nz(np.cross(o,UP)); an=rng.uniform(.5,1.2)*(1 if z%2 else -1); w=w0*np.cos(an)+np.cross(o,w0)*np.sin(an)
                    else: o=nz(np.cross(D,[.3,.2,.9])); w=np.cross(D,o)
                    fan(c[k]-o*s*(.85 if z<3 else 1.),o*s*2.,w*s*2.,(k+z)%4,t*rng.uniform(.85,1.15),D)
        a,I,_=finish(B,1,swayf(piece)); a['idx']=I
        if piece=='fir': a['normal']=nz(nz(a['position']*[1,0,1])*.8+UP*.5)
        emit(piece,2,'leaf',[a],side=2,cut=.3); solids(piece,2,O1,A1)
        print(piece,round(time.time()-t0,1),flush=True)
    for piece in ['crystals_a','crystals_b','crystals_c','mushroom_a','mushroom_cluster','lamp_tall','lamp_low','pavers']:
        for lod in (0,1):
            solids(piece,lod,O2,A2)
    # the lamps' and pavers' shade on each corner
    # ferns: sedge, one hazel, fallen petals
    sd=geo(0); hz=geo(1); sd['uv']=sd['uv'].clip(0,1); hz['uv']=hz['uv'].clip(0,1); pe=geo(2); rng=np.random.default_rng(21); inv=lambda n:next(m for m in M if m['name']==n)
    for lod in (0,1):
        gs=[]
        for k in range([6,3][lod]):
            a=6.283*k/6+rng.random()*.6; r=[.15,.95][k%2]*(1 if k else 0)*1.05; s=rng.uniform(.95,1.35); y=rng.random()*6.28; P=sd['position'].astype(float); I=sd['idx']; 
            if lod: I=I[(I[:,0]//6)%2==0]; I=I[(np.arange(len(I))%3)!=2]
            q=np.stack([P[:,0]*np.cos(y)+P[:,2]*np.sin(y),P[:,1]*s*rng.uniform(.8,1.1),-P[:,0]*np.sin(y)+P[:,2]*np.cos(y)],1)*[s,1,s]; 
            if lod: q[:,[0,2]]*=1.1
            u,iv=np.unique(I,return_inverse=True); tint=np.array([[.42,.36,.11],[.13,.18,.036],[.175,.255,.078]][k%3])*1.5*rng.uniform(.85,1.2); c=np.column_stack([(sd['color'][:,:3]*tint).clip(0,1),np.clip(P[:,1]/.95,0,1)]); h=q[:,1]; q+=[r*np.sin(a),0,r*np.cos(a)]
            uv=np.stack([(BL[0]+sd['uv'][:,0]*(BL[2]-BL[0]))/2048,(BL[3]-sd['uv'][:,1]*(BL[3]-BL[1]))/2048],1); N=nz(sd['normal']*.35*np.sign(sd['normal'][:,1:2]+1e-6)+UP+nz((q-[0,-.5,0]))*.3); gs.append(dict(position=q[u],normal=N[u],uv=uv[u],idx=iv.reshape(-1,3),color=c[u]))
        for k in range([2,1][lod]):
            a=2.1+k*3.; P=hz['position'].astype(float); I=hz['idx']; I=I if lod==0 else I[(np.arange(len(I))//4)%2==0]; s=[.95,.78][k]; y=rng.random()*6.28; q=np.stack([P[:,0]*np.cos(y)+P[:,2]*np.sin(y),P[:,1]*1.05,-P[:,0]*np.sin(y)+P[:,2]*np.cos(y)],1)*s; u,iv=np.unique(I,return_inverse=True); c=np.column_stack([(hz['color'][:,:3]*np.array([.66,.71,.33])*1.2/KG).clip(0,1),.8*np.clip(P[:,1],0,1)]); q+=[.55*np.sin(a),0,.55*np.cos(a)]
            uv=np.stack([(HZ[0]+hz['uv'][:,0]*HZ[2])/2048,(HZ[1]+(1-hz['uv'][:,1])*HZ[3])/2048],1); N=nz(UP*.8+nz(q-[0,.2,0])*.8); gs.append(dict(position=q[u],normal=N[u],uv=uv[u],idx=iv.reshape(-1,3),color=c[u]))
        if lod==0:
            pm=inv('Dried petals'); ic=arr(pm['icol']).reshape(-1,3); pl=simp({**pe,'color':np.ones((len(pe['position']),3),np.float32)},10)
            for k in range(14):
                a=rng.random()*6.28; r=1.3*rng.random()**.5; s=rng.uniform(.045,.08); q=pl['position'].astype(float)*s; y=rng.random()*6.28; q=np.stack([q[:,0]*np.cos(y)+q[:,2]*np.sin(y),q[:,1]*.6+.045,-q[:,0]*np.sin(y)+q[:,2]*np.cos(y)],1)+[r*np.sin(a),0,r*np.cos(a)]; n=len(q); gs.append(dict(position=q,normal=np.tile(UP,(n,1)),uv=np.tile([(PT[0]+PT[2])/2/2048,(PT[1]+PT[3])/2/2048],(n,1)),idx=pl['idx'],color=np.column_stack([np.tile(ic[k*7%len(ic)].clip(0,1),(n,1)),np.zeros(n)])))
        emit('ferns',lod,'leaf',gs,side=2,cut=.3)
    pickle.dump(PARTS,open(W_+'parts.pkl','wb'))
    tot={}
    for p in PARTS: tot.setdefault(p['piece'],{}).setdefault(p['lod'],[]).append((p['atlas'],len(p['I']),len(p['P'])))
    for k,v in tot.items(): print(k,{l:(sum(x[1] for x in q),q) for l,q in v.items()})
    print('verts',sum(len(p['P']) for p in PARTS),'tris',sum(len(p['I']) for p in PARTS),'MB raw',(sum(len(p['P']) for p in PARTS)*18+sum(len(p['I']) for p in PARTS)*6)/1e6,round(time.time()-t0,1))
