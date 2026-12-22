from job import *; from lamps import *
j=Job('t2')
j.hisdraw('giant_redwood_far',sel=[87,88],g='a');j.hisdraw('giant_sequoia_far',sel=[91,92],g='b');j.hisdraw('giant_oak_far',sel=[95,96],g='c')
j.hisdraw('blight_crystals',g='d');j.hisdraw('Geode | amethyst',np.diag([9.4,13.4,9.7,1]),g='e');j.hisdraw('Geode | lilac quartz',np.diag([7.5,10.7,7.7,1]),g='f')
j.hisdraw('giant_mushroom',g='h');j.hisdraw('giant_mushroom_cluster',g='i');j.hisdraw('giant_dead_oak_far',sel=[84],g='j')
P,L=lamp_parts()
for k,g in [(0,'k'),(2,'l')]:
    print(k,P[k])
    for mt,gg,X in L[k]:
        X=X.copy();X[0,3]-=P[k,0];X[2,3]-=P[k,2];a=geo(gg);j.draw(a,a['idx'],mt,X,g=g)
V=[('a',(60,30,60),(2,35,0),50,45),('b',(66,32,66),(0,40,0),50,50),('c',(48,16,48),(0,22,0),52,34),('d',(26,12,26),(1,7,-2),40,18),('e',(12,9,16),(0,5.5,0),45,10),('f',(10,8,13),(0,4.5,0),45,9),
('h',(24,14,34),(1,15,0),52,22),('i',(28,16,30),(2,10,2),45,20),('j',(48,16,48),(0,18,2),50,30),('k',(3.2,3.6,5.2),(0,2.3,0),50,4),('l',(3.2,3.6,5.2),(0,2.3,0),50,4)]
for i,(g,e,a,f,R) in enumerate(V): j.view('w%d.jpg'%i,e,a,f,R,a,480,480,aor=R/18,g=g)
j.run(); sheet(['w%d.jpg'%i for i in range(len(V))],4,'t2.jpg')
