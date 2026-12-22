from lowm import *
def cy(v): return v  # placeholder
def annulus(rows,seg,y0,a0=0,a1=2*np.pi):
    """surface of revolution, rows of (r,h). returns v,f facing up"""
    full=abs(a1-a0-2*np.pi)<1e-6; A=a0+(a1-a0)*np.arange(seg if full else seg+1)/seg; v=[];f=[];ix=[]
    for r,h in rows:
        if r==0: ix.append([len(v)]*len(A)); v.append((0,y0+h,0)); continue
        ix.append(list(range(len(v),len(v)+len(A)))); v+=[(np.sin(a)*r,y0+h,np.cos(a)*r) for a in A]
    n=len(A)
    for i in range(len(rows)-1):
        for j in range(n if full else n-1):
            a,b=ix[i][j],ix[i][(j+1)%n]; c,d=ix[i+1][j],ix[i+1][(j+1)%n]
            if a!=b: f.append((a,c,b)) if ((j+i)%2 or a==b) else f.append((a,c,d)); 
            if a==b: f.append((a,c,d))
            else: f.append((b,c,d)) if ((j+i)%2) else f.append((a,d,b))
    v=np.array(v);f=np.array(f); n_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); s=n_[:,1]<0; f[s]=f[s][:,::-1]; return v,f
def rose(e,k):
    y=2.4+6*(k-1); hi=Soup([(62,[k-1]),(63,[k-1]),(74,[k-1])]); n=[m for m in (17,19,21,23,25,27,29,31)][k-1]; s=Soup([n]); s.keep((s.P[:,:,1].max(1)<y+.01)&(np.hypot(s.P[:,:,0],s.P[:,:,2]).max(1)<5.4)); hi.cat(s)
    v,f=annulus(ROWS,54,y); return e.panel(v,f,hi,.035,None,dens=1.)
_g=.012
ROWS=[(0,_g),(1.0,_g),(2.0,_g),(2.95,_g),(3.0,_g),(3.022,.038),(3.056,.038),(3.076,_g),(3.133,_g),(3.163,.054),(3.2,.076),(3.237,.054),(3.264,_g),(4.146,_g),(4.166,.038),(4.196,.038),(4.215,_g),(5.133,_g),(5.16,.046),(5.2,.046),(5.228,0.),(5.33,-.03)]
NAVE=[17,19,21,23,25,27,29,31]
def ring(k): # the floor slab's outer ring (top)
    y=2.4+6*(k-1); s=Soup([NAVE[k-1]]); r=np.hypot(s.P[:,:,0],s.P[:,:,2]).max(1); up=np.cross(s.P[:,1]-s.P[:,0],s.P[:,2]-s.P[:,0])[:,1]; return s,y,r,up
def slab_top(k): s,y,r,up=ring(k); return s.keep((s.P[:,:,1].max(1)<y+.01)&(r>5.4)&(np.abs(up)>1e-6)&(s.P[:,:,1].min(1)>y-.02)|((s.P[:,:,1].max(1)<y+.01)&(r>5.4)&(np.abs(up)<=1e-6)))
def slab_under(k): s,y,r,up=ring(k); return s.keep((s.P[:,:,1].max(1)<y-.2))   # underside of the floor above = ceiling
def bay(kind,at=None):
    """one wall bay in its own frame (z inwards)"""
    ids={0:(66,67,68),1:(69,70,71),2:(72,73)}[kind]; s=Soup([(i,[0]) for i in ids],xf=False); blk=(s.mat==10)&(s.P[:,:,2].max(1)<.1)
    hi=Soup([(i,[0]) for i in ids],xf=False).keep(blk); s.keep(~blk)
    return s,hi
def bays(k): # [(kind, matrix)]
    out=[]
    for kind,i in((0,66),(1,69),(2,72)):
        for A in world(ms[i]):
            if abs(A[1,3]-(2.4+6*(k-1)))<.2: out.append((kind,A))
    return out
PROPS=dict(rack=range(79,85),chair=range(85,88),garden=range(88,95),book=range(95,101),tinct=range(101,107),lamp=(107,108),censer=(109,110,111),votive=(11,12),harp=(52,53,54))
ROOMS={1:[*range(112,118),*range(216,220)],2:[118,119,*range(220,224)],3:[*range(120,132),*range(224,228)],4:[*range(132,142),*range(228,231)],5:[*range(142,151),*range(163,168),*range(231,234)],6:[*range(151,159),*range(234,238)],7:[*range(159,163),*range(238,242)],8:[*range(193,216),*range(242,246)]}
def pinst(n,k):
    """matrices of prop n on floor k (1..8)"""
    i=list(PROPS[n])[0]; A=world(ms[i]); y=A[:,1,3]
    if n=='lamp': pass
    sel=(y>=2.1+6*(k-1)-(0))&(y<2.1+6*k); 
    if n=='votive': sel&=np.hypot(A[:,0,3],A[:,2,3])<6.5
    if n=='harp': sel&=np.hypot(A[:,0,3],A[:,2,3])<7
    A=A[sel].copy()
    if n=='rack' and k==1: # two racks on the stair side moved to the back wall, so there is a way to the first step
        t=[i for i in range(len(A)) if A[i,0,3]>3 and A[i,2,3]>2.5]
        for i,x in zip(t,(-1.36,1.36)): A[i,:3,:3]=np.eye(3); A[i,0,3]=x; A[i,2,3]=-6.95; A[i,1,3]=2.43
    if n=='rack' and k in(3,6,7): A[:,0,3]-=np.sign(A[:,0,3])*.12; A[:,2,3]+=.68 # a foot further from the lamps
    if n=='garden' and k==2: # the pots by the way round moved a hand's breadth outwards
        for i in range(len(A)):
            x,z=A[i,0,3],A[i,2,3]
            if 4.8<x<5 and 4.2<z<4.3: A[i,2,3]+=.30
            if 2<abs(x)<3.4 and 4<z<4.4: A[i,2,3]+=.60; A[i,0,3]-=.12*np.sign(x)
    return A
def pinst_window(k,violet):
    A=world(ms[4 if violet else 0]); y=A[:,1,3]; return A[(y>=2.1+6*(k-1))&(y<2.1+6*k)&(np.hypot(A[:,0,3],A[:,2,3])<7.7)]
