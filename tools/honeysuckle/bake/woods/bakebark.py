import sys,time,pickle; from trees import *; import trees; from leafatlas import srgb
def finish_atlas(A,name,glowgain=1.,nres=1.,q=(82,84,80),strip_plain=None):
    A.bake(name); print('bake',flush=True); A.tangent(); A.ao()
    alb,emi=A.alb,A.emi; ao=A.aom[...,None]; col=A.spread(alb[...,:3].clip(0,1))*(.34+.66*ao); glow=A.spread(np.maximum(emi[...,:3],0)); rough=A.spread(A.nrm[...,3:]); metal=A.spread(emi[...,3:]); tn=A.spread(A.tn)
    return col,glow,rough,metal,tn,ao
def ship(name,col,glow,rough,metal,tn,ao,H,q=(82,84,78,82),nres=1.,orm=True,cres=1.):
    H=min(col.shape[0],-(-H//4)*4); W=col.shape[1]
    def out(a,k,q,res=1.,srgbit=False):
        a=a[:H]; a=(srgb(a.clip(0,1)) if srgbit else a).clip(0,1); im=Image.fromarray((a*255+.5).astype(np.uint8))
        if res!=1.: im=im.resize((int(W*res),int(H*res)),Image.LANCZOS)
        im.save(W_+f'{name}_{k}.png'); im.save(W_+f'{name}_{k}.webp',quality=q,method=6); import os; print(name,k,im.size,os.path.getsize(W_+f'{name}_{k}.webp'))
    out(col,'col',q[0],cres,True); out(tn*.5+.5,'nrm',q[1],nres); 
    if orm: out(np.dstack([ao,rough,metal]),'orm',q[2],.5)
    g=glow.max(-1,keepdims=True); glow=np.where(g>1,glow/np.maximum(g,1e-6),glow); out(glow,'glow',q[3],.5 if name=='bark' else 1.,True); return H/W
if __name__=='__main__':
    t=time.time(); A,OUT=pickle.load(open(W_+'bark.pkl','rb')); R=list(finish_atlas(A,'bark')); print(round(time.time()-t,1))
    # the plain spots
    x,y,w,h=PATCH; k=h//4
    for n,(c,g,ro,me) in enumerate([((1,1,1),(0,0,0),.75,0),((.25,.7,1),(.17,.62,1.),.6,0),((.6,.3,.95),(.62,.21,.82),.6,0),((1,1,1),(0,0,0),.38,.6)]):
        s=(slice(y+n*k,y+n*k+k),slice(x-10,x+w)); R[0][s]=c; R[1][s]=g; R[2][s]=ro; R[3][s]=me; R[4][s]=(0,0,1); R[5][s]=1
    print('emission',np.percentile(R[1].max(-1),[50,90,99,100]).round(3)); pickle.dump((A,OUT,ship('bark',*R,2048,nres=.75)),open(W_+'bark2.pkl','wb'))
    S=Image.new('RGB',(2048,1024)); S.paste(Image.open(W_+'bark_col.png').resize((1024,1024)),(0,0)); S.paste(Image.open(W_+'bark_nrm.png').resize((512,512)),(1024,0)); S.paste(Image.open(W_+'bark_glow.png').resize((512,512)),(1536,0)); S.paste(Image.open(W_+'bark_orm.png').resize((512,512)),(1024,512)); S.save(W_+'bark_sheet.jpg',quality=88); print(round(time.time()-t,1))
