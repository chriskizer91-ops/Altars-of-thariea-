"""writes int.model.js"""
import base64,io,json,sys
from scene import *
import uv as U
from bdec import bpy
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
GAIN=1.6
b64=lambda a:base64.b64encode(a.tobytes()).decode()
OUT={'walls':dict(col=2048,nrm=1536,orm=512,glow=64,q=79,qn=72),'rose':dict(col=2048,nrm=1536,orm=512,glow=64,q=79,qn=72),'shell':dict(col=2560,nrm=2048,orm=768,glow=1024,q=78,qn=68),'props':dict(col=2048,nrm=1536,orm=768,glow=1024,q=79,qn=72),'roomsa':dict(col=2304,nrm=1536,orm=768,glow=1024,q=79,qn=72),'roomsb':dict(col=2560,nrm=1536,orm=768,glow=1024,q=79,qn=72)}
def shrink(a,m,n):
    """box average of the painted texels only"""
    S=a.shape[0]; im=lambda x:np.asarray(Image.fromarray(x.astype('f4'),'F').resize((n,n),Image.BOX if S%n==0 else Image.HAMMING))
    w=im(m); return np.stack([im(a[...,i]*m) for i in range(3)],-1)/np.maximum(w,1e-6)[...,None],w>.02
def fill(a,m):
    i=distance_transform_edt(~m,return_distances=False,return_indices=True); return a[i[0],i[1]]
