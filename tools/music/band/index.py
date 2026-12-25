# Measures every pitched recording: its true pitch, where the sound starts, how loud it is, how long it holds.
import os,re,glob,json,sys,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
R='/home/claude/sgossner/vsco-2-ce/'
INS={
'vlns':'Strings/Violin Section/susVib/*','vlns_sp':'Strings/Violin Section/Spic/*','vlns_pz':'Strings/Violin Section/Pizz/*','vlns_tr':'Strings/Violin Section/Trem/*',
'vlas':'Strings/Viola Section/susvib/*','vlas_sp':'Strings/Viola Section/spic/*','vlas_pz':'Strings/Viola Section/pizz/*','vlas_tr':'Strings/Viola Section/trem/*',
'vcs':'Strings/Cello Section/susvib/*','vcs_sp':'Strings/Cello Section/spic/*','vcs_pz':'Strings/Cello Section/pizzT/*','vcs_tr':'Strings/Cello Section/trem/*',
'cb':'Strings/Solo Contrabass/SusVib/*','cb_sp':'Strings/Solo Contrabass/Spic/*','cb_pz':'Strings/Solo Contrabass/Pizz/*','cb_tr':'Strings/Solo Contrabass/Trem/*',
'vn':'Strings/Solo Violin/Arco Vib/*','vn_sp':'Strings/Solo Violin/spic/*','harp':'Strings/Harp/*',
'fl':'Woodwinds/Flute/susvib/*','fl_x':'Woodwinds/Flute/expvib/*','fl_nv':'Woodwinds/Flute/susNV/*','fl_st':'Woodwinds/Flute/stac/*',
'cl':'Woodwinds/Clarinet/susLong/*','cl_st':'Woodwinds/Clarinet/stac/*','bn':'Woodwinds/Bassoon/vib/*','bn_s':'Woodwinds/Bassoon/sus/*','bn_st':'Woodwinds/Bassoon/stac/*',
'hn':'Brass/F Horn/sus/*','hn_st':'Brass/F Horn/stac/*','hn_m':'Brass/F Horn/mute/*','tb':'Brass/Tenor Trombone/sus/*','tb_v':'Brass/Tenor Trombone/vib/*','tb_st':'Brass/Tenor Trombone/stac/*',
'tp':'Brass/Trumpet/sus/*','tp_v':'Brass/Trumpet/susvib/*','tp_st':'Brass/Trumpet/stac/*','tu':'Brass/Tuba/sus/*','tu_st':'Brass/Tuba/stac/*',
'pno':'Keys/Upright Nr1/*','pno2':'Keys/Upright Piano/*','org':'Keys/Organ/Quiet/*','org_l':'Keys/Organ/Loud/*',
'glock':'Percussion/Glock/*','mar':'Percussion/Marimba/*','xyl':'Percussion/Xylo/*','timp':'Percussion/Timpani/*.wav',
}
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
V='/home/claude/sgossner/vcsl/'
AE='Aerophones/Edge-blown Aerophones/';CC='Chordophones/Composite Chordophones/';Z='Chordophones/Zithers/';SI='Idiophones/Struck Idiophones/'
for k,g in {
'rec_a':AE+'Baroque Alto Recorder/SusVib/*','rec_t':AE+'Baroque Tenor Recorder/SusVib/*','rec_b':AE+'Baroque Bass Recorder/SusVib/*','rec_s':AE+'Baroque Soprano Recorder/Sustain/*','oca':AE+'Ocarina, Typical/Sustains/SusVib/*',
'rorg':AE+"Renaissance Organ/8'/*",'rorg_f':AE+'Renaissance Organ/Full/*','porg':AE+'Pipe Organ/Quiet/*','porg_l':AE+'Pipe Organ/Loud/*','ped':AE+'Pipe Organ/Quiet Pedal/*','ped_l':AE+'Pipe Organ/Loud Pedal/*',
'charp':CC+'Concert Harp/*','fharp':CC+'Folk Harp/*Normal*','strum':CC+'Strumstick/Finger/*Main*','dan':Z+'Dan Tranh/Normal/*','dan_v':Z+'Dan Tranh/Vibrato/*','dan_t':Z+'Dan Tranh/Tremolo/*',
'stein':Z+'Grand Piano, Steinway B/Sus/*Close*','hpsi':Z+'Harpsichord, Italian/Sustains/stop1/*','psal':Z+'Psaltery, Bowed and Plucked/LongBow/*','psal_p':Z+'Psaltery, Bowed and Plucked/Pluck/*',
'glass':'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*','kal':'Idiophones/Plucked Idiophones/Kalimba, Kenya/*','mbira':'Idiophones/Plucked Idiophones/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B/*',
'hch':SI+'Hand Chimes/*main*','tbell':SI+'Tubular Bells 1/*','tbell2':SI+'Tubular Bells 2/*','tglock':SI+'Tubular Glockenspiel/*','glk':SI+'Glockenspiel/*','vib_b':SI+'Vibraphone/Bowed/*','vib':SI+'Vibraphone/Soft Mallets/*','vib_h':SI+'Vibraphone/Hard Mallets/*',
'marim':SI+'Marimba/*','bala':SI+'Balafon/Soft Mallet/*','xylo':SI+'Xylophone/Medium Mallets/*','harm':'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib/*',
'timpA':'Membranophones/Struck Membranophones/Timpani 1/Hit/*','timpB':'Membranophones/Struck Membranophones/Timpani 2/Hit/*','timpR':'Membranophones/Struck Membranophones/Timpani 1/Roll/*',
}.items(): INS[k]=V+g
def nom(f):
    m=re.findall(r'(?:^|[_\-])([A-G])([#b]?)(\d)(?=[_\-.])',f)
    if not m: return None
    a,s,o=m[-1]; return N[a]+(s=='#')-(s=='b')+12*(int(o)+1)
