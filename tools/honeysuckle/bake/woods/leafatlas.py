import numpy as np; from PIL import Image; from scipy import ndimage as nd; from job import W_
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
def load(p): a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; return np.dstack([lin(a[...,:3]),a[...,3]])
def over(b,f): a=f[...,3:]+b[...,3:]*(1-f[...,3:]); return np.dstack([(f[...,:3]*f[...,3:]+b[...,:3]*b[...,3:]*(1-f[...,3:]))/np.maximum(a,1e-5),a])
def dim(t,k,hue=(1,1,1)): t=t.copy(); t[...,:3]*=k*np.array(hue); return t
def shift(t,dy=0,dx=0,sc=1.):
    n=t.shape[0]
    if sc!=1.:
        m=int(n*sc); p=t.copy(); p[...,:3]*=p[...,3:]; im=np.dstack([np.asarray(Image.fromarray(p[...,c]).resize((m,m),Image.LANCZOS)) for c in range(4)]).clip(0,1); im[...,:3]/=np.maximum(im[...,3:],1e-4)
        o=np.zeros_like(t); x=(n-m)//2+dx; y=dy; y0,x0=max(y,0),max(x,0); y1,x1=min(y+m,n),min(x+m,n); o[y0:y1,x0:x1]=im[y0-y:y1-y,x0-x:x1-x]; return o
    return np.roll(t,(dy,dx),(0,1))
def fill(rgb,a):  # colour under the see-through pixels = nearest leaf, blurred: no dark rims in the small mips
    i=nd.distance_transform_edt(a<.5,return_distances=False,return_indices=True); f=rgb[i[0],i[1]]
    w=(a>.5).astype(np.float32); s=np.dstack([nd.gaussian_filter(f[...,c],3) for c in range(3)]); return np.where(a[...,None]>.35,rgb,s)
def save(atlas,name,q=88,aq=90):
    im=np.dstack([srgb(atlas[...,:3].clip(0,1)),atlas[...,3].clip(0,1)]); im=Image.fromarray((im*255+.5).astype(np.uint8),'RGBA'); im.save(W_+name+'.webp',quality=q,alpha_quality=aq,method=6,exact=True); im.save(W_+name+'.png'); return im
def place(atlas,t,x,y,w,h,pad=8):
    p=t.copy(); p[...,:3]*=p[...,3:]; r=np.dstack([np.asarray(Image.fromarray(p[...,c].astype(np.float32)).resize((w-2*pad,h-2*pad),Image.LANCZOS)) for c in range(4)]).clip(0,None); r[...,:3]/=np.maximum(r[...,3:],1e-4)
    atlas[y+pad:y+h-pad,x+pad:x+w-pad]=np.dstack([r[...,:3],r[...,3].clip(0,1)])
soft=lambda x,k=.72:np.where(x<k,x,k+(1-k)*(1-np.exp(-(x-k)/(1-k))))
KB=1.5   # picture brightened by this; the vertex colours are divided by it
KG=1.75
def bloom():
    A=load(W_+'dump/t18.png'); T=[A[r*1024:r*1024+1024,c*1024:c*1024+1024] for r in range(3) for c in range(3)]
    rng=np.random.default_rng(5); yy=np.linspace(0,1,1024)[:,None]; xx=np.arange(1024)
    edge=.955-.035*np.abs(nd.gaussian_filter1d(rng.normal(size=1024),14)*6).clip(0,1.6)[None,:]
    for i in (2,4,5):  # two of his sprays run off the cell: round that corner off
        m=np.clip((edge-yy)*60,0,1); mid=np.abs(np.linspace(-1,1,1024))[None,:]<.35; T[i]=T[i].copy(); T[i][...,3]*=np.where(mid,1,m)
    f=lambda t:t[:,::-1]
    blue=(.86,.92,1.18)
    F=[None]*9
    F[3]=over(over(dim(f(T[5]),.42,blue),dim(T[3],.72)),T[4])                 # full violet spray
    F[4]=over(over(dim(f(T[4]),.40,blue),dim(f(T[3]),.70)),T[5])              # full violet spray, looser rim
    F[5]=over(over(dim(T[4],.42,blue),dim(f(T[1]),.75)),f(T[3]))              # airy one with a few leaves
    F[2]=over(over(dim(f(T[4]),.40,blue),dim(f(T[1]),.7)),T[2])                # leaves and buds
    F[8]=over(dim(shift(f(T[8]),40,20,.9),.50,blue),T[8])                      # curtain of nine, a second row behind
    F[7]=over(over(dim(shift(f(T[8]),0,0,.84),.45,blue),dim(shift(f(T[7]),0,-36,.94),.62)),T[7])
    F[6]=over(over(dim(shift(T[8],10,-60,.8),.5,blue),dim(shift(f(T[7]),30,60,.86),.72)),shift(T[8],0,30,.97))
    n=2048; at=np.zeros((n,n,4),np.float32); c=682
    for i in range(2,9):
        r,q=divmod(i,3); t=F[i].copy(); t[...,:3]=soft(t[...,:3]*KB); place(at,t,q*c+1,r*c+1,c,c)
    return at,T
