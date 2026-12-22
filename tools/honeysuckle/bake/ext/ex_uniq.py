import sys,time
from setup import *; from exp import *
import pickle
t0=time.time(); ready(); TOL=(.1,.5,1.6)
for p in U: p.lod(TOL)
# everything of mine that stands about, to find what can never be seen
def soup(l):
    V=[];F=[];o=0
    for n,m in MODS.items():
        ts=[(p,p.tris(l)) for p in m['patches'] if not(getattr(p,'only2',0) and l<1)]
        for w in m['inst']:
            for p,t in ts:
                if t is None: continue
                for X in p.copies: V.append(ap(w,ap(X,t[0])));F.append(t[3]+o);o+=len(t[0])
    for v,ft in [(r[0],r[1]) for r in raws if r[3]==l]: V.append(v[0]);F.append(v[1]+o);o+=len(v[0])
    return np.concatenate(V),np.concatenate(F)
for l in(0,1,2): cull(U,l,[soup(l)],ndir=40,far=80); print('cull',l,sum(len(p.tris(l)[3]) for p in U if p.tris(l) is not None),round(time.time()-t0,1),flush=True)
# shade for the vertices: his whole tower with its vines
H=High([(i,None,None) for i,m in enumerate(M) if m['group'] in('core','outside') and 'rocks' not in '/'.join(m['path']) and 'Laurel' not in m['name'] and not 393<=i<=420])
print('high',len(H.F),round(time.time()-t0,1),flush=True)
dirs=hemi(56)
def aof(P,Nn,far=8.):
    tt=nz(np.cross(Nn,np.where(np.abs(Nn[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));bb=np.cross(Nn,tt); ao=np.zeros(len(P)); g=dirs
    for h in g:
        d=tt*h[0]+bb*h[1]+Nn*h[2]; pd,_,_,t_=H.rt.hit(P+Nn*.12,d); ao+=np.where((pd>=0)&(t_<far),(t_/far)**.6,1)
    return ao/len(g)
RATE=dict(wall=(2/.413,4/.87),stone=(1/.235,1/.235),gold=(2/.76,2/.76))
def tuv(p,P,N,Up,t):
    ru,rv=RATE[t]
    if t=='wall' and not getattr(p,'closed',False): nx=np.where(np.abs(N[:,1])>.7,1,0); u=np.where(nx,P[:,0],P[:,0]*N[:,2]-P[:,2]*N[:,0])/ru; v=np.where(nx,P[:,2],-P[:,1])/rv
    else: u=Up[:,0]/ru;v=Up[:,1]/rv
    if t=='gold' and getattr(p,'closed',False): u=u+(abs(hash(p.P[0,0,0]))%97)/97
    u=u-np.floor(u.min());v=v-np.floor(v.min()); return np.stack([u,v],1)
parts=[]
for t in('wall','stone','gold'):
    for l in(0,1,2):
        P=[];N=[];UV=[];F=[];C=[];NA=[];o=0; K=KG if t=='gold' else KS
        for p in U:
            if p.tile!=t: continue
            r=p.tris(l)
            if r is None or not len(r[3]): continue
            b=wallc(p.base) if t=='wall' else p.base
            c=np.tile(b/K,(len(r[0]),1))
            if p.vc is not None: c=c*p.vc[np.ix_(p.rows[l],p.cols[l])].reshape(-1,1)
            P.append(r[0]);N.append(r[1]);UV.append(tuv(p,r[0],r[1],r[2],t));F.append(r[3]+o);C.append(c);NA.append(np.full(len(r[0]),getattr(p,'noao',False)));o+=len(r[0])
        for (v,til,c,ll,_) in raws:
            if til!=t or ll!=l: continue
            vv,ff=v; n=np.zeros_like(vv); fn=np.cross(vv[ff[:,1]]-vv[ff[:,0]],vv[ff[:,2]]-vv[ff[:,0]])
            for k in range(3): np.add.at(n,ff[:,k],fn)
            n=nz(n); uv=np.stack([(vv[:,0]+vv[:,2]*.6)/4.255,-vv[:,1]/4.255],1); uv-=np.floor(uv.min(0)); P.append(vv);N.append(n);UV.append(uv);F.append(ff+o);C.append(np.tile(c/K,(len(vv),1)));NA.append(np.zeros(len(vv),bool));o+=len(vv)
        P,N,UV,F,C=map(np.concatenate,(P,N,UV,F,C)); ao=aof(P,nz(N)); ao=np.where(np.concatenate(NA),1.,ao); C=C*(.46+.54*ao)[:,None]*(.82+.36*(.5+.5*N[:,1:2])*ao[:,None])
        k=float(np.ceil(UV.max())); parts.append(part({'wall':'body','stone':'body_stone','gold':'body_gold'}[t],t,P*S_,N,UV,F,col=C,lod=l,uvs=k)); print(t,l,len(F),'uvs',k,'col max',C.max(0).round(2),round(time.time()-t0,1),flush=True)
pickle.dump(parts,open('bk/parts_uniq.pkl','wb'))
