from setup import *
import glob
at=Atlas(4096,4096)
for f in glob.glob('bk/*.npz'):
    z=np.load(f); y,x=z['y'],z['x']
    for k in('col','nrm','orm','glow'): getattr(at,k)[y,x]=z[k]
    at.mask[y,x]=True
tint(at); save(at,'body'); print('ok',at.mask.mean())
