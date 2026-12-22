from uv import *
D=pickle.load(open('work/uv_roomsb.pkl','rb'))
r=[]
for n,e in D.items():
    for c in e.cl:
        if c.get('uvv',1) is None: continue
        f=c['lf'];v=len(c['lv']); g=coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(v,v)); 
        k=connected_components(g,False)[0]; r.append((k,len(f),n,M[e.sp.mat[c['k'][0]]]['name'],np.ptp(c['v'],axis=0).round(2).tolist(),round(c['d'],2)))
r.sort(reverse=True,key=lambda x:x[0]); print(sum(x[0] for x in r)); print(*r[:25],sep='\n')
