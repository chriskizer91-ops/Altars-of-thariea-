from uniq import *; from bake import *
MUL=dict(lancet=1.45,lancetv=1.45,lancetb=1.7,finial=1.2,lantern=1.8,pier=1.15,pierb=1.15,wing=1.05,clere=1.25,cornice=1.2,harp=1.5,gallery=1.6,ivy=1.5,garch=1.1,gemring=1.4,lamp=1.3,bell=.78,rose=1.05)
MUL.update(MUL2)
def ready(cullit=True):
    for n,m in MODS.items():
        for p in m['patches']: p.lod(m['tol']); p.dens*=MUL.get(n,1)
        if cullit:
            for l in(0,1,2): cull([p for p in m['patches'] if not(getattr(p,'only2',0) and l<1)],l,m['ctx'])
    ps=[p for m in MODS.values() for p in m['patches']]
    return layout(ps,4096,4096,5)
