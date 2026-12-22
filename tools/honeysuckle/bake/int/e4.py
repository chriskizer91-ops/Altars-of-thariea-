from e3 import *; from low import *
import pickle,sys
for n in sys.argv[1:]:
    t=time.time(); sp=Soup(sets[n]); lab=split(sp); comps,cl=classes(sp,lab); L=[ladder(sp.P[comps[c['rep']]]) for c in cl]
    print(n,len(sp.P),'->',{e:sum(pick(l,e)[0]*len(c['m']) for l,c in zip(L,cl)) for e in(.002,.004,.006,.01,.015)},round(time.time()-t,1),flush=True)
