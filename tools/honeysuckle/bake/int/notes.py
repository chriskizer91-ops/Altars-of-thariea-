from pv import *; from tr import look_yp
import json
m=Model(); W=m.J['meta']['walk']; ims=[]
eyes={1:((0,4.1,4.9),None,62),2:((-1.0,10.2,4.9),None,62),4:((-2.6,22.2,3.0),None,62),6:((2.6,34.2,3.6),None,62)}
for n in W['notes']:
    k=n['k']; m.soup([k]); p,nn,up=[np.array(n[x],float) for x in('p','n','up')]; r=np.cross(up,nn); a=p-r*.105-up*.14;b=p+r*.105-up*.14;c=p+r*.105+up*.14;d=p-r*.105+up*.14; Q=np.array([[a,b,c],[a,c,d]]); S=m.S
    m.S=[np.concatenate([S[0],Q]),np.concatenate([S[1],np.repeat(nn[None,None],3,1).repeat(2,0)]),np.concatenate([S[2],np.full((2,3,2),.5)]),np.concatenate([S[3],np.full((2,3,3),[4.,3.6,2.8])]),np.concatenate([S[4],np.full(2,m.at.index('stone'))])]; m.tr=Tracer(m.S[0])
    e,t,f=eyes[k]; y,pp=look_yp(np.array(e),p); ims.append(m.shot(e,y,pp,f,800,560))
S=Image.new('RGB',(1600,1120)); [S.paste(i,(j%2*800,j//2*560)) for j,i in enumerate(ims)]; S.save('v_notes.jpg',quality=88)
