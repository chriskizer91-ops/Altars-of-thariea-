from cmp import *
S=[]
for l in ('his',0): S+=[('wisteria_giant',l,(5.2,1.7,5.4),(0,2.6,0),62,20,{'aor':1.}),('wisteria_giant',l,(9,1.7,7),(1,13,1),70,20,{'aor':1.})]
for l in ('his',0): S+=[('wisteria_weeping',l,(12,1.7,9),(2,13,-2),70,24,{'aor':1.}),('wisteria_weeping',l,(18,30,20),(0,14,0),45,24,{'aor':1.})]
for l in ('his',0): S+=[('wisteria_colossus',l,(34,1.7,40),(0,22,0),70,90,{'aor':3.}),('wisteria_colossus',l,(60,66,66),(0,62,0),50,90,{'aor':3.})]
f=compare('u',S,640,480); sheet(f,4,'z.jpg')
S=[]
for p,e,a in [('wisteria_weeping',(17,1.7,15),(0,11,0)),('crystals_a',(8,1.7,9),(0,4,0)),('mushroom_a',(5,1.6,6),(0,3.4,0)),('lamp_low',(1.8,1.7,2.2),(0,1.2,0))]:
    for l in ('his',0): S.append((p,l,e,a,58,20 if 'w' in p[0] else 9,{'night':1,'aor':.8}))
f=compare('n',S,640,480); sheet(f,4,'z_n.jpg')
