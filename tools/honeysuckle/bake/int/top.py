import sys
from src import *; from tr import *
def top(ids,x0,x1,z0,z1,ytop,px=200):
    s=Soup(ids); t=Tracer(s.P); w=int((x1-x0)*px);h=int((z1-z0)*px); X,Z=np.meshgrid(x0+(np.arange(w)+.5)/px,z0+(np.arange(h)+.5)/px); o=np.stack([X.ravel(),np.full(w*h,ytop),Z.ravel()],1); i,z,b=t.hit(o,np.repeat([[0,-1.,0]],w*h,0)); k=i>=0; im=np.zeros((w*h,3)); al,em,_,_,n=s.shade(i[k],b[k]); im[k]=al*(.5+.7*n[:,1:2].clip(0,1))+em*.5; H=np.where(k,ytop-z,np.nan).reshape(h,w); return Image.fromarray((l2s(im.clip(0,1))*255).astype('u1').reshape(h,w,3)),H
from defs import ROOMS
a,H4=top(ROOMS[4],-2.8,2.4,-1.8,1.9,22.3,150); b,H6=top(ROOMS[6],-3.6,.6,-3,3,34.6,130); c,H1=top(ROOMS[1],-2,2,-3.3,.7,4.2,150)
W=max(a.width+c.width,b.width); S=Image.new('RGB',(a.width+b.width+c.width,max(a.height,b.height,c.height))); S.paste(a,(0,0));S.paste(b,(a.width,0));S.paste(c,(a.width+b.width,0)); S.save('v_top.jpg')
print(a.size,b.size,c.size); np.savez('work/tops.npz',H4=H4,H6=H6,H1=H1)
