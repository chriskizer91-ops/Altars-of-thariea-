"""parts of the file with their soft light. -> work/parts.pkl"""
from scene import *
import uv as U, scene
D={}
def load():
    for a in U.ATL:
        if a!='walls': D.update(pickle.load(open('work/uv_%s.pkl'%a,'rb')))
    scene._E.update(D)
def flat(n,A=np.eye(4),own=None):
    """one element as buffers: pos nor uv ratio idx"""
    e=D[n]; P=[];N=[];Q=[];R=[];F=[];o=0; det0=np.linalg.det(A[:3,:3])
    for c in e.cl:
        if c.get('uvv',1) is None or c.get('own')!=own: continue
        for mi,(m,r,g) in enumerate(c['m']):
            k=c['keep'][mi][c['fu']]; f=c['lf'][k]
            if not len(f): continue
            u,inv=np.unique(f,return_inverse=True); f=inv.reshape(-1,3); M4=np.vstack([m,[0,0,0,1]]); M4=A@M4; L=M4[:3,:3]; p=c['lv'][u]@L.T+M4[:3,3]; n_=c['ln'][u]@np.linalg.inv(L); n_/=np.linalg.norm(n_,axis=1,keepdims=True)+1e-12
            if np.linalg.det(L)<0: f=f[:,::-1]
            P.append(p);N.append(n_);Q.append(c['uv'][u]);R.append(np.broadcast_to(np.clip(r,.4,2.2),(len(u),3)) if 'tint' not in c else c['tint'][u]*np.array(STONEAL)/U.STK);F.append(f+o); o+=len(u)
    return dict(pos=np.concatenate(P),nor=np.concatenate(N),uv=np.concatenate(Q),rat=np.concatenate(R),idx=np.concatenate(F))
def join(L):
    o=0;r={k:[] for k in('pos','nor','uv','rat','idx')}
    for x in L:
        for k in r: r[k].append(x[k]+(o if k=='idx' else 0))
        o+=len(x['pos'])
    return {k:np.concatenate(v) for k,v in r.items()}
STONEAL=[.812,.794,.767]
WARM=np.array([1.,.70,.40]);CY=np.array([.35,.85,1.]);VI=np.array([.62,.42,1.])
def lights(k):
    """[(position, colour*power, reach, radius)]"""
    y=2.4+6*(k-1); L=[]
    for A in pinst('lamp',k): L.append((A[:3,3]+[0,2.16,0],WARM*.62,1.5,.22))
    for A in pinst('votive',k): s=np.linalg.norm(A[:3,0]); L.append((A[:3,3],WARM*(.55 if s>.6 else .34),1.7 if s>.6 else 1.1,.2*s+.04))
    for A in pinst('rack',k):
        for x in(-.75,0,.75): L.append(((A@[x,1.42,0,1])[:3],np.array([1,.72,.40])*.26,.95,.16))
    if k<8:
        for v in(0,1):
            for A in pinst_window(k,v):
                for h in(1.1,2.5): L.append(((A@[0,h,.55,1])[:3],(VI*.40 if v else np.array([1,.70,.30])*.42),1.6,.45))
        for A in pinst('censer',k): L.append((A[:3,3]+[0,-1.15,0],CY*.30,1.3,.25))
    ex={1:[((0,5.0,-1.35),np.array([1,.88,.66])*.8,1.7,.25),((-.55,4.8,-1.1),CY*.35,1.2,.2),((.55,4.8,-1.1),CY*.35,1.2,.2)],
        2:[((0,11.4,0),np.array([1,.8,.55])*.22,1.3,.3)],4:[((-.6,21.9,-1.1),WARM*.4,1.,.16),((1.8,21.9,-.2),WARM*.4,1.,.16)],5:[((x,29.6,z),CY*.30,1.6,.4) for x,z in((-5.2,3.6),(5.2,3.6),(-2,5.4),(2,5.4))],
        6:[((1.8,33.8,-1.2),WARM*.6,1.4,.2),((-3.2,36,-2.6),CY*.16,.9,.15),((-.6,36,1.3),CY*.16,.9,.15),((-3.2,36,1.3),CY*.16,.9,.15),((-.6,36,-2.6),CY*.16,.9,.15)],7:[((0,41.2,-.35),np.array([.55,.95,1.])*.55,2.0,.7)],
        8:[((0,49.1,-.2),CY*.45,1.6,.3),((-2.6,49.5,-1),np.array([.6,.6,1])*.35,1.6,.5),((2.6,49.5,-1),np.array([.6,.6,1])*.35,1.6,.5),((0,47.6,1.8),np.array([1,.78,.5])*.30,2.0,.4)]}
    return L+[(np.array(p,float),c,r,s) for p,c,r,s in ex.get(k,[])]
