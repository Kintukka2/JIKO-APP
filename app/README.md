# JIKO app

The iOS and Android app, its Supabase backend and the AI quest pipeline. Stack and reasons: spec §17.1 and the board at `product/tech/stack-board.html`.

| Layer | Choice |
|---|---|
| App | Expo SDK 58, React Native, TypeScript, Expo Router (`src/app/`) |
| Motion | Reanimated (Skia added with the season pass in M2) |
| Backend | Supabase: Postgres with row-level security and auth (`supabase/`) |
| Quests | Claude Opus 5.5 through the Anthropic SDK, from an admin script (`scripts/fill-pool.ts`), never from the app |
| Later milestones | RevenueCat, Expo Notifications, Sentry, PostHog |

## Run it

```bash
cd app
npm install
npx expo start          # scan the QR code with Expo Go, or press i / a for a simulator
```

Native modules beyond Expo Go's set need a development build: `npx eas-cli@latest build --profile development`.

## Checks

```bash
npm run typecheck       # tsc
npm run lint            # expo lint
npm test                # seed quests, Daily Spark rules, and the quest pipeline against a scripted stand-in for Claude
npm run tokens          # regenerate src/theme/tokens.ts from product/tokens/
```

## Layout

- `src/app/`: screens. Onboarding, the Daily Spark (`spark.tsx`), and the Home, Season, Quests and Jiko tabs in `(tabs)/`.
- `src/lib/spark.ts` + `src/lib/store.ts`: Spark rules (pure, tested) and the game state, saved on the device with AsyncStorage until the backend exists.
- `src/data/seed-quests.json`: the 100 hand-written seed quests; the app's pool for now and the style anchors for `fill-pool`.
- `src/theme/`: Onsen Dawn colours and the type scale, generated from `product/tokens/`. Fonts are static instances of Mallow and Beacon (`assets/fonts/`, SIL OFL).
- `src/components/`: the UI kit. `jiko.tsx` (Jiko breathing, hopping, or a mystery silhouette), `button.tsx` (chunky buttons with a lip that sinks on press), `tile.tsx` (big answer tiles), `fear-slider.tsx` (the Fear Forecast dial), `hold-button.tsx` (press and hold to finish), `quest-ticket.tsx`, `sheet.tsx` + `spark-sheets.tsx` (the Forecast, rating and celebration popups), `growth.tsx` (Brave Days toward the next stage), `progress.tsx` (week strip), `bubble.tsx`, `confetti.tsx`. Icons are Lucide (`lucide-react-native`).
- `src/lib/feel.ts`: haptics and motion timings shared by every screen.
- `src/lib/quest.ts`: the quest shape and the schema-check layer, shared with the backend.
- `supabase/migrations/`: the M1 slice of the spec §16 data model, row-level security and five seed quests (the full 100 live in `src/data/`), then the `save` snapshot table and its `push_save` function (decision #52). Later milestones add their own tables.
- `src/lib/account.ts` + `src/components/keep-safe.tsx`: linking the anonymous account to Apple (iOS, native) or Google (browser), and bringing a saved Jiko onto a new phone (decision #53). Sign-in returns to `jiko://auth-callback`.
- `src/lib/supabase.ts` + `src/lib/sync.ts` + `src/lib/save.ts`: the Supabase client, anonymous sign-in after onboarding, and backing the device save up (newest copy wins). The project URL and publishable key live in `supabase.ts`; `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` override them.
- `scripts/fill-pool.ts` + `scripts/quest-pipeline.ts`: fill one cell of the quest pool (generate, check, review, store).

## Backend setup

1. The project is `dadxjfrfzncezmehtfoo` (Tokyo), with anonymous sign-ins on and both migrations applied. The file names match the project's migration history, so `npx supabase link --project-ref dadxjfrfzncezmehtfoo` then `npx supabase db push` applies only new ones.
2. Sign-in setup in the Supabase dashboard: Authentication → Sign In / Providers has **Allow manual linking** on, **Google** on (a Google Cloud web OAuth client whose redirect URI is `https://dadxjfrfzncezmehtfoo.supabase.co/auth/v1/callback`) and **Apple** on (Client IDs: `app.jiko`). Authentication → URL Configuration lists `jiko://auth-callback`, `exp://**` and `http://localhost:8081/auth-callback` as redirect URLs. Sign in with Apple needs a development build on an iPhone; Expo Go can't do it.
3. Copy `.env.example` to `.env` and fill in the Supabase URL, the service role key and an Anthropic API key. `.env` is git-ignored.
4. Fill a pool cell: `npm run fill-pool -- --stat connection --bravery 3 --setting city --max-cost free --count 6`.

These keys stay on your machine. The app never calls Claude, and it ships only the publishable key, which row-level security makes safe to share.
