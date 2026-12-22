import numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
class RT:
    def __init__(s,v,f):
        s.scene=rtcs.EmbreeScene(); s.v=v.astype(np.float32); s.f=f.astype(np.int32); s.m=TriangleMesh(s.scene,s.v,s.f)
    def hit(s,o,d,far=None):
        r=s.scene.run(o.astype(np.float32),d.astype(np.float32),query='INTERSECT',output=1,**({} if far is None else {'dists':far.astype(np.float32)}))
        return r['primID'],r['u'],r['v'],r['tfar']
    def occ(s,o,d,far):
        r=s.scene.run(o.astype(np.float32),d.astype(np.float32),dists=far.astype(np.float32),query='OCCLUDED')
        return r
def raster(items,eye,tgt,fov=40,w=640,h=640,aa=2,bg=(.55,.6,.65),light=(-.4,.7,.6),**k):
    from PIL import Image
    V=np.concatenate([a[0] for a in items]);N=np.concatenate([a[1] for a in items]);C=np.concatenate([np.broadcast_to(a[2],a[0].shape) for a in items])
    o=0;F=[]
    for a in items: F.append(a[3]+o);o+=len(a[0])
    F=np.concatenate(F); r=RT(V,F)
    e=np.array(eye,float);f=np.array(tgt,float)-e;f/=np.linalg.norm(f);s=np.cross(f,(0,1,0));s/=np.linalg.norm(s);u=np.cross(s,f)
    W,H=w*aa,h*aa;t=np.tan(np.radians(fov)/2);x=((np.arange(W)+.5)/W*2-1)*t*w/h;y=(1-(np.arange(H)+.5)/H*2)*t
    X,Y=np.meshgrid(x,y);D=(X[...,None]*s+Y[...,None]*u+f).reshape(-1,3);D/=np.linalg.norm(D,axis=1,keepdims=True)
    p,uu,vv,tf=r.hit(np.broadcast_to(e,D.shape).copy(),D); im=np.tile(np.array(bg),(len(D),1)); ok=p>=0
    T=F[p[ok]];a=uu[ok][:,None];b=vv[ok][:,None];n=N[T[:,0]]*(1-a-b)+N[T[:,1]]*a+N[T[:,2]]*b;c=C[T[:,0]]*(1-a-b)+C[T[:,1]]*a+C[T[:,2]]*b
    n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True));dv=(n*-D[ok]).sum(1);n[dv<0]*=-1;L=np.array(light);L=L/np.linalg.norm(L)
    d=.35+.4*np.maximum(0,n@L)+.35*np.abs(dv);q=c*d[:,None]*1.6;q=q/(q+.6)*1.3;im[ok]=np.clip(q,0,1)**(1/2.2)
    im=im.reshape(h,aa,w,aa,3).mean((1,3));return Image.fromarray((im*255).astype('u1'))
