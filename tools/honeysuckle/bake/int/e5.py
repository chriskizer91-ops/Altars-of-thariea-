from e3 import *; from low import *
import sys
for n in sys.argv[1:]:
    sp=Soup(sets[n]); lab=split(sp); comps,cl=classes(sp,lab); L=[ladder(sp.P[comps[c['rep']]]) for c in cl]
    rows=[]
    for l,c in zip(L,cl):
        k=comps[c['rep']]; e=np.ptp(l[0][2],axis=0); rows.append((len(k)*len(c['m']),M[sp.mat[k[0]]]['name'],sp.src[k[0]],l[0][0],len(c['m']),e.round(3).tolist(),[(x[0],round(x[1]*1000,1)) for x in l[:9]],l[0][2].mean(0).round(1).tolist()))
    print('=====',n); 
    for r in sorted(rows,reverse=True)[:14]: print(*r)
