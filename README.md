# Transaction Finance

Monorepo for an agentic transaction-enrichment SaaS:

- `apps/web`: SvelteKit SaaS app, API, dashboard, and landing page
- `apps/docs`: Mintlify documentation site
- `supabase`: Postgres schema and seed data for auth, workspaces, billing, and enrichment history

## Stack

- SvelteKit + TypeScript
- Supabase Auth + Postgres
- Stripe subscriptions + billing portal
- OpenAI for categorization fallback
- `logo.dev` for merchant logos
- Mintlify for documentation

## Getting started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create env files for `apps/web` and configure:

   ```bash
   PUBLIC_SUPABASE_URL=
   SUPABASE_SERVICE_ROLE_KEY=
   DATABASE_URL=
   BETTER_AUTH_URL=
   BETTER_AUTH_SECRET=
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   GITHUB_CLIENT_ID=
   GITHUB_CLIENT_SECRET=
   OPENAI_API_KEY=
   LOGO_DEV_TOKEN=
   STRIPE_SECRET_KEY=
   STRIPE_WEBHOOK_SECRET=
   STRIPE_PRICE_GROWTH=
   STRIPE_PRICE_SCALE=
   PUBLIC_DOCS_URL=
   PUBLIC_SITE_URL=
   ```

3. Run the SaaS app:

   ```bash
   pnpm dev:web
   ```

4. Run the docs site:

   ```bash
   pnpm dev:docs
   ```

## Core product flows

- Public landing page with API positioning, pricing, and a 5-row CSV demo
- Better Auth sign-in with Google and GitHub
- Workspace dashboard for API keys, usage, billing, members, CSV uploads, and run history
- `POST /api/v1/enrich` for synchronous transaction enrichment

## Billing defaults

- Sandbox: free, 1,000 lifetime transactions, 1 member
- Growth: $99/month, 10,000 included, $0.01 overage, 5 members
- Scale: $499/month, 100,000 included, $0.005 overage, 25 members
- Enterprise: contact sales
