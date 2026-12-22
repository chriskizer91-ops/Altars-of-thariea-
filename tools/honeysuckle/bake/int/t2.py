from low import *
from defs import PROPS,ROOMS
from collections import defaultdict
R=defaultdict(lambda:[0,0,0,0])
for i,m in ms.items():
    if i>245: continue
    sp=Soup([(i,[0])],xf=False); v,f=weld(sp.P); s=np.sort(f,1); u,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
    # parity
    par=np.array([ (t[0]<t[1])^(t[1]<t[2])^(t[2]<t[0]) for t in f]); p1=np.bincount(inv,par,len(u)); dup=(c>1); opp=dup&(p1>0)&(p1<c)
    a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)<1e-10
    e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); _,ec=np.unique(e,axis=0,return_counts=True)
    if dup.sum() or a.sum(): print(i,ms[i]['name'][:20],M[m['mats'][0]]['name'],'tri',len(f),'same dup',int((dup&~opp).sum()),'opposite',int(opp.sum()),'degenerate',a.sum(),'open edges',(ec==1).sum(),'multi',(ec>2).sum())
