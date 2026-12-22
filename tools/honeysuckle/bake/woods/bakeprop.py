import sys,time,pickle; from props import *
from leafatlas import srgb
t=time.time(); A,OUT=pickle.load(open(W_+'prop.pkl','rb')); A.bake('prop',8.); A.tangent(); A.ao()
alb,emi,ao=A.alb[...,:3].clip(0,1.2),np.maximum(A.emi[...,:3],0),A.aom; nrm=A.tn; rough=A.nrm[...,3].copy(); metal=A.emi[...,3].copy()
print('emission by material',{A.it[k]['mat']:emi[A.id==k+1].reshape(-1,3).max(0).round(2).tolist() if (A.id==k+1).any() else 0 for k in range(len(A.it)) if A.it[k]['mat'] in(3,8,14,20,21,32)})
rng=np.random.default_rng(0)
for k,i in enumerate(A.it):
    m=A.id==k+1
    if i['mat']==21: emi[m]*=2.1
    if i['mat']==8 or i['mat']==3: emi[m]*=1.5
    if i['mat']==32:   # the amber glass: its light sits in the middle of the vessel
        p=A.pos[m][:,:3]; y=p[:,1]-A.pos[m][:,1].min()+.27; h=np.exp(-4.5*(y-.89)**2)[:,None]; rib=1+.24*np.sin(32*np.arctan2(p[:,2],p[:,0]))[:,None]; emi[m]=np.array([.60,.095,.005])*rib*(.50+.50*h)+np.array([.44,.36,.035])*h**1.6; alb[m]=np.array([.55,.2,.04])
for piece,name in [('crystals_b','Geode | amethyst'),('crystals_c','Geode | lilac quartz')]:
    H={m:scaled(g,SC[piece]) for m,g in his(name)}
    for lod in (0,1):
        for o in OUT[piece][lod]:
            ys,xs=np.nonzero(A.id==o['n']+1); P=A.pos[ys,xs,:3].astype(float)
            for m,rad,gain in [(4,.026,2.42),(5,.028,1.3)]:
                g=H[m]; T=g['position'][g['idx']].astype(float); ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1); k=rng.choice(len(T),160000,p=ar/ar.sum()); u,v=rng.random((2,160000)); f=u+v>1; u[f],v[f]=1-u[f],1-v[f]; Q=T[k,0]+(T[k,1]-T[k,0])*u[:,None]+(T[k,2]-T[k,0])*v[:,None]; cq=g['color'][g['idx'][k,0]][:,:3]
                d,j=cKDTree(Q).query(P,distance_upper_bound=.6); ok=np.isfinite(d); j=np.where(ok,j,0); r=rad*(1 if lod==0 else 1.25); w=np.clip(1.35-d/r,0,1)*ok; halo=np.exp(-(np.where(ok,d,9)/(r*4.5))**2)*.11; e=cq[j]*gain; emi[ys,xs]=emi[ys,xs]*(1-w[:,None])+e*(w+halo)[:,None]; alb[ys,xs]=alb[ys,xs]*(1-w[:,None])+cq[j]*w[:,None]; print(piece,lod,m,'lit share',(w>.3).mean().round(3))
for piece,name in [('mushroom_a','giant_mushroom'),('mushroom_cluster','giant_mushroom_cluster')]:
    g=dict(his(name))[10]; R=RayMeshIntersector(trimesh.Trimesh(g['position'],g['idx'],process=False)); fn=g['normal']
    for lod in (0,1):
        o=[x for x in OUT[piece][lod] if x['kind']=='item' and A.it[x['n']]['mat']==20][0]; ys,xs=np.nonzero(A.id==o['n']+1); P=A.pos[ys,xs,:3].astype(float); N=nz(A.base[ys,xs].astype(float)); loc,ri,ti=R.intersects_location(P+N*1.5,-N,multiple_hits=False); dep=((loc-P[ri])*N[ri]).sum(1); ok=dep>-.12; ri,ti=ri[ok],ti[ok]; y,x=ys[ri],xs[ri]
        n=nz(fn[g['idx'][ti]].mean(1)); T=nz(A.dx[y,x]-N[ri]*(A.dx[y,x]*N[ri]).sum(1,keepdims=True)); B=nz(A.dy[y,x]-N[ri]*(A.dy[y,x]*N[ri]).sum(1,keepdims=True)); s=np.sign((n*N[ri]).sum(1,keepdims=True)); n=n*s; nrm[y,x]=nz(np.stack([(n*T).sum(1),-(n*B).sum(1),np.maximum((n*N[ri]).sum(1),.3)],1))
        vn=rng.normal(size=len(y))*.03; alb[y,x]=np.array([.73,.568,.361])*(.92+vn)[:,None]; emi[y,x]=np.array([.169*.87,.612*.265,.162])*1.83*.5; rough[y,x]=.9; print(piece,lod,'spots',len(y)/len(ys))
A.emi=np.dstack([emi,metal]); A.nrm[...,3]=rough
# between the pavers: dark earth with moss
x0,y0,w,h=ROAD; s=(slice(y0-12,y0+h+12),slice(x0-10,x0+w+10)); m=A.mask[s]; e=~m; inside=nd.binary_closing(np.pad(m,6),iterations=5)[6:-6,6:-6]&e; nz_=nd.gaussian_filter(rng.random(m.shape),2.); nz_=(nz_-nz_.min())/np.ptp(nz_); fillc=np.array([.024,.026,.014])*(1-nz_[...,None])+np.array([.045,.062,.018])*nz_[...,None]; a=alb[s]; a[inside]=fillc[inside]; alb[s]=a; r=rough[s]; r[inside]=.95; rough[s]=r; mm=A.mask[s]; mm[inside]=1; A.mask[s]=mm; nn=nrm[s]; nn[inside]=(0,0,1); nrm[s]=nn; q=ao[s]; q[inside]=.7; ao[s]=q
A.tn=nrm; A.nrm[...,3]=rough
a3=ao[...,None]; col=A.spread(alb.clip(0,1))*(.25+.75*a3); glow=A.spread(emi); 
print('emission',np.percentile(glow.max(-1),[50,90,99,100]).round(2)); PATCH=None
H_=ship('prop',col,glow,A.spread(rough[...,None]),A.spread(metal[...,None]),A.spread(nrm),a3,2048,nres=1.,cres=1.)
pickle.dump((A,OUT,H_),open(W_+'prop2.pkl','wb')); print(round(time.time()-t,1))
S=Image.new('RGB',(2048,1024)); S.paste(Image.open(W_+'prop_col.png').resize((1024,1024)),(0,0)); S.paste(Image.open(W_+'prop_nrm.png').resize((512,512)),(1024,0)); S.paste(Image.open(W_+'prop_glow.png').resize((1024,1024)).crop((0,0,1024,1024)).resize((512,512)),(1536,0)); S.paste(Image.open(W_+'prop_orm.png').resize((512,512)),(1024,512)); S.save(W_+'prop_sheet.jpg',quality=88)