def f0(x,sr,lo,hi):
    # normalised autocorrelation by FFT (McLeod)
    n=len(x); x=x-x.mean(); F=np.fft.rfft(x,2*n); ac=np.fft.irfft(F*np.conj(F))[:n]
    c=np.cumsum(x**2); e=c[-1]; m=np.empty(n); m[0]=2*e; m[1:]=(e-c[:-1])+c[::-1][1:]
    d=2*ac/np.maximum(m,1e-12)
    a,b=int(sr/hi),min(int(sr/lo)+2,n//2)
    if b<=a+2: return 0,0
    s=d[a:b]; pk=[i for i in range(1,len(s)-1) if s[i]>s[i-1] and s[i]>=s[i+1]]
    if not pk: return 0,0
    mx=max(s[i] for i in pk); i=next(i for i in pk if s[i]>.92*mx)
    y0,y1,y2=s[i-1],s[i],s[i+1]; q=.5*(y0-y2)/(y0-2*y1+y2+1e-12)
    return sr/(a+i+q),y1
def one(a):
    ins,p=a; f=os.path.basename(p); x,sr=sf.read(p,always_2d=True); m=x.mean(1)
    if np.abs(m).max()<1e-4: m=x[:,0]
    w=int(.005*sr); e=np.sqrt(np.convolve(m**2,np.ones(w)/w,'same')); pk=e.max()
    on=int(np.argmax(e>pk*.03)); on=max(0,on-int(.003*sr))
    full=int(np.argmax(e>pk*.5))
    end=len(e)-int(np.argmax(e[::-1]>pk*.05))
    n=nom(f); mid=None;cf=0
    seg0=on+int(.15*sr) if end-on>.6*sr else on+int(.04*sr)
    seg=m[seg0:seg0+int(.5*sr)]
    cand=[]
    if len(seg)>2000:
        for k in range(3):
            s=m[seg0+int(k*.08*sr):][:int(.25*sr)]
            if len(s)<2000: continue
            h,c=f0(s,sr,25,4500)
            if h: cand.append((69+12*np.log2(h/440),c))
    if cand:
        mid=float(np.median([c[0] for c in cand])); cf=float(np.median([c[1] for c in cand]))
    v=re.sub(r'(?i)(?:_|-)rr?\d+','',f)
    return dict(ins=ins,file=p,sr=sr,ch=x.shape[1],dur=len(m)/sr,on=on/sr,full=full/sr,end=end/sr,peak=float(np.abs(x).max()),rms=float(np.sqrt((m[full:full+int(.4*sr)]**2).mean())),nom=n,mid=mid,cf=cf)
if __name__=='__main__':
    jobs=[(k,p) for k,g in INS.items() for p in sorted(glob.glob(g if g[0]=='/' else R+g)) if p.endswith('.wav')]
    with ProcessPoolExecutor(4) as ex: r=list(ex.map(one,jobs,chunksize=8))
    json.dump(r,open('raw.json','w'))
    from collections import defaultdict
    d=defaultdict(list)
    for x in r:d[x['ins']].append(x)
    for k,l in d.items():
        off=[round(x['mid']-x['nom']) for x in l if x['mid'] and x['nom']]
        from collections import Counter
        print(k,len(l),'offs',Counter(off).most_common(4),'dur %.1f-%.1f'%(min(x['dur'] for x in l),max(x['dur'] for x in l)),'on',round(np.median([x['on'] for x in l]),3),'full',round(np.median([x['full']-x['on'] for x in l]),3),'range',min((x['nom'] or 0) for x in l),max((x['nom'] or 0) for x in l), 'ch',{x['ch'] for x in l},{x['sr'] for x in l})
