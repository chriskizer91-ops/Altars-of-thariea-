from comp import *; import time
from e1 import *
def one(i,fl):
    A=world(ms[i]); y=A[:,1,3]; return (i,[j for j in range(len(A)) if 2.1+6*(fl-1)<=y[j]<2.1+6*fl])
sets={'bay':[(i,[0]) for i in(66,67,68,69,70,71)]+[72,73],'stair':[one(i,2) for i in(60,61,77,78)],'ceil':[one(i,2) for i in(64,65,75,76)],'floor':[one(i,2) for i in(62,63,74)],'nave':[19,20],'nave1':[17,18],'win':[(i,[1]) for i in range(8)],
'rack':[(i,[0]) for i in range(79,85)],'chair':[(i,[0]) for i in range(85,88)],'garden':[(i,[0]) for i in range(88,95)],'book':[(i,[0]) for i in range(95,101)],'tinct':[(i,[0]) for i in range(101,107)],'lamp':[(107,[0]),(108,[0])],'censer':[(i,[0]) for i in(109,110,111)],'votive':[(11,[2]),(12,[2])],
'r1':[*range(112,118),*range(216,220)],'r2':[118,119,*range(220,224)],'r3':[*range(120,132),*range(224,228)],'r4':[*range(132,142),*range(228,231)],'r5':[*range(142,151),*range(163,168),*range(231,234)],'r6':[*range(151,159),*range(234,238)],'r7':[*range(159,163),*range(238,242)],'r8':[*range(169,216),*range(242,246)],'r168':[168]}
if __name__=='__main__':
    for n,s in sets.items():
        t=time.time(); sp=Soup(s); lab=split(sp); comps,cl=classes(sp,lab); rt=sum(len(comps[c['rep']]) for c in cl)
        print(n,'tris',len(sp.P),'comps',lab.max()+1,'classes',len(cl),'class tris',rt,'biggest',sorted([(len(comps[c['rep']]),len(c['m'])) for c in cl],reverse=True)[:7],round(time.time()-t,1),flush=True)
