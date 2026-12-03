import sys,re,json,base64,io,os
from PIL import Image
# Usage: python3 build_season_pass_v2.py [icons_dir] [out.html]
HERE=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(os.path.join(HERE,"../../../.."))
RW=sys.argv[1] if len(sys.argv)>1 else R+"/product/brand/rewards"
spec=open(R+"/product/JIKO_SPEC_v1.md").read()
blk=spec[spec.index("### 8.4 Season 1"):spec.index("### 8.5")]
tiers={}
for line in blk.splitlines():
    if not line.startswith("| ") or "Tier" in line or "---" in line: continue
    cells=[c.strip() for c in line.strip("|").split("|")]
    for t,r in ((cells[0],cells[1]),(cells[3],cells[4])):
        t=t.strip("*"); r=r.strip("*")
        if t.isdigit(): tiers[int(t)]=r
assert len(tiers)==60
ICON={1:"scarf",3:"paper-lantern",4:"firefly-lamp",5:"title",6:"card-back",8:"emote",9:"rug",10:"goggles",12:"title",13:"plant",14:"frame",15:"pal-glowmoth",
17:"torch",18:"emote",20:"window-view",21:"sun-jar",22:"window-view",24:"boots",25:"wrapped",26:"rug",27:"title",28:"plant",29:"emote",30:"hat",
32:"bed",33:"emote",34:"card-back",35:"window-view",36:"hat",38:"sun-jar",39:"frame",41:"frame",42:"emote",44:"dresser",45:"cape",46:"golden-fern",
48:"wrapped",49:"dresser",50:"title",52:"paper-lantern",53:"rug",54:"emote",55:"frame",57:"chandelier",58:"stone-lantern",60:"signature-set"}
FILT={34:"hue-rotate(160deg) saturate(1.2)",53:"hue-rotate(-12deg) brightness(.95)",30:"hue-rotate(-18deg)",41:"hue-rotate(10deg)",55:"saturate(1.4)"}
def kind(t,name):
    l=name.lower()
    if "spark gems" in l: return "Spark Gems"
    if t==60: return "Signature set"
    if l.startswith("pal"): return "Pal"
    if "pose" in l: return "Animated pose"
    if l.startswith("emote"): return "Emote"
    if l.startswith("title"): return "Title"
    if l.startswith("frame"): return "Profile frame"
    if "card back" in l: return "Quest card back"
    if "wrapped" in l: return "Wrapped theme"
    if "window view" in l: return "Window view"
    if l.startswith("plant"): return "Plant"
    if l.startswith("held"): return "Held item"
    if "outfit" in l: return "Outfit"
    if "onsen" in l: return "Onsen Garden"
    return "Home"
def rarity(t,k):
    if t in (15,30,45,60): return "legendary"
    if k in ("Outfit","Held item","Animated pose","Pal"): return "epic"
    if k in ("Home","Plant","Window view","Wrapped theme","Onsen Garden"): return "rare"
    return "common"
data=[]
for t in range(1,61):
    raw=tiers[t]; name=re.sub(r"\s*\((home|outfit|outfit \+ home set \+ badge)\)","",raw)
    k=kind(t,raw); m=re.match(r"^(\d+) Spark Gems",name); g=int(m.group(1)) if m else 0
    name=re.sub(r"^(Emote|Plant|Frame|Quest Card Back|Held Item|Wall Art|Door|Rug|Desk|Floor|Wallpaper|Ceiling Light|Shelf Item|Animated Jiko pose|Onsen Garden Item|Wrapped Theme|Pal|Title|Full Outfit|Signature Set):\s*","",name).strip('"“”')
    if g: name=f"{g} Spark Gems"
    data.append({"t":t,"name":name,"kind":k,"icon":"gem" if g else ICON[t],"gems":g,"free":t%4==0,"rar":"common" if g else rarity(t,k),"ms":t in (15,30,45,60),"f":FILT.get(t,"")})
for i,g in enumerate([20,30,40,60,80,120]):
    data.append({"t":61+i,"name":f"{g} Spark Gems","kind":"Afterglow bonus","icon":"gem","gems":g,"free":False,"bonus":True,"rar":"legendary" if i==5 else "rare","ms":False,"f":""})
def uri(path,w,fmt="WEBP"):
    im=Image.open(path).convert("RGBA"); im.thumbnail((w,w),Image.LANCZOS); b=io.BytesIO()
    im.save(b,fmt,quality=88,method=6) if fmt=="WEBP" else im.save(b,"PNG",optimize=True)
    return f"data:image/{fmt.lower()};base64,"+base64.b64encode(b.getvalue()).decode()
icons={os.path.basename(f)[:-4]:uri(os.path.join(RW,f),256) for f in os.listdir(RW) if f.endswith(".png")}
icons["gem"]=uri(R+"/product/brand/gem/gem-spark-512.png",256)
b64=lambda p:base64.b64encode(open(p,"rb").read()).decode()
fonts=f"@font-face{{font-family:Mallow;src:url(data:font/woff2;base64,{b64(R+'/product/brand/fonts/Mallow-Variable.woff2')}) format('woff2');font-weight:100 900;font-display:block}}@font-face{{font-family:Beacon;src:url(data:font/woff2;base64,{b64(R+'/product/brand/fonts/Beacon-Variable.woff2')}) format('woff2');font-weight:100 900;font-display:block}}"
jiko=uri(R+"/product/brand/character/poses/png/jiko-wanderer-512.png",360)
# round avatar badges: a head-and-shoulders crop of the Wanderer cut-out (face centred)
_w=Image.open(R+"/product/brand/character/poses/png/jiko-wanderer.png").convert("RGBA").crop((110,10,670,570))
_t=os.path.join(HERE,".jikoface.png");_w.save(_t);jikoface=uri(_t,160);os.remove(_t)
html=open(HERE+"/season-pass-v2.template.html").read()
for k,v in {"/*FONTS*/":fonts,"__JIKOFACE__":jikoface,"__JIKO__":jiko,"__DATA__":json.dumps(data),"__ICONS__":json.dumps(icons)}.items(): html=html.replace(k,v)
out=sys.argv[2] if len(sys.argv)>2 else R+"/product/brand/prototypes/season-pass-v2.html"
open(out,"w").write(html); print(out,len(html)//1024,"KB")
