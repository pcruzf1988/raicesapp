# Raíces — Phase 1 (Foundation) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up a working Next.js + Supabase foundation with Raíces design tokens, full auth (Google OAuth + email/password), producer onboarding, and database schema with RLS — ready for product CRUD in Phase 2.

**Architecture:** Next.js 14 App Router + Tailwind + shadcn/ui frontend. Supabase (Postgres + Auth + Storage + RLS) backend. Services layer in `lib/services/` to isolate Supabase from UI for future React Native reuse. TDD with vitest for units, Playwright for e2e flows.

**Tech Stack:** Next.js 14, TypeScript, Tailwind, shadcn/ui, Supabase, Zustand (carrito, Phase 3), react-hook-form + zod, vitest, Playwright, next-pwa.

---

## File Structure (Phase 1 deliverables)

```
raices/
├── .env.local.example
├── .gitignore
├── README.md
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── components.json                  ← shadcn config
├── vitest.config.ts
├── playwright.config.ts
├── public/
│   ├── manifest.webmanifest         ← PWA (Phase 4 final tuning)
│   └── icons/
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 20260607000001_initial_schema.sql
│   │   ├── 20260607000002_rls_policies.sql
│   │   └── 20260607000003_seeds.sql
│   └── .gitignore
├── src/
│   ├── app/
│   │   ├── layout.tsx               ← root, fonts, providers
│   │   ├── globals.css              ← CSS vars de paleta
│   │   ├── not-found.tsx
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── ingresar/page.tsx
│   │   │   ├── registro/page.tsx
│   │   │   └── recuperar/page.tsx
│   │   ├── (public)/
│   │   │   ├── layout.tsx           ← bottom tab bar
│   │   │   ├── page.tsx             ← home stub
│   │   │   └── sobre/page.tsx
│   │   ├── (producer)/
│   │   │   ├── layout.tsx           ← auth gate
│   │   │   ├── productor/
│   │   │   │   └── page.tsx         ← dashboard scaffold
│   │   │   └── onboarding/
│   │   │       ├── paso-1/page.tsx
│   │   │       ├── paso-2/page.tsx
│   │   │       └── paso-3/page.tsx
│   │   └── api/auth/callback/route.ts
│   ├── components/
│   │   ├── ui/                      ← shadcn primitives
│   │   ├── auth/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   └── google-button.tsx
│   │   ├── layout/
│   │   │   ├── bottom-tab-bar.tsx
│   │   │   └── brand-header.tsx
│   │   └── brand/logo.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   ├── middleware.ts
│   │   │   └── database.types.ts    ← generado
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   └── profile.service.ts
│   │   ├── validators/
│   │   │   ├── auth.schemas.ts
│   │   │   └── profile.schemas.ts
│   │   └── utils/cn.ts
│   ├── styles/fonts.ts
│   └── middleware.ts
└── tests/
    ├── setup.ts
    ├── unit/
    │   ├── validators/
    │   │   └── auth.schemas.test.ts
    │   └── services/
    │       └── profile.service.test.ts
    └── e2e/
        ├── auth.spec.ts
        └── onboarding.spec.ts
```

---

## Task 1: Bootstrap Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `.gitignore` (via scaffold)

- [ ] **Step 1: Run create-next-app**

```bash
cd /Users/pedrocruz/Documents/raices
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --no-turbo
```

When prompted to overwrite existing files (the docs/ and .git/), say **No** to keep existing files. Manually move any conflicts after.

- [ ] **Step 2: Verify it runs**

```bash
npm run dev
```

Open http://localhost:3000 — expected: Next.js welcome page.

- [ ] **Step 3: Clean default boilerplate**

Replace `src/app/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-2xl">Raíces — under construction 🌱</h1>
    </main>
  )
}
```

Delete `src/app/favicon.ico` for now; we'll add the real one later.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: bootstrap Next.js 14 app with TS and Tailwind"
```

---

## Task 2: Install core dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install runtime deps**

```bash
npm install @supabase/supabase-js @supabase/ssr zustand react-hook-form @hookform/resolvers zod lucide-react class-variance-authority clsx tailwind-merge
```

- [ ] **Step 2: Install dev deps**

```bash
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @playwright/test supabase
```

- [ ] **Step 3: Verify package.json updated**

Check that all packages appear under dependencies/devDependencies.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add core runtime and dev dependencies"
```

---

## Task 3: Configure Tailwind with Raíces design tokens

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Write the failing test**

Create `tests/unit/design-tokens.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import resolveConfig from 'tailwindcss/resolveConfig'
import tailwindConfig from '../../tailwind.config'

const fullConfig = resolveConfig(tailwindConfig)

describe('Raíces design tokens', () => {
  it('defines the cream background color', () => {
    expect(fullConfig.theme?.colors?.['raices']).toMatchObject({
      cream: '#F5E9CC',
      terracotta: '#C9482F',
      orange: '#E37A3D',
      mustard: '#D9A52E',
      olive: '#5C7A3A',
      teal: '#2E7F77',
      cacao: '#3D2817',
      'cream-soft': '#FAF4E1',
      wheat: '#E6D9B8',
    })
  })
})
```

- [ ] **Step 2: Run test (expect FAIL)**

```bash
npx vitest run tests/unit/design-tokens.test.ts
```

Expected: FAIL — config not yet defined.

- [ ] **Step 3: Update `tailwind.config.ts`**

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        raices: {
          cream: '#F5E9CC',
          terracotta: '#C9482F',
          orange: '#E37A3D',
          mustard: '#D9A52E',
          olive: '#5C7A3A',
          teal: '#2E7F77',
          cacao: '#3D2817',
          'cream-soft': '#FAF4E1',
          wheat: '#E6D9B8',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'cursive'],
        heading: ['var(--font-heading)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Update `src/app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --raices-cream: #F5E9CC;
  --raices-terracotta: #C9482F;
  --raices-orange: #E37A3D;
  --raices-mustard: #D9A52E;
  --raices-olive: #5C7A3A;
  --raices-teal: #2E7F77;
  --raices-cacao: #3D2817;
  --raices-cream-soft: #FAF4E1;
  --raices-wheat: #E6D9B8;
}

html, body {
  background-color: var(--raices-cream);
  color: var(--raices-cacao);
  font-family: var(--font-body), sans-serif;
}
```

- [ ] **Step 5: Configure vitest minimally to run the test**

Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

Create `tests/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

