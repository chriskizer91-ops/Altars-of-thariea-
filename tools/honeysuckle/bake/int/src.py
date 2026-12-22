"""Source meshes as triangle soups with full material evaluation (his tile pictures + his 'relief' shader)."""
import json,struct,io
from PIL import Image
from load import *
R='/home/claude/work/honeytower/raw/'
ms=dict(meshes())
_b=open(R+'horn-bytes','rb').read(); _n=struct.unpack('<I',_b[:4])[0]; _j=json.loads(_b[4:4+_n])
def _s2l(a): return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def l2s(a): a=np.clip(a,0,None); return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
TEX={}
for im in _j['images']:
    v=_j['bufferViews'][im['bufferView']]; o=4+_n+v.get('byteOffset',0)
    a=np.asarray(Image.open(io.BytesIO(_b[o:o+v['byteLength']])).convert('RGB')).astype('f4')/255
    TEX[im['name']]=(_s2l(a) if im['name'].endswith('albedo') else a).astype('f4')
def _relief(f):
    d=np.fromfile(R+f,np.uint8); return (d.reshape(4,1024,1024).transpose(1,2,0).astype('f4')/255)
REL={'ROCK':_relief('flint-bytes'),'OAK':_relief('fiber-bytes')}
import re
def rkind(n):
    if re.match(r'^(Old electrum|Engraved brass|Chased brass|Patinated bronze|Verdigris.*|Antique brass|Bellmetal|metal|gold|Copper shingles|Verdigris bronze)$',n): return 'GILT'
    if re.match(r'^(Storm slate|Grey violet granite|Black basalt|Carved limestone|Ridged obsidian)$',n): return 'WALL'
    if re.match(r'^(Weathered timber|Oiled walnut|oak|walnut)$',n): return 'OAK'
    if re.match(r'^(Iolite|Masonry|matte|marble|bone|stone|tile|Votive stone)$',n): return 'FINE'
def samp(t,uv):
    h,w=t.shape[:2]; x=(uv[:,0]*w-.5); y=(uv[:,1]*h-.5); x0=np.floor(x).astype(np.int64); y0=np.floor(y).astype(np.int64); fx=(x-x0)[:,None].astype('f4'); fy=(y-y0)[:,None].astype('f4')
    a=t[y0%h,x0%w]*(1-fx)+t[y0%h,(x0+1)%w]*fx; b=t[(y0+1)%h,x0%w]*(1-fx)+t[(y0+1)%h,(x0+1)%w]*fx
    return a*(1-fy)+b*fy
MIP={}
def mip(name,t,l):
    if l<=0: return t
    k=(name,l)
    if k not in MIP:
        a=t
        for _ in range(l): a=(a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2])/4
        MIP[k]=a
    return MIP[k]
def sampm(name,t,uv,lod):
    l=int(max(0,min(round(lod),6))); return samp(mip(name,t,l),uv)
_cl={}
def clean(i,g):
    """his triangles without empty ones and without exact doubles"""
    if i not in _cl:
        f=g['index'].reshape(-1,3); q=np.round(g['position']/1e-4).astype(np.int64); _,w=np.unique(q,axis=0,return_inverse=True); w=w.ravel()[f]; ok=(w[:,0]!=w[:,1])&(w[:,1]!=w[:,2])&(w[:,0]!=w[:,2])
        r=np.argmin(w,1); c=np.stack([w[np.arange(len(w)),(r+k)%3] for k in range(3)],1); _,ix=np.unique(c,axis=0,return_index=True); k=np.zeros(len(f),bool); k[ix]=True; _cl[i]=f[k&ok]
    return _cl[i]