def webp(a,q): b=io.BytesIO(); Image.fromarray(np.clip(np.round(a),0,255).astype('u1')).save(b,'WEBP',quality=q,method=6); return b.getvalue()
def maps(a):
    if a=='stone':
        z=np.load('work/stone.npz'); r=dict(col=webp(l2s(z['col'])*255,84),nrm=webp(z['nrm']*127.5+127.5,80),orm=webp(np.asarray(Image.fromarray((z['orm']*255).astype('u1')).resize((512,512),Image.BOX)).astype(float),78)); print(a,{k:len(v)//1024 for k,v in r.items()}); return r
    o=OUT[a]; import glob; fs=sorted(glob.glob('work/bk_%s_*.npz'%a),key=lambda f:int(f.split('_')[-1][:-4])); Z=[np.load(f) for f in fs]; m=np.concatenate([z['m'] for z in Z]).astype('f4'); r={}; sz={}
    lin=np.concatenate([_s2l_(z['col'].astype('f4')/65535) for z in Z]); c,w=shrink(lin,m,o['col']); r['col']=webp(fill(l2s(c)*255,w),o['q']); Image.open(io.BytesIO(r['col'])).save('work/atlas_%s.jpg'%a); del lin
    n=np.concatenate([z['nrm'].astype('f4') for z in Z])/127; c,w=shrink(n,m,o['nrm']); c[...,2]=np.maximum(c[...,2],.05); c/=np.linalg.norm(c,axis=2,keepdims=True)+1e-6; r['nrm']=webp(fill(c*127.5+127.5,w),o['qn']); del n
    n=np.concatenate([z['orm'].astype('f4') for z in Z]); c,w=shrink(n,m,o['orm']); c[...,2]*=.6; r['orm']=webp(fill(c,w),70)
    n=np.concatenate([_s2l_(z['glo'].astype('f4')/255) for z in Z]); c,w=shrink(n,m,o['glow']); r['glow']=webp(fill(l2s(c)*255,w),84)
    print(a,{k:len(v)//1024 for k,v in r.items()},flush=True); return r
def _s2l_(a): return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def _dec(V,f,uvc,ratio):
    """Blender's collapse on one component; keeps the picture coordinates. -> verts, faces, corner uv"""
    me=bpy.data.meshes.new('m'); c=V.mean(0); s=10/np.ptp(V,axis=0).max(); me.vertices.add(len(V)); me.vertices.foreach_set('co',((V-c)*s).astype('f4').ravel()); me.loops.add(len(f)*3); me.loops.foreach_set('vertex_index',f.astype('i4').ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,3*len(f),3,dtype='i4')); me.update(calc_edges=True)
    l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',uvc.reshape(-1).astype('f4'))
    ob=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(ob); m=ob.modifiers.new('d','DECIMATE'); m.ratio=ratio; m.use_collapse_triangulate=True; e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); r=e.to_mesh(); r.calc_loop_triangles()
    W=np.empty(len(r.vertices)*3,'f4'); r.vertices.foreach_get('co',W); T=np.empty(len(r.loop_triangles)*3,'i4'); r.loop_triangles.foreach_get('loops',T); LV=np.empty(len(r.loops),'i4'); r.loops.foreach_get('vertex_index',LV); UV=np.empty(len(r.loops)*2,'f4'); r.uv_layers[0].data.foreach_get('uv',UV); e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    T=T.reshape(-1,3); return W.reshape(-1,3)/s+c,LV[T],UV.reshape(-1,2)[T]
def lod1(q,big,tiny=.03,thin=False):
    """a lighter copy: every connected piece on its own, as far as its shape allows; crumbs under 2 cm are left out"""
    p,idx,uv=q['pos'],q['idx'],q['uv']; key=np.round(p/2e-4).astype(np.int64); _,ix,w=np.unique(key,axis=0,return_index=True,return_inverse=True); w=w.ravel(); f=w[idx]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); f=f[ok]; fi=idx[ok]; V=p[ix]
    n=len(V); _,l=connected_components(coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)),False); lt=l[f[:,0]]; od=np.argsort(lt,kind='stable'); lt=lt[od]; cut=np.r_[0,np.where(np.diff(lt))[0]+1,len(lt)]
    PV=[];PF=[];PU=[];o=0; small=tiny
    for a,b in zip(cut[:-1],cut[1:]):
        k=od[a:b]; u,inv=np.unique(f[k],return_inverse=True); v=V[u]; g=inv.reshape(-1,3); uc=uv[fi[k]]; ext=np.ptp(v,axis=0).max(); best=(v,g,uc)
        if ext<small: continue
        if thin and len(k)<=12 and .085<ext<.42 and (a//4)%2: continue
        if len(k)>12:
            lim=big if ext>.8 else max(.004,min(big,.10*ext if ext>.12 else .22*ext)); S=samples(v,g,120)
            for r in(.66,.48,.34,.24):
                if len(k)*r<6: break
                v2,g2,u2=_dec(v,g,uc,r); ar=np.linalg.norm(np.cross(v2[g2[:,1]]-v2[g2[:,0]],v2[g2[:,2]]-v2[g2[:,0]]),axis=1); z=ar>1e-9
                if z.sum()<4 or ptri(S,v2[g2[z]]).max()>lim: break
                best=(v2,g2[z],u2[z])
        PV.append(best[0]);PF.append(best[1]+o);PU.append(best[2]);o+=len(best[0])
    V=np.concatenate(PV);F=np.concatenate(PF);UV=np.concatenate(PU); N=U.cornern(V,F,80).reshape(-1,3); pv=F.reshape(-1); tv=UV.reshape(-1,2); key=np.c_[pv,np.round(N*40).astype(int),np.round(tv*8192).astype(int)]; _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
    o=dict(pos=V[pv[ix]],nor=N[ix],uv=np.clip(tv[ix],0,1),idx=inv.reshape(-1,3)); ext=.03
    fe=lambda p,n,u:np.c_[p/ext,n*.6,u*60]; _,j=cKDTree(fe(q['pos'],q['nor'],q['uv'])).query(fe(o['pos'],o['nor'],o['uv']),k=2); o['near']=j; return o
def geom(d,q):
    p=q['pos']; lo=p.min(0); s=np.maximum(np.ptp(p,axis=0),1e-6); d['q']=[round(float(x),6) for x in np.r_[lo,s]]; d['tris']=len(q['idx']); d['pos']=b64(np.round((p-lo)/s*65535).astype('<u2')); d['uv']=b64(np.round(np.clip(q['uv'],0,1)*65535).astype('<u2')); n=np.zeros((len(p),4),'i1'); n[:,:3]=np.round(q['nor']*127); d['nor']=b64(n)
    idx=q['idx']; d['i32']=int(len(p)>65535); d['idx']=b64(idx.astype('<u4' if d['i32'] else '<u2'))
def reorder(q):
    """triangles and corners in drawing order, for the card's cache and for packing"""
    P=q['pos'][q['idx']].mean(1); return q
def color(l,r):
    c=np.full((len(l),4),255,'u1'); l=np.sqrt(l*l+(np.array([.9,.84,1.05])*.19)**2); c[:,:3]=np.round(np.clip(l*r/GAIN,0,1)*255); return b64(c)
def cached(a):
    import os; f='work/maps_%s.pkl'%a
    if '-m' in sys.argv and os.path.exists(f): return pickle.load(open(f,'rb'))
    m=maps(a); pickle.dump(m,open(f,'wb')); return m
def main(meta):
    parts=pickle.load(open('work/parts.pkl','rb')); out=[]; L1={}; rep={}; same=set()
    names=sorted(parts,key=lambda n:(parts[n].get('ref') is not None,parts[n]['k']))
    two=lambda n:n.startswith(('room','prop_garden','prop_spray','prop_outer','prop_window','prop_winviolet','prop_spirelet','prop_lamp','prop_votive','prop_censer','prop_tinct','prop_book','prop_kettle','prop_rack','prop_chair'))
    for lod in(0,1):
        for n in names:
            q=parts[n]; r=q.get('ref'); src=parts[r or n]; d=dict(name=n,atlas=q['atlas'],k=q['k']); 
            if lod: d['lod']=1
            if lod and (r or n) in same: continue
            if two(n): d['side']=2
            if q['atlas']=='stone': d['uvs']=16
            if r: d['ref']=r
            if lod and not r: 
                t=len(q['idx']); L1[n]=lod1(q,*((.045,.085,True) if n.startswith('prop_garden') else (.03,.055) if n.startswith('prop_spray') else (.09,.16) if n.startswith(('prop_outer','prop_spirelet')) else (.05,.075) if n.startswith(('prop_book','prop_tinct','prop_rack')) else (.032,.062) if n.startswith(('shell','prop_outer','prop_slab','prop_censer','prop_wall','prop_gate','prop_door','prop_spirelet','prop_harp')) else (.03,.004) if n.startswith(('prop_kettle','prop_spray','prop_rose')) else (.03,.045) if n.startswith('prop') else (.012,.02) if n=='room3' else (.026,.028))); print(n,t,len(L1[n]['idx']),flush=True)
                if len(L1[n]['idx'])>.74*t: same.add(n); continue
                geom(d,L1[n]) 
            elif not r: geom(d,q)
            if lod and r and not n.startswith('prop_rose'): pass # far floors borrow the light of the floor they copy
            elif r and n.startswith('shell') and int(n[5:]) not in(1,): pass
            elif 'light' in q and not (r and 'inst' in q):
                if lod: j=L1[r or n]['near']; d['col']=color(q['light'][j].mean(1),src['rat'][j].mean(1))
                else: d['col']=color(q['light'],src['rat'])
            if 'inst' in q: d['inst']=b64(q['inst'].transpose(0,2,1).astype('<f4')); d['n']=len(q['inst']); d['icol']=b64(np.asarray(q['icol'],'<f4'))
            elif r: A=np.eye(4); A[1,3]=q['dy']-src['dy']; d['inst']=b64(A.T.astype('<f4')); d['n']=1
            d['tris']=d.get('tris') or (len(L1[r]['idx']) if lod else len(src['idx'])); rep[(n,lod)]=(d['tris'],d.get('n',1)); out.append(d)
    mp={}
    for a in U.ATL:
        m=cached(a); mp[a]={k:'data:image/webp;base64,'+base64.b64encode(v).decode() for k,v in m.items()}
    js='export default '+json.dumps(dict(v=1,name='int',meta=meta,maps=mp,parts=out),separators=(',',':'),default=float)
    open('int.model.js','w').write(js); g=sum(len(d.get(k,'')) for d in out for k in('pos','uv','nor','idx','col','inst','icol')); print('file',round(len(js)/1e6,2),'MB geometry',round(g/1e6,2),'maps',round((len(js)-g)/1e6,2))
    pickle.dump(rep,open('work/rep.pkl','wb')); return rep
if __name__=='__main__':
    import os; meta=json.load(open('work/meta.json')) if os.path.exists('work/meta.json') else {}
    rep=main(meta)
