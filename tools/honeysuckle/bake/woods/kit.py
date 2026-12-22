import json,struct,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
RAW=open('/home/claude/work/honeytower/raw/wood-bytes','rb').read()
n=struct.unpack('<I',RAW[:4])[0]; F=json.loads(RAW[4:4+n]); O0=4+n
DT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'VEC4':4,'VEC3':3,'VEC2':2,'SCALAR':1}
def acc(i):
    a=F['accessors'][i];v=F['bufferViews'][a['bufferView']];c=NC[a['type']];d=DT[a['componentType']]
    x=np.frombuffer(RAW[O0+v['byteOffset']:O0+v['byteOffset']+a['count']*c*np.dtype(d).itemsize],d).reshape(-1,c)
    if a.get('normalized'): x=x.astype(np.float32)/np.iinfo(d).max
    return x
def kit(i,mat):
    for p in F['meshes'][i]['primitives']:
        if F['materials'][p['material']]['name']==mat:
            return {k:acc(v).astype(np.float32) for k,v in p['attributes'].items()},acc(p['indices']).reshape(-1,3).astype(np.int64)
def comps(P,idx):
    q,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.reshape(-1); t=inv[idx]
    e=np.concatenate([t[:,:2],t[:,1:]]); _,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(q),)*2),directed=False)
    lv=l[inv]; # first-appearance order of components by vertex, unique positions only
    first=np.full(len(q),len(P));np.minimum.at(first,inv,np.arange(len(P)))
    vids=np.sort(first); used=np.zeros(len(P),bool);used[idx]=1
    out={}
    for v in vids: out.setdefault(lv[v],[]).append(v)
    return list(out.values())
def anchors(i):
    A,idx=kit(i,'blossomCore');P=A['POSITION'].astype(float);cl=[]
    for part in comps(P,idx):
        q=P[part];a,b=q.min(0),q.max(0);d=b-a
        if d[1]<.1: continue
        cl.append(((a+b)/2,.5*(d[0]+d[2])))
    p=np.array([c[0] for c in cl]);d=np.array([c[1] for c in cl]);ao=[]
    for k in range(len(p)):
        dx=p[k]-p; h=(dx[:,0]**2+dx[:,2]**2+.46*dx[:,1]**2)/(d[k]*d); ok=(h<12)&~((p[:,1]-p[k,1])<-.41*d[k]); ok[k]=0
        ao.append(.53+.69*np.exp(-.162*np.sum(1/(.77+h[ok]))))
    return p,d,np.array(ao)
def recover(i):
    A,idx=kit(i,'bark');P=A['POSITION'].astype(float);U=A['TEXCOORD_0'];L=[]
    for part in comps(P,idx):
        rows={}
        for j in part: rows.setdefault(float(U[j,1]),[]).append(P[j])
        if len(rows)<2 or len(rows)*2.5>len(part): continue
        line=[]
        for k in sorted(rows,reverse=True):
            r=np.array(rows[k])
            if len(r)<3: continue
            c=r.mean(0);rad=np.linalg.norm(r-c,axis=1).mean()
            if rad>1e-3: line.append((c,rad))
        if len(line)<2: continue
        if line[0][1]<line[-1][1]: line.reverse()
        ln=np.linalg.norm(line[0][0]-line[-1][0])
        if ln<.23 or ln>105: continue
        L.append((np.array([c for c,_ in line]),np.array([r for _,r in line]),ln))
    L.sort(key=lambda x:-x[1][0]); return L
if __name__=='__main__':
    for i in [0,1,2,3,12]:
        L=recover(i)
        c=anchors(i) if i!=3 else (np.zeros((0,3)),np.zeros(0),np.zeros(0))
        print(i,F['meshes'][i].get('name'),[F['materials'][p['material']]['name'] for p in F['meshes'][i]['primitives']],'clumps',len(c[0]),'d',np.percentile(c[1],[0,25,50,75,100]).round(2) if len(c[1]) else '','ao',np.percentile(c[2],[0,50,100]).round(2) if len(c[1]) else '')
        R=np.array([r[0] for _,r,_ in L]); print('  lines',len(L),'r0',np.percentile(R,[0,25,50,75,90,100]).round(3),'rings',np.percentile([len(r) for _,r,_ in L],[0,50,100]), 'big',[(round(float(r[0]),2),round(l,1),len(r)) for _,r,l in L[:12]])
