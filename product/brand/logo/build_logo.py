import math,json,sys,os
S=sys.argv[1]; OUT=sys.argv[2] if len(sys.argv)>2 else S+"/logo"
C=dict(fur="#9C897C",furShade="#8A776B",furLight="#B3A396",ear="#EE7C8E",earIn="#F4A6AE",face="#F29A9E",blush="#E8697A",
       eye="#2A1E1A",line="#3A2A24",teal="#2BA8A0",tealDark="#1F8C85",tealLight="#4CBDB4",pom="#F2803C",pomDark="#D96A28",
       cream="#FFF6EE",night="#13242A",ink="#2A1E1A",white="#FFFFFF")
LW=11  # outline width in head units
def fluffy(cx,cy,R,n=26,bump=0.06,start=0,end=360,flat_top=True):
    pts=[]
    for i in range(n+1):
        a=math.radians(i*360/n-90)
        pts.append((cx+R*math.cos(a),cy+R*math.sin(a),a))
    d=f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(n):
        (x0,y0,a0),(x1,y1,a1)=pts[i],pts[i+1]
        am=(a0+a1)/2; k=R*(1+bump)
        # bumps only on sides/bottom (top is under the hat)
        if math.sin(am)<-0.55: k=R*1.0
        d+=f" Q{cx+k*math.cos(am):.1f} {cy+k*math.sin(am):.1f} {x1:.1f} {y1:.1f}"
    return d+"Z"
def heart_face(cx,cy,s):
    P=[(0,-52),(12,-88),(80,-98),(98,-55),(112,-20),(104,28),(78,62),(56,90),(26,104),(0,104)]
    def p(x,y): return f"{cx+x*s:.1f} {cy+y*s:.1f}"
    r=f"M{p(*P[0])} C{p(*P[1])} {p(*P[2])} {p(*P[3])} C{p(*P[4])} {p(*P[5])} {p(*P[6])} C{p(*P[7])} {p(*P[8])} {p(*P[9])}"
    l=f" C{p(-26,104)} {p(-56,90)} {p(-78,62)} C{p(-104,28)} {p(-112,-20)} {p(-98,-55)} C{p(-80,-98)} {p(-12,-88)} {p(0,-52)}Z"
    return r+l
_uid=[0]
def head(c=C,mono=None,lw=LW):
    """Jiko head + beanie in a 1000x1000 box. mono: (fg,bg) single-colour version."""
    _uid[0]+=1; u=f"h{_uid[0]}"
    if mono:
        fg,bg=mono; col=lambda k: {"tealDark":bg,"earIn":bg,"face":bg,"blush":bg,"pomDark":bg}.get(k,fg)
    else: col=lambda k:c[k]
    L=col("line"); g=[]
    for ex in (236,764):
        g.append(f'<circle cx="{ex}" cy="600" r="76" fill="{col("ear")}" stroke="{L}" stroke-width="{lw}"/>')
        g.append(f'<circle cx="{ex+(14 if ex<500 else -14)}" cy="604" r="42" fill="{col("earIn")}"/>')
    g.append(f'<path d="{fluffy(500,590,250,n=20,bump=0.045)}" fill="{col("fur")}" stroke="{L}" stroke-width="{lw}" stroke-linejoin="round"/>')
    g.append(f'<path d="{heart_face(500,612,1.45)}" fill="{col("face")}" stroke="{L}" stroke-width="{lw}" stroke-linejoin="round"/>')
    if not mono:
        for bx in (400,600): g.append(f'<ellipse cx="{bx}" cy="668" rx="30" ry="18" fill="{col("blush")}" opacity=".45"/>')
    for ex in (444,556):
        g.append(f'<circle cx="{ex}" cy="612" r="31" fill="{col("eye")}"/>')
        g.append(f'<circle cx="{ex+10}" cy="601" r="10.5" fill="{bg if mono else "#fff"}"/>')
    g.append(f'<ellipse cx="490" cy="662" rx="6" ry="4.5" fill="{L}"/><ellipse cx="510" cy="662" rx="6" ry="4.5" fill="{L}"/>')
    g.append(f'<path d="M470 690 Q500 714 530 690" fill="none" stroke="{L}" stroke-width="{lw}" stroke-linecap="round"/>')
    HL=bg if mono else L  # in one-colour versions the hat is separated from the head by a cut line
    dome="M262 350 C262 150 738 150 738 350 Z"
    g.append(f'<clipPath id="{u}d"><path d="{dome}"/></clipPath>')
    g.append(f'<path d="{dome}" fill="{col("teal")}"/>')
    if not mono: g.append(f'<g clip-path="url(#{u}d)"><path d="M318 330 C330 270 380 228 440 214" fill="none" stroke="{col("tealLight")}" stroke-width="18" stroke-linecap="round" opacity=".8"/></g>')
    g.append(f'<g clip-path="url(#{u}d)" opacity="{1 if mono else .5}">'+"".join(f'<path d="M{500+o:.0f} 160 Q{500+o*1.12:.0f} 260 {500+o*1.22:.0f} 350" fill="none" stroke="{col("tealDark")}" stroke-width="8" stroke-linecap="round"/>' for o in (-150,-90,-30,30,90,150))+'</g>')
    g.append(f'<path d="{dome}" fill="none" stroke="{HL}" stroke-width="{lw}" stroke-linejoin="round"/>')
    g.append(f'<rect x="236" y="322" width="528" height="104" rx="52" fill="{col("teal")}" stroke="{HL}" stroke-width="{lw*(2 if mono else 1)}"/>')
    g.append("".join(f'<path d="M{288+i*53.5:.0f} 342 L{288+i*53.5:.0f} 406" stroke="{col("tealDark")}" stroke-width="9" stroke-linecap="round" opacity="{1 if mono else .45}"/>' for i in range(9)))
    g.append(f'<path d="{fluffy(500,172,58,n=12,bump=0.14)}" fill="{col("pom")}" stroke="{HL}" stroke-width="{lw*(2 if mono else 1)}" stroke-linejoin="round"/>')
    if not mono: g.append(f'<circle cx="482" cy="155" r="14" fill="#fff" opacity=".3"/>')
    return "".join(g)
