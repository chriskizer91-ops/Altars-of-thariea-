from job import *
j=Job('t3')
for sel,g in [([85,86],'a'),([46,47],'b'),([48,49],'c'),([95-2,94],'d'),([50,51],'e')]:
    n=M[[i for i,m in enumerate(M) if m['geo']==sel[0]][0]]['name']; j.hisdraw(n,sel=sel,g=g)
j.hisdraw('blight_colossus_far',g='f'); j.hisdraw('blight_colossus',g='h'); j.hisdraw('blight_colossus',g='i',sel=[17,18,19,14,13])
V=[('a',(60,30,60),(2,35,0),50,45),('b',(60,30,60),(2,35,0),50,45),('c',(66,32,66),(0,40,0),50,50),('d',(48,16,48),(0,22,0),52,34),('e',(48,16,48),(0,22,0),52,34),('f',(230,60,230),(10,95,0),52,170),('h',(-40,120,60),(-8,76,-8),50,60),('i',(20,92,20),(-5,80,-14),50,40)]
for i,(g,e,a,f,R) in enumerate(V): j.view('w%d.jpg'%i,e,a,f,R,a,480,480,aor=R/18,g=g)
j.run(); sheet(['w%d.jpg'%i for i in range(len(V))],4,'t3.jpg')
for n in ['blight_giant','blight_weeping','blight_colossus']:
    for mi,g in his(n):
        if mi in(16,17): print(n,mi,np.percentile(g['color'][:,:3],[1,10,50,90,99,100],axis=0).round(2).tolist())
for gi in (86,88,94,96): print(gi,np.percentile(geo(gi)['color'][:,:3],[1,50,99,100],axis=0).round(2).tolist())
