<div align="center">

# Starmius Glow Tracker

**A calm skincare routine tracker that learns what actually works for your skin, with the Starmius skincare store one tap away.**

[Live app](https://starmius-glow-tracker.amplify.app/dashboard) · [Starmius store](https://starmius.starmius.workers.dev) · [Hackathon](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas)

`AWS Amplify Gen 3` · `Next.js 15` · `PostgreSQL 17 + RLS` · `TypeScript` · `Tailwind CSS 4`

Category: `#daily-life-enhancement`

</div>

> **No account? Tap "Try the demo"** on the landing page. It loads sample data that stays in your browser, so you can explore every feature in under a minute.

---

## Contents

1. [The problem](#the-problem)
2. [What it does](#what-it-does)
3. [Shop the Starmius collection](#shop-the-starmius-collection)
4. [How it fits together](#how-it-fits-together)
5. [Sharing, icons and install](#sharing-icons-and-install)
6. [Data model and security](#data-model-and-security)
7. [Repository layout](#repository-layout)
8. [Getting started](#getting-started)
9. [Configuration](#configuration)
10. [Deploying](#deploying)
11. [Cost to run](#cost-to-run)
12. [Accessibility and quality](#accessibility-and-quality)
13. [Hackathon submission checklist](#hackathon-submission-checklist)
14. [Roadmap](#roadmap)
15. [Disclaimer](#disclaimer)

---

## The problem

Skincare is a habit game, and most people quietly lose it. Products pile up, routines drift, and nobody remembers whether the new serum helped or whether last month's breakout was the retinol or the weather. Spreadsheets are too heavy. Habit apps know nothing about skin.

Starmius is built for the person with a shelf of 6 to 12 products who wants to be consistent, and to know which ones are worth keeping and when to restock.

## What it does

### Daily flow (Today)
| Feature | Details |
| --- | --- |
| Routine progress ring | Morning and evening steps with a ring that fills as you go, plus a small celebration when the day is complete |
| One-tap steps | Optimistic updates, so taps feel instant and reconcile with the server in the background |
| "Mark morning done" | Log a whole routine in one tap |
| Smart ordering | Opens on whichever routine is up next (morning before 2pm, evening after) |
| Streak | Current streak and a 14 day strip |
| Skin check-in | A 10 second daily score from 1 to 5, tags (glowing, dry, breakout, redness...) and an optional note |
| Heads up | Expiry warnings and gentle routine tips |

### Shelf
- Add, edit and remove products with brand, category, notes and a best-before date
- Search and category filters
- "Last used" per product and a 30 day expiry heads up
- A **Restock** shortcut on anything expired or expiring

### Routine builder
- Build morning and evening routines from your own shelf and reorder the steps
- **Routine check:** friendly rule-based tips, for example no sunscreen in the morning, a retinoid in the morning, or a retinoid combined with exfoliating acids

### Insights
- Current streak, best streak, 30 day consistency and average skin score
- 5 week calendar heatmap and a 30 day skin trend chart
- **What seems to help:** your average skin score on days you used a product vs. days you did not (needs 3+ days of each)
- Milestones: 3, 7, 14 and 30 day streaks, full routine, skin journal and more
- Export everything as CSV

### Install as an app (PWA)
- Installable on **Android** (native install prompt, plus a three step fallback) and **iPhone / iPad** (a four step Add to Home Screen guide)
- A dismissible banner on phones, an "Add to your home screen" link on the landing page, and a bottom-sheet guide with an iPhone / Android switcher
- Opens full screen with its own icon, a themed status bar and safe-area spacing
- A service worker caches static assets and shows a friendly offline page. Your data is never cached: every data and auth request goes straight to the network

### Shop
- A dedicated tab for the Starmius store, a restock list built from your own shelf, and how ordering works
- See [Shop the Starmius collection](#shop-the-starmius-collection)

## Shop the Starmius collection

The tracker is connected to the [Starmius skincare store](https://starmius.starmius.workers.dev), so the moment a product runs out is also the moment a customer can buy.

| Where | What the user sees |
| --- | --- |
| **Landing page** | A "Not tracking yet? Start with the products." card for visitors who do not own products yet |
| **Today tab** | A contextual card. "Restock *product*" when something is expiring, "Glowing. Treat your shelf." after a completed day, and a "New at Starmius" card otherwise |
| **Shelf tab** | A **Restock** chip on expired or expiring products, and a "Browse the Starmius collection" button on an empty shelf |
| **Shop tab** | A restock list (expiring products and your most-used staples), the 3 step ordering flow, and delivery, payment and tracking perks |

What the store offers: pay by card, bank transfer, USDC or USDT; delivery across Nigeria; order tracking from payment to your door; chat with the team on WhatsApp or Telegram; saved favourites.

Store links open in a new tab and carry `utm_source=glow-tracker` plus the placement as `utm_campaign` (for example `today-restock`, `shelf-empty`), so you can see which placement drives visits. To change the store URL, edit one constant in `starmius-glow-tracker/lib/store.ts`.

## How it fits together

```mermaid
flowchart LR
  U[Browser: Next.js app] -->|email + password| A[Amplify Auth]
  U -->|JWT on every query| D[Amplify Data API]
  D --> P[(PostgreSQL 17 + RLS)]
  A --> P
  U -. Try the demo .-> L[(localStorage demo store)]
  U -->|tracked links| S[Starmius store]
```

- **Frontend:** a Next.js App Router app. The dashboard is a thin shell with one component per tab.
- **Backend:** Amplify Gen 3 managed PostgreSQL and Auth. There is no custom server, no IAM and no CDK. The whole backend is `amplify.jsonc` plus two SQL files.
- **Data access:** the browser queries the Data API directly with the signed-in user's JWT. Postgres row-level security does the filtering.
- **Optimistic UI:** taps update local state immediately, then the server answer is reconciled with a reload.
- **Demo mode:** a small in-browser stand-in for the backend, with the same query calls, lets judges and first-time visitors try the app with no account. Real accounts never use it.

## Sharing, icons and install

**Link previews.** Every share of the landing page gets a branded 1200x630 card on Facebook, LinkedIn, WhatsApp, Telegram, Slack, Discord, iMessage and Twitter/X. The image is generated at build time from `app/opengraph-image.tsx` and reused for Twitter/X in `app/twitter-image.tsx`. Open Graph and Twitter Card tags, a canonical URL, `robots.txt` and a sitemap are set up in `app/layout.tsx`. The private dashboard is marked `noindex`.

Test a link before you post it: [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/), [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) or the Twitter/X card preview in the post composer. Social platforms cache previews, so use these tools to refresh after a change.

**Icons.** One premium mark (a rose gradient tile with a cream four-point star) drives every size:

| File | Used for |
| --- | --- |
| `app/favicon.ico` (16, 32, 48px) and `app/icon.svg` | Browser tab and bookmarks |
| `app/apple-icon.png` (180px, full bleed) | iPhone and iPad home screen |
| `public/icons/icon-192.png`, `icon-512.png` | Android home screen and install prompt |
| `public/icons/icon-maskable-512.png` | Android adaptive icons (safe-zone padded) |

The sources are `public/icons/icon.svg` and `icon-maskable.svg`. To change the design, edit them and run `node scripts/generate-icons.mjs` from `starmius-glow-tracker/`.

**Install on a phone.**
- **iPhone / iPad (Safari):** tap Share, choose Add to Home Screen, tap Add.
- **Android (Chrome):** tap Install on the in-app banner, or open the browser menu and choose Install app.

The manifest is served at `/manifest.webmanifest`, and the service worker at `/sw.js` is registered in production builds only.

## Data model and security

| Table | Purpose | Notable constraints |
| --- | --- | --- |
| `products` | Your shelf | Category check, name length, optional `expires_on` |
| `routine_items` | A product in the morning or evening routine | Unique per product and slot |
| `usage_logs` | "I used this today" | Unique per product per day, which makes toggling idempotent |
| `skin_checkins` | Daily skin score, tags, note | Unique per user per day, score 1 to 5 |

Every table has:

- `owner_id text default auth.uid()`, so ownership is stamped by the database and never trusted from the client
- Row-level security enabled, with owner-only select, insert, update and delete policies
- Grants to `authenticated` only, so anonymous visitors get nothing
- Restrictive insert policies on `routine_items` and `usage_logs`, so a user cannot attach someone else's product id to their own rows

The frontend never filters by user. A bug in the UI cannot leak another person's data because Postgres refuses to return it.

Migrations (applied in order on `local run` and on deploy):

1. `20261211000000_create_glow_tables.sql`: products, routine items, usage logs and policies
2. `20261212000000_add_checkins_and_expiry.sql`: skin check-ins and product expiry (additive only)

## Repository layout

```
.
├── README.md
└── starmius-glow-tracker/          The app (run all commands from here)
    ├── amplify.jsonc               Backend and deploy configuration
    ├── migrations/                 SQL schema and RLS policies
    ├── public/                     sw.js (service worker) and icons/
    ├── scripts/generate-icons.mjs  Rebuilds every raster icon from the SVG sources
    ├── app/
    │   ├── page.tsx                Landing, sign in and sign up, demo entry
    │   ├── dashboard/page.tsx      Dashboard shell and bottom navigation
    │   ├── layout.tsx              Fonts, Open Graph / Twitter metadata, PWA tags
    │   ├── opengraph-image.tsx     Share card (also used for Twitter/X)
    │   ├── manifest.ts             Web app manifest
    │   ├── offline/page.tsx        Offline fallback page
    │   ├── robots.ts, sitemap.ts   Crawler files
    │   ├── globals.css             Design tokens, components, motion
    │   └── favicon.ico, icon.svg, apple-icon.png
    ├── components/
    │   ├── Today.tsx               Progress ring, routines, skin check-in, tips
    │   ├── Shelf.tsx               Products, search, edit, expiry
    │   ├── Routine.tsx             Routine builder and routine check
    │   ├── Insights.tsx            Stats, heatmap, trend, correlations, milestones
    │   ├── Shop.tsx                Store promo card and the Shop tab
    │   ├── InstallGuide.tsx        Add to Home Screen banner and guide (iOS and Android)
    │   ├── PwaRegister.tsx         Service worker registration
    │   └── ui.tsx                  Icons, toasts, sheets, rings, skeletons
    └── lib/
        ├── backend.ts              Amplify client, types, date helpers
        ├── useGlow.ts              Data loading and optimistic updates
        ├── insights.ts             Streaks, correlations, tips, milestones, CSV
        ├── store.ts                Store URL, tracked links, perks
        ├── site.ts                 Public site URL and share copy
        ├── pwa.ts                  Install detection and native install prompt
        └── demo.ts                 In-browser demo backend
```

## Getting started

**Prerequisites:** Node 20 or later, Docker or Finch, and AWS CLI v2 (2.43 or later).

```bash
git clone https://github.com/mayor690/Starmius-glow-tracker.git
cd Starmius-glow-tracker/starmius-glow-tracker

aws agent-toolkit add-skill --skill-name aws-amplify    # the official Amplify skill, for your coding agent
npm install
aws amplifygen3 local init --type fullstack             # writes the deploy block, .secrets/ and amplify.local.json
aws amplifygen3 local run                               # Postgres + auth + Data API + Next dev server
```

Sign-up emails land in the local Mailpit inbox printed by `local run`. Both migrations are applied automatically.

Want to see the UI without the backend? `npm run dev` serves the app, and **Try the demo** works without any configuration. Sign-in needs the Amplify backend.

### Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Configuration

Both variables are set by `aws amplifygen3 local run` and by every Amplify deployment. You normally never set them by hand.

| Variable | Purpose |
| --- | --- |
| `AMPLIFY_BACKEND_URL` | Base URL of the Amplify backend |
| `AMPLIFY_BACKEND_PUBLISHABLE_KEY` | Publishable key. It only grants the `anon` role, and RLS still applies |

Optional:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin used for absolute share-image, canonical and sitemap URLs. Defaults to `https://starmius-glow-tracker.amplify.app`. Set it if you use a custom domain |

No secrets are committed. `.env*`, `.secrets/` and `amplify.local.json` are git-ignored.

## Deploying

```bash
cd starmius-glow-tracker
aws amplifygen3 deploy                     # preview environment, prints the URL
aws amplifygen3 deploy --env production    # when ready
```

Pending migrations are applied on deploy. The app lives in the `starmius-glow-tracker/` subfolder, so deploy from there, or point your Amplify app root at it.

## Cost to run

Everything fits the Amplify free **Basic** plan: one Next.js app, one managed Postgres database and managed auth, across two environments (preview and production). Idle backends sleep, so a hobby-scale deployment stays at or near zero. There are no third-party paid services. The store link is a plain outbound link.

## Accessibility and quality

- Mobile-first layout with a bottom navigation, bottom sheets, toasts and skeleton loading
- Labelled controls, `aria-pressed` and `aria-current` states, dialog semantics, Escape to close and visible focus rings
- Tap targets of 44px or more on primary actions
- Honors `prefers-reduced-motion`
- Friendly error states with retry, and graceful behavior if an optional migration has not been applied yet
- Installable as a PWA with an offline fallback
- Passes `tsc --noEmit` and `next build`

## Hackathon submission checklist

Requirements from [Amplify Your Ideas](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas):

- [x] Web app deployed on AWS Amplify, built on the free tier
- [x] Live app at a public URL: https://starmius-glow-tracker.amplify.app/dashboard
- [x] GitHub repo with app code and this README
- [x] Category tag: `#daily-life-enhancement`
- [ ] Proof that the Amplify skill was installed in the AWS Agent Toolkit and used to build the app
- [ ] Demo video, under 3 minutes
- [ ] Article, 500+ words

### Article notes

- **Why Gen 3:** the whole backend is one `amplify.jsonc` plus SQL. Access rules live next to the schema as RLS policies.
- **The aha moment:** "What seems to help". Once the skin check-in exists, a plain average over days with and without each product turns a log into an answer, with no ML and no extra services.
- **Interesting bits:** a looping `DO` block applies identical owner policies to every table; restrictive policies close the "foreign product id" hole; usage is unique per product per day so toggling is idempotent; the demo store mirrors the Data API calls so the same UI code runs in both modes.
- **Commercial angle:** the tracker knows when a product is expiring or is a daily staple, which is exactly when a customer wants to restock. That turns a free habit tool into a store funnel.

## Roadmap

- Reminders for morning and evening routines
- Per-slot (AM and PM) usage logs for products used twice a day
- Photo progress via S3
- Shareable progress cards
- Product recommendations from the store catalog based on your routine gaps

## Disclaimer

Routine tips and the correlation view are general guidance, not medical advice. Talk to a dermatologist about skin concerns.
