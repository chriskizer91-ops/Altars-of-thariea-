from lib import *; from rt import raster as render; from mont import mont
import sys
mods={'lancet':[0,1,2,3],'violet':[4,5,6,7],'finial':[8,9,10],'lantern':[11,12],'cornice':[13,14],'pier':[15,16],'nave1':[17,18],'nave2':[19,20],'nave8':[31],'wing':list(range(32,39)),'clere':[39,40,41],'gate':[46,47,48],'ivy':[49,50,51],'harp':[52,53,54],'gallery':[55,56],'moons':[57,58,59],'bell':list(range(293,298))}
fs=[]
for k,ids in mods.items():
    it=[meshview(i,0,local=(k!='bell')) for i in ids]; V=np.concatenate([a[0] for a in it]); lo=V.min(0);hi=V.max(0); c=(lo+hi)/2; r=np.linalg.norm(hi-lo)/2
    print(k,lo.round(2),hi.round(2),sum(len(a[3]) for a in it))
    for j,d in enumerate([(.35,.25,1),(-1,.2,.3)]):
        d=np.array(d)/np.linalg.norm(d); im=render(it,c+d*r*2.9,c,40,640,640); p=f'/tmp/mod_{k}_{j}.png'; im.save(p); fs.append(p)
for a in range(0,len(fs),12): mont(fs[a:a+12],f'/tmp/mods{a//12}.jpg',4,480)
