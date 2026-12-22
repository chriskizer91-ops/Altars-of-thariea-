import numpy as np, json
from lib import *
from rt import RT
from PIL import Image
D=R+'ext/'
_t={}
def tex(n,srgb=False):
    k=(n,srgb)
    if k not in _t:
        a=np.asarray(Image.open(D+f'tex/{n}.png').convert('RGB')).astype(np.float32)/255
        if srgb: a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
        _t[k]=a.astype(np.float32)
    return _t[k]
def flint(k='flint'):
    if k not in _t: _t[k]=(np.load(D+f'tex/{k}.npy').transpose(1,2,0).astype(np.float32)/255)
    return _t[k]
_mip={}
def mip(a,l):
    l=int(np.clip(round(l),0,9))
    if l<=0: return a
    k=(id(a),l)
    if k not in _mip:
        b=mip(a,l-1); b=b[:b.shape[0]//2*2,:b.shape[1]//2*2]; _mip[k]=(b[::2,::2]+b[1::2,::2]+b[::2,1::2]+b[1::2,1::2])/4
    return _mip[k]
def bil(a,uv,l=0):
    """wrap bilinear, uv with v=0 at the first row, l the mip"""
    a=mip(a,l)
    h,w=a.shape[:2]; x=uv[:,0]*w-.5; y=uv[:,1]*h-.5; x0=np.floor(x);y0=np.floor(y);fx=(x-x0)[:,None].astype(np.float32);fy=(y-y0)[:,None].astype(np.float32)
    x0=x0.astype(np.int64)%w;y0=y0.astype(np.int64)%h;x1=(x0+1)%w;y1=(y0+1)%h
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
def nz(a): return a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
import re
def kindof(n):
    if re.match(r'^(Old electrum|Engraved brass|Chased brass|Patinated bronze|Verdigris.*|Antique brass|Bellmetal|metal|gold|Copper shingles|Verdigris bronze)$',n): return 'GILT'
    if re.match(r'^(Storm slate|Grey violet granite|Black basalt|Carved limestone|Ridged obsidian)$',n): return 'WALL'
    if re.match(r'^(Honeysuckle • (heartwood|old bark)|Honey bark • sapwood|Weathered timber|Oiled walnut|oak|walnut)$',n): return 'OAK'
    if re.match(r'^(Iolite|Masonry|Dressed stone and oak|Masonry and timber|Shingled eaves|Old shingles|matte|marble|bone|stone|tile|Votive stone)$',n): return 'FINE'
    return None
HM={m['name']:m for m in json.load(open(D+'tex/hornmats.json'))}
# what shines at night: colour x strength, chosen so that hue is his emission and the pane still reads as his glass
GLOW={'pane':(1,.60,.03),'lamp':(1,.58,.045),'aura':(.13,.80,.86),'mist':(.28,.11,.85),'ice':(.07,.46,.66),'amethyst':(.24,.03,.85),
 'Stargold':(.55,.30,.05),'Candle amber':(1,.45,.06),'Star opal':(.13,.83,.90),'Amethyst heart':(.27,.02,1),'Violet glass':(.07,.01,.22),'Amber vessel':(1,.36,.03),
 'Lantern panes':(1,.46,.06),'Violet panes':(.30,.14,.95)}
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def shade(mid,P,N,vc,uv,T,Bt,relief=1.,joints=True,dens=1e9,uvd=0.):
    """his material at world points: albedo(linear), normal, rough, metal, glow(linear)"""
    m=T_mats[mid]; name=m['name']; n=len(P)
    alb=np.array(m['color'],np.float32)*(vc if m['vc'] else np.ones((n,3),np.float32)); rg=np.full(n,m['rough'],np.float32); mt=np.full(n,m['metal'] or 0,np.float32)
    if m.get('map') and '@' in m['map'] and uv is not None and not re.match('^[0-9a-f]{8}-',m['map']):
        b=m['map'].split('-')[0]; lt=np.log2(max(1,uvd*512/dens)); alb=alb*bil(tex(b+'-albedo',True),uv,lt); rg=rg*bil(tex(b+'-rough'),uv,lt-1)[:,1]
        sc=HM.get(name,{}).get('normalTexture',{}).get('scale',1); t=(bil(tex(b+'-normal'),uv,lt)*2-1); N=nz(N*t[:,2:3]+(T*t[:,0:1]+Bt*t[:,1:2])*sc)
    K=kindof(name)
    if K:
        if K=='GILT': mt=np.maximum(mt,.77);rg=np.minimum(rg,.37)
        if K=='WALL': mt[:]=.036;rg[:]=.83
        r=N**4;r/=np.maximum(1e-5,r.sum(1,keepdims=True)); s=P*(.76 if K=='GILT' else np.array([.61,.33,.61]) if K=='OAK' else .235)
        A=flint('fiber' if K=='OAK' else 'flint'); ls=np.log2(max(1,1024*(.76 if K=='GILT' else .5 if K=='OAK' else .235)/dens))
        tx=bil(A,s[:,[2,1]],ls);ty=bil(A,s[:,[0,2]],ls);tz=bil(A,s[:,[0,1]],ls);d=tx*r[:,0:1]+ty*r[:,1:2]+tz*r[:,2:3]
        w=bil(A,np.stack([s[:,0]*.13+s[:,2]*.08,s[:,1]*.23-s[:,2]*.085],1)); z=np.zeros(n)
        g=np.stack([z,tx[:,1]-.497,tx[:,0]-.497],1)*r[:,0:1]+np.stack([ty[:,0]-.497,z,ty[:,1]-.497],1)*r[:,1:2]+np.stack([tz[:,0]-.497,tz[:,1]-.497,z],1)*r[:,2:3]
        worn=ss(.52,.90,d[:,3]+.49*(w[:,3]-.48));cut=d[:,2]-.496;wd=w[:,2]-.5;k=1.
        if K=='GILT':
            pt=worn**2; a=(.39*pt)[:,None]; alb=alb*(1-a)+np.array([.093,.137,.103])*a; alb=alb*np.clip(.92+cut*.99+.39*wd,.41,1.43)[:,None]
            mt=mt+(.41-mt)*pt*.65; rg=np.clip(rg+.14*pt+.24*cut+.12*(w[:,3]-.5),.19,.72);k=.40
        elif K=='OAK':
            alb=alb*np.array([1.22,1.34,1.34])*np.clip(1+cut*1.76+.7*(w[:,2]-.51),.22,1.74)[:,None]; a=(.37*worn**2)[:,None];alb=alb*(1-a)+np.array([.088,.078,.04])*a
            rg=np.clip(.71-cut*.39+.11*worn,.35,.99);k=1.38
        else:
            alb=alb*np.clip(1.06+1.63*cut+.94*wd,.31,1.8)[:,None]
            if K=='WALL':
                L=alb@np.array([.29,.62,.09]); alb=(alb*(1-.33)+(L[:,None]*np.array([1.015,.99,.945]))*.33)*1.11
                if joints:
                    ax=(P[:,0]*N[:,2]-P[:,2]*N[:,0])*.413;ay=P[:,1]*.87;ax=ax+.5*(np.floor(ay)%2)
                    f=lambda q:np.abs((q+.017*cut)%1-.5); j=ss(.47,.496,np.maximum(f(ax),f(ay)))*(1-ss(.02,.23,np.abs(N[:,1])));alb=alb*(1-.41*j)[:,None]
            rg=np.clip(rg+.16*cut+.21*(w[:,3]-.5),.23,.96);k=1.34
        N=nz(N+relief*k*(g-N*(N*g).sum(1,keepdims=True)))
    gl=np.zeros((n,3),np.float32); q=GLOW.get(name)
    if q is not None:
        v=vc if m['vc'] else np.ones((n,3))
        lum=np.clip(v.max(1),.0,1.)[:,None]; gl=np.array(q)*lum
    return alb.astype(np.float32),N,rg,mt,gl.astype(np.float32)
T_mats=T['mats']
def bolder(p,k=1.8):
    """his window lattice is a hair wider than a texel: draw it k times as wide so it still reads from the ground"""
    q=p.reshape(-1,6,3).copy(); a,b,c,d=q[:,0],q[:,1],q[:,2],q[:,5]; w=np.linalg.norm(b-a,axis=1); L=np.linalg.norm(c-b,axis=1); same=(np.abs(q[:,3]-a).max(1)<1e-6)&(np.abs(q[:,4]-c).max(1)<1e-6); t=same&(w<.06)&(L>.4)
    e=(b-a)*(k-1)/2
    for i,s in((0,-1),(1,1),(2,1),(3,-1),(4,1),(5,-1)): q[t,i]+=s*e[t]
    return q.reshape(-1,3)
class High:
    """a soup of his meshes in one frame (his world units); items: (mesh index, [instance numbers] or None, extra matrix or None)"""
    def __init__(s,items):
        V=[];N=[];C=[];U=[];F=[];Mi=[];o=0
        for it in items:
            i,ks,X=(tuple(it)+(None,None))[:3]; m=M[i];g=geo(m['geo']);W=insts(m)
            if ks is not None: W=W[ks]
            p=g['position'].astype(float);p=bolder(p) if m['name']=='Masonry' else p;n=g['normal'].astype(float);f=g['idx'];vc=g['color'][:,:3] if 'color' in g else np.ones((len(p),3));uv=g.get('uv',np.zeros((len(p),2)))
            for w in W:
                if X is not None: w=X@w
                V.append(p@w[:3,:3].T+w[:3,3]);nn=nz(n@np.linalg.inv(w[:3,:3]));N.append(nn);C.append(vc);U.append(uv)
                F.append((f if np.linalg.det(w[:3,:3])>0 else f[:,[0,2,1]])+o);Mi.append(np.full(len(f),m['mats'][0]));o+=len(p)
        s.V=np.concatenate(V);s.N=np.concatenate(N).astype(np.float32);s.C=np.concatenate(C).astype(np.float32);s.U=np.concatenate(U).astype(np.float32);s.F=np.concatenate(F);s.M=np.concatenate(Mi).astype(np.int16)
        s.rt=RT(s.V,s.F)
    def at(s,pid,u,v,joints=True,relief=1.,dens=1e9):
        t=s.F[pid];a=u[:,None].astype(np.float32);b=v[:,None].astype(np.float32);c=1-a-b
        L=lambda q:q[t[:,0]]*c+q[t[:,1]]*a+q[t[:,2]]*b
        P=L(s.V);N=nz(L(s.N));C=L(s.C);U=L(s.U)
        e1=s.V[t[:,1]]-s.V[t[:,0]];e2=s.V[t[:,2]]-s.V[t[:,0]];Ng=nz(np.cross(e1,e2)); 
        N=np.where((N*Ng).sum(1,keepdims=True)<-.2,-N,N)
        d1=s.U[t[:,1]]-s.U[t[:,0]];d2=s.U[t[:,2]]-s.U[t[:,0]];dt=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];dt=np.where(np.abs(dt)<1e-12,1e-12,dt)[:,None]
        Tn=nz((e1*d2[:,1:2]-e2*d1[:,1:2])/dt);Bn=nz((e2*d1[:,0:1]-e1*d2[:,0:1])/dt)
        n=len(P);al=np.zeros((n,3),np.float32);No=np.zeros((n,3));rg=np.zeros(n,np.float32);mt=np.zeros(n,np.float32);gl=np.zeros((n,3),np.float32)
        for k in np.unique(s.M[pid]):
            q=np.flatnonzero(s.M[pid]==k); uvd=float(np.median(np.sqrt(np.abs(dt[q,0])/np.maximum(1e-9,np.linalg.norm(np.cross(e1[q],e2[q]),axis=1)))));al[q],No[q],rg[q],mt[q],gl[q]=shade(int(k),P[q],N[q],C[q],U[q],Tn[q],Bn[q],relief,joints,dens,uvd)
        return P,No,Ng,al,rg,mt,gl
