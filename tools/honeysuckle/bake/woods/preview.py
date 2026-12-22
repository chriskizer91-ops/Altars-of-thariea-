from job import *
from PIL import ImageDraw,ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except: F=ImageFont.load_default()
a=Image.open(W_+'z_sc1.jpg'); b=Image.open(W_+'z_sc2.jpg'); n=Image.open(W_+'z_n.jpg'); t=Image.open(W_+'cmp_t1.jpg'); u=Image.open(W_+'cmp_t2.jpg'); p=Image.open(W_+'cmp_p.jpg'); z=Image.open(W_+'z.jpg')
rows=[b.crop((0,640,1920,1280)),b.crop((0,0,1920,640)),a.crop((0,0,1920,640)),a.crop((0,640,1920,1280)),z,t,u,p.resize((1920,840)),n.resize((1920,720))]
lab=['MAIN: his page (left), the light woods (right, tower left out)','PATH','AT THE ROOTS','WISTERIA','close, below and above: his (columns 1-2), light (3-4)','his | lod 0 | lod 1 | lod 2','his | lod 0 | lod 1 | lod 2','his | lod 0 | lod 1, twice','eclipse night: his | light, twice']
S=Image.new('RGB',(1920,sum(r.size[1]+34 for r in rows)),(20,18,30)); d=ImageDraw.Draw(S); y=0
for r,l in zip(rows,lab):
    if r.size[0]!=1920: r=r.resize((1920,int(r.size[1]*1920/r.size[0])))
    d.text((10,y+4),l,fill=(230,215,255),font=F); S.paste(r,(0,y+34)); y+=r.size[1]+34
S=S.crop((0,0,1920,y)); S.save(W_+'preview.jpg',quality=86); print(S.size)
S.resize((960,y//2)).crop((0,0,960,1500)).save(W_+'pv1.jpg',quality=85); S.resize((960,y//2)).crop((0,1500,960,y//2)).save(W_+'pv2.jpg',quality=85)
