from scene import *
j=Job('z5'); e,a,f=CAM['grove']; build(j,'g',e); c=[95.5+3,2.5,193]
j=Job('z5'); build(j,'g',e); j.view('zz0.jpg',e,a,f,110,a,960,640,g='g',raw=1,near=.2,far=4000); j.run(model=MODEL,show=1)
im=Image.open(W_+'zz0.jpg').crop((560,200,860,500)).resize((900,900)); im.save(W_+'z2.jpg')
