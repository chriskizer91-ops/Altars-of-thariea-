import moderngl,numpy as np,json,re
from PIL import Image
from lib import *
DD=D+'woods/dump/'
MJ=json.load(open(DD+'mats.json')); TX={t['id']:t for t in MJ['tex']}
MAT={}   # xw mat index -> dumped material (same order in the wood)
for m in MJ['mats']:
    if m['wood']: MAT.setdefault(m['i'],m)
FR=json.load(open(DD+'frame.json')); FB=np.fromfile(DD+'frame.bin',np.float32)
def frame_for(name,mat,count):
    for f in FR:
        if f['name']==name and f['mat']==mat and f['count']==count: return FB[f['off']//4:f['off']//4+count*4].reshape(-1,4)
    return None
class HisGL:
    def __init__(s):
        s.ctx=moderngl.create_context(standalone=True,backend='egl') if 0 else moderngl.create_standalone_context()
        s.tex={}; s.progs={}
        c=s.ctx
        s.white=c.texture((1,1),4,b'\xff'*4)
    def texture(s,tid):
        if tid in s.tex: return s.tex[tid]
        t=TX[tid]; c=s.ctx
        if t.get('png'):
            im=Image.open(DD+tid+'.png').convert('RGBA')
            if t['flipY']: im=im.transpose(Image.FLIP_TOP_BOTTOM)
            a=im.tobytes(); srgb=t['cs']=='srgb'
            x=c.texture(im.size,4,a,internal_format=0x8C43 if srgb else None)
        elif t['raw']=='Uint8Array':
            x=c.texture((t['w'],t['h']),4,open(DD+tid+'.raw','rb').read())
        else:
            x=c.texture((t['w'],t['h']),2,open(DD+tid+'.raw','rb').read(),dtype='f2')
        x.build_mipmaps(); x.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR); x.anisotropy=8
        rep=t['wrap']==1000; x.repeat_x=x.repeat_y=rep
        s.tex[tid]=x; return x
    def prog(s,mi,bake=False,dist=None):
        k=(mi,bake,dist)
        if k in s.progs: return s.progs[k]
        m=MAT[mi]; f=open(DD+m['frag']).read(); v=open(DD+m['vert']).read()
        i=f.rindex('}'); 
        f=f[:i]+'''
 vec3 oN=normalize(normal)*mat3(viewMatrix);
 pc_fragColor=vec4(diffuseColor.rgb,1.); oNrm=vec4(oN,ROUGH); oEmi=vec4(EMI,METAL); oPos=vec4(cameraPosition-vViewPosition*mat3(viewMatrix),1.);
}'''
        lam='MeshLambertMaterial' in f[:4000] and '#define LAMBERT' in f
        f=f.replace('ROUGH','.9' if lam else 'roughnessFactor').replace('METAL)','0.)' if lam else 'metalnessFactor)').replace('vec4(EMI','vec4(totalEmissiveRadiance')
        f=f.replace('layout(location = 0) out highp vec4 pc_fragColor;','layout(location = 0) out highp vec4 pc_fragColor;\nlayout(location = 1) out highp vec4 oNrm;layout(location = 2) out highp vec4 oEmi;layout(location = 3) out highp vec4 oPos;')
        if dist: f=re.sub(r'length\(\s*vViewPosition\s*\)','%.2f'%dist,f)
        if bake:
            i=v.rindex('}'); v=v[:i]+' gl_Position=vec4(bakeUv*2.-1.,0.,1.);\n}'
            v=v.replace('attribute vec3 position;','attribute vec3 position;\nattribute vec2 bakeUv;',1)
        p=s.ctx.program(vertex_shader=v,fragment_shader=f)
        s.progs[k]=p; return p
    def setu(s,p,mi,Mm,view,proj,cam):
        m=MAT[mi]; u=m['u']; unit=1
        s.white.use(0)
        for n in p:
            x=p[n]
            if not isinstance(x,moderngl.Uniform): continue
            q=u.get(n)
            try:
                if isinstance(q,dict):
                    if q.get('tex'): s.texture(q['tex']).use(unit); x.value=unit; unit+=1
                elif isinstance(q,list): x.value=tuple(q)
                elif q is not None: x.value=q
            except Exception as e: pass
        def w(n,a):
            if n in p: p[n].write(np.asarray(a,np.float32).T.tobytes())
        MV=view@Mm
        w('modelMatrix',Mm);w('modelViewMatrix',MV);w('viewMatrix',view);w('projectionMatrix',proj)
        w('normalMatrix',np.linalg.inv(MV[:3,:3]).T)
        if 'cameraPosition' in p: p['cameraPosition'].value=tuple(map(float,cam))
    def vao(s,p,at,idx,inst=np.eye(4)):
        c=s.ctx; con=[]
        nv=len(at['position'])
        for n in p:
            x=p[n]
            if not isinstance(x,moderngl.Attribute): continue
            if n=='instanceMatrix': con.append((c.buffer(np.asarray(inst,np.float32).T.tobytes()),'16f/i',n)); continue
            if n.startswith('gl_'): continue
            a=at.get(n)
            d=x.dimension
            if a is None: a=np.ones((nv,d),np.float32) if n in('color','instanceColor') else np.zeros((nv,d),np.float32)
            if a.shape[1]<d: a=np.concatenate([a,np.ones((nv,d-a.shape[1]),np.float32)],1)
            a=a[:,:d]
            con.append((c.buffer(np.ascontiguousarray(a,np.float32).tobytes()),'%df'%d,n))
        return c.vertex_array(p,con,c.buffer(np.ascontiguousarray(idx,np.uint32).tobytes()),index_element_size=4)
