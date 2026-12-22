import numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
class Tracer:
    def __init__(s,P): # (T,3,3)
        s.P=np.asarray(P,'f4'); s.sc=rs.EmbreeScene(); s.m=TriangleMesh(s.sc,s.P)
    def hit(s,o,d,tmax=None):
        """-> tri (-1 none), t, bary(n,3)"""
        o=np.ascontiguousarray(o,'f4');d=np.ascontiguousarray(d,'f4'); r=s.sc.run(o,d,None if tmax is None else np.full(len(o),tmax,'f4'),query='INTERSECT',output=1)
        u,v=r['u'],r['v']; return r['primID'].astype(np.int64),r['tfar'],np.stack([1-u-v,u,v],1)
    def occ(s,o,d,tmax):
        t=np.array(np.broadcast_to(np.asarray(tmax,'f4'),(len(o),))); r=s.sc.run(np.ascontiguousarray(o,'f4'),np.ascontiguousarray(d,'f4'),t,query='OCCLUDED'); return r!=-1
def cam_rays(eye,yaw,pitch,fov,w,h):
    t=np.tan(np.radians(fov)/2); x=(np.arange(w)+.5)/w*2-1; y=1-(np.arange(h)+.5)/h*2; X,Y=np.meshgrid(x*t*w/h,y*t); d=np.stack([X,Y,-np.ones_like(X)],-1).reshape(-1,3)
    cp,sp,cy,sy=np.cos(pitch),np.sin(pitch),np.cos(yaw),np.sin(yaw)
    d=d@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]).T@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]).T
    d/=np.linalg.norm(d,axis=1,keepdims=True); return np.broadcast_to(np.asarray(eye,float),d.shape).copy(),d
def look_yp(eye,tgt):
    f=np.array(tgt,float)-eye; f/=np.linalg.norm(f); return np.arctan2(-f[0],-f[2]),np.arcsin(f[1])
