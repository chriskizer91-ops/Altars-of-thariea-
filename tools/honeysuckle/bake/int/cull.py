"""mark the low triangles nobody inside the tower can ever see"""
from scene import *
def cams(k,n=220,seed=3):
    r=np.random.default_rng(seed+k); y=2.4+6*(k-1); C=[]
    a=r.random(n)*2*np.pi; R=7.1*np.sqrt(r.random(n)); C.append(np.stack([np.sin(a)*R,y+.35+r.random(n)*(4.6 if k<8 else 5),np.cos(a)*R],1))
    if k<8: # climbing
        s=r.random(70); th=np.pi/2-(-.0)-0; ang=np.radians(80)+s*np.radians(200); rr=5.4+1.7*r.random(70); C.append(np.stack([np.sin(ang)*rr,y+s*6+1.0+r.random(70)*1.3,np.cos(ang)*rr],1))
    if k>1: # coming up from below, looking over the edge
        s=r.random(30); ang=np.radians(200)+s*np.radians(100); rr=5.4+1.7*r.random(30); C.append(np.stack([np.sin(ang)*rr,y-1.6+r.random(30)*2.4,np.cos(ang)*rr],1))
    return np.concatenate(C)
def gather(L):
    P=[];ref=[]
    for ii,(p,e,ms_) in enumerate(L):
        el=E(e); W,I=el.world()
        for j,A in enumerate(ms_):
            Q=W@A[:3,:3].T+A[:3,3]
            if np.linalg.det(A[:3,:3])<0: Q=Q[:,::-1]
            P.append(Q); ref.append((ii,e,len(I)))
    return P,ref
def visible(P,tr,C,two=None):
    if two is not None and two.any():
        v=visible(P,tr,C); k=np.where(two&~v)[0]; v[k]=visible(P[k][:,::-1],tr,C); return v
    n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-15; vis=np.zeros(len(P),bool); B=np.array([[1,1,1],[.86,.07,.07],[.07,.86,.07],[.07,.07,.86]])/np.array([3,1,1,1])[:,None]
    S=np.einsum('bk,tkd->tbd',B,P)+n[:,None]*.0015
    for c in C:
        t=np.where(~vis)[0]; d=c-P[t].mean(1); t=t[(d*n[t]).sum(1)>0]
        for b in range(4):
            if not len(t): break
            o=S[t,b]; d=c-o; l=np.linalg.norm(d,axis=1); h=tr.occ(o,d/l[:,None],l-.02); vis[t[~h]]=True; t=t[h]
    return vis
def two(L):
    out=[]
    for p,e,m in L:
        el=E(e); o=np.array([c.get('open',False) for c in el.cl]); _,I=el.world(); out+= [o[I[:,0]]]*len(m)
    return np.concatenate(out)
def shell_items(k): return [x for x in items(k) if not x[0].startswith('room') and (x[1] in('shell','rose','slab','slab8','ring1','door') or x[1].startswith('wall'))]
if __name__=='__main__':
    t0=time.time(); V={}
    for k in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(1,9)):
        L=items(k); P,ref=gather(L); occ=list(P)
        for j in(k-1,k+1):
            if 1<=j<=8: occ+=gather(shell_items(j))[0]
        tr=Tracer(np.concatenate(occ)); Q=np.concatenate(P); vis=visible(Q,tr,cams(k),two(L)); o=0
        for (ii,e,n) in ref: V[e]=V.get(e,np.zeros(n,bool))|vis[o:o+n]; o+=n
        print(k,len(Q),vis.sum(),round(time.time()-t0,1),flush=True)
    P,ref=gather([('kettle','kettle',[np.eye(4)])]); P=P[0]; r=np.random.default_rng(1); a=r.random(200)*6.283; y=r.random(200)*.9+.02; C=np.stack([np.sin(a)*.8,y,np.cos(a)*.8],1); V['kettle']=visible(P,Tracer(P),C)
    pickle.dump(V,open('work/vis.pkl','wb'))
    for e in sorted(V): print(e,len(V[e]),V[e].sum())
