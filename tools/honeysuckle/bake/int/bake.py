"""texture bake: his full meshes -> atlas (colour with contact shadow, tangent normal, orm, glow). python3 bake.py <atlas> <part i> <parts n>"""
from scene import *
import uv as U
S=U.SIZE; GLOW=1.7
def tangent(lv,uv,lf):
    P=lv[lf];q=uv[lf]; e1=P[:,1]-P[:,0];e2=P[:,2]-P[:,0];a=q[:,1]-q[:,0];b=q[:,2]-q[:,0]; det=a[:,0]*b[:,1]-b[:,0]*a[:,1]; dd=np.where(np.abs(det)<1e-14,1e-14,det)[:,None]
    return (e1*b[:,1:2]-e2*a[:,1:2])/dd,(e2*a[:,0:1]-e1*b[:,0:1])/dd,np.sign(det)
def frame(N,Tu,Tv,s):
    """three.js perturbNormal2Arb frame"""
    T=np.cross(Tv,N)*s[:,None];B=np.cross(N,Tu)*s[:,None]; m=np.maximum((T*T).sum(1),(B*B).sum(1)); k=1/np.sqrt(np.maximum(m,1e-20)); return T*k[:,None],B*k[:,None]
HEM=None
def hemi(n,cnt,rng):
    """cosine directions round normals n -> (len,cnt,3)"""
    u=rng.random((len(n),cnt)); a=rng.random((len(n),cnt))*2*np.pi; r=np.sqrt(u); t=np.where(np.abs(n[:,:1])>.7,[[0,1.,0]],[[1.,0,0]]); t=np.cross(t,n);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; b=np.cross(n,t)
    return (t[:,None]*(r*np.cos(a))[...,None]+b[:,None]*(r*np.sin(a))[...,None]+n[:,None]*np.sqrt(1-u)[...,None])
def grade(al,me,n):
    """his page's look under its film curve: deeper colour, and gilt that carries a soft reflection of a lamplit room"""
    l=(al*[.3,.59,.11]).sum(1,keepdims=True); c=np.clip(l+(al-l)*1.16,0,None); c=c*np.clip(l/.16,.35,2.2)**.22
    ny=n[:,1]; az=np.arctan2(n[:,0],n[:,2]); e=.38+.40*np.clip(ny,0,1)**1.3+.46*np.clip(.5+.5*np.sin(az*3+.7),0,1)**3*(1-ny*ny)+.10*np.clip(-ny,0,1)
    g=np.clip(l+(al-l)*1.16,0,None)*e[:,None]*[1.04,.94,.90]; w=np.clip(me/.6,0,1)[:,None]; return c*(1-w)+g*w
