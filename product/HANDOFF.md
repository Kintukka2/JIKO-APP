# JIKO: Where we are and what's next

*Handoff note so any new session can pick up the work. Read this first, then `product/JIKO_SPEC_v1.md` and `product/BRAND.md`.*

## Done and locked
| Area | Where |
|---|---|
| Market research (≈250 apps, store datasets) | `research/` |
| Product spec v1: loop, Fear Forecast, quests, Jiko, home, season pass, economy, data model | `product/JIKO_SPEC_v1.md` |
| Jiko = Japanese snow monkey; 4 life stages Snowdrop → Scamp → Wanderer → Trailblazer; core look = expressions sheet | Spec §6, BRAND §2, `product/brand/character/reference/` |
| Tagline: "Every brave tradition started with one monkey who went first." | BRAND §1 |
| Art style: Finch-style flat 2D, front-on | BRAND §4 |
| Colour: Onsen Dawn v2 + tokens | BRAND §5, `product/tokens/colors.*` |
| Type: Mallow (display) + Beacon (body) + tokens + font files | BRAND §6, `product/tokens/typography.*`, `product/brand/fonts/` |
| Logo: Beanie Jiko icon, mark, Mallow wordmark, lockups, dark and tinted icons | BRAND §7, `product/brand/logo/`, `product/brand/logo-system.html` |
| Season pass screen v2 (signed off): living sunrise sky, single track with Afterglow tiers 61–66, rarity backdrops and gems, CLAIM/UNLOCK footers on the tiles, border beam on claimable tiles, daily **Step forward** button, **Skip ahead** sheet (+5 $2.99 / +10 $4.99), Plus sheet | BRAND §8, spec §8 and decisions #41–43, `product/brand/prototypes/season-pass-v2.html` (source in `prototypes/src/`), reward icons in `product/brand/rewards/` |

## Image generation
`GEMINI_API_KEY` is set in the "Mobile" environment, but **API image generation needs billing enabled** (the free tier gives image models zero quota). Until billing is on, either the owner runs prompts manually in the Gemini app, or (with the owner's approval) Figma's `generate_image` / `generate_vector_illustration` are used. Note: Figma is the owner's work account (WiseTech Global organisation); the exploration file "JIKO Logo Exploration" lives in its drafts. Picked art is converted to vector by auto-tracing (`pip install vtracer`), never by hand-coding SVG. Old vector sketches are archived in `product/brand/archive/`.

## Next up
1. **Jiko character sheet**, starting from the logo master (`product/brand/logo/source/icon-a-original.png`, `lockup-peek-original.png`). Deliver:
   - ~~the 4 life stages as master poses~~ done: `product/brand/character/poses/`
   - the 7 appearance parts (body colour, eyes, cheeks, markings, mouth, belly, head feature)
   - Item-slot fit tests (outfit, hat, back, held item)
2. Still open in the brand: final sound files, Jiko sprite high-res pass, and real per-item reward art for production (the prototype shares 24 icons). Locked: Spark gem, Season 1 "First Light", the pass screen v2 design, pass behaviour, motion and sound specs (BRAND §5.6, §8–10).
3. Then: tech stack and build.

## Working preferences
- The owner decides through visual boards published as artifacts, with a clear recommendation and measured checks.
- Each locked decision goes into BRAND or the spec plus the decision log, via a pull request.
- No user-testing plans: the owner handles testing. Build first.
