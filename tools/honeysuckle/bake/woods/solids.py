import numpy as np, trimesh, fast_simplification, xatlas, pickle
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from trimesh.ray.ray_pyembree import RayMeshIntersector
from job import *; from kit import comps, recover
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def fnorm(P,I): return np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
def smooth(P,I):
    n=np.zeros_like(P); f=fnorm(P,I); [np.add.at(n,I[:,k],f) for k in range(3)]; return nz(n)
def sub(g,mask):
    """triangles picked out of a mesh"""
    I=g['idx'][mask]; u,inv=np.unique(I,return_inverse=True); return {**{k:v[u] for k,v in g.items() if k!='idx'},'idx':inv.reshape(-1,3)}
def join(gs):
    out={};o=0;I=[]
    ks=[k for k in gs[0] if k!='idx' and all(k in g for g in gs)]
    for g in gs: I.append(g['idx']+o); o+=len(g['position'])
    return {**{k:np.concatenate([g[k] for g in gs]) for k in ks},'idx':np.concatenate(I)}
def simp(g,target,agg=5,keepflat=False):
    """fewer triangles; colours and the rest carried over from the nearest point of the full mesh"""
    P=g['position'].astype(np.float64)
    q,first,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); I=inv.reshape(-1)[g['idx']]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    if len(I)>target: V,F=fast_simplification.simplify(q.astype(np.float32),I.astype(np.int32),target_count=int(target),agg=agg)
    else: V,F=q,I
    F=F.astype(np.int64); u,inv=np.unique(F,return_inverse=True); V,F=V[u].astype(float),inv.reshape(-1,3)
    d,k=cKDTree(P).query(V,k=3); w=1/(d+1e-4*np.ptp(P,0).max()); w/=w.sum(1,keepdims=True); o={'position':V.astype(np.float32),'idx':F}
    for n,a in g.items():
        if n in('position','idx'): continue
        o[n]=(a[k]*w[...,None]).sum(1).astype(np.float32)
    if 'normal' in o: o['normal']=nz(o['normal'])
    sn=smooth(V,F); bad=(sn*o['normal']).sum(1)<.3; o['normal'][bad]=sn[bad]; return o
def tube(c,r,sides,uv=None,color=(1,1,1),start=None):
    """one limb from its middle line; uv = (x0,y0,x1,y1,length along the strip, limb girth of the strip) rectangle in the atlas"""
    c=np.asarray(c,float); n=len(c); d=np.gradient(c,axis=0); d=nz(d); R=np.array([1,0,0.]); P=[];N=[];U=[];I=[]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    for t in range(n):
        a=d[t]; 
        if abs(R@a)>.95: R=np.array([0,1,0.]) if abs(a[1])<.9 else np.array([0,0,1.])
        R=nz(R-a*(R@a)); q=np.cross(a,R)
        for j in range(sides+1):
            b=2*np.pi*j/sides; v=R*np.cos(b)+q*np.sin(b); P.append(c[t]+v*r[t]); N.append(v); U.append((L[t],j/sides))
            if t and j: k=t*(sides+1)+j; I+=[(k-sides-2,k-sides-1,k-1),(k-1,k-sides-1,k)]
    P,N,U,I=map(np.array,(P,N,U,I)); I=I[:,[0,1,2]]
    f=fnorm(P,I); 
    if (f*N[I[:,0]]).sum()<0: I=I[:,::-1]
    g=dict(position=P.astype(np.float32),normal=N.astype(np.float32),idx=I,color=np.tile(np.r_[color],(len(P),1)).astype(np.float32))
    if uv:
        x0,y0,x1,y1,SL,g0=uv; rm=np.max(r); k=(g0/rm)**.55 if rm<g0 else 1.; ln=min(1.,L[-1]*k/SL); s0=(start if start is not None else np.random.default_rng(int(abs(c[0]).sum()*1e4)%2**32).random())*(1-ln)
        g['uv']=np.stack([x0+(x1-x0)*(s0+U[:,0]/max(L[-1],1e-6)*ln),y0+(y1-y0)*U[:,1]],1).astype(np.float32)
    return g
