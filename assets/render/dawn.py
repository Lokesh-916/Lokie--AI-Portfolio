"""The opening clip: the ride rewinds from the camp to the first shot while the time of day turns. python dawn.py theme shape outdir"""
import sys, os
import numpy as np
from PIL import Image
t,sh,out=sys.argv[1:4]; o='dark' if t=='light' else 'light'; os.makedirs(out,exist_ok=True); W,H=(1280,720) if sh=='wide' else (540,1080); N=69; C={}
def pos(x): x=min(max(x,0),1); return 280*(1-x**2.2/(x**2.2+(1-x)**2.2))
def fr(th,i):
    k=(th,i)
    if k not in C:
        if len(C)>44: C.pop(next(iter(C)))
        C[k]=np.asarray(Image.open(f'public/ride/{th}/{sh}/{i:03d}.avif').convert('RGB').resize((W,H),2),np.float32)**2.2/255**2.2
    return C[k]
Y,X=np.mgrid[0:H,0:W]; D=np.hypot(X-.82*W,Y-.02*H)/max(W,H); sm=lambda a,b,v: (lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
glow=np.array([1.,.56,.24] if t=='light' else [.30,.46,.80],np.float32)
for k in range(N):
    a,b=pos(k/(N-1)),pos(min(k+.75,N-1)/(N-1)); S=sorted({round(x) for x in np.linspace(a,b,8)}); mean=lambda th: sum(fr(th,i) for i in S)/len(S)
    r=2.0*sm(20,58,k)-.45; m=1-sm(r,r+.45,D); m=m[...,None].astype(np.float32); A=mean(o) if m.min()<1 else 0; B=mean(t) if m.max()>0 else 0; I=A*(1-m)+B*m
    e=np.sin(np.pi*np.clip((k-18)/46,0,1))**1.5*(.85 if t=='light' else .28); g=(np.exp(-(D/.24)**2)*.95+np.exp(-(D/.60)**2)*.10)[...,None]*glow*e; I=1-(1-np.clip(I,0,1))*(1-np.clip(g,0,1))
    Image.fromarray((np.clip(I,0,1)**(1/2.2)*255).astype('uint8')).save(f'{out}/{k:03d}.jpg',quality=95,subsampling=0)
