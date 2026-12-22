import bpy,numpy as np
def _mesh(v,f):
    me=bpy.data.meshes.new('m'); me.vertices.add(len(v)); me.vertices.foreach_set('co',np.asarray(v,'f4').ravel()); me.loops.add(len(f)*3); me.loops.foreach_set('vertex_index',np.asarray(f,'i4').ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,3*len(f),3,dtype='i4')); me.update(calc_edges=True); return me
def bdecimate(v,f,ratio):
    c=v.mean(0); s=10/np.ptp(v,axis=0).max(); me=_mesh((v-c)*s,f); ob=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(ob); m=ob.modifiers.new('d','DECIMATE'); m.ratio=ratio; m.use_collapse_triangulate=True
    dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg); r=e.to_mesh(); r.calc_loop_triangles(); V=np.empty(len(r.vertices)*3,'f4'); r.vertices.foreach_get('co',V); F=np.empty(len(r.loop_triangles)*3,'i4'); r.loop_triangles.foreach_get('vertices',F); e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return V.reshape(-1,3).astype(float)/s+c,F.reshape(-1,3).astype(int)
if __name__=='__main__':
    import time
    from low import *
    sp=Soup([(77,[1]),(60,[1])]); lab=split(sp); done=set()
    s2=Soup([(i,[0]) for i in (81,107,108,109)],xf=False); l2=split(s2)
    for S_,l in((sp,lab),(s2,l2)):
        for c in range(l.max()+1):
            k=l==c; n=k.sum()
            if (n,S_.src[k][0]) in done or n<30: continue
            done.add((n,S_.src[k][0])); v,f=weld(S_.P[k]); S=samples(v,f); t=time.time(); o=[]
            for r in(.7,.5,.35,.25,.15):
                V,F=bdecimate(v,f,r); o.append((len(F),round(float(ptri(S,V[F]).max())*1000,1)))
            print(M[S_.mat[k][0]]['name'],n,np.ptp(v,axis=0).round(2),o,round(time.time()-t,2))
