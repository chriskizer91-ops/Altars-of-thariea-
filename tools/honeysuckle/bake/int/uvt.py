import uv as U; from uv import *
vis=pickle.load(open('work/vis.pkl','rb')); prep(vis); a=sys.argv[1]
L=[(n,ci) for n in ATL[a] for ci,c in enumerate(E(n).cl) if c.get('uvv',1) is not None]
for (nd,ns,ro,stw,mc) in ((2,1000,.01,6,3),(1,.05,.01,3,6),(.4,.02,.005,2,8),(.2,.0,.002,1,12)):
    t=time.time(); at=xatlas.Atlas()
    for n,ci in L:
        c=E(n).cl[ci]; c['d']=dens(n,E(n),c); at.add_mesh((c['v'][c['sv']]*c['d']).astype('f4'),c['sf'].astype('u4'),c['sn'].astype('f4'))
    co=xatlas.ChartOptions(); co.normal_deviation_weight=nd; co.normal_seam_weight=ns; co.roundness_weight=ro; co.straightness_weight=stw; co.max_cost=mc; co.max_iterations=1
    po=xatlas.PackOptions(); po.padding=10; po.texels_per_unit=100.; po.create_image=False
    at.generate(co,po); print(nd,ns,ro,stw,mc,'charts',at.chart_count,at.width,at.height,round(at.utilization,2),round(time.time()-t,1),flush=True)
