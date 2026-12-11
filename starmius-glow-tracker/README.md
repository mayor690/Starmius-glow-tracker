# Starmius Glow Tracker

**A calm skincare routine tracker that learns what actually works for your skin.**

Build your shelf, tick through your morning and evening steps, log a 10 second skin check-in, and watch your streak and your skin trend grow. Starmius then connects the dots: which products go with your best skin days.

[**Live app**](https://starmius-glow-tracker.amplify.app/dashboard) · Built for the [AWS **Amplify Your Ideas** hackathon](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas) · Category: `#daily-life-enhancement`

> **No account? Tap "Try the demo"** on the landing page. It loads sample data that stays in your browser, so you can explore every feature in seconds.

## The problem

Skincare is a habit game, and most people lose it quietly. Products pile up, routines drift, nobody remembers whether the new serum helped or whether last month's breakout was the retinol or the weather. Spreadsheets are too heavy; habit apps know nothing about skin.

Starmius is built for the person with a bathroom shelf of 6 to 12 products who wants to be consistent and to know what is worth keeping.

## Features

**Daily flow**
- Morning and evening routines with a progress ring, one-tap steps (optimistic, instant) and "Mark morning done"
- Opens on whichever routine is up next, with a small celebration when the day is complete
- Streak counter and 14 day strip
- 10 second skin check-in: score 1 to 5, tags (glowing, dry, breakout...) and an optional note

**Shelf**
- Add, edit and remove products with brand, category, notes and a best-before date
- Search and category filters, "last used" per product, and expiry warnings (30 day heads up)

**Routine builder**
- Build each routine from your shelf, reorder steps with up/down controls
- Routine check: friendly rule-based tips (no sunscreen in the morning, a retinoid in the morning, a retinoid combined with exfoliating acids)

**Insights**
- Current and best streak, 30 day consistency, average skin score
- 5 week calendar heatmap and a 30 day skin trend chart
- **What seems to help:** your average skin score on days you used a product vs. days you did not
- Milestones (3, 7, 14, 30 day streaks, full routine, skin journal and more)
- Export your data as CSV

**Craft**
- Mobile-first, installable-feeling UI with a bottom navigation, bottom sheets, toasts and skeleton loading
- Keyboard and screen reader friendly (labelled controls, `aria-pressed`, focus rings, dialog semantics) and respects `prefers-reduced-motion`
- Friendly error states with retry; the app keeps working if the optional journal tables are not migrated yet

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Fraunces + DM Sans |
| Backend | **AWS Amplify Gen 3**: managed PostgreSQL 17 + Data API + Auth |
| Auth | Amplify Auth, email and password |
| Client | `@aws-amplifygen3/backend-client-js` |

No custom servers, no IAM policies, no CDK. The whole backend is `amplify.jsonc` plus two SQL files in `migrations/`.

## Security: row-level security

`migrations/` creates `products`, `routine_items`, `usage_logs` and `skin_checkins`. Every table has:

- `owner_id text default auth.uid()` so ownership is stamped by the database, not the client
- RLS enabled with owner-only select, insert, update and delete policies
- grants to `authenticated` only (anonymous visitors get nothing)
- restrictive insert policies on `routine_items` and `usage_logs` so a user cannot link someone else's product id to their own rows

The frontend never filters by user. Postgres does it, so a bug in the UI cannot leak another person's data.

## Run locally

Needs Node 20+, Docker or Finch, and AWS CLI v2 (2.43 or later).

```bash
aws agent-toolkit add-skill --skill-name aws-amplify    # the official Amplify skill, for your coding agent
npm install
aws amplifygen3 local init --type fullstack             # writes the deploy block, .secrets/ and amplify.local.json
aws amplifygen3 local run                               # Postgres + auth + Data API + Next dev server
```

Sign-up emails land in the local Mailpit inbox printed by `local run`. Both migrations are applied automatically.

Running only `npm run dev` (without the Amplify backend) still serves the app: sign-in will not work, but **Try the demo** does.

### Environment variables

Set by `aws amplifygen3 local run` and by every Amplify deployment. You normally never set them by hand.

| Variable | Purpose |
| --- | --- |
| `AMPLIFY_BACKEND_URL` | Base URL of the Amplify backend |
| `AMPLIFY_BACKEND_PUBLISHABLE_KEY` | Publishable key (`anon` role only; RLS still applies) |

### Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm start       # serve the production build
```

## Deploy

```bash
aws amplifygen3 deploy                     # preview environment, prints the URL
aws amplifygen3 deploy --env production    # when ready
```

Pending migrations are applied on deploy. Runs on the free **Basic** plan with two environments (preview and production); the backend sleeps when idle.

## Project layout

```
app/                 Landing + auth, dashboard shell
components/          Today, Shelf, Routine, Insights, shared UI (sheets, toasts, rings)
lib/backend.ts       Amplify client, types, date helpers
lib/useGlow.ts       Data loading, optimistic updates
lib/insights.ts      Streaks, correlations, routine tips, milestones, CSV export
lib/demo.ts          In-browser demo backend used by "Try the demo"
migrations/          SQL schema and RLS policies
amplify.jsonc        Backend and deploy configuration
```

## Cost to run

Everything fits the Amplify free tier: one Next.js app, one managed Postgres database and managed auth. Idle environments sleep, so a hobby-scale deployment stays at or near zero.

## Notes for the Builder Center article

- **Why Gen 3:** the whole backend is one `amplify.jsonc` plus SQL. Access rules live next to the schema as RLS policies.
- **Aha moment:** the "What seems to help" view. Once the skin check-in exists, a plain average over days with and without each product turns a log into an answer, with no ML and no extra services.
- **Interesting bits:** a looping `DO` block applies identical owner policies to every table; restrictive policies close the "foreign product id" hole; usage is unique per product per day so toggling is idempotent; the UI updates optimistically and reconciles with the server.
- **Demo mode:** a small in-browser stand-in for the backend lets judges and first-time visitors try everything without signing up.
- **Next steps:** reminders, per-slot (AM/PM) usage logs, photo progress via S3, shareable progress cards.

## Disclaimer

Routine tips and the correlation view are general guidance, not medical advice. Talk to a dermatologist about skin concerns.
