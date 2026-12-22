import sys,time,pickle
from setup import *
names=sys.argv[1].split(',') if sys.argv[1]!='all' else list(MODS); fast='fast' in sys.argv
ready()
for n in names:
    t=time.time(); m=MODS[n]; h=High(m['high']); at=Atlas(4096,4096)
    ps=[p for p in m['patches'] if not getattr(p,'only2',0)] ; p2=[p for p in m['patches'] if getattr(p,'only2',0)]
    bake(ps+p2,h,at,ao_rays=8 if fast else 20,ss=1 if fast else 2)
    y,x=np.nonzero(at.mask); np.savez(f'bk/{n}.npz',y=y,x=x,col=at.col[y,x].astype(np.float16),nrm=at.nrm[y,x].astype(np.float16),orm=at.orm[y,x].astype(np.float16),glow=at.glow[y,x].astype(np.float16))
    print(n,len(y),'miss',round(at.miss/max(1,at.tot),4),round(time.time()-t,1),flush=True)
