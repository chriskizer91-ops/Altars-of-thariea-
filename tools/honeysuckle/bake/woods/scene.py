import sys; from job import *; from assemble import SCALE,YOFF; from cmp import MODEL,SZ
CAM=dict(path=([-3.8,3.16,137],[1.1,36,8],60),high=([243,339,348],[0,103,0],49),grove=([84.6,1.77,201.1],[95.5,3.28,195.46],58),tassel=([69.4,29.44,190],[80,31.68,192.88],41),main=([86,104,464],[0,131,0],38),cl=([84.6,1.77,201.1],[104,6.5,192],22),mine1=([20,4,150],[60,30,190],62))
SRC=dict(wisteria_giant=['blight_giant'],wisteria_weeping=['blight_weeping'],wisteria_colossus=['blight_colossus','blight_colossus_far'],fir=['giant_redwood_far','giant_sequoia_far'],oak=['giant_oak_far'],snag=['blight_snag'],mushroom_a=['giant_mushroom'],mushroom_cluster=['giant_mushroom_cluster'],crystals_a=['blight_crystals'],crystals_b=['Geode | amethyst'],crystals_c=['Geode | lilac quartz'])
FAR=dict(wisteria_giant=(60,150),wisteria_weeping=(60,150),wisteria_colossus=(260,480),fir=(70,170),oak=(60,150),snag=(50,140),mushroom_a=(30,9e9),mushroom_cluster=(30,9e9),crystals_a=(45,9e9),crystals_b=(45,9e9),crystals_c=(45,9e9))
def build(j,g,eye,ground=True,tris=None):
    eye=np.array(eye,float); n=0
    for p,names in SRC.items():
        s=SCALE[p]; X=[]
        for nm in names: X.append(mats(find(nm)[0]))
        X=np.concatenate(X); off=YOFF.get(p,-.5)
        if p in('crystals_b','crystals_c'): S=np.linalg.norm(X[:,:3,:3],axis=1); b={'crystals_b':(9.39,13.42,9.66),'crystals_c':(7.47,10.68,7.69)}[p]; K=np.diag([*(1/np.array(b)),1.])
        else: K=np.diag([1/s]*3+[1.])
        K=K@np.array([[1,0,0,0],[0,1,0,-off],[0,0,1,0],[0,0,0,1.]])@np.diag([2.04]*3+[1.])
        if off==-.5: X=X.copy(); # his own sink of half a unit is inside the piece already
        Y=X.copy(); Y[:,1,3]-=off*0; Z=Y@K; 
        d=np.linalg.norm(X[:,:3,3]-eye,axis=1)/2.04; lods=sorted({int(k[-1]) for k in SZ if k.rsplit('_',2)[0]==p}); l=np.minimum((d>FAR[p][0]).astype(int)+(d>FAR[p][1]),max(lods))
        for q in lods:
            sel=Z[l==q]
            if not len(sel): continue
            b=j.put(sel.transpose(0,2,1).astype(np.float32).reshape(-1))
            for nm,(t,v) in SZ.items():
                if nm.rsplit('_',2)[0]==p and nm.endswith('_%d'%q): j.part(nm,g=g,inst=b); n+=t*len(sel)
    if ground: a=geo(61); j.draw(a,a['idx'],25,mats([i for i,m in enumerate(M) if m['geo']==61][0])[0],g=g)
    from lamps import lamp_parts
    PL,_=lamp_parts(); S=np.diag([2.04]*3+[1.])
    for q in PL: T=np.eye(4); T[0,3],T[2,3]=q[0],q[2]; pc='lamp_tall' if q[1]>3 else 'lamp_low'; lod=int(np.hypot(q[0]-eye[0],q[2]-eye[2])/2.04>22); n+=SZ[f'{pc}_prop_{lod}'][0]; j.part(f'{pc}_prop_{lod}',T@S,g=g)
    cx=lambda z:-2.1*np.sin((z-49)*.039)*np.clip((z-49)/50,0,1)
    for z in np.arange(51.5,270,8.16):
        t=np.arctan2(cx(z+4.08)-cx(z-4.08),8.16); T=np.eye(4); T[0,0]=T[2,2]=np.cos(t); T[0,2]=np.sin(t); T[2,0]=-np.sin(t); T[0,3]=cx(z); T[2,3]=z; lod=int(abs(z-eye[2])/2.04>30); n+=SZ[f'pavers_prop_{lod}'][0]; j.part(f'pavers_prop_{lod}',T@S,g=g)
    print(g,'triangles',n)
if __name__=='__main__':
    j=Job('sc'); V=sys.argv[1:] or ['path','high','grove','tassel']
    for v in V:
        e,a,f=CAM[v]; build(j,v,e); j.view('sc_%s.jpg'%v,e,a,f,{'high':260,'main':300}.get(v,110),{'high':(20,40,60),'main':(0,60,60)}.get(v,a),960,640,g=v,aor=2.,fog=.0007 if v in('high','main') else .0004,far=4000,near=.2,sun=[.5,.7,.62],ss=1 if len(V)>2 else 2)
    j.run(model=MODEL,timeout=170)
    f=[]
    for v in V:
        I=[Image.open(W_+('his_%s.jpg'%v if v!='main' else '../shot_main.jpg')),Image.open(W_+'sc_%s.jpg'%v)]; f.append(I)
    S=Image.new('RGB',(1920,640*len(V)))
    for i,(a,b) in enumerate(f): S.paste(a,(0,640*i)); S.paste(b,(960,640*i))
    S.save(W_+'z_sc.jpg',quality=88)
