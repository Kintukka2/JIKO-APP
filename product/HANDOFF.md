# JIKO: Where we are and what's next

*Handoff note so any new session can pick up the work. Read this first, then `product/JIKO_SPEC_v1.md` and `product/BRAND.md`.*

## Done and locked
| Area | Where |
|---|---|
| Market research (≈250 apps, store datasets) | `research/` |
| Product spec v1: loop, Fear Forecast, quests, Jiko, home, season pass, economy, data model | `product/JIKO_SPEC_v1.md` |
| Jiko = Japanese snow monkey; 4 life stages Snowdrop → Scamp → Wanderer → Trailblazer; core look = expressions sheet | Spec §6, BRAND §2, `product/brand/character/reference/` |
| Character sheet v2: 4 life-stage masters redrawn in the expressions-sheet style and locked (Snowdrop 18, Scamp 5, Wanderer 24, Trailblazer 14), cut-out poses, 6 fur colours, 24 appearance options across 6 parts (all ship at launch), 12 item-slot fit tests, Back slot examples (wings, cape, backpack: back items peek from behind) + scale test | BRAND §2, `product/brand/character/character-sheet-v2.html` (source in `character/src/`), masters in `character/reference/masters-v2/`, old poses in `character/archive/poses-v1/` |
| Tagline: "Every brave tradition started with one monkey who went first." | BRAND §1 |
| Art style: Finch-style flat 2D, front-on | BRAND §4 |
| Colour: Onsen Dawn v2 + tokens | BRAND §5, `product/tokens/colors.*` |
| Type: Mallow (display) + Beacon (body) + tokens + font files | BRAND §6, `product/tokens/typography.*`, `product/brand/fonts/` |
| Logo: Beanie Jiko icon, mark, Mallow wordmark, lockups, dark and tinted icons | BRAND §7, `product/brand/logo/`, `product/brand/logo-system.html` |
| Season pass screen v2 (signed off): living sunrise sky, single track with Afterglow tiers 61–66, rarity backdrops and gems, CLAIM/UNLOCK footers on the tiles, border beam on claimable tiles, daily **Step forward** button (tapping Jiko's face marker on the rail does the same; it pulses while a step is waiting), **Skip ahead** sheet (+5 $2.99 / +10 $4.99), Plus sheet. Jiko is the v2 Wanderer pose, and his face badges use a centred head crop. His speech bubble sits above his head with a tail, follows the selected tile, shows one line at a time and fades after a few seconds; tapping Jiko makes him hop and talk | BRAND §8, spec §8 and decisions #41–43, `product/brand/prototypes/season-pass-v2.html` (source in `prototypes/src/`), reward icons in `product/brand/rewards/` |
| Tech stack (decision #45) and M0 app skeleton: Expo SDK 58 + React Native + TypeScript, Supabase (the M1 slice of the spec §16 schema with row-level security, tested on Postgres 16), Claude Opus 5.5 quest pipeline (generate, zod check, reviewer pass) as an admin script (`npm run fill-pool`), Onsen Dawn theme generated from the tokens, Mallow and Beacon as static fonts, Home / Season / Quests / Jiko tabs with breathing, tap-to-hop Jiko | Spec §17.1, `product/tech/stack-board.html` (source in `product/tech/src/`), `app/` (see `app/README.md`) |
| M1, first Spark: onboarding (sleeping Snowdrop pose, pick up to two stats, setting, budget, name your Jiko), the Daily Spark (bravery 1 on day one, then 1–3, fits setting and budget, leans on the chosen stats, one swap a day) with the Fear Forecast, the after-rating, a one-line reflection and Jiko's reply, Brave Days driving the life stage, 100 hand-written seed quests (20 per stat, two at each bravery 1–10). Game state lives on the device until the Supabase project exists | Spec §4.2, §5.1, §6, §13, `app/src/app/onboarding.tsx`, `app/src/app/spark.tsx`, `app/src/lib/spark.ts`, `app/src/data/seed-quests.json`, sleeping pose in `product/brand/character/poses/png/jiko-snowdrop-sleep*.png` |
| App UI overhaul: chunky lip buttons and answer tiles (no default pills), Fear Forecast slider with haptic notches, hold-to-finish, Guess → Do it → Feel it stepper, confetti and +1 Brave Day celebration with the forecast-vs-reality bars, quest tickets, hut scene with Brave Days ring and week strip, mystery-silhouette life stages, Season 1 preview track (reached = check, next = highlighted, locked = padlock; nothing is faded), Lucide icons, haptics, reduced-motion respected | `app/src/components/`, `app/src/lib/feel.ts`, reward art copied to `app/assets/rewards/` |
| Spark flow v2: a new Spark lands on Home as a notification-style banner; tap opens a swipe deck (right = I'm in, left = pass, one pass a day; buttons too). Accepting opens the Fear Forecast popup (slide or skip), then the Spark waits on Home with the hold-to-finish button. Finishing opens the "How scary was it, really?" popup, then a celebration popup. Brave Days card is now a growth path (current stage → a pip per day → mystery next stage) with the week strip. Brave journal entries are one line and expand on tap. Real push notifications land with Expo Notifications later and open the same deck | `app/src/app/spark.tsx`, `app/src/components/spark-sheets.tsx`, `app/src/components/growth.tsx` |

## Image generation
`GEMINI_API_KEY` is set in the "Mobile" environment and **billing is on**, so API image generation works. Helper: `product/brand/character/src/gem.py OUT PROMPT REF...` (model via `GM`; `gemini-3-pro-image-preview` for new art and faithful edits, `gemini-2.5-flash-image` drifts on small edits). Running more than ~8 jobs at once hits rate limits: rerun failures one at a time. Never print the key. Picked art is converted to vector by auto-tracing (`pip install vtracer`), never by hand-coding SVG. Old vector sketches are archived in `product/brand/archive/`.

## Next up
1. Still open in the brand: final sound files, Jiko sprite high-res pass (an illustrator redraws the v2 masters), and real per-item reward art for production (the prototype shares 24 icons). Locked: Spark gem, Season 1 "First Light", the pass screen v2 design, pass behaviour, motion and sound specs (BRAND §5.6, §8–10).
2. Build M2: port the season pass prototype to the app (Skia sky, track, Step forward wired to Brave Days). Then M3 (weekly quests, Monthly Trial, AI pool) to M5 (store ready), per spec §17.1.
3. Left from M1 until the backend exists: anonymous sign-in and syncing the on-device state to Supabase. Needs from the owner: a Supabase project and an Anthropic API key (both go in `app/.env` for the pool-fill script; see `app/README.md`).

## Working preferences
- The owner decides through visual boards published as artifacts, with a clear recommendation and measured checks.
- Each locked decision goes into BRAND or the spec plus the decision log, via a pull request.
- No user-testing plans: the owner handles testing. Build first.
