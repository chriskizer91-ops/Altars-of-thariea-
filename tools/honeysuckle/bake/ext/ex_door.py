"""the gate's two leaves, each its own part about its own hinge"""
from setup import *; from exp import *
import pickle
ready(); parts=[]; m=MODS['door']; hz=29.92
for p,s in zip(m['patches'],(1,-1)):
    x0=s*3.8
    for l in(0,1,2):
        t=p.tris(l)
        if t is None: continue
        parts.append(part('door_r' if s>0 else 'door_l','body',t[0]*S_,t[1],uvpx(p,t[2])/4096,t[3],lod=l,side=2,hinge=[round(x0*S_,4),round(7*S_,4),round(hz*S_,4)])); print(s,l,len(t[3]))
# the shining gold between the frame's two rods takes its paint from the heart of the rose window's great gem (same Stargold)
q=[p for p in MODS['rose']['patches'] if getattr(p,'Fl',None) is not None and len(p.P)==3][0]; c0=uvpx(q,q.uv.mean(0)[None])[0]/4096
for l in(0,1,2):
    A=[];Fa=[];o=0; C1,C2=Cin[::1],Cout[::1]; n=min(len(C1),len(C2)); t=np.linspace(0,1,(13,8,4)[l])
    def at_(C,t): d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]); d/=d[-1]; return np.stack([np.interp(t,d,C[:,0]),np.interp(t,d,C[:,1])],1)
    a,b=at_(Cin,t),at_(Cout,t)
    for s in(1,-1):
        for i in range(len(t)):
            for u,zz in((0.,29.98),(.5,30.1),(1.,29.98)): w_=a[i]*(1-u)+b[i]*u; A.append((s*w_[0],w_[1],zz))
        for i in range(len(t)-1):
            for k in(0,1):
                x=o+3*i+k; f=[(x,x+1,x+3),(x+1,x+4,x+3)]; Fa+=f if s>0 else [(p_,r_,q_) for p_,q_,r_ in f]
        o=len(A)
    A=np.array(A); parts.append(part('body_doorframe','body',A*S_,np.tile([0,0,1.],(len(A),1)),np.tile(c0,(len(A),1)),np.array(Fa),col=np.tile([.8,.62,.36],(len(A),1)),lod=l)); print('frame',l,len(Fa))
pickle.dump(parts,open('bk/parts_door.pkl','wb'))