def look(eye,at,up=(0,1,0)):
    eye=np.array(eye,float);f=np.array(at,float)-eye;f/=np.linalg.norm(f);r=np.cross(f,up);r/=np.linalg.norm(r);u=np.cross(r,f)
    M_=np.eye(4);M_[0,:3]=r;M_[1,:3]=u;M_[2,:3]=-f;M_[:3,3]=-M_[:3,:3]@eye;return M_
def persp(fov,a,n,f):
    t=1/np.tan(np.radians(fov)/2);return np.array([[t/a,0,0,0],[0,t,0,0],[0,0,(f+n)/(n-f),2*f*n/(n-f)],[0,0,-1,0]])
def ortho(r,n,f): return np.array([[1/r,0,0,0],[0,1/r,0,0],[0,0,2/(n-f),(f+n)/(n-f)],[0,0,0,1]])
LIT_F='''#version 330
in vec2 q; out vec4 o; uniform sampler2D A,N,E,P,S,Z; uniform mat4 LS; uniform vec3 sun,sunc,hs,hg,eye,bg; uniform float emi; uniform vec2 px; uniform mat4 VP; uniform float aor;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec4 p=texture(P,q); if(p.w<.5){o=vec4(bg,1);return;}
 vec3 a=texture(A,q).rgb; vec4 n=texture(N,q); vec3 nn=normalize(n.xyz+1e-6); vec4 e=texture(E,q);
 vec4 l=LS*vec4(p.xyz+nn*.12*aor,1.); vec3 c=l.xyz*.5+.5; float s=0.; for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=(texture(S,c.xy+vec2(i,j)*1.2/2048.).r+.0015>c.z)?1.:0.; s/=9.;
 float ao=0.; float r0=h(gl_FragCoord.xy)*6.28; for(int i=0;i<12;i++){float t=r0+float(i)*2.4,rr=aor*(float(i)+.6)/12.; vec3 d=normalize(vec3(cos(t),.3,sin(t))+nn*1.); vec4 w=VP*vec4(p.xyz+d*rr,1.); vec2 uv=w.xy/w.w*.5+.5; vec4 pp=texture(P,uv); if(pp.w>.5){float dz=distance(eye,p.xyz+d*rr)-distance(eye,pp.xyz); if(dz>.02*aor&&dz<aor*1.5)ao+=1.;}} ao=1.-ao/12.*.8;
 vec3 v=normalize(eye-p.xyz),hv=normalize(v+sun); float nl=max(dot(nn,sun),0.); float g=max(n.w,.15),k=exp2(10.*(1.-g)); vec3 f0=mix(vec3(.04),a,e.w); vec3 dif=a*(1.-e.w*.8);
 vec3 col=dif*(sunc*nl*s+mix(hg,hs,nn.y*.5+.5)*ao)+f0*sunc*s*nl*pow(max(dot(nn,hv),0.),k)*(k*.12)+f0*mix(hg,hs,reflect(-v,nn).y*.5+.5)*(1.-g*.6)*ao*1.2+e.rgb*emi;
 o=vec4(pow(aces(col),vec3(1./2.2)),1); }'''
