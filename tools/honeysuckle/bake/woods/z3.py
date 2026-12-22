from cmp import *; import pickle
A,OUT,H=pickle.load(open(W_+'bark2.pkl','rb')); O=OUT['wisteria_giant'][0]
for e in O[:2]:
    u=A.it[e['n']]['g']['uv']*2048; print(e['kind'],e['n'],u.min(0),u.max(0),len(u))
S=[('wisteria_giant','his',(5.2,1.5,2.2),(0,1.6,0),60,12,{'aor':.5}),('wisteria_giant',0,(5.2,1.5,2.2),(0,1.6,0),60,12,{'aor':.5})]
f=compare('q',S,800,640); sheet(f,2,'z.jpg')



