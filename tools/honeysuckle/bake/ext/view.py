"""draws a .model.js (or parts + pictures) the way a game would, with rays: day or night"""
import numpy as np, json, base64, io, sys
from PIL import Image
from rt import RT
def dec(s,t): return np.frombuffer(base64.b64decode(s),t)
def lin(a): a=np.asarray(a).astype(np.float32)/255; return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4).astype(np.float32)
class Scene:
    def __init__(s,parts,maps,lod=0,skip=(),cam=None):
        V=[];N=[];U=[];C=[];F=[];M=[];o=0; s.names=[]; s.maps=maps; s.at=list(maps); s.cut={}
        for p in parts:
            if p.get('lod',0)!=lod or p['name'] in skip: continue
            q=np.array(p['q']); P=q[:3]+q[3:]*dec(p['pos'],'<u2').reshape(-1,3)/65535; u=dec(p['uv'],'<u2').reshape(-1,2)/65535*p.get('uvs',1); n=dec(p['nor'],np.int8).reshape(-1,4)[:,:3]/127.; f=dec(p['idx'],'<u4' if p['i32'] else '<u2').reshape(-1,3).astype(np.int64)
            c=dec(p['col'],np.uint8).reshape(-1,4)[:,:3]/255. if 'col' in p else np.ones((len(P),3)); W=dec(p['inst'],'<f4').reshape(-1,4,4).transpose(0,2,1) if 'inst' in p else np.eye(4)[None]; ic=dec(p['icol'],'<f4').reshape(-1,3) if 'icol' in p else None
            for k,w in enumerate(W):
                V.append(P@w[:3,:3].T+w[:3,3]);N.append(n@np.linalg.inv(w[:3,:3]+1e-12*np.eye(3)));U.append(u);C.append(c*(ic[k] if ic is not None else 1));F.append(f+o);M.append(np.full(len(f),s.at.index(p['atlas'])));o+=len(P)
            if 'cut' in p: s.cut[s.at.index(p['atlas'])]=p['cut']
        s.V,s.N,s.U,s.C,s.F,s.M=[np.concatenate(a) for a in(V,N,U,C,F,M)]; s.rt=RT(s.V,s.F); s.tris=len(s.F)
    def tx(s,a,k,uv,l):
        m=s.maps[a].get(k)
        if m is None: return None
        key=(a,k)
        if not hasattr(s,'cache'): s.cache={}
        if key not in s.cache:
            im=m if isinstance(m,Image.Image) else Image.open(io.BytesIO(base64.b64decode(m.split(',')[1]))); ar=np.asarray(im.convert('RGBA')); ar=np.concatenate([lin(ar[...,:3]) if k in('col','glow') else ar[...,:3].astype(np.float32)/255,ar[...,3:].astype(np.float32)/255],2); L=[ar]
            while min(L[-1].shape[:2])>4: b=L[-1]; b=b[:b.shape[0]//2*2,:b.shape[1]//2*2]; L.append((b[::2,::2]+b[1::2,::2]+b[::2,1::2]+b[1::2,1::2])/4)
            s.cache[key]=L
        L=s.cache[key]; out=np.zeros((len(uv),4),np.float32); w0=L[0].shape[1]; lv=np.clip(np.round(l+np.log2(w0)),0,len(L)-1).astype(int)
        for q in np.unique(lv):
            i=np.flatnonzero(lv==q);A=L[q];h,w=A.shape[:2];x=uv[i,0]*w-.5;y=uv[i,1]*h-.5;x0=np.floor(x).astype(int);y0=np.floor(y).astype(int);fx=(x-x0)[:,None];fy=(y-y0)[:,None]
            out[i]=(A[y0%h,x0%w]*(1-fx)+A[y0%h,(x0+1)%w]*fx)*(1-fy)+(A[(y0+1)%h,x0%w]*(1-fx)+A[(y0+1)%h,(x0+1)%w]*fx)*fy
        return out
    def shot(s,eye,tgt,fov=40,w=960,h=640,aa=2,mode='day',flat=False):
        e=np.array(eye,float);f=np.array(tgt,float)-e;f/=np.linalg.norm(f);sx=np.cross(f,(0,1,0));sx/=np.linalg.norm(sx);up=np.cross(sx,f); W,H=w*aa,h*aa;t=np.tan(np.radians(fov)/2);x=((np.arange(W)+.5)/W*2-1)*t*w/h;y=(1-(np.arange(H)+.5)/H*2)*t
        X,Y=np.meshgrid(x,y);D=(X[...,None]*sx+Y[...,None]*up+f).reshape(-1,3);D/=np.linalg.norm(D,axis=1,keepdims=True); O=np.broadcast_to(e,D.shape).copy()
        im=np.tile(np.array([.30,.42,.62] if mode=='day' else [.012,.016,.04]),(len(D),1)).astype(np.float32); act=np.arange(len(D)); dist=np.zeros(len(D))
        for it in range(10):
            if not len(act): break
            p,u,v,tf=s.rt.hit(O[act],D[act]); k=p>=0; act=act[k];p=p[k];a=u[k][:,None];b=v[k][:,None];tf=tf[k]
            if not len(act): break
            T=s.F[p];c=1-a-b; I=lambda q:q[T[:,0]]*c+q[T[:,1]]*a+q[T[:,2]]*b
            uv=I(s.U);n=I(s.N);n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True));vc=I(s.C);P=O[act]+D[act]*tf[:,None]; dist[act]+=tf
            E1=s.V[T[:,1]]-s.V[T[:,0]];E2=s.V[T[:,2]]-s.V[T[:,0]];d1=s.U[T[:,1]]-s.U[T[:,0]];d2=s.U[T[:,2]]-s.U[T[:,0]];dt=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];ar=np.linalg.norm(np.cross(E1,E2),axis=1)
            dtt=np.where(np.abs(dt)<1e-14,1e-14,dt)[:,None];Tn=(E1*d2[:,1:2]-E2*d1[:,1:2])/dtt;Bn=-(E2*d1[:,0:1]-E1*d2[:,0:1])/dtt
            l=np.log2(np.maximum(1e-9,np.sqrt(np.abs(dt)/np.maximum(ar,1e-12))*dist[act]*2*t/H/np.maximum(.25,np.abs((n*D[act]).sum(1)))**.5))
            al=np.ones((len(act),3),np.float32);gl=np.zeros((len(act),3),np.float32);orm=np.tile(np.array([1,.8,0],np.float32),(len(act),1));alpha=np.ones(len(act)); sd=(n*D[act]).sum(1)>0; n[sd]*=-1; nn=n.copy(); mm=s.M[p]
            for m in np.unique(mm):
                q=np.flatnonzero(mm==m); a_=s.at[m]; c4=s.tx(a_,'col',uv[q],l[q]); al[q]=c4[:,:3];alpha[q]=c4[:,3]
                g=s.tx(a_,'glow',uv[q],l[q]); 
                if g is not None: gl[q]=g[:,:3]
                g=s.tx(a_,'orm',uv[q],l[q]); 
                if g is not None: orm[q]=g[:,:3]
                g=s.tx(a_,'nrm',uv[q],l[q])
                if g is not None and not flat:
                    g=g[:,:3]*2-1; tt=Tn[q]-n[q]*(Tn[q]*n[q]).sum(1,keepdims=True);tt/=np.maximum(1e-9,np.linalg.norm(tt,axis=1,keepdims=True));bb=Bn[q]-n[q]*(Bn[q]*n[q]).sum(1,keepdims=True);bb-=tt*(bb*tt).sum(1,keepdims=True);bb/=np.maximum(1e-9,np.linalg.norm(bb,axis=1,keepdims=True)); z=tt*g[:,:1]+bb*g[:,1:2]+n[q]*g[:,2:3]; nn[q]=z/np.maximum(1e-9,np.linalg.norm(z,axis=1,keepdims=True))
            cutv=np.array([s.cut.get(i,-1) for i in range(len(s.at))])[mm]; thru=alpha<cutv; sol=~thru; al=al*vc
            V_=-D[act]; ro=orm[:,1:2];me=orm[:,2:3]*.8; 
            def lit(L,c,sh=None):
                L=np.array(L,float);L/=np.linalg.norm(L); nl=np.maximum(0,nn@L)[:,None]
                if sh: r=s.rt.occ(P+n*.03,np.broadcast_to(L,P.shape).copy(),np.full(len(P),300.)); nl=nl*(r<0)[:,None]
                H_=V_+L;H_/=np.linalg.norm(H_,axis=1,keepdims=True); pw=2/np.maximum(.02,ro**4)-2; sp=(np.maximum(0,(nn*H_).sum(1))[:,None]**np.minimum(pw,400))*(pw+2)/8; F0=.04*(1-me)+al*me; return (al*(1-me)+F0*sp)*nl*np.array(c)
            hemi=(.5+.5*nn[:,1:2])
            if mode=='day': col=al*(hemi*np.array([.75,.8,1.])+(1-hemi)*np.array([.42,.32,.36]))*.9+lit((-.42,.75,.55),(2.3,1.9,1.45),True)+lit((.4,.3,-.8),(.6,.75,1.1))+gl*1.
            else: col=al*(hemi*np.array([.12,.16,.34])+(1-hemi)*np.array([.05,.05,.11]))+lit((-.3,.6,.7),(.16,.2,.36))+gl*1.25
            i=act[sol]; im[i]=col[sol]; act=act[thru]; O[act]=P[thru]+D[act]*1e-3
        if mode!='day': im=im*1.5
        im=im*(2.51*im+.03)/(im*(2.43*im+.59)+.14); im=np.clip(im,0,1)**(1/2.2); im=im.reshape(h,aa,w,aa,3).mean((1,3)); return Image.fromarray((im*255).astype('u1'))
def load(path):
    s=open(path).read(); return json.loads(s[len('export default '):].rstrip().rstrip(';'))
