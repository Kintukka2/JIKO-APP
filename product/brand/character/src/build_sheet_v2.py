"""Builds product/brand/character/character-sheet-v2.html: a single self-contained review page
(images embedded as small WebP). Run: python3 product/brand/character/src/build_sheet_v2.py"""
import base64, io, pathlib
from PIL import Image

R = pathlib.Path(__file__).resolve().parent.parent
CREAM = (253, 246, 238)

def uri(path, w=420, alpha=False):
    im = Image.open(path)
    if im.mode in ("RGBA", "LA") and not alpha:
        bg = Image.new("RGB", im.size, CREAM); bg.paste(im, mask=im.split()[-1]); im = bg
    im.thumbnail((w, w))
    b = io.BytesIO(); im.save(b, "WEBP", quality=80, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

STAGES = [("snowdrop", "Snowdrop", "Day 0"), ("scamp", "Scamp", "Day 7"), ("wanderer", "Wanderer", "Day 30"), ("trailblazer", "Trailblazer", "Day 66")]
FUR = [("classic", "Classic"), ("snow", "Snow"), ("honey", "Honey"), ("frost", "Frost"), ("charcoal", "Charcoal"), ("cocoa", "Cocoa")]
PARTS = [
    ("eyes", "Eyes", "Scamp", "scamp", [("almond", "Almond"), ("amber", "Amber"), ("green", "Moss green"), ("sparkle", "Sparkle")]),
    ("cheeks", "Cheeks", "Scamp", "scamp", [("rosy", "Rosy"), ("hearts", "Hearts"), ("freckles", "Freckles"), ("none", "None")]),
    ("markings", "Markings", "Wanderer", "wanderer", [("crown", "Crown patch"), ("brows", "Brow tufts"), ("socks", "Light paws"), ("stripe", "Dark saddle")]),
    ("mouth", "Mouth", "Wanderer", "wanderer", [("teeth", "Tiny teeth"), ("o", "Little o"), ("open", "Big grin"), ("blep", "Blep")]),
    ("belly", "Belly", "Wanderer", "wanderer", [("oval", "Oval"), ("heart", "Heart"), ("bib", "Snow belly"), ("none", "Plain")]),
    ("head", "Head feature", "Trailblazer", "trailblazer", [("short", "Short ruff"), ("tuft", "Crown tuft"), ("frost", "Frost mane"), ("none", "No mane")]),
]
DEFAULT = {"eyes": "Glossy brown", "cheeks": "Soft ovals", "markings": "None", "mouth": "Curved smile", "belly": "Light chest", "head": "Snow mane"}
PICK = {k: set() for k in DEFAULT}   # owner: every option ships at launch
ITEMS = [("outfit", "Outfit"), ("top", "Top"), ("bottom", "Bottom"), ("hat", "Hat"), ("eyewear", "Eyewear"), ("neck", "Neck"),
         ("shoes", "Shoes"), ("held", "Held item"), ("back", "Back"), ("hair", "Hair"), ("aura", "Aura"), ("pal", "Pal")]
WEAK = set()
BACK = [("back-wings", "Wings"), ("back-cape", "Cape"), ("back", "Backpack")]

pose = lambda st: R / f"reference/masters-v2/{st}.png"

tight = lambda st: R / f"poses/png/jiko-{st}.png"
hero = "".join(f'<figure class="st st-{k}"><img src="{uri(tight(k), 560, True)}" alt="{n}"><figcaption><b>{n}</b> {d}</figcaption></figure>' for k, n, d in STAGES)
fur = "".join(f'<tr><th scope="row">{n}</th>' + "".join(f'<td><img src="{uri(R / f"appearance/body-colour/{k}-{c}.webp", 220, True)}" alt="{n}, {cn} fur"></td>' for c, cn in FUR) + "</tr>" for k, n, d in STAGES)
furhead = "".join(f"<th>{cn}</th>" for c, cn in FUR)

parts = ""
for key, name, stage, st, opts in PARTS:
    tiles = [("default", f"{DEFAULT[key]}", uri(pose(st)))] + [(o, lab, uri(R / f"appearance/{key}/{o}.webp")) for o, lab in opts]
    cells = "".join(f'<figure class="op{" pick" if o in PICK[key] else ""}"><img src="{u}" alt="{name}: {lab}"><figcaption>{lab}{" <i>default</i>" if o == "default" else ""}</figcaption></figure>' for o, lab, u in tiles)
    parts += f'<section class="part"><header><h3>{name}</h3><span>Unlocks at {stage}</span></header><div class="ops">{cells}</div></section>'

items = "".join(f'<figure class="it{" weak" if k in WEAK else ""}"><img src="{uri(R / f"items/{k}.webp", 360)}" alt="{n} slot test"><figcaption><b>{i + 1}</b> {n}</figcaption></figure>' for i, (k, n) in enumerate(ITEMS))
back = "".join(f'<figure class="it"><img src="{uri(R / f"items/{k}.webp", 360)}" alt="Back slot: {n}"><figcaption>{n}</figcaption></figure>' for k, n in BACK)
allimg = uri(R / "items/all.webp", 640)
scale = "".join(f'<figure><img src="{uri(R / f"items/scale/{k}.webp", 360)}" alt="{n} in hat and scarf"><figcaption>{n}</figcaption></figure>' for k, n, d in STAGES)

F = R.parent / "fonts"
b64 = lambda f: base64.b64encode(f.read_bytes()).decode()
fonts = "".join(f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b64(F / f'{n}-Variable.woff2')}) format('woff2');font-weight:100 900;font-display:block}}" for n in ("Mallow", "Beacon"))
html = (pathlib.Path(__file__).parent / "sheet_v2.template.html").read_text().replace("{{FONTS}}", fonts)
html = html.replace("{{HERO}}", hero).replace("{{FURHEAD}}", furhead).replace("{{FUR}}", fur).replace("{{PARTS}}", parts) \
           .replace("{{ITEMS}}", items).replace("{{ALL}}", allimg).replace("{{BACK}}", back).replace("{{SCALE}}", scale)
out = R / "character-sheet-v2.html"
out.write_text(html)
print(out, round(out.stat().st_size / 1e6, 2), "MB")
