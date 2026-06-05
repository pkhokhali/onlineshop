# Social Commerce ERP (Nepal)

A single-business commerce ERP & omnichannel sales platform tailored for Nepalese businesses
selling through social channels and a website. Built with a **Django REST** backend and a
**Next.js** frontend (admin dashboard + customer storefront) with a modern, accessible UI.

> Multi-tenancy and SaaS billing are intentionally **out of scope for v1** and can be layered on later.

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Backend    | Django 5, Django REST Framework, SimpleJWT, drf-spectacular |
| Async      | Celery + Redis (background jobs)                        |
| Database   | PostgreSQL (prod) / SQLite (local dev default)          |
| Frontend   | Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query |
| Auth       | JWT (access + refresh), role-based access control       |

## Repository Layout

```
.
├── backend/    # Django REST API
└── frontend/   # Next.js admin dashboard + storefront
```

## Modules (v1 MVP)

- **Accounts & RBAC** — users, roles (Owner, Manager, Sales, Inventory, Delivery, Accountant, Marketing, Customer), JWT auth, audit log
- **Business Profile** — single organization settings, PAN/VAT, invoice config, Nepal address hierarchy
- **CRM** — customers, social handles, tags, notes, follow-ups
- **Products** — categories, brands, collections, products, variants, images, pricing
- **Inventory** — warehouses, stock levels, stock transactions, low-stock alerts
- **Orders & Payments** — full order workflow, invoices, COD + gateway hooks
- **Analytics** — dashboard KPIs and reports

## Getting Started

See [`backend/README.md`](backend/README.md) and [`frontend/README.md`](frontend/README.md).

### Quick start (backend)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo     # demo business, users, products, orders
python manage.py runserver
```

API docs: http://localhost:8000/api/docs/

### Quick start (frontend)

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000
