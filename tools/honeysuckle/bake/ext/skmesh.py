import bpy,numpy as np,sys,pickle
sys.path.insert(0,'.')
from lib import *; from comp import *
from collections import Counter
g=geo(239);w=insts(M[246])[0]; v,f,_,_=weld(g['position'].astype(float),g['idx'],1e-4); cc=sorted(comps(v,f),key=len); v=v@w[:3,:3].T+w[:3,3]
a,b=sub(v,f[cc[-1]]); ec=Counter(map(tuple,np.sort(np.concatenate([b[:,:2],b[:,1:],b[:,[2,0]]]),1).tolist())); print('edges by faces',Counter(ec.values()))
me=bpy.data.meshes.new('s');me.from_pydata(a.tolist(),[],b.tolist());ob=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
m=ob.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.2;m.use_smooth_shade=True; bpy.ops.object.modifier_apply(modifier='r'); print('remesh',len(ob.data.polygons))
out=[]
for n in (9000,2600,800):
    q=len(ob.data.polygons); t=sum(len(p.vertices)-2 for p in ob.data.polygons)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=n/t;m.use_collapse_triangulate=True;m.use_symmetry=(n<9000);m.symmetry_axis='X'; bpy.ops.object.modifier_apply(modifier='d')
    V=np.array([x.co[:] for x in ob.data.vertices]);F=np.array([p.vertices[:] for p in ob.data.polygons]); print(n,len(F)); out.append((V,F))
pickle.dump(out,open('bk/skmesh.pkl','wb'))
for c in cc[:-1]:
    a,b=sub(v,f[c]); ec=Counter(map(tuple,np.sort(np.concatenate([b[:,:2],b[:,1:],b[:,[2,0]]]),1).tolist())); print(len(a),len(b),Counter(ec.values()))
raw=g['idx'][:3];print(raw)