AMB_UP,AMB_DN=np.array([.49,.45,.57]),np.array([.34,.28,.38]); AMB_UP8,AMB_DN8=np.array([.56,.56,.68]),np.array([.34,.28,.38])
def occluders(k,skip=()):
    P=[]
    for j in(k-1,k,k+1):
        if not 1<=j<=8: continue
        for p,e,m in items(j):
            if p in skip or (j!=k and (p.startswith('room') or not(e in('shell','rose','slab','slab8','ring1','door') or e.startswith('wall')))): continue
            if e in('window','winviolet') : continue
            el=E(e); kp=[c.get('keep') for c in el.cl]; 
            for c in el.cl: c['keep']=None
            W,I=el.world()
            for c,x in zip(el.cl,kp): c['keep']=x
            em=np.array([max((np.array(M[el.sp.mat[c['k'][0]]].get('emissionFactor') or M[el.sp.mat[c['k'][0]]]['emissive'])*M[el.sp.mat[c['k'][0]]]['ei']))>.5 for c in el.cl]); W=W[~em[I[:,0]]]
            for A in m: Q=W@A[:3,:3].T+A[:3,3]; P.append(Q if np.linalg.det(A[:3,:3])>0 else Q[:,::-1])
    return Tracer(np.concatenate(P))
def shine(pos,nor,idx,k,tr,L=None,ns=10,nh=5,seed=0,reach=2.6):
    """light arriving at every vertex: averaged over spots on the faces round it"""
    rng=np.random.default_rng(seed); nv=len(pos); cor=idx.reshape(-1); od=np.argsort(cor,kind='stable'); st=np.searchsorted(cor[od],np.arange(nv+1)); cnt=np.maximum(st[1:]-st[:-1],1)
    pick_=(rng.random((nv,ns))*cnt[:,None]).astype(int); c=od[np.minimum(st[:-1,None]+pick_,len(od)-1)]; f=c//3; o=c%3; T=pos[idx[f]]; w=rng.random((nv,ns,3)); w/=w.sum(2,keepdims=True); w*=rng.random((nv,ns,1))**.8*.72; b=w.copy(); i,j=np.indices((nv,ns)); b[i,j,o]+=1-w.sum(2)
    S=(T*b[...,None]).sum(2); g=np.cross(T[:,:,1]-T[:,:,0],T[:,:,2]-T[:,:,0]); g/=np.linalg.norm(g,axis=2,keepdims=True)+1e-15; S=S+g*.004; NN=np.repeat(nor[:,None],ns,1); 
    out=np.zeros((nv,3)); tot=np.zeros(nv); up,dn=(AMB_UP8,AMB_DN8) if k==8 else (AMB_UP,AMB_DN)
    from bake import hemi
    CH=60000
    for a in range(0,nv,CH):
        s=S[a:a+CH].reshape(-1,3); n=NN[a:a+CH].reshape(-1,3); gg=g[a:a+CH].reshape(-1,3); m=len(S[a:a+CH])
        d=hemi(n,nh,rng).reshape(-1,3); fl=(d*np.repeat(gg,nh,0)).sum(1)<0.02; d[fl]=d[fl]-2*(d[fl]*np.repeat(gg,nh,0)[fl]).sum(1,keepdims=True)*np.repeat(gg,nh,0)[fl]
        t,z,_=tr.hit(np.repeat(s,nh,0),d); P=tr.P[np.maximum(t,0)]; gn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); back=(t>=0)&((gn*d).sum(1)>0)&(z<.5)
        buried=back.reshape(-1,nh).mean(1)>.5
        oc=np.where(t>=0,np.clip(1-z/reach,0,1)**1.3,0).reshape(-1,nh); dy=d[:,1].reshape(-1,nh)*.5+.5; sky=(dy[...,None]*up+(1-dy[...,None])*dn)*(1-.80*oc[...,None]); E_=sky.mean(1)
        for p,cl,r,rad in(L or []):
            q=p+rng.normal(size=s.shape)*rad*.5; v=q-s; l=np.linalg.norm(v,axis=1); v/=l[:,None]; cs=(v*n).sum(1); I=cl.max()/(1+(l/r)**2.2)*1.9; kk=np.where((cs>0)&(I*cs>.006)&(~buried)&((v*gg).sum(1)>0))[0]
            if not len(kk): continue
            h=tr.occ(s[kk],v[kk],np.maximum(l[kk]-.34,.001)); kk=kk[~h]; E_[kk]+=(I[kk]*(cs[kk]*.85+.15*np.minimum(1,cs[kk]*4)))[:,None]*cl/cl.max()
        W_=(~buried).astype(float)+1e-4; out[a:a+CH]=(E_*W_[:,None]).reshape(m,ns,3).sum(1)/W_.reshape(m,ns).sum(1)[:,None]; tot[a:a+CH]=W_.reshape(m,ns).sum(1)
    bad=tot<.5
    if bad.any() and (~bad).any():
        from scipy.spatial import cKDTree
        _,j=cKDTree(pos[~bad]).query(pos[bad],k=3); out[bad]=out[~bad][j].mean(1)
    # smooth a little between twins at one place with like normals
    key=np.c_[np.round(pos/.004).astype(int),np.round(nor*2).astype(int)]; _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); s=np.stack([np.bincount(inv,out[:,i]) for i in range(3)],1)/np.bincount(inv)[:,None]; return s[inv]
