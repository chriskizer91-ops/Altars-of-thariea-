from cmp import *
S=[]
for p,H,D in [('snag',21,24),('oak',28,42)]:
    for l in ('his',0,1,2): S.append((p,l,(D*.72,H*.45,D*.72),(0,H*.5,0),52,H*.95,{}))
f=compare('s',S,480,420)
S=[(p,l,(3.2,1.6,3.4),(0,.1,0),50,6,{'aor':.5}) for p in('pavers',) for l in(0,1)]+[('ferns',l,(1.3,.9,1.5),(0,.2,0),50,2,{'aor':.2}) for l in(0,1)]
f+=compare('g',S,480,420); sheet(f,4,'z.jpg')
