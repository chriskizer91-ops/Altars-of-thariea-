import sys
from uv import *
D=pickle.load(open('work/uv_%s.pkl'%sys.argv[1],'rb')); R=[]
for n,e in D.items():
    for ci,c in enumerate(e.cl):
        if c.get('uvv',1) is None or c.get('solid'): continue
        f=c['lf'];v=len(c['lv']); g=coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(v,v)); k,l=connected_components(g,False); q=c['uv']*4096; bb=sum(np.prod(np.ptp(q[l==j],axis=0)+8) for j in range(k)); z=q[f];a_=z[:,1]-z[:,0];b_=z[:,2]-z[:,0]; R.append((round(bb/4096**2*100,2),round(np.abs(a_[:,0]*b_[:,1]-a_[:,1]*b_[:,0]).sum()/2/4096**2*100,2),k,len(f),n,len(c['m']),sorted({M[m]['name'] for m in e.sp.mat[c['k']]})[:3],np.ptp(c['v'],axis=0).round(2).tolist()))
R.sort(reverse=True,key=lambda x:x[0]-x[1]); print(sum(r[0] for r in R),sum(r[1] for r in R)); print(*[' '.join(map(str,r)) for r in R[:int(sys.argv[2])]],sep='\n')
