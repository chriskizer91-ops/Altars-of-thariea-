"""his page left, mine right"""
from PIL import Image, ImageDraw
import sys
def row(a,b,t,w=1000):
    A,B=[Image.open(x).convert('RGB') for x in(a,b)]; h=round(w*A.height/A.width); o=Image.new('RGB',(2*w+10,h),(20,20,26)); o.paste(A.resize((w,h),3),(0,0)); o.paste(B.resize((w,h),3),(w+10,0)); d=ImageDraw.Draw(o); d.rectangle((0,0,250,22),fill=(0,0,0)); d.text((6,5),'his page: '+t,fill=(255,230,150)); d.rectangle((w+10,0,w+260,22),fill=(0,0,0)); d.text((w+16,5),'light model: '+t,fill=(255,230,150)); return o
R=[('ref/main.png','mine/main.png','whole tower'),('ref/crown.png','mine/crown.png','crown'),('ref/gate.png','mine/gate.png','gate'),('ref/bloom.png','mine/bloom.png','blooms'),('ref/mid.png','mine/mid.png','bridges'),('ref2/rose.png','mine2/rose.png','rose window'),('ref/seat2.png','mine/seat2.png','from the landing'),('refn/main.png','minen/main.png','night'),('refn/gate.png','minen/gate.png','night, gate')]
I=[row(*r) for r in R]; o=Image.new('RGB',(I[0].width,sum(i.height+10 for i in I)),(20,20,26)); y=0
for i in I: o.paste(i,(0,y)); y+=i.height+10
o.save('preview.jpg',quality=87); print(o.size)
