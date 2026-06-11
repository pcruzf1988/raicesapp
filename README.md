# Raíces 🌱

Marketplace agroecológico que conecta productores campesino-indígenas con
consumidores. PWA mobile-first, directo del productor a tu mesa. Foco inicial:
Jujuy.

## Stack

- **Next.js 16** (App Router, TypeScript) — note: this version renames the
  `middleware` convention to `proxy` (`src/proxy.ts`).
- **Supabase** (Postgres + Auth + Storage + RLS)
- **Tailwind CSS v4** (CSS-first `@theme`, no `tailwind.config.ts`) — design
  tokens live in `src/app/globals.css`.
- **Zustand**, **react-hook-form**, **Zod v4**
- **Vitest** (unit) + **Playwright** (e2e)

UI primitives (`Button`/`Input`/`Label`) are hand-rolled with `cva` in the
Raíces palette under `src/components/ui/` rather than pulled from shadcn.

## Setup

Requires Docker (for the local Supabase stack).

```bash
npm install
npx supabase start            # boots Postgres + Auth + Studio in Docker
cp .env.local.example .env.local
# Fill .env.local with the keys printed by `supabase start`:
#   NEXT_PUBLIC_SUPABASE_ANON_KEY = the Publishable key (sb_publishable_...)
#   SUPABASE_SERVICE_ROLE_KEY     = the Secret key (sb_secret_...)
npm run db:types              # generate src/lib/supabase/database.types.ts
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Supabase Studio runs at
[http://127.0.0.1:54323](http://127.0.0.1:54323).

> **Auth keys:** recent Supabase CLI versions emit the new Publishable/Secret
> key format instead of the classic anon/service_role JWTs. The Publishable key
> is safe for the browser and goes in `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Database

Migrations live in `supabase/migrations/` (schema, RLS policies, seeds). Apply
or rebuild the local DB with:

```bash
npx supabase db reset
```

RLS notes: public read is open for catalog tables and onboarded producer
profiles (phone is the WhatsApp contact channel by design); producers can only
self-claim badges that don't require verification; `inquiries` is insert-only
for anonymous visitors and readable only by `service_role`.

## Tests

```bash
npm run test        # unit (vitest, watch)
npm run test:run    # unit (single run)
npm run test:e2e    # e2e (playwright) — needs the Supabase stack running
```

## Project docs

See `docs/superpowers/specs/` (design) and `docs/superpowers/plans/`
(implementation plan).
