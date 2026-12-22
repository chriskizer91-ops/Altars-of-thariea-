"""visible faces of every class -> split normals -> one atlas per group. -> work/uv_<atlas>.pkl"""
from scene import *
import xatlas
ATL={'rose':['rose'],'shell':['shell','wall0','wall1','wall2','door','window','winviolet','outer','spirelet'],'props':['rack','chair','garden','book','tinct','lamp','censer','votive','harp','kettle','sprayA','sprayB'],'roomsa':['room1','room2','room3','room4'],'walls':['wall0','wall1'],'stone':['slab','slab8','ring1'],'roomsb':['room5','room6','room7','room8']}
SIZE=4096
DENS={'shell':1.,'wall0':1.,'wall1':1.,'wall2':.9,'door':.7,'window':1.,'winviolet':1.,'outer':.25,'spirelet':.4,'rack':1.,'chair':1.1,'garden':.95,'book':1.15,'tinct':1.,'lamp':1.2,'censer':.75,'votive':.9,'harp':.8,'kettle':3.5,'sprayA':.6,'sprayB':.6}
def cornern(v,f,ang=78):
    T=v[f]; g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); ar=np.linalg.norm(g,axis=1)+1e-18; n=g/ar[:,None]
    e=[T[:,(i+1)%3]-T[:,i] for i in range(3)]; e=[x/(np.linalg.norm(x,axis=1,keepdims=True)+1e-15) for x in e]; an=np.stack([np.arccos(np.clip(-(e[i]*e[i-1]).sum(1),-1,1)) for i in range(3)],1)
    inc=[[] for _ in range(len(v))]
    for fi in range(len(f)):
        for c in range(3): inc[f[fi,c]].append((fi,c))
    out=np.zeros((len(f),3,3)); cs=np.cos(np.radians(ang))
    for vi,l in enumerate(inc):
        fs_=np.array([x[0] for x in l]); 
        if not len(fs_): continue
        w=np.array([an[x] for x in l])*np.sqrt(ar[fs_]); N=n[fs_]; D=N@N.T>cs
        R=(D*w)@N; R/=np.linalg.norm(R,axis=1,keepdims=True)+1e-15
        cl=[]
        for (fi,c),r in zip(l,R):
            for q in cl:
                if q@r>.965: out[fi,c]=q; break
            else: cl.append(r); out[fi,c]=r
    return out
def prep(vis):
    for a in ATL:
        for n in ATL[a]:
            e=E(n); W,I=e.world(); v=vis[n]; o=0
            for c in e.cl:
                m=len(c['m']); nf=len(c['f']); k=v[o:o+m*nf].reshape(m,nf); o+=m*nf; c['keep']=k; u=np.where(k.any(0))[0]; c['fu']=u
                if not len(u): c['uvv']=None; continue
                N=cornern(c['v'],c['f'],24 if M[e.sp.mat[c['k'][0]]]['name'] in('ice','amethyst','Violet glass','Star opal','Amethyst heart') else 78)[u].reshape(-1,3); vi=c['f'][u].reshape(-1); key=np.c_[vi,np.round(N*60).astype(int)]; _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); c['sv']=vi[ix]; c['sn']=N[ix]; c['sf']=inv.reshape(-1,3)
