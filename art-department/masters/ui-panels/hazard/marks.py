"""Cut concept B's lamp and footprint into see-through marks, one set per stone."""
import os, numpy as np
from PIL import Image, ImageDraw
src=Image.open('road/b-carved-road.webp').convert('RGB')
def cut(box,k,poly,turn=0):
    c=src.crop(box);c=c.resize((c.width*3,c.height*3),Image.LANCZOS)
    m=Image.new('L',c.size,0);ImageDraw.Draw(m).polygon([(x/k*3,y/k*3) for x,y in poly],fill=255)
    c.putalpha(m);c=c.rotate(turn,Image.BICUBIC,expand=True);c=c.crop(c.getbbox());c.thumbnail((300,300),Image.LANCZOS);return np.asarray(c).astype(float)
lamp=cut((10,590,190,840),2.24,[(122,62),(122,42),(186,14),(252,40),(252,72),(338,108),(338,152),(298,168),(296,304),(322,322),(322,368),(348,378),(370,548),(310,556),(0,556),(0,432),(12,408),(44,396),(52,328),(82,312),(78,178),(22,166),(22,128)])
step=cut((290,665,400,800),4.148,[(360,28),(440,46),(456,90),(450,200),(372,282),(346,330),(352,400),(302,500),(250,520),(190,552),(100,556),(44,500),(28,430),(70,340),(74,250),(108,170),(200,88),(290,40)],24)
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
STONE={'paper':('#3d4652','#f2e9d8'),'old':('#5a4632','#ece0c8'),'sea':('#2a4662','#e6ecf2'),'pale':('#8f8468','#fbf5e4')}
def stone(a,face,ink,keep):
    l=a[...,:3]@[.299,.587,.114]; o=np.dstack([np.interp(l,[0,30,95,235],[4,rgb(face)[i]*.45,rgb(face)[i]*1.05,rgb(ink)[i]]) for i in range(3)])
    return np.where(keep[...,None],a[...,:3],o)
def save(p,o,al): Image.fromarray(np.dstack([o,al]).clip(0,255).astype(np.uint8),'RGBA').save(p,quality=90)
for n,(f,i) in STONE.items():
    d=f'mock/art/haz/{n}';os.makedirs(d,exist_ok=True)
    r,g,b=lamp[...,0],lamp[...,1],lamp[...,2]; blue=(b-r>45)
    o=stone(lamp,f,i,blue);save(d+'/lamp-lit.webp',o,lamp[...,3])
    u=o.copy();u[blue]=np.where((b[blue]>200)[:,None],[12,14,20],[70,110,160]);save(d+'/lamp-out.webp',u,lamp[...,3])
    r,g,b=step[...,0],step[...,1],step[...,2]; red=(r-b>45); lt=(step[...,:3].min(-1)>120)
    s=step[...,:3].copy(); s[red]=s[red]*[1.22,1.05,.9]; save(d+'/step.webp',s,step[...,3])
    e=step[...,:3].copy(); e[red]=[16,16,20]; e[lt]=[190,72,58]; save(d+'/step-empty.webp',e,step[...,3])
print(lamp.shape,step.shape)
