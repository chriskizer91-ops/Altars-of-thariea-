import sys,time
from crown import *; from bake import *
ready_crown(); os.makedirs('bkc',exist_ok=True)
for n in sys.argv[1].split(','):
    t=time.time(); m=CR[n]; h=High(m['high']); at=Atlas(4096,4096); bake(m['patches'],h,at,ao_rays=20,ss=2,ao_far=9.)
    y,x=np.nonzero(at.mask); np.savez(f'bkc/{n}.npz',y=y,x=x,**{k:getattr(at,k)[y,x].astype(np.float16) for k in('col','nrm','orm','glow')}); print(n,len(y),'miss',round(at.miss/max(1,at.tot),4),round(time.time()-t,1),flush=True)
