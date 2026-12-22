from job import *
LAMPNAMES=['Black basalt','Old electrum','Storm slate','Amber vessel','Engraved brass','Antique brass']
def lamp_parts():
    """per lamp k: list of (mat, geo id, matrix)"""
    av=mats(find('Amber vessel')[0]); P=av[:,:3,3]; out=[[] for _ in P]
    for i,m in enumerate(M):
        if m['name'] not in LAMPNAMES or m['geo']<65: continue
        for X in mats(i):
            d=np.hypot(P[:,0]-X[0,3],P[:,2]-X[2,3]); k=d.argmin()
            if d[k]<1.7: out[k].append((m['mats'][0],m['geo'],X))
    return P,out