UNIQ={'shell2':('shell',None),'prop_ring_1':0,'prop_door_1':0}
def main():
    load(); t0=time.time(); parts={}; order=[]
    base={'shell':flat('shell'),'rose':flat('rose'),'slab':flat('slab')} # drawn on floor 2; other floors borrow it
    for k in range(1,9):
        L=lights(k); tr=occluders(k); its=items(k); g={}
        for p,e,m in its:
            g.setdefault(p,[]).append((e,m))
            if e in('wall0','wall1'): g.setdefault('prop_wallstone_%d'%k,[]).append((e,m))
        for p,lst in g.items():
            e0=lst[0][0]; ws='wallstone' in p; own='walls' if ws else None; atl='walls' if ws else [a for a in U.ATL if e0 in U.ATL[a]][0]
            if p.startswith(('shell','room','prop_wallstone','prop_gate','prop_slab','prop_rose','prop_ring','prop_door','prop_outer')):
                if p.startswith('shell') and k<8: b=dict(base['shell']); sh=np.array([0,6*(k-2),0.]); ref=None if k==2 else 'shell2'; dy=6*(k-2)
                elif p.startswith('prop_rose') and k!=2: b=dict(base['rose']); ref='prop_rose_2'; dy=6*(k-2)
                elif p.startswith('prop_slab') and k<8: b=dict(base['slab']); ref=None if k==2 else 'prop_slab_2'; dy=6*(k-2)
                elif ws:
                    src={1:1,2:2,4:2,6:2,3:3,5:3,7:3}[k]; key='wall%d%s'%(src,ws)
                    if key not in base: base[key]=join([flat(e,A,own) for e,m in lst for A in m])
                    b=dict(base[key]); dy=6*(k-src); ref=None if k==src else ('prop_wallstone_%d' if ws else 'prop_wall_%d')%src
                else: b=join([flat(e,A) for e,m in lst for A in m]); dy=0; ref=None
                L_=shine(b['pos']+[0,dy,0],b['nor'],b['idx'],k,tr,L,seed=k)
                if ws: # the hidden strip in the thickness of the floor takes a dim share of the row above it
                    yy=b['pos'][:,1]+dy-(2.4+6*(k-1)); lo=np.where(yy<.05)[0]; up_=np.where(yy>.05)[0]; from scipy.spatial import cKDTree; _,j=cKDTree(b['pos'][up_]*[1,3,1]).query((b['pos'][lo]+[0,.55-0,0])*[1,3,1]); L_[lo]=L_[up_[j]]*.45
                if p.startswith('shell') and k<8: # the fronts of the steps catch the light, as in his page
                    q_=b['pos'];rr=np.hypot(q_[:,0],q_[:,2]); dh=np.stack([-q_[:,2],0*rr,q_[:,0]],1)/np.maximum(rr,1e-6)[:,None]; w_=(rr>5.4)&(rr<7.75)&(np.abs(b['nor'][:,1])<.3)&((b['nor']*dh).sum(1)>.8)&(q_[:,1]<14.41); L_[w_]=L_[w_]*1.6+.10
                parts[p]=dict(b,light=L_,ref=ref,dy=dy,atlas=atl,k=k)
            else:
                b=flat(e0); I=np.array(lst[0][1]); q=dict(b,inst=I,atlas=atl,k=k,el=e0)
                # each copy's own share of the room's light, looked up at spots round it
                own=occluders(k,skip=(p,)); r=np.random.default_rng(5); c=b['pos'].mean(0); ii=r.integers(0,len(b['pos']),160); q0=b['pos'][ii]; nn=b['nor'][ii]; icol=[]
                for A in I:
                    ps=q0@A[:3,:3].T+A[:3,3]; n_=nn@np.linalg.inv(A[:3,:3]); n_/=np.linalg.norm(n_,axis=1,keepdims=True); LL=[x for x in L if np.linalg.norm(x[0]-ps.mean(0))>.55*np.ptp(ps,axis=0).max()] if e0 in('lamp','votive','rack','censer','window','winviolet') else L
                    tri=np.arange(480).reshape(-1,3); pp=np.repeat(ps,3,0); 
                    pp=pp+r.normal(size=pp.shape)*.01; v=shine(pp,np.repeat(n_,3,0),tri,k,own,LL,ns=3,nh=6); icol.append(v.mean(0))
                q['icol']=np.array(icol); parts[p]=q
            order.append(p)
        print(k,round(time.time()-t0,1),len(L),flush=True)
    # props' own shading: their contact with themselves and their own lamps
    for p,q in parts.items():
        if 'inst' not in q: continue
        same=[x for x in parts if parts[x].get('el')==q['el'] and parts[x] is not q and 'light' in parts[x]]
        if same: q['light']=parts[same[0]]['light']; q['ref']=same[0] if not parts[same[0]].get('ref') else parts[same[0]]['ref']; continue
        e=E(q['el']); kp=[c.get('keep') for c in e.cl]
        for c in e.cl: c['keep']=None
        W,I=e.world()
        for c,x in zip(e.cl,kp): c['keep']=x
        em=np.array([max((np.array(M[e.sp.mat[c['k'][0]]].get('emissionFactor') or M[e.sp.mat[c['k'][0]]]['emissive'])*M[e.sp.mat[c['k'][0]]]['ei']))>.5 for c in e.cl]); tr=Tracer(W[~em[I[:,0]]]); LL={'lamp':[(np.array([0,2.16,0]),WARM*.75,.8,.18)],'votive':[(np.zeros(3),WARM*.7,.7,.15)],'rack':[(np.array([x,1.5,0]),np.array([1,.72,.4])*.42,.6,.14) for x in(-.9,-.3,.3,.9)]}.get(q['el'],[])
        s=shine(q['pos'],q['nor'],q['idx'],2,tr,LL,ns=10,nh=6,reach=1.1); m=np.array([.43,.38,.46]); q['light']=s/m; q['ref']=None
    pickle.dump(parts,open('work/parts.pkl','wb'),4); print('parts',len(parts),round(time.time()-t0,1))
if __name__=='__main__': main()
