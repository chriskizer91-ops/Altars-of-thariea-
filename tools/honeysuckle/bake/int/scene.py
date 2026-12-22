from defs import *
_E={}
def E(n,d='work/el_%s.pkl'):
    if n not in _E: _E[n]=pickle.load(open(d%n,'rb'))
    return _E[n]
def trans(y): A=np.eye(4); A[1,3]=y; return A
SPRAY=None
def sprays():
    """places of the 15 honeysuckle sprays round the throne -> split between the two shapes"""
    A=np.concatenate([world(ms[i]) for i in(169,173,177,181,185,189)]); 
    return A
def items(k,shell=True):
    """[(part name, element, [matrices])] of floor k"""
    I=np.eye(4); L=[]
    if shell:
        if k<8: L+=[('shell%d'%k,'shell',[trans(6*(k-2))]),('prop_rose_%d'%k,'rose',[trans(6*(k-2))]),('prop_slab_%d'%k,'slab',[trans(6*(k-2))])]
        else: L+=[('prop_rose_8','rose',[trans(36)]),('shell8','slab8',[I])]
        if k==1: L+= [('prop_ring_1','ring1',[I]),('prop_door_1','door',[I])]
        if k<8:
            for kind in(0,1,2):
                m=[A for q,A in bays(k) if q==kind]
                if m: L.append(('prop_%s_%d'%(('walla','wallb','gate')[kind],k),'wall%d'%kind,m))
    L.append(('room%d'%k,'room%d'%k,[I]))
    for n in PROPS:
        m=pinst(n,k)
        if len(m): L.append(('prop_%s_%d'%(n,k),n,list(m)))
    for n,v in(('window',0),('winviolet',1)):
        m=pinst_window(k,v) if k<8 else []
        if len(m): L.append(('prop_%s_%d'%(n,k),n,list(m)))
    if k==8:
        S=sprays(); L+=[('prop_sprayA_8','sprayA',list(S[::2])),('prop_sprayB_8','sprayB',list(S[1::2])),('prop_outer_8','outer',[I])]
        A=world(ms[32]); A=[a for a in A if np.hypot(a[0,3],a[2,3])<10 and a[1,3]>44]; L.append(('prop_spirelet_8','spirelet',A))
    return L
if __name__=='__main__':
    T=0
    for k in range(1,9):
        L=items(k); r={}
        for p,e,m in L: r[p]=r.get(p,0)+E(e).tris()*len(m)
        print(k,sum(r.values()),r)
