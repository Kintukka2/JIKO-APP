# JIKO: Brand

*Working document. Locked items are marked ✅; open items are marked 🔲.*
*Product context: `product/JIKO_SPEC_v1.md`.*

---

## 1. Brand core ✅

**Name:** JIKO, from 自己 (*jiko*), Japanese for "self". Jiko is your braver self, growing.

**Tagline:** *Every brave tradition started with one monkey who went first.*

It's about monkeys and quietly about the user: *you can be the one who goes first.*

**Origin story.** Japan's snow monkeys are famous for two acts of curiosity and courage:
- **The hot springs.** In the early 1960s at Jigokudani, a young female was seen getting into a hot spring. The rest of the troop followed, and bathing became their culture. ([Lonely Planet](https://www.lonelyplanet.com/articles/japanese-snow-monkeys-hot-baths), [Primates, 2018](https://rd.springer.com/article/10.1007/s10329-018-0661-z/fulltext.html))
- **Imo's sweet potatoes.** In 1954 on Koshima island, a young macaque named Imo began washing sandy sweet potatoes in water. Others copied her, and it spread through the troop. ([Atlas Obscura](https://www.atlasobscura.com/articles/2932))

In both cases, one monkey stepped out of her comfort zone, tried something new, and changed life for everyone around her. That is the whole idea behind JIKO.

*Copy note: sources give the first onsen bathing as winter 1962 or January 1963. In public copy, say "the early 1960s".*

---

## 2. Jiko, the character ✅

**Species:** Japanese snow monkey (macaque).

**Personality:** warm, curious and a little nervous. Jiko is brave because it's scared, not because it isn't. It celebrates small wins, notices little things and never judges. (Voice rules: spec §5.1.)

### Core look ✅
**The expressions sheet is Jiko's master reference** (`product/brand/character/reference/expressions.png`). Every new piece of Jiko art is checked against it:
- **Fur:** soft, flat warm grey-brown with a few gentle rounded tufts on the crown and cheeks (not shaggy, not textured).
- **Face:** heart-shaped rose-pink face, big glossy dark-brown eyes with two white highlights, two tiny nose dots, soft pink blush ovals.
- **Mouth:** the **curved smile** (never the "ω" cat-mouth); it changes shape only to show emotion.
- **Ears:** small, round, pink-lined.
- **Effects:** the expression marks on the sheet (yellow sparkles, blue sweat drop, blue "zzz") are the standard set.

### Fur colours ✅
| Colour | Availability |
|---|---|
| Classic (warm grey-brown) | Default |
| Snow, Honey, Frost | At launch |
| Charcoal, Cocoa | Later unlocks |

### Design principles
1. **Front-on, always.** Every pose, outfit and part must read from the front.
2. **Round and soft.** A chubby, rounded body, oversized head and stubby limbs. Cute first, realistic second.
3. **The heart-shaped red face** is the signature feature, recognisable at every stage and size, down to an app icon.
4. **Huge, expressive eyes.** Most of the emotion is carried by the eyes and cheeks.
5. **Real hands.** They are a selling point: Jiko can hold items, wave and high-five.
6. **One silhouette family.** Each life stage is clearly the same character, getting bigger and fluffier.
7. **Built for dressing up.** The body proportions must support all 12 Item slots without redrawing the base for each item.
8. **Back items peek from behind.** Capes, wings and backpacks sit behind the body and peek out past the shoulders and sides. They are subtle from the front but always visibly there, and never cover Jiko.

### Life stages

| Stage | Brave Days | Look |
|---|---|---|
| **Snowdrop** (baby) | 0 | Newborn: tiny, mostly head and eyes, sitting low |
| **Scamp** (child) | 7 | Chubby and playful, fluffier fur, waving |
| **Wanderer** (adolescent) | 30 | Longer limbs, on all fours, curious posture |
| **Trailblazer** (adult) | 66 | Fully grown, with the full snowy-white mane (head feature unlocks) |

**Master poses (in-app sprites), v2, locked:** `product/brand/character/poses/`. The four stages were redrawn in the expressions-sheet style (same face, flat fur, mitten paws with pink toe-bean pads) and picked by the owner over seven rounds. Sources: `reference/masters-v2/<stage>.png` (cream background).
- **Snowdrop:** big head, sitting low with both paws on the ground; large eyes with a thin white rim.
- **Scamp:** sitting and waving one paw.
- **Wanderer:** sturdier, bigger belly, on all fours with one paw raised; a lighter tan ruff that previews Trailblazer's mane.
- **Trailblazer:** broad and sitting, with the full snowy-white mane, the same heart-shaped face and one pink paw pad showing.
- `png/jiko-<stage>.png`: tight cut-out on transparency; `png/jiko-<stage>-1024.png` / `-512.png`: square canvases, bottom-aligned (`src/cutout.py`).
- In the app, scale each to its true height relative to Trailblazer: **Snowdrop 38%, Scamp 55%, Wanderer 70%, Trailblazer 100%**.
- Raster, not vector. For crisp high-resolution versions, an illustrator redraws them using these as the exact reference. The v1 poses are archived in `archive/poses-v1/`.

**Character sheet v2:** `product/brand/character/character-sheet-v2.html` shows every fur colour (`appearance/body-colour/`), the six appearance parts with four options each, **all shipping at launch** (`appearance/<part>/`) the 12 item-slot fit tests, three Back slot examples (wings, cape, backpack) and a scale test (`items/`), all built from the v2 masters.

Earlier reference art: `product/brand/character/reference/life-stages.png` (the 4 stages are Snowdrop, Scamp, Wanderer and Trailblazer from that sheet; ignore Snowball and Climber, which were cut).

### Onboarding moment
A tiny Snowdrop Jiko is curled up asleep in the snow, breathing gently: "Someone's sleeping here…" When the user names Jiko, Jiko blinks awake, stretches and gives a little wave.

---

## 3. World ✅

- **Home:** a cosy mountain hut (Finch-style fixed slots).
- **Onsen Garden:** the hut's own outdoor hot spring, unlocked at Body Lv 5. Jiko soaks there after brave days. It has its own slots and seasonal skins (cherry blossom, autumn maple, winter snow…).
- **Wider world flavour:** snowy mountains, cedar forests, stone lanterns, steam and persimmon trees. Wanderings take Jiko through this world.

---

## 4. Art style ✅

- **Finch-style flat 2D vector**, front-on character, with simple shapes and clean silhouettes.
- **Soft shading:** at most one shadow tone and one highlight per shape.
- **Optional subtle grain or texture** on large surfaces (walls, sky) to set us apart from Finch.
- **Season key art and Wrapped cards** may use richer, more illustrative treatments (the TFT model: a simple in-game style, splashy season art).

---

## 5. Colour: Onsen Dawn v2 ✅

*Fresh snow, persimmon lamps, onsen steam. Cosy and hopeful, with a little sunrise in every screen.*
Reviewed board: `product/brand/palette-board-v2.html`. Tokens: `product/tokens/colors.json` and `product/tokens/colors.css`.

### 5.1 Core UI

| Token | Light | Dark (onsen night) | Use |
|---|---|---|---|
| `bg` | `#fffcf8` Snow | `#13242a` Onsen night | App background |
| `surface` | `#ffffff` | `#1e343b` | Cards, sheets |
| `line` | `#ede4dc` | `#2c474f` | Borders, dividers, empty tracks |
| `ink` | `#2a1e1a` | `#f4ede6` | Primary text |
| `muted` | `#6b5a52` | `#afc0c0` | Secondary text |
| `primary` | `#f2803c` Persimmon | `#f58a4a` | Main buttons, pass progress, key actions |
| `on-primary` | `#2a1e1a` | `#1c1410` | Text on primary. **Never white**: white fails AA on persimmon. |
| `secondary` | `#2ba8a0` Onsen teal | `#3cc0b6` | Secondary actions, tags, calm highlights |
| `on-secondary` | `#0d2624` | `#0b2321` | Text on secondary |

### 5.2 Jiko and the hut

| Token | Light | Dark | Use |
|---|---|---|---|
| `jiko-face` | `#ee7c8e` Jiko rose | `#ee7c8e` | Jiko's face, hands and inner ears. **Reserved for Jiko**: never used in UI |
| `jiko-fur` | `#9c897c` | `#a8968a` | Default body colour |
| `jiko-fur-edge` | `#6f5f55` | `#7a695e` | Fur edge, feet, arms |
| `jiko-belly` | `#efe6dd` | `#e3d9cf` | Belly |
| `hut-wall` | `#fbe9da` | `#1c3a40` | Default wallpaper |
| `hut-floor` | `#c98f62` Cedar | `#4a3830` | Default floor |
| `hut-rug` | `#f7eee4` | `#2a4a50` | Rug under Jiko (keeps the silhouette readable) |
| `window-sky` | `#cbede8` | `#2e5866` | Default window view |

### 5.3 Stats

| Stat | Colour | Label text |
|---|---|---|
| Courage | `#f2803c` | dark |
| Curiosity | `#f2b33d` | dark |
| Connection | `#9c8ce0` | dark |
| Body | `#2ba8a0` | dark |
| Mind | `#5868c4` | white |

### 5.4 Status
| Token | Colour | Note |
|---|---|---|
| `success` | `#2f9e6b` | |
| `heads-up` | `#e8a12e` | Gentle warnings. JIKO never punishes, so this is rare. |
| `error` | `#c63340` | System errors only, **never** used for a missed day or a skipped quest |

### 5.5 Fear Forecast scale
1–3 `#2ba8a0` teal (calm) → 4–6 `#f2b33d` gold → 7–10 `#f2803c` persimmon (spicy). **Never red**: fear is not an error.

### 5.6 Spark Gem
Lantern gold `#ffd36b` → onsen teal `#2fb5a8`, with a white four-point glint. It must stay visually distinct from the persimmon buttons, so gems never look tappable.

**Illustration ✅ Spark** (`product/brand/gem/gem-spark-512.png`): a plump flame-shaped gem with a gold core, teal glow and a white glint. A little flame of courage, tied to the Daily Spark. Transparent 512px PNG, readable down to 20px.
The runner-up **Hex** (`gem-hex-512.png`) is kept for reference only.
Concept sheet with all four first ideas: `source/gem-concepts.png`.

### 5.7 Rules
1. Persimmon leads: about 60% of colour moments are snow and ink, 30% persimmon, 10% teal, gold and stat colours.
2. Jiko rose belongs only to Jiko.
3. Button labels on persimmon, teal and gold are always dark ink.
4. Dark mode is "the hut after dark". Never pure black; always onsen night.
5. Stat colours appear only on stat-related UI (tags, insights, Wrapped).

### 5.8 Measured checks (WCAG 2.1, CIELAB ΔE76)
| Check | Result |
|---|---|
| Text on background, light / dark | 15.8 : 1 / 13.8 : 1 |
| Muted text, light / dark | 6.4 : 1 / 8.5 : 1 |
| Button label on primary, light / dark | 6.1 : 1 / 7.4 : 1 |
| Worst stat chip label | 5.0 : 1 |
| Jiko silhouette vs room, light / dark | 2.8 : 1 / 3.4 : 1 |
| Jiko's face vs primary | ΔE 44.7 |
| Jiko's face vs error red | ΔE 29.4 |
| Spark Gem vs primary | ΔE 41.0 |

---

## 6. Typography: Mallow + Beacon ✅

*Mallow carries the personality: wordmark, headings and numbers. Beacon carries the reading: body text, labels and anything people must read accurately.*
Comparison board: `product/brand/type-board-mallow-pebble.html`. Fonts: `product/brand/fonts/`. Tokens: `product/tokens/typography.json` and `product/tokens/typography.css`.

### 6.1 Families

| Role | Family | Why |
|---|---|---|
| Display | **Mallow** (rounded) | Round ends, perfect circles and a single-storey "a" echo Jiko's round body; "friendly and generous without being cute". Equal-width digits, so counters never jitter. |
| Body | **Beacon** (legible sans) | Generous spacing, serifed capital I and tailed lowercase l, so "Il1" and "O0" never get confused. Large x-height (0.78 of cap height) for small UI text. |

Both: variable font, weights 100–900, from fontzz (fontzz.vercel.app), SIL Open Font License 1.1 (free to embed in a commercial app; licence in `product/brand/fonts/OFL.txt`).

### 6.2 Type scale (mobile)

| Token | Family | Size / line height | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `wrapped` | Mallow | 56 / 1.0 | 800 | -0.02em | Wrapped hero numbers, level-up moments |
| `display` | Mallow | 34 / 1.1 | 800 | -0.02em | Celebration headlines ("Quest complete!") |
| `title` | Mallow | 26 / 1.15 | 800 | -0.01em | Screen titles, quest titles on detail |
| `heading` | Mallow | 20 / 1.25 | 800 | 0 | Card titles, section headings |
| `number` | Mallow | inherits | 700–800 | 0 | Gems, tiers, levels, fear scores |
| `body` | Beacon | 16 / 1.5 | 400 | 0 | Quest descriptions, reflections, Jiko's speech |
| `small` | Beacon | 14 / 1.45 | 400 | 0 | Meta lines, helper text |
| `label` | Beacon | 14 / 1.3 | 700 | 0 | Buttons (Mallow 800 allowed on primary CTAs), chips |
| `caption` | Beacon | 13 / 1.4 | 400 | 0 | Smallest text. **Nothing below 13px.** |

### 6.3 Rules
1. Mallow never goes below 20px except for numbers and primary buttons.
2. Anything people must read exactly (ally codes, names, settings, legal) is Beacon.
3. Sentence case everywhere; no all-caps labels.
4. Respect the user's OS text-size setting (Dynamic Type / font scale); layouts must reflow up to 200%.
5. Symbols (✓ ★ ♥ ◆) come from the icon set: neither font includes them.

### 6.4 Known limitations
- **Coverage:** 297 glyphs each, covering English and Western European languages (é, ü, ñ, ß, €, curly quotes). No Cyrillic, Greek or Vietnamese; partial Central European. Revisit before localising.
- **No italics** and no OpenType extras beyond kerning. Use weight, not italics, for emphasis.
- **New project:** the fonts are recent and appear to share one generated template. If quality issues appear on device, the OFL lets us fix and extend them (no Reserved Font Name), or swap families via the tokens.
- **Japanese:** 自己 is not part of the wordmark or UI. Where the origin story shows it, the system font renders it.

---

## 7. Logo: Beanie Jiko ✅

Review board: `product/brand/logo-system.html`. Files: `product/brand/logo/`.

### 7.1 The mark
Concept **A, the flat beanie face**: a baby snow monkey with a heart-shaped rose face, big glossy eyes, blush and a small smile, fluffy grey-brown fur, wearing a knitted **teal beanie** with a **persimmon pom-pom**.
- **Process:** generated with GPT Image (via Figma), chosen from about 10 concepts, then converted to vector by **auto-tracing the artwork itself** (VTracer). Nothing was redrawn by hand, so the vector matches the art.
- **Why the beanie:** a teal-and-orange silhouette that stays recognisable at 20px, a hint of snow and cosiness, brand colours, and Jiko's signature item for the Hat slot.
- **Character reference:** this face is the master reference for Jiko's character sheet.

### 7.2 Lockup
The flat **"peeking over the wordmark"** lockup: the same Jiko resting its paws on the lowercase "jiko", which tells "the one who goes first" in one look. The lettering is part of the illustration (chunky and rounded, close to Mallow). App UI type stays Mallow and Beacon.

### 7.3 Files
| File | Use |
|---|---|
| `jiko-icon-light.svg` | App icon (iOS and Android), store listing |
| `jiko-icon-dark.svg` | iOS dark-appearance icon (onsen night background) |
| `jiko-icon-tinted.svg` | iOS tinted-appearance icon (grayscale art on black; the system tints it) |
| `jiko-mark.svg` | The mark with a transparent background: stickers, avatars, notifications, splash |
| `jiko-lockup-on-white.svg` / `-on-cream.svg` / `-on-night.svg` | Logo lockup on solid backgrounds |
| `png/` | 1024 icons (light, dark, tinted) plus 180, 120 and 32px; 512 mark; 1200 lockups |
| `source/` | The original GPT Image artwork and the cleaned masters used for tracing |

### 7.4 Rules
1. Use the files; never redraw, stretch or recolour the art.
2. Clear space: at least the pom-pom's width on every side.
3. Minimum sizes: icon 20px; lockup 120px wide.
4. On photos or busy backgrounds, use the icon tile or the lockup on a solid background.
5. **Before filing a trademark:** have an illustrator do a light hand-finish pass on the master (strengthens ownership of AI-originated art), and get an attorney's clearance (Disney holds JIKO for coffee in Class 30).

### 7.5 History
A hand-coded vector redraw was rejected (`product/brand/archive/logo-v1-rejected-redraw/`). Earlier Gemini explorations are in `product/brand/archive/gemini-references/`.

---

## 8. Season pass screen 🟡

**Status:** v2 high-fidelity design, **signed off**. Behaviour, motion and sound carry over from the v1 proof of concept (now superseded). **In the app the track is a vertical path, not a horizontal row** (decision #48); see *Track (app)* below. The prototype still shows the horizontal row. **Also in the app (decision #49):** there is no reward line and no progress bar; the sky scene and the Step forward / Skip card stay pinned while the path scrolls beneath them, and the path opens at today's tier.

Working prototype: `product/brand/prototypes/season-pass-v2.html` (built by `prototypes/src/build_season_pass_v2.py` from the template next to it). Reward art: `product/brand/rewards/` (24 illustrated items, GPT Image via Figma, cut out with rembg).

**Concept: the season is a sunrise.** The sky behind Jiko goes from onsen night at tier 0, through dawn rose around tier 30, to full morning at tier 60. Tiers 61–66 are the **Afterglow**: a pink-gold dusk sky.

**Layout, top to bottom:**
- **Scene:** a living sky with stars, a rising sun, three parallax mountain layers (they move as the track scrolls) and onsen steam. The header sits over it: back button, "Season 1 / First Light", days left, gem pill.
- **Showcase** (TFT): Jiko on the left with a speech bubble; the selected reward on the right, large, bobbing, with a rarity halo (spinning rays for Epic and Legendary). The reward tilts with the pointer.
- **Reward line (prototype only; removed in the app, decision #49):** just the item name (Mallow 24) followed by a faceted rarity gem in the rarity colour: sage for Common, teal for Rare, rose for Epic, gold for Legendary, lilac for Afterglow. The gem pops when the rarity changes. There's no rarity word, type label or status text: the art says what the item is, and the tile shows its state.
- **Season progress card** (dark onsen card, dusk purple in the Afterglow). No icon and no title. The prototype has two rows; the app keeps only the buttons (decision #49), because the path shows progress:
  1. A gold bar labelled "20 / 60" (the Afterglow counts "2 / 6"). Prototype only.
  2. Two buttons, split about 2/3 to 1/3:
     - **Step forward:** persimmon, with a paw icon on an ink tile, a shine sweep, and a small hop every few seconds. Tapping it moves Jiko one tier along the track. Once today's step is taken, this slot becomes a dashed "✓ Next step in 13h 53m" slot of the same size, so nothing jumps.
     - **Skip:** gold, with a fast-forward icon. It opens the Skip ahead sheet, and is hidden from tier 60 onwards, when Step forward takes the full row.
- **Skip ahead sheet** (same bottom sheet as Plus, tailored to skipping):
  - Title "Skip ahead", with the line "Jiko knows a shortcut up the mountain".
  - A route line from the current tier to the target tier: a marching dashed trail with Jiko hiking along it.
  - An overlapping square stack of the rewards that skip would reach.
  - Two options with the border beam on the selected one: **+5 steps** (Shortcut, $2.99) and **+10 steps** (Summit dash, $4.99, *Best value*).
  - The golden-hour button "Skip 5 steps for $2.99".
  - On purchase, Jiko runs ahead, the tiles passed ripple, and a confetti burst plays on the showcase. The skip doesn't use up today's step.
- **Track (app, decision #48):** a vertical path of reward rows under the progress card, with the dock (Claim all or Plus) between them. On the left is a rail with numbered tier nodes: persimmon once reached, a tick once claimed, and Jiko's face on the current tier (tap it to step). Each row shows the art on its rarity backdrop, the item name, then "FREE" or "PLUS" and the rarity word. On the right: a persimmon **Claim** pill, a gold outline **🔒 Plus** pill for reached Plus rewards, a teal tick once claimed, **NEXT** on tomorrow's tier (persimmon outline), or a small lock for later tiers. Milestones get a gold outline; the selected row gets an ink outline. Afterglow rows follow an "Afterglow" heading. Tapping a row selects it for the showcase, claims it, or opens the Plus sheet, as tiles do.
- **Free is the mountains, Plus is up in the stars (app, decision #50):**
  - **Plus theme:** indigo night (#2b2c72 to #151840) with a scatter of small stars and a gold edge (#f6c445). The First Light Plus card uses it (gold star medal or the earned-reward stack, gold title, lilac subline, gold **Unlock** button), and so does every Plus reward row, with white names.
  - **Free rows:** the surface card with a soft sand mountain ridge along the bottom (slate in dark mode).
  - No FREE or PLUS words on rows: the theme says it. Each row shows the name and the rarity word in its rarity colour.
  - **Buttons on rows** are squared game buttons with a darker lip under them (radius 12), not oval pills: persimmon **Claim**. Claim all uses the same lip.
  - **Locks** everywhere are the sticker lock from the showcase: full size on reached Plus rewards (tap opens the Plus sheet), smaller and softer on later Plus tiers. Free rewards not yet reached have an empty corner. Claimed rewards get a teal rounded-square tick with a lip.
  - **Shrinking sky:** as the path scrolls up, the sky shrinks by 130px and Jiko and the showcase scale down to 56% from the bottom; the bubble fades. It grows back when you scroll back to where the path opened.
- **Tab bar (app, decision #51):** one custom bar on iOS, Android and web, replacing the system tab bar.
  - Full width along the bottom of the screen, filling the home-indicator area: the surface colour with a 1.5px line on top and a soft upward shadow. The tabs sit in a row up to 560px wide.
  - Four icon-only tabs, no labels (each keeps its name for screen readers): Home, Season and Quests icons at 30px, and Jiko's face at 40px at its current life stage (with a persimmon ring when selected). No highlight behind the active tab: the selected icon turns persimmon, lifts 7px and grows 20% with a springy overshoot, and a small persimmon dot (6px, always the same size) fades in under it. Both go back when you leave it. Tabs shrink to 90% while pressed and tick on change.
  - The **Spark Gem balance** stays top right of the Season header, as a white squared chip (radius 14) with a lip. The number rolls up when it changes.
  - Every tab screen leaves room at the bottom so its last item scrolls clear of the bar.
- **Track (prototype)** (Brawl Stars, Duolingo): one horizontal row of tiles above a progress rail with tier numbers. Jiko's face marks the current tier; when it scrolls off screen, a round Jiko-face button appears at the edge to jump back. Milestones (15, 30, 45, 60) get wider tiles.
- **Afterglow tiles 61–66** continue the same track after a dashed "Afterglow" divider: dusk-sky tiles with gem amounts 20/30/40/60/80/120, free for everyone. There is no separate bonus row.
- **Dock:** "Claim all N" (with a stack of the waiting rewards) when 2+ are waiting. Otherwise the dark Plus card counting the Plus rewards you've *already earned* (Clash Royale), which opens a bottom sheet (Season Pass $4.99 or JIKO Plus $24.99/yr).
- **Reward stack** (AvatarCircles pattern, squared): overlapping rounded-square frames, each on its rarity backdrop, best rarity first, separated by a ring in the surface colour. The dock shows 3; the Plus sheet shows 6 plus a "+N" square. They pop in one after another when the sheet opens.
- **Plus active:** the dock becomes a "First Light Plus" panel styled like the Unlock button: the same golden-hour border and glow, a gold star tile, and "All 60 rewards are yours as you climb" ("The whole track is yours" from tier 60).
- **Plus sheet effects:** the selected plan has a border beam (a gold-persimmon-rose light and a teal light travelling round the edge). The Unlock button is dark with a moving golden-hour border (gold, persimmon, rose, teal), a soft glow underneath and a light sweep across it.

**Tiles (Finch shop style): rarity is the backdrop, not a label.**

| Rarity | Backdrop |
|---|---|
| Common | Warm sand with a fine dot grid |
| Rare | Onsen teal with light dots |
| Epic | Jiko rose with small sparkles |
| Legendary | Gold sunburst |
| Afterglow bonus | Dusk gradient with stars |

| State | Look |
|---|---|
| Claimable | The tile grows a persimmon **CLAIM** footer: a 30px strip painted as the tile's own bottom background layer (so it can never clip or fringe against the rarity backdrop). The footer runs to the tile's bottom edge, and the 3D lip under the tile takes the footer's dark shade, so no rarity colour shows below it. A Border Beam runs around the whole card: two orange comets (persimmon to a white-gold head) on one rotating conic angle, half a turn apart, 4.5s per lap, with no start or end point, so the loop never cuts. A soft persimmon glow sits under the tile. Tapping the tile claims it |
| Claimed | Full colour, no badge on the tile. The tier number on the track turns into a teal tick |
| Plus, locked (reached) | Lightly faded (lighter than not reached), with a gold **UNLOCK** footer that runs to the bottom edge and stays at full strength. The lock in the top-right corner is the only lock. Tapping the tile opens the Plus sheet |
| Not reached | Most faded: snow wash, desaturated, art shrunk slightly; lock badge if Plus |
| Selected | Lifted, with an ink outline |

Top-right corner rule: a lock means locked; an empty corner means it's yours. The lock is a sticker-style glyph (ink body, gold keyhole, white outline), with no disc behind it. The showcase uses the same lock, larger.

Jiko's speech bubble follows the selected tile: claimed items get their item line ("It'll look perfect in the hut."), CLAIM tiles "Ooh, that one's ready for us!", UNLOCK tiles "Plus would open that one up.", future tiles how many check-ins away they are.

**Speech bubble:** a cream bubble anchored just above Jiko's head with a tail pointing down at him; it grows out of the tail when Jiko speaks. One line at a time: a new line replaces the old one (rapid taps never stack or flicker), and repeating the same line gives the bubble a small nudge instead. It rests (fades out) after about 4–6 seconds so the scene stays clean. Tap the bubble to dismiss it; tap Jiko (or focus him and press Enter) and he hops and says a friendly line. The bubble is a polite live region, so screen readers announce what Jiko says.

**Jiko on the rail:** tapping Jiko's face marker on the reward track does the same as **Step forward**. While a step is waiting, a persimmon ring pulses out from the marker so it reads as tappable. Once today's step is taken, tapping it makes Jiko shake his head and say when the next step opens.

Gem amounts are stroked game numerals (white with an ink outline), on the tile and in the showcase ("×75"), never in a pill.

**Feedback moments:**
- **Claim item:** the tile pops, a sparkle burst plays, then a full-screen reveal (spinning rays, item springs in, rarity, name, "Lovely!").
- **Claim gems:** gems arc to the balance pill, "+N" floats up, the pill bumps and counts up.
- **Claim all:** a reveal grid of what was claimed. All gems merge into one tile with the total; the grid shows at most 12 tiles (the last becomes "+N"), so the button always stays on screen.
- **Plus purchase:** reached Plus tiles lift and unlock left to right, with gold sparkles.
- **Check in:** the rail fills, Jiko's marker springs to the next tier, the sky brightens and the sun rises.

## 9. Motion ✅

**Soft, springy, never punishing.** Nothing shakes, flashes red or snaps back for a missed day or a skip.

| Token | Duration | Easing | Use |
|---|---|---|---|
| `tap` | 120 ms | ease-out | Press feedback (scale 0.96) |
| `standard` | 220 ms | cubic-bezier(.2,.8,.2,1) | Cards, sheets, tile states |
| `exit` | 160 ms | ease-in | Anything leaving; always faster than its entrance |
| `bounce` | 450–500 ms | cubic-bezier(.34,1.56,.64,1) | Claim pop, tier-up, Jiko reactions |
| `celebrate` | 700–900 ms | staggered springs, 40 ms apart | Plus cascade, season finale, life-stage up |

**Key moments and haptics**

| Moment | Motion | Haptic |
|---|---|---|
| Check in | Bar fills, tier counts up, reached tile breathes gold | Light |
| Claim | Tile pops, gems arc to the balance, balance counts up | Success |
| Plus upgrade | Locked tiles lift and un-grey left to right | Medium, then light per tile (capped) |
| Quest complete | Jiko cheers and hops, sparkle confetti | Success |
| Fear Forecast reveal | Forecast and actual bars slide in, gap glows teal | Light |
| Life-stage up | White bloom, squash-and-stretch sprite swap, title card | Heavy, once |
| Missed day or skip | None: Jiko just greets you | None |

**Reduced motion:** when the system setting is on, pops, cascades and flying gems become cross-fades, and looping glows stop.

## 10. Sound ✅

**Palette: "onsen bells".**
- **Instruments and tuning:** soft kalimba, small bells and wind chimes, all in a major pentatonic scale, so any two sounds harmonise.
- **Volume:** quiet by default.
- **Controls:** the app honours the phone's silent switch, and one toggle in Settings turns sound off.
- **Never** plays a sound for failure, skips or missed days.

| Sound | Character | Length |
|---|---|---|
| Tap | Tiny wooden tick | 40 ms |
| Check in | Single soft bell | 250 ms |
| Claim | Three-note rising kalimba | 450 ms |
| Gems land | Light sparkle ticks | 300 ms |
| Plus unlock | Rising wind-chime run | 900 ms |
| Quest complete / tier 60 | Warm chord with a shimmer tail | 1.2 s |

The prototype synthesises these in the browser as placeholders. Final sounds should be recorded or licensed in the same palette and mastered quiet.

---

## 11. Open decisions 🔲

| # | Decision | Notes / seeds |
|---|---|---|
| 3 | **Final sound files** | Record or license kalimba, bell and chime sounds to match §10 |
| 5 | **Jiko sprites: high-res pass** | Poses locked (cut from the original sheet); a later illustrator or upscale pass for crisp large sizes |
