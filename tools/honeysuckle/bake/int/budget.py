from scene import *
V=pickle.load(open('work/vis.pkl','rb'))
for k in range(1,9):
    r={}; 
    for p,e,m in items(k): r[p]=r.get(p,0)+int(V[e].sum())*len(m)
    print(k,sum(r.values()),{a.replace('prop_',''):b for a,b in r.items()})
print({e:int(v.sum()) for e,v in V.items()}, 'unique',sum(int(v.sum()) for v in V.values()))
