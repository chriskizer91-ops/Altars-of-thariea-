from scene import *
# three road lengths end to end, near and far versions, looking along the joints
j=Job('z6')
for l,g in ((0,'a'),(1,'b')):
    for k in range(3): T=np.eye(4); T[2,3]=4.*k; j.part(f'pavers_prop_{l}',T,g=g)
    j.view(f'zz{l}.jpg',(1.5,2.2,-3),(-.5,0,4.5),55,9,(0,0,4),800,500,g=g,aor=.4)
j.run(model=MODEL); sheet(['zz0.jpg','zz1.jpg'],2,'z6.jpg')
