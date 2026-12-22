from low import *; from bdec import *
sp=Soup([(151,[0])]); lab=split(sp); c=[c for c in range(lab.max()+1) if (lab==c).sum()==1696][0]; P=sp.P[lab==c]; v,f=weld(P); print(len(v),len(f),v.min(0),v.max(0))
print(P[:6].round(3).tolist())
E_={}
for t in f:
    for a,b in((0,1),(1,2),(2,0)): e=tuple(sorted((t[a],t[b]))); E_[e]=E_.get(e,0)+1
from collections import Counter; print(Counter(E_.values()))
S=samples(v,f)
for r in(.8,.5,.3,.2,.1,.05):
    V,F=bdecimate(v,f,r); print(r,len(F),ptri(S,V[F]).max())
