import base64,io,os
from PIL import Image
R=os.path.abspath(os.path.join(os.path.dirname(__file__),"../../.."))
H=os.path.dirname(__file__)
def b64(p):return base64.b64encode(open(p,"rb").read()).decode()
fonts="".join(f'@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b64(R+f"/product/brand/fonts/{n}-Variable.woff2")}) format("woff2");font-weight:100 900;font-display:swap}}\n' for n in("Mallow","Beacon"))
im=Image.open(R+"/product/brand/character/poses/png/jiko-wanderer-512.png").convert("RGBA");bb=im.getbbox();im=im.crop(bb);im.thumbnail((300,300))
buf=io.BytesIO();im.save(buf,"WEBP",quality=88)
t=open(H+"/stack-board.template.html").read().replace("{{FONTS}}",fonts).replace("{{JIKO}}","data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode())
open(R+"/product/tech/stack-board.html","w").write(t);print(len(t))