def thin(c,r,tol):
    """drop rings that change nothing"""
    n=len(c); keep=[0,n-1]
    def go(a,b):
        if b-a<2: return
        t=np.linspace(0,1,b-a+1)[1:-1,None]; s=np.linalg.norm(c[a+1:b]-(c[a]*(1-t)+c[b]*t),axis=1)+np.abs(r[a+1:b]-(r[a]*(1-t[:,0])+r[b]*t[:,0])); i=s.argmax()
        if s[i]>tol: keep.append(a+1+i); go(a,a+1+i); go(a+1+i,b)
    go(0,n-1); k=sorted(set(keep)); return c[k],r[k]
def _split(g,uv,ch,weld=None):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    idx=g['idx']; e=np.concatenate([idx[:,:2],idx[:,1:]]).astype(int)
    if weld is not None: o=np.argsort(weld,kind='stable'); w=weld[o]; k=w[1:]==w[:-1]; e=np.concatenate([e,np.stack([o[:-1][k],o[1:][k]],1)])
    _,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(uv),)*2),directed=False)
    for c in np.unique(l):
        v=np.nonzero(l==c)[0]; q=uv[v]-uv[v].min(0)
        if np.ptp(q[:,0])<np.ptp(q[:,1]): q=np.stack([q[:,1],np.ptp(q[:,0])-q[:,0]],1)
        rm=np.full(len(uv),-1); rm[v]=np.arange(len(v)); ch.append((g,v,q,rm[idx[l[idx[:,0]]==c].astype(int)]))
