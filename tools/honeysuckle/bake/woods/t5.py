from job import *; from kit import comps,recover
import trimesh
# what is in each solid piece: loose parts, their sizes
def rep(name,sel=None):
    for mi,g in his(name,sel):
        cs=comps(g['position'],g['idx']); 
        # triangles by component
        P=g['position']; lab=np.full(len(P),-1); 
        q,inv=np.unique(P,axis=0,return_inverse=True);inv=inv.reshape(-1);l2=np.full(len(q),-1)
        for k,c in enumerate(cs): l2[inv[c]]=k
        lt=l2[inv[g['idx'][:,0]]]; nt=np.bincount(lt,minlength=len(cs)); o=np.argsort(-nt)
        print(name,mi,J['mats'][mi]['name'],'tris',len(g['idx']),'comps',len(cs),[(int(nt[k]),np.round(P[cs[k]].min(0),1).tolist(),np.round(P[cs[k]].max(0),1).tolist()) for k in o[:4]],'median tris',np.median(nt))
for n in ['blight_giant','blight_colossus','blight_snag','giant_mushroom','giant_mushroom_cluster','Geode | amethyst']: rep(n)
rep('giant_redwood_far',[85,46]);rep('giant_oak_far',[93,50])
