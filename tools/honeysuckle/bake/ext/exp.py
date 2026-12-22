import numpy as np, base64, io, json
from PIL import Image
S_=1/2.04
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def part(name,atlas,P,N,UV,F,inst=None,col=None,icol=None,lod=0,uvs=1.,**k):
    P=np.asarray(P,float);F=np.asarray(F)
    used=np.unique(F); mp=np.full(len(P),-1); mp[used]=np.arange(len(used)); P,N,UV=P[used],np.asarray(N)[used],np.asarray(UV)[used]; col=None if col is None else np.asarray(col)[used]; F=mp[F]
    # order the triangles for the vertex cache a little: as they come (patch by patch) is fine
    lo=P.min(0);s=np.maximum(1e-6,P.max(0)-lo); d=dict(name=name,atlas=atlas,tris=int(len(F)),q=[float(round(x,6)) for x in(*lo,*s)])
    d['pos']=b64(np.round((P-lo)/s*65535).astype('<u2')); d['uv']=b64(np.round(np.clip(UV/uvs,0,1)*65535).astype('<u2'))
    n=np.zeros((len(P),4),np.int8);n[:,:3]=np.round(np.clip(N,-1,1)*127); d['nor']=b64(n)
    if uvs!=1: d['uvs']=uvs
    if col is not None: c=np.ones((len(P),4))*255;c[:,:col.shape[1]]=np.clip(col,0,1)*255;d['col']=b64(np.round(c).astype(np.uint8))
    i32=int(len(P)>65535); d['idx']=b64(F.astype('<u4' if i32 else '<u2')); d['i32']=i32
    if inst is not None: d['inst']=b64(np.asarray(inst,float).transpose(0,2,1).astype('<f4'));d['n']=len(inst)
    if icol is not None: d['icol']=b64(np.round(np.clip(icol,0,1)*255).astype(np.uint8)) if 0 else b64(np.asarray(icol).astype('<f4'))
    d['lod']=lod; d.update(k); return d
def webp(im,q): f=io.BytesIO(); im.save(f,'WEBP',quality=q,method=5); return f.getvalue()
def pic(path,q,size=None):
    im=Image.open(path).convert('RGB')
    if size and im.size!=size: im=im.resize(size,Image.LANCZOS)
    b=webp(im,q); print(path,im.size,q,round(len(b)/1e3),'KB'); return 'data:image/webp;base64,'+base64.b64encode(b).decode()
def G(W):   # his units -> game metres
    W=np.asarray(W,float); return np.diag([S_,S_,S_,1.])@W
def write(path,name,meta,maps,parts):
    s='export default '+json.dumps(dict(v=1,name=name,meta=meta,maps=maps,parts=parts),separators=(',',':')); open(path,'w').write(s); print(path,round(len(s)/1e6,2),'MB')
