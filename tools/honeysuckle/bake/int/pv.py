"""reads int.model.js the way a game would and draws it (his page's own cameras)"""
import json,base64,io,sys
import numpy as np
from PIL import Image
from tr import *
l2s=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055); s2l=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
class Model:
    def __init__(s,f='int.model.js',lod=0):
        J=json.loads(open(f).read()[len('export default '):]); s.J=J; s.lod=lod; s.map={}; s.gain=1.6
        for a,m in J['maps'].items():
            for k,v in m.items():
                x=np.asarray(Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGB')).astype('f4')/255
                if k in('col','glow'): x=s2l(x).astype('f4')
                pyr=[x]
                while pyr[-1].shape[0]>32 and pyr[-1].shape[0]%2==0: z=pyr[-1]; pyr.append((z[::2,::2]+z[1::2,::2]+z[::2,1::2]+z[1::2,1::2])/4)
                s.map[a,k]=pyr
        s.P={(p['name'],p.get('lod',0)):p for p in J['parts']}
    def buf(s,p):
        d=lambda k,t:np.frombuffer(base64.b64decode(p[k]),t); g=p if 'pos' in p else s.P[p['ref'],p.get('lod',0)]; e=lambda k,t:np.frombuffer(base64.b64decode(g[k]),t)
        q=np.array(g['q']); pos=e('pos','<u2').reshape(-1,3)/65535*q[3:]+q[:3]; uv=e('uv','<u2').reshape(-1,2)/65535*p.get('uvs',1); n=e('nor','i1').reshape(-1,4)[:,:3]/127; idx=e('idx','<u4' if g['i32'] else '<u2').reshape(-1,3).astype(int); c=p if 'col' in p else g; col=np.frombuffer(base64.b64decode(c['col']),'u1').reshape(-1,4)[:,:3]/255
        inst=d('inst','<f4').reshape(-1,4,4).transpose(0,2,1) if 'inst' in p else np.eye(4)[None]; ic=d('icol','<f4').reshape(-1,3) if 'icol' in p else np.ones((len(inst),3)); return pos,uv,n,idx,col,inst,ic
    def soup(s,ks,only=None):
        P=[];N=[];Q=[];C=[];A=[]; at=list(s.J['maps'])
        for p in s.J['parts']:
            if p.get('lod',0)!=s.lod or p['k'] not in ks or (only and not only(p['name'])): continue
            pos,uv,n,idx,col,inst,ic=s.buf(p)
            for M_,c in zip(inst,ic): P.append((pos@M_[:3,:3].T+M_[:3,3])[idx]); nn=n@np.linalg.inv(M_[:3,:3]); N.append((nn/(np.linalg.norm(nn,axis=1,keepdims=True)+1e-9))[idx]); Q.append(uv[idx]); C.append((col*c)[idx]); A.append(np.full(len(idx),at.index(p['atlas'])))
        s.S=[np.concatenate(x) for x in(P,N,Q,C,A)]; s.tr=Tracer(s.S[0]); s.at=at; return s
    def shot(s,eye,yaw,pitch,fov=72,w=960,h=640,amb=1.,lamps=(),night=False,ss=1):
        o,d=cam_rays(eye,yaw,pitch,fov,w*ss,h*ss); t,z,b=s.tr.hit(o,d); k=np.where(t>=0)[0]; P,N,Q,C,A=s.S; T=t[k];B=b[k][:,:,None]; im=np.zeros((len(o),3)); im[:]=[.012,.016,.045] if night else [.05,.07,.16]
        n=(N[T]*B).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; uv=(Q[T]*B).sum(1); c=(C[T]*B).sum(1); v=-d[k]; hp=o[k]+d[k]*z[k,None]
        e1=P[T][:,1]-P[T][:,0];e2=P[T][:,2]-P[T][:,0];q1=Q[T][:,1]-Q[T][:,0];q2=Q[T][:,2]-Q[T][:,0]; det=q1[:,0]*q2[:,1]-q2[:,0]*q1[:,1]; dd=np.where(np.abs(det)<1e-12,1e-12,det)[:,None]; Tu=(e1*q2[:,1:2]-e2*q1[:,1:2])/dd; Tv=(e2*q1[:,:1]-e1*q2[:,:1])/dd; sg=np.sign(det)[:,None]
        X=np.cross(Tv,n)*sg;Y=np.cross(n,Tu)*sg; m=1/np.sqrt(np.maximum(np.maximum((X*X).sum(1),(Y*Y).sum(1)),1e-20))[:,None]; X*=m;Y*=m
        area=np.linalg.norm(np.cross(e1,e2),axis=1); uvd=np.sqrt(np.abs(det)/np.maximum(area,1e-12)); px=z[k]*2*np.tan(np.radians(fov)/2)/(h*ss)/np.maximum(.25,np.abs((n*v).sum(1)))**.5
        tex={}
        for key in('col','nrm','orm','glow'):
            r=np.zeros((len(k),3),'f4')
            for ai,a in enumerate(s.at):
                if (a,key) not in s.map: continue
                pyr=s.map[a,key]; w_=np.where(A[T]==ai)[0]; l=np.clip(np.round(np.log2(np.maximum(uvd[w_]*px[w_]*pyr[0].shape[0],1e-6))),0,len(pyr)-1).astype(int)
                for L in np.unique(l):
                    j=w_[l==L]; t_=pyr[L]; H=t_.shape[0]; x=uv[j]*H-.5; x0=np.floor(x).astype(int); f=(x-x0); g=lambda a_,b_:t_[(x0[:,1]+b_)%H,(x0[:,0]+a_)%H]; fx,fy=f[:,:1],f[:,1:]; r[j]=(g(0,0)*(1-fx)+g(1,0)*fx)*(1-fy)+(g(0,1)*(1-fx)+g(1,1)*fx)*fy
            tex[key]=r
        tn=tex['nrm']*2-1; nn=X*tn[:,:1]-Y*tn[:,1:2]+n*tn[:,2:]; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; bk=(nn*v).sum(1)<0; n2=np.where(((n*v).sum(1)<0)[:,None],-nn,nn)
        shape=(nn*n).sum(1).clip(0,1)*.35+.65+.22*(nn[:,1]-n[:,1]); out=tex['col']*c*s.gain*(np.asarray(amb)*shape[:,None]); ro=tex['orm'][:,1];me=tex['orm'][:,2]
        for lp,lc in lamps:
            l=np.array(lp)-hp; r=np.linalg.norm(l,axis=1); l/=r[:,None]; hv=l+v; hv/=np.linalg.norm(hv,axis=1,keepdims=True); nl=(n2*l).sum(1).clip(0); a2=np.maximum(ro,.2)**4; nh=(n2*hv).sum(1).clip(0); D=a2/(np.pi*((nh*nh)*(a2-1)+1)**2); F=.04+(tex['col']-.04)*me[:,None]; att=(1/(1+(r/2.2)**2))[:,None]; out+=(tex['col']*(1-me[:,None])*nl[:,None]*.32+F*np.minimum(D,6)[:,None]*nl[:,None]*.35)*att*np.array(lc)
        im[k]=out+tex['glow']*1.7; im=im.reshape(h*ss,w*ss,3)
        if ss>1: im=im.reshape(h,ss,w,ss,3).mean((1,3))
        from scipy.ndimage import gaussian_filter
        br=np.maximum(im-1.,0); im=im+.10*sum(gaussian_filter(br,(x,x,0)) for x in(4,14)); im=im*(1+im/9)/(1+im)*1.35 if 0 else 1-np.exp(-im*1.25); return Image.fromarray((np.clip(l2s(im),0,1)*255).astype('u1'))
HALLS=[(.08,2.4,5.58,0,-.049),(1.18,8.4,4.68,.24,.069),(.31,14.4,4.91,.057,-.123),(-1.91,20.4,-3.56,-2.891,-.11),(.48,26.4,-4.42,3.081,.031),(2.51,32.4,3.981,.774,-.11),(.99,38.4,4.017,.218,.087),(.08,44.4,5.74,.016,.19)]
if __name__=='__main__':
    lod=int(sys.argv[2]) if len(sys.argv)>2 else 0; m=Model(lod=lod)
    for r in map(int,sys.argv[1].split(',')):
        k=r+1; m.soup([k-1,k,k+1]); x,y,z,th,ph=HALLS[r]; im=m.shot((x,y+1.69,z),th,ph,ss=2 if len(sys.argv)<4 else 1); a=Image.open('/home/claude/work/honeytower/shot_r%d.jpg'%r); S=Image.new('RGB',(1920,640)); S.paste(a.resize((960,640)),(0,0)); S.paste(im,(960,0)); S.save('v_r%d%s.jpg'%(r,'_l1' if lod else ''),quality=88)
