import sys
from PIL import Image,ImageDraw
def mont(files,out,cols=3,w=640):
    ims=[Image.open(f).convert('RGB') for f in files]; h=int(w*ims[0].height/ims[0].width)
    r=(len(ims)+cols-1)//cols; M=Image.new('RGB',(cols*w,r*h))
    for i,(f,im) in enumerate(zip(files,ims)):
        M.paste(im.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h)); ImageDraw.Draw(M).text(((i%cols)*w+5,(i//cols)*h+5),f.split('/')[-1],fill=(255,0,0))
    M.save(out,quality=90)
if __name__=='__main__': mont(sys.argv[3:],sys.argv[1],int(sys.argv[2]))
