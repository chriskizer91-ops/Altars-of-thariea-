import numpy as np,json,subprocess,os
from PIL import Image
from lib import *
W_=D+'woods/'
DD=W_+'dump/'
FR=json.load(open(DD+'frame.json')); FB=np.fromfile(DD+'frame.bin',np.float32)
def frame_for(name,mat,count):
    for f in FR:
        if f['name']==name and f['mat']==mat and f['count']==count: return FB[f['off']//4:f['off']//4+count*4].reshape(-1,4)
def his(name,sel=None):
    out=[];seen=set()
    for i in find(name):
        if M[i]['geo'] in seen or (sel and M[i]['geo'] not in sel): continue
        seen.add(M[i]['geo']); g=geo(M[i]['geo']); mi=M[i]['mats'][0]
        f=frame_for(name,J['mats'][mi]['name'],len(g['position']))
        if f is not None: g['mycelialFrame']=f
        out.append((mi,g))
    return out
class Job:
    def __init__(s,name): s.f=W_+'tmp_'+name; s.b=[]; s.o=0; s.d=[]; s.v=[]; s.k={}
    def put(s,a):
        a=np.ascontiguousarray(a); r=[s.o,int(a.size)]; b=a.tobytes(); s.b.append(b); s.o+=len(b); return r
    def draw(s,attrs,idx,mat=-1,matrix=np.eye(4),**k):
        A={n:s.put(v.astype(np.float32))+[v.shape[1]] for n,v in attrs.items() if n!='idx'}
        s.d.append(dict(mat=mat,attrs=A,idx=s.put(np.asarray(idx).astype(np.uint32).reshape(-1)),matrix=np.asarray(matrix).T.reshape(-1).tolist(),**k))
    def hisdraw(s,name,matrix=np.eye(4),sel=None,**k):
        for mi,g in his(name,sel): s.draw(g,g['idx'],mi,matrix,**k)
    def part(s,name,matrix=np.eye(4),**k): s.d.append(dict(mat=-1,part=name,matrix=np.asarray(matrix).T.reshape(-1).tolist(),**k))
    def view(s,out,eye,at,fov,R,c,w=640,h=640,**k): s.v.append(dict(out=W_+out,eye=list(map(float,eye)),at=list(map(float,at)),fov=fov,R=R,c=list(map(float,c)),w=w,h=h,**k))
    def run(s,timeout=110,**k):
        open(s.f+'.bin','wb').write(b''.join(s.b) or b'\0'*4)
        json.dump(dict(draws=s.d,views=s.v,**k),open(s.f+'.json','w'),default=float)
        r=subprocess.run(['nice','-n','5','xvfb-run','-a','node','--max-old-space-size=3000',W_+'rend.mjs',s.f],capture_output=True,text=True,timeout=timeout,cwd='/home/claude/work/glkit')
        os.remove(s.f+'.bin'); print((r.stdout+r.stderr[-600:]).strip()[-1500:])
    def bake(s,w,h,dist=6.,timeout=110):
        o=s.f+'.raw'; s.run(timeout,bake=dict(w=w,h=h,dist=dist,out=o))
        a=np.fromfile(o,np.float32).reshape(4,h,w,4)[:,::-1]; os.remove(o); return a   # colour, normal+rough, emission+metal, position ; row 0 = v 1
def sheet(files,cols,out,labels=None):
    I=[Image.open(W_+f) for f in files]; w,h=I[0].size; S=Image.new('RGB',(cols*w,-(-len(I)//cols)*h))
    for i,x in enumerate(I): S.paste(x,(i%cols*w,i//cols*h))
    S.save(W_+out,quality=88)
