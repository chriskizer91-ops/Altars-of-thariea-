from solids import *
g=dict(his('blight_giant'))[19]; cs=compsplit(g); print([(len(c['idx']),np.ptp(c['position'],0).round(1).tolist()) for c in cs])
def nch(m,**k):
    at=xatlas.Atlas(); co=xatlas.ChartOptions(); co.max_iterations=6; co.max_cost=24; co.normal_deviation_weight=.7; co.normal_seam_weight=0; co.roundness_weight=.01; co.straightness_weight=2; co.texture_seam_weight=0
    for a,b in k.items(): setattr(co,a,b)
    at.add_mesh(m['position'].astype(np.float32),m['idx'].astype(np.uint32),m['normal']); at.generate(co,xatlas.PackOptions()); return at.chart_count
for c in cs[:3]+cs[9:12]:
    r=[]
    for ag in (1,3,5): 
        m=simp(c,int(len(c['idx'])*.31),agg=ag); r.append((len(m['idx']),len(compsplit(m)),nch(m),nch(m,normal_deviation_weight=.2)))
    print(len(c['idx']),nch(simp(c,99999)),r)