Add to `package.json` scripts:

```json
"test": "vitest",
"test:run": "vitest run",
"test:e2e": "playwright test"
```

- [ ] **Step 6: Run test again (expect PASS)**

```bash
npx vitest run tests/unit/design-tokens.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add tailwind.config.ts src/app/globals.css vitest.config.ts tests/ package.json
git commit -m "feat: add Raíces design tokens and vitest setup"
```

---

## Task 4: Set up Google Fonts via next/font

**Files:**
- Create: `src/styles/fonts.ts`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create `src/styles/fonts.ts`**

```ts
import { Caveat_Brush, Fraunces, DM_Sans } from 'next/font/google'

export const fontDisplay = Caveat_Brush({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
})

export const fontHeading = Fraunces({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
})

export const fontBody = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})
```

- [ ] **Step 2: Update `src/app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { fontDisplay, fontHeading, fontBody } from '@/styles/fonts'
import './globals.css'

export const metadata: Metadata = {
  title: 'Raíces — Semillas que unen saberes',
  description:
    'Marketplace agroecológico que conecta productores campesino-indígenas con consumidores. Directo del productor a tu mesa.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es-AR"
      className={`${fontDisplay.variable} ${fontHeading.variable} ${fontBody.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 3: Manual visual check**

```bash
npm run dev
```

Open http://localhost:3000. Body should have cream background, brown text in DM Sans.

- [ ] **Step 4: Commit**

```bash
git add src/styles src/app/layout.tsx
git commit -m "feat: load Caveat Brush, Fraunces, DM Sans via next/font"
```

---

## Task 5: Initialize Supabase locally

**Files:**
- Create: `supabase/config.toml` (via CLI)
- Create: `.env.local.example`
- Modify: `.gitignore`

- [ ] **Step 1: Initialize**

```bash
npx supabase init
```

This creates `supabase/config.toml`.

- [ ] **Step 2: Start local stack**

```bash
npx supabase start
```

Expected output includes: `API URL`, `anon key`, `service_role key`. Copy them — needed for env.

- [ ] **Step 3: Create `.env.local.example`**

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste anon key>
SUPABASE_SERVICE_ROLE_KEY=<paste service role key>
```

- [ ] **Step 4: Create `.env.local`**

Copy from `.env.local.example` and paste actual keys from step 2 output.

- [ ] **Step 5: Update `.gitignore`**

Append:

```gitignore
# env
.env.local
.env*.local

# supabase
supabase/.branches
supabase/.temp
```

- [ ] **Step 6: Commit**

```bash
git add supabase/config.toml .env.local.example .gitignore
git commit -m "chore: initialize Supabase local stack"
```

---

## Task 6: Database schema migration (no RLS yet)

**Files:**
- Create: `supabase/migrations/20260607000001_initial_schema.sql`

- [ ] **Step 1: Create migration file**

```bash
npx supabase migration new initial_schema
```

This creates a file like `supabase/migrations/<timestamp>_initial_schema.sql`. Rename or use the timestamp file directly.

- [ ] **Step 2: Write schema**

Contents of the migration file:

```sql
-- Extensions
create extension if not exists "uuid-ossp";

-- regions
create table public.regions (
  id uuid primary key default uuid_generate_v4(),
  province text not null,
  locality text not null,
  unique (province, locality)
);

-- categories
create table public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  icon text not null,
  parent_id uuid references public.categories(id)
);

-- badges
create table public.badges (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  name text not null,
  description text not null,
  icon_url text,
  color text not null,
  requires_verification boolean not null default false
);

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  bio text,
  photo_url text,
  cooperative text,
  region_id uuid references public.regions(id),
  latitude double precision,
  longitude double precision,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- producer_badges
create table public.producer_badges (
  producer_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete restrict,
  verified boolean not null default false,
  granted_at timestamptz not null default now(),
  primary key (producer_id, badge_id)
);

-- products
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  producer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category_id uuid not null references public.categories(id),
  price numeric(12,2),
  unit text not null,
  stock_quantity int not null default 0,
  is_seasonal boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_producer_id_idx on public.products(producer_id);
create index products_category_id_idx on public.products(category_id);
create index products_created_at_idx on public.products(created_at desc);

-- product_photos
create table public.product_photos (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  display_order int not null default 0
);

create index product_photos_product_id_idx on public.product_photos(product_id);

-- inquiries (analytics-only, no PII)
create table public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  producer_id uuid not null references public.profiles(id) on delete cascade,
  items_count int not null,
  total_amount numeric(12,2),
  buyer_locality text,
  buyer_province text,
  device_type text,
  referrer text,
  created_at timestamptz not null default now()
);

create index inquiries_producer_id_idx on public.inquiries(producer_id);
create index inquiries_created_at_idx on public.inquiries(created_at desc);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
```

- [ ] **Step 3: Apply migration locally**

```bash
npx supabase db reset
```

Expected: migration applied without errors. Check `npx supabase status` shows DB running.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations
git commit -m "feat: initial database schema (no RLS yet)"
```

---

## Task 7: Row Level Security policies

**Files:**
- Create: `supabase/migrations/20260607000002_rls_policies.sql`

- [ ] **Step 1: Create RLS migration**

```bash
npx supabase migration new rls_policies
```

- [ ] **Step 2: Write policies**

```sql
-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_photos enable row level security;
alter table public.producer_badges enable row level security;
alter table public.categories enable row level security;
alter table public.badges enable row level security;
alter table public.regions enable row level security;
alter table public.inquiries enable row level security;

-- profiles
create policy "profiles_public_read"
  on public.profiles for select
  using (true);

create policy "profiles_owner_insert"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_owner_update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- products
create policy "products_public_read"
  on public.products for select
  using (true);

create policy "products_owner_all"
  on public.products for all
  using (auth.uid() = producer_id)
  with check (auth.uid() = producer_id);

-- product_photos
create policy "product_photos_public_read"
  on public.product_photos for select
  using (true);

create policy "product_photos_owner_all"
  on public.product_photos for all
  using (
    exists (
      select 1 from public.products p
      where p.id = product_photos.product_id
        and p.producer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_photos.product_id
        and p.producer_id = auth.uid()
    )
  );

-- producer_badges
create policy "producer_badges_public_read"
  on public.producer_badges for select
  using (true);

create policy "producer_badges_owner_all"
  on public.producer_badges for all
  using (auth.uid() = producer_id)
  with check (auth.uid() = producer_id);

-- categories / badges / regions: read-only public
create policy "categories_public_read" on public.categories for select using (true);
create policy "badges_public_read" on public.badges for select using (true);
create policy "regions_public_read" on public.regions for select using (true);

-- inquiries: insert público anónimo, lectura solo service_role
create policy "inquiries_anon_insert"
  on public.inquiries for insert
  with check (true);
-- No select policy = no read access for anon/authenticated. Only service_role bypasses RLS.
```

