import numpy as np,heapq,sys
from scipy import ndimage as nd
def widest(k,A,T,md=1e9):
    z=np.load('/home/claude/work/honeytower/int/work/occ%d.npz'%k); D=nd.distance_transform_edt(~z['g']&z['fl'])*float(z['cell']); c=float(z['cell']);H=float(z['H']); ij=lambda p:(int((p[1]+H)/c),int((p[0]+H)/c)); 
    def near(q):
        i,j=ij(q); w=int(.4/c); s=D[i-w:i+w+1,j-w:j+w+1]; u=np.unravel_index(s.argmax(),s.shape); return i-w+u[0],j-w+u[1]
    a=near(A);t=near(T); best=np.zeros(D.shape); prev={}; h=[(-D[a],a)]; best[a]=D[a]
    while h:
        w,u=heapq.heappop(h); w=-w
        if u==t: break
        if w<best[u]: continue
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            v=(u[0]+d[0],u[1]+d[1])
            if 0<=v[0]<D.shape[0] and 0<=v[1]<D.shape[1]:
                q=min(w,D[v])
                if q>best[v]: best[v]=q;prev[v]=u;heapq.heappush(h,(-q,v))
    p=[t]
    while p[-1]!=a: p.append(prev[p[-1]])
    p=p[::-1]; xy=lambda u:(round(u[1]*c-H,2),round(u[0]*c-H,2)); m=min(p,key=lambda u:D[u]); return 2*D[m],xy(m),[xy(u) for u in p]
if __name__=='__main__':
    for k in range(1,8):
        s=(-5.57,2.22) if k>1 else (0,6.7); w,m,p=widest(k,s,(5.79,1.92)); w2,m2,_=widest(k,s,(0,3.2) if k!=1 else (0,3.6)); print(k,'to stairs',round(w,2),m,'| to middle',round(w2,2),m2)
