"""parts as raw files so that his own page can draw them"""
import json,sys,os
from asm import *
lod=int(sys.argv[1]) if len(sys.argv)>1 else 0
out='/tmp/htmine/'; os.makedirs(out,exist_ok=True); L=[]
P=parts() if len(sys.argv)<3 else load(sys.argv[2])['parts']
if len(sys.argv)>2:
    for q in P:
        if q['name'] in('dial','wheel'): q['q'][1]+=198.62/2.04; q['q'][2]+=(-10.163 if q['name']=='dial' else -13.2)/2.04
for i,p in enumerate(P):
    if p['lod']!=lod: continue
    q={k:v for k,v in p.items() if k not in('pos','uv','nor','idx','inst','icol','col')}
    pos=np.array(p['q'][:3])+np.array(p['q'][3:])*dec(p['pos'],'<u2').reshape(-1,3)/65535; pos=pos*2.04
    a=[('pos',pos.astype('<f4')),('uv',(dec(p['uv'],'<u2')/65535*p.get('uvs',1)).astype('<f4')),('nor',(dec(p['nor'],np.int8).reshape(-1,4)[:,:3]/127).astype('<f4')),('idx',dec(p['idx'],'<u4' if p['i32'] else '<u2').astype('<u4'))]
    if 'inst' in p: w=dec(p['inst'],'<f4').reshape(-1,16).copy(); w[:,12:15]*=2.04; a.append(('inst',w))   # its translation is in metres, its points were scaled already
    if 'icol' in p: a.append(('icol',dec(p['icol'],'<f4').astype('<f4')))
    if 'col' in p: a.append(('col',(dec(p['col'],np.uint8).reshape(-1,4)[:,:3]/255).astype('<f4')))
    for k,v in a: v.tofile(f'{out}{i}.{k}')
    q['id']=i;q['has']=[k for k,_ in a]; L.append(q)
json.dump(L,open(out+'list.json','w')); print(len(L))
