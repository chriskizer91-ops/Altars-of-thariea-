"""The small copper kettle: high detail, in the colours of his copper and brass (gilt 'metal' material, with its patina)."""
from src import *
sl=lambda h:_c(h)
def _c(h): 
    a=np.array([(h>>16)&255,(h>>8)&255,h&255])/255; return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
COP,BRASS,BR,WOOD,GLOW=_c(0xba5a36)*1.15,_c(0xe0a24a)*1.0,_c(0x81502a)*1.5,_c(0x542833)*1.2,_c(0x76edff)
METAL=2; WAL=12; AURA=3
class B:
    def __init__(s): s.L=dict(P=[],N=[],UV=[],C=[],mat=[],src=[],ins=[]); s.k=0
    def grid(s,V,col,mat,uvs=(1,1),closeu=False,flip=False):
        """V (m,n,3) grid; smooth normals"""
        m,n=V.shape[:2]; du=(np.roll(V,-1,1)-np.roll(V,1,1)) if closeu else np.gradient(V,axis=1); dv=np.gradient(V,axis=0); N=np.cross(du,dv); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-12
        if flip: N=-N
        q=[]
        for i in range(m-1):
            for j in range(n if closeu else n-1):
                a,b,c,d=(i,j),(i,(j+1)%n),(i+1,j),(i+1,(j+1)%n); q+=[(a,b,d,j),(a,d,c,j)]
        P=np.array([[V[x] for x in t[:3]] for t in q]);Nn=np.array([[N[x] for x in t[:3]] for t in q]); uv=np.array([[((x[1] if not(closeu and x[1]==0 and t[3]==n-1) else n)/n*uvs[0],x[0]/(m-1)*uvs[1]) for x in t[:3]] for t in q])
        g=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); k=np.linalg.norm(g,axis=1)>1e-12; fl=(g*Nn.mean(1)).sum(1)<0
        P[fl]=P[fl][:,::-1];Nn[fl]=Nn[fl][:,::-1];uv[fl]=uv[fl][:,::-1]
        s.add(P[k],Nn[k],uv[k],col,mat)
    def add(s,P,N,uv,col,mat):
        t=len(P); s.L['P'].append(P);s.L['N'].append(N);s.L['UV'].append(uv);s.L['C'].append(np.broadcast_to(np.asarray(col,float),(t,3,3)).copy());s.L['mat'].append(np.full(t,mat));s.L['src'].append(np.full(t,900));s.L['ins'].append(np.full(t,s.k)); s.k+=1
    def lathe(s,prof,col,mat,seg=72,c=(0,0,0),uvs=(3,1.5)):
        a=np.arange(seg)/seg*2*np.pi; p=np.array(prof); V=np.stack([p[:,0:1]*np.sin(a),np.broadcast_to(p[:,1:2],(len(p),seg)),p[:,0:1]*np.cos(a)],-1)+np.array(c); s.grid(V,col,mat,uvs,True)
    def tube(s,pts,rad,col,mat,seg=14,uvs=(1,3)):
        p=np.array(pts,float); r=np.broadcast_to(np.asarray(rad,float),(len(p),)); t=np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); n=np.cross(t[0],[.13,.31,.94]); n/=np.linalg.norm(n); V=[]
        for i in range(len(p)):
            n=n-t[i]*(n@t[i]); n/=np.linalg.norm(n); b=np.cross(t[i],n); a=np.arange(seg)/seg*2*np.pi; V.append(p[i]+r[i]*(np.cos(a)[:,None]*n+np.sin(a)[:,None]*b))
        s.grid(np.array(V),col,mat,uvs,True)
    def soup(s):
        o=Soup([]); 
        for k in s.L: setattr(o,k,np.concatenate(s.L[k]))
        return o
def spl(P,n):
    from scipy.interpolate import CubicSpline
    P=np.array(P,float); return CubicSpline(np.arange(len(P)),P)(np.linspace(0,len(P)-1,n))
