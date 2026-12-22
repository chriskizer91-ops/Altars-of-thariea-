import numpy as np, time
from hi import *; from low import *
from scipy import ndimage as nd
def pack(rects,W,H,pad):
    """skyline: rects [(w,h)] in pixels -> positions, None when it does not fit. Tall ones first"""
    o=sorted(range(len(rects)),key=lambda i:(-rects[i][1],-rects[i][0])); sk=[(0,0,W)]; pos=[None]*len(rects)
    for i in o:
        w,h=rects[i][0]+2*pad,rects[i][1]+2*pad; best=None
        for k in range(len(sk)):
            x=sk[k][0]
            if x+w>W: break
            y=0;j=k;r=w
            while r>0 and j<len(sk): y=max(y,sk[j][1]);r-=sk[j][2]-(max(0,x-sk[j][0]) if j==k else 0);j+=1
            if y+h>H: continue
            if best is None or y<best[0] or (y==best[0] and x<best[1]): best=(y,x)
        if best is None: return None
        y,x=best; pos[i]=(x+pad,y+pad); n=[]
        for (a,b,c) in sk:
            if a+c<=x or a>=x+w: n.append((a,b,c));continue
            if a<x: n.append((a,b,x-a))
            if a+c>x+w: n.append((x+w,b,a+c-x-w))
        n.append((x,y+h,w)); n.sort(); m=[]
        for s in n:
            if m and m[-1][1]==s[1] and m[-1][0]+m[-1][2]==s[0]: m[-1]=(m[-1][0],s[1],m[-1][2]+s[2])
            else: m.append(s)
        sk=m
    return pos
def layout(patches,W,H,pad=5,lim=None,verbose=True):
    """gives every patch its place: p.px (x,y), p.sc (px per unit), p.rot"""
    lo,hi_=1.,400.
    def rects(d):
        r=[]
        for p in patches:
            s=d*p.dens; w,h=p.size*s
            if lim: k=min(1,lim/max(w,h)); w,h,s=w*k,h*k,s*k
            m=max(w,h); k=min(1,(H-2*pad-2)/m); w,h,s=w*k,h*k,s*k
            p.sc=s; p.rot=bool(w>h); r.append((int(np.ceil(max(w,h) if 0 else (h if p.rot else w)))+1,int(np.ceil(w if p.rot else h))+1))
        return r
    ok=None
    for _ in range(16):
        d=(lo*hi_)**.5; r=rects(d)
        if sum((a+2*pad)*(b+2*pad) for a,b in r)>W*H*.97: hi_=d;continue
        q=pack(r,W,H,pad)
        if q is None: hi_=d
        else: lo=d;ok=(d,q)
    d,q=ok; r=rects(d)
    for p,(x,y) in zip(patches,q): p.px=np.array([x,y])
    if verbose: print('atlas',W,H,'px per unit',round(d,1),'px per game metre',round(d*2.04,1),'filled',round(sum(a*b for a,b in r)/W/H,3))
    return d
def uvpx(p,uv):
    q=uv*p.sc
    if p.rot: q=np.stack([q[:,1],p.size[0]*p.sc-q[:,0]],1)
    return q+p.px+.5
class Atlas:
    def __init__(s,W,H):
        s.W,s.H=W,H; s.col=np.zeros((H,W,3),np.float32);s.nrm=np.zeros((H,W,3),np.float32);s.nrm[...,2]=1;s.orm=np.zeros((H,W,3),np.float32);s.glow=np.zeros((H,W,3),np.float32);s.mask=np.zeros((H,W),bool);s.miss=0;s.tot=0
def raster_uv(p,W,H):
    """texels under a patch (level 0 without culling): positions of texel centres -> tri, bary"""
    c=dict(p.cull); p.cull={}; P,N,U,F=p.tris(getattr(p,'bakel',0)); p.cull=c
    q=uvpx(p,U); T=q[F]; X=[];Y=[];I=[];B=[]
    for i,t in enumerate(T):
        a=np.floor(t.min(0)-1).astype(int);b=np.ceil(t.max(0)+1).astype(int); a=np.maximum(a,0);b=np.minimum(b,[W-1,H-1])
        x,y=np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1)); x=x.ravel();y=y.ravel(); d=(t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[2,0]-t[0,0])*(t[1,1]-t[0,1])
        if abs(d)<1e-9: continue
        px=x+.5-t[0,0];py=y+.5-t[0,1]; u=(px*(t[2,1]-t[0,1])-py*(t[2,0]-t[0,0]))/d; v=(py*(t[1,0]-t[0,0])-px*(t[1,1]-t[0,1]))/d
        e=1.0/np.sqrt(abs(d)) if 1 else 0; # about a texel of overlap at the borders
        ok=(u>-e)&(v>-e)&(u+v<1+e); X.append(x[ok]);Y.append(y[ok]);I.append(np.full(ok.sum(),i));B.append(np.stack([u[ok],v[ok]],1))
    X=np.concatenate(X);Y=np.concatenate(Y);I=np.concatenate(I);B=np.concatenate(B)
    # one triangle a texel: the one it lies deepest in
    m=np.minimum(np.minimum(B[:,0],B[:,1]),1-B.sum(1)); o=np.lexsort((-m,X+Y*W)); k=(X+Y*W)[o]; f=np.ones(len(k),bool);f[1:]=k[1:]!=k[:-1]; o=o[f]
    return X[o],Y[o],I[o],B[o],P,N,U,F
