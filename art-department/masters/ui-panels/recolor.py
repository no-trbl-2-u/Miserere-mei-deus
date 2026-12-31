"""Recolour the Broken slate pieces by brightness: same drawing, new stone.
Each stone is (darkest bevel, face, light edge)."""
import os, numpy as np
from PIL import Image
OLD={'gold':'#dcb04a','blood':'#e05a45','rust':'#c36431','heal':'#8fa855','bone':'#9c937f','parchment':'#ece0c8','loot':'#7e6330'}
STONES={'paper':('#171b21','#3d4652','#7c8794'),'old':('#1c140d','#4a3a2a','#b08d56'),'sea':('#0e1a29','#2a4662','#6f94b4'),'pale':('#75694f','#cdc1a6','#f3ead2')}
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def paint(src,dst,dark,face,edge):
    a=np.asarray(Image.open(f'cut/{src}.webp').convert('RGBA')).astype(float); l=a[...,:3]@[.299,.587,.114]
    xs=[0,14,20,49.5,98,150]; c=[np.zeros(3),np.array([7,7,8.]),rgb(dark),rgb(face),rgb(edge),np.minimum(rgb(edge)*1.12,255)]
    o=np.dstack([np.interp(l,xs,[k[i] for k in c]) for i in range(3)]+[a[...,3]])
    if src=='k3-card':  # the picture window stays near black on every stone
        h,w=l.shape; y,x=np.mgrid[0:h,0:w]; m=(l<32)&(x>w*.125)&(x<w*.87)&(y>h*.185)&(y<h*.72); o[m,:3]=np.clip(l[m]*.7,0,16)[:,None]
    os.makedirs(os.path.dirname(dst),exist_ok=True); Image.fromarray(o.round().astype(np.uint8),'RGBA').save(dst,quality=90,method=6)
P=['k1-panel','k2-tag','k3-card','k4-bar','k5-marker']
mix=lambda h,w,t:'#%02x%02x%02x'%tuple((rgb(h)*(1-t)+rgb(w)*t).astype(int))
for n,s in STONES.items():
    for p in P: paint(p,f'cut/slate/{n}/{p}.webp',*s)
for k,h in OLD.items(): paint('k5-marker',f'cut/slate/old/marker-{k}.webp',mix(h,'#000000',.6),h,mix(h,'#ffffff',.4))