def run(a,part,parts):
    D=pickle.load(open('work/uv_%s.pkl'%('shell' if a=='walls' else a),'rb')); L=[]; F=[]
    for n,e in D.items():
        for ci,c in enumerate(e.cl):
            if c.get('uvv',1) is None or (c.get('own')=='walls')!=(a=='walls'): continue
            L.append((n,ci)); q=(c['quv'] if c.get('solid') else c['uv'][c['lf']])*S; F.append(q)
    cid=np.concatenate([np.full(len(q),i) for i,q in enumerate(F)]); fid=np.concatenate([np.arange(len(q)) for q in F]); Q=np.concatenate(F); Q=np.concatenate([Q,np.zeros((len(Q),3,1))],2)
    # an upright fan of rays, one a texel, finds the triangle under it
    y0,y1=S*part//parts,S*(part+1)//parts; X,Y=np.meshgrid(np.arange(S)+.5,np.arange(y0,y1)+.5); o=np.stack([X.ravel(),Y.ravel(),np.full(X.size,5.)],1); tr=Tracer(Q); hit=np.full(len(o),-1); bar=np.zeros((len(o),3),'f4')
    for i in range(0,len(o),2000000): h,_,b=tr.hit(o[i:i+2000000],np.repeat([[0,0,-1.]],len(o[i:i+2000000]),0)); hit[i:i+2000000]=h;bar[i:i+2000000]=b
    ok=np.where(hit>=0)[0]; cl=cid[hit[ok]]; od=np.argsort(cl,kind='stable'); ok=ok[od]; cl=cl[od]; st=np.searchsorted(cl,np.arange(len(L)+1)); H=y1-y0
    col=np.zeros((H*S,3),'u2');nrm=np.zeros((H*S,3),'i1');orm=np.zeros((H*S,3),'u1');glo=np.zeros((H*S,3),'u1'); rng=np.random.default_rng(7+part); t0=time.time(); scenes={}; miss=0
    for li,(n,ci) in enumerate(L):
        px=ok[st[li]:st[li+1]]
        if not len(px): continue
        e=D[n];c=e.cl[ci];sp=e.sp
        if c.get('solid'):
            k=c['k']; w=np.linalg.norm(np.cross(sp.P[k][:,1]-sp.P[k][:,0],sp.P[k][:,2]-sp.P[k][:,0]),axis=1)+1e-12; j=rng.choice(len(k),200,p=w/w.sum()); al,em,ro,me,nn_=sp.shade(k[j],rng.dirichlet([1,1,1],200),texel=.003); al=grade(al,me,nn_)
            col[px]=np.clip(l2s(np.clip(al.mean(0),0,1))*65535,0,65535); nrm[px]=[0,0,127]; orm[px]=[240,ro.mean()*255,min(1,me.mean())*255]; glo[px]=np.round(l2s(np.clip(em.mean(0)/GLOW,0,1))*255); continue
        f=fid[hit[px]];b=bar[px].astype('f8'); lf=c['lf'][f]; P=(c['lv'][lf]*b[:,:,None]).sum(1);N=(c['ln'][lf]*b[:,:,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        Tu,Tv,sg=tangent(c['lv'],c['uv'],c['lf']); hs=sp.P[c['k']]; ht=Tracer(hs); h=c['h']; tri=np.full(len(px),-1);bb=np.zeros((len(px),3),'f4'); d=-N if c['proj'] is None else np.repeat(np.array([c['proj']],float),len(px),0)
        # nearest of a ray from just outside inwards and one from the surface outwards
        Po=P
        if a=='walls': P=np.c_[P[:,0],P[:,1],P[:,2]]; low=P@np.array([0,1,0])<0.+.02; P[low,1]=0.+.02
        t1,z1,b1=ht.hit(P-d*h,d); g=(t1>=0)&(z1<h*2.6 if c['proj'] is None else z1<h*4); tri[g]=t1[g];bb[g]=b1[g]
        r=np.where(tri<0)[0]
        if len(r):
            t2,z2,b2=ht.hit(P[r]-d[r]*h*4,d[r]); g=(t2>=0)&(z2<h*12+.02); tri[r[g]]=t2[g];bb[r[g]]=b2[g]; r=np.where(tri<0)[0]
        if len(r): # closest triangle centre
            from scipy.spatial import cKDTree
            _,j=cKDTree(hs.mean(1)).query(P[r]); tri[r]=j; bb[r]=1/3; miss+=len(r)
        hp=(hs[tri]*bb[:,:,None]).sum(1); al,em,ro,me,nn=sp.shade(c['k'][tri],bb,pos=hp,texel=1/c['tpu'])
        gn=np.cross(hs[tri][:,1]-hs[tri][:,0],hs[tri][:,2]-hs[tri][:,0]); fl=(nn*N).sum(1)<0; nn[fl]*=-1
        # contact shadow: its whole neighbourhood when it is one of a kind or the thing is a prop, else itself only
        whole=(len(c['m'])==1 or not n.startswith(('room','shell','wall')))
        if whole:
            if n not in scenes: scenes[n]=Tracer(sp.P)
            at=scenes[n]
        else: at=ht
        ao=np.ones(len(px)); emi=em.max(1)>.15; k=np.where(~emi)[0]; nr=14 if len(px)<400000 else 10; R=.30 if n.startswith(('room','shell','wall','door','ring')) else .22
        so=hp+N*.0025
        for i in range(0,len(k),150000):
            q=k[i:i+150000]; dd=hemi((N[q]*.5+nn[q]*.5)/np.linalg.norm(N[q]*.5+nn[q]*.5+1e-9,axis=1,keepdims=True),nr,rng).reshape(-1,3); t_,z_,_=at.hit(np.repeat(so[q],nr,0),dd); w=np.where(t_>=0,np.clip(1-z_/R,0,1),0).reshape(-1,nr); ao[q]=1-w.mean(1)
        ao=np.clip(ao*1.04,0,1)**1.15
        T,B=frame(N,Tu[f],Tv[f],sg[f]); Mx=np.stack([T,B,N],2); x=np.linalg.solve(Mx+np.eye(3)*1e-9,nn[:,:,None])[:,:,0]; x[:,1]*=-1; x[:,2]=np.maximum(x[:,2],.12); x/=np.linalg.norm(x,axis=1,keepdims=True)
        x[emi]=[0,0,1]
        mn_=M[sp.mat[c['k'][0]]]['name']
        if mn_ in('ice','amethyst','Violet glass','Star opal','Amethyst heart'): em=em*np.clip(.62+.62*(nn@np.array([.36,.72,.59])),.3,1.25)[:,None]
        if mn_ in('Honeysuckle honey lips','Honeysuckle pollen'): al=al*[1.08,.88,.55]; em=em*[1,.9,.6]
        if mn_=='Honeysuckle coral tubes': al=al*[1.1,.72,.62]
        cc=grade(al,me,nn)*(.34+.66*ao)[:,None]; dn=nn-N; cc*=np.clip(1+(.55 if a!='walls' else .8)*(dn[:,1]+.35*dn[:,0]+.35*dn[:,2])*(1-np.clip(me/.6,0,1)*.6),.45,1.7)[:,None]
        if a=='walls': # the stones stand out of their joints
            dp=np.clip((hp[:,2]*0+((hp-P)*N).sum(1)+.076-.030)/.024,0,1); cc=np.clip(cc/.12,0,None)**1.22*.115*(.16+.84*dp)[:,None]*[.95,.90,1.06]
        col[px]=np.clip(l2s(np.clip(cc,0,1))*65535,0,65535); nrm[px]=np.round(x*127); orm[px]=np.round(np.clip(np.stack([ao,ro,me],1),0,1)*255); glo[px]=np.round(l2s(np.clip(em/GLOW*(.55+.45*np.clip(al/(al.mean(0)+1e-6),0,1.6)/1.0 if sp.mat[c['k'][0]] in(0,4) else 1),0,1))*255)
        if li%60==0: print(a,part,li,len(L),round(time.time()-t0),flush=True)
    m=np.zeros(H*S,bool); m[ok]=True; np.savez('work/bk_%s_%d.npz'%(a,part),col=col.reshape(H,S,3),nrm=nrm.reshape(H,S,3),orm=orm.reshape(H,S,3),glo=glo.reshape(H,S,3),m=m.reshape(H,S)); print('done',a,part,'missed',miss,'of',len(ok),round(time.time()-t0),flush=True)
def stone():
    from src import TEX,REL,samp
    n=1024; g=(np.arange(n)+.5)/n; X,Y=np.meshgrid(g,g); uv=np.stack([X.ravel(),Y.ravel()],1); R=REL['ROCK']; r=samp(R,uv); wide=samp(U.src_mip,uv*[1,1]) if 0 else None
    ss=lambda e0,e1,x:(lambda u:u*u*(3-2*u))(np.clip((x-e0)/(e1-e0),0,1)); cut=r[:,2]-.496; b=TEX['basalt-albedo']; a=samp(b,uv)/b.mean((0,1)); f=np.clip(1.06+1.63*cut,.31,1.8)
    from scipy.ndimage import gaussian_filter
    c=a*f[:,None]; c/=c.mean(0); c=U.STK*c; bn=samp(TEX['basalt-normal'],uv)*2-1; gx,gy=(r[:,0]-.497)*1.34,(r[:,1]-.497)*1.34
    N=np.stack([bn[:,0]+gx,bn[:,1]-gy,bn[:,2]],1); N/=np.linalg.norm(N,axis=1,keepdims=True); ro=np.clip(.91*samp(TEX['basalt-rough'],uv)[:,1]+.16*cut,.23,.96)
    np.savez('work/stone.npz',col=np.clip(c,0,1).reshape(n,n,3),nrm=N.reshape(n,n,3),orm=np.stack([np.clip(.75+cut,.4,1),ro,0*ro],1).reshape(n,n,3)); m=(R[:,:,2]-.496); print('stone ok',np.clip(1.06+1.63*m,.31,1.8).mean(),b.mean((0,1)))
if __name__=='__main__' and sys.argv[1]=='stone': stone()
elif __name__=='__main__': run(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]))