- [ ] **Step 3: Apply**

```bash
npx supabase db reset
```

- [ ] **Step 4: Verify with a quick manual test**

```bash
npx supabase db diff
```

Expected: no diff (migrations applied cleanly).

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations
git commit -m "feat: RLS policies for public read, owner write, anon inquiries insert"
```

---

## Task 8: Seed data (categories, badges, regions)

**Files:**
- Create: `supabase/migrations/20260607000003_seeds.sql`

- [ ] **Step 1: Create seeds migration**

```bash
npx supabase migration new seeds
```

- [ ] **Step 2: Write seed data**

```sql
-- Categories (top-level)
insert into public.categories (slug, name, icon) values
  ('verduras', 'Verduras', 'carrot'),
  ('frutas', 'Frutas', 'apple'),
  ('conservas', 'Conservas', 'jar'),
  ('granos', 'Granos y harinas', 'wheat'),
  ('lacteos', 'Lácteos', 'milk'),
  ('hierbas', 'Hierbas y aromáticas', 'sprout'),
  ('carnes', 'Carnes', 'beef'),
  ('apicultura', 'Apicultura', 'honey-pot');

-- Badges
insert into public.badges (slug, name, description, color, requires_verification) values
  ('agroecologico', 'Agroecológico', 'Producción que respeta los ciclos naturales y la biodiversidad.', '#5C7A3A', true),
  ('sin-agroquimicos', 'Sin agroquímicos', 'Cultivado sin pesticidas ni fertilizantes sintéticos.', '#2E7F77', true),
  ('comercio-justo', 'Comercio justo', 'Precios y prácticas que respetan la dignidad del productor.', '#C9482F', false),
  ('cooperativa', 'Cooperativa', 'Productor parte de una cooperativa local.', '#D9A52E', false),
  ('produccion-familiar', 'Producción familiar', 'Producción a pequeña escala de núcleo familiar.', '#E37A3D', false),
  ('tradicion-ancestral', 'Tradición ancestral', 'Prácticas heredadas de saberes ancestrales indígenas.', '#3D2817', false);

-- Regions — Jujuy seed (18 localidades)
insert into public.regions (province, locality) values
  ('Jujuy', 'San Salvador de Jujuy'),
  ('Jujuy', 'Tilcara'),
  ('Jujuy', 'Humahuaca'),
  ('Jujuy', 'Maimará'),
  ('Jujuy', 'Purmamarca'),
  ('Jujuy', 'Tumbaya'),
  ('Jujuy', 'Volcán'),
  ('Jujuy', 'La Quiaca'),
  ('Jujuy', 'Abra Pampa'),
  ('Jujuy', 'Susques'),
  ('Jujuy', 'El Carmen'),
  ('Jujuy', 'Perico'),
  ('Jujuy', 'Monterrico'),
  ('Jujuy', 'Yala'),
  ('Jujuy', 'San Pedro de Jujuy'),
  ('Jujuy', 'Libertador General San Martín'),
  ('Jujuy', 'Iturbe'),
  ('Jujuy', 'Cieneguillas');
```

- [ ] **Step 3: Apply**

```bash
npx supabase db reset
```

- [ ] **Step 4: Verify via Studio**

Open http://127.0.0.1:54323 (Supabase Studio) → Table Editor → check `categories`, `badges`, `regions` have rows.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations
git commit -m "feat: seed categories, badges, and Jujuy regions"
```

---

## Task 9: Generate TypeScript types from DB

**Files:**
- Create: `src/lib/supabase/database.types.ts`

- [ ] **Step 1: Add script to package.json**

```json
"scripts": {
  "db:types": "supabase gen types typescript --local > src/lib/supabase/database.types.ts"
}
```

- [ ] **Step 2: Run it**

```bash
mkdir -p src/lib/supabase
npm run db:types
```

- [ ] **Step 3: Inspect output**

The file should contain `Database` interface with all tables typed.

- [ ] **Step 4: Commit**

```bash
git add src/lib/supabase/database.types.ts package.json
git commit -m "chore: generate Supabase TypeScript types"
```

---

## Task 10: Supabase client + server helpers

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: Browser client**

`src/lib/supabase/client.ts`:

```ts
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './database.types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 2: Server client**

`src/lib/supabase/server.ts`:

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from './database.types'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — safe to ignore
          }
        },
      },
    }
  )
}
```

- [ ] **Step 3: Middleware helper**

`src/lib/supabase/middleware.ts`:

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from './database.types'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  await supabase.auth.getUser()
  return response
}
```

- [ ] **Step 4: Root middleware**

`src/middleware.ts`:

```ts
import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: build succeeds.

- [ ] **Step 6: Commit**

```bash
git add src/lib/supabase src/middleware.ts
git commit -m "feat: Supabase browser, server, and middleware clients"
```

---

## Task 11: Zod schemas for auth and profile

**Files:**
- Create: `src/lib/validators/auth.schemas.ts`
- Create: `src/lib/validators/profile.schemas.ts`
- Create: `tests/unit/validators/auth.schemas.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/unit/validators/auth.schemas.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { registerSchema, loginSchema } from '@/lib/validators/auth.schemas'

describe('registerSchema', () => {
  it('accepts valid email and 8+ char password', () => {
    const result = registerSchema.safeParse({
      email: 'maria@example.com',
      password: 'secret123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects passwords shorter than 8 chars', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.com',
      password: 'short',
    })
    expect(result.success).toBe(false)
  })

  it('rejects malformed emails', () => {
    const result = registerSchema.safeParse({
      email: 'not-an-email',
      password: 'secret123',
    })
    expect(result.success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('accepts any non-empty password', () => {
    const result = loginSchema.safeParse({
      email: 'a@b.com',
      password: '1',
    })
    expect(result.success).toBe(true)
  })
})
```

