from job import *; from kit import anchors
# pictures of his own flower clumps, drawn from his full geometry with soft sky light only
def clump_job(j,name,i,k,g):
    p,d,ao=anchors(i); g0=[x for x in his(name) if x[0]==16][0][1]; c=p[k]; P=g0['position']
    from scipy.spatial import cKDTree
    t=cKDTree(p*[1,.55,1]); cen=P[g0['idx']].mean(1); near=t.query(cen*[1,.55,1])[1]==k
    r=np.hypot(cen[:,0]-c[0],cen[:,2]-c[2]); ok=near&(r<2.*d[k])
    j.draw(g0,g0['idx'][ok],16,g=g); return c,d[k],ao[k],P[g0['idx'][ok]].reshape(-1,3)
if __name__=='__main__':
    j=Job('puff'); p,d,ao=anchors(2); o=np.argsort(-ao)
    rng=np.random.default_rng(3); ks=list(o[:60:7])[:8]; info=[]
    for n,k in enumerate(ks):
        c,dd,a,Q=clump_job(j,'blight_weeping',2,int(k),'g%d'%n); lo,hi=Q.min(0),Q.max(0); m=(lo+hi)/2; R=max(hi-lo)/2*1.04; info.append((dd,(hi-lo).round(2)))
        D=60.; j.view('puff%d.png'%n,m+np.array([np.sin(n)*D,8,np.cos(n)*D]),m,2*np.degrees(np.arctan(R/D)),R*1.6,m,1024,1024,ss=1,raw=2,aor=1.2,g='g%d'%n,near=10,far=200)
    j.run(); print(info)
    S=Image.new('RGB',(2000,1000),(45,60,45))
    for n in range(8):
        x=Image.open(W_+'puff%d.png'%n).resize((500,500)); S.paste(x,(n%4*500,n//4*500),x)
    S.save(W_+'puffs.jpg')
