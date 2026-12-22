from defs import *
from kettle import kettle,steam
from multiprocessing import Pool
import traceback
ms[374]=T['meshes'][374]
def isym(k): return Soup([(i,[0]) for i in k],xf=False)
def el_shell():
    e=Elem('shell',Soup([fl(i,2) for i in(60,61,77,78)]+[20]),eps=.011,rel=.15,dt=.014,L=1.3)
    merge(e,Elem('c',Soup([fl(i,2) for i in(64,65,75,76)]),eps=.016,rel=.15,dt=.03,L=1.3)); return e
def el_rose():
    e=Elem('rose',Soup([(63,[1])]).keep(np.zeros(480,bool)),dt=0) if 0 else Elem.__new__(Elem); e.name='rose';e.cl=[];e.dens=1.;e.sp=Soup([]); 
    for x in('P','N','UV','C'): setattr(e.sp,x,np.zeros((0,3,2 if x=='UV' else 3)))
    for x in('mat','src','ins'): setattr(e.sp,x,np.zeros(0,int))
    return rose(e,2)
def el_slab(k):
    r=Elem('slab',slab_top(k),eps=.004,dt=0,L=.75)
    if k==2: merge(r,Elem('u',slab_under(3),eps=.004,dt=0,L=1.3))
    if k==8: # the bit of wall between the seventh ceiling and the open landing
        v=[];f=[]
        for i in range(10):
            a=np.radians(36*i); d=np.array([np.sin(a),0,np.cos(a)]); u=np.array([np.cos(a),0,-np.sin(a)]); o=len(v); v+=[d*7.71+u*x+[0,y,0] for y in(44.05,44.41) for x in(-2.5,0,2.5)]; f+=[(o,o+3,o+1),(o+1,o+3,o+4),(o+1,o+4,o+2),(o+2,o+4,o+5)]
        v=np.array(v);f=np.array(f); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); s_=(n*v[f[:,0]]*[1,0,1]).sum(1)>0; f[s_]=f[s_][:,::-1]; r.panel(v,f,Soup([29]),.1,None)
    for c in r.cl: q=np.hypot(c['v'][:,0],c['v'][:,2])[c['f']]; c['f']=c['f'][q.min(1)<8.2]
    return r
def merge(a,b):
    o=len(a.sp.P); a.sp.cat(b.sp)
    for c in b.cl: c['k']=c['k']+o; a.cl.append(c)
def el_ring1():
    s=slab_top(1); t=slab_top(2); t.keep(np.ptp(t.P[:,:,1],axis=1)<.01); q=s.P.mean(1); o=q+[0,20,0]; h,_,_=Tracer(t.P).hit(o,np.repeat([[0,-1.,0]],len(o),0)); return Elem('ring1',s.keep(h<0),eps=.004,dt=0,L=.75)
def el_wall(kind):
    s,hi=bay(kind); nav=Soup([NAVE[1 if kind<2 else 0]]); nav.keep(nav.P[:,:,1].max(1)>nav.P[:,:,1].min()+1); A=bays(1 if kind==2 else 2); B=[m for k,m in A if k==kind][0]; I=np.linalg.inv(B); nav.P=nav.P@I[:3,:3].T+I[:3,3]; nav.N=nav.N@I[:3,:3].T
    if kind<2:
        e=Elem('wall%d'%kind,s,eps=.012,rel=.13,dt=.035,L=1.2); n=nav.keep((np.abs(nav.P[:,:,2]).max(1)<1.2)&(np.abs(nav.P.mean(1)[:,0])<2.7)); hi.cat(n)
        xs=np.linspace(-2.53,2.53,7);ys=np.linspace(-.31,5.72,8); v=np.array([(x,y,.076) for y in ys for x in xs]); f=[]
        for j in range(7):
            for i in range(6): a=j*7+i; f+=[(a,a+1,a+8),(a,a+8,a+7)] if (i+j)%2 else [(a,a+1,a+7),(a+1,a+8,a+7)]
        e.panel(v,f,hi,.06,(0,0,-1)); return e
    s.cat(hi); nav.keep((np.abs(nav.P[:,:,0]).max(1)<2.7)&(np.abs(nav.P[:,:,2]).max(1)<1.5)); s.cat(nav); return Elem('wall2',s,eps=.006,rel=.12,dt=.0,L=.8)
