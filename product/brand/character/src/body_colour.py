"""Body colour part: recolours the locked master poses into each fur colour.
Only fur pixels change; the face (eyes, nose, mouth, blush), ears and the
Trailblazer snow mane (a separate Head feature part) are masked out.
Run: python3 product/brand/character/src/body_colour.py"""
import numpy as np, sys
from scipy import ndimage as nd
from PIL import Image
import os
ROOT=os.path.dirname(os.path.abspath(__file__))+"/.."
SRC=ROOT+"/poses/png/jiko-{}-1024.png"
OUT=ROOT+"/appearance/body-colour"
FUR={"classic":None,"snow":"#efe8de","honey":"#d9ad68","frost":"#c4ccd8","charcoal":"#746c67","cocoa":"#8a6249"}
def hx(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
def ss(e0,e1,x):t=np.clip((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)
for stage in ["snowdrop","scamp","wanderer","trailblazer"]:
    im=np.asarray(Image.open(SRC.format(stage)).convert("RGBA")).astype(float)/255
    rgb=im[...,:3];a=im[...,3];r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    mx=rgb.max(-1);mn=rgb.min(-1);sat=(mx-mn)/np.maximum(mx,1e-6)
    w=(1-ss(0.12,0.17,r-g))*ss(0.26,0.36,mx)          # not pink, not eye-dark
    if stage=="trailblazer": w*=1-ss(0.80,0.86,mx)*(1-ss(0.10,0.16,sat))  # keep the snow mane (head feature)
    pink=(r-g>0.15)&(a>0.5)
    lab,n=nd.label(pink);sizes=nd.sum(pink,lab,range(1,n+1));face=lab==(1+int(np.argmax(sizes)))   # the face is the biggest pink area
    face=nd.binary_fill_holes(nd.binary_closing(face,iterations=6))                                # eyes, nose and mouth sit inside it
    face=nd.gaussian_filter(nd.binary_dilation(face,iterations=2).astype(float),1.2)
    w*=1-face
    base=hx("#b7a191");L=(0.3*r+0.59*g+0.11*b)/(0.3*base[0]+0.59*base[1]+0.11*base[2])
    for name,h in FUR.items():
        if h is None: out=rgb
        else:
            t=hx(h);new=np.clip(t[None,None,:]*L[...,None]**(1.0 if t.mean()>0.5 else 1.25),0,1)
            out=rgb*(1-w[...,None])+new*w[...,None]
        Image.fromarray((np.dstack([out,a])*255).round().astype(np.uint8)).save(f"{OUT}/{stage}-{name}.webp")
print("ok")
