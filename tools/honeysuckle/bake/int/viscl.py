from scene import *
V=pickle.load(open('work/vis.pkl','rb'))
def rep(n,m=10):
    e=E(n); W,I=e.world(); v=V[n]; r=[]
    for ci,c in enumerate(e.cl):
        k=I[:,0]==ci; ks=c['k']; P=c['v']; r.append((int(v[k].sum()),int(k.sum()),len(c['m']),'hi',len(ks),sorted({M[m]['name'] for m in e.sp.mat[ks]}),np.ptp(P,axis=0).round(2).tolist(),P.mean(0).round(1).tolist()))
    print('==',n,len(v),v.sum()); 
    for x in sorted(r,reverse=True,key=lambda x:x[0])[:m]: print('  ',*x)
if __name__=='__main__':
    for n in sys.argv[2:]: rep(n,int(sys.argv[1]))
