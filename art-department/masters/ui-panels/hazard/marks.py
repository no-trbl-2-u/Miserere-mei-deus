"""Cut the painted hazard marks from their green key and recolour the stone ones per theme.
Run beside gen/ (h1-boot, h2-lamp and the five road images). Writes mock/art/haz/<stone>/."""
import os, numpy as np
from PIL import Image
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def key(p,box=None):
    i=Image.open(p).convert('RGB'); i=i.crop(box) if box else i
    a=np.asarray(i).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.maximum(r,b)
    al=(1-np.clip((g-m-30)/150,0,1))*255; o=np.dstack([r,np.minimum(g,m+6),b,al])
    ys=np.where((al>128).any(1))[0]; xs=np.where((al>128).any(0))[0]; return o[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def save(p,a,h):
    i=Image.fromarray(a.clip(0,255).round().astype(np.uint8),'RGBA'); i.resize((round(i.width*h/i.height),h),Image.LANCZOS).save(p,quality=90,method=6)
boot=key('gen/h1-boot/image_0.png',(0,0,600,896)); empty=key('gen/h1-boot/image_0.png',(600,0,1200,896))
rim=empty[...,0]-empty[...,1]>50; empty[rim,:3]=empty[rim,:3]*[1.5,1.9,1.7]  # a brighter rim, so an empty print shows on the road
lamp=key('gen/h2-lamp/image_0.png',(0,0,896,996))          # the peg under the foot is left out
ROADS={'slate':'h3-road','shingle':'h5-shingle','mountain':'h6-mountain','cobbles':'h7-cobbles','track':'h8-track'}
road={k:np.asarray(Image.open(f'gen/{v}/image_0.png').convert('RGB')).astype(float) for k,v in ROADS.items()}
lum=lambda a:(a@[.299,.587,.114]).mean()
MUTE={'shingle':.45,'track':.55}   # less blue under the blue lamps, less red under the red prints
grey=lambda a:(a@[.299,.587,.114])[...,None]
road={k:grey(a)+(a-grey(a))*MUTE.get(k,1) for k,a in road.items()}
road={k:a*lum(road['slate'])/lum(a) for k,a in road.items()}   # every road as dark as the slate one, so marks read alike
#        lamp shade, lamp face, lamp light, road tint
STONE={'paper':('#262c34','#6d7885','#f2e9d8',(1,1,1)),'old':('#2e2216','#8a6c4a','#ece0c8',(1.25,.98,.72)),
       'sea':('#152638','#4f789c','#e6ecf2',(.72,1,1.35)),'pale':('#4c4433','#b3a685','#fbf5e4',(1.12,1.02,.9))}
for n,(d,f,l,t) in STONE.items():
    q=f'mock/art/haz/{n}'; os.makedirs(q,exist_ok=True)
    save(q+'/step.webp',boot,150); save(q+'/step-empty.webp',empty,150)
    blue=lamp[...,2]-lamp[...,0]>40; g=lamp[...,:3]@[.299,.587,.114]
    o=lamp.copy(); s=np.dstack([np.interp(g,[0,10,55,150,235],[0,4,rgb(d)[i],rgb(f)[i],rgb(l)[i]]) for i in range(3)]); o[~blue,:3]=s[~blue]
    save(q+'/lamp-lit.webp',o,240); u=o.copy(); u[blue,:3]=[17,22,32]; save(q+'/lamp-out.webp',u,240)
    for k,a in road.items(): Image.fromarray((a*t).clip(0,255).astype(np.uint8)).save(f'{q}/road-{k}.webp',quality=86,method=6)
print({k:round(lum(a),1) for k,a in road.items()},{k:round(np.percentile(a@[.299,.587,.114],99),1) for k,a in road.items()})
