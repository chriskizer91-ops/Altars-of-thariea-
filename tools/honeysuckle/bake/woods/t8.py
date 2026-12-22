import pickle; from trees import *
A,OUT=pickle.load(open(W_+'bark.pkl','rb')); A.bake('x'); A.tangent()
m=A.mask; n=nz(A.nrm[...,:3]); print('n vs base',np.percentile((n*A.base).sum(-1)[m],[1,10,50,90]).round(3),'dx',np.linalg.norm(A.dx[m],axis=-1).mean(),np.linalg.norm(A.dy[m],axis=-1).mean(),'nan',np.isnan(A.nrm).sum())
print(A.nrm[1800,1500],A.base[1800,1500],A.nrm[300,300],A.base[300,300])
