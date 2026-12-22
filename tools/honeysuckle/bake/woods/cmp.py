import sys; from job import *; from lamps import *; SC=dict(wisteria_giant=('blight_giant',1.01),wisteria_weeping=('blight_weeping',1.13),wisteria_colossus=('blight_colossus',1.),fir=('giant_redwood_far',1.37,[87,88]),oak=('giant_oak_far',1.27,[95,96]),snag=('blight_snag',1.05),mushroom_a=('giant_mushroom',.44),mushroom_cluster=('giant_mushroom_cluster',.51),crystals_a=('blight_crystals',.85),crystals_b=('Geode | amethyst',(9.39,13.42,9.66)),crystals_c=('Geode | lilac quartz',(7.47,10.68,7.69)))
YO=dict(crystals_b=-.9,crystals_c=-.9)
MODEL=W_+'woods.model.js'; SZ=json.load(open(W_+'sizes.json'))
def hisg(j,piece,g):
    if piece in('lamp_tall','lamp_low'):
        P,L=lamp_parts(); k=0 if piece=='lamp_tall' else 2
        for mt,gg,X in L[k]: X=X.copy();X[0,3]-=P[k,0];X[2,3]-=P[k,2];a=geo(gg);j.draw(a,a['idx'],mt,X,g=g)
        return
    v=SC[piece]; s=v[1] if isinstance(v[1],tuple) else (v[1],)*3; Mm=np.diag([*s,1.]); Mm[1,3]=YO.get(piece,-.5); j.hisdraw(v[0],Mm,sel=v[2] if len(v)>2 else None,g=g)
def mine(j,piece,lod,g,matrix=np.eye(4)):
    for n in SZ:
        if n.startswith(piece+'_') and n.endswith('_%d'%lod) and n.rsplit('_',2)[0]==piece: j.part(n,matrix,g=g)
def compare(name,specs,w=480,h=480,**kw):
    """specs: (piece, lod or 'his', eye, at, fov, R, options)"""
    j=Job('cmp'+name); f=[]; seen=set()
    for n,(p,l,e,a,fv,R,o) in enumerate(specs):
        g=f'{p}{l}'; k=2.04 if l=='his' else 1.; 
        if g not in seen:
            seen.add(g); hisg(j,p,g) if l=='his' else mine(j,p,l,g)
        o={**kw,**o}; o['aor']=o.get('aor',R/18)*k; e,a=np.array(e)*k,np.array(a)*k; fn=f'c_{name}{n}.jpg'; f.append(fn); j.view(fn,e,a,fv,R*k,a,w,h,g=g,**o)
    j.run(model=MODEL); return f
if __name__=='__main__':
    w=sys.argv[1]
    if w=='trees':
        S=[]
        for p,H,D in [('wisteria_giant',20,26),('wisteria_weeping',21,34),('wisteria_colossus',98,125),('fir',50,44),('oak',28,32),('snag',21,24)]:
            for l in ('his',0,1,2): S.append((p,l,(D*.72,H*.35,D*.72),(0,H*.5,0),52,H*.95,{}))
        f=compare('t',S,480,420); sheet(f[:12],4,'cmp_t1.jpg'); sheet(f[12:],4,'cmp_t2.jpg')
    if w=='props':
        S=[]
        for p,H,D in [('crystals_a',8,13),('crystals_b',6,8),('mushroom_a',6,8),('mushroom_cluster',5.5,10),('lamp_tall',3,3.4),('lamp_low',2,2.6)]:
            for l in ('his',0,1): S.append((p,l,(D*.6,H*.62,D*.75),(0,H*.48,0),52,H*1.1,{}))
        f=compare('p',S,480,420); sheet(f,6,'cmp_p.jpg')
