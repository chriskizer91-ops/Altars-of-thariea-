from solids import *
for nm in ('blight_giant','blight_weeping','blight_snag'):
    g=dict(his(nm))[19]; P=g['position']; I=g['idx']
    cs=compsplit(g)
    for c in (cs[0],cs[6],cs[9],cs[12],cs[13],cs[18]):
        I=c['idx']; e=np.abs(np.concatenate([I[:,0]-I[:,1],I[:,1]-I[:,2],I[:,0]-I[:,2]])); u,n=np.unique(e,return_counts=True); print(nm,len(I),'nv',len(c['position']),dict(zip(u.tolist(),n.tolist())), I[:3].tolist(), 'dupe',len(np.unique(c['position'].round(4),axis=0)))
