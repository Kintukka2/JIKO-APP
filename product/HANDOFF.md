# JIKO: Where we are and what's next

*Handoff note so any new session can pick up the work. Read this first, then `product/JIKO_SPEC_v1.md` and `product/BRAND.md`.*

## Done and locked
| Area | Where |
|---|---|
| Market research (≈250 apps, store datasets) | `research/` |
| Product spec v1: loop, Fear Forecast, quests, Jiko, home, season pass, economy, data model | `product/JIKO_SPEC_v1.md` |
| Jiko = Japanese snow monkey; life stages Snowball → Snowdrop → Scamp → Wanderer → Climber → Trailblazer | Spec §6, BRAND §2 |
| Tagline: "Every brave tradition started with one monkey who went first." | BRAND §1 |
| Art style: Finch-style flat 2D, front-on | BRAND §4 |
| Colour: Onsen Dawn v2 + tokens | BRAND §5, `product/tokens/colors.*` |
| Type: Mallow (display) + Beacon (body) + tokens + font files | BRAND §6, `product/tokens/typography.*`, `product/brand/fonts/` |
| Logo: Beanie Jiko icon, mark, Mallow wordmark, lockups, dark and tinted icons | BRAND §7, `product/brand/logo/`, `product/brand/logo-system.html` |

## Image generation
`GEMINI_API_KEY` is set in the "Mobile" environment, but **API image generation needs billing enabled** (the free tier gives image models zero quota). Until billing is on, the owner runs prompts manually in the Gemini app and uploads the results. Old vector sketches are archived in `product/brand/archive/`.

## Next up
1. **Jiko character sheet**, starting from the Beanie Jiko face (`product/brand/logo/reference/gemini-icon-beanie-master.png`, `gemini-logo-sitting.png`). Deliver:
   - the 6 life stages
   - the 7 appearance parts (body colour, eyes, cheeks, markings, mouth, belly, head feature)
   - Item-slot fit tests (outfit, hat, back, held item)
2. Still open in the brand: Spark Gem final illustration, pass screen design, motion, sound and haptics, Season 1 name.
3. Then: tech stack and build.

## Working preferences
- The owner decides through visual boards published as artifacts, with a clear recommendation and measured checks.
- Each locked decision goes into BRAND or the spec plus the decision log, via a pull request.
- No user-testing plans: the owner handles testing. Build first.