STP=2.04*.235; STK=.3
def stone(a):
    """plain slabs: one tiling picture of his basalt, laid from above (or from the side)"""
    import json
    for n in ATL[a]:
        e=E(n)
        for c in e.cl:
            if c.get('uvv',1) is None: continue
            f=c['sf']; v=c['v'][c['sv']]; g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); ax=np.abs(g).argmax(1); lv=v[f].reshape(-1,3); q=lv*STP; ax3=np.repeat(ax,3); u=np.where(ax3==1,q[:,0],np.where(ax3==0,q[:,2],q[:,0])); w=np.where(ax3==1,q[:,2],q[:,1]); w=w-np.floor(w.min()); 
            # tint: his colour of each slab, looked up straight on it
            P=e.sp.P[c['k']]; t=Tracer(P); n_=c['sn'][f].reshape(-1,3); fg=np.repeat(g/np.linalg.norm(g,axis=1,keepdims=True),3,0); ctr=np.repeat(v[f].mean(1),3,0); o=lv*.93+ctr*.07+fg*.05; h,_,b=t.hit(o,-fg); h=np.maximum(h,0); vc=(e.sp.C[c['k']][h]*b[:,:,None]).sum(1); 
            key=np.c_[np.round(lv/1e-4),np.round(n_*50),np.round(vc*200),np.round(np.stack([u,w],1)*1e4)].astype(int); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
            c['lv']=lv[ix];c['ln']=n_[ix];c['uv']=(np.stack([u,w],1)[ix]+5)/16.;c['tint']=vc[ix];c['lf']=inv.reshape(-1,3); print(n,len(c['lv']),c['uv'].min(0),c['uv'].max(0),vc.mean(0))
    pickle.dump({n:E(n) for n in ATL[a]},open('work/uv_%s.pkl'%a,'wb'),4)
def pieces(c):
    """long thin bent things are cut into short lengths so their pictures pack well: [(vertices, faces, which faces)]"""
    v=c['v'][c['sv']];f=c['sf']; ext=np.ptp(v,axis=0); T=v[f]; ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1).sum()/2; e2=np.sort(ext)[1]
    if ext.max()<.3 or len(f)<24 or e2<.25*ext.max() or ar>.62*ext.max()*e2: return [(np.arange(len(v)),f,np.arange(len(f)))]
    m=T.mean(1); ctr=(v.max(0)+v.min(0))/2; ax=int(ext.argmin()); o=[i for i in range(3) if i!=ax]; s=max(ext.max()/2.02,.1) if ext.max()<1.4 else max(.9,ext.max()/9)
    cell=np.floor((m-v.min(0))/s).astype(int); _,g=np.unique(cell[:,o] if ext[ax]<s else cell,axis=0,return_inverse=True); out=[]; g=g.ravel()
    for j in range(g.max()+1):
        k=np.where(g==j)[0]; u,inv=np.unique(f[k],return_inverse=True); out.append((u,inv.reshape(-1,3),k))
    return out
def wallpanel(c,j):
    c['own']='walls'; c['lv']=c['v'][c['sv']];c['ln']=c['sn'];c['lf']=c['sf']; m=.003; c['uv']=np.stack([m+((c['lv'][:,1]+.31)/6.03)*(1-2*m),.5*j+m+(c['lv'][:,0]+2.53)/5.06*(.5-2*m)],1); c['tpu']=SIZE*.5/5.06*1.33;c['d']=1.
def disc(a):
    e=E('rose'); c=e.cl[0]; R=np.array(ROWS); cu=np.r_[0,np.cumsum(np.hypot(np.diff(R[:,0]),np.diff(R[:,1])))]; q=c['v'][c['sv']]; rr=np.hypot(q[:,0],q[:,2]); k=(np.interp(rr,R[:,0]*np.cos(0),cu)/np.maximum(rr,1e-9))[:,None]; R=cu[-1]+.04; c['lv']=c['v'][c['sv']];c['ln']=c['sn'];c['lf']=c['sf'];q=q*k; c['uv']=np.stack([q[:,0]/R*.5+.5,q[:,2]/R*.5+.5],1);c['tpu']=SIZE/(2*R);c['d']=1.; pickle.dump({'rose':e},open('work/uv_rose.pkl','wb'),4); print('rose',c['tpu'])
def dens(n,e,c):
    d=DENS.get(n,1.); k=c['k']; mn=M[e.sp.mat[k[0]]]['name']; ext=np.ptp(c['v'],axis=0).max(); y=c['v'][:,1].mean()
    if n.startswith('room'):
        d=1. if ext<2 else .8 if ext<3 else .62
        if mn=='': d=1.5
        if mn in('oak','walnut') and .8<ext<3: d=1.15
        if len(k)>200 and any(M[m]['name']=='paper' for m in np.unique(e.sp.mat[k])): d=2.2
        if n=='room6' and mn=='cloth' and ext>2: d=1.25
        if n=='room8' and ext>2: d=.55
    if n=='rose': d=1.
    if n=='shell' and y>13.7: d=.6
    return d
