import moderngl,numpy as np,sys
from PIL import Image
from load import *
VS='''#version 330
uniform mat4 vp; in vec3 p; in vec3 n; in vec3 c; out vec3 N,C,P; void main(){N=n;C=c;P=p;gl_Position=vp*vec4(p,1);}'''
FS='''#version 330
in vec3 N,C,P; out vec4 o; uniform vec3 eye; void main(){vec3 n=normalize(N); if(!gl_FrontFacing) n=-n; vec3 v=normalize(eye-P); float d=.35+.45*max(0.,dot(n,normalize(vec3(.4,.8,.5))))+.4*max(0.,dot(n,v)); o=vec4(pow(clamp(C*d,0.,1.),vec3(1/2.2)),1);}'''
MAPAVG={'gold':(.45,.3,.12)}
def soup(sel,xf=True,clip=None):
    """sel: iterable of (i,m) or (i,m,instance list) -> pos,nor,col triangle soup"""
    P=[];N=[];C=[]
    for e in sel:
        i,m=e[0],e[1]; g=geo(m['geo']); A=world(m) if xf else np.eye(4)[None]
        if len(e)>2: A=A[e[2]]
        mt=M[m['mats'][0]]
        p=g['position'].astype(float); n=g['normal'].astype(float); 
        c=np.ones((len(p),3))*mt['color']
        if mt.get('vc') and 'color' in g: c=c*g['color'][:,:3]
        em=np.array(mt.get('emissionFactor') or mt['emissive'])*mt['ei']
        if mt.get('emissionFactor'): em=em*g['color'][:,:3]
        c=c+em; idx=g['index']
        for a in A:
            q=p@a[:3,:3].T+a[:3,3]; nn=n@np.linalg.inv(a[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            P.append(q[idx]);N.append(nn[idx]);C.append(c[idx])
    P=np.concatenate(P);N=np.concatenate(N);C=np.concatenate(C)
    if clip is not None:
        t=P.reshape(-1,3,3).mean(1); k=np.repeat(clip(t),3); P,N,C=P[k],N[k],C[k]
    return P.astype('f4'),N.astype('f4'),C.astype('f4')
def look(eye,tgt,up=(0,1,0)):
    e=np.array(eye,float);f=np.array(tgt,float)-e;f/=np.linalg.norm(f);s=np.cross(f,up);s/=np.linalg.norm(s);u=np.cross(s,f)
    m=np.eye(4);m[0,:3]=s;m[1,:3]=u;m[2,:3]=-f;m[:3,3]=-m[:3,:3]@e;return m
def persp(fov,a,n=.03,f=400):
    t=1/np.tan(np.radians(fov)/2);m=np.zeros((4,4));m[0,0]=t/a;m[1,1]=t;m[2,2]=(f+n)/(n-f);m[2,3]=2*f*n/(n-f);m[3,2]=-1;return m
_ctx=None
def ctx():
    global _ctx
    if _ctx is None: _ctx=moderngl.create_context(standalone=True)
    return _ctx
def shoot(s,cams,out,w=640,h=480,cols=2,bg=(.25,.27,.33)):
    c=ctx(); pr=c.program(VS,FS); d=np.concatenate(s,1).astype('f4'); vao=c.vertex_array(pr,[(c.buffer(d.tobytes()),'3f 3f 3f','p','n','c')])
    fb=c.framebuffer(c.renderbuffer((w,h),samples=4),c.depth_renderbuffer((w,h),samples=4)); f2=c.simple_framebuffer((w,h)); ims=[]
    for eye,tgt,fov in cams:
        fb.use();c.enable(moderngl.DEPTH_TEST);fb.clear(*bg,1); V=persp(fov,w/h)@look(eye,tgt); pr['vp'].write(V.T.astype('f4').tobytes()); pr['eye']=tuple(map(float,eye)); vao.render(); c.copy_framebuffer(f2,fb)
        ims.append(Image.frombytes('RGB',(w,h),f2.read(components=3)).transpose(1))
    r=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*r))
    for i,im in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h))
    S.save(out,quality=88)
