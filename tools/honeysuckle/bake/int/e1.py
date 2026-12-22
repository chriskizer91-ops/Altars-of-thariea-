import sys,time
from src import *; from tr import *
def view(sp,cams,out,w=640,h=480,cols=2,raw=False):
    tr=Tracer(sp.P); ims=[]
    for eye,tgt,fov in cams:
        y,p=look_yp(eye,tgt); o,d=cam_rays(eye,y,p,fov,w,h); t,z,b=tr.hit(o,d); k=t>=0; im=np.full((w*h,3),.12)
        al,em,ro,me,n=sp.shade(t[k],b[k],texel=.006); v=-d[k]; n=np.where(((n*v).sum(1)<0)[:,None],-n,n)
        dl=.45+.5*np.clip(n@np.array([.4,.75,.5]),0,1)+.5*np.clip((n*v).sum(1),0,1); im[k]=al*dl[:,None]*1.4+em*.6
        ims.append(Image.fromarray((l2s(np.clip(im,0,1))*255).astype('u1').reshape(h,w,3)))
    r=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*r))
    for i,im in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h))
    S.save(out,quality=88)
if __name__=='__main__':
    t0=time.time(); s=Soup([19,20]); print(s.P.shape,time.time()-t0)
    view(s,[((0,30,.01),(0,11,0),50),((0,10.5,6),(0,10.5,-7),80),((0,10.5,-6),(0,11,7),80),((14,20,14),(0,11,0),50)],'e_nave2.jpg'); print(time.time()-t0)
