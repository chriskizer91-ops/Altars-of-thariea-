"""parts + pictures, for looking at"""
import pickle,sys,os
from view import *; from mont import mont
S=1/2.04
def maps(names=('body','wall','stone','gold','crown','vines','leaves','flowers')):
    m={}
    for n in names:
        d={k:Image.open(f'out/{n}_{k}.png') for k in('col','nrm','orm','glow') if os.path.exists(f'out/{n}_{k}.png')}
        if d: m[n]=d
    return m
def parts(fs=('body','uniq','door','crown','vines','leaves','flowers')):
    p=[]
    for f in fs:
        if os.path.exists(f'bk/parts_{f}.pkl'): p+=pickle.load(open(f'bk/parts_{f}.pkl','rb'))
    C={'dial':[0,198.62/2.04,-10.163/2.04],'wheel':[0,198.62/2.04,-13.2/2.04]}   # recentre
    p=[q for q in p if q['name']!='body_door']
    for q in p:
        if q['name'] in C:
            for k in range(3): q['q'][k]+=C[q['name']][k]
    return p
VIEWS={'main':([86,104,464],[0,131,0],38),'crown':([29,210,269],[0,198,-3],39),'gate':([-5.5,6.9,73.6],[1,23.3,30],60),'bloom':([23.5,37,59],[18.3,34,30],37),'back':([-60,110,-460],[0,131,0],38),'base':([60,50,130],[0,40,0],50),'mid':([-50,105,110],[0,105,0],45),'skull':([25,195,90],[0,185,15],45),'belfry':([70,120,60],[38,75,20],45),'roof':([45,172,60],[0,155,0],45),'seat':([0,160,5],[0,170,40],80),'seat2':([0,159,8],[0,180,-10],90),'door':([2,13,52],[0,14,30],55)}
def shoot(sc,names,pre,w=960,h=640,aa=1,mode='day'):
    fs=[]
    for n in names:
        e,t,f=VIEWS[n]; o=f'/tmp/{pre}_{n}.png'; sc.shot(np.array(e)*S,np.array(t)*S,f,w,h,aa,mode).save(o); fs.append(o)
    return fs
