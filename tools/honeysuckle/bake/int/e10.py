from defs import *
def top(e,n=10):
    r=[]
    for c in e.cl:
        k=c['k']; P=e.sp.P[k].reshape(-1,3); r.append((len(c['f'])*len(c['m']),len(c['f']),'x',len(c['m']),'hi',len(k),sorted({M[m]['name'] for m in e.sp.mat[k]}),np.ptp(P,axis=0).round(3).tolist(),P.mean(0).round(1).tolist()))
    print('==',e.name,e.tris()); 
    for x in sorted(r,reverse=True,key=lambda x:x[0])[:n]: print('  ',*x)
if __name__=='__main__':
    s,hi=bay(0); top(Elem('bay0',s,eps=.01,rel=.15,dt=.03,L=.8))
    for n in ('rack','garden','lamp','censer','chair','votive'):
        top(Elem(n,Soup([(i,[0]) for i in PROPS[n]],xf=False),eps=.007,rel=.12,dt=.008,L=.35),8)
    for n in ('book','tinct'): top(Elem(n,Soup([(i,[0]) for i in PROPS[n]],xf=False),eps=.008,rel=.14,dt=.016,L=.7),12)
    top(Elem('stair',Soup([fl(i,2) for i in(60,61,77,78)]+[20]),eps=.013,rel=.16,dt=.013,L=.6),12); top(Elem('ceil',Soup([fl(i,2) for i in(64,65,75,76)]),eps=.02,rel=.16,dt=.03,L=.8),12)