if __name__=='__main__':
    vis=pickle.load(open('work/vis.pkl','rb')); prep(vis)
    for a in (sys.argv[1:] or ATL):
        if a=='stone': stone(a); continue
        if a=='rose': disc(a); continue
        if a=='walls': continue
        for n in ATL[a]:
            for c in E(n).cl:
                if n in('wall0','wall1') and c['proj'] is not None: wallpanel(c,int(n[-1]))
        t=time.time(); L=[(n,ci) for n in ATL[a] for ci,c in enumerate(E(n).cl) if c.get('uvv',1) is not None and not c.get('own')]; ar=0
        for n,ci in L:
            c=E(n).cl[ci]; c['d']=dens(n,E(n),c); T=c['v'][c['sv']][c['sf']]; ar+=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1).sum()/2*c['d']**2
        tpu=np.sqrt(.62*SIZE**2/ar)
        at=xatlas.Atlas()
        Q=np.array([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],'f4')
        for n,ci in L:
            c=E(n).cl[ci]; c['solid']=bool(np.ptp(c['v'],axis=0).max()*min(1,c['d'])<.04 and n!='kettle')
            if c['solid']: at.add_mesh(Q*.02,np.array([[0,1,2],[0,2,3]],'u4'),np.repeat([[0,0,1.]],4,0).astype('f4')); continue
            for q in pieces(c): at.add_mesh((c['v'][c['sv']][q[0]]*c['d']).astype('f4'),q[1].astype('u4'),c['sn'][q[0]].astype('f4'))
        co=xatlas.ChartOptions(); co.normal_deviation_weight=.8; co.normal_seam_weight=.05; co.roundness_weight=.01; co.straightness_weight=3; co.max_cost=6.; co.max_iterations=2
        for tr_ in range(9):
            po=xatlas.PackOptions(); po.padding=8; po.texels_per_unit=float(tpu); po.resolution=0; po.bilinear=True; po.rotate_charts=True; po.create_image=False; po.bruteForce=False
            at.generate(co,po); w,h=at.width,at.height; print(a,len(L),'charts',at.chart_count,'tpu',round(tpu),w,h,round(at.utilization,2),round(time.time()-t,1),flush=True)
            if max(w,h)<=SIZE and max(w,h)>SIZE*.96: break
            tpu*=min(1.25,max(.7,(SIZE*.985/max(w,h)))) if max(w,h)>SIZE else min(1.2,SIZE*.985/max(w,h))
        i=-1
        for n,ci in L:
            i+=1; c=E(n).cl[ci]; vm,ix,uv=at[i]
            if c['solid']: c['lv']=c['v'][c['sv']]; c['ln']=c['sn']; c['lf']=c['sf']; c['uv']=np.repeat((uv*[w,h]/SIZE).mean(0)[None],len(c['lv']),0); c['quv']=(uv*[w,h]/SIZE)[ix.astype(int)]; c['tpu']=tpu; continue
            G=pieces(c); VM=[];IX=[];UV=[];o=0;fo=[]
            for j,q in enumerate(G):
                if j: i+=1; vm,ix,uv=at[i]
                VM.append(q[0][vm]);IX.append(ix.astype(int)+o);UV.append(uv*[w,h]/SIZE);o+=len(vm);fo.append(q[2])
            vm=np.concatenate(VM); c['lv']=c['v'][c['sv']][vm]; c['ln']=c['sn'][vm]; lf=np.concatenate(IX); r=np.empty_like(lf); r[np.concatenate(fo)]=lf; c['lf']=r; c['uv']=np.concatenate(UV); c['tpu']=tpu*c['d']
        pickle.dump({n:E(n) for n in ATL[a]},open('work/uv_%s.pkl'%a,'wb'),4)
