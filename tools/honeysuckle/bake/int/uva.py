from uv import *
for a in sys.argv[1:]:
    D=pickle.load(open('work/uv_%s.pkl'%a,'rb')); r=[]
    for n,e in D.items():
        for c in e.cl:
            if c.get('uvv',1) is None or c.get('solid'): continue
            q=c['uv'][c['lf']]*4096; a_=q[:,1]-q[:,0];b_=q[:,2]-q[:,0];A=np.abs(a_[:,0]*b_[:,1]-a_[:,1]*b_[:,0]).sum()/2; T=c['lv'][c['lf']]; w=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1).sum()/2; r.append((round(A/4096**2*100,2),round(w,1),n,len(c['m']),sorted({M[m]['name'] for m in e.sp.mat[c['k']]})[:3],np.ptp(c['v'],axis=0).round(1).tolist(),round(c['d'],2),round(np.sqrt(A/w))))
    r.sort(reverse=True,key=lambda x:x[0]); print(a,sum(x[0] for x in r)); print(*r[:18],sep='\n')
