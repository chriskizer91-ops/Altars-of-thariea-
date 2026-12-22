import sys,time; from job import *; from crown import *

j=Job('t4'); fl=[]
for q,(i,nm,S,sel) in enumerate([(1,'blight_giant',1,[22,25]),(2,'blight_weeping',1,[26,29])]):
    j.hisdraw(nm,g='h%d'%i)
    for l in (0,1):
        t=time.time(); B=crown(i,l); A,I,sky=finish(B,S,lambda P:P[:,1]*0); print(nm,l,len(I),'tris',len(A['position']),'verts',round(time.time()-t,1),'s sky',np.percentile(sky,[5,50,95]).round(2),'clipped',(A['color'][:,:3]>=.999).mean().round(3))
        j.hisdraw(nm,g='m%d%d'%(i,l),sel=sel); j.draw(A,I,-1,cut=.3,maps=dict(col=W_+'bloom.png'),g='m%d%d'%(i,l))
    c=(2,20,1)
    for g in ['h%d'%i,'m%d0'%i,'m%d1'%i]:
        for v,(e,a,f) in enumerate([((48,14,48),c,46),((16,3.4,14),(4,26,2),66),((30,50,34),(2,28,2),45)]):
            j.view('x_%s_%d.jpg'%(g,v),e,a,f,38,c,640,560,aor=2.,g=g); fl.append('x_%s_%d.jpg'%(g,v))
j.run(); sheet(fl[:9],3,'t4a.jpg'); sheet(fl[9:],3,'t4b.jpg')

for i in (1,2):
    for v in range(3):
        o=[]
        for g in ('h%d'%i,'m%d0'%i,'m%d1'%i):
            a=np.asarray(Image.open(W_+'x_%s_%d.jpg'%(g,v))).astype(float); m=np.abs(a-[107,140,179]).sum(2)>40; o.append((a[m].mean(0).round(0).tolist(),round(m.mean(),3)))
        print(i,v,o)
