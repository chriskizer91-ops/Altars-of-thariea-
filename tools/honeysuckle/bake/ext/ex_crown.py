from crown import *; from bake import *; from exp import *
import exp
ready_crown(); at=Atlas(4096,4096)
for n in CR:
    z=np.load(f'bkc/{n}.npz'); y,x=z['y'],z['x']
    for k in('col','nrm','orm','glow'): getattr(at,k)[y,x]=z[k]
    at.mask[y,x]=True
if 'maps' in sys.argv: tint(at); save(at,'crown')
parts=[];tot={}
for n,m in CR.items():
    for l in(0,1,2):
        P=[];N=[];U=[];F=[];o=0
        for p in m['patches']:
            t=p.tris(l)
            if t is None or not len(t[3]): continue
            u=uvpx(p,t[2])/4096
            for X in p.copies: P.append(ap(X,t[0])-m['c']);N.append(nz(t[1]@np.linalg.inv(X[:3,:3])));U.append(u);F.append(t[3]+o);o+=len(t[0])
        P,N,U,F=map(np.concatenate,(P,N,U,F)); tot[(n,l)]=len(F); parts.append(part(n,'crown',P*S_,N,U,F,lod=l))
pickle.dump(parts,open('bk/parts_crown.pkl','wb')); print(tot)
