from hi import *; from bake import srgb,u8
from uniq import KS,KG,wallc
N=1024
def grid(n,wu,hu):
    x=(np.arange(n)+.5)/n*wu;y=-(np.arange(n)+.5)/n*hu; X,Y=np.meshgrid(x,y); return X.ravel(),Y.ravel()
def out(name,col,nx,ny,rg,mt,n):
    Image.fromarray(u8(srgb(col.reshape(n,n,3)))).save(D+f'out/{name}_col.png'); v=nz(np.stack([nx,ny,np.ones_like(nx)],1)); Image.fromarray(u8(v.reshape(n,n,3)*.5+.5)).save(D+f'out/{name}_nrm.png'); Image.fromarray(u8(np.stack([np.ones_like(rg),rg,mt],1).reshape(n,n,3))).save(D+f'out/{name}_orm.png'); print(name,col.mean(0),col.max(0))
F_=flint()
def stone(name,wu,hu,joint,fl):
    x,y=grid(N,wu,hu); uv=np.stack([x/wu*fl[0],y/hu*fl[1]],1); d=bil(F_,uv); cut=d[:,2]-.496; m=np.clip(1.06+1.63*cut+.35*(d[:,3]-.47),.31,1.8)
    b=mip(tex('basalt-albedo',True),0); bb=bil(b,np.stack([x/wu,y/hu],1)); bb=1+(bb/bb.mean(0)-1)*.8; c=m[:,None]*bb*KS; gx,gy=d[:,0]-.497,d[:,1]-.497; nxx,nyy=1.34*gx,1.34*gy; rg=np.clip(.83+.16*cut+.21*(d[:,3]-.5),.23,.96)
    if joint:
        ax=x*.413;ay=y*.87;ax=ax+.5*(np.floor(ay)%2); f=lambda q:np.abs((q+.017*cut)%1-.5); q=np.maximum(f(ax),f(ay)); j=ss(.47,.496,q); c=c*(1-.46*j)[:,None]
        # a little bevel at the joints so they catch the lamps
        g=ss(.455,.49,q); fx=f(ax)>f(ay); sx=np.sign((ax+.017*cut)%1-.5);sy=np.sign((ay+.017*cut)%1-.5); nxx=nxx+.35*g*fx*sx;nyy=nyy+.35*g*(~fx)*sy
        # and each block its own shade
        r=np.random.default_rng(5).random((4,2)); bx=np.floor(ax+.5).astype(int)%2;by=np.floor(ay+.5).astype(int)%4; c=c*(.88+.24*r[by,bx])[:,None]
    out(name,c,nxx,nyy,rg,np.full(len(x),.036),N)
stone('wall',2/.413,4/.87,True,(1,1)); stone('stone',1/.235,1/.235,False,(1,1))
x,y=grid(N,2/.76,2/.76); d=bil(F_,np.stack([x*.76,y*.76],1)); w=bil(F_,np.stack([x*.76/2,y*.76/2],1)); cut=d[:,2]-.496; worn=ss(.52,.90,d[:,3]+.49*(w[:,3]-.48)); pt=worn**2; el=np.array([.76,.376,.0704]); a=(.39*pt)[:,None]
al=(el*(1-a)+np.array([.093,.137,.103])*a)*np.clip(.92+cut*.99+.39*(w[:,2]-.5),.41,1.43)[:,None]; c=np.minimum(al/el,1.5)*KG*.62/.62; c[:,2]=np.minimum(c[:,2],1.4)
out('gold',np.minimum(c,1.),.40*(d[:,0]-.497),.40*(d[:,1]-.497),np.clip(.37+.14*pt+.24*cut+.12*(w[:,3]-.5),.19,.72),.77+(.41-.77)*pt*.65,N)