class View:
    """shared picture maker: draw(cb) with cb(view,proj,eye) drawing into the four targets"""
    def __init__(s,ctx,w,h,ss=2):
        s.c=ctx;s.w,s.h=w*ss,h*ss;s.ss=ss
        mk=lambda:ctx.texture((s.w,s.h),4,dtype='f2')
        s.t=[mk(),mk(),mk(),ctx.texture((s.w,s.h),4,dtype='f4')]
        for t in s.t: t.filter=(moderngl.NEAREST,moderngl.NEAREST)
        s.f=ctx.framebuffer(s.t,ctx.depth_renderbuffer((s.w,s.h)))
        s.sd=ctx.depth_texture((2048,2048)); s.sd.compare_func=''; s.sd.filter=(moderngl.NEAREST,moderngl.NEAREST)
        s.sf=ctx.framebuffer([ctx.texture((2048,2048),4,dtype='f2') for _ in range(3)]+[ctx.texture((2048,2048),4,dtype='f4')],s.sd)
        s.o=ctx.framebuffer([ctx.texture((s.w,s.h),4)])
        s.p=ctx.program(vertex_shader='#version 330\nin vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0,1);}',fragment_shader=LIT_F)
        s.va=ctx.vertex_array(s.p,[(ctx.buffer(np.array([-1,-1,3,-1,-1,3],np.float32).tobytes()),'2f','a')])
    def render(s,cb,eye,at,fov,R,center,night=False,bg=None,emi=1.,near=.05,far=2000,aor=1.):
        c=s.c; c.enable(moderngl.DEPTH_TEST); c.disable(moderngl.CULL_FACE)
        sun=np.array([.45,.75,.55]) if not night else np.array([-.4,.8,.3]); sun/=np.linalg.norm(sun)
        L=look(np.array(center)+sun*R*3,center,(0,1,0.01)); LP=ortho(R,R*.5,R*6)
        s.sf.use(); s.sf.clear(depth=1.); cb(L,LP,np.array(center)+sun*R*3)
        V=look(eye,at); P=persp(fov,s.w/s.h,near,far)
        s.f.use(); s.f.clear(0,0,0,0,depth=1.); cb(V,P,np.array(eye,float))
        s.o.use(); c.disable(moderngl.DEPTH_TEST)
        for i,t in enumerate(s.t): t.use(i)
        s.sd.use(4)
        p=s.p
        for i,n in enumerate(['A','N','E','P','S']):
            if n in p: p[n].value=i
        for n,v in dict(LS=(LP@L).T,VP=(P@V).T).items(): p[n].write(v.astype(np.float32).tobytes())
        day=dict(sunc=(3.6,3.3,2.85),hs=(.95,1.1,1.35),hg=(.42,.4,.34),bg=bg or (.42,.55,.7))
        nit=dict(sunc=(.16,.2,.42),hs=(.10,.13,.30),hg=(.05,.05,.10),bg=bg or (.03,.045,.10))
        for n,v in (nit if night else day).items(): p[n].value=v
        p['sun'].value=tuple(sun); p['eye'].value=tuple(map(float,eye)); p['emi'].value=emi; p['aor'].value=aor
        s.va.render(moderngl.TRIANGLES,3)
        im=Image.frombytes('RGBA',(s.w,s.h),s.o.color_attachments[0].read()).convert('RGB').transpose(Image.FLIP_TOP_BOTTOM)
        return im.resize((s.w//s.ss,s.h//s.ss),Image.LANCZOS)
def his_draws(H,name,scale=1/2.04,frames=True):
    """list of (mat, attrs, idx) of one of his pieces in his local units, + the matrix local->game metres"""
    out=[]
    for i in find(name):
        g=geo(M[i]['geo']); mi=M[i]['mats'][0]
        if any(o[3]==M[i]['geo'] for o in out): continue
        g['mycelialFrame']=frame_for(name,J['mats'][mi]['name'],len(g['position']))
        if g['mycelialFrame'] is None: del g['mycelialFrame']
        out.append((mi,g,g['idx'],M[i]['geo']))
    return out
def drawer(H,draws,Mm):
    items=[]
    for mi,g,idx,_ in draws:
        p=H.prog(mi); items.append((p,mi,H.vao(p,g,idx)))
    def cb(V,P,eye):
        for p,mi,va in items:
            H.setu(p,mi,Mm,V,P,eye); va.render(moderngl.TRIANGLES)
    return cb
