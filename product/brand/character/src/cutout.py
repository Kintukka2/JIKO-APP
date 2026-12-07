"""Cuts the locked v2 masters (reference/masters-v2/<stage>.png, plus the sleeping Snowdrop; flat cream background) out onto transparency
and writes poses/png/jiko-<stage>.png (tight crop), -1024.png and -512.png (fitted, feet on a shared baseline).
Run: python3 product/brand/character/src/cutout.py"""
import numpy as np, os
from scipy import ndimage as nd
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__))+"/.."
SRC={st:f"masters-v2/{st}.png" for st in ["snowdrop","scamp","wanderer","trailblazer"]}
SRC["snowdrop-sleep"]="sleeping/snowdrop-sleep.png"   # onboarding: Snowdrop asleep in the snow (spec §13)
for st,src in SRC.items():
    im=Image.open(f"{R}/reference/{src}").convert("RGB");a=np.asarray(im).astype(float)
    h,w,_=a.shape;edge=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bg=np.median(edge,0)
    d=np.sqrt(((a-bg)**2).sum(-1))
    cand=d<16                                            # background-coloured pixels
    lab,_=nd.label(cand);border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bgm=np.isin(lab,list(border))                        # only what connects to the image edge
    fg=nd.binary_fill_holes(~bgm)
    lab2,n=nd.label(fg);sz=nd.sum(fg,lab2,range(1,n+1));fg=lab2==(1+int(np.argmax(sz)))   # keep the character, drop specks
    soft=np.clip((d-6)/18,0,1)                           # anti-aliased edge from colour distance
    ring=nd.binary_dilation(fg,iterations=2)&~nd.binary_erosion(fg,iterations=2)
    alpha=np.where(ring,np.maximum(soft*nd.binary_dilation(fg,iterations=2),0),fg.astype(float))
    alpha=np.where(nd.binary_erosion(fg,iterations=2),1.0,alpha)
    # un-mix the cream from edge pixels
    A=np.clip(alpha,1e-3,1)[...,None];rgb=np.clip((a-bg*(1-A))/A,0,255)
    out=Image.fromarray(np.dstack([rgb,alpha*255]).round().astype(np.uint8),"RGBA")
    out=out.crop(out.split()[-1].point(lambda v:255 if v>8 else 0).getbbox())
    out.save(f"{R}/poses/png/jiko-{st}.png")
    for S,top,bot in [(1024,52,972),(512,24,488)]:
        c=Image.new("RGBA",(S,S),(0,0,0,0));k=min((bot-top)/out.height,(S-2*top)/out.width)
        t=out.resize((round(out.width*k),round(out.height*k)),Image.LANCZOS)
        c.paste(t,((S-t.width)//2,bot-t.height),t);c.save(f"{R}/poses/png/jiko-{st}-{S}.png")
    print(st,out.size)
