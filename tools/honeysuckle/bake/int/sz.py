import json
J=json.loads(open('int.model.js').read()[15:]); from collections import defaultdict
f=defaultdict(int);r=[]
for p in J['parts']:
    s=0
    for k in('pos','uv','nor','idx','col','inst','icol'): f[k,p.get('lod',0)]+=len(p.get(k,'')); s+=len(p.get(k,''))
    r.append((s,p['name'],p.get('lod',0),p['tris'],len(p.get('pos',''))//8,p.get('ref'),len(p.get('col',''))))
print(dict(f)); 
for x in sorted(r,reverse=True,key=lambda x:x[0])[:26]: print(*x)
