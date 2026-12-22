from setup import *; from exp import *
import pickle
ready(); parts=[]; tot=[0,0,0]
for n,m in MODS.items():
    for l in(0,1,2):
        P=[];N=[];U=[];F=[];o=0
        for p in m['patches']:
            if getattr(p,'only2',0) and l<1: continue
            t=p.tris(l)
            if t is None or not len(t[3]): continue
            u=uvpx(p,t[2])/4096
            for X in p.copies:
                P.append(ap(X,t[0]));N.append(nz(t[1]@np.linalg.inv(X[:3,:3])));U.append(u);F.append(t[3]+o);o+=len(t[0])
        if not F: continue
        P,N,U,F=map(np.concatenate,(P,N,U,F)); W=G(np.array(m['inst'])); tot[l]+=len(F)*len(W)
        parts.append(part('body_'+n,'body',P,N,U,F,inst=W,lod=l))
pickle.dump(parts,open('bk/parts_body.pkl','wb')); print(tot)
