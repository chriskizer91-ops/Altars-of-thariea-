from scene import *
j=Job('z4'); e,a,f=CAM['cl']; build(j,'g',e)
for i,k in enumerate([{},{'raw':1}]): j.view('zz%d.jpg'%i,e,a,f,60,a,800,640,g='g',aor=2.,**k)
j.run(model=MODEL); sheet(['zz0.jpg','zz1.jpg'],2,'z2.jpg')