- [ ] **Step 2: Run (expect FAIL)**

```bash
npx vitest run tests/unit/validators/auth.schemas.test.ts
```

- [ ] **Step 3: Implement schemas**

`src/lib/validators/auth.schemas.ts`:

```ts
import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
```

- [ ] **Step 4: Run (expect PASS)**

```bash
npx vitest run tests/unit/validators/auth.schemas.test.ts
```

- [ ] **Step 5: Profile schema**

`src/lib/validators/profile.schemas.ts`:

```ts
import { z } from 'zod'

export const onboardingStep1Schema = z.object({
  full_name: z.string().min(2, 'Nombre demasiado corto'),
  region_id: z.string().uuid('Elegí una localidad'),
  photo_url: z.string().url().optional(),
})

const phoneRegex = /^\+?\d{8,15}$/
export const onboardingStep2Schema = z.object({
  phone: z.string().regex(phoneRegex, 'Teléfono inválido'),
  cooperative: z.string().optional(),
})

export const onboardingStep3Schema = z.object({
  bio: z.string().max(200, 'Máximo 200 caracteres').optional(),
  badge_ids: z.array(z.string().uuid()).default([]),
})

export type OnboardingStep1 = z.infer<typeof onboardingStep1Schema>
export type OnboardingStep2 = z.infer<typeof onboardingStep2Schema>
export type OnboardingStep3 = z.infer<typeof onboardingStep3Schema>
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/validators tests/unit/validators
git commit -m "feat: zod schemas for auth and onboarding"
```

---

## Task 12: Set up shadcn/ui with custom theme

**Files:**
- Create: `components.json`
- Create: `src/lib/utils/cn.ts`
- Create: shadcn primitives via CLI

- [ ] **Step 1: Initialize shadcn**

```bash
npx shadcn@latest init
```

