# Starmius Glow Tracker ✦

A calm, mobile-first skincare routine tracker. Add the products on your shelf, build a morning and evening routine, tap **"I used this today"**, and watch your streak grow.

Built for the **AWS Amplify Your Ideas** hackathon on **AWS Amplify Gen 3**, developed with the official **Amplify agent skill (`aws-amplify`)** and deployed on the free **Basic** plan.

## Features
- Email + password sign-up / sign-in (Amplify Auth, managed Better Auth)
- Product shelf: name, brand, category (cleanser · moisturizer · serum · sunscreen · other), notes
- Morning / evening routines built from your shelf
- One-tap daily usage logging, 14-day history bar and streak counter
- Friendly empty states, soft palette, Fraunces + DM Sans type

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Amplify Gen 3 managed PostgreSQL 17 + Data API · `@aws-amplifygen3/backend-client-js`

## Security: row-level security
`migrations/20261211000000_create_glow_tables.sql` creates `products`, `routine_items` and `usage_logs`. Each has `owner_id text default auth.uid()`, RLS enabled, owner-only select/insert/update/delete policies, and grants only to `authenticated` (anonymous visitors get nothing). Restrictive insert policies stop a user linking another user's product into their routine or log. The frontend never filters by user: Postgres does it.

## Run locally (needs Docker or Finch, AWS CLI v2 ≥ 2.43)
```bash
aws agent-toolkit add-skill --skill-name aws-amplify    # the official Amplify skill, for your agent
npm install
aws amplifygen3 local init --type fullstack             # writes deploy block, .secrets/, amplify.local.json
aws amplifygen3 local run                               # Postgres + auth + Data API + Next dev server
```
Sign-up emails land in the local Mailpit inbox printed by `local run`.

## Deploy
```bash
aws amplifygen3 deploy                     # preview environment, prints the URL
aws amplifygen3 deploy --env production    # when ready
```

## Notes for the Builder Center article
- **Why Gen 3:** the whole backend is one `amplify.jsonc` plus one SQL file. No CDK, no IAM policies.
- **Data model as SQL:** three tables; access rules live next to the schema as RLS policies.
- **Interesting bits:** a looping `DO` block applies identical owner policies to all tables; restrictive policies close the "foreign product id" hole; usage is unique per product per day so the toggle is idempotent; streak = consecutive local days with any log.
- **Local-first loop:** `local run` gave a full backend in Docker with Mailpit for sign-up emails.
- **Free tier:** Basic plan, two environments (preview + production), backend sleeps when idle.
- **Next steps:** reminders, product expiry dates, photo progress via the S3 integration.
