from e3 import *
import sys
def rows(sp,lab,n=40):
    r=[]
    for c in range(lab.max()+1):
        k=lab==c; P=sp.P[k].reshape(-1,3); r.append((M[sp.mat[k][0]]['name'],sp.src[k][0],k.sum(),P.min(0).round(3).tolist(),P.max(0).round(3).tolist()))
    return r
sp=Soup([(62,[0]),(63,[0]),(74,[0])]); lab=split(sp)
seen={}
for r in rows(sp,lab):
    k=(r[0],r[2]); R=np.hypot(max(abs(r[3][0]),abs(r[4][0])),max(abs(r[3][2]),abs(r[4][2]))); seen.setdefault(k,[]).append((round(r[3][1]-2.4,3),round(r[4][1]-2.4,3),round(max(map(abs,r[3][::2]+r[4][::2])),2)))
for k,v in seen.items(): print(k,len(v),sorted(set(v))[:12])
for grp in ([66,67,68],):
    sp=Soup(grp,xf=False); lab=split(sp)
    for r in rows(sp,lab)[:70]: print(*r)
print('nave'); 
for k in (17,18,19,20):
    sp=Soup([k]); lab=split(sp)
    for r in rows(sp,lab)[:50]: print(k,*r)