def kettle():
    b=B(); H=lambda x:np.array(x)
    # body: 30 cm across with the spout, 27 cm high with the handle
    body=spl([(.0005,.018),(.076,.018),(.094,.032),(.1045,.062),(.099,.098),(.074,.127),(.050,.140),(.047,.146)],44); b.lathe(body,COP,METAL,80)
    b.lathe(spl([(.086,.018),(.092,.016),(.095,.024),(.091,.030)],10),BRASS,METAL,72)   # foot ring
    for y,r,h in((.060,.1055,.0042),(.0705,.1050,.0018),(.112,.0905,.0026)): b.lathe([(r-.003,y-h),(r+.0022,y-h*.6),(r+.0032,y),(r+.0022,y+h*.6),(r-.003,y+h)],BRASS,METAL,72)
    b.lathe(spl([(.050,.139),(.056,.141),(.057,.146),(.050,.149)],10),BRASS,METAL,60)
    b.lathe(spl([(.049,.147),(.046,.156),(.030,.166),(.011,.171),(.009,.176)],22),COP*.95,METAL,60)
    b.lathe(spl([(.0005,.203),(.009,.200),(.0125,.191),(.008,.181),(.010,.176),(.0135,.174),(.0135,.171)],22),BRASS,METAL,36)
    # beads and lozenges round the shoulder
    for i in range(20):
        a=i/20*2*np.pi; c=H([np.sin(a)*.0800,.1235,np.cos(a)*.0800]); th=np.linspace(0,np.pi,7); ph=np.arange(9)/9*2*np.pi; V=np.stack([np.outer(np.sin(th),np.cos(ph)),np.outer(np.cos(th),np.ones(9)),np.outer(np.sin(th),np.sin(ph))],-1)*.0033+c; b.grid(V,BRASS*1.05,METAL,(1,1),True)
    for i in range(10):
        a=(i+.5)/10*2*np.pi; d=H([np.sin(a),0,np.cos(a)]); u=H([np.cos(a),0,-np.sin(a)]); q=[d*(.1025-.0045*y-.0025*abs(x))+u*x*.0125+H([0,.0915+y*.0125,0])+d*(-.0008+ (.0042 if (x==0 and y==0) else 0)) for x,y in((0,1),(1,0),(0,-1),(-1,0),(0,0))]
        for j in range(4):
            P=H([q[j],q[(j+1)%4],q[4]]); n=np.cross(P[1]-P[0],P[2]-P[0]); 
            if n@d<0: P=P[::-1]; n=-n
            b.add(P[None],np.broadcast_to(n/np.linalg.norm(n),(1,3,3)),np.array([[[0,0],[.1,0],[.05,.1]]]),BR if j%2 else BRASS,METAL)
        b.k-=3
    # spout, a swan's neck
    p=spl([(.085,.050,0),(.118,.062,0),(.138,.090,0),(.146,.122,0),(.164,.146,0),(.182,.150,0)],34); b.tube(p,np.interp(np.linspace(0,1,34),[0,.35,.75,.95,1],[.024,.0175,.0115,.0105,.0125]),COP,METAL,18)
    b.tube(p[-3:]+H([.0005,0,0]),[.0125,.0148,.0138],BRASS,METAL,18); b.tube(p[4:7],[.0215,.0222,.0205],BRASS,METAL,18)
    # inside of the spout: dark
    t=p[-1]-p[-2]; t/=np.linalg.norm(t); b.tube([p[-1]-t*.004,p[-1]-t*.0005+t*.001],[.0105,.0102],BR*.25,METAL,14)
    # handle: two brass arms and a turned wooden grip
    h=spl([(-.066,.128,0),(-.078,.170,0),(-.066,.222,0),(-.030,.247,0),(0,.252,0),(.030,.247,0),(.066,.222,0),(.078,.170,0),(.066,.128,0)],60); b.tube(h,.0046,BRASS,METAL,12)
    g=h[21:39]; b.tube(g,.0075+.0024*np.sin(np.linspace(0,np.pi,18)),WOOD,WAL,14,(1,2)); 
    for i in(20,39): b.tube(h[i-1:i+2],[.0088,.0104,.0088],BRASS,METAL,14)
    for sgn in(-1,1):
        c=H([sgn*.066,.128,0]); th=np.linspace(0,np.pi,8); ph=np.arange(12)/12*2*np.pi; V=np.stack([np.outer(np.sin(th),np.cos(ph)),np.outer(np.cos(th),np.ones(12)),np.outer(np.sin(th),np.sin(ph))],-1)*[.0125,.0125,.0125]+c; b.grid(V,BRASS,METAL,(1,1),True)
    for i in range(3): # feet
        a=i/3*2*np.pi+.5; c=H([np.sin(a)*.074,.0,np.cos(a)*.074]); b.lathe(spl([(.0005,0),(.0095,.0015),(.011,.008),(.0065,.015),(.009,.022)],12),BRASS,METAL,18,c)
    return b.soup()
def steam():
    """a curl of steam rising from the spout: a soft swirl"""
    b=B(); n=54; t=np.linspace(0,1,n); x=.186+.028*np.sin(t*7.2)*(.35+t)+.012*t; y=.158+.135*t; z=.020*np.sin(t*5.1+.6)*t
    a=np.linspace(0,4.4,20); e=np.array([x[-1],y[-1],z[-1]]); cx=e[0]-.022; r=.022*(1-a/5.6); curl=np.stack([cx+r*np.cos(a),e[1]+r*np.sin(a),np.full(20,e[2])],1)[1:]
    p=np.concatenate([np.stack([x,y,z],1),curl]); s_=np.linspace(0,1,len(p)); b.tube(p,.0012+.0052*np.sin(np.clip(s_*1.06,0,1)**.7*np.pi),np.array([.30,.36,.40]),40,10)
    return b.soup()
if __name__=='__main__':
    from e1 import view
    s=kettle(); print(len(s.P)); s.cat(steam()); s.C[s.mat==40]*=2; view(s,[((.3,.28,.38),(.03,.13,0),42),((-.05,.55,.2),(.03,.1,0),42)],'e_kettle.jpg',700,600)