def icon(bg,head_svg,scale=1.1):
    t=f'translate({512-500*scale:.1f} {512-482*scale:.1f}) scale({scale})'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="{bg}"/><g transform="{t}">{head_svg}</g></svg>'
def mark(head_svg):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="140 90 720 780">{head_svg}</svg>'
J=json.load(open(S+"/jiko800.json"))
def word(ink=C["ink"],dots=C["teal"]):
    groups={}; dot=[]
    for r in J["contours"]:
        if (r["g"],r["c"]) in (("j",2),("i",1)): dot.append(r["d"]); continue
        groups.setdefault(r["g"],[]).append(r["d"])
    s="".join(f'<path d="{" ".join(v)}" fill="{ink}"/>' for v in groups.values())
    s+="".join(f'<path d="{d}" fill="{dots}"/>' for d in dot)
    return s
def lockup_h(ink=C["ink"],dots=C["teal"],hd=None):
    # head ~1.35x the word's ascender height, vertically centred on the x-height
    hd=hd or head()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2560 1000"><g transform="translate(0 40) scale(0.92)">{hd}</g>'
            f'<g transform="translate(1010 770) scale(0.78)">{word(ink,dots)}</g></svg>')
def lockup_v(ink=C["ink"],dots=C["teal"],hd=None):
    hd=hd or head()
    sc=0.39
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1400"><g transform="translate(100 0)">{hd}</g>'
            f'<g transform="translate({600-1945*sc/2+126*sc:.0f} 1248) scale({sc})">{word(ink,dots)}</g></svg>')
def tinted_icon():
    # iOS tinted icons are grayscale art on black; the system applies the tint
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><filter id="g"><feColorMatrix type="saturate" values="0"/>'
            f'<feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="0.05"/><feFuncG type="linear" slope="1.25" intercept="0.05"/><feFuncB type="linear" slope="1.25" intercept="0.05"/></feComponentTransfer></filter></defs>'
            f'<rect width="1024" height="1024" fill="#000"/><g filter="url(#g)" transform="translate({512-500*1.1:.1f} {512-482*1.1:.1f}) scale(1.1)">{head(c=dict(C,line="#1a1a1a"))}</g></svg>')
files={
 "jiko-icon-light.svg":icon(C["cream"],head()),
 "jiko-icon-dark.svg":icon(C["night"],head()),
 "jiko-icon-tinted.svg":tinted_icon(),
 "jiko-mark.svg":mark(head()),
 "jiko-mark-mono.svg":mark(head(mono=(C["ink"],"#FFFFFF"))),
 "jiko-wordmark.svg":f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -1060 2000 1300">{word()}</svg>',
 "jiko-wordmark-reversed.svg":f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -1060 2000 1300">{word("#F4EDE6",C["teal"])}</svg>',
 "jiko-lockup-horizontal.svg":lockup_h(),
 "jiko-lockup-stacked.svg":lockup_v(),
 "jiko-lockup-horizontal-reversed.svg":lockup_h("#F4EDE6",C["teal"]),
}
for k,v in files.items(): open(f"{OUT}/{k}","w").write(v)
print("\n".join(files))
