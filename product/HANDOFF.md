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

## In progress
**Logo.** Four directions explored in `product/brand/logo-exploration-v1.html`:
- A. Heart crown: the j and i dots become Jiko's heart face
- B. Onsen dawn: Jiko soaking in the onsen at sunrise
- C. First light: the j-dot becomes a rising sun
- **D. Jiko is the o (recommended):** the o becomes Jiko's face; single-colour face in the wordmark, full-colour face in the app icon

**Awaiting the owner's pick.** The final logo should be human-drawn vector art, with AI images used only for exploration (purely AI-generated art is weak for copyright and trademark).

## Next up
1. Lock the logo direction, then save SVG wordmark and icon files (light, dark, tinted) in `product/brand/logo/`.
2. **Jiko character design** using Gemini image generation (`GEMINI_API_KEY` is set in the "Mobile" environment). Deliver:
   - the 6 life stages
   - the 7 appearance parts (body colour, eyes, cheeks, markings, mouth, belly, head feature)
   - Item-slot fit tests (outfit, hat, back, held item)
   Then redraw the logo's o-face to match.
3. Still open in the brand: Spark Gem final illustration, pass screen design, motion, sound and haptics, Season 1 name.
4. Then: tech stack and build.

## Working preferences
- The owner decides through visual boards published as artifacts, with a clear recommendation and measured checks.
- Each locked decision goes into BRAND or the spec plus the decision log, via a pull request.
- No user-testing plans: the owner handles testing. Build first.
