import pickle,base64,json,os; from job import *; from assemble import SCALE,YOFF
from leafatlas import W_ as _w
PA=pickle.load(open(W_+'parts.pkl','rb')); b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
Q=dict(bloom=(74,60),leaf=(76,60))
def web(src,dst,q,aq=None,size=None):
    im=Image.open(W_+src); 
    if size: im=im.resize(size(im.size),Image.LANCZOS)
    im.save(W_+dst,quality=q,method=6,**(dict(alpha_quality=aq,exact=True) if aq else {})); return 'data:image/webp;base64,'+base64.b64encode(open(W_+dst,'rb').read()).decode()
half=lambda s:(s[0]//2,s[1]//2); th=lambda s:(s[0]*3//4,s[1]*3//4)
maps={'bloom':dict(col=web('bloom.png','m_bloom.webp',*Q['bloom'])),'leaf':dict(col=web('leaf.png','m_leaf.webp',*Q['leaf'],size=th)),
 'bark':dict(col=web('bark_col.png','m_bc.webp',75),nrm=web('bark_nrm.png','m_bn.webp',74),orm=web('bark_orm.png','m_bo.webp',70),glow=web('bark_glow.png','m_bg.webp',80)),
 'prop':dict(col=web('prop_col.png','m_pc.webp',82),nrm=web('prop_nrm.png','m_pn.webp',80,None,th),orm=web('prop_orm.png','m_po.webp',72),glow=web('prop_glow.png','m_pg.webp',80,None,th))}
out=[];sizes={}
for p in PA:
    P,I=p['P'],p['I']; 
    # join corners that are the same after rounding
    lo=P.min(0); s=np.maximum(np.ptp(P,0),1e-6); q=np.round((P-lo)/s*65535).astype(np.uint16); u=np.round(p['U']*65535).astype(np.uint16); n=np.zeros((len(P),4),np.int8); n[:,:3]=np.round(p['N']*127); c=np.round(p['C'].clip(0,1)*255).astype(np.uint8)
    key=np.concatenate([q.astype(np.int32),u.astype(np.int32),n.astype(np.int32),c.astype(np.int32)],1); used=np.unique(I); m=np.full(len(P),-1); _,first,inv=np.unique(key[used],axis=0,return_index=True,return_inverse=True); 
    # keep the order in which the triangles use them (kinder to the graphics card)
    m[used]=inv.reshape(-1); I2=m[I]; order=np.full(len(first),-1); k=0
    fl=I2.reshape(-1); uq,fi=np.unique(fl,return_index=True); order[uq[np.argsort(fi)]]=np.arange(len(uq)); I2=order[I2]; src=used[first][np.argsort(order)]
    i32=len(src)>65535; d=dict(name=p['name'],piece=p['piece'],lod=p['lod'],atlas=p['atlas'],tris=len(I2),q=[round(float(x),6) for x in np.r_[lo,s]],pos=b64(q[src]),uv=b64(u[src]),nor=b64(n[src]),col=b64(c[src]),idx=b64(I2.astype(np.uint32 if i32 else np.uint16)),i32=int(i32))
    if p.get('side'): d['side']=p['side']
    if p.get('cut'): d['cut']=p['cut']
    out.append(d); sizes[p['name']]=(len(I2),len(src))
def cnt(n): 
    X=[mats(i) for i in find(n)]; return X[0]
SRC=dict(wisteria_giant=['blight_giant'],wisteria_weeping=['blight_weeping'],wisteria_colossus=['blight_colossus','blight_colossus_far'],fir=['giant_redwood_far','giant_sequoia_far'],oak=['giant_oak_far'],snag=['blight_snag'],mushroom_a=['giant_mushroom'],mushroom_cluster=['giant_mushroom_cluster'],crystals_a=['blight_crystals'],crystals_b=['Geode | amethyst'],crystals_c=['Geode | lilac quartz'],lamp_tall=['Amber vessel'],lamp_low=['Amber vessel'],pavers=['Road • basalt pavers'],ferns=['Lantern Road sedges'])
meta={}
for k,ns in SRC.items():
    X=np.concatenate([cnt(n) for n in ns]); s=np.linalg.norm(X[:,:3,1],axis=1); base=SCALE[k] if k not in('crystals_b','crystals_c') else {'crystals_b':13.42,'crystals_c':10.68}[k]; n=len(X)
    if k=='lamp_tall': n=int((X[:,1,3]>3).sum()); s=np.ones(1);base=1
    if k=='lamp_low': n=int((X[:,1,3]<3).sum()); s=np.ones(1);base=1
    if k=='pavers': n=len(np.unique(X[:,2,3].round(1)))//4; s=np.ones(1);base=1
    if k=='ferns': s=np.array([.8,1.25]);base=1
    P=np.concatenate([p['P'] for p in PA if p['piece']==k and p['lod']==0]); meta[k]=dict(h=round(float(P[:,1].max()),2),r=round(float(np.hypot(P[:,0],P[:,2]).max()),2),his=int(n),scale=[round(float(s.min()/base),2),round(float(s.max()/base),2)],lods=sorted({p['lod'] for p in PA if p['piece']==k}))
txt='export default '+json.dumps(dict(v=1,name='woods',meta=dict(pieces=meta,scale=1/2.04,sway='col alpha: 0 still, 255 sways most'),maps=maps,parts=out),separators=(',',':'))+';\n'
open(W_+'woods.model.js','w').write(txt)
print('MB',round(len(txt)/1e6,2),'maps',{a:{k:round(len(v)/1e3) for k,v in m.items()} for a,m in maps.items()},'geometry MB',round(sum(len(p[k]) for p in out for k in('pos','uv','nor','col','idx'))/1e6,2)); print(json.dumps(meta)); json.dump(sizes,open(W_+'sizes.json','w'))
tot={}
for n,(t,v) in sizes.items(): a=n.rsplit('_',2); tot.setdefault(a[0],{}).setdefault(a[2],[]).append((a[1],t))
for k,v in tot.items(): print(k,{l:(sum(x[1] for x in q),q) for l,q in v.items()})
