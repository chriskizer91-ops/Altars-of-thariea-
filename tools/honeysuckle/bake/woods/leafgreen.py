from leafatlas import *; import os
def green():
    at=np.zeros((1280,2048,4),np.float32)
    def dn(p,n): t=load(p); q=t.copy(); q[...,:3]*=q[...,3:]; r=np.dstack([np.asarray(Image.fromarray(q[...,c]).resize((n,n),Image.LANCZOS)) for c in range(4)]).clip(0,None); r[...,:3]/=np.maximum(r[...,3:],1e-4); r[...,3]=r[...,3].clip(0,1); return r
    f=dn(W_+'dump/t19.png',1024); o=dn(W_+'dump/t20.png',1024); h=dn(W_+'dump/t1.png',240)
    f[...,:3]=soft(f[...,:3]*KG); o[...,:3]=soft(o[...,:3]*KG); h[...,:3]=soft(h[...,:3]*KG)
    at[:1024,:1024]=f; at[:1024,1024:]=o; at[1032:1272,8:248]=h
    y=np.linspace(0,1,232)[:,None]; x=np.linspace(-1,1,40)[None]; b=(.62+.38*np.abs(x)**.6)*(.86+.14*np.sin(x*9))*np.ones_like(y); b[:, 19:21]*=1.25
    at[1036:1268,264:304]=np.dstack([b*.95,b*1.,b*.9,np.ones_like(b)]).clip(0,1)     # a blade of sedge
    at[1036:1268,316:376]=np.dstack([np.ones((232,60))*c for c in (.95,.93,.9,1.)])   # a dried petal
    return at
BL=((268,1040,300,1264)); PT=(320,1040,372,1264); HZ=(8,1032,240,240)
if __name__=='__main__':
    at=green(); a=at[...,3]; rgb=fill(at[...,:3],a); at=np.dstack([rgb,a]); save(at,'leaf',q=84,aq=82); print(os.path.getsize(W_+'leaf.webp'))
    b=np.asarray(Image.open(W_+'bloom.png')).astype(np.float32)/255
    for q,aq in [(88,90),(80,75),(74,60),(66,50)]: Image.open(W_+'bloom.png').save(W_+'t.webp',quality=q,alpha_quality=aq,method=6,exact=True); print('bloom',q,aq,os.path.getsize(W_+'t.webp'))
    for q,aq in [(80,75),(74,60)]: Image.open(W_+'leaf.png').save(W_+'t.webp',quality=q,alpha_quality=aq,method=6,exact=True); print('leaf',q,aq,os.path.getsize(W_+'t.webp'))
