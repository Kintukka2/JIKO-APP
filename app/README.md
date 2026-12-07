# JIKO app

The iOS and Android app, its Supabase backend and the AI quest pipeline. Stack and reasons: spec §17.1 and the board at `product/tech/stack-board.html`.

| Layer | Choice |
|---|---|
| App | Expo SDK 58, React Native, TypeScript, Expo Router (`src/app/`) |
| Motion | Reanimated (Skia added with the season pass in M2) |
| Backend | Supabase: Postgres with row-level security, auth, edge functions, cron (`supabase/`) |
| Quests | Claude Opus 5.5 through the Anthropic SDK, server side only (`supabase/functions/`) |
| Later milestones | RevenueCat, Expo Notifications, Sentry, PostHog |

## Run it

```bash
cd app
npm install
npx expo start          # press i / a for a simulator, w for the web preview
```

Native modules beyond Expo Go's set need a development build: `npx eas-cli@latest build --profile development`.

## Checks

```bash
npm run typecheck       # tsc
npm run lint            # expo lint
npm run test:pipeline   # quest pipeline against a scripted stand-in for Claude
npm run tokens          # regenerate src/theme/tokens.ts from product/tokens/
```

## Layout

- `src/app/`: screens. Home, Season, Quests and Jiko tabs.
- `src/theme/`: Onsen Dawn colours and the type scale, generated from `product/tokens/`. Fonts are static instances of Mallow and Beacon (`assets/fonts/`, SIL OFL).
- `src/components/jiko.tsx`: Jiko at each life stage, breathing and hopping on tap.
- `src/lib/quest.ts`: the quest shape and the schema-check layer, shared with the backend.
- `supabase/migrations/`: the spec §16 data model, row-level security and five seed quests.
- `supabase/functions/generate-quests/`: fills one cell of the quest pool (generate, check, review, store).

## Backend setup

1. Create a Supabase project, copy `.env.example` to `.env` and fill in the URL and anon key.
2. `npx supabase link` then `npx supabase db push` to apply the migration.
3. `npx supabase secrets set ANTHROPIC_API_KEY=...` and `npx supabase functions deploy generate-quests`.

The Anthropic key only ever lives in Supabase secrets. The app never calls Claude directly.