Answers:
- Style: Default
- Base color: Neutral (we'll override with Raíces tokens)
- CSS variables: Yes

- [ ] **Step 2: Verify `src/lib/utils.ts` was created**

If not at the expected path, ensure `src/lib/utils/cn.ts` exists with:

```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 3: Install the components we need for Phase 1**

```bash
npx shadcn@latest add button input label form card avatar separator
```

- [ ] **Step 4: Override primary color in `globals.css`**

Replace the `--primary` token with terracotta. In `:root`:

```css
--primary: 11 64% 49%;  /* approx #C9482F in HSL */
--primary-foreground: 36 67% 88%;  /* approx #F5E9CC */
```

(Run a quick HSL conversion if these differ from your exact hex — purpose is that shadcn primary buttons feel Raíces.)

- [ ] **Step 5: Commit**

```bash
git add components.json src/components/ui src/lib/utils.ts src/app/globals.css
git commit -m "feat: shadcn/ui setup with Raíces primary token"
```

---

## Task 13: Brand logo component + brand header

**Files:**
- Create: `src/components/brand/logo.tsx`
- Create: `src/components/layout/brand-header.tsx`

- [ ] **Step 1: Logo component**

`src/components/brand/logo.tsx`:

```tsx
type LogoProps = { size?: 'sm' | 'md' | 'lg' }

const sizeMap = {
  sm: 'text-2xl',
  md: 'text-4xl',
  lg: 'text-6xl',
}

export function Logo({ size = 'md' }: LogoProps) {
  return (
    <div className="flex flex-col items-center">
      <h1 className={`font-display ${sizeMap[size]} text-raices-cacao leading-none`}>
        Raíces
      </h1>
      <p className="font-heading text-sm tracking-wide text-raices-cacao/80">
        Semillas que unen saberes
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Brand header**

`src/components/layout/brand-header.tsx`:

```tsx
import { Logo } from '@/components/brand/logo'

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 bg-raices-cream px-4 py-3 border-b border-raices-wheat">
      <Logo size="sm" />
    </header>
  )
}
```

- [ ] **Step 3: Visual check**

```bash
npm run dev
```

Open the home page — should not error.

- [ ] **Step 4: Commit**

```bash
git add src/components/brand src/components/layout/brand-header.tsx
git commit -m "feat: logo and brand header components"
```

---

## Task 14: Auth services layer

**Files:**
- Create: `src/lib/services/auth.service.ts`

The services layer is the ONLY place that touches Supabase auth. UI calls services. Future React Native reuses services.

- [ ] **Step 1: Implement service**

```ts
import { createClient } from '@/lib/supabase/client'

export type SignInResult =
  | { ok: true }
  | { ok: false; error: string }

export const authService = {
  async signInWithGoogle(): Promise<SignInResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async signInWithEmail(email: string, password: string): Promise<SignInResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async registerWithEmail(email: string, password: string): Promise<SignInResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async signOut(): Promise<void> {
    const supabase = createClient()
    await supabase.auth.signOut()
  },
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/services/auth.service.ts
git commit -m "feat: auth service layer (Google + email/password)"
```

---

## Task 15: OAuth callback route

**Files:**
- Create: `src/app/api/auth/callback/route.ts`

- [ ] **Step 1: Implement callback**

```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/productor'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Check if profile exists / onboarding completed
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', user.id)
          .single()

        if (!profile || !profile.onboarding_completed) {
          return NextResponse.redirect(`${origin}/onboarding/paso-1`)
        }
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/ingresar?error=auth`)
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/api/auth/callback/route.ts
git commit -m "feat: OAuth callback with onboarding-aware redirect"
```

---

## Task 16: Google button component

**Files:**
- Create: `src/components/auth/google-button.tsx`

- [ ] **Step 1: Implement**

```tsx
'use client'

import { Button } from '@/components/ui/button'
import { authService } from '@/lib/services/auth.service'
import { useState } from 'react'

export function GoogleButton({ label = 'Continuar con Google' }: { label?: string }) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    const result = await authService.signInWithGoogle()
    if (!result.ok) {
      alert(result.error)
      setLoading(false)
    }
    // On success, browser is redirected by Supabase; no need to handle.
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="w-full h-12 bg-white text-raices-cacao border border-raices-wheat hover:bg-raices-cream-soft"
    >
      <span className="mr-2">G</span>
      {loading ? 'Conectando...' : label}
    </Button>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/auth/google-button.tsx
git commit -m "feat: GoogleButton component"
```

---

## Task 17: Register page (email/password + Google)

**Files:**
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/registro/page.tsx`
- Create: `src/components/auth/register-form.tsx`

- [ ] **Step 1: Auth layout**

`src/app/(auth)/layout.tsx`:

```tsx
import { Logo } from '@/components/brand/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-8 bg-raices-cream">
      <div className="mb-8">
        <Logo size="md" />
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  )
}
```

- [ ] **Step 2: Register form**

`src/components/auth/register-form.tsx`:

```tsx
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterInput } from '@/lib/validators/auth.schemas'
import { authService } from '@/lib/services/auth.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterInput) {
    setServerError(null)
    const result = await authService.registerWithEmail(data.email, data.password)
    if (result.ok) {
      setSuccess(true)
    } else {
      setServerError(result.error)
    }
  }

  if (success) {
    return (
      <p className="text-center text-raices-cacao">
        Te mandamos un email para confirmar tu cuenta. Revisalo y volvé a ingresar.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register('email')} />
        {errors.email && <p className="text-raices-terracotta text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" {...register('password')} />
        {errors.password && (
          <p className="text-raices-terracotta text-sm">{errors.password.message}</p>
        )}
      </div>
      {serverError && <p className="text-raices-terracotta text-sm">{serverError}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full h-12">
        {isSubmitting ? 'Creando...' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 3: Register page**

`src/app/(auth)/registro/page.tsx`:

```tsx
import { GoogleButton } from '@/components/auth/google-button'
import { RegisterForm } from '@/components/auth/register-form'
import Link from 'next/link'

export default function RegistroPage() {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl text-center">Crear cuenta productor</h2>

      <GoogleButton />

      <div className="flex items-center gap-4">
        <hr className="flex-1 border-raices-wheat" />
        <span className="text-sm text-raices-cacao/70">o</span>
        <hr className="flex-1 border-raices-wheat" />
      </div>

      <RegisterForm />

      <p className="text-center text-sm">
        ¿Ya tenés cuenta?{' '}
        <Link href="/ingresar" className="underline text-raices-terracotta">
          Ingresar
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Visual smoke test**

```bash
npm run dev
```

Visit `/registro` — should show logo + Google button + email form. Submit a real email/password and verify a confirmation email arrives in the local Supabase inbox (http://127.0.0.1:54324).

- [ ] **Step 5: Commit**

```bash
git add src/app/\(auth\) src/components/auth/register-form.tsx
git commit -m "feat: registration page with Google OAuth and email"
```

---

## Task 18: Login + Password recovery pages

**Files:**
- Create: `src/components/auth/login-form.tsx`
- Create: `src/app/(auth)/ingresar/page.tsx`
- Create: `src/app/(auth)/recuperar/page.tsx`

- [ ] **Step 1: Login form**

`src/components/auth/login-form.tsx`:

```tsx
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '@/lib/validators/auth.schemas'
import { authService } from '@/lib/services/auth.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function LoginForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(data: LoginInput) {
    setServerError(null)
    const result = await authService.signInWithEmail(data.email, data.password)
    if (result.ok) {
      router.push('/productor')
      router.refresh()
    } else {
      setServerError(result.error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register('email')} />
        {errors.email && <p className="text-raices-terracotta text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" {...register('password')} />
        {errors.password && (
          <p className="text-raices-terracotta text-sm">{errors.password.message}</p>
        )}
      </div>
      {serverError && <p className="text-raices-terracotta text-sm">{serverError}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full h-12">
        {isSubmitting ? 'Ingresando...' : 'Ingresar'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 2: Login page**

`src/app/(auth)/ingresar/page.tsx`:

```tsx
import { GoogleButton } from '@/components/auth/google-button'
import { LoginForm } from '@/components/auth/login-form'
import Link from 'next/link'

export default function IngresarPage() {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl text-center">Ingresar</h2>

      <GoogleButton label="Ingresar con Google" />

      <div className="flex items-center gap-4">
        <hr className="flex-1 border-raices-wheat" />
        <span className="text-sm text-raices-cacao/70">o</span>
        <hr className="flex-1 border-raices-wheat" />
      </div>

      <LoginForm />

      <div className="flex flex-col items-center gap-2 text-sm">
        <Link href="/recuperar" className="underline text-raices-cacao/80">
          Olvidé mi contraseña
        </Link>
        <span>
          ¿No tenés cuenta?{' '}
          <Link href="/registro" className="underline text-raices-terracotta">
            Creá una
          </Link>
        </span>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Password recovery page**

`src/app/(auth)/recuperar/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export default function RecuperarPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('sending')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/api/auth/callback?next=/productor`,
    })
    setStatus(error ? 'error' : 'sent')
  }

  if (status === 'sent') {
    return (
      <p className="text-center">
        Te mandamos un email para recuperar tu cuenta. Revisalo.
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="font-heading text-2xl text-center">Recuperar cuenta</h2>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={status === 'sending'} className="w-full h-12">
        {status === 'sending' ? 'Enviando...' : 'Enviar email de recuperación'}
      </Button>
      {status === 'error' && (
        <p className="text-raices-terracotta text-sm">
          No pudimos enviar el email. Revisá la dirección.
        </p>
      )}
    </form>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/auth/login-form.tsx src/app/\(auth\)
git commit -m "feat: login and password recovery pages"
```

---

## Task 19: Producer auth gate layout

**Files:**
- Create: `src/app/(producer)/layout.tsx`

- [ ] **Step 1: Implement gate**

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function ProducerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/ingresar')
  }

  return <>{children}</>
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/\(producer\)/layout.tsx
git commit -m "feat: producer area auth gate"
```

---

## Task 20: Profile service

**Files:**
- Create: `src/lib/services/profile.service.ts`
- Create: `tests/unit/services/profile.service.test.ts`

- [ ] **Step 1: Failing test**

`tests/unit/services/profile.service.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest'
import { buildProfileUpsertPayload } from '@/lib/services/profile.service'

describe('buildProfileUpsertPayload', () => {
  it('flattens step1, step2, step3 inputs into a single payload', () => {
    const payload = buildProfileUpsertPayload({
      id: 'user-1',
      step1: { full_name: 'María Q', region_id: 'r-1', photo_url: undefined },
      step2: { phone: '+5491111', cooperative: 'Coop Tilcara' },
      step3: { bio: 'Productora de la quebrada', badge_ids: ['b-1', 'b-2'] },
    })
    expect(payload.profile).toMatchObject({
      id: 'user-1',
      full_name: 'María Q',
      region_id: 'r-1',
      phone: '+5491111',
      cooperative: 'Coop Tilcara',
      bio: 'Productora de la quebrada',
      onboarding_completed: true,
    })
    expect(payload.badge_ids).toEqual(['b-1', 'b-2'])
  })
})
```

- [ ] **Step 2: Run (expect FAIL)**

```bash
npx vitest run tests/unit/services/profile.service.test.ts
```

- [ ] **Step 3: Implement service**

`src/lib/services/profile.service.ts`:

```ts
import { createClient } from '@/lib/supabase/client'
import type { OnboardingStep1, OnboardingStep2, OnboardingStep3 } from '@/lib/validators/profile.schemas'

type BuildArgs = {
  id: string
  step1: OnboardingStep1
  step2: OnboardingStep2
  step3: OnboardingStep3
}

export function buildProfileUpsertPayload(args: BuildArgs) {
  return {
    profile: {
      id: args.id,
      full_name: args.step1.full_name,
      region_id: args.step1.region_id,
      photo_url: args.step1.photo_url ?? null,
      phone: args.step2.phone,
      cooperative: args.step2.cooperative ?? null,
      bio: args.step3.bio ?? null,
      onboarding_completed: true,
    },
    badge_ids: args.step3.badge_ids,
  }
}

export const profileService = {
  async completeOnboarding(args: BuildArgs) {
    const supabase = createClient()
    const { profile, badge_ids } = buildProfileUpsertPayload(args)

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'id' })

    if (profileError) return { ok: false as const, error: profileError.message }

    if (badge_ids.length > 0) {
      const rows = badge_ids.map((badge_id) => ({
        producer_id: args.id,
        badge_id,
      }))
      const { error: badgeError } = await supabase
        .from('producer_badges')
        .upsert(rows, { onConflict: 'producer_id,badge_id' })
      if (badgeError) return { ok: false as const, error: badgeError.message }
    }

    return { ok: true as const }
  },

  async getMyProfile() {
    const supabase = createClient()
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) return null
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()
    return profile
  },
}
```

- [ ] **Step 4: Run (expect PASS)**

```bash
npx vitest run tests/unit/services/profile.service.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/services/profile.service.ts tests/unit/services
git commit -m "feat: profile service with onboarding payload builder"
```

---

## Task 21: Onboarding store (Zustand)

**Files:**
- Create: `src/lib/stores/onboarding.store.ts`

The onboarding spans 3 pages. We hold partial state in a Zustand store with sessionStorage persistence so a refresh mid-flow doesn't lose data.

- [ ] **Step 1: Implement store**

```ts
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { OnboardingStep1, OnboardingStep2, OnboardingStep3 } from '@/lib/validators/profile.schemas'

type State = {
  step1?: OnboardingStep1
  step2?: OnboardingStep2
  step3?: OnboardingStep3
  setStep1: (data: OnboardingStep1) => void
  setStep2: (data: OnboardingStep2) => void
  setStep3: (data: OnboardingStep3) => void
  reset: () => void
}

export const useOnboardingStore = create<State>()(
  persist(
    (set) => ({
      setStep1: (step1) => set({ step1 }),
      setStep2: (step2) => set({ step2 }),
      setStep3: (step3) => set({ step3 }),
      reset: () => set({ step1: undefined, step2: undefined, step3: undefined }),
    }),
    {
      name: 'raices-onboarding',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/stores
git commit -m "feat: onboarding store with sessionStorage persistence"
```

---

## Task 22: Onboarding step 1 — Datos básicos

**Files:**
- Create: `src/app/(producer)/onboarding/paso-1/page.tsx`

- [ ] **Step 1: Implement page**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { onboardingStep1Schema, type OnboardingStep1 } from '@/lib/validators/profile.schemas'
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Region = { id: string; province: string; locality: string }

export default function Paso1Page() {
  const router = useRouter()
  const setStep1 = useOnboardingStore((s) => s.setStep1)
  const existing = useOnboardingStore((s) => s.step1)
  const [regions, setRegions] = useState<Region[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingStep1>({
    resolver: zodResolver(onboardingStep1Schema),
    defaultValues: existing,
  })

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('regions')
      .select('*')
      .order('locality')
      .then(({ data }) => setRegions(data ?? []))
  }, [])

  function onSubmit(data: OnboardingStep1) {
    setStep1(data)
    router.push('/onboarding/paso-2')
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="max-w-sm mx-auto">
        <p className="text-sm text-raices-cacao/60 mb-2">Paso 1 de 3</p>
        <h2 className="font-heading text-2xl mb-6">Contanos quién sos</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="full_name">Nombre y apellido</Label>
            <Input id="full_name" {...register('full_name')} />
            {errors.full_name && (
              <p className="text-raices-terracotta text-sm">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="region_id">Localidad</Label>
            <select
              id="region_id"
              {...register('region_id')}
              className="w-full h-10 rounded-md border border-raices-wheat bg-white px-3"
            >
              <option value="">Elegí tu localidad</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.locality}, {r.province}
                </option>
              ))}
            </select>
            {errors.region_id && (
              <p className="text-raices-terracotta text-sm">{errors.region_id.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full h-12">
            Siguiente
          </Button>
        </form>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/\(producer\)/onboarding/paso-1
git commit -m "feat: onboarding step 1 (datos básicos)"
```

---

## Task 23: Onboarding step 2 — Contacto

**Files:**
- Create: `src/app/(producer)/onboarding/paso-2/page.tsx`

- [ ] **Step 1: Implement page**

```tsx
'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { onboardingStep2Schema, type OnboardingStep2 } from '@/lib/validators/profile.schemas'
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Paso2Page() {
  const router = useRouter()
  const setStep2 = useOnboardingStore((s) => s.setStep2)
  const existing = useOnboardingStore((s) => s.step2)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingStep2>({
    resolver: zodResolver(onboardingStep2Schema),
    defaultValues: existing,
  })

  function onSubmit(data: OnboardingStep2) {
    setStep2(data)
    router.push('/onboarding/paso-3')
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="max-w-sm mx-auto">
        <p className="text-sm text-raices-cacao/60 mb-2">Paso 2 de 3</p>
        <h2 className="font-heading text-2xl mb-6">¿Cómo te contactamos?</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="phone">WhatsApp</Label>
            <Input id="phone" type="tel" placeholder="+54 9 388 ..." {...register('phone')} />
            {errors.phone && (
              <p className="text-raices-terracotta text-sm">{errors.phone.message}</p>
            )}
            <p className="text-xs text-raices-cacao/60 mt-1">
              Los consumidores te van a contactar por acá. Incluí código de país y área.
            </p>
          </div>
          <div>
            <Label htmlFor="cooperative">Cooperativa o comunidad (opcional)</Label>
            <Input id="cooperative" {...register('cooperative')} />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12"
              onClick={() => router.push('/onboarding/paso-1')}
            >
              Volver
            </Button>
            <Button type="submit" className="flex-1 h-12">
              Siguiente
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/\(producer\)/onboarding/paso-2
git commit -m "feat: onboarding step 2 (contacto)"
```

---

## Task 24: Onboarding step 3 — Historia + badges + finalizar

**Files:**
- Create: `src/app/(producer)/onboarding/paso-3/page.tsx`

- [ ] **Step 1: Implement page**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { onboardingStep3Schema, type OnboardingStep3 } from '@/lib/validators/profile.schemas'
import { useOnboardingStore } from '@/lib/stores/onboarding.store'
import { profileService } from '@/lib/services/profile.service'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

type Badge = { id: string; name: string; description: string; color: string }

export default function Paso3Page() {
  const router = useRouter()
  const { step1, step2, setStep3, reset } = useOnboardingStore()
  const [badges, setBadges] = useState<Badge[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingStep3>({
    resolver: zodResolver(onboardingStep3Schema),
    defaultValues: { badge_ids: [] },
  })

  useEffect(() => {
    if (!step1 || !step2) {
      router.replace('/onboarding/paso-1')
      return
    }
    const supabase = createClient()
    supabase
      .from('badges')
      .select('*')
      .then(({ data }) => setBadges(data ?? []))
  }, [step1, step2, router])

  function toggleBadge(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function onSubmit(data: { bio?: string }) {
    if (!step1 || !step2) return
    setSubmitting(true)
    setServerError(null)

    const step3: OnboardingStep3 = { bio: data.bio, badge_ids: selected }
    setStep3(step3)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setServerError('Sesión expirada. Volvé a ingresar.')
      setSubmitting(false)
      return
    }

    const result = await profileService.completeOnboarding({
      id: user.id,
      step1,
      step2,
      step3,
    })

    if (result.ok) {
      reset()
      router.replace('/productor')
    } else {
      setServerError(result.error)
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="max-w-sm mx-auto">
        <p className="text-sm text-raices-cacao/60 mb-2">Paso 3 de 3</p>
        <h2 className="font-heading text-2xl mb-6">Tu historia</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="bio">Contanos sobre lo que producís (opcional)</Label>
            <textarea
              id="bio"
              {...register('bio')}
              rows={4}
              maxLength={200}
              className="w-full rounded-md border border-raices-wheat bg-white p-3 text-sm"
            />
            {errors.bio && <p className="text-raices-terracotta text-sm">{errors.bio.message}</p>}
          </div>

          <div>
            <Label>¿Qué avales te corresponden?</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {badges.map((b) => {
                const active = selected.includes(b.id)
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleBadge(b.id)}
                    className={`p-3 rounded-md border text-sm text-left transition ${
                      active
                        ? 'bg-raices-cream-soft border-raices-terracotta'
                        : 'bg-white border-raices-wheat'
                    }`}
                  >
                    <span className="font-medium" style={{ color: b.color }}>
                      {b.name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {serverError && <p className="text-raices-terracotta text-sm">{serverError}</p>}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12"
              onClick={() => router.push('/onboarding/paso-2')}
              disabled={submitting}
            >
              Volver
            </Button>
            <Button type="submit" className="flex-1 h-12" disabled={submitting}>
              {submitting ? 'Guardando...' : 'Finalizar'}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/\(producer\)/onboarding/paso-3
git commit -m "feat: onboarding step 3 (historia + badges) and submission"
```

---

## Task 25: Producer dashboard scaffold

**Files:**
- Create: `src/app/(producer)/productor/page.tsx`

- [ ] **Step 1: Implement**

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function ProducerDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/ingresar')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, onboarding_completed')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.onboarding_completed) {
    redirect('/onboarding/paso-1')
  }

  return (
    <main className="min-h-screen px-6 py-8 bg-raices-cream">
      <h1 className="font-heading text-3xl mb-2">Hola, {profile.full_name} 🌱</h1>
      <p className="text-raices-cacao/70 mb-8">Bienvenida a tu panel</p>

      <div className="grid gap-4">
        <Link
          href="/productor/productos/nuevo"
          className="block bg-raices-terracotta text-raices-cream rounded-lg p-6 text-center font-medium"
        >
          + Agregar producto
        </Link>
        <Link
          href="/productor/productos"
          className="block bg-raices-cream-soft border border-raices-wheat rounded-lg p-4"
        >
          📦 Mis productos (próximamente)
        </Link>
        <Link
          href="/productor/perfil"
          className="block bg-raices-cream-soft border border-raices-wheat rounded-lg p-4"
        >
          👤 Mi perfil (próximamente)
        </Link>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/\(producer\)/productor/page.tsx
git commit -m "feat: producer dashboard scaffold"
```

---

## Task 26: Bottom tab bar component + public layout

**Files:**
- Create: `src/components/layout/bottom-tab-bar.tsx`
- Create: `src/app/(public)/layout.tsx`
- Modify: `src/app/(public)/page.tsx`

- [ ] **Step 1: Bottom tab bar**

```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, LayoutGrid, Search, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/categorias', label: 'Categorías', icon: LayoutGrid },
  { href: '/buscar', label: 'Buscar', icon: Search },
  { href: '/cuenta', label: 'Cuenta', icon: User },
] as const

export function BottomTabBar() {
  const pathname = usePathname()
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-raices-cream border-t border-raices-wheat">
      <ul className="grid grid-cols-4">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  'flex flex-col items-center gap-1 py-2 text-xs',
                  active ? 'text-raices-terracotta' : 'text-raices-cacao/70'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
```

- [ ] **Step 2: Public layout**

`src/app/(public)/layout.tsx`:

```tsx
import { BottomTabBar } from '@/components/layout/bottom-tab-bar'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-16">{children}</div>
      <BottomTabBar />
    </>
  )
}
```

- [ ] **Step 3: Home stub**

`src/app/(public)/page.tsx`:

```tsx
import { Logo } from '@/components/brand/logo'
import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-8 bg-raices-cream">
      <div className="flex justify-center mb-8">
        <Logo size="lg" />
      </div>
      <p className="text-center text-raices-cacao/80 mb-8">
        Productos agroecológicos directo del productor a tu mesa.
      </p>
      <div className="text-center">
        <Link href="/ingresar" className="underline text-raices-terracotta">
          ¿Sos productor? Ingresá acá
        </Link>
      </div>
    </main>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/bottom-tab-bar.tsx src/app/\(public\)
git commit -m "feat: bottom tab bar and public layout"
```

---

## Task 27: E2E test — full registration + onboarding flow

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/onboarding.spec.ts`

- [ ] **Step 1: Playwright config**

`playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'mobile-chrome', use: { ...devices['Pixel 5'] } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },
})
```

- [ ] **Step 2: Install Playwright browsers**

```bash
npx playwright install chromium
```

- [ ] **Step 3: E2E onboarding test**

`tests/e2e/onboarding.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('producer can register, confirm, and complete onboarding', async ({ page }) => {
  const email = `test+${Date.now()}@example.com`
  const password = 'testpass123'

  // Register
  await page.goto('/registro')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Te mandamos un email')).toBeVisible()

  // Confirm via local inbucket
  // NOTE: simplified — in real test we'd hit http://127.0.0.1:54324 to grab the confirmation link.
  // For now, we rely on Supabase local being configured with auto-confirm = true via config.toml.

  // Login
  await page.goto('/ingresar')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Ingresar' }).click()

  // Onboarding paso 1
  await expect(page).toHaveURL(/onboarding\/paso-1/)
  await page.getByLabel('Nombre y apellido').fill('María Quispe')
  await page.locator('select#region_id').selectOption({ label: /Tilcara/ })
  await page.getByRole('button', { name: 'Siguiente' }).click()

  // Paso 2
  await page.getByLabel('WhatsApp').fill('+5493881234567')
  await page.getByRole('button', { name: 'Siguiente' }).click()

  // Paso 3
  await page.getByRole('button', { name: /Agroecológico/ }).click()
  await page.getByRole('button', { name: 'Finalizar' }).click()

  // Dashboard
  await expect(page).toHaveURL(/\/productor$/)
  await expect(page.getByText(/Hola, María/)).toBeVisible()
})
```

- [ ] **Step 4: Configure Supabase local for auto-confirm in dev**

Edit `supabase/config.toml`, find `[auth.email]` and set `enable_confirmations = false` for the test env (commit this as dev-only).

- [ ] **Step 5: Run e2e**

```bash
npm run test:e2e
```

Expected: test passes.

- [ ] **Step 6: Commit**

```bash
git add playwright.config.ts tests/e2e supabase/config.toml package.json
git commit -m "test: e2e onboarding flow + Playwright config"
```

---

## Task 28: README + deploy notes

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write README**

```markdown
# Raíces 🌱

Marketplace agroecológico directo del productor al consumidor. PWA mobile-first. Foco inicial: Jujuy.

## Stack
- Next.js 14 (App Router, TS)
- Supabase (Postgres + Auth + Storage + RLS)
- Tailwind CSS + shadcn/ui
- Zustand, react-hook-form, zod
- vitest, Playwright

## Setup

```bash
npm install
npx supabase start
cp .env.local.example .env.local  # fill with keys from `supabase status`
npm run db:types
npm run dev
```

## Tests
- Unit: `npm test`
- E2E: `npm run test:e2e`

## Project docs
See `docs/superpowers/specs/` and `docs/superpowers/plans/`.
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: README with setup and test commands"
```

---

## Phase 1 — Done criteria

- [ ] `npm test` passes (unit)
- [ ] `npm run test:e2e` passes (full onboarding e2e)
- [ ] `npm run build` succeeds
- [ ] A new user can register, complete onboarding, land on dashboard
- [ ] RLS policies prevent cross-user writes (manual check via Supabase Studio)
- [ ] Visual smoke: home + ingresar + registro + onboarding pages render with Raíces palette

---

## Phases 2-5 (outline — to be expanded after Phase 1 verified)

### Phase 2 — Producer CRUD (1–2 weeks)
- Image upload service with client-side compression (browser-image-compression)
- Supabase Storage bucket for product photos with RLS
- `/productor/productos` list (with stock status badges)
- `/productor/productos/nuevo` multi-step product form
- `/productor/productos/[id]/editar`
- Quick actions: mark out of stock, hide, delete
- Tests: unit for stock derivation, e2e for create→edit→hide

### Phase 3 — Consumer side (2 weeks)
- Home: "Recién cosechados", "De estación", "Cerca tuyo"
- `/categorias` and `/categorias/[slug]` with filters (province, locality, badges)
- `/productos/[id]` detail with gallery, producer card
- `/productores` (random order seeded per session) and `/productores/[id]`
- `/buscar` with debounced search + "no results" capture
- Cart Zustand store (per-producer, localStorage)
- `/pedido/[producerId]` cart review + WhatsApp deep link builder
- `/api/inquiries` POST endpoint
- Tests: cart store unit tests, e2e for browse→add→send order

### Phase 4 — PWA + polish (1 week)
- `next-pwa` integration, manifest, icons, service worker
- Offline cache for catalog
- SEO meta tags per route, dynamic sitemap, robots.txt
- Lighthouse audit ≥ 90 mobile
- Accessibility audit (axe)

### Phase 5 — Launch piloto (1 week)
- Onboard 5–10 real producers in Jujuy
- Set up Vercel Analytics + verify inquiries pipeline
- Deploy to production (Vercel + Supabase prod project)
- Basic admin SQL scripts for badge verification
- Document feedback loop for iteration

---

## Self-review

- ✅ Spec coverage: all sections of the design doc map to tasks above or to Phases 2-5.
- ✅ No placeholders: every code step contains the actual code.
- ✅ Type consistency: `OnboardingStep1/2/3` types, `profileService.completeOnboarding`, `authService.*` names align across tasks.
- ✅ TDD discipline: failing test before implementation where there is testable business logic; smoke/e2e where UI dominates.
- ✅ Frequent commits: every task ends with a commit, named conventionally.
