import light as L; from light import *
def add(pos,yaw=0.):
    L.load(); parts=pickle.load(open('work/parts.pkl','rb')); q=flat('kettle'); A=np.eye(4); c,s=np.cos(yaw),np.sin(yaw); A[:3,:3]=[[c,0,s],[0,1,0],[-s,0,c]]; A[:3,3]=pos
    e=L.D['kettle']; kp=[c_.get('keep') for c_ in e.cl]
    for c_ in e.cl: c_['keep']=None
    W,_=e.world()
    for c_,x in zip(e.cl,kp): c_['keep']=x
    g=np.array([[[-1,0,-1],[1,0,1],[1,0,-1]],[[-1,0,-1],[-1,0,1],[1,0,1]]],float); tr=Tracer(np.concatenate([W,g])); lt=shine(q['pos'],q['nor'],q['idx'],2,tr,[(np.array([-.5,.5,-.3]),WARM*.5,.8,.1)],ns=10,nh=8,reach=.5)
    parts['prop_kettle_1']=dict(q,light=lt/np.array([.43,.38,.46]),inst=A[None],atlas='props',k=1,el='kettle',icol=np.array([[.62,.52,.52]]),ref=None); pickle.dump(parts,open('work/parts.pkl','wb'),4); print(len(q['idx']))
if __name__=='__main__': add((.52,3.069,-.62),-.45)