class Soup:
    """P,N (T,3,3) UV (T,3,2) C (T,3,3) mat (T,) src (T,) mesh id"""
    def __init__(s,sel,clip=None,xf=True):
        L=dict(P=[],N=[],UV=[],C=[],mat=[],src=[],ins=[])
        for e in sel:
            e=e if isinstance(e,tuple) else (e,)
            i=e[0]; m=ms[i]; g=geo(m['geo']); A=world(m) if xf else np.eye(4)[None]
            ks=range(len(A)) if len(e)<2 else e[1]
            idx=clean(m['geo'],g); p=g['position'].astype('f8'); n=g['normal'].astype('f8')
            c=g['color'][:,:3].astype('f8') if 'color' in g and M[m['mats'][0]]['vc'] else np.ones((len(p),3)); 
            uv=g['uv'].astype('f8') if 'uv' in g else np.zeros((len(p),2))
            ic=arr(*m['icol']).reshape(-1,3) if m.get('icol') else None
            for k in ks:
                a=A[k]; q=p@a[:3,:3].T+a[:3,3]; nn=n@np.linalg.inv(a[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
                ix=idx if np.linalg.det(a[:3,:3])>0 else idx[:,::-1]
                cc=c*ic[k] if ic is not None else c
                L['P'].append(q[ix]);L['N'].append(nn[ix]);L['UV'].append(uv[ix]);L['C'].append(cc[ix]);L['mat'].append(np.full(len(ix),m['mats'][0]));L['src'].append(np.full(len(ix),i));L['ins'].append(np.full(len(ix),k))
        for k in L: setattr(s,k,np.concatenate(L[k]) if L[k] else np.zeros((0,3,3)))
        if clip is not None: s.keep(clip(s.P.mean(1)))
    def keep(s,k):
        for a in ('P','N','UV','C','mat','src','ins'): setattr(s,a,getattr(s,a)[k])
        return s
    def cat(s,o):
        for a in ('P','N','UV','C','mat','src','ins'): setattr(s,a,np.concatenate([getattr(s,a),getattr(o,a)]))
        return s
    def tan(s):
        if hasattr(s,'T'): return
        e1=s.P[:,1]-s.P[:,0];e2=s.P[:,2]-s.P[:,0];d1=s.UV[:,1]-s.UV[:,0];d2=s.UV[:,2]-s.UV[:,0]
        det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; det=np.where(np.abs(det)<1e-12,1e-12,det)[:,None]
        s.T=(e1*d2[:,1:2]-e2*d1[:,1:2])/det; s.B=(e2*d1[:,0:1]-e1*d2[:,0:1])/det
        a3=np.linalg.norm(np.cross(e1,e2),axis=1); s.dens=np.sqrt(np.abs(det[:,0])/np.maximum(a3,1e-12))  # uv per metre
    def shade(s,t,b,pos=None,texel=.004,nmap=True):
        """t tri ids, b (n,3) barycentric -> albedo,emission(lin),rough,metal,normal (world)"""
        s.tan(); b=b.astype('f8'); B=b[:,:,None]
        n=(s.N[t]*B).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
        c=(s.C[t]*B).sum(1); uv=(s.UV[t]*B).sum(1); p=(s.P[t]*B).sum(1) if pos is None else pos
        al=np.zeros((len(t),3));em=np.zeros((len(t),3));ro=np.zeros(len(t));me=np.zeros(len(t)); nn=n.copy()
        for mi in np.unique(s.mat[t]):
            k=np.where(s.mat[t]==mi)[0]; m=M[mi]; a=c[k]*m['color']; r=np.full(len(k),m.get('rough') or .85); mt=np.full(len(k),m.get('metal') or 0.); nk=n[k]
            if m['map'] and not m['map'].startswith('d6'):
                nmn=m['map'].split('@')[0]; tx=TEX[nmn]; lod=np.log2(max(1e-6,np.median(s.dens[t[k]])*texel*tx.shape[0])); 
                a=a*sampm(nmn,tx,uv[k],lod); base=nmn.split('-')[0]
                tr=TEX[base+'-rough']; r=r*sampm(base+'-rough',tr,uv[k],lod-1)[:,1]
                if nmap:
                    tn=sampm(base+'-normal',TEX[base+'-normal'],uv[k],lod)*2-1
                    T_=s.T[t[k]];B_=s.B[t[k]]; T_=T_-nk*(T_*nk).sum(1,keepdims=True); B_=B_-nk*(B_*nk).sum(1,keepdims=True); T_=T_/(np.linalg.norm(T_,axis=1,keepdims=True)+1e-9);B_=B_/(np.linalg.norm(B_,axis=1,keepdims=True)+1e-9)
                    nk=T_*tn[:,:1]+B_*tn[:,1:2]+nk*tn[:,2:]; nk/=np.linalg.norm(nk,axis=1,keepdims=True)+1e-9
            rk=rkind(m['name'])
            if rk:
                q=(p[k]*2.04+[0,65,0]); fs={'GILT':[.76]*3,'OAK':[.61,.33,.61]}.get(rk,[.235]*3); sp=q*fs; tex=REL['OAK' if rk=='OAK' else 'ROCK']; w=nk**4; w/=w.sum(1,keepdims=True)+1e-9
                lod=np.log2(max(1e-6,texel*2.04*max(fs)*1024)); f=lambda uv:sampm('R'+('O' if rk=='OAK' else 'K'),tex,uv,lod)
                tx=f(sp[:,[2,1]]);ty=f(sp[:,[0,2]]);tz=f(sp[:,[0,1]]); D=tx*w[:,:1]+ty*w[:,1:2]+tz*w[:,2:]
                W=f(np.stack([sp[:,0]*.13+sp[:,2]*.08,sp[:,1]*.23-sp[:,2]*.085],1)); h=.497; z=np.zeros(len(k))
                g=np.stack([z,tx[:,1]-h,tx[:,0]-h],1)*w[:,:1]+np.stack([ty[:,0]-h,z,ty[:,1]-h],1)*w[:,1:2]+np.stack([tz[:,0]-h,tz[:,1]-h,z],1)*w[:,2:]
                ss=lambda e0,e1,x:(lambda u:u*u*(3-2*u))(np.clip((x-e0)/(e1-e0),0,1))
                worn=ss(.52,.90,D[:,3]+.49*(W[:,3]-.48)); cut=D[:,2]-.496; C_=lambda x:x[:,None]
                if rk=='GILT':
                    pt=worn*worn; a=a*(1-.39*C_(pt))+np.array([.093,.137,.103])*.39*C_(pt); a=a*C_(np.clip(.92+cut*.99+.39*(W[:,2]-.5),.41,1.43)); mt=np.maximum(mt,.77); mt=mt+(.41-mt)*pt*.65; r=np.clip(np.minimum(r,.37)+.14*pt+.24*cut+.12*(W[:,3]-.5),.19,.72); K=.40
                elif rk=='OAK':
                    a=a*[1.22,1.34,1.34]*C_(np.clip(1+cut*1.76+.7*(W[:,2]-.51),.22,1.74)); q2=.37*worn*worn; a=a*(1-C_(q2))+np.array([.088,.078,.04])*C_(q2); r=np.clip(.71-cut*.39+.11*worn,.35,.99); K=1.38
                else:
                    a=a*C_(np.clip(1.06+1.63*cut+.94*(W[:,2]-.5),.31,1.8)); r=np.clip(r+.16*cut+.21*(W[:,3]-.5),.23,.96); K=1.34
                if nmap: nk=nk+K*(g-nk*(nk*g).sum(1,keepdims=True)); nk/=np.linalg.norm(nk,axis=1,keepdims=True)+1e-9
            e=np.array(m.get('emissionFactor') or m['emissive'])*m['ei']; e=np.broadcast_to(e,a.shape).copy()
            if m.get('emissionFactor'): e=c[k]*m['ei']
            al[k]=a;em[k]=e;ro[k]=r;me[k]=mt;nn[k]=nk
        return al,em,ro,me,nn
