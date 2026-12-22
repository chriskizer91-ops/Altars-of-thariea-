from uv import *; from e1 import view
D=pickle.load(open('work/uv_roomsb.pkl','rb')); e=D['room6']
c=[c for c in e.cl if c.get('uvv',1) is not None and len(c['lf'])==1482][0]
s=Soup([]); 
for a in('P','N','UV','C','mat','src','ins'): setattr(s,a,getattr(e.sp,a)[c['k']])
m=s.P.mean((0,1)); print(m)
view(s,[(m+[0,.1,1.5],m,60),(m+[.6,.1,.5],m+[.5,0,0],40)],'e_frill.jpg')
s=Soup(ROOMS[6]); view(s,[((3.3,35.6,2.8),(-1.5,33.3,-.5),65),((0,34,0),(-2,33.4,0),75)],'e_room6.jpg',800,600)