def rosette(T,seed,green):
    '''the bunch seen from outside: sprays fanned round a middle, darker the deeper they lie'''
    rng=np.random.default_rng(seed); n=1024; out=np.zeros((n,n,4),np.float32)
    def put(t,ang,sc,r0,k):
        nonlocal out
        m=int(n*sc); p=t.copy(); p[...,:3]*=p[...,3:]; big=np.zeros((2*m,2*m,4),np.float32)
        q=np.dstack([np.asarray(Image.fromarray(p[...,c]).resize((m,m),Image.LANCZOS)) for c in range(4)]); big[0:m,m//2:m//2+m]=q   # root in the middle of big
        R=np.dstack([np.asarray(Image.fromarray(big[...,c]).rotate(-np.degrees(ang),Image.BICUBIC)) for c in range(4)]).clip(0,None); R[...,:3]/=np.maximum(R[...,3:],1e-4); R[...,3]=R[...,3].clip(0,1); R[...,:3]*=k
        cx=int(n/2+np.sin(ang)*r0*n); cy=int(n/2-np.cos(ang)*r0*n); y0,x0=cy-m,cx-m; a,b=max(0,y0),max(0,x0); c_,d=min(n,y0+2*m),min(n,x0+2*m)
        out[a:c_,b:d]=over(out[a:c_,b:d],R[a-y0:c_-y0,b-x0:d-x0])
    f=lambda t:t[:,::-1]; V=[T[4],T[5],f(T[3]),f(T[5]),T[3]]; Gr=[T[2],f(T[2]),T[1]]
    for cnt,sc,r0,k,pg in [(7,.485,.0,.34,.35),(6,.47,.0,.56,.35),(6,.42,-.01,.84,.3),(5,.33,-.03,1.02,.2),(3,.29,-.12,1.12,.0)]:
        o=rng.random()*6.28
        for i in range(cnt): 
            t=Gr[rng.integers(3)] if rng.random()<pg*green else V[rng.integers(5)]; put(t,o+i*6.283/cnt+rng.normal()*.12,sc*rng.uniform(.9,1.07),r0,k*rng.uniform(.88,1.12))
    return out
if __name__=='__main__':
    at,T=bloom()
    for i,(sd,g) in enumerate([(11,.6),(23,2.2)]):
        t=rosette(T,sd,g); t[...,:3]=soft(t[...,:3]*KB*1.05); place(at,t,i*682+1,1,682,682)
    at[...,:3]=fill(at[...,:3],at[...,3]); save(at,'bloom'); print(__import__('os').path.getsize(W_+'bloom.webp'))
    S=Image.new('RGBA',(2048,2048),(50,65,50,255)); im=Image.fromarray((np.dstack([srgb(at[...,:3].clip(0,1)),at[...,3]])*255).astype(np.uint8),'RGBA'); S.alpha_composite(im); S.convert('RGB').resize((1400,1400)).save(W_+'bloom0.jpg')