HEM=None
def hemi(n):
    i=np.arange(n)+.5; r=np.sqrt(i/n);a=i*2.399963; return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-i/n)],1)
def bake(patches,high,at,ao_rays=24,ao_far=6.,ss=2,joints=True,relief=1.,aohigh=None,aogain=1.,soft=.18,spill=.5,flatten=None):
    aoh=aohigh or high; glowtri=np.isin(aoh.M,[i for i,m in enumerate(T['mats']) if m['name'] in GLOW]); 
    gcol=np.array([GLOW.get(m['name'],(0,0,0)) for m in T['mats']],np.float32)
    for p in patches:
        X,Y,I,B,P,N,U,F=raster_uv(p,at.W,at.H); 
        if not len(X): continue
        n=len(X); of=[((i+.5)/ss-.5,(j+.5)/ss-.5) for i in range(ss) for j in range(ss)]
        T3=F[I]; q=uvpx(p,U)[T3]; d=(q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,2,0]-q[:,0,0])*(q[:,1,1]-q[:,0,1])
        du=np.stack([(q[:,2,1]-q[:,0,1])/d,-(q[:,1,1]-q[:,0,1])/d],1); dv=np.stack([-(q[:,2,0]-q[:,0,0])/d,(q[:,1,0]-q[:,0,0])/d],1)
        E1=P[T3[:,1]]-P[T3[:,0]];E2=P[T3[:,2]]-P[T3[:,0]]; Tx=E1*du[:,:1]+E2*du[:,1:2]; Ty=-(E1*dv[:,:1]+E2*dv[:,1:2]) # along the picture: right, up
        acc=dict(al=np.zeros((n,3)),no=np.zeros((n,3)),rg=np.zeros(n),mt=np.zeros(n),gl=np.zeros((n,3)),w=np.zeros(n)); pos=np.zeros((n,3));ng=np.zeros((n,3))
        for ox,oy in of:
            b=B+du*ox+dv*oy; b=np.clip(b,-.02,1.02); u,v=b[:,:1],b[:,1:]
            O=P[T3[:,0]]*(1-u-v)+P[T3[:,1]]*u+P[T3[:,2]]*v; Nn=nz(N[T3[:,0]]*(1-u-v)+N[T3[:,1]]*u+N[T3[:,2]]*v)
            pid,hu,hv,tf=high.rt.hit(O+Nn*p.co,-Nn); far=p.co+p.ci; ok=(pid>=0)&(tf<=far)
            for more in(2.5,6):   # a miss: look a little wider, both ways
                bad=np.flatnonzero(~ok)
                if not len(bad): break
                p2,u2,v2,t2=high.rt.hit(O[bad]+Nn[bad]*p.co*.5,Nn[bad]); p3,u3,v3,t3=high.rt.hit(O[bad]+Nn[bad]*p.co,-Nn[bad]); use=(p3>=0)&((t3<=t2+p.co)|(p2<0)); 
                pp=np.where(use,p3,p2);tt=np.where(use,t3-p.co,t2);g=(pp>=0)&(tt<far*more); pid[bad]=np.where(g,pp,pid[bad]);hu[bad]=np.where(g,np.where(use,u3,u2),hu[bad]);hv[bad]=np.where(g,np.where(use,v3,v2),hv[bad]);ok[bad]=g
            at.miss+=(~ok).sum();at.tot+=n; k=np.flatnonzero(ok)
            if not len(k): continue
            Ph,No,Ng,al,rg,mt,gl=high.at(pid[k],hu[k],hv[k],joints,relief,p.sc); s=(No*Nn[k]).sum(1); No[s<0]*=-1; sg=(Ng*Nn[k]).sum(1);Ng[sg<0]*=-1
            t=nz(Tx[k]-Nn[k]*(Tx[k]*Nn[k]).sum(1,keepdims=True)); bt=Ty[k]-Nn[k]*(Ty[k]*Nn[k]).sum(1,keepdims=True); bt=nz(bt-t*(bt*t).sum(1,keepdims=True))
            tn=np.stack([(No*t).sum(1),(No*bt).sum(1),np.maximum(.05,(No*Nn[k]).sum(1))],1)
            acc['al'][k]+=al;acc['no'][k]+=nz(tn);acc['rg'][k]+=rg;acc['mt'][k]+=mt;acc['gl'][k]+=gl;acc['w'][k]+=1; pos[k]+=Ph;ng[k]+=Ng
        g=np.flatnonzero(acc['w']>0); w=acc['w'][g][:,None]; al=acc['al'][g]/w;gl=acc['gl'][g]/w; Ps=pos[g]/w;Ns=nz(ng[g]); m=len(g)
        # shade in the corners, and the lamps' light on what stands round them
        H=hemi(ao_rays); r0=np.random.default_rng(3).random(m)*6.283; tt=nz(np.cross(Ns,np.where(np.abs(Ns[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));bb=np.cross(Ns,tt); ao=np.zeros(m);sp=np.zeros((m,3))
        cs,sn=np.cos(r0),np.sin(r0)
        for h in H:
            dx=h[0]*cs-h[1]*sn;dy=h[0]*sn+h[1]*cs; D_=tt*dx[:,None]+bb*dy[:,None]+Ns*h[2]
            pd,_,_,t_=aoh.rt.hit(Ps+Ns*.02,D_); hitn=(pd>=0)&(t_<ao_far); ao+=np.where(hitn,(t_/ao_far)**.6,1)
            q=np.flatnonzero(hitn)
            if len(q):
                gg=glowtri[pd[q]]; q=q[gg]; sp[q]+=gcol[aoh.M[pd[q]]]
        ao/=ao_rays;sp/=ao_rays; ao=np.clip(ao,0,1)**aogain
        up=.5+.5*Ns[:,1]; x,y=X[g],Y[g]
        at.col[y,x]=al*(.30+.70*ao)[:,None]*(1-soft+soft*2*up*ao)[:,None]*(1/(1-soft+soft)); at.nrm[y,x]=nz(acc['no'][g]/w); at.orm[y,x]=np.stack([ao,acc['rg'][g]/w[:,0],acc['mt'][g]/w[:,0]],1)
        at.glow[y,x]=gl+np.minimum(1,al*1.6+.04)*sp*spill; at.mask[y,x]=True
def dilate(at):
    d,i=nd.distance_transform_edt(~at.mask,return_indices=True)
    for k in('col','nrm','orm','glow'): a=getattr(at,k); setattr(at,k,a[i[0],i[1]])
def tint(at):
    """lit glass keeps its own deep colour: the light does the shining, the paint under it stays dark and strong (pale only for his opal and aura)"""
    g=at.glow; m=g.max(2,keepdims=True); k=np.clip((m-.2)/.3,0,1); gd=((np.abs(g[...,1]-.545*g[...,0])<.04*g[...,0]+.004)&(g[...,2]<.12*g[...,0])&(g[...,0]<.62))[...,None]; k=k*np.where(gd,.12,1.); at.glow[:]=np.where(gd,g*np.array([1.08,1.25,1.9]),g); g=at.glow; ro=at.orm[...,1]; tl=at.col[...,2]>1.6*at.col[...,0]; at.orm[...,1]=np.where((at.orm[...,2]<.55)|tl,np.maximum(ro,.56),ro); hue=(g/np.maximum(1e-4,m))**.45; cy=((g[...,1]>.5*g[...,2])&(g[...,0]<.6*g[...,2]))[...,None]; at.col[:]=at.col*(1-k)+at.col*np.where(cy,np.array([.45,.85,.9]),hue*.62)*k
srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055)
def u8(a): return (np.clip(a,0,1)*255+.5).astype(np.uint8)
def save(at,name,colgain=1.):
    dilate(at); from PIL import Image
    Image.fromarray(u8(srgb(at.col*colgain))).save(D+f'out/{name}_col.png');Image.fromarray(u8(at.nrm*.5+.5)).save(D+f'out/{name}_nrm.png');Image.fromarray(u8(at.orm)).save(D+f'out/{name}_orm.png');Image.fromarray(u8(srgb(at.glow))).save(D+f'out/{name}_glow.png')
