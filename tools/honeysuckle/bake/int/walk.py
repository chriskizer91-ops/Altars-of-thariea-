"""walking numbers measured from the meshes -> work/walk.json"""
from scene import *
from scipy import ndimage as nd
def solidscene(ks,rooms=True):
    P=[];tag=[]
    for k in ks:
        for p,e,m in items(k):
            el=E(e)
            for c in el.cl: c.pop('keep',None)
            W,I=el.world()
            for A in m: P.append(W@A[:3,:3].T+A[:3,3]); tag.append(np.full(len(W),len(tag)))
    return np.concatenate(P)
if __name__=='__main__':
    out={}; full=solidscene(range(1,9)); tr=Tracer(full); print('tris',len(full))
    # stairs
    st=[]; prob=[]
    for k in range(1,8):
        s=Soup([[18,20,22,24,26,28,30][k-1]]); lab=split(s); pts=[]
        for c in range(lab.max()+1):
            q=s.P[lab==c].reshape(-1,3); top=q[:,1].max(); a=q[q[:,1]>top-1e-3]; m=a.mean(0); ang=np.arctan2(m[0],m[2]); pts.append((top,ang))
        pts.sort(); y0=2.4+6*(k-1); path=[]
        for i,(top,ang) in enumerate(pts):
            d=np.array([np.sin(ang),0,np.cos(ang)]); r0=5.9 if 0 else 6.5; o=d*6.5+[0,top,0]; lo=0;hi=9
            for h in(.35,.8,1.2,1.65):
                t,z,_=tr.hit(np.array([o+[0,h,0]]*2),np.array([d,-d])); hi=min(hi,6.5+z[0]); lo=max(lo,6.5-z[1])
            path.append([o[0],top,o[2],lo,hi,ang])
        rm=np.array([(p[3]+p[4])/2 for p in path]); w=[p[4]-p[3] for p in path]
        c=[]
        for i,p in enumerate(path):
            d=np.array([np.sin(p[5]),0,np.cos(p[5])]); q=d*6.45; hd=9
            for dx in(-.17,0,.17):
                for dz in(-.17,0,.17): t,z,_=tr.hit(np.array([[q[0]+dx,p[1]+.25,q[2]+dz]]),np.array([[0,1.,0]])); hd=min(hd,z[0]+.25)
            c.append((round(float(q[0]),3),round(float(p[1]),3),round(float(q[2]),3))); p.append(hd)
        rise=np.diff([y0]+[p[1] for p in path]); print('stair',k,'steps',len(path),'rise max',rise.max().round(3),'clear radial',round(min(w),2),'inner',round(max(p[3] for p in path),2),'outer',round(min(p[4] for p in path),2),'head min',round(min(p[6] for p in path),2),'at',[(i,round(p[6],2)) for i,p in enumerate(path) if p[6]<2.1],'last top',round(path[-1][1]-y0-6,3))
        st.append(dict([('from',k),('to',k+1),('width',round(float(min(w)),2)),('rise',round(float(rise.max()),4)),('n',len(path)),('a0',round(float(path[0][5]),4)),('a1',round(float(path[-1][5]),4)),('r',6.45),('steps',c)]))
    # occupancy
    vis={}
    for k in range(1,9):
        y=2.4+6*(k-1); n=640; H=8.; cell=2*H/n
        P=solidscene([k]); 
        def occ(P,lo,hi):
            q=P[(P[:,:,1].max(1)>y+lo)&(P[:,:,1].min(1)<y+hi)]; ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)/2; r=np.random.default_rng(1); m=np.minimum(400,(ar/.0004).astype(int)+3); t=np.repeat(np.arange(len(q)),m); b=r.dirichlet([.7,.7,.7],len(t)); s=(q[t]*b[:,:,None]).sum(1); s=s[(s[:,1]>y+lo)&(s[:,1]<y+hi)]; g=np.zeros((n,n),bool); i=((s[:,2]+H)/cell).astype(int);j=((s[:,0]+H)/cell).astype(int); ok=(i>=0)&(i<n)&(j>=0)&(j<n); g[i[ok],j[ok]]=True; return g
        g=occ(P,.28,1.75); vis[k]=g
        # is there floor?
        X,Z=np.meshgrid((np.arange(n)+.5)*cell-H,(np.arange(n)+.5)*cell-H); o=np.stack([X.ravel(),np.full(n*n,y+.27),Z.ravel()],1); t,z,_=tr.hit(o,np.repeat([[0,-1.,0]],n*n,0)); fl=((t>=0)&(z<.45)).reshape(n,n)
        np.savez('work/occ%d.npz'%k,g=g,fl=fl,cell=cell,H=H)
        free=~g&fl; D=nd.distance_transform_edt(free)*cell
        # widest way from the stair's top to the next stair's foot
        def at(p): return int((p[2]+H)/cell),int((p[0]+H)/cell)
        if k>=1:
            top=st[k-2]['steps'][-1] if k>1 else (0,0,6.6); a1=st[k-2]['a1'] if k>1 else 0
            A=(np.sin(a1+.12)*6.0 if k>1 else 0,0,np.cos(a1+.12)*6.0 if k>1 else 6.7)
            tgt=[(0,0,3.2)] 
            if k<8: a0=st[k-1]['a0']; tgt.append((np.sin(a0-.16)*6.1,0,np.cos(a0-.16)*6.1))
            for T_ in tgt:
                best=0
                for r in np.arange(.15,1.2,.025):
                    L,_=nd.label(D>r); a,b=at(A),at(T_); 
                    def lab_(p):
                        w=L[max(0,p[0]-8):p[0]+9,max(0,p[1]-8):p[1]+9]; return set(np.unique(w))-{0}
                    if lab_(a)&lab_(b): best=r
                print('floor',k,'way from',np.round(A,2),'to',np.round(T_,2),'free width',round(2*best,2))
        out['fl%d'%k]=0
    pickle.dump((st,),open('work/stairs.pkl','wb'))
