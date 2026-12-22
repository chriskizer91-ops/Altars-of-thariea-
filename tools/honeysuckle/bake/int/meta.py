"""measured numbers for the game -> work/meta.json"""
import pickle,json
from walk import *
from bott import widest
from src import *
def r_(x,n=3): return [round(float(v),n) for v in x]
def flatspot(tr,x,z,y,w=.21,d=.28,yaw=0.):
    """lay a sheet at x,z: best plane through what is under it"""
    P=[]
    for a in np.linspace(-.5,.5,5):
        for b in np.linspace(-.5,.5,5):
            lx,lz=a*w,b*d; px=x+lx*np.cos(yaw)+lz*np.sin(yaw); pz=z-lx*np.sin(yaw)+lz*np.cos(yaw); t,q,_=tr.hit(np.array([[px,y,pz]]),np.array([[0,-1.,0]])); P.append((px,y-q[0],pz))
    P=np.array(P); c=P.mean(0); u,s,v=np.linalg.svd(P-c); n=v[2]*np.sign(v[2][1]); off=((P-c)@n).max(); return c+n*(off+.003),n,((P-c)@n).max()-((P-c)@n).min()
def main():
    st,=pickle.load(open('work/stairs.pkl','rb')); W={}
    F=[]
    for k in range(1,9):
        y=2.4+6*(k-1); P=solidscene([k]); tr=Tracer(P); f=dict(k=k,y=round(y,3),r=7.05 if k==1 else 5.2)
        if k>1:
            a=np.radians(np.arange(0,360,1.)); hole=[]
            for rr in(5.7,6.45,7.1):
                o=np.stack([np.sin(a)*rr,np.full(360,y+.12),np.cos(a)*rr],1); i,z,_=tr.hit(o,np.repeat([[0,-1.,0]],360,0)); hole.append((i<0)|(z>.2))
            h=np.array(hole).all(0) if 0 else np.array(hole)[1]; e=np.where(h)[0]; f['opening']=dict(a0=int(e.min()),a1=int(e.max()+1),r0=5.27,r1=7.7,note='degrees, angle = atan2(x,z); no floor between a0 and a1 for r0<r<r1 (the stairs from below come up here)'); print(k,'opening',e.min(),e.max(),len(e))
        F.append(f)
    W['floors']=F; W['wall']=7.05; W['wallNote']='the ten flat walls stand 7.70 from the middle, column fronts and window sills reach in to about 7.2; 7.05 keeps shoulders clear'
    S=[]
    for s in st:
        k=s['from']; S.append(dict({'from':k,'to':k+1},steps=[list(p) for p in s['steps']],width=s['width'],rise=s['rise'],headroom=4.0,helix=dict(r=6.45,a0=s['a0'],a1=s['a1'],y0=round(2.4+6*(k-1),3),y1=round(2.4+6*k,3),n=s['n'],dir='angle grows from a0 through pi to a1 (a = atan2(x,z))'),foot=[round(float(np.sin(s['a0']-.16)*6.1),3),round(2.4+6*(k-1),3),round(float(np.cos(s['a0']-.16)*6.1),3)],top=[round(float(np.sin(s['a1']+.12)*6.0),3),round(2.4+6*k,3),round(float(np.cos(s['a1']+.12)*6.0),3)],rail=5.32))
    W['stairs']=S
    # ways through each room
    ways=[]
    for k in range(1,8):
        A=(0,6.5) if k==1 else tuple(S[k-2]['top'][::2]); T_=tuple(S[k-1]['foot'][::2]); w,m,p=widest(k,A,T_); w2,m2,_=widest(k,A,(0,3.3)); q=p[::max(1,len(p)//14)]+[p[-1]]; ways.append(dict(k=k,width=round(float(w),2),tight=r_(m,2),path=[r_(x,2) for x in q],toMiddle=round(float(w2),2))); print('way',k,round(w,2),m,round(w2,2))
    W['ways']=ways
    # solids
    solid={}
    from scipy.spatial import ConvexHull
    for k in range(1,9):
        y=2.4+6*(k-1); L=[]
        def cyl(x,z,r,h,n): L.append(dict(t='cyl',x=round(float(x),3),z=round(float(z),3),r=round(r,3),y0=round(y,3),y1=round(y+h,3),n=n))
        def box(A,w,d,h,n,dx=0,dz=0): c=A@np.array([dx,0,dz,1]); L.append(dict(t='box',x=round(float(c[0]),3),z=round(float(c[2]),3),w=round(w,3),d=round(d,3),rot=round(float(np.arctan2(A[0,2],A[2,2])),4),y0=round(y,3),y1=round(y+h,3),n=n))
        for A in pinst('lamp',k): cyl(A[0,3],A[2,3],.47,2.7,'lamp')
        for A in pinst('rack',k): box(A,2.56,.74,1.5,'candles')
        for A in pinst('garden',k):
            s=np.linalg.norm(A[:3,0]); 
            if k==2 and s<.7: continue
            cyl(A[0,3],A[2,3],.47*s,1.9*s,'pot')
        for A in pinst('chair',k): box(A,.88,.78,1.5,'chair')
        for A in pinst('book',k): box(A,2.24,.60,2.7,'books',0,.04)
        for A in pinst('tinct',k): box(A,3.3,.87,4.5,'tinctures',0,.06)
        if k==6:
            L+=[dict(t='box',x=-1.97,z=-.6,w=3.02,d=4.4,rot=0,y0=round(y,3),y1=round(y+1.2,3),n='bed')]+[dict(t='cyl',x=px,z=pz,r=.2,y0=round(y,3),y1=round(y+3.6,3),n='bedpost') for px in(-3.36,-.58) for pz in(-2.62,1.42)]
        if k==7: L+=[dict(t='cyl',x=0,z=-1.07,r=2.38,y0=round(y,3),y1=round(y+.62,3),n='mirror steps'),dict(t='box',x=0,z=-1.07,w=4.2,d=.4,rot=0,y0=round(y,3),y1=round(y+5,3),n='mirror')]
        if k==8: L+=[dict(t='cyl',x=0,z=-.67,r=2.57,y0=round(y,3),y1=round(y+.42,3),n='throne steps'),dict(t='box',x=0,z=-.75,w=2.1,d=1.75,rot=0,y0=round(y,3),y1=round(y+3.5,3),n='throne'),dict(t='box',x=-2.45,z=-.75,w=1.9,d=1.3,rot=0,y0=round(y,3),y1=round(y+2.4,3),n='crystals and flowers'),dict(t='box',x=2.45,z=-.75,w=1.9,d=1.3,rot=0,y0=round(y,3),y1=round(y+2.4,3),n='crystals and flowers')]
        # the room's own furniture, as blobs seen from above
        el=E('room%d'%k); [c.pop('keep',None) for c in el.cl]; P,_=el.world(); q=P[(P[:,:,1].max(1)>y+.25)&(P[:,:,1].min(1)<y+1.7)]; n=640;cell=.025; ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)/2; m=np.minimum(300,(ar/.0004).astype(int)+3); r=np.random.default_rng(1); t=np.repeat(np.arange(len(q)),m); s=(q[t]*r.dirichlet([.7]*3,len(t))[:,:,None]).sum(1); s=s[(s[:,1]>y+.2)&(s[:,1]<y+1.7)]; g=np.zeros((n,n),bool); g[((s[:,2]+8)/cell).astype(int),((s[:,0]+8)/cell).astype(int)]=True
        g=nd.binary_closing(g,iterations=3) if k not in(6,7) else g; lb,c=nd.label(g)
        if k in(6,7): # leave out what is listed by hand
            X,Z=np.meshgrid((np.arange(n)+.5)*cell-8,(np.arange(n)+.5)*cell-8); hand=((X<-.36)&(Z<1.62)&(X>-3.7)) if k==6 else (np.hypot(X,Z+1.07)<2.45)|((np.abs(Z+1)<.5)&(np.abs(X)<2.75)); lb,c=nd.label(g&~hand)
        for j in range(1,c+1):
            ij=np.argwhere(lb==j); 
            if len(ij)<60 or k==8: continue
            p=(ij[:,::-1]+.5)*cell-8; top=s[(np.abs(s[:,0]-p[:,0].mean())<np.ptp(p[:,0])/2)&(np.abs(s[:,2]-p[:,1].mean())<np.ptp(p[:,1])/2),1].max()-y
            if k==5 and np.ptp(p[:,0])>2 and p[:,1].mean()>3: # the organ: one cylinder every third pipe or so
                an=np.arctan2(p[:,0],p[:,1]); 
                for a in np.arange(an.min(),an.max(),.075): w=np.abs(an-a)<.04; 
                    # noqa
                for a in np.linspace(an.min()+.03,an.max()-.03,int(np.ptp(an)*6.7/.42)): L.append(dict(t='cyl',x=round(float(np.sin(a)*6.69),3),z=round(float(np.cos(a)*6.69),3),r=.23,y0=round(y,3),y1=round(y+5,3),n='organ'))
                continue
            h=p[ConvexHull(p).vertices]; best=None
            for a in np.radians(np.arange(0,90,1.)):
                R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); z=h@R; lo,hi=z.min(0),z.max(0); A_=np.prod(hi-lo)
                if best is None or A_<best[0]: best=(A_,a,lo,hi,R)
            cc=(h.max(0)+h.min(0))/2; rad=np.linalg.norm(h-cc,axis=1).max(); 
            if np.pi*rad*rad<best[0]*1.12: cyl(cc[0],cc[1],float(rad),float(top),'room')
            else: A_,a,lo,hi,R=best; ctr=R@((lo+hi)/2); L.append(dict(t='box',x=round(float(ctr[0]),3),z=round(float(ctr[1]),3),w=round(float(hi[0]-lo[0]),3),d=round(float(hi[1]-lo[1]),3),rot=round(float(-a),4) if abs(a)>1e-9 else 0,y0=round(y,3),y1=round(float(y+top),3),n='room'))
        solid[k]=L; print('solid',k,len(L),[x for x in L if x['n']=='room'])
    W['solid']=solid; W['solidNote']="box: w along its own x, d along its own z, turned by rot about +y (as three.js rotation.y). Rails of the stairs are not listed: keep r>5.45 on the stairs and away from the opening's edge at r=5.2."
    N=[]
    def note(k,where,p,n,face,tilt): N.append(dict(k=k,where=where,p=r_(p),n=r_(n),up=r_(face),dev=round(float(tilt),4)))
    t1=Tracer(Soup(ROOMS[1]).P); az=np.radians(18); ra=np.array([np.sin(az),0,np.cos(az)]); si=np.array([np.cos(az),0,-np.sin(az)]); Q=[]
    for h in(-.14,-.05,.05,.14):
        for x in(-.105,0,.105): o=np.array([0,3.80+h,-1.287])+ra*2+si*x; i,z,_=t1.hit(o[None],-ra[None]); Q.append(o-ra*z[0])
    Q=np.array(Q); c=Q.mean(0); u,ss,v=np.linalg.svd(Q-c); n=v[2]*np.sign(v[2]@ra); n0=n; up=np.array([0,1.,0])-n*n[1]; up/=np.linalg.norm(up); note(1,'pinned to the front of the stone cup that holds the flame, between two gold ribs, above the kettle; the cup leans out, so the sheet hangs a little forward',c+n*(((Q-c)@n).max()+.004),n,up,np.ptp((Q-c)@n))
    p,n,dv=flatspot(t1,-.40,-.50,3.22,yaw=.18); W['notesAlt']=[dict(k=1,where='flat on the top step, left of the kettle (half hidden behind the scales from the door)',p=r_(p),n=r_(n),up=r_([-np.sin(.18),0,-np.cos(.18)]))]
    c,nk,dk=flatspot(t1,.52,-.62,3.22,.24,.24); W['kettle']=dict(k=1,p=r_([.52,c[1]-.003,-.62]),rot=-.45,r=.105,h=.255,spout=[.186,.155],note='level stone step, 0.67 m above the floor; prop_kettle_1 already stands here'); print('kettle',c,nk,dk)
    s=Soup(ROOMS[2]); t2=Tracer(s.P); best=None
    for yy in np.arange(10.0,10.7,.05):
        for xx in np.arange(-.35,.36,.05):
            o=np.array([[xx+a*.21,yy+b*.28,5.] for a in(-.5,0,.5) for b in(-.5,0,.5)]); i,z,_=t2.hit(o,np.repeat([[0,0,-1.]],9,0)); 
            if (i<0).any() or z.max()>5.6: continue
            sp_=np.ptp(z); 
            if best is None or sp_<best[0]: best=(sp_,xx,yy,5-z)
    sp_,xx,yy,zz=best; Q=np.array([[xx+a*.21,yy+b*.28,zz[3*i+j]] for i,a in enumerate((-.5,0,.5)) for j,b in enumerate((-.5,0,.5))]); c=Q.mean(0); u,ss,v=np.linalg.svd(Q-c); n=v[2]*np.sign(v[2][2]); note(2,'pinned to the trunk of the tree, facing the way in',c+n*(((Q-c)@n).max()+.004),n,np.array([0,1,0])-n*n[1],sp_)
    S4=Soup(ROOMS[4]); q=S4.P.reshape(-1,3); q=q[(q[:,0]>-2.33)&(q[:,0]<-2.05)&(q[:,1]>21.53)&(q[:,1]<21.80)&(q[:,2]<0)]; zf=q[:,2].max(); ds=21.487; th=np.radians(26); n=np.array([0,np.sin(th),np.cos(th)]); up=np.array([0,np.cos(th),-np.sin(th)]); top=np.array([-2.19,0,zf+.006]); mid=np.array([-2.19,ds+.14*np.cos(th)+.004,zf+.006+.14*np.sin(th)]); print('stack front',zf,'foot z',mid[2]+.14*np.sin(th)); note(4,'leaning on the pile of books at the left of the big desk, beside the open book',mid,n,up,0.)
    t4=Tracer(S4.P); p,n,dv=flatspot(t4,-.74,-.515,22.3,yaw=.22); W['notesAlt'].append(dict(k=4,where='flat on the desk in front of the open book, at its right',p=r_(p),n=r_(n),up=r_([-np.sin(.22),0,-np.cos(.22)])))
    t6=Tracer(Soup(ROOMS[6]).P); best=None
    for xx in np.arange(-1.25,-.84,.04):
        for zz in np.arange(-.75,-.1,.05):
            p,n,dv=flatspot(t6,xx,zz,33.95,yaw=1.2)
            if n[1]>.8 and (best is None or dv-.15*n[0]<best[0]): best=(dv-.15*n[0],p,n,dv)
    W['notesAlt'].append(dict(k=6,where='flat on the bed cover, on the side towards the rug',p=r_(best[1]),n=r_(best[2]),up=r_([-np.sin(1.2),0,-np.cos(1.2)])))
    fr=np.array([.615,0,.788]); fr/=np.linalg.norm(fr); si=np.array([fr[2],0,-fr[0]]); bs=None
    for off in(-.31,-.28,.28,.31):
        for yy in np.arange(32.70,33.0,.03):
            Q=[]
            for h in(-.14,-.07,0,.07,.14):
                for x in(-.105,-.05,0,.05,.105): o=np.array([-.31,yy+h,2.003])+fr*1.5+si*(off+x); i,z,_=t6.hit(o[None],-fr[None]); Q.append(o-fr*z[0])
            Q=np.array(Q); d=Q@fr
            if d.min()>-1e3 and np.ptp(d)<.12 and (bs is None or np.ptp(d)-.02*(off>0)<bs[0]): bs=(np.ptp(d)-.02*(off>0),off,yy,Q.mean(0),d.max())
    _,off,yy,c,dm=bs; print('chest',off,yy,_); note(6,'pinned to the front of the chest under the rabbit, beside the lock',c+fr*(dm-c@fr+.004),fr,[0,1,0],_)
    W['notes']=N; W['notesNote']="p: middle of the sheet (already 3 mm clear), n: its normal, up: which way the top of the writing points; sheet 0.21 x 0.28"
    W['door']=dict(k=1,p=[0,2.4,6.2],face=[0,0,-1],note='just inside the gate (open passage 3.7 wide, 4.8 high, at z 7.8 to 8.3; the plank door prop_door_1 stands at z 8.64)')
    W['seat']=dict(k=8,p=[0,45.35,-.6],face=[0,0,1],throne=dict(x=0,z=-1.05,r=.95,cushion=45.98),dais=dict(x=0,z=-.67,r=2.57,h=.42,steps=[[2.57,.104],[2.34,.208],[2.11,.312],[1.88,.418]]),front=[[-.75,44.4,3.05],[.75,44.4,3.05]],frontNote='two free places 3.7 m from the seat, facing it')
    meta=dict(frame='metres, +y up, +z the gate side, x right; origin the tower middle, y as in his interior (floor 1 at 2.4)',lift=65/2.04,gain=1.6,glow=1.7,walk=W,light=dict(note='material colour = map * vertex colour (or instance colour) * gain; emission = glow map * glow',lamps={k:[dict(p=r_(p),c=r_(c/c.max()),i=round(float(c.max()),2),r=round(rr,2)) for p,c,rr,_ in __import__('light').lights(k)] for k in range(1,9)}),normal='tangent space, green up (towards v=0). three.js with flipY=false and no tangents: normalScale.set(1,-1)',far='game z-range',)
    json.dump(meta,open('work/meta.json','w'),default=float); print(json.dumps(N,indent=0)); print(len(json.dumps(meta,default=float)))
if __name__=='__main__': main()
