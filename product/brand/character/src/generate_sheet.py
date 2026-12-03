"""Character sheet v2: every appearance option and item fit test, as reference-based Gemini edits of the master poses.
Needs GEMINI_API_KEY with billing. Run: OUT=/tmp/gen python3 product/brand/character/src/generate_sheet.py [job ...]
The outputs were converted to WebP into appearance/<part>/ and items/."""
import subprocess,os,sys,concurrent.futures as cf
import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
P=str(ROOT/"reference/masters-v2/{}.png")   # locked v2 masters, cream background
GEM=str(ROOT/"src/gem.py")
OUT=pathlib.Path(os.environ.get("OUT","gen"));OUT.mkdir(exist_ok=True)
BASE=("Edit this image of Jiko, a cute Japanese snow monkey mascot. Keep the exact same character, pose, proportions, camera, framing, "
 "clean flat 2D vector style (smooth fur shapes, soft subtle shading, no outlines) and fur colour. Keep the face exactly as it is unless told otherwise: heart-shaped pink face, curved smile, two tiny nose dots, "
 "the same dark-brown eyes with the same white highlights, both eyes identical, soft pink blush. Plain flat cream background (#fdf6ee), no text. Only change: ")
J={
# appearance parts
"eyes-amber":("scamp","make the eyes warm amber-brown irises with a darker pupil and the same white highlights, same size and shape."),
"eyes-sparkle":("scamp","make the eyes extra sparkly: same size, with three white highlights each and a tiny star-shaped glint."),
"eyes-almond":("scamp","make BOTH eyes the same gentle almond shape, slightly narrower ovals tilted up at the outer corners, both eyes identical and open, no eyelashes, still dark brown with the same white highlights."),
"eyes-green":("scamp","make the eyes soft mossy green irises with dark pupils and the same white highlights."),
"cheeks-none":("scamp","remove the pink blush ovals from the cheeks completely."),
"cheeks-rosy":("scamp","make the two soft blush ovals slightly bigger and a warmer rosy pink, same soft flat style with soft edges, not dark."),
"cheeks-freckles":("scamp","replace the blush ovals with three small soft brown freckle dots on each cheek."),
"cheeks-hearts":("scamp","make each blush a small soft pink heart shape instead of an oval."),
"markings-crown":("wanderer","add a lighter cream patch of fur on the top of the head, like a little crown."),
"markings-brows":("wanderer","add two darker brown fur tufts above the eyes on the fur around the face, like eyebrows."),
"markings-socks":("wanderer","recolour only the four paws (the raised hand and the three feet on the ground) to a soft light cream fur colour, keeping exactly their current shape, size and the pink pad on the raised paw. It is natural fur colour, not gloves or socks, no clothing."),
"markings-stripe":("wanderer","make the fur on the back and shoulders a darker chocolate brown as one clean flat colour shape with a soft edge, like a saddle; the face, mane and belly stay as they are. Clean flat vector look, no messy texture."),
"mouth-teeth":("wanderer","change the smile to a wider grin showing two tiny white front teeth."),
"mouth-o":("wanderer","change the mouth to a small round open 'o' shape, surprised and curious."),
"mouth-open":("wanderer","change the mouth to a big happy open smile with a little pink tongue inside."),
"mouth-blep":("wanderer","keep the curved smile but add a tiny pink tongue tip poking out of one side."),
"belly-oval":("wanderer","give the chest and belly a clearly lighter cream oval patch of fur."),
"belly-heart":("wanderer","give the chest and belly a lighter cream heart-shaped patch of fur."),
"belly-bib":("wanderer","recolour only the oval belly patch on the tummy to a soft snowy white with a slightly fluffy edge. The mane, face, chest ruff and the rest of the fur stay exactly as they are."),
"belly-none":("wanderer","make the chest and belly the same fur colour as the rest of the body, no lighter patch."),
"head-none":("trailblazer","remove the big snowy white mane: the head, shoulders and chest fur become the same warm grey-brown as the body, with short neat fur."),
"head-tuft":("trailblazer","remove the big snowy white mane (fur becomes the same warm grey-brown as the body) and add one tall fluffy white crown tuft on top of the head."),
"head-short":("trailblazer","make the snowy white mane much shorter: a short snowy ruff only around the face and neck, body fur warm grey-brown."),
"head-frost":("trailblazer","make the mane a frosty icy blue-white with a few tiny sparkles in it."),
# item fit tests (12 slots) on Scamp
"item-outfit":("scamp","dress it in a matching cosy one-piece snow suit, soft teal with orange trim and a zip, covering body, arms and legs."),
"item-top":("scamp","dress it in a cream hoodie with a front pocket; the waving arm is in the sleeve."),
"item-bottom":("scamp","dress it in teal shorts."),
"item-hat":("scamp","add a big teal knitted beanie pulled down over the top of the head exactly like the one in image 2: it covers the whole crown down to just above the eyes, sits wide over the head with the ears poking out below it, ribbed cuff, and a big fluffy orange pompom on top. Same size relative to the head as image 2.",["items/all.webp"]),
"item-eyewear":("scamp","add round thin brown glasses sitting on the face, eyes visible through them."),
"item-neck":("scamp","add a chunky orange knitted scarf wrapped around the neck with ends hanging down the front."),
"item-shoes":("scamp","put a pair of small red rubber boots ON its two feet, the feet are inside the boots, the boots sit exactly where the feet were."),
"item-held":("scamp","the hand that is NOT waving now holds a small glowing paper lantern with a wooden handle."),
"item-back":("scamp","it wears a small brown canvas backpack on its back. Seen from the front, the top of the backpack peeks out above and behind both shoulders and two brown straps run down the front of the chest. The backpack is clearly there but mostly hidden behind the body."),
"item-back-wings":("scamp","it has a pair of small soft feathery white angel wings on its back. Seen from the front, the wing tips peek out from behind both shoulders and a little on each side of the body; mostly hidden behind the body but clearly there."),
"item-back-cape":("scamp","it wears a small persimmon-orange cape tied at the neck with a little gold clasp. Seen from the front, the cape hangs behind the body: its edges peek out on both sides of the shoulders and below the arms and the clasp and tie show at the neck."),
"item-hair":("scamp","add a little top knot of fur on the head tied with a small orange ribbon bow."),
"item-aura":("scamp","add a soft aura effect: small golden sparkles and gentle glowing light motes floating around the whole body."),
"item-pal":("scamp","add a tiny round fluffy white snow bunny pal sitting on the ground next to its feet, looking up at it, same art style, about one fifth of its size."),
"item-all":("scamp","keep the exact same clean flat vector style with no outlines; dress it in a cream hoodie, teal shorts, small red rubber boots, an orange knitted scarf, a teal beanie with orange pompom and a small brown backpack."),
# scale tests: hat + scarf on every stage
"scale-snowdrop":("snowdrop","add a big teal knitted beanie pulled down over the top of the head exactly like the one in image 2: it covers the whole crown down to just above the eyes, sits wide over the head with the ears poking out below it, ribbed cuff, and a big fluffy orange pompom on top. Same size relative to the head as image 2. Also add a chunky orange knitted scarf around the neck.",["items/all.webp"]),
"scale-scamp":("scamp","add a big teal knitted beanie pulled down over the top of the head exactly like the one in image 2: it covers the whole crown down to just above the eyes, sits wide over the head with the ears poking out below it, ribbed cuff, and a big fluffy orange pompom on top. Same size relative to the head as image 2. Also add a chunky orange knitted scarf around the neck.",["items/all.webp"]),
"scale-wanderer":("wanderer","add a big teal knitted beanie pulled down over the top of the head exactly like the one in image 2: it covers the whole crown down to just above the eyes, sits wide over the head with the ears poking out below it, ribbed cuff, and a big fluffy orange pompom on top. Same size relative to the head as image 2. Also add a chunky orange knitted scarf around the neck.",["items/all.webp"]),
"scale-trailblazer":("trailblazer","add a big teal knitted beanie pulled down over the top of the head exactly like the one in image 2: it covers the whole crown down to just above the eyes, sits wide over the head with the ears poking out below it, ribbed cuff, and a big fluffy orange pompom on top. Same size relative to the head as image 2. It sits on top of the mane. Also add a chunky orange knitted scarf around the neck.",["items/all.webp"]),
}
only=sys.argv[1:]
def run(k):
    st,ch,*ex=J[k];ex=[str(ROOT/x) for x in (ex[0] if ex else [])];out=str(OUT/f"{k}.png")
    if os.path.exists(out) and not only: return k,"skip"
    r=subprocess.run(["python3",GEM,out,BASE+ch,P.format(st),*ex],capture_output=True,text=True,env=dict(os.environ,GM=os.environ.get("GM","gemini-3-pro-image-preview")))
    return k,r.stdout.strip()[-80:]
with cf.ThreadPoolExecutor(10) as ex:
    for k,res in ex.map(run,only or list(J)): print(k,res)
