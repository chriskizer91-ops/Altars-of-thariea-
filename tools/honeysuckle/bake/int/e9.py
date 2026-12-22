from defs import *
t=time.time()
def rep(e): print(e.name,'hi',len(e.sp.P),'classes',len(e.cl),'low',e.tris(),'class low',sum(len(c['f']) for c in e.cl),round(time.time()-t,1),flush=True)
E={}
s,hi=bay(0); e=Elem('bay0',s,eps=.008,rel=.12,dt=.03,L=.8,amin=0); rep(e)
for n in PROPS:
    e=Elem(n,Soup([(i,[0]) for i in PROPS[n]],xf=False),eps=.004,rel=.1,dt=.007 if n not in('book','tinct') else .016); rep(e)
e=Elem('stair',Soup([fl(i,2) for i in(60,61,77,78)]+[20]),eps=.008,rel=.14,dt=.012,L=.6); rep(e)
e=Elem('ceil',Soup([fl(i,2) for i in(64,65,75,76)]),eps=.012,rel=.14,dt=.03,L=.8); rep(e)
e=Elem('win',Soup([(i,[1]) for i in range(4)],xf=False),eps=.007,rel=.12,dt=.02,L=.8); rep(e)
