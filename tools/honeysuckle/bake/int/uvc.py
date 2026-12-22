from uv import *
vis=pickle.load(open('work/vis.pkl','rb')); prep(vis)
for n in ('room6','room8','room5','room7','room2'):
    r=[]
    for c in E(n).cl:
        if c.get('uvv',1) is None: continue
        f=c['f'][c['fu']]; v=len(c['v']); g=coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(v,v)); k,l=connected_components(g,False); nn=len(np.unique(l[f[:,0]])); f2=c['f']; g=coo_matrix((np.ones(2*len(f2)),(np.r_[f2[:,0],f2[:,1]],np.r_[f2[:,1],f2[:,2]])),(v,v)); n2=len(np.unique(connected_components(g,False)[1][f2[:,0]]))
        r.append((nn,n2,len(f),len(f2),len(c['m']),M[E(n).sp.mat[c['k'][0]]]['name'],np.ptp(c['v'],axis=0).round(2).tolist()))
    print(n,sum(x[0] for x in r),sum(x[1] for x in r),*sorted(r,reverse=True,key=lambda x:x[0])[:9],sep='\n  ')
