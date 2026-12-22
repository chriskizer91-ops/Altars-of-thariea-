"""ties everything together: ext.model.js   (python3 final.py)"""
from uniq import *
from exp import *
import pickle, exp
S=1/2.04; r2=lambda x,k=3:float(round(float(x),k))
L=lambda f:pickle.load(open(f'bk/parts_{f}.pkl','rb'))
parts=[]
for p in L('body'):
    if p['name'] in('body_door','body_doorL','body_doorR'): continue
    parts.append(p)
parts+=L('uniq')+L('door')+L('crown')+L('vines')+L('leaves')+L('flowers')
F=lambda n,k,a,b:(n,k,a,b)
Q=dict(body=dict(col=(80,4096),nrm=(86,2048),orm=(80,2048),glow=(82,2048)),crown=dict(col=(80,4096),nrm=(82,3072),orm=(80,2048),glow=(82,2048)),
 wall=dict(col=(86,1024),nrm=(84,1024),orm=(82,512)),stone=dict(col=(86,1024),nrm=(84,1024),orm=(82,512)),gold=dict(col=(86,1024),nrm=(84,1024),orm=(84,1024)),
 vines=dict(col=(86,1024),nrm=(84,1024),orm=(82,1024)),leaves=dict(col=(86,512),nrm=(84,512),orm=(82,256)),flowers=dict(col=(88,1024),nrm=(84,1024),orm=(82,512),glow=(86,1024)))
def pica(path,q):
    im=Image.open(path); b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=5,alpha_quality=90); print(path,im.size,im.mode,round(len(b.getvalue())/1e3),'KB'); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
maps={}
for a,ks in Q.items():
    maps[a]={}
    for k,(q,sz) in ks.items():
        f=f'out/{a}_{k}.png'; w,h=Image.open(f).size
        maps[a][k]=pica(f,q) if (a,k)==('flowers','col') else pic(f,q,(sz,sz*h//w))
# ---- what stands in the way of a walker or a flyer, in metres
sol=[]; cyl=lambda x,z,r,a,b:sol.append(dict(x=r2(x),z=r2(z),r=r2(r),y0=r2(a),y1=r2(b))); bx=lambda x,z,w,d,rot,a,b:sol.append(dict(x=r2(x),z=r2(z),w=r2(w),d=r2(d),rot=r2(rot,4),y0=r2(a),y1=r2(b)))
cyl(0,0,13.1,0,3.4)
for k in range(1,14):
    a=k*tau/14
    for R,dp,y0,y1 in((16.67,3.4,0,3.16),(13.63,3.2,3.4,31.6)):
        ap_=R*np.cos(tau/28)-dp/2; bx(np.sin(a)*ap_,np.cos(a)*ap_,2*R*np.sin(tau/28),dp,a if a<np.pi else a-tau,y0,y1)
for s in(-1,1): bx(s*2.98,13.4,1.72,2.3,0,3.0,12.2)      # the gate's two jambs
bx(0,13.4,4.3,2.3,0,8.75,12.2)                            # the wall over the gate
for s in(-1,1):
    for z0,z1 in((14.4,17.4),(17.4,20.6),(20.6,24.0)):
        zc=(z0+z1)/2; bx(s*(3.78+(zc-14.71)*.1157),zc,.72,z1-z0,s*.1152,0,3.71-(z0-14.71)*.3638+.85)
for a,b in [(p,q) for p,q in pickle.load(open('bk/pillars.pkl','rb'))]:
    t=(5.-a[1])/(b[1]-a[1]); c=a+(b-a)*t; cyl(c[0],c[2],.42 if abs(c[0])<4 and c[2]>0 else .55,3.2,7.)
for j in range(6):
    w=insts(M[293+5*j])[0]; s=np.linalg.norm(w[:3,0]); c=w[:3,3]*S; top=(w@np.array([0,60,0,1]))[1]*S; tip=(w@np.array([0,92,0,1]))[1]*S
    cyl(c[0],c[2],s*6.2*S,0,2.4*top/60); cyl(c[0],c[2],s*5.6*S,2.4*top/60,top); cyl(c[0],c[2],s*2.6*S,top,tip)
for R,a,b in((11.2,31.6,46),(10.3,46,60),(9.6,60,75.4)): cyl(0,0,R,a,b)
nr=0; steps=[]
for i in(421,422,423):
    w=insts(M[i])[0]
    for t,vv,ff,fi in fits(i,True):
        P=ap(w,t[1])*S; r=t[2]*S*np.linalg.norm(w[:3,0]); last=None
        for c,q in zip(P,r):
            if q<.24 or c[1]+q<.5 or c[1]-q>2.0: last=None; continue
            if abs(c[0])<4.9 and 14<c[2]<25: steps.append((c.round(1).tolist(),r2(q))); continue
            if np.hypot(c[0],c[2])<15: continue
            if last is not None and np.linalg.norm(c-last)<q*1.5: continue
            last=c; cyl(c[0],c[2],q*.92,max(0,c[1]-q),c[1]+q); nr+=1
print('solids',len(sol),'of roots',nr,'roots over the steps (left out)',steps)
import re
bw=pickle.load(open('bk/bloomw.pkl','rb'))
meta=dict(units='metres',src='The Honeysuckle Tower, outside',height=133,dial=dict(c=[0,r2(198.62*S),r2(-10.163*S)]),wheel=dict(c=[0,r2(198.62*S),r2(-13.2*S)]),
 gate=dict(x=0,y=3.44,z=14.66,w=r2(2*3.8*S),h=r2((16.97-7.0)*S),depth=1.8),steps=dict(z0=24.16,y0=0,z1=14.71,y1=3.44,w=5.8,n=29),
 seat=dict(x=0,y=76.27,z=0,r=8.2),bloomSpots=int(len(bw)),solid=sol)
write('ext.model.js','ext',meta,maps,parts)
import collections
c=collections.OrderedDict()
for p in parts: c.setdefault(p['name'],[0,0,0]); c[p['name']][p['lod']]+=p['tris']*p.get('n',1)
g=collections.OrderedDict()
for n,v in c.items(): k='body' if n.startswith('body') else n; g[k]=[a+b for a,b in zip(g.get(k,[0,0,0]),v)]
print(json.dumps(c)); print(json.dumps(g)); print('all',[sum(v[k] for v in g.values()) for k in range(3)],'parts',len(parts)); print('gate',meta['gate'])