def el_door():
    s=Soup([46,47,(374,list(range(15,24)))],clip=lambda t:(t[:,1]<7.6)&(t[:,2]<9.9)); q=Soup([(374,[15])]); q.keep(np.arange(len(q.P))<2); a,b,c,d=[-2.2,2.3,8.97],[2.2,2.3,8.97],[2.2,7.5,8.97],[-2.2,7.5,8.97]; q.P=np.array([[b,a,d],[b,d,c]],float); q.N[:]=[0,0,-1]; q.UV=np.array([[[0,0],[1,0],[1,1]],[[0,0],[1,1],[0,1]]],float); q.C[:]=.5; q.ins[:]=99; s.cat(q); return Elem('door',s,eps=.006,rel=.1,dt=.012,L=.8)
def el_room(k):
    if k==1: return Elem('room1',Soup(ROOMS[1]),eps=.007,rel=.1,dt=.008,L=.5)
    o=dict(eps=.007,rel=.1,dt=.012,L=.45)
    if k==5: o=dict(eps=.008,rel=.1,dt=.01,L=.45)
    if k in(6,): o=dict(eps=.0085,rel=.1,dt=.026,L=.5)
    if k==7: o=dict(eps=.008,rel=.1,dt=.009,L=.6)
    if k==8: o=dict(eps=.009,rel=.1,dt=.012,L=.6)
    s=Soup(ROOMS[k]+([(168,)] if 0 else []))
    if k==5: # the last two short pipes at each end stood in the way to the stairs
        lab=split(s); bad=np.zeros(lab.max()+1,bool)
        for c in range(lab.max()+1):
            P=s.P[lab==c].reshape(-1,3); m=(P.min(0)+P.max(0))/2; bad[c]=abs(m[0])>5.9 and m[2]<2.5
        s.keep(~bad[lab])
    r=Soup([168]); r.keep(np.floor((r.P[:,:,1].mean(1)-2.3)/6).astype(int)+1==k)
    if len(r.P): s.cat(r)
    return Elem('room%d'%k,s,**o)
def el_prop(n):
    if n in('window','winviolet'):
        b=4 if n=='winviolet' else 0; s=isym(range(b,b+4)); return Elem(n,s,eps=.012,rel=.12,dt=.02,L=.8)
    if n=='kettle': s=kettle(); s.cat(steam()); return Elem(n,s,eps=.0016,rel=.1,dt=.0025,L=1)
    if n in('sprayA','sprayB'): b=181 if n=='sprayA' else 189; return Elem(n,isym(range(b,b+4)),eps=.02,rel=.2,dt=0,L=2)
    if n=='spirelet': return Elem(n,isym(range(32,39)),eps=.03,rel=.12,dt=.05,L=3)
    if n=='outer':
        s=Soup([(39,[2]),(40,[2]),(41,[2]),(13,[6]),(14,[6]),44,45,55,56]); s.keep((s.P[:,:,1].max(1)>43.6)); return Elem(n,s,eps=.035,rel=.15,dt=.03,L=3)
    o=dict(eps=.008,rel=.1,dt=.009,L=.5)
    if n=='garden': o=dict(eps=.011,rel=.12,dt=.026,L=.7)
    if n=='book': o=dict(eps=.01,rel=.13,dt=.03,L=1.3)
    if n=='tinct': o=dict(eps=.014,rel=.13,dt=.018,L=1.3)
    if n in('censer','votive','harp'): o=dict(eps=.012,rel=.11,dt=.012,L=.8)
    if n=='rack': o=dict(eps=.016,rel=.14,dt=.013,L=.7)
    return Elem(n,isym(PROPS[n]),**o)
JOBS={'shell':(el_shell,),'rose':(el_rose,),'slab':(el_slab,2),'slab8':(el_slab,8),'ring1':(el_ring1,),'wall0':(el_wall,0),'wall1':(el_wall,1),'wall2':(el_wall,2),'door':(el_door,)}
for k in ROOMS: JOBS['room%d'%k]=(el_room,k)
for n in [*PROPS,'window','winviolet','kettle','sprayA','sprayB','spirelet','outer']: JOBS[n]=(el_prop,n)
def run(n):
    t=time.time()
    try:
        j=JOBS[n]; e=j[0](*j[1:]); pickle.dump(e,open('work/el_%s.pkl'%n,'wb'),4); print(n,'hi',len(e.sp.P),'classes',len(e.cl),'low',e.tris(),'classlow',sum(len(c['f']) for c in e.cl),round(time.time()-t,1),flush=True)
    except Exception: traceback.print_exc(); print('FAIL',n,flush=True)
if __name__=='__main__':
    os.makedirs('work',exist_ok=True); L=sys.argv[1:] or sorted(JOBS,key=lambda n:n not in('room6','room8','room3'))
    with Pool(2,maxtasksperchild=1) as p: p.map(run,L,chunksize=1)
