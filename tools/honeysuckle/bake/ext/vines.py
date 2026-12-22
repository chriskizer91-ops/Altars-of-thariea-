import time,sys
from uniq import *; from exp import *; from hi import *; from bake import hemi,srgb,u8
import pickle
KV=.42; KIND={421:0,422:1,423:2}; MULT=np.array([1.22,1.34,1.34])
V_=[]
for i in KIND:
    g=geo(M[i]['geo']); w=insts(M[i])[0]
    for t,vv,ff,fi in fits(i,True):
        G=ap(w,t[5].reshape(-1,3)).reshape(t[5].shape); n=t[3];m=len(t[1]); r=t[2]
        if G[...,1].max()<-.6: continue
        vc=g['color'][np.unique(g['idx'][fi]),0].reshape(m,n); vc=np.concatenate([vc,vc[:,:1]],1)
        role={25:'main',11:'low',7:'twig',6:'curl'}.get(n) or 'strand'
        kk=dict(main=dict(minseg=6,ctol=1.2,keep=2),strand=dict(minseg=3,ctol=3,maxlod=1),low=dict(minseg=5,ctol=1.3,keep=1),twig=dict(minseg=3,ctol=3,maxlod=1),curl=dict(minseg=3,ctol=9,maxlod=0))[role]
        p=tube(G,**kk); 
        if np.linalg.norm(p.P[0,0]-G[0,0])>1e-6: vc=vc[:,::-1]
        p.vc=vc;p.base=MC(i)*MULT;p.role=role; c=2*np.pi*r.mean(); nu=max(1,round(c/3.28)); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(t[1],axis=0),axis=1))]); q=np.linspace(0,nu,p.P.shape[1]); p.tuv=np.stack(np.broadcast_arrays(q[None],-L[:,None]/6.06),2)+[ (len(V_)*.37)%1,(len(V_)*.61)%1]
        V_.append(p)
if __name__=='__main__':
    # the bark's tile: his own fibre picture with his own numbers
    n=1024; F_=flint('fiber'); y,x=np.mgrid[0:n,0:n]; x=(x.ravel()+.5)/n;y=(y.ravel()+.5)/n; d=bil(F_,np.stack([x*2,y*2],1),1); w=bil(F_,np.stack([x,y],1),2); cut=d[:,2]-.496; worn=ss(.52,.90,d[:,3]+.49*(w[:,3]-.48)); m=np.clip(1+cut*1.76+.7*(w[:,2]-.51),.22,1.74)
    a=(.37*worn**2)[:,None]; base=np.array([.127,.0343,.0185])*MULT; col=(base*m[:,None]*(1-a)+np.array([.088,.078,.04])*a)/base; col=np.minimum(col*KV,1.); 
    out_=lambda k,a:Image.fromarray(u8(a.reshape(n,n,3))).save(f'out/vines_{k}.png')
    out_('col',srgb(col)); out_('nrm',nz(np.stack([1.38*(d[:,0]-.497),1.38*(d[:,1]-.497)*-1,np.ones(n*n)],1))*.5+.5); out_('orm',np.stack([np.ones(n*n),np.clip(.71-cut*.39+.11*worn,.35,.99),np.full(n*n,.03)],1)); print('tile',col.mean(0),col.max(0))
    t0=time.time(); TOL=(.16,.7,2.2)
    for p in V_: p.lod(TOL)
    base_soup=None
    bv=[];bf=[];o=0
    for p in U:
        t=p.tris(1)
        if t is not None: bv.append(t[0]);bf.append(t[3]+o);o+=len(t[0])
    for l in(0,1,2): cull(V_,l,[(np.concatenate(bv),np.concatenate(bf)),(np.array([[-300,-1.6,-300],[300,-1.6,-300],[300,-1.6,300],[-300,-1.6,300]],float),[(0,1,2),(0,2,3)])],ndir=32,far=60)
    import collections
    for l in(0,1,2):
        c=collections.Counter()
        for p in V_:
            t=p.tris(l); 
            if t is not None: c[p.role]+=len(t[3])
        print(l,sum(c.values()),dict(c),round(time.time()-t0,1),flush=True)
    H=High([(i,None,None) for i,m in enumerate(M) if m['group'] in('core','outside') and 'rocks' not in '/'.join(m['path']) and 'Laurel' not in m['name'] and not 393<=i<=420]); dirs=hemi(48)
    def aof(P,Nn,far=11.):
        tt=nz(np.cross(Nn,np.where(np.abs(Nn[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));bb=np.cross(Nn,tt); ao=np.zeros(len(P))
        for h in dirs: d=tt*h[0]+bb*h[1]+Nn*h[2]; pd,_,_,t_=H.rt.hit(P+Nn*.25,d); ao+=np.where((pd>=0)&(t_<far),(t_/far)**.6,1)
        return ao/len(dirs)
    parts=[]
    for l in(0,1,2):
        P=[];N=[];UV=[];F=[];C=[];o=0
        for p in V_:
            r=p.tris(l)
            if r is None or not len(r[3]): continue
            ix=np.ix_(p.rows[l],p.cols[l]); uv=p.tuv[ix].reshape(-1,2); uv=uv-np.floor(uv.min(0)); P.append(r[0]);N.append(r[1]);UV.append(uv);F.append(r[3]+o);o+=len(r[0]); C.append(p.base[None]/KV*p.vc[ix].reshape(-1,1))
        P,N,UV,F,C=map(np.concatenate,(P,N,UV,F,C)); ao=aof(P,nz(N)); C=C*(.28+.72*ao)[:,None]*(.80+.4*(.5+.5*N[:,1:2])*ao[:,None]); k=float(np.ceil(UV.max())); parts.append(part('vines','vines',P*S_,N,UV,F,col=C,lod=l,uvs=k)); print(l,len(F),'uvs',k,C.max(0).round(2),flush=True)
    pickle.dump(parts,open('bk/parts_vines.pkl','wb'))
