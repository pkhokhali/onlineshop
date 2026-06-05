# Frontend — Social Commerce ERP

Next.js (App Router) + TypeScript + Tailwind CSS admin dashboard and customer storefront.

## Setup

```bash
npm install
copy .env.example .env.local     # set NEXT_PUBLIC_API_URL
npm run dev
```

App runs at http://localhost:3000 and expects the backend at
`http://localhost:8000/api/v1` (configurable via `NEXT_PUBLIC_API_URL`).

## Structure

```
src/
  app/
    login/                 # split-screen sign in
    (admin)/               # authenticated ERP (route-guarded)
      dashboard/           # KPIs + charts
      orders/  [id]/       # order list + detail with workflow actions
      products/            # catalog grid
      customers/           # CRM table
      inventory/           # stock levels + adjustment dialog
      reports/             # product performance
      staff/               # team & roles
      settings/            # business profile
    (store)/               # public customer storefront
      store/  products/[slug]/
  components/
    ui/                    # design system (button, card, table, dialog, toast…)
    layout/                # sidebar, topbar, page header
    store/                 # cart drawer
  lib/                     # api client, auth, cart, types, utils
```

## Key features

- **JWT auth** with automatic refresh and a route-guarded admin shell.
- **RBAC-aware UI** — navigation and actions are gated by capabilities returned from `/auth/me/`.
- **Order workflow** — status transitions mirror the backend's allowed-transition graph.
- **Nepal-friendly** — NPR currency formatting throughout.
- **Storefront** — public catalog, product pages and a localStorage cart drawer.

## Demo login

Use `owner@demo.com` / `Passw0rd!` (seeded by the backend `seed_demo` command).