class Atlas:
    def __init__(s,W,band): s.W=W; s.band=band; s.it=[]; s.strips=[]; s.mc=24.
    def add(s,g,mat,dens,occ=None,matrix=np.eye(4),u=None,flat=False):
        """unique chart item; returns index"""
        s.it.append(dict(g=g,mat=mat,dens=dens,occ=occ,M=matrix,u=u,fixed=dens==0,flat=flat)); return len(s.it)-1
    def strip(s,mat,rad,length,x0,y0,w,h,u=None,color=(.09,.055,.04)):
        s.strips.append(dict(mat=mat,rad=rad,len=length,px=(x0,y0,w,h),u=u,color=color)); return (x0/s.W,y0/s.W,(x0+w)/s.W,(y0+h)/s.W,length,rad)
    def pack(s):
        """charts by xatlas, then laid into the free part of the picture shape by shape"""
        W=s.W; H=W-s.band; free=[i for i in s.it if not i['fixed'] and 'preuv' not in i['g']]
        for i in s.it:
            if i['fixed']: i['g']['uvhi']=np.zeros((len(i['g']['position']),2),np.float32)
        at=xatlas.Atlas(); co=xatlas.ChartOptions(); co.max_iterations=6; co.max_cost=s.mc; co.normal_deviation_weight=.7; co.normal_seam_weight=0.; co.roundness_weight=.01; co.straightness_weight=2.; co.texture_seam_weight=0.
        for i in free:
            if i['flat']:   # hard edges stay hard, but the charts run over them
                g=i['g']; q,inv=np.unique(np.round(g['position'],4),axis=0,return_inverse=True); i['wi']=inv.reshape(-1)[g['idx']]; ok=(i['wi'][:,0]!=i['wi'][:,1])&(i['wi'][:,1]!=i['wi'][:,2])&(i['wi'][:,0]!=i['wi'][:,2]); g['idx']=g['idx'][ok]; i['wi']=i['wi'][ok]; at.add_mesh((q*i['dens']).astype(np.float32),i['wi'].astype(np.uint32),smooth(q,i['wi']).astype(np.float32)); continue
            at.add_mesh((i['g']['position']*np.linalg.norm(i['M'][:3,:3],axis=0)*i['dens']).astype(np.float32),i['g']['idx'].astype(np.uint32),i['g']['normal'].astype(np.float32))
        po=xatlas.PackOptions(); po.padding=2; po.texels_per_unit=1.; at.generate(co,po); ch=[]
        for n,i in enumerate(free):
            vm,idx,uv=at[n]
            if i['flat']:
                g0=i['g']; c=g0['idx'].reshape(-1); e=idx.reshape(-1).astype(int); key=np.stack([e,np.unique(np.round(g0['normal'][c],2),axis=0,return_inverse=True)[1].reshape(-1)],1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); vm=c[first]; uv=uv[e[first]]; lab=e[first]
                g={k:v[vm] for k,v in g0.items() if k!='idx'}; g['idx']=inv.reshape(-1,3); g['uvhi']=g0.get('uv',np.zeros((len(g0['position']),2)))[vm].astype(np.float32); i['g']=g; uv=uv*[at.width,at.height]; g['uv']=np.zeros((len(uv),2)); _split(g,uv,ch,weld=lab); continue
            g={k:v[vm] for k,v in i['g'].items() if k!='idx'}; g['idx']=idx.astype(np.int64); g['uvhi']=i['g'].get('uv',np.zeros((len(i['g']['position']),2)))[vm].astype(np.float32); i['g']=g; uv=uv*[at.width,at.height]; g['uv']=np.zeros((len(uv),2))
            e=np.concatenate([idx[:,:2],idx[:,1:]]).astype(int); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
            _,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(uv),)*2),directed=False)
            for c in np.unique(l):
                v=np.nonzero(l==c)[0]; q=uv[v]-uv[v].min(0); 
                if np.ptp(q[:,0])<np.ptp(q[:,1]): q=np.stack([q[:,1],np.ptp(q[:,0])-q[:,0]],1)
                rm=np.full(len(uv),-1); rm[v]=np.arange(len(v)); ch.append((g,v,q,rm[idx[l[idx[:,0]]==c].astype(int)]))
        for i in s.it:
            g=i['g']
            if 'preuv' in g:
                uv=g.pop('preuv').astype(float); g['uvhi']=np.zeros((len(uv),2),np.float32); g['uv']=np.zeros((len(uv),2)); free.append(i); _split(g,uv,ch)
        X2=lambda a,b:a[:,0]*b[:,1]-a[:,1]*b[:,0]; area=sum(abs(X2(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]])).sum()/2 for _,_,q,t in ch); print('  per item',np.bincount([[id(i['g']) for i in free].index(id(c[0])) for c in ch]).tolist()); print('  charts',len(ch),'area share',round(area/(W*H),2)); f=min(1.,np.sqrt(.86*W*H/area)); C=8; pad=5.5
        from scipy.signal import fftconvolve
        from PIL import ImageDraw
        while 1:
            gw,gh=W//C,H//C; oc=np.zeros((gh,gw),np.float32)
            for x0,y0,w0,h0 in getattr(s,'hold',[]): oc[y0//C:-(-(y0+h0)//C),x0//C:-(-(x0+w0)//C)]=1
            order=sorted(range(len(ch)),key=lambda k:-np.ptp(ch[k][2][:,1])*np.ptp(ch[k][2][:,0])); pos={}; ok=True
            for k in order:
                _,_,q,t=ch[k]; z=q*f; w,h=int(np.ceil((z[:,0].max()+2*pad)/C)),int(np.ceil((z[:,1].max()+2*pad)/C)); im=Image.new('L',(w*4,h*4)); d=ImageDraw.Draw(im); m=(z+pad)*4/C
                for a,b_,c in t: d.polygon([tuple(m[a]),tuple(m[b_]),tuple(m[c])],fill=1,outline=1)
                bm=np.asarray(im); r=int(np.ceil(pad*4/C)); bm=nd.binary_dilation(bm,iterations=r).reshape(h,4,w,4).any((1,3)).astype(np.float32)
                if w>gw or h>gh: ok=False;break
                cv=fftconvolve(oc,bm[::-1,::-1],'valid')<.5
                if not cv.any(): ok=False;break
                yy,xx=np.nonzero(cv); b=np.lexsort((xx,yy))[0]; y,x=yy[b],xx[b]; oc[y:y+h,x:x+w]+=bm; pos[k]=(x*C+pad,y*C+pad)
            if ok: break
            f*=.95
        for k,(g,v,q,t) in enumerate(ch): g['uv'][v]=(q*f+pos[k])/W
        for i in free: i['g']['uv']=i['g']['uv'].astype(np.float32)
        s.f=f; s.used=int(np.nonzero(oc.any(1))[0].max()+1)*C; print('  packed at',round(f,3),'height',s.used,'of',H,'fill',round(float(oc.mean()),2))
    def bake(s,name,dist=8.):
        W=s.W; j=Job('bk'+name)
        for n,i in enumerate(s.it):
            g=i['g']; a=dict(position=g['position'],normal=g['normal'],bakeUv=np.stack([g['uv'][:,0],1-g['uv'][:,1]],1),uv=g['uvhi'])
            for k in('color','mycelialFrame','instanceColor'):
                if k in g: a[k]=g[k][:,:4]
            j.draw(a,g['idx'],i['mat'],i['M'],id=n+1,u=i['u'] or {})
        for st in s.strips:
            x0,y0,w,h=st['px']; pad=10; na,nl=65,25; A=np.linspace(-pad/h,1+pad/h,na); L=np.linspace(-pad/w,1+pad/w,nl); aa,ll=np.meshgrid(A,L,indexing='ij'); th=aa*2*np.pi; r=st['rad']
            P=np.stack([ll*st['len']*1.,-r*np.sin(th),r*np.cos(th)],-1).reshape(-1,3)  # lies along x, then stood up below
            P=np.stack([P[:,1],P[:,0]+(100. if st['mat']==9 else 16.),P[:,2]],1); N=np.stack([-np.sin(th),0*th,np.cos(th)],-1).reshape(-1,3)
            uv=np.stack([(x0+ll*w)/W,1-(y0+aa*h)/W],-1).reshape(-1,2); k=np.arange(na*nl).reshape(na,nl); I=np.concatenate([np.stack([k[:-1,:-1],k[1:,:-1],k[1:,1:]],-1).reshape(-1,3),np.stack([k[:-1,:-1],k[1:,1:],k[:-1,1:]],-1).reshape(-1,3)])
            j.draw(dict(position=P,normal=N,color=np.tile(np.r_[st['color']],(len(P),1)),bakeUv=uv),I,st['mat'],id=0,u=st['u'] or {})
        A=j.bake(W,W,dist); s.alb,s.nrm,s.emi,s.pos=[x.copy() for x in A]; s.mask=s.pos[...,3]>.5; s.id=np.round(s.pos[...,3]).astype(int)-1; print('  cover',s.mask.mean().round(3))
    def ao(s,rays=24,half=2,seed=0):
        """how much sky each spot of a unique chart sees"""
        W=s.W; a=np.ones((W//half,W//half),np.float32); m=s.mask[::half,::half]&(s.id[::half,::half]>0); ys,xs=np.nonzero(m); P=s.pos[::half,::half][ys,xs,:3].astype(float); ids=s.id[::half,::half][ys,xs]-1; rng=np.random.default_rng(seed); out=np.ones(len(P),np.float32)
        for o in {id(i['occ']):i['occ'] for i in s.it if i['occ'] is not None}.values():
            sel=np.nonzero(np.isin(ids,[n for n,i in enumerate(s.it) if i['occ'] is o]))[0]
            if not len(sel): continue
            R=RayMeshIntersector(o['mesh']); rr=o['r']
            for q in np.array_split(sel,max(1,len(sel)//60000)):
                N=nz(s.base[::half,::half][ys[q],xs[q]].astype(float)); v=nz(np.repeat(N,rays,0)*1.02+nz(rng.normal(size=(len(q)*rays,3)))); O=np.repeat(P[q]+N*rr*.05,rays,0)
                loc,ri,_=R.intersects_location(O,v,multiple_hits=False); t=np.ones(len(O)); t[ri]=np.clip(np.linalg.norm(loc-O[ri],axis=1)/rr,0,1)**.7; out[q]=t.reshape(-1,rays).mean(1)
        a[ys,xs]=out; w=nd.gaussian_filter(m.astype(np.float32),1.); b=nd.gaussian_filter(np.where(m,a,0),1.)/np.maximum(w,1e-3); a=np.where(m,b,1); s.aom=np.asarray(Image.fromarray(a.astype(np.float32)).resize((W,W),Image.BILINEAR)).copy(); return s.aom
    def basemap(s):
        """the low mesh's own smooth normal, texel by texel (drawn with a plain 'mine' pass is not needed: rebuilt from position)"""
        P=s.pos[...,:3]; m=s.mask; i=s.id
        def d(ax):
            f=np.roll(P,-1,ax)-P; fm=(np.roll(m,-1,ax)&m&(np.roll(i,-1,ax)==i)); fm&=np.linalg.norm(f,axis=-1)<4.; b=np.roll(f,1,ax); bm=np.roll(fm,1,ax); w=(fm.astype(np.float32)+bm)[...,None]; return (f*fm[...,None]+b*bm[...,None])/np.maximum(w,1),w[...,0]>0
        s.dx,a=d(1); s.dy,b=d(0)
        return s
    def interp(s,key):
        """a vertex value of the items, drawn into the atlas (numpy raster, small triangles)"""
        W=s.W; out=np.zeros((W,W,3),np.float32)
        def tri(U,V,I):
            for t in I:
                p=U[t]*W-.5; lo=np.maximum(np.floor(p.min(0)-1).astype(int),0); hi=np.minimum(np.ceil(p.max(0)+1).astype(int),W-1); d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
                if abs(d)<1e-9 or (hi<lo).any(): continue
                x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); a=((p[1,0]-x)*(p[2,1]-y)-(p[2,0]-x)*(p[1,1]-y))/d; b=((p[2,0]-x)*(p[0,1]-y)-(p[0,0]-x)*(p[2,1]-y))/d; c=1-a-b; k=(a>-.12)&(b>-.12)&(c>-.12)
                if k.any(): out[y[k],x[k]]=(a[...,None]*V[t[0]]+b[...,None]*V[t[1]]+c[...,None]*V[t[2]])[k]
        for i in s.it: tri(i['g']['uv'],i['g'][key]@np.linalg.inv(i['M'][:3,:3]) if key=='normal' else i['g'][key],i['g']['idx'])
        for st in s.strips:
            x0,y0,w,h=st['px']; pad=10; Y,X=np.mgrid[max(0,y0-pad):min(W,y0+h+pad),max(0,x0-pad):min(W,x0+w+pad)]; th=((Y+.5-y0)/h)*2*np.pi; out[Y,X]=np.stack([-np.sin(th),0*th,np.cos(th)],-1)
        return out
    def tangent(s):
        s.basemap(); s.base=nz(s.interp('normal')); N=s.base; n=nz(s.nrm[...,:3]); T=nz(s.dx-N*(s.dx*N).sum(-1,keepdims=True)); B=nz(s.dy-N*(s.dy*N).sum(-1,keepdims=True)); 
        t=np.stack([(n*T).sum(-1),-(n*B).sum(-1),(n*N).sum(-1)],-1); t[...,2]=np.maximum(t[...,2],.25); t[~s.mask]=[0,0,1]; s.tn=nz(t); return s.tn
    def spread(s,a):
        i=nd.distance_transform_edt(~s.mask,return_distances=False,return_indices=True); return a[i[0],i[1]]

def split_flat(g): return g
def crystal_comps(g):
    """his six-sided crystals one by one, biggest first (a loose tip goes back to its own crystal)"""
    cs=compsplit(g); full=[c for c in cs if len(c['idx'])>=36]; body=[c for c in cs if 12<len(c['idx'])<36]; tip=[c for c in cs if len(c['idx'])<=12]; used=set()
    for c in body:
        best=None
        top=c['position'][c['mycelialFrame'][:,1]>.6] if (c['mycelialFrame'][:,1]>.6).any() else c['position']
        for k,t in enumerate(tip):
            if k in used: continue
            d=cKDTree(top).query(t['position'])[0]; d=np.sort(d)[:6].mean()/np.linalg.norm(np.ptp(c['position'],0)); best=(d,k) if best is None or d<best[0] else best
        if best and best[0]<.08: used.add(best[1]); c=join([c,tip[best[1]]])
        full.append(c)
    full+=[t for k,t in enumerate(tip) if k not in used]; full.sort(key=lambda x:-np.linalg.norm(np.ptp(x['position'],0))); return full
def stem(c,sides,nrow):
    """a round stalk from the rings of his, with his colours"""
    cc,rr,_=lines_of(c)[0]; k=np.unique(np.round(np.linspace(0,len(cc)-1,nrow)).astype(int)); t=tube(cc[k],rr[k],sides); d,j=cKDTree(c['position']).query(t['position'],k=3); w=1/(d+1e-3); w/=w.sum(1,keepdims=True)
    for n in ('color','mycelialFrame','uv'):
        if n in c: t[n]=(c[n][j]*w[...,None]).sum(1).astype(np.float32)
    return t
def prism(g,n=3):
    """a thin rod as a three-sided one"""
    P=g['position']; R=np.hypot(P[:,0],P[:,2]).max()*1.05; y0,y1=P[:,1].min(),P[:,1].max(); return tube(np.array([[0,y0,0],[0,y1,0]]),np.array([R,R]),n)
CV=(.53,.115,.74)
def crystal_uv(c,rect,W,n=None):
    """each corner gets its place on the shared crystal picture: along the crystal, and round it"""
    I=c['idx']; f=c['mycelialFrame'][I].astype(float); a=np.arctan2(f[...,2],f[...,0])/(2*np.pi)%1; r=np.hypot(f[...,0],f[...,2]); y=f[...,1]
    tip=r<.02; ref=np.where(tip,np.nan,a); m0=np.nanmin(ref,1,keepdims=True); m1=np.nanmax(ref,1,keepdims=True); wrap=(m1-m0)>.5; a=np.where(wrap&(a<.5),a+1,a); mid=np.nansum(np.where(tip,0,a),1,keepdims=True)/np.maximum((~tip).sum(1,keepdims=True),1); a=np.where(tip,mid,a)
    over=a.min(1,keepdims=True)>=.999; a=a-over
    x0,y0,w,h=rect; uv=np.stack([(x0+y*w)/W,(y0+a*h/1.17)/W],-1)
    P=c['position'][I].reshape(-1,3); fn=nz(np.repeat(fnorm(c['position'].astype(float),I),3,0)); on=c['normal'][I].reshape(-1,3); fn*=np.sign((fn*on).sum(1,keepdims=True)+1e-9)
    col=c['color'][I].reshape(-1,c['color'].shape[1])[:,:3]
    key=np.concatenate([np.round(P,4),np.round(uv.reshape(-1,2),5),np.round(fn,2)],1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    return dict(position=P[first].astype(np.float32),normal=fn[first].astype(np.float32),uv=uv.reshape(-1,2)[first].astype(np.float32),color=col[first].astype(np.float32),mycelialFrame=c['mycelialFrame'][I].reshape(-1,4)[first],idx=inv.reshape(-1,3))

def lines_of(g):
    """middle lines of tubes in any of his meshes (rings share a v coordinate)"""
    out=[]
    for c in compsplit(g):
        P=c['position'].astype(float); v=np.round(c['uv'][:,1],5); ks=np.unique(v)
        if len(ks)<2: continue
        cc=np.array([P[v==k].mean(0) for k in ks]); rr=np.array([np.linalg.norm(P[v==k]-m,axis=1).mean() for k,m in zip(ks,cc)]); out.append((cc,rr,c['color'][:,:3].mean(0)))
    return out
def compsplit(g):
    cs=comps(g['position'],g['idx']); P=g['position']; q,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.reshape(-1); l=np.full(len(q),-1)
    for k,c in enumerate(cs): l[inv[c]]=k
    tl=l[inv][g['idx'][:,0]]; n=np.bincount(tl); return [sub(g,tl==k) for k in np.argsort(-n)]

def bole_grid(c):
    """the great trunk, ring by ring and round by angle"""
    P=c['position'].astype(float); v=np.round(c['uv'][:,1],4); C=c['color'][:,:3]; ks=[k for k in np.unique(v) if (v==k).sum()>8]; n=30; G=[];K=[]
    for k in ks:
        i=np.nonzero(v==k)[0]; q=P[i]; m=np.unique(q.round(4),axis=0).mean(0); a=np.arctan2(q[:,2]-m[2],q[:,0]-m[0])%(2*np.pi); o=np.argsort(a); a=a[o]; q=q[o]; cc=C[i][o]; t=np.arange(n)/n*2*np.pi; a3=np.r_[a-2*np.pi,a,a+2*np.pi]; G.append(np.stack([np.interp(t,a3,np.tile(q[:,d],3)) for d in range(3)],1)); K.append(np.stack([np.interp(t,a3,np.tile(cc[:,d],3)) for d in range(3)],1))
    G=np.array(G); K=np.array(K); o=np.argsort(G[...,1].mean(1)); return G[o],K[o]
def gridtube(c,ncol,nrow,dens,GC=None):
    """his swept roots are grids of rings: keep some rings and some columns, one neat chart each"""
    core=None
    if GC is None:
        GC=_grid(c)
        if len(c['position'])%GC[0].shape[1]==1: core=c['position'][-1].astype(float)
    G,C=GC[:2]; R,n=G.shape[:2]; m=_gridmesh(G,C,R,n,ncol,nrow,dens,GC[2] if len(GC)>2 else None)
    if core is not None:   # a broken-off root is closed at its end
        b=len(np.unique(np.round(np.linspace(0,n,min(ncol,n)+1)).astype(int))); k=len(m['position']); r=np.arange(k-b,k); d=nz(G[-1].mean(0)-G[-2].mean(0)); P=np.concatenate([m['position'],m['position'][r],[core]]); N=np.concatenate([m['normal'],nz(m['normal'][r]*.25+d),[d]]); U=np.concatenate([m['preuv'],m['preuv'][r],[m['preuv'][r].mean(0)+[.22*np.ptp(m['preuv'][r][:,1]),0]]]); K=np.concatenate([m['color'],m['color'][r],[m['color'][r].mean(0)]])
        T=np.stack([k+np.arange(b-1),k+np.arange(1,b),np.full(b-1,k+b)],1); f=(fnorm(P,T)*d).sum(); T=T if f>0 else T[:,::-1]; m=dict(position=P.astype(np.float32),normal=N.astype(np.float32),color=K.astype(np.float32),preuv=U.astype(np.float32),idx=np.concatenate([m['idx'],T]))
    return m
def _grid(c):
    I=c['idx']; e=np.unique(np.abs(np.concatenate([I[:,0]-I[:,1],I[:,1]-I[:,2],I[:,0]-I[:,2]])),return_counts=True); big=[u for u,k in zip(*e) if k>.35*len(I) and u>1]; n=max(big); P=c['position']; R=len(P)//n; G=P[:R*n].reshape(R,n,3).astype(float); C=c['color'][:R*n].reshape(R,n,-1)[...,:3]
    return G,C,nz(c['normal'][:R*n].reshape(R,n,3).astype(float))
def _gridmesh(G,C,R,n,ncol,nrow,dens,NN=None):
    M_=G.mean(1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(M_,axis=0),axis=1))]; ri=np.unique(np.round(np.linspace(0,R-1,min(nrow,R))).astype(int)); ci=np.unique(np.round(np.linspace(0,n,min(ncol,n)+1)).astype(int))
    Nn=np.zeros_like(G); du=np.roll(G,-1,1)-np.roll(G,1,1); dv=np.gradient(G,axis=0); Nn=nz(np.cross(du,dv)); s=np.sign((Nn*(G-M_[:,None])).sum()); Nn*=s
    if NN is not None: Nn=NN
    g=G[np.ix_(ri,ci%n)]; q=Nn[np.ix_(ri,ci%n)]; cc=C[np.ix_(ri,ci%n)]; circ=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1).sum(1); circ=circ.mean() if n<30 else np.percentile(circ,85); a,b=len(ri),len(ci); k=np.arange(a*b).reshape(a,b)
    I=np.concatenate([np.stack([k[:-1,:-1],k[:-1,1:],k[1:,:-1]],-1).reshape(-1,3),np.stack([k[:-1,1:],k[1:,1:],k[1:,:-1]],-1).reshape(-1,3)]); P2=g.reshape(-1,3); N2=q.reshape(-1,3)
    f=(fnorm(P2,I)*(N2[I].sum(1))).sum(1)
    if f.sum()<0: I=I[:,::-1]
    seg=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1); rd=nz((M_-[0,0,0])*[1,0,1]+[0,1e-6,0])[:,None]; face=(Nn*(rd*.8+np.array([0,.6,0]))).sum(-1).mean(0); fw=np.clip(.45+.8*face+.25,.32,1.) if n<30 else np.ones(n); w=np.r_[0,np.cumsum((np.percentile(seg,70,axis=0)*.8+seg.mean()*.2)*fw)]
    uv=np.stack(np.meshgrid(L[ri],w[ci],indexing='ij'),-1).reshape(-1,2)*dens
    return dict(position=P2.astype(np.float32),normal=N2.astype(np.float32),color=cc.reshape(-1,3).astype(np.float32),preuv=uv.astype(np.float32),idx=I)

def grid_line(c):
    """middle line of a swept tube whose rings follow one another in the vertex list"""
    I=c['idx']; e=np.unique(np.abs(np.concatenate([I[:,0]-I[:,1],I[:,1]-I[:,2],I[:,0]-I[:,2]])),return_counts=True); big=[u for u,k in zip(*e) if k>.3*len(I) and u>1]
    if not big: return None
    n=int(max(big)); P=c['position'].astype(float); R=len(P)//n
    if R<2: return None
    G=P[:R*n].reshape(R,n,3); m=G.mean(1); r=np.linalg.norm(G-m[:,None],axis=-1).mean(1); return (m,r) if r[0]>=r[-1] else (m[::-1],r[::-1])
