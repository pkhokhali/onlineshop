# Backend — Social Commerce ERP

Django 5 + Django REST Framework API for the single-business commerce ERP.

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows (use: source .venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
copy .env.example .env           # then edit values (set DJANGO_DEBUG=True for local dev)
python manage.py migrate
python manage.py seed_demo       # demo data + users
python manage.py runserver
```

> For local development you **must** have a `.env` with `DJANGO_DEBUG=True`, otherwise
> `ALLOWED_HOSTS` will reject requests.

## Demo accounts (after `seed_demo`)

All passwords: `Passw0rd!`

| Email                 | Role            |
|-----------------------|-----------------|
| owner@demo.com        | Owner           |
| manager@demo.com      | Manager         |
| sales@demo.com        | Sales Executive |
| inventory@demo.com    | Inventory Staff |
| accountant@demo.com   | Accountant      |

## API

- Base URL: `http://localhost:8000/api/v1/`
- Swagger UI: `http://localhost:8000/api/docs/`
- ReDoc: `http://localhost:8000/api/redoc/`
- OpenAPI schema: `http://localhost:8000/api/schema/`
- Health: `http://localhost:8000/health/`

### Auth

```
POST /api/v1/auth/login/       { email, password } -> { access, refresh, user }
POST /api/v1/auth/refresh/     { refresh } -> { access }
POST /api/v1/auth/register/    customer self-registration
GET  /api/v1/auth/me/          current user + capabilities
```

JWT is sent as `Authorization: Bearer <access>`.

## Apps

| App        | Responsibility                                           |
|------------|----------------------------------------------------------|
| accounts   | Custom user, roles, RBAC capabilities, JWT, audit log    |
| core       | Business profile (singleton), Nepal address hierarchy    |
| crm        | Customers, social accounts, tags, notes, follow-ups      |
| products   | Categories, brands, suppliers, products, variants, images|
| inventory  | Warehouses, stock levels, stock transactions, transfers  |
| orders     | Order workflow, items, payments, status history, reports |

## RBAC

Capability matrix lives in `apps/accounts/permissions.py` (`CAPABILITIES`). Views declare
`required_capability` (write) and `read_capability` (safe methods). The frontend mirrors the
capabilities returned by `/auth/me/`.

## Stock & order rules

- Stock is **deducted when an order is confirmed** and **restocked** on cancel/return.
- Negative stock is blocked unless `BusinessProfile.allow_backorders` is enabled.
- Order status transitions are validated against an allowed-transition graph
  (`apps/orders/models.py::STATUS_TRANSITIONS`).

## Background tasks

Celery + Redis are configured. In `DEBUG` mode tasks run eagerly (synchronously). To run a
worker: `celery -A config worker -l info`.
