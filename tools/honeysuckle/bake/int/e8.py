from e1 import *
core=[i for i,m in ms.items() if m['group']=='core']
s=Soup(core+[one for one in range(195,210)],clip=lambda c:c[:,1]>38); tr=Tracer(s.P)
from collections import Counter
C=Counter(); W=600;H=400
for (x,z) in ((0,4.5),(3,0),(-3,2),(0,-3.5),(5.5,3)):
  for yaw in np.arange(0,6.28,1.0):
    o,d=cam_rays((x,46.1,z),yaw,.1,80,W,H); t,_,_=tr.hit(o,d); t=t[t>=0]; C.update(s.src[t].tolist())
tot=5*7*W*H
for k,v in C.most_common(): print(k,ms[k]['path'][-1],M[ms[k]['mats'][0]]['name'],round(v/tot*100,2),'%')
P=lambda x,z:(x,46.1,z)
view(s,[(P(0,5.7),(0,47.5,0),72),(P(0,-1),(0,46.6,8),80),(P(0,0),(8,46.6,0),80),((14,56,14),(0,45,0),50)],'e_top.jpg')
